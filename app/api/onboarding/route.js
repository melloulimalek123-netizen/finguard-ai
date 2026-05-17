import db from '@/lib/db';
import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'finguard_super_secret_key_123';

// Helper pour évaluer le score et le profil
function calculateProfileAndScore(answers) {
  let score = 50; // Base score
  let type = "Équilibré";

  // Score logic
  if (answers.savesMonthly?.includes('régulièrement')) score += 15;
  if (answers.savesMonthly?.includes('parfois')) score += 5;
  if (answers.savesMonthly?.includes('Rarement') || answers.savesMonthly?.includes('Jamais')) score -= 10;

  if (answers.impulsivityLevel?.includes('Jamais')) score += 10;
  if (answers.impulsivityLevel?.includes('Souvent') || answers.impulsivityLevel?.includes('Très souvent')) score -= 15;

  if (answers.planningLevel?.includes('Toujours')) score += 15;
  if (answers.planningLevel?.includes('Rarement') || answers.planningLevel?.includes('Jamais')) score -= 10;

  if (answers.needsVsWants?.includes('besoins')) score += 10;
  if (answers.needsVsWants?.includes('plaisirs')) score -= 10;

  // Clamping score between 10 and 100
  score = Math.max(10, Math.min(100, score));

  // Profile Type Logic
  if (score >= 80) {
    type = "Le Stratège";
  } else if (score < 40) {
    type = "L'Impulsif";
  } else if (answers.riskTolerance?.includes('Très élevée') || answers.riskTolerance?.includes('Élevée')) {
    type = "L'Aventurier";
  } else if (answers.riskTolerance?.includes('Très faible') || answers.riskTolerance?.includes('Faible')) {
    type = "Le Prudent";
  } else {
    type = "L'Équilibré";
  }

  return { score, type };
}

export async function POST(request) {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const userId = decoded.userId;
    const body = await request.json();

    const {
      incomeLevel,
      spendingHabit,
      impulsivityLevel,
      riskTolerance,
      planningLevel,
      financialGoal
    } = body;

    // Calculate score and profile
    const { score, type } = calculateProfileAndScore(body);

    // Check if profile exists
    const existing = db.prepare('SELECT id FROM behavior_profiles WHERE userId = ?').get(userId);

    if (existing) {
      db.prepare(`
        UPDATE behavior_profiles SET 
          incomeLevel = ?, spendingHabit = ?, impulsivityLevel = ?, 
          riskTolerance = ?, planningLevel = ?, financialGoal = ?
        WHERE userId = ?
      `).run(incomeLevel, spendingHabit, impulsivityLevel, riskTolerance, planningLevel, financialGoal, userId);
    } else {
      db.prepare(`
        INSERT INTO behavior_profiles (
          userId, incomeLevel, spendingHabit, impulsivityLevel, 
          riskTolerance, planningLevel, financialGoal
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(userId, incomeLevel, spendingHabit, impulsivityLevel, riskTolerance, planningLevel, financialGoal);
    }

    return NextResponse.json({ 
      message: 'Profile saved successfully',
      result: { score, profileType: type }
    }, { status: 200 });
  } catch (error) {
    console.error('Onboarding API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const profile = db.prepare('SELECT * FROM behavior_profiles WHERE userId = ?').get(decoded.userId);
    
    return NextResponse.json({ profile: profile || null }, { status: 200 });

  } catch (error) {
    console.error('Onboarding API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
