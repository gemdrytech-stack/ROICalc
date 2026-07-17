export const fuelTypeOptions = ["Steam", "CNG", "PNG"];

export const fuelCostDefaults = {
  Steam: 2,
  CNG: 9,
  PNG: 9,
};

export const sludgeUseOptions = ["Burn", "Product", "Dry Disposal", "Waste"];

export const feedMaterialType = ["Product", "Sludge"];

export const defaultROIInput = {
  firstName: "",
  lastName: "",
  clientCountryCode: "+91",
  currency: "INR",
  phno: "",

  clientName: "",
  clientAddress: "",
  clientMail: "",

  materialType: "Product",
  material: "",

  materialFeed: 0,
  inputMoisture: 0,
  outputMoisture: 0,
  operatingHoursPerDay: 0,
  operatingDaysPerYear: 0,

  fuelType: "Steam",
  fuelConsumption: 0,
  fuelCost: fuelCostDefaults.Steam,

  electricConsumption: 0,
  electricCost: 0,
  rawMaterialCost: 0,

  hasDisposalCost: "No",
  currentDisposalCost: 0,

  driedSludgeUse: "Product",
  gcvOfDriedSludge: 0,
  burnRecoveryCost: 0,
  productPrice: 0,
  dryDisposalCost: 0,
};

function n(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function safeDivide(numerator, denominator) {
  return denominator !== 0 ? numerator / denominator : 0;
}

export function getDefaultFuelCost(fuelType) {
  return fuelCostDefaults[fuelType] ?? 0;
}

export function calculateROI(input) {
  const materialFeed = n(input.materialFeed);
  const inputMoisture = n(input.inputMoisture);
  const outputMoisture = n(input.outputMoisture);
  const operatingHoursPerDay = n(input.operatingHoursPerDay);
  const operatingDaysPerYear = n(input.operatingDaysPerYear);

  const fuelConsumption = n(input.fuelConsumption);
  const fuelCost = n(input.fuelCost);
  const electricConsumption = n(input.electricConsumption);
  const electricCost = n(input.electricCost);
  const rawMaterialCost = n(input.rawMaterialCost);
  const hasDisposalCost = input.hasDisposalCost === "Yes";
  const driedSludgeUse = input.driedSludgeUse || "Burn";
  const currentDisposalCost = hasDisposalCost
    ? n(input.currentDisposalCost)
    : 0;

  const gcvOfDriedSludge = n(input.gcvOfDriedSludge);
  const burnRecoveryCost = n(input.burnRecoveryCost);
  const productPrice = n(input.productPrice);
  const dryDisposalCost = n(input.dryDisposalCost);



  const materialDischarge =
    outputMoisture < 100
      ? materialFeed * safeDivide(100 - inputMoisture, 100 - outputMoisture)
      : 0;

  const waterEvaporation = materialFeed - materialDischarge;

  // Fuel based operational cost, e.g. Steam x 2, CNG x 9, PNG x selected rate.
  const totalFuelCostPerHour = fuelConsumption * fuelCost;

  const electricCostPerHour = electricConsumption * electricCost;
  const rawMaterialCostPerHour = materialDischarge * rawMaterialCost;

  const totalUtilityCostPerHour = electricCostPerHour + totalFuelCostPerHour + rawMaterialCostPerHour;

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

  //Dry disposal option

  const dryDisposalCostPerHour = driedSludgeUse === "Dry Disposal" ? materialDischarge * dryDisposalCost : 0;
  const dryDisposalCostPerDay = dryDisposalCostPerHour * operatingHoursPerDay;
  const dryDisposalCostPerYear = dryDisposalCostPerDay * operatingDaysPerYear;


  const dryDisposalTotalRecovery = disposalRecoveryPerYear;
  const dryDisposalTotalCostRecovery = dryDisposalTotalRecovery - (utilityCostPerYear + dryDisposalCostPerYear);

  //Sludge Waste option

  //  const wasteTotalRecoveryperYear = 

  // Burn option: (GCV / 540) x recovery cost x dried kg.
  const burnValuePerKg = safeDivide(gcvOfDriedSludge, 4000) * burnRecoveryCost;
  const burnValuePerHour = driedSludgeUse === "Burn" ? burnValuePerKg * materialDischarge : 0;
  const burnValuePerDay = burnValuePerHour * operatingHoursPerDay;
  const burnValuePerYear = burnValuePerDay * operatingDaysPerYear;

  // Product option: product price x dried kg.
  const productValuePerHour = driedSludgeUse === "Product" ? productPrice * materialDischarge : 0;
  const productValuePerDay = productValuePerHour * operatingHoursPerDay;
  const productValuePerYear = productValuePerDay * operatingDaysPerYear;

  const selectedRecoveryPerHour = burnValuePerHour + productValuePerHour + dryDisposalCostPerHour;
  const selectedRecoveryPerDay = burnValuePerDay + productValuePerDay;
  const selectedRecoveryPerYear = burnValuePerYear + productValuePerYear + dryDisposalCostPerYear;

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
    rawMaterialCostPerHour,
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
    dryDisposalCost,
    dryDisposalCostPerHour,
    dryDisposalCostPerYear,
    dryDisposalCostPerDay,
    dryDisposalTotalRecovery,
    dryDisposalTotalCostRecovery,
  };
}

export function formatCurrency(value, currency = "INR") {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

export const formatINR = (value) => formatCurrency(value, "INR");

export function formatNumber(value) {
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
    useGrouping: true,
  }).format(value);
}
