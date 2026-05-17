'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAppContext } from '@/context/AppContext';

const QUESTIONS = [
  { id: 'incomeLevel', qs: 'Quel est votre revenu mensuel approximatif ?', type: 'select', options: ['< 1500€', '1500€ - 3000€', '3000€ - 5000€', '> 5000€'] },
  { id: 'spendingHabit', qs: 'Quel pourcentage de votre revenu dépensez-vous chaque mois ?', type: 'select', options: ['< 50%', '50% - 75%', '75% - 90%', '> 90%'] },
  { id: 'needsVsWants', qs: 'Préférez-vous dépenser pour des besoins ou pour des plaisirs ?', type: 'select', options: ['Principalement des besoins', 'Équilibré', 'Principalement des plaisirs'] },
  { id: 'impulsivityLevel', qs: 'À quelle fréquence faites-vous des achats impulsifs ?', type: 'select', options: ['Jamais', 'Rarement', 'Parfois', 'Souvent', 'Très souvent'] },
  { id: 'hasSpecificGoal', qs: 'Avez-vous un objectif financier précis ?', type: 'select', options: ['Oui, très précis', 'J\'ai une idée vague', 'Non, pas du tout'] },
  { id: 'savesMonthly', qs: 'Épargnez-vous chaque mois ?', type: 'select', options: ['Oui, régulièrement', 'Oui, parfois', 'Non, rarement', 'Jamais'] },
  { id: 'riskTolerance', qs: 'Quelle est votre tolérance au risque financier ?', type: 'select', options: ['Très faible (sécurité d\'abord)', 'Faible', 'Modérée', 'Élevée', 'Très élevée (investissements risqués)'] },
  { id: 'planningLevel', qs: 'Planifiez-vous vos dépenses à l\'avance ?', type: 'select', options: ['Toujours (Budget strict)', 'Parfois (Grandes dépenses)', 'Rarement', 'Jamais'] },
  { id: 'financialWorry', qs: 'Quelle est votre plus grande inquiétude financière ?', type: 'select', options: ['Manquer d\'argent', 'Ne pas pouvoir prendre ma retraite', 'Urgences imprévues', 'L\'inflation', 'Aucune inquiétude'] },
  { id: 'financialGoal', qs: 'Quel est votre objectif principal ?', type: 'select', options: ['Sécurité financière', 'Retraite', 'Investissement', 'Liberté financière'] },
];

