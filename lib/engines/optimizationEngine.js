export function calculateFinancialHealthIndex(analytics, goals) {
  let score = 50;
  
  if (analytics.savingsRate >= 20) score += 30;
  else if (analytics.savingsRate >= 10) score += 15;
  
  if (analytics.expenseRatio < 80) score += 20;
  else if (analytics.expenseRatio > 95) score -= 20;
  
  if (analytics.anomalies.length === 0) score += 10;
  else score -= (analytics.anomalies.length * 5);

  score = Math.min(100, Math.max(10, score));

  let category = "Unstable";
  let riskLevel = "High";

  if (score >= 85) {
    category = "Elite";
    riskLevel = "Very Low";
  } else if (score >= 70) {
    category = "Strong";
    riskLevel = "Low";
  } else if (score >= 50) {
    category = "Improving";
    riskLevel = "Moderate";
  } else if (score >= 30) {
    category = "Unstable";
    riskLevel = "High";
  } else {
    category = "Critical";
    riskLevel = "Extreme";
  }

  return {
    score,
    category,
    riskLevel,
    trend: 'Improving'
  };
}
