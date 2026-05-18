'use client';

import { useState } from 'react';
import { Sparkles, X, Send } from 'lucide-react';

export default function PurchaseWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    // Logic to be implemented in the next iteration
    setInputValue('');
  };

  return (
    <>
      {/* Floating Action Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="glow-effect"
        style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--color-purple) 0%, #5a189a 100%)',
          color: 'white',
          border: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 20px rgba(123, 44, 191, 0.5)',
          cursor: 'pointer',
          zIndex: 9999,
          transition: 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
        }}
        onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        {isOpen ? <X size={28} /> : <Sparkles size={28} />}
      </button>

      {/* Chat Modal */}
      {isOpen && (
        <div className="fade-in" style={{
          position: 'fixed',
          bottom: '5.5rem',
          right: '2rem',
          width: '350px',
          background: 'var(--color-dark-blue-2)',
          border: '1px solid var(--color-purple)',
          borderRadius: '20px',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.6)',
          zIndex: 9998,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}>
          {/* Header */}
          <div style={{
            background: 'var(--color-dark-blue-1)',
            padding: '1.25rem',
            borderBottom: '1px solid var(--color-purple)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem'
          }}>
            <div style={{ background: 'var(--color-purple)', padding: '6px', borderRadius: '50%' }}>
              <Sparkles size={18} color="white" />
            </div>
            <div>
              <h4 style={{ margin: 0, fontSize: '1rem', color: 'white' }}>Coach Fin.AI</h4>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Intercept d'achat en temps réel</p>
            </div>
          </div>

          {/* Body */}
          <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: '200px', maxHeight: '350px', overflowY: 'auto' }}>
            <div style={{
              background: 'rgba(123, 44, 191, 0.1)',
              border: '1px solid var(--color-purple-light)',
              padding: '1rem',
              borderRadius: '12px',
              borderTopLeftRadius: '2px',
              alignSelf: 'flex-start',
              maxWidth: '90%'
            }}>
              <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.5, color: 'white' }}>
                Bonjour ! Vous êtes sur le point de faire un achat ? Dites-moi quoi et combien, je vous dirai si ça vaut le coup pour votre avenir. 🎯
              </p>
            </div>
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} style={{
            padding: '1rem',
            borderTop: '1px solid var(--color-dark-blue-1)',
            display: 'flex',
            gap: '0.5rem',
            background: 'var(--color-black)'
          }}>
            <input 
              type="text" 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ex: Un Mac à 1500€..."
              style={{
                flex: 1,
                background: 'var(--color-dark-blue-2)',
                border: '1px solid var(--color-dark-blue-1)',
                borderRadius: '20px',
                padding: '0.75rem 1rem',
                fontSize: '0.9rem',
                color: 'white'
              }}
            />
            <button type="submit" disabled={!inputValue.trim()} style={{
              background: 'transparent',
              border: 'none',
              color: inputValue.trim() ? 'var(--color-purple-light)' : 'var(--color-text-muted)',
              cursor: inputValue.trim() ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0.5rem',
              boxShadow: 'none'
            }}>
              <Send size={20} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
