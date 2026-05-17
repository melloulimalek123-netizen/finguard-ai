import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'finguard_super_secret_key_123';

function generateMockProfile(answers) {
  let score = 50; 
  let type = "L'Équilibré";
  
  // 1. Income Mapping
  let incomeNum = 2000;
  if (answers.income?.includes('< 1500')) incomeNum = 1200;
  else if (answers.income?.includes('1500')) incomeNum = 2200;
  else if (answers.income?.includes('3000')) incomeNum = 4000;
  else if (answers.income?.includes('> 5000')) incomeNum = 6500;

  // 2. Savings Ratio
  let savingsRatio = 0.1;
  if (answers.savingsRate?.includes('0 %')) { savingsRatio = 0; score -= 20; }
  else if (answers.savingsRate?.includes('< 10')) { savingsRatio = 0.05; score -= 5; }
  else if (answers.savingsRate?.includes('10 % - 20')) { savingsRatio = 0.15; score += 10; }
  else if (answers.savingsRate?.includes('> 20')) { savingsRatio = 0.25; score += 20; }

  // 3. Habits & Stress
  if (answers.habits?.includes('prudent')) score += 15;
  if (answers.habits?.includes('impulsif')) score -= 15;
  
  if (answers.stress?.includes('Pas du tout')) score += 10;
  if (answers.stress?.includes('Très souvent')) score -= 10;
  
  // 4. Debt
  if (answers.debt?.includes('Aucune')) score += 10;
  else if (answers.debt?.includes('consommation') || answers.debt?.includes('étudiantes')) score -= 15;

  score = Math.max(10, Math.min(100, score));

  // 5. Determine Profile Type
  if (score >= 80) type = "Le Stratège";
  else if (score < 40) type = "L'Impulsif";
  else if (answers.habits?.includes('prudent')) type = "Le Prudent";
  else if (answers.goal?.includes('Investissement')) type = "L'Aventurier";

  // 6. Generate Mock Transactions
  const transactions = [];
  transactions.push({ type: 'INCOME', category: 'Revenus', amount: incomeNum, desc: answers.status || 'Salaire' });
  
  const savedAmount = Math.round(incomeNum * savingsRatio);
  if (savedAmount > 0) {
    transactions.push({ type: 'SAVINGS_DEPOSIT', category: 'Épargne / Investissement', amount: savedAmount, desc: 'Virement automatique' });
  }

  // Generate Expenses based on biggestExpense
  let remainingForExpenses = incomeNum - savedAmount;
  let biggestExpCategory = answers.biggestExpense?.split(' /')[0] || 'Loisirs';
  
  // Housing is standard, unless it's their biggest
  let housingAmount = Math.round(incomeNum * 0.3); 
  if (answers.debt?.includes('immobilier')) housingAmount = Math.round(incomeNum * 0.35);
  
  transactions.push({ type: 'EXPENSE', category: 'Logement', amount: housingAmount, desc: 'Loyer / Crédit' });
  remainingForExpenses -= housingAmount;

  // Biggest Custom Expense
  let biggestAmount = Math.round(remainingForExpenses * 0.5);
  transactions.push({ type: 'EXPENSE', category: biggestExpCategory, amount: biggestAmount, desc: 'Dépense principale' });
  remainingForExpenses -= biggestAmount;

  // Other expenses
  if (remainingForExpenses > 0) {
    transactions.push({ type: 'EXPENSE', category: 'Alimentation', amount: Math.round(remainingForExpenses * 0.6), desc: 'Courses' });
    transactions.push({ type: 'EXPENSE', category: 'Factures', amount: Math.round(remainingForExpenses * 0.4), desc: 'Électricité / Internet' });
  }

  // 7. Subscriptions
  const subscriptions = [
    { name: 'Abonnement Internet', amount: 35 }
  ];
  if (answers.habits?.includes('impulsif') || biggestExpCategory === 'Loisirs') {
    subscriptions.push({ name: 'Netflix', amount: 13.99 }, { name: 'Spotify', amount: 10.99 }, { name: 'Amazon Prime', amount: 6.99 });
  }

  // 8. Goals
  const goals = [];
  let goalTarget = incomeNum * 3;
  let currentGoal = savedAmount * 4;
  goals.push({ name: answers.goal || 'Fonds d\'urgence', amount: goalTarget, current: currentGoal });

  return {
    score,
    type,
    profileData: {
      type,
      income: incomeNum,
      habit: answers.habits || 'Équilibré',
      impulsivity: answers.habits?.includes('impulsif') ? 'Élevée' : 'Faible',
      risk: 'Modérée',
      transactions,
      subscriptions,
      goals
    }
  };
}

export async function POST(request) {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const currentToken = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = jwt.verify(currentToken, JWT_SECRET);
    } catch (err) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const answers = await request.json();
    const { score, type, profileData } = generateMockProfile(answers);

    // Create a NEW Token with the customized Profile Data
    const newToken = jwt.sign({ 
      userId: decoded.userId, 
      email: decoded.email,
      isDemo: decoded.isDemo,
      profileData 
    }, JWT_SECRET, { expiresIn: '7d' });

    return NextResponse.json({ 
      message: 'Profile saved and dashboard customized',
      result: { score, profileType: type },
      token: newToken
    }, { status: 200 });

  } catch (error) {
    console.error('Onboarding API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
