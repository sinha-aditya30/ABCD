/**
 * ESG Calculator Utility
 * 
 * Computes environmental, social, and governance (ESG) impact metrics
 * based on inventory optimization and waste reduction.
 * 
 * Metrics Calculated:
 * - Product waste avoided (kg)
 * - CO2 emissions avoided (kg CO2e)
 * - Water saved (liters)
 * - Cost savings ($)
 * - Efficiency score (%)
 * 
 * Assumptions (Configurable):
 * - Average product weight: 0.5 kg
 * - CO2 emission factor: 2.5 kg CO2e per kg waste
 * - Water usage factor: 10 L per kg product
 * - Average product value: $10
 * - Waste disposal cost: $2 per kg
 */

// Configuration Constants (adjust based on your industry)
export const ESG_CONFIG = {
  // Product characteristics
  AVERAGE_PRODUCT_WEIGHT_KG: 0.5,
  AVERAGE_PRODUCT_VALUE_USD: 10,
  
  // Environmental factors
  CO2_EMISSION_FACTOR: 2.5, // kg CO2e per kg waste
  WATER_USAGE_FACTOR: 10, // liters per kg product
  PACKAGING_WASTE_FACTOR: 0.1, // kg packaging per kg product
  
  // Economic factors
  WASTE_DISPOSAL_COST_PER_KG: 2,
  STORAGE_COST_PER_UNIT_PER_MONTH: 0.5,
  
  // Social factors
  JOBS_SUPPORTED_PER_1000_UNITS: 0.5,
  COMMUNITY_REINVESTMENT_RATE: 0.02, // 2% of savings
};

/**
 * Calculate waste avoided through inventory optimization
 * 
 * @param {Object} params
 * @param {number} params.overstockUnitsAvoided - Units that would have expired/been wasted
 * @param {number} params.understockUnitsAvoided - Lost sales prevented
 * @param {number} params.totalUnitsManaged - Total inventory managed
 * @returns {Object} Waste metrics
 */
export function calculateWasteAvoided({
  overstockUnitsAvoided = 0,
  understockUnitsAvoided = 0,
  totalUnitsManaged = 0,
}) {
  const { 
    AVERAGE_PRODUCT_WEIGHT_KG, 
    CO2_EMISSION_FACTOR,
    WATER_USAGE_FACTOR,
    PACKAGING_WASTE_FACTOR,
  } = ESG_CONFIG;

  // Calculate physical waste
  const wasteKg = overstockUnitsAvoided * AVERAGE_PRODUCT_WEIGHT_KG;
  const packagingWasteKg = wasteKg * PACKAGING_WASTE_FACTOR;
  const totalWasteKg = wasteKg + packagingWasteKg;

  // Calculate environmental impact
  const co2AvoidedKg = totalWasteKg * CO2_EMISSION_FACTOR;
  const waterSavedLiters = totalWasteKg * WATER_USAGE_FACTOR;

  // Calculate efficiency
  const wasteRate = totalUnitsManaged > 0 
    ? (overstockUnitsAvoided / totalUnitsManaged) * 100 
    : 0;
  const efficiencyScore = Math.max(0, 100 - wasteRate);

  return {
    productWasteKg: parseFloat(wasteKg.toFixed(2)),
    packagingWasteKg: parseFloat(packagingWasteKg.toFixed(2)),
    totalWasteKg: parseFloat(totalWasteKg.toFixed(2)),
    co2AvoidedKg: parseFloat(co2AvoidedKg.toFixed(2)),
    co2AvoidedTonnes: parseFloat((co2AvoidedKg / 1000).toFixed(3)),
    waterSavedLiters: parseFloat(waterSavedLiters.toFixed(1)),
    efficiencyScore: parseFloat(efficiencyScore.toFixed(1)),
    wasteRate: parseFloat(wasteRate.toFixed(2)),
  };
}

/**
 * Calculate cost savings from inventory optimization
 * 
 * @param {Object} params
 * @param {number} params.overstockUnitsAvoided
 * @param {number} params.understockUnitsAvoided
 * @param {number} params.averageStorageDays - Average days items in storage
 * @returns {Object} Cost savings metrics
 */
