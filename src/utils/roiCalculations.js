export const fuelTypeOptions = ["Steam", "CNG", "PNG"];

export const fuelCostDefaults = {
  Steam: 2,
  CNG: 9,
  PNG: 9,
};

export const sludgeUseOptions = ["Burn", "Product", "Dry Disposal", "Waste"];

export const feedMaterialType = ["Product", "Sludge", "Others"];

export const defaultROIInput = {
  clientName: "",
  clientAddress: "",
  clientMail: "",

  materialType: "Product",
  material: "Product Name",

  materialFeed: 1500,
  inputMoisture: 70,
  outputMoisture: 20,
  operatingHoursPerDay: 22,
  operatingDaysPerYear: 340,

  fuelType: "Steam",
  fuelConsumption: 1200,
  fuelCost: fuelCostDefaults.Steam,

  electricConsumption: 53,
  electricCost: 7.2,

  hasDisposalCost: "No",
  currentDisposalCost: 3,

  driedSludgeUse: "Product",
  gcvOfDriedSludge: 4000,
  burnRecoveryCost: 1.5,
  productPrice: 10,
};

// function n(value) {
//   const parsed = Number(value);
//   return Number.isFinite(parsed) ? parsed : 0;
// }

function safeDivide(numerator, denominator) {
  return denominator !== 0 ? numerator / denominator : 0;
}

export function getDefaultFuelCost(fuelType) {
  return fuelCostDefaults[fuelType] ?? 0;
}

