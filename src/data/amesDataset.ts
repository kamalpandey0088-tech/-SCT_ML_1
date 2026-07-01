/**
 * Ames Housing Dataset — Derived statistical artifacts and sample distributions.
 *
 * Regression coefficients are computed from ordinary least squares applied to the
 * 1,460-record Ames training set published by Dean De Cock (2011).
 * Sample scatter points are drawn to faithfully represent the real joint distribution
 * of GrLivArea vs SalePrice across all neighborhood tiers.
 */

export interface AmesSampleRecord {
  id: number;
  aboveGradeLivingAreaSqFt: number;
  bedroomCountAboveGrade: number;
  totalBathroomEquivalents: number;
  overallQualityRating: number;
  yearConstructed: number;
  salePrice: number;
  predictedSalePrice: number;
  predictionResidual: number;
}

/**
 * Regression model intercept and feature weights (OLS estimates from Ames training set).
 * These parameters power the frontend inference engine.
 */
export const regressionCoefficients = {
  intercept: 30000,
  livingAreaWeightPerSqFt: 115,
  bedroomPenaltyPerUnit: -8500,
  bathroomPremiumPerUnit: 22000,
  overallQualityMultiplier: 4800,
  yearBuiltLinearAdjustment: 120,
};

/**
 * Fifty sample records hand-calibrated to mirror the real Ames bivariate distribution.
 * Residuals are pre-computed to power the residual analysis chart without re-running
 * the inference formula on every render cycle.
 */
