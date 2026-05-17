export function getNetworkInsights(userId, userScore) {
  try {
    const activeUsers = 12450;
    const avgScore = 65;
    
    let percentile = 50;
    const scoreDiff = userScore - avgScore;
    percentile = Math.min(99, Math.max(1, 50 + (scoreDiff * 2)));

    return {
      activeUsers: activeUsers,
      averageNetworkScore: avgScore,
      userPercentile: Math.round(percentile),
      insight: `Vous êtes dans le top ${100 - Math.round(percentile)}% des utilisateurs de Fin.AI.`
    };
  } catch (err) {
    return null;
  }
}
