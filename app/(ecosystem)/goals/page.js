'use client';

import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { useAppContext } from '@/context/AppContext';
import { Target, TrendingUp, CalendarDays, Sparkles, Plus, X } from 'lucide-react';

export default function GoalsPage() {
  const { token } = useAppContext();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [showSavingsForm, setShowSavingsForm] = useState(false);

  // New Goal Form
  const [goalName, setGoalName] = useState('');
  const [goalType, setGoalType] = useState('✨ Objectif Personnalisé');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');

  // Add Savings Form
  const [selectedGoal, setSelectedGoal] = useState('');
  const [addedAmount, setAddedAmount] = useState('');

  const fetchGoals = async () => {
    try {
      const res = await fetch('/api/goals', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const loadedGoals = data.goals || [];
        setGoals(loadedGoals);
        if (loadedGoals.length > 0 && !selectedGoal) {
          setSelectedGoal(loadedGoals[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchGoals();
  }, [token]);

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ goalName, goalType, targetAmount: parseFloat(targetAmount), deadline })
      });
      if (res.ok) {
        setGoalName('');
        setGoalType('✨ Objectif Personnalisé');
        setTargetAmount('');
        setDeadline('');
        setShowGoalForm(false);
        fetchGoals();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSavings = async (e) => {
    e.preventDefault();
    if (!selectedGoal || !addedAmount) return;

    try {
      const res = await fetch('/api/goals', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ goalId: selectedGoal, addedAmount: parseFloat(addedAmount) })
      });
      if (res.ok) {
        setAddedAmount('');
        setShowSavingsForm(false);
        fetchGoals();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getDaysLeft = (dateString) => {
    if (!dateString) return 'Pas de date limite';
    const target = new Date(dateString);
    const now = new Date();
    const diff = target - now;
    if (diff < 0) return 'Délai expiré';
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return `${days} jours restants`;
  };

  const getAIAdvice = (progress, amountLeft, projection) => {
    if (progress >= 100) return "Félicitations ! Vous avez atteint cet objectif. Vous pouvez commencer à planifier le prochain.";
    
    if (projection) {
      if (projection.status === 'STALLED') {
        return "Cet objectif est en pause. Essayez d'allouer au moins 5% de vos revenus à l'épargne ce mois-ci.";
      }
      
      let baseString = `Vous êtes sur la bonne voie. Estimation : ${projection.monthsToCompletion} mois restants.`;
      if (projection.scheduleStatus === 'AHEAD') {
        return "Excellent ! Vous êtes en AVANCE sur votre planning prévisionnel. 🚀";
      } else if (projection.scheduleStatus === 'BEHIND') {
        return "Vous prenez un peu de retard sur l'échéance fixée. Essayez d'augmenter votre épargne mensuelle ! ⚠️";
      }
      return baseString;
    }
    
    if (progress >= 80) return `Bientôt fini ! Plus que ${amountLeft} € pour atteindre ce bel objectif. Accrochez-vous !`;
    if (progress >= 30) return "Vous êtes sur une très bonne lancée. Continuez à mettre de côté régulièrement.";
    return "C'est un excellent début. Fixez-vous une somme fixe à virer chaque mois de côté !";
  };

  return (
    <Layout>
      <header className="fade-in" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem' }}>Mes Objectifs</h1>
          <p style={{ color: 'var(--color-text-muted)' }}>Progressez vers vos rêves financiers.</p>
        </div>
      </header>

      {/* Action Buttons */}
      <div className="fade-in delay-100" style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button 
          onClick={() => setShowGoalForm(true)}
          style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: 'var(--color-dark-blue-2)', border: '1px solid var(--color-purple)' }}
        >
          <Target size={20} /> Nouvel Objectif
        </button>
        <button 
          onClick={() => setShowSavingsForm(true)}
          style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: 'var(--color-dark-blue-2)', border: '1px solid var(--color-green)', color: 'var(--color-green)' }}
        >
          <TrendingUp size={20} /> Verser de l'épargne
        </button>
      </div>

      {/* Goals List */}
      <div className="fade-in delay-200" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginBottom: '6rem' }}>
        {loading ? (
          <p>Chargement...</p>
        ) : goals.length === 0 ? (
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 2rem', textAlign: 'center' }}>
            <Target size={48} color="var(--color-text-muted)" style={{ marginBottom: '1rem' }} />
            <p style={{ color: 'var(--color-text-muted)', fontSize: '1.1rem' }}>Vous n'avez pas encore défini d'objectif.</p>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Créer un projet rend l'épargne beaucoup plus motivante !</p>
          </div>
        ) : (
          goals.map(goal => {
            const progress = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
            const isCompleted = progress >= 100;
            const amountLeft = (goal.targetAmount - goal.currentAmount).toLocaleString('fr-FR');

            return (
              <div key={goal.id} className="card" style={{ 
                borderTop: isCompleted ? '4px solid var(--color-green)' : '4px solid var(--color-purple)',
                padding: '1.5rem',
                position: 'relative',
                overflow: 'hidden'
              }}>
                {isCompleted && (
                  <div style={{ position: 'absolute', top: '-20px', right: '-20px', background: 'var(--color-green)', width: '80px', height: '80px', transform: 'rotate(45deg)', zIndex: 0 }} />
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', position: 'relative', zIndex: 1 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      {goal.goalName}
                      <span style={{ fontSize: '0.7rem', background: 'var(--color-dark-blue-2)', padding: '0.2rem 0.6rem', borderRadius: '12px', color: 'var(--color-purple-light)' }}>
                        {goal.goalType || '✨ Custom'}
                      </span>
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.5rem' }}>
                      <CalendarDays size={16} />
                      {getDaysLeft(goal.deadline)}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <h4 style={{ margin: 0, fontSize: '2.5rem', fontWeight: 800, color: isCompleted ? 'var(--color-green)' : 'white', lineHeight: '1' }}>
                      {progress}<span style={{ fontSize: '1.2rem' }}>%</span>
                    </h4>
                  </div>
                </div>

                {/* Progress Bar Thick */}
                <div style={{ background: 'var(--color-dark-blue-2)', height: '16px', borderRadius: '8px', overflow: 'hidden', marginBottom: '1rem', border: '1px solid var(--color-dark-blue-1)' }}>
                  <div className="glow-effect" style={{ 
                    width: `${progress}%`, 
                    height: '100%', 
                    background: isCompleted ? 'var(--color-green)' : 'linear-gradient(90deg, var(--color-purple), #e0aaff)',
                    transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)'
                  }} />
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
                  <span>{goal.currentAmount.toLocaleString('fr-FR')} € sécurisés</span>
                  <span>Cible : {goal.targetAmount.toLocaleString('fr-FR')} €</span>
                </div>

                {/* AI Advice Bubble */}
                <div style={{ 
                  background: 'rgba(123, 44, 191, 0.1)', 
                  border: '1px solid rgba(123, 44, 191, 0.3)', 
                  borderRadius: '12px', 
                  padding: '1rem',
                  display: 'flex',
                  gap: '1rem',
                  alignItems: 'flex-start'
                }}>
                  <div style={{ background: 'var(--color-card-bg)', padding: '6px', borderRadius: '50%' }}>
                    <Sparkles size={16} color="var(--color-purple-light)" />
                  </div>
                  <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: '1.4', color: 'var(--color-text-main)' }}>
                    {getAIAdvice(progress, amountLeft, goal.projection)}
                  </p>
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* Slide-Up Forms */}
      {showGoalForm && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
          zIndex: 1000, display: 'flex', alignItems: 'flex-end'
        }}>
          <div className="slide-up" style={{ 
            background: 'var(--color-dark-blue-2)', width: '100%', maxWidth: '600px', margin: '0 auto', 
            padding: '2rem', borderTopLeftRadius: '24px', borderTopRightRadius: '24px',
            borderTop: '1px solid var(--color-purple)', boxShadow: '0 -10px 40px rgba(0,0,0,0.5)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0 }}>Créer un Objectif</h3>
              <button onClick={() => setShowGoalForm(false)} style={{ background: 'transparent', padding: '0.5rem', boxShadow: 'none' }}>
                <X color="var(--color-text-muted)" size={24} />
              </button>
            </div>
            <form onSubmit={handleCreateGoal} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Nom de l'objectif</label>
                <input type="text" value={goalName} onChange={e => setGoalName(e.target.value)} required placeholder="Ex: Maison de vacances" />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Montant Cible (€)</label>
                <input type="number" step="1" value={targetAmount} onChange={e => setTargetAmount(e.target.value)} required placeholder="15000" style={{ fontSize: '1.5rem', fontWeight: 600 }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Type de projet</label>
                <select value={goalType} onChange={e => setGoalType(e.target.value)} required>
                  <option value="👴 Retraite">👴 Retraite</option>
                  <option value="📈 Investissement">📈 Investissement</option>
                  <option value="🆘 Fonds d'urgence">🆘 Fonds d'urgence</option>
                  <option value="✈️ Voyage">✈️ Voyage</option>
                  <option value="🏠 Achat (Immo/Auto)">🏠 Achat (Immo/Auto)</option>
                  <option value="🎓 Éducation">🎓 Éducation</option>
                  <option value="✨ Objectif Personnalisé">✨ Objectif Personnalisé</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Date limite (Optionnel)</label>
                <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} />
              </div>
              <button type="submit" style={{ marginTop: '1rem', padding: '1.25rem', fontSize: '1.1rem' }}>Lancer la mission</button>
            </form>
          </div>
        </div>
      )}

      {showSavingsForm && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
          zIndex: 1000, display: 'flex', alignItems: 'flex-end'
        }}>
          <div className="slide-up" style={{ 
            background: 'var(--color-dark-blue-2)', width: '100%', maxWidth: '600px', margin: '0 auto', 
            padding: '2rem', borderTopLeftRadius: '24px', borderTopRightRadius: '24px',
            borderTop: '1px solid var(--color-green)', boxShadow: '0 -10px 40px rgba(0,0,0,0.5)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0, color: 'var(--color-green)' }}>Verser de l'épargne</h3>
              <button onClick={() => setShowSavingsForm(false)} style={{ background: 'transparent', padding: '0.5rem', boxShadow: 'none' }}>
                <X color="var(--color-text-muted)" size={24} />
              </button>
            </div>
            <form onSubmit={handleAddSavings} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Choisir l'objectif</label>
                <select value={selectedGoal} onChange={e => setSelectedGoal(e.target.value)} required>
                  <option value="" disabled>Sélectionner...</option>
                  {goals.map(g => <option key={g.id} value={g.id}>{g.goalName}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Montant ajouté (€)</label>
                <input type="number" step="0.01" value={addedAmount} onChange={e => setAddedAmount(e.target.value)} required placeholder="200" style={{ fontSize: '1.5rem', fontWeight: 600 }} />
              </div>
              <button type="submit" style={{ marginTop: '1rem', padding: '1.25rem', fontSize: '1.1rem', background: 'linear-gradient(135deg, var(--color-green) 0%, #008000 100%)' }}>
                Confirmer le versement
              </button>
            </form>
          </div>
        </div>
      )}

    </Layout>
  );
}
