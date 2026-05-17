import db from '@/lib/db';
import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';
import { evaluateUser } from '@/lib/engines/aiEngine';
import { calculateFinancialHealthIndex } from '@/lib/engines/optimizationEngine';
import { detectWaste } from '@/lib/engines/wasteDetectionEngine';
import { simulateFutureImpact } from '@/lib/engines/predictionEngine';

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
    const profile = db.prepare('SELECT * FROM behavior_profiles WHERE userId = ?').get(userId);
    const transactions = db.prepare('SELECT * FROM transactions WHERE userId = ?').all(userId);
    const goalsList = db.prepare('SELECT * FROM goals WHERE userId = ?').all(userId);

    // Call the intelligent evaluation engine
    const evaluation = evaluateUser(transactions, profile, goalsList);
    const { analytics, predictions } = evaluation;

    const healthIndex = calculateFinancialHealthIndex(analytics, goalsList);
    const wasteData = detectWaste(analytics);
    const futureImpact = simulateFutureImpact(analytics, wasteData.totalYearlyLoss);

    const evolution = [
      { month: 'Semaine 1', depenses: analytics.expensesTotal * 0.2, epargne: analytics.savingsTotal * 0.1 },
      { month: 'Semaine 2', depenses: analytics.expensesTotal * 0.4, epargne: analytics.savingsTotal * 0.3 },
      { month: 'Semaine 3', depenses: analytics.expensesTotal * 0.7, epargne: analytics.savingsTotal * 0.6 },
      { month: 'Aujourd\'hui', depenses: analytics.expensesTotal, epargne: analytics.savingsTotal },
    ];

    let tip = null;
    if (evaluation.recommendations.length > 0) {
      tip = evaluation.recommendations[0].action;
    }

    let type = "L'Équilibré";
    if (healthIndex.score >= 80) type = "Le Stratège";
    else if (healthIndex.score < 40) type = "L'Impulsif";
    else if (profile?.riskTolerance?.includes('Très élevée') || profile?.riskTolerance?.includes('Élevée')) type = "L'Aventurier";
    else if (profile?.riskTolerance?.includes('Très faible') || profile?.riskTolerance?.includes('Faible')) type = "Le Prudent";

    const pointsWon = Math.floor(Math.random() * 15) + 10;
    const percentile = Math.min(99, Math.floor(healthIndex.score * 0.95));

    return NextResponse.json({
      income: analytics.income,
      expensesTotal: analytics.expensesTotal,
      savingsTotal: analytics.savingsTotal,
      investments: 0,
      balance: analytics.balance,
      expensesByCategory: analytics.expenseByCategory.length > 0 ? analytics.expenseByCategory.map(e => ({ name: e.category, value: e.amount })) : [{ name: 'Vide', value: 1 }],
      evolution,
      tip,
      score: healthIndex.score,
      healthCategory: healthIndex.category,
      riskLevel: healthIndex.riskLevel,
      profileType: type,
      pointsWon,
      percentile,
      wasteData,
      futureImpact
    }, { status: 200 });

  } catch (error) {
    console.error('Dashboard Error', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
