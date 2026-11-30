export type TNDeedType = 'sale' | 'settlement_family' | 'partition';

export interface TNCostBreakdown {
  considerationValue: number;
  guidelineValue: number;
  taxableBaseValue: number;
  stampDutyRate: number;
  stampDutyAmount: number;
  registrationFeeRate: number;
  registrationFeeAmount: number;
  totalGovtCharges: number;
  nilamTrustPackageFee: number;
  traditionalBrokerFee: number;
  netSavingsVsBroker: number;
  allInAcquisitionCost: number;
}

export function calculateTNRegistrationCosts(
  considerationValue: number,
  guidelineValue: number,
  deedType: TNDeedType = 'sale'
): TNCostBreakdown {
  const safeConsideration = Math.max(0, considerationValue);
  const safeGuideline = Math.max(0, guidelineValue);
  // In Tamil Nadu, stamp duty & registration are computed on max(Consideration, Guideline Value)
  const taxableBaseValue = Math.max(safeConsideration, safeGuideline);

  let stampDutyRate = 0.07; // 7% standard Sale Deed in TN
  let registrationFeeRate = 0.04; // 4% standard Sale Deed registration in TN
  let stampDutyAmount = Math.round(taxableBaseValue * stampDutyRate);
  let registrationFeeAmount = Math.round(taxableBaseValue * registrationFeeRate);

  if (deedType === 'settlement_family') {
    stampDutyRate = 0.01;
    registrationFeeRate = 0.01;
    stampDutyAmount = Math.min(40000, Math.round(taxableBaseValue * stampDutyRate));
    registrationFeeAmount = Math.min(10000, Math.round(taxableBaseValue * registrationFeeRate));
  } else if (deedType === 'partition') {
    stampDutyRate = 0.01;
    registrationFeeRate = 0.01;
    stampDutyAmount = Math.min(25000, Math.round(taxableBaseValue * stampDutyRate));
    registrationFeeAmount = Math.min(10000, Math.round(taxableBaseValue * registrationFeeRate));
  }

  const totalGovtCharges = stampDutyAmount + registrationFeeAmount;
  // Transparent flat pre-registration verification & SRO execution package
  const nilamTrustPackageFee = 14999;
  const traditionalBrokerFee = Math.round(safeConsideration * 0.02);
  const netSavingsVsBroker = Math.max(0, traditionalBrokerFee - nilamTrustPackageFee);
  const allInAcquisitionCost = safeConsideration + totalGovtCharges + nilamTrustPackageFee;

  return {
    considerationValue: safeConsideration,
    guidelineValue: safeGuideline,
    taxableBaseValue,
    stampDutyRate,
    stampDutyAmount,
    registrationFeeRate,
    registrationFeeAmount,
    totalGovtCharges,
    nilamTrustPackageFee,
    traditionalBrokerFee,
    netSavingsVsBroker,
    allInAcquisitionCost,
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
