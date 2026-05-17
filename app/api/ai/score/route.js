import db from '@/lib/db';
import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'finguard_super_secret_key_123';

function getUserId(request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded.userId;
  } catch {
    return null;
  }
}

export async function GET(request) {
  const userId = getUserId(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    // Fetch Profile
    const profile = db.prepare('SELECT * FROM behavior_profiles WHERE userId = ?').get(userId);
    
    // Fetch Transactions (Current Month)
    const transactions = db.prepare(`
      SELECT * FROM transactions 
      WHERE userId = ? AND strftime('%Y-%m', date) = strftime('%Y-%m', 'now')
    `).all(userId);

    // Fetch Goals
    const goals = db.prepare('SELECT * FROM goals WHERE userId = ?').all(userId);

    return NextResponse.json(generateAnalysis(profile, transactions, goals), { status: 200 });

  } catch (error) {
    console.error('AI Score generation error', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function generateAnalysis(profile, transactions, goals) {
  let score = 50; 
  let monthlyIncome = 0;
  let expensesTotal = 0;
  let savingsAdded = 0;
  let alerts = [];
  let categoryTotals = {};

  // Determine actual income vs declared
  const incomeStr = profile?.incomeLevel || '';
  let declaredIncome = 2500; // default assumptions
  if (incomeStr.includes('< 1500')) declaredIncome = 1200;
  if (incomeStr.includes('3000')) declaredIncome = 4000;
  if (incomeStr.includes('> 5000')) declaredIncome = 6000;

  // Aggregate transactions
  transactions.forEach(t => {
    if (t.type === 'INCOME') {
      monthlyIncome += t.amount;
    } else if (t.type === 'EXPENSE') {
      expensesTotal += t.amount;
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    } else {
      savingsAdded += t.amount; // SAVINGS_DEPOSIT
    }
  });

  const effectiveIncome = Math.max(monthlyIncome, declaredIncome);
  
  // 1. Discipline des dépenses (30 points)
  const expenseRatio = expensesTotal / effectiveIncome;
  let disciplineScore = 0;
  if (expenseRatio < 0.5) disciplineScore = 30;
  else if (expenseRatio < 0.75) disciplineScore = 20;
  else if (expenseRatio < 0.9) disciplineScore = 10;
  else {
    alerts.push({ type: 'danger', message: 'Dépenses très élevées : Vous dépensez presque la totalité de vos revenus.' });
  }

  // 2. Épargne (30 points)
  const savingsRatio = savingsAdded / effectiveIncome;
  let savingsScore = 0;
  if (savingsRatio >= 0.2) savingsScore = 30;
  else if (savingsRatio >= 0.1) savingsScore = 20;
  else if (savingsRatio > 0) savingsScore = 10;
  else {
    alerts.push({ type: 'warning', message: 'Votre capacité d\'épargne est faible. Essayez de réserver au moins 10% de votre revenu.' });
  }

  // 3. Comportement / Risque (20 points)
  let riskScore = 15;
  if (profile?.impulsivityLevel?.includes('Souvent')) {
    riskScore -= 10;
    alerts.push({ type: 'info', message: 'Vous avez tendance à acheter impulsivement. Pensez à la règle des 48h avant achat.' });
  }
  if (profile?.planningLevel?.includes('Jamais')) riskScore -= 5;

  // 4. Objectifs (20 points)
  let goalsScore = goals.length > 0 ? 10 : 0;
  let onTrack = false;
  goals.forEach(g => {
    if (g.currentAmount > 0) onTrack = true;
  });
  if (onTrack) goalsScore += 10;
  else if (goals.length > 0) {
    alerts.push({ type: 'warning', message: 'Vous avez des objectifs, mais n\'avez pas encore épargné pour eux ce mois-ci.' });
  }

  score = Math.min(100, Math.max(0, disciplineScore + savingsScore + riskScore + goalsScore));

  // Specific Logic Analysis
  const loisirsTotal = categoryTotals['Loisirs'] || 0;
  if (effectiveIncome > 0 && (loisirsTotal / effectiveIncome) > 0.3) {
    alerts.push({ type: 'warning', message: 'Vos dépenses de loisirs dépassent 30% de votre revenu. Les réduire pourrait améliorer grandement votre épargne.' });
  }
  
  if (expensesTotal > effectiveIncome && effectiveIncome > 0) {
    alerts.push({ type: 'danger', message: 'Déficit mensuel detecté. Vos dépenses ont dépassé vos revenus ce mois-ci.' });
  }

  if (alerts.length === 0) {
    alerts.push({ type: 'success', message: 'Félicitations, vos habitudes financières sont très saines ! Continuez ainsi.' });
  }

  return {
    score,
    breakdown: {
      discipline: disciplineScore,
      savings: savingsScore,
      behavior: riskScore,
      goals: goalsScore
    },
    alerts
  };
}
