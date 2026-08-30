/**
 * Trip Insight Engine
 * ===================
 * Pure rule-based function — no external API, no ML model.
 * Takes existing prediction results and produces a structured
 * natural-language insight object covering four dimensions:
 *
 *   overallAssessment  – single paragraph, route + risk summary
 *   riskAnalysis       – what is driving the risk score
 *   efficiencyInsight  – fuel consumption and cost perspective
 *   suggestions        – 2–3 actionable, data-driven recommendations
 *
 * All thresholds are documented inline so they can be tuned easily.
 */

// ── Lookup tables ─────────────────────────────────────────────

// km/L thresholds — tune here
const EFFICIENCY_TIERS = [
  { min: 18, label: 'excellent', note: 'Fuel efficiency is strong, keeping the trip economical.' },
  { min: 14, label: 'good', note: 'Fuel consumption is within an efficient range.' },
  { min: 10, label: 'moderate', note: 'Fuel consumption is within the expected range for this journey.' },
  { min: 0, label: 'below average', note: 'Fuel efficiency is lower than ideal — consider reducing load or maintaining steady highway speeds.' }
];

// ── Helpers ───────────────────────────────────────────────────

function toINR(value) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Number(value) || 0);
}

function efficiencyTier(kmPerLitre) {
  return EFFICIENCY_TIERS.find((t) => kmPerLitre >= t.min) ?? EFFICIENCY_TIERS[EFFICIENCY_TIERS.length - 1];
}

// ── Section builders ──────────────────────────────────────────

function buildFuelAnalysis({ fuelUsed, efficiency, estimatedCost, distance }) {
  const tier = efficiencyTier(efficiency);
  const costPerKm = distance > 0 ? estimatedCost / distance : 0;

  return `Based on the ML prediction of ${fuelUsed.toFixed(1)} L fuel used, ` +
    `your vehicle will operate at approximately ${efficiency.toFixed(1)} km/L over the ${Math.round(distance)} km route. ` +
    `At this rate, the estimated fuel cost is ₹${toINR(estimatedCost)} (₹${costPerKm.toFixed(1)}/km). ` +
    tier.note;
}

function buildDriverConditionAnalysis({ fatigue }) {
  const mapping = {
    Low: 'The model predicts Low driver fatigue for this route. Driver condition is expected to remain optimal, reducing the likelihood of fatigue-related issues.',
    Medium: 'The model predicts Moderate driver fatigue. It is recommended to schedule regular breaks to avoid lapses in attention.',
    High: 'The model predicts High driver fatigue. Rest stops are critical, and sharing the driving responsibilities is strongly advised to maintain road safety.',
    Critical: 'The model predicts Critical driver fatigue. This poses a significant safety hazard. Do not attempt this trip without extensive rest breaks and a secondary driver.'
  };
  return mapping[fatigue] || `The model predicts a ${fatigue} driver fatigue level based on the current trip configuration.`;
}

function buildComfortAnalysis({ comfort }) {
  let explanation = '';
  if (comfort >= 80) explanation = 'indicating a highly comfortable journey based on vehicle and road conditions.';
  else if (comfort >= 60) explanation = 'suggesting a standard, acceptable level of ride quality.';
  else if (comfort >= 40) explanation = 'which may result in a slightly rough or tiring ride. Consider checking tire pressure or load distribution.';
  else explanation = 'indicating poor ride quality. Prepare for a bumpy or uncomfortable journey due to challenging conditions or heavy load.';

  return `The comfort model returned a score of ${Math.round(comfort)}/100, ${explanation}`;
}

function buildTripQualityAnalysis({ tripRating }) {
  const mapping = {
    Excellent: 'The model outputs an Excellent trip rating, meaning overall travel conditions align perfectly for a smooth journey.',
    Good: 'The model outputs a Good trip rating. Travel conditions are largely favorable with minimal expected disruptions.',
    Average: 'The model outputs an Average trip rating. Typical travel conditions apply; expect a standard journey.',
    Poor: 'The model outputs a Poor trip rating. Suboptimal conditions such as bad weather or challenging roads heavily impact the journey quality.',
    Risky: 'The model outputs a Risky trip rating. Multiple adverse factors are present, signifying a difficult trip.'
  };
  return mapping[tripRating] || `The model rates this trip as ${tripRating} based on the input parameters.`;
}

function buildTravelRiskAnalysis({ riskScore, riskLevel, riskFactors }) {
  let base = `The rule-based risk engine calculated a Travel Risk Score of ${Math.round(riskScore)}/100, placing this trip in the ${riskLevel} risk category. `;

  if (riskFactors && riskFactors.length > 0) {
    base += `Key factors identified: ${riskFactors.join(', ')}. `;
  } else {
    base += `No specific severe risk factors were flagged. `;
  }

  return base + 'Always maintain standard defensive driving practices.';
}

// ── Public API ────────────────────────────────────────────────

export function generateTripInsights(results, tripLocations, routeDistanceKm) {
  const distance = Number(routeDistanceKm || results?.DistanceKm || 0);
  const fuelUsed = Number(results?.FuelUsed || 0);
  const fuelPrice = Number(results?.FuelPricePerLitre || 0);
  const estimatedCost = Number(results?.EstimatedFuelCost || (fuelPrice > 0 ? fuelUsed * fuelPrice : 0));
  const efficiency = (distance > 0 && fuelUsed > 0) ? distance / fuelUsed : 0;

  const riskScore = Number(results?.TravelRiskScore || 0);
  const riskLevel = String(results?.TravelRiskLevel || 'Low');
  const comfort = Number(results?.ComfortScore || 0);
  const fatigue = String(results?.Fatigue || 'Low');
  const tripRating = String(results?.TripRating || 'Average');
  const riskFactors = Array.isArray(results?.RiskFactors) ? results.RiskFactors : [];

  return {
    fuelAnalysis: buildFuelAnalysis({ fuelUsed, efficiency, estimatedCost, distance }),
    driverConditionAnalysis: buildDriverConditionAnalysis({ fatigue }),
    comfortAnalysis: buildComfortAnalysis({ comfort }),
    tripQualityAnalysis: buildTripQualityAnalysis({ tripRating }),
    travelRiskAnalysis: buildTravelRiskAnalysis({ riskScore, riskLevel, riskFactors })
  };
}
