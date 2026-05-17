'use client';

import { useState, useEffect, useMemo } from 'react';
import Layout from '@/components/Layout';
import { useAppContext } from '@/context/AppContext';
import { Plus, ArrowDownCircle, ArrowUpCircle, X, Filter, PieChart as PieChartIcon } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import ExcelImporter from '@/components/ExcelImporter';

const CATEGORIES = ['Logement', 'Nourriture', 'Transport', 'Loisirs', 'Santé', 'Éducation', 'Autres', 'Salaire', 'Prime'];
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#a2d2ff', '#ffafcc', '#bde0fe', '#cdb4db', '#8eecf5'];

export default function ExpensesPage() {
  const { token } = useAppContext();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // UI states
  const [activeTab, setActiveTab] = useState('ALL'); // 'ALL', 'EXPENSE', 'INCOME'
  const [showForm, setShowForm] = useState(false);

  // Form states
  const [type, setType] = useState('EXPENSE');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState('');

  const fetchTransactions = async () => {
    try {
      const res = await fetch('/api/transactions', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTransactions(data.transactions || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchTransactions();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || amount <= 0) return;

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ type, category, amount: parseFloat(amount), description })
      });

      if (res.ok) {
        setAmount('');
        setDescription('');
        setShowForm(false);
        fetchTransactions(); // Refresh list
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredTransactions = useMemo(() => {
    if (activeTab === 'ALL') return transactions;
    return transactions.filter(t => t.type === activeTab);
  }, [transactions, activeTab]);

  const expensesDataForChart = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'EXPENSE');
    const grouped = expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {});
    
    return Object.keys(grouped).map(key => ({
      name: key,
      value: grouped[key]
    })).sort((a,b) => b.value - a.value); // Sort desc
  }, [transactions]);

  return (
    <Layout>
      <header className="fade-in" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem' }}>Dépenses & Revenus</h1>
          <p style={{ color: 'var(--color-text-muted)' }}>Votre activité financière récente.</p>
        </div>
      </header>

      {/* Analytics Summary */}
      <div className="card fade-in delay-100" style={{ marginBottom: '2rem', padding: '1.5rem' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '1.2rem' }}>
          <PieChartIcon size={20} color="var(--color-purple)" />
          Répartition des Dépenses
        </h3>
        
        {expensesDataForChart.length > 0 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '2rem' }}>
            <div style={{ width: '200px', height: '200px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expensesDataForChart}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {expensesDataForChart.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ background: 'var(--color-dark-blue-2)', border: 'none', borderRadius: '8px' }}
                    itemStyle={{ color: 'white' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '1rem' }}>
              {expensesDataForChart.map((d, i) => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: COLORS[i % COLORS.length] }} />
                  <div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{d.name}</p>
                    <p style={{ margin: 0, fontWeight: 600 }}>{d.value.toFixed(2)} €</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p style={{ color: 'var(--color-text-muted)' }}>Pas assez de données pour le moment.</p>
        )}
      </div>

      <div className="fade-in delay-150" style={{ marginBottom: '2rem' }}>
        <ExcelImporter onImportSuccess={fetchTransactions} />
      </div>

      {/* Tabs */}
      <div className="fade-in delay-200" style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        {['ALL', 'EXPENSE', 'INCOME'].map((tabLabel) => (
          <button
            key={tabLabel}
            onClick={() => setActiveTab(tabLabel)}
            style={{
              background: activeTab === tabLabel ? 'var(--color-purple)' : 'var(--color-dark-blue-2)',
              border: activeTab === tabLabel ? 'none' : '1px solid var(--color-dark-blue-1)',
              color: activeTab === tabLabel ? 'white' : 'var(--color-text-muted)',
              borderRadius: '20px',
              padding: '0.5rem 1.25rem',
              fontSize: '0.9rem'
            }}
          >
            {tabLabel === 'ALL' ? 'Tout' : tabLabel === 'EXPENSE' ? 'Dépenses' : 'Revenus'}
          </button>
        ))}
      </div>

      {/* History List */}
      <div className="fade-in delay-300" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '6rem' }}>
        {loading ? (
          <p>Chargement...</p>
        ) : filteredTransactions.length === 0 ? (
           <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem' }}>
             <p style={{ color: 'var(--color-text-muted)' }}>Aucune transaction trouvée pour cette catégorie.</p>
           </div>
        ) : (
          filteredTransactions.map((t) => (
            <div key={t.id} className="glass-panel" style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '1.25rem',
              borderLeft: `4px solid ${t.type === 'INCOME' ? 'var(--color-green)' : 'var(--color-red)'}`
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ 
                  background: t.type === 'INCOME' ? 'rgba(56, 176, 0, 0.1)' : 'rgba(208, 0, 0, 0.1)',
                  padding: '10px',
                  borderRadius: '50%'
                }}>
                  {t.type === 'INCOME' ? 
                    <ArrowUpCircle color="var(--color-green)" size={20} /> : 
                    <ArrowDownCircle color="var(--color-red)" size={20} />
                  }
                </div>
                <div>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: '1rem' }}>{t.category}</p>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{t.description || 'FinGuard AI'}</p>
                </div>
              </div>
              <div style={{ 
                fontWeight: 700, 
                fontSize: '1.1rem',
                color: t.type === 'INCOME' ? 'var(--color-green)' : 'white' 
              }}>
                {t.type === 'INCOME' ? '+' : '-'}{t.amount.toFixed(2)} €
              </div>
            </div>
          ))
        )}
      </div>

      {/* Floating Add Button */}
      <button 
        onClick={() => setShowForm(true)}
        className="glow-effect"
        style={{
          position: 'fixed',
          bottom: '120px', // Above bottom nav
          right: '2rem',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 0,
          zIndex: 100
        }}
      >
        <Plus size={32} />
      </button>

      {/* Slide-Up Form Modal */}
      {showForm && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'flex-end'
        }}>
          <div className="slide-up" style={{ 
            background: 'var(--color-dark-blue-2)', 
            width: '100%', 
            maxWidth: '600px', 
            margin: '0 auto', 
            padding: '2rem',
            borderTopLeftRadius: '24px',
            borderTopRightRadius: '24px',
            borderTop: '1px solid var(--color-purple)',
            boxShadow: '0 -10px 40px rgba(0,0,0,0.5)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0 }}>Nouvelle Transaction</h3>
              <button 
                onClick={() => setShowForm(false)}
                style={{ background: 'transparent', padding: '0.5rem', boxShadow: 'none' }}
              >
                <X color="var(--color-text-muted)" size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '1rem', background: 'var(--color-black)', padding: '0.5rem', borderRadius: '12px' }}>
                <button 
                  type="button" 
                  onClick={() => setType('EXPENSE')}
                  style={{ 
                    flex: 1, 
                    background: type === 'EXPENSE' ? 'var(--color-dark-blue-1)' : 'transparent',
                    color: type === 'EXPENSE' ? '#ff4d4d' : 'var(--color-text-muted)',
                    boxShadow: 'none',
                    borderRadius: '8px'
                  }}
                >
                  Dépense
                </button>
                <button 
                  type="button" 
                  onClick={() => setType('INCOME')}
                  style={{ 
                    flex: 1, 
                    background: type === 'INCOME' ? 'var(--color-dark-blue-1)' : 'transparent',
                    color: type === 'INCOME' ? 'var(--color-green)' : 'var(--color-text-muted)',
                    boxShadow: 'none',
                    borderRadius: '8px'
                  }}
                >
                  Revenu
                </button>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Montant (€)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  value={amount} 
                  onChange={(e) => setAmount(e.target.value)} 
                  required 
                  placeholder="0.00"
                  style={{ fontSize: '1.5rem', fontWeight: 600, padding: '1rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Catégorie</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Description (Optionnelle)</label>
                <input 
                  type="text" 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  placeholder="Ex: Facture Internet"
                />
              </div>

              <button type="submit" style={{ marginTop: '1rem', padding: '1.25rem', fontSize: '1.1rem' }}>
                Valider
              </button>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
