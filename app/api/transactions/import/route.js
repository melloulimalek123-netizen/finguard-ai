import { NextResponse } from 'next/server';
import db from '@/lib/db';
import jwt from 'jsonwebtoken';

function verifyToken(req) {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.split(' ')[1];
  try {
    return jwt.verify(token, process.env.JWT_SECRET || 'supersecret');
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

    const insertTransaction = db.prepare(`
      INSERT INTO transactions (userId, amount, type, category, date, description)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    let count = 0;
    const batch = db.transaction((rows) => {
      for (const row of rows) {
        if (!row.amount || !row.type || !row.category || !row.date) continue;
        insertTransaction.run(
          user.userId,
          row.amount,
          row.type,
          row.category,
          row.date,
          row.description || 'Import Excel'
        );
        count++;
      }
    });

    batch(transactions);

    return NextResponse.json({ success: true, count, message: `${count} transactions imported.` }, { status: 201 });
  } catch (error) {
    console.error('Import error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
