'use client';

import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { useAppContext } from '@/context/AppContext';
import { ShieldCheck, AlertTriangle, CheckCircle, Info, Activity } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

export default function AnalysisPage() {
  const { token } = useAppContext();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const res = await fetch('/api/ai/score', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setAnalysis(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchAnalysis();
  }, [token]);

  if (loading) {
    return (
      <Layout>
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
          <Activity size={48} className="glow-effect" style={{ margin: '0 auto 1rem auto' }} />
          <h2>Chargement de l'analyse IA...</h2>
        </div>
      </Layout>
    );
  }

  if (!analysis) {
    return (
      <Layout>
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
          <h2>Aucune donnée d'analyse disponible.</h2>
        </div>
      </Layout>
    );
  }

  const chartData = [
    { name: 'Score', value: analysis.score },
    { name: 'Reste', value: 100 - analysis.score },
  ];

  const getScoreColor = (score) => {
    if (score >= 80) return '#38b000'; // Green
    if (score >= 50) return '#f48c06'; // Orange
    return '#d00000'; // Red
  };

  const getAlertIcon = (type) => {
    if (type === 'danger') return <AlertTriangle color="#d00000" size={24} />;
    if (type === 'warning') return <AlertTriangle color="#f48c06" size={24} />;
    if (type === 'info') return <Info color="#00b4d8" size={24} />;
    return <CheckCircle color="#38b000" size={24} />;
  };

  const scoreColor = getScoreColor(analysis.score);

  const pillars = [
    { name: 'Discipline', current: analysis?.breakdown?.discipline || 0, max: 30, color: '#9d4edd' },
    { name: 'Épargne', current: analysis?.breakdown?.savings || 0, max: 30, color: '#38b000' },
    { name: 'Risque', current: analysis?.breakdown?.behavior || 0, max: 20, color: '#ffb703' },
    { name: 'Objectifs', current: analysis?.breakdown?.goals || 0, max: 20, color: '#00b4d8' },
  ];

  return (
    <Layout>
      <header className="fade-in" style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem' }}>Sûreté Financière</h1>
        <p style={{ color: 'var(--color-text-muted)' }}>L'analyse approfondie de votre situation par FinGuard AI.</p>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginBottom: '6rem' }}>
        
        {/* Main Score & Breakdown */}
        <div className="card fade-in delay-100" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          
          <div className="glow-effect" style={{ 
            height: '220px', width: '220px', position: 'relative', 
            background: 'var(--color-dark-blue-2)', borderRadius: '50%',
            boxShadow: `0 0 30px ${scoreColor}40`,
            marginBottom: '2rem'
          }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData} cx="50%" cy="50%" startAngle={90} endAngle={-270}
                  innerRadius={85} outerRadius={110} paddingAngle={0} dataKey="value" stroke="none"
                >
                  <Cell fill={scoreColor} />
                  <Cell fill="var(--color-dark-blue-1)" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', width: '100%' }}>
              <span style={{ fontSize: '3.5rem', fontWeight: 800, color: scoreColor, lineHeight: 1 }}>{analysis.score}</span>
              <br/>
              <span style={{ fontSize: '1rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '2px' }}>Score Global</span>
            </div>
          </div>

          <div style={{ width: '100%', maxWidth: '600px', margin: '0 auto' }}>
            <h4 style={{ marginBottom: '1.5rem', color: 'white', fontSize: '1.1rem', textAlign: 'left', borderBottom: '1px solid var(--color-dark-blue-1)', paddingBottom: '0.5rem' }}>
              Les 4 Piliers Fondamentaux
            </h4>
            
            {pillars.map((pillar, i) => {
              const progress = Math.round((pillar.current / pillar.max) * 100);
              return (
                <div key={i} style={{ marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 500 }}>{pillar.name}</span>
                    <span style={{ color: 'var(--color-text-muted)' }}>{pillar.current} / {pillar.max}</span>
                  </div>
                  <div style={{ background: 'var(--color-dark-blue-2)', height: '10px', borderRadius: '5px', overflow: 'hidden' }}>
                    <div style={{ 
                      width: `${progress}%`, height: '100%', 
                      background: pillar.color,
                      transition: 'width 1s ease',
                      borderRadius: '5px'
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Alerts List */}
        <div className="card fade-in delay-200">
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.3rem' }}>
            <ShieldCheck size={24} color="var(--color-purple)" />
            Recommandations & Alertes
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {(analysis?.alerts || []).map((alert, i) => {
              let bg = 'var(--color-dark-blue-2)';
              let border = 'transparent';
              if (alert.type === 'danger') { bg = 'rgba(208, 0, 0, 0.05)'; border = 'rgba(208, 0, 0, 0.2)'; }
              else if (alert.type === 'warning') { bg = 'rgba(244, 140, 6, 0.05)'; border = 'rgba(244, 140, 6, 0.2)'; }
              else if (alert.type === 'success') { bg = 'rgba(56, 176, 0, 0.05)'; border = 'rgba(56, 176, 0, 0.2)'; }
              else if (alert.type === 'info') { bg = 'rgba(0, 180, 216, 0.05)'; border = 'rgba(0, 180, 216, 0.2)'; }

              return (
                <div key={i} style={{ 
                  display: 'flex', gap: '1.25rem', padding: '1.5rem',
                  background: bg, border: `1px solid ${border}`, borderRadius: '16px'
                }}>
                  <div style={{ paddingTop: '2px' }}>
                    {getAlertIcon(alert.type)}
                  </div>
                  <div>
                    <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '1rem', color: 'white' }}>
                      {alert.type === 'danger' ? 'Attention requise' : alert.type === 'warning' ? 'Point de vigilance' : alert.type === 'success' ? 'Point fort' : 'Information'}
                    </h4>
                    <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.5, color: 'var(--color-text-muted)' }}>
                      {alert.message}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </Layout>
  );
}