export function calculateCostSavings({
  overstockUnitsAvoided = 0,
  understockUnitsAvoided = 0,
  averageStorageDays = 30,
}) {
  const {
    AVERAGE_PRODUCT_VALUE_USD,
    AVERAGE_PRODUCT_WEIGHT_KG,
    WASTE_DISPOSAL_COST_PER_KG,
    STORAGE_COST_PER_UNIT_PER_MONTH,
  } = ESG_CONFIG;

  // Waste disposal savings
  const wasteDisposalSavings = 
    overstockUnitsAvoided * AVERAGE_PRODUCT_WEIGHT_KG * WASTE_DISPOSAL_COST_PER_KG;

  // Product value savings (avoided spoilage)
  const productValueSavings = overstockUnitsAvoided * AVERAGE_PRODUCT_VALUE_USD;

  // Storage cost savings
  const storageSavings = 
    overstockUnitsAvoided * STORAGE_COST_PER_UNIT_PER_MONTH * (averageStorageDays / 30);

  // Revenue protected (stockout prevention)
  const revenueProtected = understockUnitsAvoided * AVERAGE_PRODUCT_VALUE_USD;

  const totalSavings = 
    wasteDisposalSavings + productValueSavings + storageSavings + revenueProtected;

  return {
    wasteDisposalSavings: parseFloat(wasteDisposalSavings.toFixed(2)),
    productValueSavings: parseFloat(productValueSavings.toFixed(2)),
    storageSavings: parseFloat(storageSavings.toFixed(2)),
    revenueProtected: parseFloat(revenueProtected.toFixed(2)),
    totalSavings: parseFloat(totalSavings.toFixed(2)),
  };
}

/**
 * Calculate social impact metrics
 * 
 * @param {Object} params
 * @param {number} params.totalUnitsManaged
 * @param {number} params.totalSavings
 * @returns {Object} Social impact metrics
 */
export function calculateSocialImpact({
  totalUnitsManaged = 0,
  totalSavings = 0,
}) {
  const {
    JOBS_SUPPORTED_PER_1000_UNITS,
    COMMUNITY_REINVESTMENT_RATE,
  } = ESG_CONFIG;

  const jobsSupported = (totalUnitsManaged / 1000) * JOBS_SUPPORTED_PER_1000_UNITS;
  const communityInvestment = totalSavings * COMMUNITY_REINVESTMENT_RATE;

  return {
    jobsSupported: parseFloat(jobsSupported.toFixed(1)),
    communityInvestment: parseFloat(communityInvestment.toFixed(2)),
  };
}

/**
 * Calculate comprehensive ESG metrics
 * 
 * @param {Object} analyticsData - Data from analytics API or computed
 * @returns {Object} Complete ESG report
 */
export function calculateESGMetrics(analyticsData = {}) {
  const {
    totalInventory = 0,
    overstockItems = 0,
    understockPrevented = 0,
    averageStorageDays = 30,
    reorderOptimizations = 0,
  } = analyticsData;

  // Calculate individual metrics
  const waste = calculateWasteAvoided({
    overstockUnitsAvoided: overstockItems,
    understockUnitsAvoided: understockPrevented,
    totalUnitsManaged: totalInventory,
  });

  const costs = calculateCostSavings({
    overstockUnitsAvoided: overstockItems,
    understockUnitsAvoided: understockPrevented,
    averageStorageDays,
  });

  const social = calculateSocialImpact({
    totalUnitsManaged: totalInventory,
    totalSavings: costs.totalSavings,
  });

  return {
    environmental: {
      wasteAvoided: waste,
      carbonFootprint: {
        co2AvoidedKg: waste.co2AvoidedKg,
        co2AvoidedTonnes: waste.co2AvoidedTonnes,
        equivalentTreesPlanted: parseFloat((waste.co2AvoidedKg / 21).toFixed(0)), // 1 tree absorbs ~21kg CO2/year
        equivalentCarsOffRoad: parseFloat((waste.co2AvoidedTonnes / 4.6).toFixed(2)), // Avg car emits 4.6 tonnes/year
      },
      resourceConservation: {
        waterSavedLiters: waste.waterSavedLiters,
        waterSavedGallons: parseFloat((waste.waterSavedLiters * 0.264172).toFixed(1)),
      },
    },
    economic: {
      costSavings: costs,
      roi: {
        totalSavings: costs.totalSavings,
        optimizationsImplemented: reorderOptimizations,
        savingsPerOptimization: reorderOptimizations > 0 
          ? parseFloat((costs.totalSavings / reorderOptimizations).toFixed(2))
          : 0,
      },
    },
    social: {
      employment: {
        jobsSupported: social.jobsSupported,
      },
      community: {
        investmentUSD: social.communityInvestment,
      },
    },
    efficiency: {
      score: waste.efficiencyScore,
      wasteRate: waste.wasteRate,
      optimizationRate: totalInventory > 0 
        ? parseFloat(((reorderOptimizations / totalInventory) * 100).toFixed(2))
        : 0,
    },
    summary: {
      totalImpactScore: calculateTotalImpactScore({
        efficiencyScore: waste.efficiencyScore,
        costSavings: costs.totalSavings,
        co2Avoided: waste.co2AvoidedKg,
      }),
    },
  };
}

