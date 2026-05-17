import db from '@/lib/db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'finguard_super_secret_key_123';

const PROFILES = [
  {
    type: 'Etudiant',
    income: 800,
    habit: 'Prudent',
    impulsivity: 'Faible',
    risk: 'Faible',
    transactions: [
      { type: 'INCOME', category: 'Bourse/Aide', amount: 800, desc: 'Bourse Crous' },
      { type: 'EXPENSE', category: 'Logement', amount: 350, desc: 'Loyer' },
      { type: 'EXPENSE', category: 'Alimentation', amount: 200, desc: 'Courses' },
      { type: 'EXPENSE', category: 'Loisirs', amount: 50, desc: 'Sortie' },
      { type: 'SAVINGS_DEPOSIT', category: 'Livret A', amount: 50, desc: 'Epargne précaution' }
    ],
    subscriptions: [{ name: 'Netflix', amount: 8.99 }],
    goals: [{ name: 'Permis de conduire', amount: 1200, current: 300 }]
  },
  {
    type: 'Dépensier Impulsif',
    income: 2500,
    habit: 'Dépensier',
    impulsivity: 'Élevée',
    risk: 'Modérée',
    transactions: [
      { type: 'INCOME', category: 'Salaire', amount: 2500, desc: 'Salaire' },
      { type: 'EXPENSE', category: 'Logement', amount: 800, desc: 'Loyer' },
      { type: 'EXPENSE', category: 'Loisirs', amount: 400, desc: 'Restaurants & Bars' },
      { type: 'EXPENSE', category: 'Shopping', amount: 350, desc: 'Vêtements' },
      { type: 'EXPENSE', category: 'Tech', amount: 600, desc: 'Nouvel iPhone (acompte)' },
      { type: 'SAVINGS_DEPOSIT', category: 'Livret A', amount: 0, desc: 'Rien ce mois-ci' }
    ],
    subscriptions: [
      { name: 'Netflix', amount: 13.99 }, { name: 'Spotify', amount: 10.99 },
      { name: 'Amazon Prime', amount: 6.99 }, { name: 'Salle de sport', amount: 49.99 }
    ],
    goals: [{ name: 'Vacances', amount: 2000, current: 150 }]
  },
  {
    type: 'Jeune Pro',
    income: 3200,
    habit: 'Équilibré',
    impulsivity: 'Modérée',
    risk: 'Élevée',
    transactions: [
      { type: 'INCOME', category: 'Salaire', amount: 3200, desc: 'Salaire' },
      { type: 'EXPENSE', category: 'Logement', amount: 1100, desc: 'Loyer' },
      { type: 'EXPENSE', category: 'Alimentation', amount: 400, desc: 'Courses et Restos' },
      { type: 'EXPENSE', category: 'Transport', amount: 150, desc: 'Abonnement + Uber' },
      { type: 'SAVINGS_DEPOSIT', category: 'PEA', amount: 400, desc: 'Investissement ETF' },
      { type: 'SAVINGS_DEPOSIT', category: 'Livret A', amount: 200, desc: 'Epargne' }
    ],
    subscriptions: [{ name: 'Netflix', amount: 13.99 }, { name: 'Gym', amount: 30 }],
    goals: [{ name: 'Achat Immobilier', amount: 30000, current: 12000 }]
  },
  {
    type: 'Budget Familial',
    income: 4500,
    habit: 'Prudent',
    impulsivity: 'Faible',
    risk: 'Modérée',
    transactions: [
      { type: 'INCOME', category: 'Salaire (Commun)', amount: 4500, desc: 'Salaires' },
      { type: 'EXPENSE', category: 'Logement', amount: 1400, desc: 'Crédit Immo' },
      { type: 'EXPENSE', category: 'Alimentation', amount: 700, desc: 'Courses Famille' },
      { type: 'EXPENSE', category: 'Enfants', amount: 400, desc: 'Crèche / Activités' },
      { type: 'EXPENSE', category: 'Factures', amount: 300, desc: 'Électricité, Internet, Eau' },
      { type: 'SAVINGS_DEPOSIT', category: 'Livret A', amount: 500, desc: 'Epargne' }
    ],
    subscriptions: [{ name: 'Internet', amount: 45 }, { name: 'Assurances', amount: 120 }],
    goals: [{ name: 'Fonds Urgence', amount: 15000, current: 10000 }]
  }
];

export async function POST(req) {
  try {
    const timestamp = Date.now();
    const demoEmail = "demo_" + timestamp + "@fin.ai";
    const passwordHash = await bcrypt.hash('demo123', 10);

    const insertUser = db.prepare('INSERT INTO users (email, passwordHash) VALUES (?, ?)');
    const result = insertUser.run(demoEmail, passwordHash);
    const userId = result.lastInsertRowid;

    // Select random profile
    const profileDef = PROFILES[Math.floor(Math.random() * PROFILES.length)];

    // Insert Behavior Profile
    db.prepare("INSERT INTO behavior_profiles (userId, incomeLevel, spendingHabit, impulsivityLevel, riskTolerance, planningLevel, financialGoal) VALUES (?, ?, ?, ?, ?, ?, ?)").run(userId, profileDef.income.toString(), profileDef.habit, profileDef.impulsivity, profileDef.risk, 'Mensuel', 'Optimisation');

    // Insert Transactions
    const insertTx = db.prepare('INSERT INTO transactions (userId, type, category, amount, description) VALUES (?, ?, ?, ?, ?)');
    profileDef.transactions.forEach(tx => {
      insertTx.run(userId, tx.type, tx.category, tx.amount, tx.desc);
    });

    // Insert Subscriptions
    const insertSub = db.prepare('INSERT INTO subscriptions (userId, serviceName, amount) VALUES (?, ?, ?)');
    profileDef.subscriptions.forEach(sub => {
      insertSub.run(userId, sub.name, sub.amount);
    });

    // Insert Goals
    const insertGoal = db.prepare('INSERT INTO goals (userId, goalName, targetAmount, currentAmount) VALUES (?, ?, ?, ?)');
    profileDef.goals.forEach(g => {
      insertGoal.run(userId, g.name, g.amount, g.current);
    });

    // Generate JWT
    const token = jwt.sign({ userId, email: demoEmail }, JWT_SECRET, { expiresIn: '7d' });

    return NextResponse.json({
      success: true,
      message: "Profil " + profileDef.type + " généré.",
      user: { id: userId, email: demoEmail },
      token
    }, { status: 201 });

  } catch (error) {
    console.error('Demo Account Error:', error);
    return NextResponse.json({ error: 'Failed to create demo account' }, { status: 500 });
  }
}
