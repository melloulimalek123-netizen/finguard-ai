export function detectWaste(analytics, subscriptions = []) {
  const alerts = [];
  let yearlyLoss = 0;

  analytics.anomalies.forEach(anomaly => {
    if (anomaly.type === 'HIGH_LEISURE') {
      const monthlyWaste = anomaly.impactAmount;
      yearlyLoss += monthlyWaste * 12;
      alerts.push({
        type: 'LEISURE_SPIKE',
        description: 'Excessive spending on leisure detected.',
        monthlyWaste,
        yearlyLoss: monthlyWaste * 12,
        action: 'Reduce non-essential leisure activities by 15% to stop the leak.'
      });
    }
    if (anomaly.type === 'HIGH_EXPENSE_RATIO') {
      const monthlyWaste = anomaly.impactAmount;
      yearlyLoss += monthlyWaste * 12;
      alerts.push({
        type: 'HIGH_SUBSCRIPTIONS',
        description: 'High fixed expenses are draining your budget.',
        monthlyWaste,
        yearlyLoss: monthlyWaste * 12,
        action: 'Audit your subscriptions and cut the ones you do not use daily.'
      });
    }
  });

  if (subscriptions && subscriptions.length > 3) {
    const totalSubsCost = subscriptions.reduce((sum, sub) => sum + sub.amount, 0);
    const zombieWaste = totalSubsCost * 0.2; // 20% estimated overlap/unused
    yearlyLoss += zombieWaste * 12;
    alerts.push({
      type: 'ZOMBIE_SUBSCRIPTIONS',
      description: `You have ${subscriptions.length} active subscriptions. Potential unused overlap.`,
      monthlyWaste: zombieWaste,
      yearlyLoss: zombieWaste * 12,
      action: 'Review your subscriptions and cancel overlapping services (e.g., multiple streaming platforms).'
    });
  }

  return {
    alerts,
    totalYearlyLoss: yearlyLoss
  };
}