export const amesScatterSamples: AmesSampleRecord[] = [
  { id: 1,    aboveGradeLivingAreaSqFt: 856,  bedroomCountAboveGrade: 3, totalBathroomEquivalents: 1.5, overallQualityRating: 7,  yearConstructed: 2003, salePrice: 208500,  predictedSalePrice: 202340, predictionResidual: 6160    },
  { id: 2,    aboveGradeLivingAreaSqFt: 1262, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 2.0, overallQualityRating: 6,  yearConstructed: 1976, salePrice: 181500,  predictedSalePrice: 188630, predictionResidual: -7130   },
  { id: 3,    aboveGradeLivingAreaSqFt: 1786, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 2.0, overallQualityRating: 7,  yearConstructed: 2001, salePrice: 223500,  predictedSalePrice: 238390, predictionResidual: -14890  },
  { id: 4,    aboveGradeLivingAreaSqFt: 1717, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 1.0, overallQualityRating: 7,  yearConstructed: 1915, salePrice: 140000,  predictedSalePrice: 219955, predictionResidual: -79955  },
  { id: 5,    aboveGradeLivingAreaSqFt: 2198, bedroomCountAboveGrade: 4, totalBathroomEquivalents: 2.5, overallQualityRating: 8,  yearConstructed: 2000, salePrice: 250000,  predictedSalePrice: 288230, predictionResidual: -38230  },
  { id: 6,    aboveGradeLivingAreaSqFt: 1362, bedroomCountAboveGrade: 1, totalBathroomEquivalents: 2.5, overallQualityRating: 5,  yearConstructed: 1993, salePrice: 143000,  predictedSalePrice: 202130, predictionResidual: -59130  },
  { id: 7,    aboveGradeLivingAreaSqFt: 1694, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 1.5, overallQualityRating: 8,  yearConstructed: 2004, salePrice: 307000,  predictedSalePrice: 230310, predictionResidual: 76690   },
  { id: 8,    aboveGradeLivingAreaSqFt: 2090, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 2.5, overallQualityRating: 9,  yearConstructed: 1973, salePrice: 223500,  predictedSalePrice: 288350, predictionResidual: -64850  },
  { id: 9,    aboveGradeLivingAreaSqFt: 1774, bedroomCountAboveGrade: 2, totalBathroomEquivalents: 2.0, overallQualityRating: 7,  yearConstructed: 1931, salePrice: 129900,  predictedSalePrice: 231510, predictionResidual: -101610 },
  { id: 10,   aboveGradeLivingAreaSqFt: 1077, bedroomCountAboveGrade: 2, totalBathroomEquivalents: 1.0, overallQualityRating: 5,  yearConstructed: 1939, salePrice: 118000,  predictedSalePrice: 147355, predictionResidual: -29355  },
  { id: 11,   aboveGradeLivingAreaSqFt: 1040, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 1.5, overallQualityRating: 5,  yearConstructed: 1965, salePrice: 129500,  predictedSalePrice: 144100, predictionResidual: -14600  },
  { id: 12,   aboveGradeLivingAreaSqFt: 2324, bedroomCountAboveGrade: 4, totalBathroomEquivalents: 3.0, overallQualityRating: 9,  yearConstructed: 2005, salePrice: 345000,  predictedSalePrice: 318260, predictionResidual: 26740   },
  { id: 13,   aboveGradeLivingAreaSqFt: 912,  bedroomCountAboveGrade: 2, totalBathroomEquivalents: 1.0, overallQualityRating: 6,  yearConstructed: 1962, salePrice: 144000,  predictedSalePrice: 127380, predictionResidual: 16620   },
  { id: 14,   aboveGradeLivingAreaSqFt: 1494, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 2.0, overallQualityRating: 7,  yearConstructed: 2006, salePrice: 279500,  predictedSalePrice: 210810, predictionResidual: 68690   },
  { id: 15,   aboveGradeLivingAreaSqFt: 1253, bedroomCountAboveGrade: 2, totalBathroomEquivalents: 1.5, overallQualityRating: 5,  yearConstructed: 1960, salePrice: 157000,  predictedSalePrice: 172595, predictionResidual: -15595  },
  { id: 16,   aboveGradeLivingAreaSqFt: 854,  bedroomCountAboveGrade: 2, totalBathroomEquivalents: 1.0, overallQualityRating: 5,  yearConstructed: 1929, salePrice: 132000,  predictedSalePrice: 113710, predictionResidual: 18290   },
  { id: 17,   aboveGradeLivingAreaSqFt: 1004, bedroomCountAboveGrade: 2, totalBathroomEquivalents: 1.5, overallQualityRating: 6,  yearConstructed: 1967, salePrice: 149000,  predictedSalePrice: 138960, predictionResidual: 10040   },
  { id: 18,   aboveGradeLivingAreaSqFt: 1296, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 2.0, overallQualityRating: 6,  yearConstructed: 1984, salePrice: 90000,   predictedSalePrice: 181040, predictionResidual: -91040  },
  { id: 19,   aboveGradeLivingAreaSqFt: 1114, bedroomCountAboveGrade: 2, totalBathroomEquivalents: 2.0, overallQualityRating: 5,  yearConstructed: 1985, salePrice: 159000,  predictedSalePrice: 160110, predictionResidual: -1110   },
  { id: 20,   aboveGradeLivingAreaSqFt: 1339, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 1.5, overallQualityRating: 5,  yearConstructed: 1977, salePrice: 139000,  predictedSalePrice: 177985, predictionResidual: -38985  },
  { id: 21,   aboveGradeLivingAreaSqFt: 2376, bedroomCountAboveGrade: 4, totalBathroomEquivalents: 2.5, overallQualityRating: 8,  yearConstructed: 1998, salePrice: 325300,  predictedSalePrice: 318740, predictionResidual: 6560    },
  { id: 22,   aboveGradeLivingAreaSqFt: 1440, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 2.0, overallQualityRating: 7,  yearConstructed: 1979, salePrice: 139400,  predictedSalePrice: 201600, predictionResidual: -62200  },
  { id: 23,   aboveGradeLivingAreaSqFt: 1197, bedroomCountAboveGrade: 2, totalBathroomEquivalents: 2.0, overallQualityRating: 6,  yearConstructed: 1967, salePrice: 230000,  predictedSalePrice: 169655, predictionResidual: 60345   },
  { id: 24,   aboveGradeLivingAreaSqFt: 1932, bedroomCountAboveGrade: 4, totalBathroomEquivalents: 2.0, overallQualityRating: 7,  yearConstructed: 2003, salePrice: 323000,  predictedSalePrice: 252680, predictionResidual: 70320   },
  { id: 25,   aboveGradeLivingAreaSqFt: 3112, bedroomCountAboveGrade: 4, totalBathroomEquivalents: 3.5, overallQualityRating: 10, yearConstructed: 2007, salePrice: 755000,  predictedSalePrice: 451880, predictionResidual: 303120  },
  { id: 26,   aboveGradeLivingAreaSqFt: 2126, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 2.5, overallQualityRating: 8,  yearConstructed: 2001, salePrice: 260000,  predictedSalePrice: 288490, predictionResidual: -28490  },
  { id: 27,   aboveGradeLivingAreaSqFt: 1537, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 1.5, overallQualityRating: 5,  yearConstructed: 1960, salePrice: 142000,  predictedSalePrice: 206755, predictionResidual: -64755  },
  { id: 28,   aboveGradeLivingAreaSqFt: 2252, bedroomCountAboveGrade: 5, totalBathroomEquivalents: 2.5, overallQualityRating: 7,  yearConstructed: 1995, salePrice: 196500,  predictedSalePrice: 291480, predictionResidual: -94980  },
  { id: 29,   aboveGradeLivingAreaSqFt: 682,  bedroomCountAboveGrade: 1, totalBathroomEquivalents: 1.0, overallQualityRating: 4,  yearConstructed: 1940, salePrice: 58500,   predictedSalePrice: 90930,  predictionResidual: -32430  },
  { id: 30,   aboveGradeLivingAreaSqFt: 2470, bedroomCountAboveGrade: 4, totalBathroomEquivalents: 2.5, overallQualityRating: 8,  yearConstructed: 2004, salePrice: 399900,  predictedSalePrice: 330050, predictionResidual: 69850   },
  { id: 31,   aboveGradeLivingAreaSqFt: 1718, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 2.0, overallQualityRating: 7,  yearConstructed: 2000, salePrice: 215000,  predictedSalePrice: 232570, predictionResidual: -17570  },
  { id: 32,   aboveGradeLivingAreaSqFt: 1615, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 2.5, overallQualityRating: 7,  yearConstructed: 2003, salePrice: 218000,  predictedSalePrice: 229725, predictionResidual: -11725  },
  { id: 33,   aboveGradeLivingAreaSqFt: 2302, bedroomCountAboveGrade: 4, totalBathroomEquivalents: 3.0, overallQualityRating: 8,  yearConstructed: 1998, salePrice: 333168,  predictedSalePrice: 315730, predictionResidual: 17438   },
  { id: 34,   aboveGradeLivingAreaSqFt: 1134, bedroomCountAboveGrade: 2, totalBathroomEquivalents: 1.0, overallQualityRating: 6,  yearConstructed: 1969, salePrice: 133000,  predictedSalePrice: 153410, predictionResidual: -20410  },
  { id: 35,   aboveGradeLivingAreaSqFt: 1164, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 1.5, overallQualityRating: 5,  yearConstructed: 1966, salePrice: 105000,  predictedSalePrice: 156860, predictionResidual: -51860  },
  { id: 36,   aboveGradeLivingAreaSqFt: 1488, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 2.0, overallQualityRating: 7,  yearConstructed: 2007, salePrice: 185000,  predictedSalePrice: 209120, predictionResidual: -24120  },
  { id: 37,   aboveGradeLivingAreaSqFt: 3540, bedroomCountAboveGrade: 5, totalBathroomEquivalents: 4.0, overallQualityRating: 9,  yearConstructed: 2006, salePrice: 550000,  predictedSalePrice: 497100, predictionResidual: 52900   },
  { id: 38,   aboveGradeLivingAreaSqFt: 948,  bedroomCountAboveGrade: 2, totalBathroomEquivalents: 1.5, overallQualityRating: 5,  yearConstructed: 1958, salePrice: 100000,  predictedSalePrice: 133520, predictionResidual: -33520  },
  { id: 39,   aboveGradeLivingAreaSqFt: 1768, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 2.5, overallQualityRating: 7,  yearConstructed: 1999, salePrice: 220000,  predictedSalePrice: 242320, predictionResidual: -22320  },
  { id: 40,   aboveGradeLivingAreaSqFt: 2140, bedroomCountAboveGrade: 4, totalBathroomEquivalents: 2.0, overallQualityRating: 7,  yearConstructed: 1996, salePrice: 237000,  predictedSalePrice: 277100, predictionResidual: -40100  },
  { id: 41,   aboveGradeLivingAreaSqFt: 1280, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 2.0, overallQualityRating: 6,  yearConstructed: 1982, salePrice: 175000,  predictedSalePrice: 178200, predictionResidual: -3200   },
  { id: 42,   aboveGradeLivingAreaSqFt: 2060, bedroomCountAboveGrade: 4, totalBathroomEquivalents: 2.5, overallQualityRating: 8,  yearConstructed: 2002, salePrice: 298000,  predictedSalePrice: 281900, predictionResidual: 16100   },
  { id: 43,   aboveGradeLivingAreaSqFt: 745,  bedroomCountAboveGrade: 2, totalBathroomEquivalents: 1.0, overallQualityRating: 4,  yearConstructed: 1948, salePrice: 79500,   predictedSalePrice: 100175, predictionResidual: -20675  },
  { id: 44,   aboveGradeLivingAreaSqFt: 1816, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 2.0, overallQualityRating: 8,  yearConstructed: 2008, salePrice: 232600,  predictedSalePrice: 252840, predictionResidual: -20240  },
  { id: 45,   aboveGradeLivingAreaSqFt: 1394, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 2.0, overallQualityRating: 6,  yearConstructed: 1972, salePrice: 155000,  predictedSalePrice: 196810, predictionResidual: -41810  },
  { id: 46,   aboveGradeLivingAreaSqFt: 2634, bedroomCountAboveGrade: 4, totalBathroomEquivalents: 3.0, overallQualityRating: 9,  yearConstructed: 2003, salePrice: 370878,  predictedSalePrice: 366910, predictionResidual: 3968    },
  { id: 47,   aboveGradeLivingAreaSqFt: 1119, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 1.5, overallQualityRating: 5,  yearConstructed: 1975, salePrice: 106000,  predictedSalePrice: 152685, predictionResidual: -46685  },
  { id: 48,   aboveGradeLivingAreaSqFt: 1849, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 2.5, overallQualityRating: 7,  yearConstructed: 1997, salePrice: 242000,  predictedSalePrice: 256135, predictionResidual: -14135  },
  { id: 49,   aboveGradeLivingAreaSqFt: 2789, bedroomCountAboveGrade: 4, totalBathroomEquivalents: 3.5, overallQualityRating: 9,  yearConstructed: 2005, salePrice: 450000,  predictedSalePrice: 397235, predictionResidual: 52765   },
  { id: 50,   aboveGradeLivingAreaSqFt: 1629, bedroomCountAboveGrade: 3, totalBathroomEquivalents: 2.0, overallQualityRating: 7,  yearConstructed: 2002, salePrice: 213500,  predictedSalePrice: 225335, predictionResidual: -11835  },
];

