import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';
import { evaluateUser } from '@/lib/engines/aiEngine';
import { calculateFinancialHealthIndex } from '@/lib/engines/optimizationEngine';
import { detectWaste } from '@/lib/engines/wasteDetectionEngine';
import { simulateFutureImpact } from '@/lib/engines/predictionEngine';

const JWT_SECRET = process.env.JWT_SECRET || 'finguard_super_secret_key_123';

function getDecodedToken(request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded;
  } catch {
    return null;
  }
}

export async function GET(request) {
  const decoded = getDecodedToken(request);
  if (!decoded) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const profileData = decoded.profileData || {};
    
    const profile = profileData.type ? {
      incomeLevel: profileData.income?.toString() || '3000',
      spendingHabit: profileData.habit || 'Équilibré',
      impulsivityLevel: profileData.impulsivity || 'Modérée',
      riskTolerance: profileData.risk || 'Modérée',
    } : null;
    
    const transactions = profileData.transactions || [];
    const goalsList = profileData.goals || [];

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
    if (evaluation.recommendations && evaluation.recommendations.length > 0) {
      tip = evaluation.recommendations[0].action;
    }

    let type = profileData.type || "L'Équilibré";
    if (healthIndex.score >= 80) type = "Le Stratège";
    else if (healthIndex.score < 40) type = "L'Impulsif";

    const pointsWon = Math.floor(Math.random() * 15) + 10;
    const percentile = Math.min(99, Math.floor(healthIndex.score * 0.95));

    return NextResponse.json({
      income: analytics.income || 0,
      expensesTotal: analytics.expensesTotal || 0,
      savingsTotal: analytics.savingsTotal || 0,
      investments: 0,
      balance: analytics.balance || 0,
      expensesByCategory: analytics.expenseByCategory?.length > 0 ? analytics.expenseByCategory.map(e => ({ name: e.category, value: e.amount })) : [{ name: 'Vide', value: 1 }],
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
