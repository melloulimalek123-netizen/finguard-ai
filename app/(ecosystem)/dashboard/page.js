'use client';

import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { useAppContext } from '@/context/AppContext';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import { TrendingUp, TrendingDown, PiggyBank, Briefcase, DollarSign, Bot, AlertTriangle, ShieldCheck } from 'lucide-react';

const COLORS = ['#7b2cbf', '#9d4edd', '#c77dff', '#e0aaff', '#38b000', '#f48c06'];

export default function DashboardPage() {
  const { token, user } = useAppContext();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let timeoutId;
    const fetchDashboard = async () => {
      try {
        const res = await fetch('/api/dashboard', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const json = await res.json();
          setData(json);
        } else {
          setError(true);
        }
      } catch (err) {
        console.error(err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchDashboard();
      timeoutId = setTimeout(() => {
        if (loading) {
          setLoading(false);
          setError(true);
        }
      }, 10000); // 10s timeout
    }
    
    return () => clearTimeout(timeoutId);
  }, [token, loading]);

  if (loading) {
    return (
      <Layout>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: '1rem' }}>
          <div className="glow-effect" style={{ width: '50px', height: '50px', border: '4px solid var(--color-purple)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          <h2>Chargement du dashboard...</h2>
        </div>
        <style>{`
          @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        `}</style>
      </Layout>
    );
  }

  if (error || !data) {
    return (
      <Layout>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: '1rem', textAlign: 'center' }}>
          <AlertTriangle size={48} color="var(--color-red)" />
          <h2>Oups, une erreur est survenue.</h2>
          <p style={{ color: 'var(--color-text-muted)' }}>Impossible de charger vos données. Veuillez réessayer plus tard.</p>
          <button onClick={() => window.location.reload()} style={{ background: 'var(--color-purple)', border: 'none', padding: '0.75rem 1.5rem', borderRadius: '8px', color: 'white', cursor: 'pointer' }}>Réessayer</button>
        </div>
      </Layout>
    );
  }

  const PillCard = ({ title, amount, icon, color }) => (
    <div className="glass-panel" style={{ 
      flex: 1, minWidth: '160px', display: 'flex', alignItems: 'center', gap: '1rem', 
      padding: '1.25rem 1.5rem', borderRadius: '24px', borderLeft: `4px solid ${color}` 
    }}>
      <div style={{ color }}>{icon}</div>
      <div>
        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>{title}</p>
        <h3 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 700 }}>{amount.toLocaleString('fr-FR')} €</h3>
      </div>
    </div>
  );

  return (
    <Layout>
      <header className="fade-in" style={{ marginBottom: '2.5rem', display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ color: 'var(--color-purple-light)', fontWeight: 'bold', letterSpacing: '1px', textTransform: 'uppercase', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
            Type de profil : {data.profileType}
          </p>
          <h1 style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>Bonjour, {user?.email?.split('@')[0] || ''} 👋</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '1.1rem' }}>Voici un récapitulatif de votre progression financière.</p>
          
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
            <span style={{ background: 'rgba(56, 176, 0, 0.1)', color: 'var(--color-green)', padding: '0.5rem 1rem', borderRadius: '20px', fontSize: '0.9rem', fontWeight: 600 }}>
              🚀 +{data.pointsWon} points
            </span>
            <span style={{ background: 'rgba(123, 44, 191, 0.1)', color: 'var(--color-purple-light)', padding: '0.5rem 1rem', borderRadius: '20px', fontSize: '0.9rem', fontWeight: 600 }}>
              🏆 Meilleur que {data.percentile}% des utilisateurs
            </span>
          </div>
        </div>

        {/* Health Score Sphere */}
        <div className="glow-effect" style={{
          width: '150px', height: '150px', borderRadius: '50%',
          background: 'var(--color-card-bg)',
          border: `4px solid ${data.score >= 70 ? 'var(--color-green)' : data.score >= 50 ? 'var(--color-purple)' : 'var(--color-red)'}`,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          boxShadow: `0 0 20px ${data.score >= 70 ? 'rgba(56, 176, 0, 0.3)' : data.score >= 50 ? 'rgba(123, 44, 191, 0.3)' : 'rgba(208, 0, 0, 0.3)'}`
        }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '-5px', textAlign: 'center' }}>Santé: {data.healthCategory}</span>
          <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'white', background: 'linear-gradient(to right, #ffffff, #e0aaff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {data.score}
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '-5px' }}>Risque {data.riskLevel}</span>
        </div>
      </header>

      {/* Pill Cards */}
      <div className="fade-in delay-100" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
        <PillCard title="Dépenses" amount={data.expensesTotal} icon={<TrendingDown size={28} />} color="var(--color-red)" />
        <PillCard title="Épargne" amount={data.savingsTotal} icon={<PiggyBank size={28} />} color="var(--color-green)" />
        <PillCard title="Solde" amount={data.balance} icon={<TrendingUp size={28} />} color="#00b4d8" />
      </div>

      {/* Fin.AI Recommendation */}
      {data.tip && (
        <div style={{
          marginBottom: '2rem', padding: '1.25rem', background: 'rgba(123, 44, 191, 0.1)',
          border: '1px solid var(--color-purple)', borderRadius: '12px', display: 'flex', gap: '1rem', alignItems: 'flex-start'
        }}>
          <Bot size={28} color="var(--color-purple-light)" style={{ flexShrink: 0, marginTop: '5px' }} />
          <div>
            <h4 style={{ margin: 0, marginBottom: '0.25rem', color: 'var(--color-purple-light)', fontSize: '1.1rem' }}>Fin.AI</h4>
            <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.5 }}>{data.tip}</p>
          </div>
        </div>
      )}

      {/* Waste Detection Alerts */}
      {data.wasteData?.alerts?.length > 0 && (
        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-red)' }}>
            <AlertTriangle size={24} /> Détection de Gaspillage
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {data.wasteData.alerts.map((alert, i) => (
              <div key={i} style={{ background: 'rgba(208, 0, 0, 0.1)', borderLeft: '4px solid var(--color-red)', padding: '1rem 1.5rem', borderRadius: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <strong style={{ color: 'white' }}>{alert.description}</strong>
                  <span style={{ color: 'var(--color-red)', fontWeight: 'bold' }}>- {alert.yearlyLoss.toLocaleString('fr-FR')} € / an</span>
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Action suggérée : {alert.action}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Future Impact Simulator */}
      {data.futureImpact && (
        <div style={{ marginBottom: '2rem', background: 'rgba(56, 176, 0, 0.1)', border: '1px solid var(--color-green)', padding: '1.5rem', borderRadius: '16px' }}>
          <h3 style={{ margin: 0, marginBottom: '1rem', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-green)' }}>
            <ShieldCheck size={24} /> Simulateur d'Impact (5 ans)
          </h3>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
            Si vous continuez avec vos habitudes actuelles pendant 5 ans :
          </p>
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '200px' }}>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Épargne projetée</p>
              <h3 style={{ margin: 0, fontSize: '1.8rem', color: 'white' }}>{data.futureImpact.current5YearSavings.toLocaleString('fr-FR')} €</h3>
            </div>
            {data.wasteData?.totalYearlyLoss > 0 && (
              <div style={{ flex: 1, minWidth: '200px' }}>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Gaspillage potentiel évité</p>
                <h3 style={{ margin: 0, fontSize: '1.8rem', color: 'var(--color-purple-light)' }}>+ {data.futureImpact.potentialWasteAvoided.toLocaleString('fr-FR')} €</h3>
              </div>
            )}
            <div style={{ flex: 1, minWidth: '200px' }}>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Portefeuille Optimisé</p>
              <h3 style={{ margin: 0, fontSize: '1.8rem', color: 'var(--color-green)' }}>{data.futureImpact.optimized5YearSavings.toLocaleString('fr-FR')} €</h3>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}>
        {/* Pie Chart */}
        <div className="card">
          <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Répartition des dépenses</h3>
          <div style={{ height: '250px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.expensesByCategory} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                  {data.expensesByCategory.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <RechartsTooltip contentStyle={{ background: 'var(--color-dark-blue-2)', border: '1px solid var(--color-purple)' }} itemStyle={{ color: 'white' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '150px', overflowY: 'auto' }}>
            {data.expensesByCategory.map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: COLORS[i % COLORS.length] }} />
                  {item.name}
                </div>
                <span>{item.value} €</span>
              </div>
            ))}
          </div>
        </div>

        {/* Line Chart */}
        <div className="card">
          <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Évolution financière</h3>
          <div style={{ height: '350px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.evolution} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="month" stroke="var(--color-text-muted)" />
                <YAxis stroke="var(--color-text-muted)" />
                <RechartsTooltip contentStyle={{ background: 'var(--color-dark-blue-2)', border: '1px solid var(--color-purple)' }} />
                <Line type="monotone" dataKey="depenses" name="Dépenses" stroke="#d00000" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="epargne" name="Épargne" stroke="#38b000" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </Layout>
  );
}