/**
 * Calculate overall impact score (0-100)
 */
function calculateTotalImpactScore({ efficiencyScore, costSavings, co2Avoided }) {
  // Weighted scoring
  const efficiencyWeight = 0.4;
  const economicWeight = 0.3;
  const environmentalWeight = 0.3;

  const economicScore = Math.min(100, (costSavings / 1000) * 10); // $1000 = 10 points
  const environmentalScore = Math.min(100, (co2Avoided / 100) * 10); // 100kg CO2 = 10 points

  const totalScore =
    efficiencyScore * efficiencyWeight +
    economicScore * economicWeight +
    environmentalScore * environmentalWeight;

  return parseFloat(totalScore.toFixed(1));
}

/**
 * Generate ESG summary text for sharing
 */
export function generateESGSummary(esgMetrics) {
  const { environmental, economic, social, efficiency, summary } = esgMetrics;

  return `
🌱 ESG Impact Summary

Environmental:
• ${environmental.wasteAvoided.totalWasteKg}kg waste avoided
• ${environmental.carbonFootprint.co2AvoidedTonnes} tonnes CO2 avoided
• ${environmental.resourceConservation.waterSavedLiters}L water saved

Economic:
• $${economic.costSavings.totalSavings.toLocaleString()} total savings
• $${economic.costSavings.revenueProtected.toLocaleString()} revenue protected

Social:
• ${social.employment.jobsSupported} jobs supported
• $${social.community.investmentUSD.toLocaleString()} community investment

Efficiency: ${efficiency.score}/100
Overall Impact Score: ${summary.totalImpactScore}/100

Powered by AIMS - Advanced Inventory Management System
  `.trim();
}

/**
 * Compare ESG metrics over time periods
 */
export function compareESGMetrics(currentMetrics, previousMetrics) {
  const calculateChange = (current, previous) => {
    if (!previous || previous === 0) return { value: 0, percentage: 0 };
    const change = current - previous;
    const percentage = (change / previous) * 100;
    return {
      value: parseFloat(change.toFixed(2)),
      percentage: parseFloat(percentage.toFixed(1)),
      trend: change > 0 ? 'up' : change < 0 ? 'down' : 'stable',
    };
  };

  return {
    wasteAvoidedChange: calculateChange(
      currentMetrics.environmental.wasteAvoided.totalWasteKg,
      previousMetrics?.environmental?.wasteAvoided?.totalWasteKg
    ),
    co2Change: calculateChange(
      currentMetrics.environmental.carbonFootprint.co2AvoidedTonnes,
      previousMetrics?.environmental?.carbonFootprint?.co2AvoidedTonnes
    ),
    savingsChange: calculateChange(
      currentMetrics.economic.costSavings.totalSavings,
      previousMetrics?.economic?.costSavings?.totalSavings
    ),
    efficiencyChange: calculateChange(
      currentMetrics.efficiency.score,
      previousMetrics?.efficiency?.score
    ),
  };
}

export default {
  calculateESGMetrics,
  calculateWasteAvoided,
  calculateCostSavings,
  calculateSocialImpact,
  generateESGSummary,
  compareESGMetrics,
  ESG_CONFIG,
};
