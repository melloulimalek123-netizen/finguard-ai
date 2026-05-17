import db from '@/lib/db';

export function getNetworkInsights(userId, userScore) {
  try {
    const communityStats = db.prepare('SELECT AVG(healthScore) as avgScore, COUNT(*) as userCount FROM financial_history').get();
    
    let percentile = 50;
    if (communityStats && communityStats.userCount > 0) {
      // Mock logic for percentile based on average score
      const scoreDiff = userScore - communityStats.avgScore;
      percentile = Math.min(99, Math.max(1, 50 + (scoreDiff * 2)));
    }

    return {
      activeUsers: communityStats ? communityStats.userCount : 1,
      averageNetworkScore: communityStats ? Math.round(communityStats.avgScore) : 50,
      userPercentile: Math.round(percentile),
      insight: `Vous êtes dans le top ${100 - Math.round(percentile)}% des utilisateurs de Fin.AI.`
    };
  } catch (err) {
    return null;
  }
}
