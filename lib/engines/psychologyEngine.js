export function analyzePsychology(profile, anomalies) {
  const isImpulsive = profile?.impulsivityLevel === 'High' || (anomalies && anomalies.some(a => a.type === 'HIGH_LEISURE'));
  const needsDiscipline = profile?.spendingHabit === 'Dépensier' && (anomalies && anomalies.some(a => a.type === 'HIGH_EXPENSE_RATIO'));
  
  return {
    impulsive: isImpulsive,
    needsDiscipline,
    message: isImpulsive ? "Votre profil indique une tendance aux achats impulsifs. L'automatisation de l'épargne est fortement recommandée." : "Votre profil montre une bonne maîtrise de soi. Concentrez-vous sur la croissance à long terme."
  };
}
