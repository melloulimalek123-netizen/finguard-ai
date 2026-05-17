'use client';

import { useState, useRef, useEffect } from 'react';
import Layout from '@/components/Layout';
import { useAppContext } from '@/context/AppContext';
import { Send, Bot, User, Sparkles } from 'lucide-react';

export default function AdvisorPage() {
  const { token, user } = useAppContext();
  const [messages, setMessages] = useState([
    { role: 'ai', text: `Bonjour ${user?.email?.split('@')[0] || ''} ! 👋 Je suis Fin.AI, votre plateforme d'optimisation financière. Je suis là pour vous aider à réduire vos dépenses inutiles et optimiser votre portefeuille. Comment puis-je vous aider aujourd'hui ?` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: userMsg })
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [...prev, { role: 'ai', text: data.reply, cards: data.cards }]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'ai', text: "Oups, je n'ai pas pu analyser votre demande pour le moment." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <header className="fade-in" style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(123, 44, 191, 0.1)', padding: '1rem', borderRadius: '50%', marginBottom: '1rem' }}>
          <Sparkles size={32} color="var(--color-purple-light)" className="glow-effect" />
        </div>
        <h1 style={{ fontSize: '2rem' }}>Fin.AI</h1>
        <p style={{ color: 'var(--color-text-muted)' }}>Plateforme d'optimisation intelligente h24.</p>
      </header>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '65vh', padding: '1rem' }}>
        
        {/* Chat Area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {messages.map((m, i) => {
            const formatText = (text) => {
              const parts = text.split(/(\*\*.*?\*\*)/g);
              return parts.map((part, idx) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                  return <strong key={idx} style={{ color: m.role === 'user' ? 'white' : 'var(--color-purple-light)', fontWeight: 700 }}>{part.slice(2, -2)}</strong>;
                }
                return part;
              });
            };

            return (
            <div key={i} style={{ 
              display: 'flex', 
              flexDirection: m.role === 'user' ? 'row-reverse' : 'row',
              gap: '1rem',
              alignItems: 'flex-start'
            }}>
              <div style={{ 
                width: '36px', height: '36px', borderRadius: '50%', 
                background: m.role === 'user' ? 'var(--color-purple)' : 'var(--color-dark-blue-1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: m.role === 'ai' ? '0 0 10px rgba(123, 44, 191, 0.2)' : 'none'
              }}>
                {m.role === 'user' ? <User size={18} color="white" /> : <Bot size={18} color="var(--color-green)" />}
              </div>
              
              <div style={{
                background: m.role === 'user' ? 'linear-gradient(135deg, var(--color-purple) 0%, #5a189a 100%)' : 'var(--color-dark-blue-2)',
                border: m.role === 'user' ? 'none' : '1px solid var(--color-dark-blue-1)',
                padding: '1rem 1.25rem',
                borderRadius: '16px',
                borderTopRightRadius: m.role === 'user' ? '4px' : '16px',
                borderTopLeftRadius: m.role === 'ai' ? '4px' : '16px',
                maxWidth: '75%',
                lineHeight: 1.6,
                fontSize: '0.95rem',
                fontFamily: m.role === 'ai' ? 'var(--font-accent)' : 'var(--font-main)',
                letterSpacing: m.role === 'ai' ? '0.2px' : '0'
              }}>
                {m.text && formatText(m.text)}
                
                {m.cards && m.cards.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: m.text ? '1rem' : '0' }}>
                    {(m.cards || []).map((card, cIdx) => (
                      <div key={cIdx} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '1rem', borderLeft: '3px solid var(--color-purple)' }}>
                        <div style={{ marginBottom: '0.5rem' }}><strong>👀 Observation : </strong><span style={{color: 'var(--color-text-main)'}}>{card.observation}</span></div>
                        <div style={{ marginBottom: '0.5rem' }}><strong>🔍 Diagnostic : </strong><span style={{color: 'var(--color-text-main)'}}>{card.diagnosis}</span></div>
                        <div style={{ marginBottom: '0.5rem' }}><strong>⚡ Action : </strong><span style={{color: 'var(--color-purple-light)'}}>{card.action}</span></div>
                        <div><strong>📈 Impact : </strong><span style={{color: 'var(--color-green)'}}>{card.impact}</span></div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            );
          })}
          {loading && (
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--color-dark-blue-1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bot size={18} color="var(--color-green)" />
              </div>
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', fontStyle: 'italic', fontFamily: 'var(--font-accent)' }}>FinGuard réfléchit...</div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div style={{ borderTop: '1px solid var(--color-dark-blue-1)', paddingTop: '1rem', marginTop: '1rem' }}>
          
          {/* Quick Suggestions Chips */}
          <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '1rem', msOverflowStyle: 'none', scrollbarWidth: 'none' }}>
            {["Comment m'y prendre pour épargner ?", "Dans quoi investir ?", "Comment réduire mes dépenses ?"].map((suggestion, idx) => (
              <button 
                key={idx}
                type="button"
                onClick={() => setInput(suggestion)}
                style={{ 
                  background: 'var(--color-dark-blue-2)', 
                  border: '1px solid var(--color-purple)', 
                  color: 'var(--color-purple-light)',
                  padding: '0.5rem 1rem', 
                  borderRadius: '20px', 
                  fontSize: '0.85rem', 
                  whiteSpace: 'nowrap',
                  boxShadow: 'none'
                }}
              >
                {suggestion}
              </button>
            ))}
          </div>

          <form onSubmit={handleSend} style={{ display: 'flex', gap: '1rem' }}>
            <input 
              type="text" 
              value={input} 
              onChange={e => setInput(e.target.value)}
              placeholder="Posez votre question financière..."
              style={{ flex: 1, borderRadius: '24px', paddingLeft: '1.5rem', fontSize: '1rem', height: '56px' }}
            />
            <button 
              type="submit" 
              disabled={loading || !input.trim()}
              className="glow-effect"
              style={{ borderRadius: '50%', width: '56px', height: '56px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <Send size={24} />
            </button>
          </form>
        </div>

      </div>
    </Layout>
  );
}
