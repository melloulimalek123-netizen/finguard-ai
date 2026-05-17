'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAppContext } from '@/context/AppContext';

const QUESTIONS = [
  { id: 'age', qs: 'Quel est votre âge ?', type: 'select', options: ['< 25 ans', '25 - 35 ans', '36 - 50 ans', '> 50 ans'] },
  { id: 'status', qs: 'Quel est votre statut actuel ?', type: 'select', options: ['Étudiant', 'Salarié', 'Indépendant / Entrepreneur', 'Retraité', 'Sans emploi'] },
  { id: 'income', qs: 'Quel est votre revenu mensuel net approximatif ?', type: 'select', options: ['< 1500 €', '1500 € - 3000 €', '3000 € - 5000 €', '> 5000 €'] },
  { id: 'savingsRate', qs: 'Quel pourcentage de votre revenu épargnez-vous chaque mois ?', type: 'select', options: ['0 % (Rien)', '< 10 %', '10 % - 20 %', '> 20 %'] },
  { id: 'biggestExpense', qs: 'Quelle est votre plus grande dépense mensuelle (hors logement) ?', type: 'select', options: ['Nourriture / Courses', 'Loisirs / Sorties', 'Shopping / Achats divers', 'Transports / Voiture'] },
  { id: 'debt', qs: 'Avez-vous des dettes en cours ?', type: 'select', options: ['Aucune dette', 'Crédit immobilier', 'Crédit consommation / Auto', 'Dettes étudiantes'] },
  { id: 'goal', qs: 'Quel est votre objectif financier principal à ce jour ?', type: 'select', options: ['Sécurité (Fonds d\'urgence)', 'Achat immobilier', 'Investissement / Retraite', 'Voyager / Profiter'] },
  { id: 'habits', qs: 'Comment décririez-vous vos habitudes de dépenses ?', type: 'select', options: ['Très prudent (je calcule tout)', 'Équilibré (je me fais plaisir raisonnablement)', 'Dépensier impulsif (j\'achète sur le coup de l\'émotion)'] },
  { id: 'stress', qs: 'Êtes-vous stressé par la gestion de votre argent ?', type: 'select', options: ['Pas du tout', 'Parfois, en fin de mois', 'Très souvent'] },
  { id: 'improvement', qs: 'Que voulez-vous que Fin.AI vous aide à améliorer en priorité ?', type: 'select', options: ['Moins gaspiller (détecter les dépenses inutiles)', 'Mieux investir mon argent', 'Me forcer à épargner plus', 'M\'aider à rembourser mes dettes'] },
];

const FEEDBACKS = [
  "Très bien.", "C'est noté.", "Intéressant.", "Parfait.", "Compris.", "Excellente réflexion.", "On avance bien.", "Plus que quelques questions...", "Dernière ligne droite !", "Presque fini..."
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
  const { token, user, login } = useAppContext();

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
      
      // Update Context with the new JWT that contains the dynamic Profile
      if (data.token) {
        login(user, data.token);
      }
      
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
            <p style={{ color: 'var(--color-text-muted)' }}>Mise en place de votre IA personnelle FinGuard</p>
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
              Voici votre score de santé financière initial :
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