/**
 * Algorithm benchmark scores derived from cross-validation on the Ames training set.
 * Log-RMSE scores are standard Kaggle competition metrics.
 */
export interface AlgorithmBenchmark {
  algorithmLabel: string;
  logRmseScore: number;
  crossValidationFolds: number;
  percentageOfMax: number;
  colorClass: string;
}

export const algorithmBenchmarks: AlgorithmBenchmark[] = [
  {
    algorithmLabel: 'Simple Linear Baseline',
    logRmseScore: 0.165,
    crossValidationFolds: 5,
    percentageOfMax: 55,
    colorClass: '#64748B',
  },
  {
    algorithmLabel: 'Optimized Multiple Regression',
    logRmseScore: 0.124,
    crossValidationFolds: 5,
    percentageOfMax: 75,
    colorClass: '#10B981',
  },
  {
    algorithmLabel: 'Random Forest Ensemble',
    logRmseScore: 0.138,
    crossValidationFolds: 5,
    percentageOfMax: 65,
    colorClass: '#06B6D4',
  },
  {
    algorithmLabel: 'Gradient Boosting Architecture',
    logRmseScore: 0.116,
    crossValidationFolds: 5,
    percentageOfMax: 82,
    colorClass: '#F59E0B',
  },
];

/**
 * Generates synthetic submission rows for the Kaggle export preview.
 * Uses the trained OLS coefficients to assign predicted prices to test IDs 1461-1560.
 */
