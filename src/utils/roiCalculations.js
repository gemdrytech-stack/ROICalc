export const fuelOptionsByCategory = {
  "Solid Fuels": [
    "Coal", "Lignite", "Wood", "Firewood", "Wood chips", "Sawdust",
    "Biomass pellets", "Briquettes", "Rice husk", "Groundnut shell",
    "Coconut shell", "Bagasse", "Mustard husk", "Palm kernel shell",
    "Agro-waste", "RDF / SRF", "Dried sludge as fuel"
  ],
  "Liquid Fuels": [
    "Diesel", "Light Diesel Oil (LDO)", "Furnace Oil (FO)",
    "Heavy Fuel Oil (HFO)", "Kerosene", "Biodiesel",
    "Used oil, subject to emission regulations"
  ],
  "Gaseous Fuels": [
    "Natural Gas", "PNG", "CNG", "LPG", "LNG", "Biogas", "Biomethane",
    "Producer gas", "Syngas", "Hydrogen blend"
  ],
  "Electrical Heating": [
    "Electric resistance heaters", "Infrared heaters", "Induction heating",
    "Microwave heating", "Radio-frequency heating", "Electric heat pump"
  ],
  "Steam and Thermal Fluids": [
    "Saturated steam", "Superheated steam", "Thermic fluid / thermal oil", "Hot water"
  ],
  "Waste-Heat Sources": [
    "Boiler flue gas", "Furnace exhaust", "Kiln exhaust", "DG-set exhaust",
    "Gas-engine exhaust", "Turbine exhaust", "Incinerator exhaust",
    "Process waste air", "Condenser heat recovery", "Compressor waste heat"
  ],
  "Renewable Heat Sources": [
    "Solar thermal", "Solar air heating", "Biomass-fired hot-air generator",
    "Biogas-fired hot-air generator", "Heat-pump-based drying", "Geothermal heat"
  ]
};

export const fuelCategoryOptions = Object.keys(fuelOptionsByCategory);
export const fuelTypeOptions = Object.values(fuelOptionsByCategory).flat();

export const fuelUnitsByCategory = {
  "Solid Fuels": ["kg/h", "lb/h"],
  "Liquid Fuels": ["L/h", "gal/h"],
  "Gaseous Fuels": ["m³/h", "ft³/h"],
  "Electrical Heating": ["kWh/h"],
  "Steam and Thermal Fluids": ["kg/h", "lb/h"],
  "Waste-Heat Sources": ["m³/h", "ft³/h"],
  "Renewable Heat Sources": ["kg/h", "lb/h", "L/h", "gal/h", "m³/h", "ft³/h", "kWh/h", "kW", "kcal/h"]
};

export const materialFeedUnits = ["kg/h", "lb/h", "L/h", "gal/h"];

export function getFuelUnits(category) {
  return fuelUnitsByCategory[category] || ["kg/h"];
}

export function getFuelOptions(category) {
  return fuelOptionsByCategory[category] || [];
}

export function getFuelCostUnit(consumptionUnit) {
  const map = {
    "kg/h": "kg", "lb/h": "lb", "L/h": "L", "gal/h": "gal",
    "m³/h": "m³", "ft³/h": "ft³", "kWh/h": "kWh", "kW": "kWh",
    "kcal/h": "1,000 kcal"
  };
  return map[consumptionUnit];
}

export const fuelCostDefaults = {};
export const sludgeUseOptions = ["Burn", "Product", "Dry Disposal", "Waste"];
export const feedMaterialType = ["Product", "Sludge"];

export const defaultROIInput = {
  firstName: "", lastName: "", clientCountryCode: "+91", currency: "INR", phno: "",
  clientName: "", clientAddress: "", clientMail: "",
  materialType: "Select an option", material: "", materialFeed: 0, materialFeedUnit: "kg/h",
  inputMoisture: 0, outputMoisture: 0, operatingHoursPerDay: 0, operatingDaysPerYear: 0,
  fuelCategory: "Solid Fuels", fuelType: "Coal", fuelConsumption: 0,
  fuelConsumptionUnit: "kg/h", fuelCost: 0,
  electricConsumption: 0, electricCost: 0, rawMaterialCost: 0,
  hasDisposalCost: "No", currentDisposalCost: 0,
  driedSludgeUse: "Product", gcvOfDriedSludge: 0, burnRecoveryCost: 0,
  productPrice: 0, dryDisposalCost: 0,
};

