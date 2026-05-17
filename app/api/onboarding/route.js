import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'finguard_super_secret_key_123';

function calculateProfileAndScore(answers) {
  let score = 50; 
  let type = "Équilibré";

  if (answers.savesMonthly?.includes('régulièrement')) score += 15;
  if (answers.savesMonthly?.includes('parfois')) score += 5;
  if (answers.savesMonthly?.includes('Rarement') || answers.savesMonthly?.includes('Jamais')) score -= 10;

  if (answers.impulsivityLevel?.includes('Jamais')) score += 10;
  if (answers.impulsivityLevel?.includes('Souvent') || answers.impulsivityLevel?.includes('Très souvent')) score -= 15;

  if (answers.planningLevel?.includes('Toujours')) score += 15;
  if (answers.planningLevel?.includes('Rarement') || answers.planningLevel?.includes('Jamais')) score -= 10;

  if (answers.needsVsWants?.includes('besoins')) score += 10;
  if (answers.needsVsWants?.includes('plaisirs')) score -= 10;

  score = Math.max(10, Math.min(100, score));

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
    const body = await request.json();
    const { score, type } = calculateProfileAndScore(body);

    return NextResponse.json({ 
      message: 'Profile saved successfully (Mock)',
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

    const profileData = decoded.profileData || {};
    const profile = profileData.type ? {
      incomeLevel: profileData.income?.toString() || '3000',
      spendingHabit: profileData.habit || 'Équilibré',
      impulsivityLevel: profileData.impulsivity || 'Modérée',
      riskTolerance: profileData.risk || 'Modérée',
      planningLevel: profileData.planning || 'Toujours'
    } : null;

    return NextResponse.json({ profile: profile || null }, { status: 200 });

  } catch (error) {
    console.error('Onboarding API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
