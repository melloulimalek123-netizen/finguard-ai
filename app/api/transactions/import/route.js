import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

function verifyToken(req) {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.split(' ')[1];
  try {
    return jwt.verify(token, process.env.JWT_SECRET || 'finguard_super_secret_key_123');
  } catch (e) {
    return null;
  }
}

export async function POST(req) {
  try {
    const user = verifyToken(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { transactions } = body;

    if (!Array.isArray(transactions) || transactions.length === 0) {
      return NextResponse.json({ error: 'Format invalide ou aucune transaction.' }, { status: 400 });
    }

    // Mock API Success
    return NextResponse.json({ success: true, count: transactions.length, message: `${transactions.length} transactions imported (Mock).` }, { status: 201 });
  } catch (error) {
    console.error('Import error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
