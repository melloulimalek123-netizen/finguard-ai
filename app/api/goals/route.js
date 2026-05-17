import db from '@/lib/db';
import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';
import { analyzeFinancialData } from '@/lib/engines/analyticsEngine';
import { generatePredictions } from '@/lib/engines/predictionEngine';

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
    const goals = db.prepare('SELECT * FROM goals WHERE userId = ? ORDER BY createdAt DESC').all(userId);
    const transactions = db.prepare('SELECT * FROM transactions WHERE userId = ?').all(userId);
    const profile = db.prepare('SELECT * FROM behavior_profiles WHERE userId = ?').get(userId);

    const analytics = analyzeFinancialData(transactions, profile?.incomeLevel);
    const predictions = generatePredictions(analytics, goals);

    // Merge predictions into goals
    const annotatedGoals = goals.map(g => {
      const proj = predictions.goalsProjections.find(p => p.id === g.id);
      return { ...g, projection: proj || null };
    });

    return NextResponse.json({ goals: annotatedGoals, predictions }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request) {
  const userId = getUserId(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { goalName, goalType, targetAmount, deadline } = await request.json();

    if (!goalName || !targetAmount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const typeToUse = goalType || 'Custom goal';

    const info = db.prepare(`
      INSERT INTO goals (userId, goalName, goalType, targetAmount, deadline) 
      VALUES (?, ?, ?, ?, ?)
    `).run(userId, goalName, typeToUse, targetAmount, deadline);

    return NextResponse.json({ message: 'Goal created', id: info.lastInsertRowid }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  const userId = getUserId(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { goalId, addedAmount } = await request.json();

    if (!goalId || !addedAmount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const dbTx = db.transaction(() => {
      // 1. Update the goal amount
      const result = db.prepare('UPDATE goals SET currentAmount = currentAmount + ? WHERE id = ? AND userId = ?')
        .run(addedAmount, goalId, userId);

      if (result.changes === 0) {
        throw new Error('Goal not found or unauthorized');
      }

      // Fetch the goal to get its name
      const goal = db.prepare('SELECT goalName FROM goals WHERE id = ?').get(goalId);

      // 2. Insert the corresponding SAVINGS_DEPOSIT transaction
      db.prepare(`
        INSERT INTO transactions (userId, type, category, amount, description)
        VALUES (?, 'SAVINGS_DEPOSIT', 'Épargne Objectif', ?, ?)
      `).run(userId, addedAmount, `Dépôt: ${goal.goalName}`);
    });

    dbTx();

    return NextResponse.json({ message: 'Goal updated and savings recorded' }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