function n(value) { const parsed = Number(value); return Number.isFinite(parsed) ? parsed : 0; }
function safeDivide(a, b) { return b !== 0 ? a / b : 0; }
export function getDefaultFuelCost() { return 0; }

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
  const rawMaterialCost =
    input.materialType === "Product"
      ? n(input.rawMaterialCost)
      : 0;
  const hasDisposalCost = input.hasDisposalCost === "Yes";
  const driedSludgeUse = input.driedSludgeUse || "Burn";
  const currentDisposalCost = hasDisposalCost ? n(input.currentDisposalCost) : 0;
  const gcvOfDriedSludge = n(input.gcvOfDriedSludge);
  const burnRecoveryCost = n(input.burnRecoveryCost);
  const productPrice = n(input.productPrice);
  const dryDisposalCost = n(input.dryDisposalCost);

  const materialDischarge = outputMoisture < 100
    ? materialFeed * safeDivide(100 - inputMoisture, 100 - outputMoisture) : 0;
  const waterEvaporation = materialFeed - materialDischarge;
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
  const savingsPerKgWetBasis = hasDisposalCost ? currentDisposalCost - dryingCostWetBasis : 0;
  const savingsPerDayWetBasis = savingsPerKgWetBasis * operatingHoursPerDay * materialFeed;
  const savingsPerYearWetBasis = savingsPerDayWetBasis * operatingDaysPerYear;
  const recoveryOfDriedSludgePerHour = materialDischarge;
  const dryDisposalCostPerHour = driedSludgeUse === "Dry Disposal" ? materialDischarge * dryDisposalCost : 0;
  const dryDisposalCostPerDay = dryDisposalCostPerHour * operatingHoursPerDay;
  const dryDisposalCostPerYear = dryDisposalCostPerDay * operatingDaysPerYear;
  const dryDisposalTotalRecovery = disposalRecoveryPerYear;
  const dryDisposalTotalCostRecovery = dryDisposalTotalRecovery - (utilityCostPerYear + dryDisposalCostPerYear);
  const burnValuePerKg = safeDivide(gcvOfDriedSludge, 4000) * burnRecoveryCost;
  const burnValuePerHour = driedSludgeUse === "Burn" ? burnValuePerKg * materialDischarge : 0;
  const burnValuePerDay = burnValuePerHour * operatingHoursPerDay;
  const burnValuePerYear = burnValuePerDay * operatingDaysPerYear;
  const productValuePerHour = driedSludgeUse === "Product" ? productPrice * materialDischarge : 0;
  const productValuePerDay = productValuePerHour * operatingHoursPerDay;
  const productValuePerYear = productValuePerDay * operatingDaysPerYear;
  const selectedRecoveryPerHour = burnValuePerHour + productValuePerHour + dryDisposalCostPerHour;
  const selectedRecoveryPerDay = burnValuePerDay + productValuePerDay;
  const selectedRecoveryPerYear = burnValuePerYear + productValuePerYear + dryDisposalCostPerYear;
  const totalRecoveryPerHour = disposalRecoveryPerHour + selectedRecoveryPerHour;
  const totalRecoveryPerDay = totalRecoveryPerHour * operatingHoursPerDay;
  const totalRecoveryPerYear = totalRecoveryPerDay * operatingDaysPerYear;
  const netRecoveryPerHour = totalRecoveryPerHour - totalUtilityCostPerHour;
  const netRecoveryPerDay = netRecoveryPerHour * operatingHoursPerDay;
  const netRecoveryPerYear = netRecoveryPerDay * operatingDaysPerYear;

  return {
    materialDischarge, waterEvaporation, totalFuelCostPerHour,
    totalSteamCostPerHour: totalFuelCostPerHour, electricCostPerHour,
    rawMaterialCostPerHour, totalUtilityCostPerHour, utilityCostPerDay,
    utilityCostPerYear, dryingCostWetBasis, dryingCostDryBasis,
    disposalRecoveryPerHour, disposalRecoveryPerDay, disposalRecoveryPerYear,
    savingsPerKgWetBasis, savingsPerDayWetBasis, savingsPerYearWetBasis,
    recoveryOfDriedSludgePerHour, burnValuePerKg, burnValuePerHour,
    burnValuePerDay, burnValuePerYear, productValuePerHour, productValuePerDay,
    productValuePerYear, selectedRecoveryPerHour, selectedRecoveryPerDay,
    selectedRecoveryPerYear, totalRecoveryPerHour, totalRecoveryPerDay,
    totalRecoveryPerYear, netRecoveryPerHour, netRecoveryPerDay, netRecoveryPerYear,
    savingsPerDayUsingDryer: netRecoveryPerDay,
    savingsPerYearUsingDryer: netRecoveryPerYear,
    totalCostRecoveryPerYear: netRecoveryPerYear,
    steamRecoveryPerHour: materialDischarge * safeDivide(gcvOfDriedSludge, 540),
    valueOfSteam: burnRecoveryCost, valueOfSteamRecoveredPerHour: burnValuePerHour,
    productPricePerYear: productValuePerYear,
    totalHeatLoadRecovered: materialDischarge * gcvOfDriedSludge,
    dryDisposalCost, dryDisposalCostPerHour, dryDisposalCostPerYear,
    dryDisposalCostPerDay, dryDisposalTotalRecovery, dryDisposalTotalCostRecovery,
  };
}

export function formatCurrency(value, currency = "INR") {
  return new Intl.NumberFormat(undefined, {
    style: "currency", currency,
    minimumFractionDigits: 0, maximumFractionDigits: 2
  }).format(value);
}
export const formatINR = (value) => formatCurrency(value, "INR");
export function formatNumber(value) {
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2, useGrouping: true
  }).format(value);
}
