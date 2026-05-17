export function generatePredictions(analyticsContext, goals) {
  const { savingsTotal, savingsRate, income } = analyticsContext;
  
  // Predict future savings
  const estimatedMonthlySavings = savingsRate > 0 ? (savingsRate / 100) * income : (income * 0.05); // Assume 5% if currently 0 but still want to project a default scenario

  const predictions = {
    monthlySavingsCapacity: estimatedMonthlySavings,
    savingsIn1Month: savingsTotal + estimatedMonthlySavings,
    savingsIn3Months: savingsTotal + (estimatedMonthlySavings * 3),
    savingsIn6Months: savingsTotal + (estimatedMonthlySavings * 6),
    goalsProjections: []
  };

// Predict Goal Completion Times
  if (goals && goals.length > 0) {
    goals.forEach(goal => {
      const remainingAmount = goal.targetAmount - goal.currentAmount;
      let status = 'STALLED';
      let monthsToCompletion = Infinity;

      if (remainingAmount <= 0) {
        status = 'COMPLETED';
        monthsToCompletion = 0;
      } else if (estimatedMonthlySavings > 0) {
        monthsToCompletion = remainingAmount / estimatedMonthlySavings;
        status = 'ON_TRACK';
      }

      // Check schedule if deadline exists
      let scheduleStatus = 'ON_TIME';
      if (goal.deadline && status !== 'COMPLETED' && status !== 'STALLED') {
        const targetDate = new Date(goal.deadline);
        const now = new Date();
        const diffMonths = (targetDate.getFullYear() - now.getFullYear()) * 12 + (targetDate.getMonth() - now.getMonth());
        
        if (monthsToCompletion > diffMonths + 1) {
          scheduleStatus = 'BEHIND';
        } else if (monthsToCompletion < diffMonths - 1) {
          scheduleStatus = 'AHEAD';
        }
      } else if (status === 'STALLED' && goal.deadline) {
        scheduleStatus = 'BEHIND';
      }

      predictions.goalsProjections.push({
        id: goal.id,
        goalName: goal.goalName,
        goalType: goal.goalType || 'Custom',
        monthsToCompletion: monthsToCompletion === Infinity ? Infinity : Number(monthsToCompletion.toFixed(1)),
        status: status,
        scheduleStatus
      });
    });
  }

  return predictions;
}

export function suggestGoals(analyticsContext, profile) {
  const suggestions = [];
  const { savingsRate, anomalies, income } = analyticsContext;

  if (savingsRate < 10) {
    suggestions.push({
      suggestion: 'Build an Emergency Fund',
      description: `Save ${(income * 0.1).toFixed(0)}€ (10% of income) next month to build your safety net.`,
      targetAmount: income * 0.1,
      timeframeMonths: 1
    });
  }

  const highLeisure = anomalies.find(a => a.type === 'HIGH_LEISURE');
  if (highLeisure) {
    suggestions.push({
      suggestion: 'Reduce Leisure Spending',
      description: `Cut your leisure expenses by 15% to save an extra ${highLeisure.impactAmount.toFixed(0)}€.`,
      targetAmount: highLeisure.impactAmount,
      timeframeMonths: 1
    });
  }

  // General wealth building goal if doing well
  if (savingsRate >= 20 && profile?.riskTolerance !== 'Très faible') {
    suggestions.push({
      suggestion: 'Invest in ETF',
      description: `Achieve a ${savingsRate + 5}% savings rate to invest in a diversified index fund.`,
      targetAmount: income * 0.05,
      timeframeMonths: 3
    });
  }

  return suggestions;
}

export function simulateFutureImpact(analytics, yearlyLoss) {
  const monthlySavings = (analytics.savingsRate / 100) * analytics.income;
  const current5YearSavings = monthlySavings * 12 * 5;
  const potential5YearWaste = yearlyLoss * 5;

  return {
    monthlySavingsCapacity: monthlySavings,
    current5YearSavings,
    potentialWasteAvoided: potential5YearWaste,
    optimized5YearSavings: current5YearSavings + potential5YearWaste
  };
}
