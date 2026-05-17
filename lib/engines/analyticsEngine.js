export function analyzeFinancialData(transactions, incomeLevel) {
  let income = 0;
  let expensesTotal = 0;
  let savingsTotal = 0;
  const expenseByCategory = {};

  transactions.forEach(t => {
    if (t.type === 'INCOME') {
      income += t.amount;
    } else if (t.type === 'EXPENSE') {
      expensesTotal += t.amount;
      expenseByCategory[t.category] = (expenseByCategory[t.category] || 0) + t.amount;
    } else if (t.type === 'SAVINGS_DEPOSIT') {
      savingsTotal += t.amount;
    }
  });

  const estimatedIncome = income > 0 ? income : (parseFloat(incomeLevel) || 2000); // Fallback

  const savingsRate = estimatedIncome > 0 ? (savingsTotal / estimatedIncome) * 100 : 0;
  const expenseRatio = estimatedIncome > 0 ? (expensesTotal / estimatedIncome) * 100 : 0;
  const balance = estimatedIncome - expensesTotal - savingsTotal;

  // Anomalies Detection
  const anomalies = [];
  const ratios = Object.entries(expenseByCategory).map(([category, amount]) => ({
    category,
    amount,
    ratio: (amount / estimatedIncome) * 100
  }));

  const leisure = ratios.find(r => r.category === 'Loisirs');
  if (leisure && leisure.ratio > 30) {
    anomalies.push({
      type: 'HIGH_LEISURE',
      message: `Your leisure spending is extremely high (${leisure.ratio.toFixed(1)}% of income).`,
      impactAmount: leisure.amount * 0.3 // Suggest checking 30% of it
    });
  }

  const housing = ratios.find(r => r.category === 'Logement');
  if (housing && housing.ratio > 40) {
    anomalies.push({
      type: 'HIGH_HOUSING',
      message: `Housing takes up ${housing.ratio.toFixed(1)}% of your income, which is above the recommended 30-33%.`,
      impactAmount: 0
    });
  }

  if (expenseRatio > 90) {
    anomalies.push({
      type: 'HIGH_EXPENSE_RATIO',
      message: `You are spending ${expenseRatio.toFixed(1)}% of your income. Critical risk of debt.`,
      impactAmount: expensesTotal * 0.15
    });
  } else if (savingsRate === 0) {
    anomalies.push({
      type: 'NO_SAVINGS',
      message: `You haven't saved anything this month.`,
      impactAmount: estimatedIncome * 0.10
    });
  }

  return {
    income: estimatedIncome,
    expensesTotal,
    savingsTotal,
    savingsRate,
    expenseRatio,
    balance,
    expenseByCategory: ratios.sort((a,b) => b.amount - a.amount),
    anomalies
  };
}
