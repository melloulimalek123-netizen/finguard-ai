import { analyzeFinancialData } from './analyticsEngine';
import { generatePredictions, suggestGoals } from './predictionEngine';

export function evaluateUser(transactions, profile, goals) {
  const analytics = analyzeFinancialData(transactions, profile?.incomeLevel);
  const predictions = generatePredictions(analytics, goals);
  const suggestedGoals = suggestGoals(analytics, profile);

  const recommendations = [];

  // Generate Structured Reasoning based on Anomalies
  analytics.anomalies.forEach(anomaly => {
    if (anomaly.type === 'HIGH_LEISURE') {
      recommendations.push({
        observation: `You are spending ${analytics.expenseByCategory.find(c => c.category === 'Loisirs')?.ratio.toFixed(1)}% of your income on leisure.`,
        diagnosis: "This is above recommended levels and reduces your savings capacity significantly.",
        action: "Reduce leisure spending by 10% to 15% starting this week.",
        impact: `This would free up ${Math.round(anomaly.impactAmount)}€/month, generating ${Math.round(anomaly.impactAmount * 12)}€/year to improve your financial stability.`
      });
    }

    if (anomaly.type === 'NO_SAVINGS') {
      recommendations.push({
        observation: "You haven't transferred any money to savings / investments this month.",
        diagnosis: "Living paycheck to paycheck leaves you vulnerable to unexpected expenses.",
        action: "Automate a transfer of 5% of your income on payday.",
        impact: `Automating just 5% (${Math.round(anomaly.impactAmount / 2)}€) creates a safety net of ${Math.round(anomaly.impactAmount * 6)}€ in 12 months.`
      });
    }

    if (anomaly.type === 'HIGH_EXPENSE_RATIO') {
      recommendations.push({
        observation: `Your overall expense ratio is very high (${analytics.expenseRatio.toFixed(1)}%).`,
        diagnosis: "A high expense ratio means your fixed and variable costs are eating all your liquidity.",
        action: "Audit your fixed subscriptions and cut non-essential recurring payments.",
        impact: "Lowering standard expenses by 10% will restore budgeting balance and prevent debt accumulation."
      });
    }
  });

  // Generate Structured Reasoning based on Profile & Goals
  if (predictions.goalsProjections.length > 0) {
    const stalled = predictions.goalsProjections.find(p => p.status === 'STALLED');
    if (stalled) {
      recommendations.push({
        observation: `Your goal "${stalled.goalName}" is stalled.`,
        diagnosis: "Because your current monthly savings capacity is effectively zero.",
        action: "Focus entirely on reducing your top expense category this month.",
        impact: "Restarting your savings engine will reactivate the compound growth of your investments."
      });
    }

    const onTrack = predictions.goalsProjections.filter(p => p.status === 'ON_TRACK');
    if (onTrack.length > 0) {
      recommendations.push({
        observation: `You are actively funding ${onTrack.length} goal(s).`,
        diagnosis: "Your savings consistency is yielding concrete results.",
        action: "Maintain your current budget structure.",
        impact: `At your current pace, you will reach "${onTrack[0].goalName}" in ${onTrack[0].monthsToCompletion} month(s).`
      });
    }
  }

  // Fallback / Positive affirmation
  if (recommendations.length === 0) {
    recommendations.push({
      observation: "Your budget is well balanced across all major categories.",
      diagnosis: "You exhibit strong financial discipline.",
      action: "Consider increasing your risk tolerance for long-term investments.",
      impact: "Transitioning extra liquidity to index funds can combat inflation efficiently."
    });
  }

  // Score Calculation based on Analytics
  let score = 50;
  if (analytics.savingsRate >= 20) score += 30;
  else if (analytics.savingsRate >= 10) score += 15;
  if (analytics.expenseRatio < 80) score += 20;
  if (analytics.anomalies.length === 0) score += 10;

  score = Math.min(100, Math.max(10, score));

  return {
    analytics,
    predictions,
    suggestedGoals,
    recommendations,
    score
  };
}