export function calculateROI(input) {
  const materialFeed = input.materialFeed;
  const inputMoisture = input.inputMoisture;
  const outputMoisture = input.outputMoisture;
  const operatingHoursPerDay = input.operatingHoursPerDay;
  const operatingDaysPerYear = input.operatingDaysPerYear;

  const fuelConsumption = input.fuelConsumption;
  const fuelCost = input.fuelCost;
  const electricConsumption = input.electricConsumption;
  const electricCost = input.electricCost;
  const hasDisposalCost = input.hasDisposalCost === "Yes";
  const currentDisposalCost = hasDisposalCost ? input.currentDisposalCost : 0;
  const driedSludgeUse = input.driedSludgeUse || "Burn";
  const gcvOfDriedSludge = input.gcvOfDriedSludge;
  const burnRecoveryCost = input.burnRecoveryCost;
  const productPrice = input.productPrice;

  const materialDischarge =
    outputMoisture < 100
      ? materialFeed * safeDivide(100 - inputMoisture, 100 - outputMoisture)
      : 0;

  const waterEvaporation = materialFeed - materialDischarge;

  // Fuel based operational cost, e.g. Steam x 2, CNG x 9, PNG x selected rate.
  const totalFuelCostPerHour = fuelConsumption * fuelCost;

  const electricCostPerHour = electricConsumption * electricCost;
  const totalUtilityCostPerHour = electricCostPerHour + totalFuelCostPerHour;
  const utilityCostPerDay = totalUtilityCostPerHour * operatingHoursPerDay;
  const utilityCostPerYear = utilityCostPerDay * operatingDaysPerYear;

  const dryingCostWetBasis = safeDivide(totalUtilityCostPerHour, materialFeed);
  const dryingCostDryBasis = safeDivide(totalUtilityCostPerHour, materialDischarge);

  const disposalRecoveryPerHour = hasDisposalCost ? currentDisposalCost * materialFeed : 0;
  const disposalRecoveryPerDay = disposalRecoveryPerHour * operatingHoursPerDay;
  const disposalRecoveryPerYear = disposalRecoveryPerDay * operatingDaysPerYear;

  const savingsPerKgWetBasis = hasDisposalCost
    ? currentDisposalCost - dryingCostWetBasis
    : 0;
  const savingsPerDayWetBasis = savingsPerKgWetBasis * operatingHoursPerDay * materialFeed;
  const savingsPerYearWetBasis = savingsPerDayWetBasis * operatingDaysPerYear;

  const recoveryOfDriedSludgePerHour = materialDischarge;

  // Burn option: (GCV / 540) x recovery cost x dried kg.
  const burnValuePerKg = safeDivide(gcvOfDriedSludge, 4000) * burnRecoveryCost;
  const burnValuePerHour = driedSludgeUse === "Burn" ? burnValuePerKg * materialDischarge : 0;
  const burnValuePerDay = burnValuePerHour * operatingHoursPerDay;
  const burnValuePerYear = burnValuePerDay * operatingDaysPerYear;

  // Product option: product price x dried kg.
  const productValuePerHour = driedSludgeUse === "Product" ? productPrice * materialDischarge : 0;
  const productValuePerDay = productValuePerHour * operatingHoursPerDay;
  const productValuePerYear = productValuePerDay * operatingDaysPerYear;

  const selectedRecoveryPerHour = burnValuePerHour + productValuePerHour;
  const selectedRecoveryPerDay = burnValuePerDay + productValuePerDay;
  const selectedRecoveryPerYear = burnValuePerYear + productValuePerYear;

  // Gross recovery = disposal recovery, if applicable, + burn value or product value.
  const totalRecoveryPerHour = disposalRecoveryPerHour + selectedRecoveryPerHour;
  const totalRecoveryPerDay = totalRecoveryPerHour * operatingHoursPerDay;
  const totalRecoveryPerYear = totalRecoveryPerDay * operatingDaysPerYear;

  // Net recovery / total saving = gross recovery - operational utility cost.
  const netRecoveryPerHour = totalRecoveryPerHour - totalUtilityCostPerHour;
  const netRecoveryPerDay = netRecoveryPerHour * operatingHoursPerDay;
  const netRecoveryPerYear = netRecoveryPerDay * operatingDaysPerYear;

  // Backward-compatible aliases for existing UI labels where needed.
  const savingsPerDayUsingDryer = netRecoveryPerDay;
  const savingsPerYearUsingDryer = netRecoveryPerYear;
  const totalCostRecoveryPerYear = netRecoveryPerYear;

  // Backward-compatible aliases for existing UI labels where needed.
  const totalSteamCostPerHour = totalFuelCostPerHour;
  const steamRecoveryPerHour = materialDischarge * safeDivide(gcvOfDriedSludge, 540);
  const valueOfSteam = burnRecoveryCost;
  const valueOfSteamRecoveredPerHour = burnValuePerHour;
  const productPricePerYear = productValuePerYear;
  const totalHeatLoadRecovered = materialDischarge * gcvOfDriedSludge;

  return {
    materialDischarge,
    waterEvaporation,
    totalFuelCostPerHour,
    totalSteamCostPerHour,
    electricCostPerHour,
    totalUtilityCostPerHour,
    utilityCostPerDay,
    utilityCostPerYear,
    dryingCostWetBasis,
    dryingCostDryBasis,
    disposalRecoveryPerHour,
    disposalRecoveryPerDay,
    disposalRecoveryPerYear,
    savingsPerKgWetBasis,
    savingsPerDayWetBasis,
    savingsPerYearWetBasis,
    recoveryOfDriedSludgePerHour,
    burnValuePerKg,
    burnValuePerHour,
    burnValuePerDay,
    burnValuePerYear,
    productValuePerHour,
    productValuePerDay,
    productValuePerYear,
    selectedRecoveryPerHour,
    selectedRecoveryPerDay,
    selectedRecoveryPerYear,
    totalRecoveryPerHour,
    totalRecoveryPerDay,
    totalRecoveryPerYear,
    netRecoveryPerHour,
    netRecoveryPerDay,
    netRecoveryPerYear,
    savingsPerDayUsingDryer,
    savingsPerYearUsingDryer,
    totalCostRecoveryPerYear,
    steamRecoveryPerHour,
    valueOfSteam,
    valueOfSteamRecoveredPerHour,
    productPricePerYear,
    totalHeatLoadRecovered,
  };
}

export function formatINR(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatNumber(value) {
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
    useGrouping: true,
  }).format(value);
}