const FEEDBACKS = [
  "Intéressant...", "C'est noté.", "Parfait.", "Compris.", "Ah, d'accord !", "Excellente réflexion.", "On avance bien.", "Plus que quelques questions...", "Dernière ligne droite !", "Presque fini..."
];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [transitioning, setTransitioning] = useState(false);
  
  // States for final result
  const [status, setStatus] = useState("questions"); // "questions" | "analyzing" | "result"
  const [resultData, setResultData] = useState(null);
  
  const router = useRouter();
  const { token } = useAppContext();

  const handleSelect = (answer) => {
    if (transitioning) return;
    
    const currentQ = QUESTIONS[step];
    const newAnswers = { ...answers, [currentQ.id]: answer };
    setAnswers(newAnswers);
    setTransitioning(true);
    setFeedback(FEEDBACKS[step % FEEDBACKS.length]);

    setTimeout(() => {
      setTransitioning(false);
      setFeedback("");
      if (step < QUESTIONS.length - 1) {
        setStep(step + 1);
      } else {
        submitProfile(newAnswers);
      }
    }, 600);
  };

  const submitProfile = async (finalAnswers) => {
    setStatus("analyzing");
    try {
      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(finalAnswers),
      });

      if (!res.ok) throw new Error('Failed to save profile');
      const data = await res.json();
      
      setTimeout(() => {
        setResultData(data.result);
        setStatus("result");
      }, 2000); // Fake delay for UX "Analysis effect"
      
    } catch (err) {
      console.error(err);
      alert("Une erreur est survenue lors de l'enregistrement de votre profil.");
      setStatus("questions");
    }
  };

  return (
    <ProtectedRoute>
      <div style={{ 
        minHeight: '100vh', 
        padding: '2rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(to bottom, var(--color-black), var(--color-dark-blue-2))'
      }}>
        
        {status === "questions" && (
          <div className="card fade-in" style={{ width: '100%', maxWidth: '600px', padding: '3rem 2rem' }}>
            
            <div style={{ marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
              <span>Progression</span>
              <span>{step + 1} / {QUESTIONS.length}</span>
            </div>
            
            <div style={{ marginBottom: '2.5rem', display: 'flex', gap: '4px' }}>
              {QUESTIONS.map((_, i) => (
                <div 
                  key={i} 
                  style={{ 
                    flex: 1, 
                    height: '6px', 
                    borderRadius: '3px',
                    background: i <= step ? 'var(--color-purple)' : 'var(--color-dark-blue-1)',
                    transition: 'background 0.5s ease',
                    boxShadow: i === step ? '0 0 10px rgba(123, 44, 191, 0.5)' : 'none'
                  }} 
                />
              ))}
            </div>

            <div style={{ minHeight: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <h3 className={transitioning ? "fade-out" : "fade-in"} style={{ fontSize: '1.4rem', fontWeight: 500, textAlign: 'center', margin: 0, color: 'white' }}>
                {QUESTIONS[step].qs}
              </h3>
            </div>

            <div className={transitioning ? "fade-out" : "slide-up"} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '2rem' }}>
              {QUESTIONS[step].options.map((opt, i) => (
                <button 
                  key={i} 
                  disabled={transitioning}
                  onClick={() => handleSelect(opt)}
                  style={{ 
                    background: 'var(--color-dark-blue-2)', 
                    border: '1px solid var(--color-dark-blue-1)',
                    color: 'white',
                    textAlign: 'left',
                    padding: '1.25rem 1.5rem',
                    fontSize: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderRadius: '12px'
                  }}
                  onMouseOver={(e) => {
                    if(!transitioning) {
                      e.currentTarget.style.borderColor = 'var(--color-purple)';
                      e.currentTarget.style.background = 'rgba(123, 44, 191, 0.1)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }
                  }}
                  onMouseOut={(e) => {
                    if(!transitioning) {
                      e.currentTarget.style.borderColor = 'var(--color-dark-blue-1)';
                      e.currentTarget.style.background = 'var(--color-dark-blue-2)';
                      e.currentTarget.style.transform = 'none';
                    }
                  }}
                >
                  {opt}
                  <span style={{ color: 'var(--color-purple-light)', fontWeight: 'bold' }}>+</span>
                </button>
              ))}
            </div>

            {feedback && (
              <p className="fade-in" style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--color-purple-light)', fontStyle: 'italic' }}>
                {feedback}
              </p>
            )}

            {step > 0 && !loading && (
              <button 
                onClick={() => setStep(step - 1)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--color-text-muted)',
                  padding: '1.5rem 0 0 0',
                  marginTop: '1rem',
                  width: '100%',
                  boxShadow: 'none',
                  fontSize: '0.9rem'
                }}
              >
                ← Revenir à la question précédente
              </button>
            )}
          </div>
        )}

        {status === "analyzing" && (
          <div className="card fade-in glow-effect" style={{ textAlign: 'center', padding: '4rem 2rem', maxWidth: '500px' }}>
            <div style={{ 
              width: '80px', height: '80px', borderRadius: '50%', 
              background: 'linear-gradient(135deg, var(--color-purple) 0%, #5a189a 100%)',
              margin: '0 auto 2rem auto', display: 'flex', alignItems: 'center', justifyContent: 'center',
              animation: 'glowPulse 1.5s infinite'
            }}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M12 6v6l4 2"></path>
              </svg>
            </div>
            <h2>Analyse de votre profil...</h2>
            <p style={{ color: 'var(--color-text-muted)' }}>Mise en place de votre IA personnelle</p>
          </div>
        )}

        {status === "result" && resultData && (
          <div className="card slide-up" style={{ textAlign: 'center', padding: '4rem 2rem', maxWidth: '600px', width: '100%' }}>
            <p style={{ color: 'var(--color-purple-light)', fontWeight: 'bold', letterSpacing: '2px', textTransform: 'uppercase', fontSize: '0.85rem', marginBottom: '1rem' }}>
              Type de profil
            </p>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', background: 'linear-gradient(to right, #ffffff, #e0aaff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {resultData.profileType}
            </h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '1rem', marginBottom: '1rem', fontStyle: 'italic' }}>
              {resultData.profileType === "Le Stratège" && "Vous planifiez soigneusement à long terme et optimisez chaque euro."}
              {resultData.profileType === "L'Impulsif" && "Vous profitez du moment présent avec une marge de flexibilité sur l'épargne."}
              {resultData.profileType === "L'Aventurier" && "Vous cherchez la croissance et n'hésitez pas à prendre des risques calculés."}
              {resultData.profileType === "Le Prudent" && "La sécurité avant tout, votre épargne est le socle de votre sérénité."}
              {resultData.profileType === "L'Équilibré" && "Vous naviguez habilement entre vous faire plaisir et préparer l'avenir."}
            </p>
            
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '3rem', fontSize: '1.1rem' }}>
              Voici votre score d'évaluation initial :
            </p>

            <div style={{ 
              width: '150px', height: '150px', borderRadius: '50%', 
              background: 'rgba(123, 44, 191, 0.1)',
              border: '4px solid var(--color-purple)',
              margin: '0 auto 3rem auto', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 30px rgba(123, 44, 191, 0.4)'
            }}>
              <span style={{ fontSize: '3rem', fontWeight: 700, color: 'white', lineHeight: '1' }}>{resultData.score}</span>
              <span style={{ fontSize: '1rem', color: 'var(--color-purple-light)' }}>/ 100</span>
            </div>

            <button 
              onClick={() => router.push('/dashboard')}
              style={{ width: '100%', padding: '1.25rem', fontSize: '1.1rem' }}
            >
              Découvrir mon Dashboard personnalisé
            </button>
          </div>
        )}

      </div>
      <style jsx>{`
        .fade-out {
          opacity: 0;
          transition: opacity 0.3s ease;
        }
      `}</style>
    </ProtectedRoute>
  );
}

