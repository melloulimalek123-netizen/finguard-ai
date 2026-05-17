import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';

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
    const transactions = decoded.profileData?.transactions || [];
    // Ensure all transactions have dates for sorting
    const mappedTx = transactions.map(t => ({
      ...t, 
      date: t.date || new Date().toISOString(),
      id: Math.random().toString(36).substr(2, 9)
    }));
    return NextResponse.json({ transactions: mappedTx }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request) {
  const decoded = getDecodedToken(request);
  if (!decoded) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { type, category, amount, description } = await request.json();

    if (!type || !amount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Mock API Success
    return NextResponse.json({ message: 'Transaction added (Mock)', id: 999 }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
