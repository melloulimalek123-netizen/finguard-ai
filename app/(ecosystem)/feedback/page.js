'use client';

import { useState } from 'react';
import Layout from '@/components/Layout';
import { useAppContext } from '@/context/AppContext';
import { MessageSquareHeart } from 'lucide-react';

export default function FeedbackPage() {
  const { token } = useAppContext();
  const [form, setForm] = useState({ likes: '', confusing: '', usefulness: '', rating: 5 });
  const [status, setStatus] = useState('idle');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token
        },
        body: JSON.stringify(form)
      });
      if (res.ok) {
        setStatus('success');
      } else {
        setStatus('error');
      }
    } catch (err) {
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <Layout>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center' }}>
          <MessageSquareHeart size={64} color="var(--color-purple-light)" style={{ marginBottom: '1.5rem' }} />
          <h2>Merci pour votre retour !</h2>
          <p style={{ color: 'var(--color-text-muted)' }}>Vos impressions sont précieuses pour améliorer Fin.AI.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <header className="fade-in" style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>Donner un avis</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '1.1rem' }}>
          Aidez-nous à construire l'avenir de l'intelligence financière.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="card fade-in delay-100" style={{ maxWidth: '600px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Note Globale</label>
          <input 
            type="range" min="1" max="5" 
            value={form.rating} 
            onChange={(e) => setForm({...form, rating: parseInt(e.target.value)})}
            style={{ width: '100%', cursor: 'pointer' }}
          />
          <div style={{ textAlign: 'center', marginTop: '0.5rem', fontSize: '1.2rem', color: 'var(--color-purple-light)' }}>
            {'⭐'.repeat(form.rating)}
          </div>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Ce que vous avez aimé :</label>
          <textarea 
            value={form.likes} 
            onChange={(e) => setForm({...form, likes: e.target.value})}
            placeholder="Le tableau de bord, l'IA..."
            rows={3}
            style={{ width: '100%', background: 'var(--color-dark-blue-1)', border: '1px solid var(--color-dark-blue-2)', padding: '1rem', borderRadius: '8px', color: 'white' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Ce qui était confus :</label>
          <textarea 
            value={form.confusing} 
            onChange={(e) => setForm({...form, confusing: e.target.value})}
            placeholder="J'ai eu du mal à comprendre..."
            rows={3}
            style={{ width: '100%', background: 'var(--color-dark-blue-1)', border: '1px solid var(--color-dark-blue-2)', padding: '1rem', borderRadius: '8px', color: 'white' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>L'IA (Fin.AI) a-t-elle été utile ?</label>
          <textarea 
            value={form.usefulness} 
            onChange={(e) => setForm({...form, usefulness: e.target.value})}
            placeholder="Les conseils étaient-ils pertinents ?"
            rows={3}
            style={{ width: '100%', background: 'var(--color-dark-blue-1)', border: '1px solid var(--color-dark-blue-2)', padding: '1rem', borderRadius: '8px', color: 'white' }}
          />
        </div>

        {status === 'error' && <div style={{ color: 'var(--color-red)' }}>Une erreur est survenue. Veuillez réessayer.</div>}

        <button type="submit" disabled={status === 'loading'} className="glow-effect" style={{ padding: '1rem', fontWeight: 'bold' }}>
          {status === 'loading' ? 'Envoi...' : 'Envoyer mon avis'}
        </button>
      </form>
    </Layout>
  );
}
