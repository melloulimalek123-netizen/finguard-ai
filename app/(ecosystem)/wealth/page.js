'use client';

import { useState, useEffect, useMemo } from 'react';
import Layout from '@/components/Layout';
import { useAppContext } from '@/context/AppContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Clock, AlertTriangle, ShieldCheck, Zap } from 'lucide-react';

export default function WealthPage() {
  const { token, user } = useAppContext();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sliders State
  const [years, setYears] = useState(10);
  const [savingsModifier, setSavingsModifier] = useState(0); // in euros
  const [riskProfile, setRiskProfile] = useState('balanced'); // safe: 3%, balanced: 5%, aggressive: 8%

  // Fetch initial profile
  useEffect(() => {
    let isMounted = true;
    const fetchDashboard = async () => {
      try {
        const res = await fetch('/api/dashboard', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!isMounted) return;
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (token) fetchDashboard();
    return () => { isMounted = false; };
  }, [token]);

  // Calculations
  const chartData = useMemo(() => {
    if (!data) return [];
    
    const initialBalance = data.balance || 0;
    const monthlySavingsBase = data.savingsTotal || 0;
    const monthlyContribution = Math.max(0, monthlySavingsBase + savingsModifier);
    
    let rate = 0.05; // Balanced
    if (riskProfile === 'safe') rate = 0.03;
    if (riskProfile === 'aggressive') rate = 0.08;
    
    const monthlyRate = rate / 12;
    const results = [];
    
    let currentBalance = initialBalance;
    let baselineBalance = initialBalance; // What if they did nothing extra

    for (let i = 0; i <= years; i++) {
      if (i === 0) {
        results.push({ year: `Aujourd'hui`, Optimisé: currentBalance, Actuel: baselineBalance });
        continue;
      }
      
      // Calculate for this year (12 months)
      for (let m = 1; m <= 12; m++) {
        currentBalance = currentBalance * (1 + monthlyRate) + monthlyContribution;
        baselineBalance = baselineBalance * (1 + (0.02 / 12)) + monthlySavingsBase; // Assume 2% inflation/livret A for baseline
      }
      
      results.push({ 
        year: `+${i} ans`, 
        Optimisé: Math.round(currentBalance), 
        Actuel: Math.round(baselineBalance) 
      });
    }
    
    return results;
  }, [data, years, savingsModifier, riskProfile]);

  const finalValues = chartData.length > 0 ? chartData[chartData.length - 1] : { Optimisé: 0, Actuel: 0 };
  const difference = finalValues.Optimisé - finalValues.Actuel;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: 'var(--color-dark-blue-2)', border: '1px solid var(--color-purple)', padding: '1rem', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>
          <p style={{ margin: 0, marginBottom: '0.5rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>{label}</p>
          {payload.map((p, idx) => (
            <p key={idx} style={{ margin: 0, color: p.color, fontWeight: 700, fontSize: '1.1rem' }}>
              {p.name}: {p.value.toLocaleString('fr-FR')} €
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const getAIInsight = () => {
    if (savingsModifier > 0 && riskProfile === 'aggressive') {
      return `Avec cet effort supplémentaire et une stratégie agressive, vous surperformez votre trajectoire initiale de ${(difference).toLocaleString('fr-FR')} €. Un vrai changement de vie ! 🚀`;
    }
    if (savingsModifier > 0) {
      return `Un petit effort aujourd'hui génère une montagne demain. Vous gagnez ${(difference).toLocaleString('fr-FR')} € supplémentaires grâce aux intérêts composés. 📈`;
    }
    if (savingsModifier < 0) {
      return `Attention : Réduire votre épargne de ${Math.abs(savingsModifier)}€/mois vous coûte ${(Math.abs(difference)).toLocaleString('fr-FR')} € sur ${years} ans. Est-ce vraiment nécessaire ? ⚠️`;
    }
    if (riskProfile === 'safe') {
      return `La sécurité a un coût : l'inflation risque d'éroder votre pouvoir d'achat à long terme. Envisagez de diversifier. 🛡️`;
    }
    return `C'est votre trajectoire actuelle. Testez de nouveaux scénarios pour voir comment optimiser votre futur ! ⏱️`;
  };

  if (loading) {
    return (
      <Layout>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column' }}>
          <div className="glow-effect" style={{ width: '50px', height: '50px', border: '4px solid var(--color-purple)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          <h2 style={{ marginTop: '1rem' }}>Chargement du Simulateur...</h2>
        </div>
      </Layout>
    );
  }

  if (!data) return <Layout><p>Erreur lors du chargement des données.</p></Layout>;

  return (
    <Layout>
      <header className="fade-in" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
          <div style={{ background: 'rgba(123, 44, 191, 0.2)', padding: '0.5rem', borderRadius: '50%' }}>
            <Clock size={32} color="var(--color-purple-light)" />
          </div>
          <h1 style={{ fontSize: '2.5rem', margin: 0 }}>Time Machine</h1>
        </div>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '1.1rem' }}>Voyagez dans le futur et découvrez le pouvoir des intérêts composés.</p>
      </header>

      {/* Main Graph */}
      <div className="card fade-in delay-100" style={{ position: 'relative', overflow: 'hidden', padding: '2rem', marginBottom: '2rem' }}>
        {/* Glow Background */}
        <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '200px', height: '200px', background: 'var(--color-purple)', filter: 'blur(100px)', opacity: 0.3, zIndex: 0 }} />
        
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <h3 style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Patrimoine Projeté ({years} ans)</h3>
            <h2 style={{ margin: 0, fontSize: '3rem', fontWeight: 800, background: 'linear-gradient(to right, #ffffff, #c77dff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {finalValues.Optimisé.toLocaleString('fr-FR')} €
            </h2>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ 
              display: 'inline-block', padding: '0.5rem 1rem', borderRadius: '20px', fontWeight: 700,
              background: difference >= 0 ? 'rgba(56, 176, 0, 0.1)' : 'rgba(208, 0, 0, 0.1)',
              color: difference >= 0 ? 'var(--color-green)' : 'var(--color-red)'
            }}>
              {difference >= 0 ? '+' : ''}{difference.toLocaleString('fr-FR')} € d'impact
            </span>
          </div>
        </div>

        <div style={{ height: '400px', width: '100%', position: 'relative', zIndex: 1 }}>
          <ResponsiveContainer>
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorOpt" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-purple)" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="var(--color-purple)" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorAct" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-text-muted)" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="var(--color-text-muted)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="year" stroke="var(--color-text-muted)" tickMargin={10} />
              <YAxis 
                stroke="var(--color-text-muted)" 
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k€`} 
                width={60}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="Actuel" stroke="var(--color-text-muted)" fillOpacity={1} fill="url(#colorAct)" strokeDasharray="5 5" />
              <Area type="monotone" dataKey="Optimisé" stroke="var(--color-purple-light)" strokeWidth={3} fillOpacity={1} fill="url(#colorOpt)" activeDot={{ r: 8, fill: 'white' }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Insight */}
      <div className="fade-in delay-150" style={{
        background: 'rgba(123, 44, 191, 0.1)', border: '1px solid var(--color-purple)',
        borderRadius: '16px', padding: '1.5rem', marginBottom: '2rem',
        display: 'flex', gap: '1rem', alignItems: 'center'
      }}>
        <div style={{ background: 'var(--color-purple)', padding: '10px', borderRadius: '50%' }}>
          <Zap size={24} color="white" />
        </div>
        <div>
          <h4 style={{ margin: 0, marginBottom: '0.25rem', color: 'var(--color-purple-light)', fontSize: '1.1rem' }}>Fin.AI Insight</h4>
          <p style={{ margin: 0, fontSize: '1rem', lineHeight: 1.5, color: 'white' }}>{getAIInsight()}</p>
        </div>
      </div>

      {/* Interactive Controls */}
      <div className="fade-in delay-200" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', paddingBottom: '4rem' }}>
        
        {/* Time Slider */}
        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '20px' }}>
          <h4 style={{ margin: 0, marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between' }}>
            <span>Horizon Temporel</span>
            <span style={{ color: 'var(--color-purple-light)' }}>{years} ans</span>
          </h4>
          <input 
            type="range" 
            min="1" max="40" step="1" 
            value={years} 
            onChange={(e) => setYears(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--color-purple)' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
            <span>Court terme</span>
            <span>Long terme</span>
          </div>
        </div>

        {/* Savings Slider */}
        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '20px' }}>
          <h4 style={{ margin: 0, marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between' }}>
            <span>Effort d'Épargne Mensuel</span>
            <span style={{ color: savingsModifier >= 0 ? 'var(--color-green)' : 'var(--color-red)' }}>
              {savingsModifier >= 0 ? '+' : ''}{savingsModifier} €
            </span>
          </h4>
          <input 
            type="range" 
            min="-500" max="1500" step="50" 
            value={savingsModifier} 
            onChange={(e) => setSavingsModifier(Number(e.target.value))}
            style={{ width: '100%', accentColor: savingsModifier >= 0 ? 'var(--color-green)' : 'var(--color-red)' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
            <span>Je dépense plus</span>
            <span>J'épargne plus</span>
          </div>
          <p style={{ margin: 0, marginTop: '1rem', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            Base actuelle : {data.savingsTotal || 0} €/mois
          </p>
        </div>

        {/* Risk Profile */}
        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '20px' }}>
          <h4 style={{ margin: 0, marginBottom: '1.5rem' }}>Stratégie & Risque</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <button 
              onClick={() => setRiskProfile('safe')}
              style={{
                background: riskProfile === 'safe' ? 'var(--color-dark-blue-1)' : 'transparent',
                border: `1px solid ${riskProfile === 'safe' ? 'var(--color-purple)' : 'var(--color-dark-blue-1)'}`,
                padding: '0.75rem', borderRadius: '8px', textAlign: 'left',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}
            >
              <span>🛡️ Sécurisé (Livret, 3%)</span>
              {riskProfile === 'safe' && <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--color-purple)' }}/>}
            </button>
            <button 
              onClick={() => setRiskProfile('balanced')}
              style={{
                background: riskProfile === 'balanced' ? 'var(--color-dark-blue-1)' : 'transparent',
                border: `1px solid ${riskProfile === 'balanced' ? 'var(--color-purple)' : 'var(--color-dark-blue-1)'}`,
                padding: '0.75rem', borderRadius: '8px', textAlign: 'left',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}
            >
              <span>⚖️ Équilibré (Mix, 5%)</span>
              {riskProfile === 'balanced' && <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--color-purple)' }}/>}
            </button>
            <button 
              onClick={() => setRiskProfile('aggressive')}
              style={{
                background: riskProfile === 'aggressive' ? 'var(--color-dark-blue-1)' : 'transparent',
                border: `1px solid ${riskProfile === 'aggressive' ? 'var(--color-purple)' : 'var(--color-dark-blue-1)'}`,
                padding: '0.75rem', borderRadius: '8px', textAlign: 'left',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}
            >
              <span>🚀 Dynamique (Actions/Crypto, 8%)</span>
              {riskProfile === 'aggressive' && <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--color-purple)' }}/>}
            </button>
          </div>
        </div>

      </div>
    </Layout>
  );
}