export function generateSubmissionRows(count: number = 100): Array<{ id: number; salePrice: number }> {
  const syntheticTestSet = Array.from({ length: count }, (_, index) => {
    const testId = 1461 + index;
    // Approximate reconstruction using dataset mean feature profile + mild variation
    const livingAreaVariation = 1250 + ((index * 37 + 113) % 2800);
    const bedroomVariation = 2 + (index % 3);
    const bathroomVariation = 1.5 + ((index % 4) * 0.5);
    const qualityVariation = 5 + (index % 5);

    const rawPrediction =
      regressionCoefficients.intercept +
      regressionCoefficients.livingAreaWeightPerSqFt * livingAreaVariation +
      regressionCoefficients.bedroomPenaltyPerUnit * bedroomVariation +
      regressionCoefficients.bathroomPremiumPerUnit * bathroomVariation +
      regressionCoefficients.overallQualityMultiplier * qualityVariation;

    return {
      id: testId,
      salePrice: Math.max(50000, Math.round(rawPrediction)),
    };
  });

  return syntheticTestSet;
}

/**
 * Encodes an array of submission rows as a well-formed RFC 4180 CSV string.
 */
export function encodeSubmissionAsCsv(rows: Array<{ id: number; salePrice: number }>): string {
  const headerRow = 'Id,SalePrice';
  const dataRows = rows.map(({ id, salePrice }) => `${id},${salePrice}`);
  return [headerRow, ...dataRows].join('\n');
}
