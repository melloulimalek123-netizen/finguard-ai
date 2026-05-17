import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'finguard_super_secret_key_123';

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    // Mock API Auth - We accept anything in this stateless demo
    const mockUserId = 999000 + Math.floor(Math.random() * 1000);

    // Generate JWT
    const token = jwt.sign(
      { userId: mockUserId, email: email, isDemo: true, profileData: { type: 'Jeune Pro', income: 3200, habit: 'Équilibré', impulsivity: 'Modérée', risk: 'Modérée', transactions: [], goals: [] } },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const userData = { id: mockUserId, email: email };

    return NextResponse.json(
      { message: 'Login successful (Mock)', token, user: userData },
      { status: 200 }
    );
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
