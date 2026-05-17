'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/context/AppContext';
import { Sparkles, ArrowRight, ShieldCheck, TrendingUp, Bot } from 'lucide-react';

export default function Home() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const router = useRouter();
  const { login } = useAppContext();

  const handleDemo = async () => {
    setDemoLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/demo', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        login(data.user, data.token);
        router.push('/onboarding');
      } else {
        throw new Error(data.error || 'Erreur lors de la création de la démo');
      }
    } catch (err) {
      setError(err.message);
      setDemoLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Identifiants incorrects');
      }

      if (isLogin) {
        login(data.user, data.token);
        router.push('/dashboard');
      } else {
        const loginRes = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const loginData = await loginRes.json();
        if (loginRes.ok) {
          login(loginData.user, loginData.token);
          router.push('/onboarding');
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ minHeight: '100vh', background: 'var(--color-black)' }}>
      {/* Hero Section */}
      <section style={{ 
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', 
        padding: '4rem 2rem 2rem 2rem', textAlign: 'center',
        background: 'radial-gradient(circle at center top, rgba(123, 44, 191, 0.15), var(--color-black) 60%)'
      }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.1)', padding: '0.5rem 1rem', borderRadius: '20px', marginBottom: '2rem', fontSize: '0.9rem', color: 'var(--color-purple-light)', border: '1px solid var(--color-purple)' }}>
          <Sparkles size={16} /> Beta Publique v2.0
        </div>
        <h1 className="text-gradient" style={{ fontSize: '3.5rem', marginBottom: '1rem', lineHeight: 1.1, maxWidth: '800px' }}>
          L'Intelligence Artificielle au service de votre argent.
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '1.2rem', maxWidth: '600px', marginBottom: '3rem', lineHeight: 1.6 }}>
          Fin.AI détecte vos gaspillages, simule votre avenir financier et vous coache au quotidien pour optimiser votre patrimoine.
        </p>

        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button onClick={handleDemo} disabled={demoLoading} className="glow-effect" style={{ 
            display: 'flex', alignItems: 'center', gap: '0.5rem', 
            background: 'white', color: 'black', padding: '1rem 2rem', borderRadius: '30px', 
            fontSize: '1.1rem', fontWeight: 'bold', border: 'none', cursor: 'pointer' 
          }}>
            {demoLoading ? 'Génération du profil...' : 'Tester la Démo'} <ArrowRight size={20} />
          </button>
        </div>
      </section>

      {/* Auth Section */}
      <section id="auth" style={{ padding: '2rem', display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
        <div className="card" style={{ width: '100%', maxWidth: '400px', background: 'var(--color-dark-blue-1)', border: '1px solid var(--color-dark-blue-2)' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>{isLogin ? 'Connexion' : 'Créer un compte'}</h2>
          
          {error && (
            <div style={{ background: 'rgba(208, 0, 0, 0.1)', border: '1px solid var(--color-red)', color: '#ff4d4d', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="votre@email.com" required style={{ width: '100%', background: 'var(--color-dark-blue-2)' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Mot de passe</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required style={{ width: '100%', background: 'var(--color-dark-blue-2)' }} />
            </div>
            <button type="submit" disabled={loading} style={{ width: '100%', background: 'var(--color-purple)' }}>
              {loading ? 'Chargement...' : (isLogin ? 'Accéder à mon espace' : 'Commencer')}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
            {isLogin ? "Pas de compte ? " : "Déjà membre ? "}
            <button type="button" onClick={() => setIsLogin(!isLogin)} style={{ background: 'none', border: 'none', color: 'var(--color-purple-light)', padding: 0, fontWeight: 500 }}>
              {isLogin ? "S'inscrire" : "Se connecter"}
            </button>
          </p>
        </div>
      </section>

      {/* Features Preview */}
      <section style={{ padding: '4rem 2rem', display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'center', maxWidth: '1200px', margin: '0 auto' }}>
        <div className="glass-panel" style={{ flex: '1 1 300px', padding: '2rem', borderRadius: '24px', textAlign: 'center' }}>
          <ShieldCheck size={48} color="var(--color-green)" style={{ marginBottom: '1rem' }} />
          <h3>Anti-Gaspillage</h3>
          <p style={{ color: 'var(--color-text-muted)' }}>Détection automatique des abonnements fantômes et des dépenses superflues.</p>
        </div>
        <div className="glass-panel" style={{ flex: '1 1 300px', padding: '2rem', borderRadius: '24px', textAlign: 'center' }}>
          <TrendingUp size={48} color="#ffb703" style={{ marginBottom: '1rem' }} />
          <h3>Simulateur d'Avenir</h3>
          <p style={{ color: 'var(--color-text-muted)' }}>Visualisez l'impact de vos choix actuels sur votre patrimoine dans 5 ans.</p>
        </div>
        <div className="glass-panel" style={{ flex: '1 1 300px', padding: '2rem', borderRadius: '24px', textAlign: 'center' }}>
          <Bot size={48} color="var(--color-purple-light)" style={{ marginBottom: '1rem' }} />
          <h3>Coach Fin.AI</h3>
          <p style={{ color: 'var(--color-text-muted)' }}>Un accompagnement psychologique et stratégique pour bâtir votre discipline.</p>
        </div>
      </section>
    </main>
  );
}
