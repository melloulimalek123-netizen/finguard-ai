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

export async function POST(req) {
  const userId = getUserId(req);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { likes, confusing, usefulness, rating } = await req.json();

    const stmt = db.prepare('INSERT INTO tester_feedback (userId, likes, confusing, usefulness, rating) VALUES (?, ?, ?, ?, ?)');
    stmt.run(userId, likes, confusing, usefulness, rating);

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('Feedback Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
