import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'finguard.db');
const db = new Database(dbPath, { verbose: console.log });

// Initialize database schema
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    passwordHash TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS behavior_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER UNIQUE NOT NULL,
    incomeLevel TEXT,
    spendingHabit TEXT,
    impulsivityLevel TEXT,
    riskTolerance TEXT,
    planningLevel TEXT,
    financialGoal TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('INCOME', 'EXPENSE', 'SAVINGS_DEPOSIT')),
    category TEXT,
    amount REAL NOT NULL,
    date DATETIME DEFAULT CURRENT_TIMESTAMP,
    description TEXT,
    FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS goals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    goalName TEXT NOT NULL,
    goalType TEXT DEFAULT 'Custom goal',
    targetAmount REAL NOT NULL,
    currentAmount REAL DEFAULT 0,
    deadline DATETIME,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    serviceName TEXT NOT NULL,
    amount REAL NOT NULL,
    cycle TEXT DEFAULT 'monthly',
    isActive BOOLEAN DEFAULT 1,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS debts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    debtName TEXT NOT NULL,
    totalAmount REAL NOT NULL,
    remainingAmount REAL NOT NULL,
    interestRate REAL DEFAULT 0,
    minimumPayment REAL DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS investments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    assetName TEXT NOT NULL,
    assetType TEXT NOT NULL,
    amountInvested REAL NOT NULL,
    currentValue REAL NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS financial_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    snapshotDate DATETIME DEFAULT CURRENT_TIMESTAMP,
    netWorth REAL NOT NULL,
    healthScore INTEGER NOT NULL,
    FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS community_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER UNIQUE NOT NULL,
    optIn BOOLEAN DEFAULT 0,
    publicNickname TEXT,
    rankTier TEXT DEFAULT 'Bronze',
    totalPoints INTEGER DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS tester_feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    likes TEXT,
    confusing TEXT,
    usefulness TEXT,
    rating INTEGER,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(userId) REFERENCES users(id) ON DELETE SET NULL
  );
`);

try {
  db.exec("ALTER TABLE goals ADD COLUMN goalType TEXT DEFAULT 'Custom goal'");
} catch (e) {
  // column already exists, safely ignore
}

export default db;
