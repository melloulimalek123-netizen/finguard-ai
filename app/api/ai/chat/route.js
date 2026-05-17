import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';
import { evaluateUser } from '@/lib/engines/aiEngine';
import { calculateFinancialHealthIndex } from '@/lib/engines/optimizationEngine';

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

export async function POST(request) {
  const decoded = getDecodedToken(request);
  if (!decoded) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { message } = await request.json();
    if (!message) return NextResponse.json({ error: 'Message empty' }, { status: 400 });

    const q = message.toLowerCase();
    
    const profileData = decoded.profileData || {};
    const profile = profileData.type ? {
      incomeLevel: profileData.income?.toString() || '3000',
      spendingHabit: profileData.habit || 'Équilibré',
      impulsivityLevel: profileData.impulsivity || 'Modérée',
      riskTolerance: profileData.risk || 'Modérée',
    } : null;
    
    const goals = profileData.goals || [];
    const transactions = profileData.transactions || [];

    // Call the intelligent evaluation engine
    const evaluation = evaluateUser(transactions, profile, goals);
    const { analytics, recommendations } = evaluation;
    const healthIndex = calculateFinancialHealthIndex(analytics, goals);

    let textReply = null;
    let cardReply = recommendations;

    if (q.includes('salut') || q.includes('bonjour') || q.includes('hello')) {
      textReply = `Bonjour ! 👋 Je suis Fin.AI, votre plateforme d'optimisation financière. J'ai analysé vos relevés et vous êtes dans la catégorie **${healthIndex.category}** (Indice: ${healthIndex.score}/100). Voici mes recommandations :`;
    } else if (q.includes('score') || q.includes('indice') || q.includes('santé')) {
      textReply = `Votre Indice de Santé Financière est actuellement à **${healthIndex.score}/100**, ce qui vous place dans la catégorie **${healthIndex.category}** (Risque ${healthIndex.riskLevel}).`;
    } else if (recommendations.length === 0) {
      textReply = "Je dois dire que votre budget est plutôt stable pour l'instant ! Avez-vous une question précise ?";
    }

    // Simulate network delay
    await new Promise(r => setTimeout(r, 1000));

    return NextResponse.json({ reply: textReply, cards: cardReply }, { status: 200 });

  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
