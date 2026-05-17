import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';
import { analyzeFinancialData } from '@/lib/engines/analyticsEngine';
import { generatePredictions } from '@/lib/engines/predictionEngine';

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
    const goals = profileData.goals || [];
    const transactions = profileData.transactions || [];
    
    // Add id to goals dynamically for predictions engine
    const mappedGoals = goals.map((g, idx) => ({ ...g, id: idx + 1, createdAt: new Date() }));

    const incomeLevel = profileData.income?.toString() || '3000';
    const analytics = analyzeFinancialData(transactions, incomeLevel);
    const predictions = generatePredictions(analytics, mappedGoals);

    // Merge predictions into goals
    const annotatedGoals = mappedGoals.map(g => {
      const proj = predictions.goalsProjections.find(p => p.id === g.id);
      return { ...g, projection: proj || null };
    });

    return NextResponse.json({ goals: annotatedGoals, predictions }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request) {
  const decoded = getDecodedToken(request);
  if (!decoded) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { goalName, goalType, targetAmount, deadline } = await request.json();

    if (!goalName || !targetAmount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Mock API Success
    return NextResponse.json({ message: 'Goal created (Mock)', id: 999 }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  const decoded = getDecodedToken(request);
  if (!decoded) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { goalId, addedAmount } = await request.json();

    if (!goalId || !addedAmount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Mock API Success
    return NextResponse.json({ message: 'Goal updated and savings recorded (Mock)' }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
