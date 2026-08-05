import {
  formatCurrency,
  formatNumber,
  getFuelCostUnit,
} from "../utils/roiCalculations";

function getResultSections(form) {
  const sections = [
    {
      title: "Material Balance",
      rows: [
        ["Material Feed", "materialFeed", form.materialFeedUnit, "input"],
        ["Input Moisture", "inputMoisture", "%", "input"],
        ["Material Discharge", "materialDischarge", form.materialFeedUnit],
        ["Output Moisture", "outputMoisture", "%", "input"],
        ["Water Evaporation", "waterEvaporation", form.materialFeedUnit],
      ],
    },
    {
      title: "Utility / Operational Cost",
      rows: [
        ["Fuel Type", "fuelCategory", "-", "inputText"],
        ["Fuel / Heat Source", "fuelType", "-", "inputText"],
        [
          "Fuel Consumption",
          "fuelConsumption",
          form.fuelConsumptionUnit,
          "input",
        ],
        ...(form.fuelCategory !== "Waste-Heat Sources"
          ? [
              [
                "Fuel Cost",
                "fuelCost",
                `₹/${getFuelCostUnit(form.fuelConsumptionUnit)}`,
                "inputCurrency",
              ],
              [
                "Total Fuel Cost / Hour",
                "totalFuelCostPerHour",
                "₹/hr",
                "currency",
              ],
            ]
          : []),
        ["Electric Consumption", "electricConsumption", "kWh/h", "input"],
        ["Electric Cost / Unit", "electricCost", "₹/kWh", "inputCurrency"],
        ["Electric Cost / Hour", "electricCostPerHour", "₹/hr", "currency"],
        ...(form.materialType === "Product"
          ? [
              [
                "Raw Material Cost / Unit",
                "rawMaterialCost",
                `₹/${form.materialFeedUnit.replace("/h", "")}`,
                "inputCurrency",
              ],
              [
                "Raw Material Cost / Hour",
                "rawMaterialCostPerHour",
                "₹/hr",
                "currency",
              ],
            ]
          : []),
        [
          "Total Utility Cost / Hour",
          "totalUtilityCostPerHour",
          "₹/hr",
          "currency",
        ],
        ["Utility Cost / Day", "utilityCostPerDay", "₹/day", "currency"],
        ["Utility Cost / Year", "utilityCostPerYear", "₹/year", "currency"],
      ],
    },
    {
      title: `Drying Cost ${form.materialType === "Sludge" ? "and Disposal Savings" : ""}`,
      rows: [
        [
          "Drying Cost - Wet Basis",
          "dryingCostWetBasis",
          `₹/${form.materialFeedUnit.replace("/h", "")}`,
          "currency2",
        ],
        [
          "Drying Cost - Dry Basis",
          "dryingCostDryBasis",
          `₹/${form.materialFeedUnit.replace("/h", "")}`,
          "currency2",
        ],
        ...(form.materialType === "Sludge"
          ? [["Disposal Cost Applicable", "hasDisposalCost", "-", "inputText"]]
          : []),
        ...(form.hasDisposalCost === "Yes"
          ? [
              [
                "Current Disposal Cost",
                "currentDisposalCost",
                "₹/kg",
                "inputCurrency",
              ],
              [
                "Disposal Recovery / Hour",
                "disposalRecoveryPerHour",
                "₹/hr",
                "currency",
              ],
              [
                "Disposal Recovery / Year",
                "disposalRecoveryPerYear",
                "₹/year",
                "currency",
              ],
            ]
          : []),
      ],
    },
  ];

  const recoveryRows = [
    [
      `Dried ${form.materialType} / Hour`,
      "recoveryOfDriedSludgePerHour",
      form.materialFeedUnit,
    ],
    [`Dried ${form.materialType} Use`, "driedSludgeUse", "-", "inputText"],
  ];

  if (form.driedSludgeUse === "Burn") {
    recoveryRows.push(
      ["GCV of Dried Sludge", "gcvOfDriedSludge", "kcal/kg", "input"],
      [
        "Current Fuel Cost  - Wood / Coal",
        "burnRecoveryCost",
        "₹/kg",
        "inputCurrency",
      ],
      ["Burn Fuel Save Value / Kg", "burnValuePerKg", "₹/kg", "currency2"],
      ["Burn Fuel Save Value / Hour", "burnValuePerHour", "₹/hr", "currency"],
      ["Burn Fuel Save Value / Year", "burnValuePerYear", "₹/year", "currency"],
    );
  } else {
    if (form.driedSludgeUse === "Product") {
      recoveryRows.push(
        ["Product Price", "productPrice", "₹/kg", "inputCurrency"],
        ["Product Value / Hour", "productValuePerHour", "₹/hr", "currency"],
        ["Product Value / Year", "productValuePerYear", "₹/year", "currency"],
      );
    } else {
      if (form.driedSludgeUse === "Dry Disposal") {
        recoveryRows.push(
          ["Dry Disposal Price", "dryDisposalCost", "₹/kg", "inputCurrency"],
          [
            "Dry Disposal Value / Hour",
            "dryDisposalCostPerHour",
            "₹/hr",
            "currency",
          ],
          [
            "Dry Disposal Value / Year",
            "dryDisposalCostPerYear",
            "₹/year",
            "currency",
          ],
        );
      }
    }
  }

  if (form.driedSludgeUse === "Dry Disposal") {
    recoveryRows.push(
      [
        "Total Recovery / Year",
        "dryDisposalTotalRecovery",
        "₹/year",
        "currency",
      ],
      ["Operational Cost / Year", "utilityCostPerYear", "₹/year", "currency"],
      // ["Net Recovery / Day", "netRecoveryPerDay", "₹/day", "currency"],
      // ["Net Recovery / Year", "netRecoveryPerYear", "₹/year", "currency"],
      [
        "Total Cost Recovery / Year",
        "dryDisposalTotalCostRecovery",
        "₹/year",
        "currency",
      ],
    );
  } else {
    recoveryRows.push(
      ["Total Recovery / Year", "totalRecoveryPerYear", "₹/year", "currency"],
      ["Operational Cost / Year", "utilityCostPerYear", "₹/year", "currency"],
      // ["Net Recovery / Day", "netRecoveryPerDay", "₹/day", "currency"],
      // ["Net Recovery / Year", "netRecoveryPerYear", "₹/year", "currency"],
      [
        "Total Cost Recovery / Year",
        "totalCostRecoveryPerYear",
        "₹/year",
        "currency",
      ],
    );
  }

  // recoveryRows.push(
  //   ["Total Recovery / Year", "totalRecoveryPerYear", "₹/year", "currency"],
  //   ["Operational Cost / Year", "utilityCostPerYear", "₹/year", "currency"],
  //   // ["Net Recovery / Day", "netRecoveryPerDay", "₹/day", "currency"],
  //   // ["Net Recovery / Year", "netRecoveryPerYear", "₹/year", "currency"],
  //   ["Total Cost Recovery / Year", "totalCostRecoveryPerYear", "₹/year", "currency"]
  // );

  sections.push({
    title: "Fuel Recovery / Product Revenue",
    rows: recoveryRows,
  });

  return sections;
}

function valueFromRow(row, form, results) {
  const [, key, , type] = row;
  const source = type?.startsWith("input") ? form : results;
  const value = source[key];

  if (type === "inputText") return value || "-";
  if (type === "currency" || type === "inputCurrency")
    return formatCurrency(value, form.currency);
  if (type === "currency2") return formatCurrency(value, form.currency);
  return formatNumber(value);
}

function unitFromRow(row, currency) {
  const unit = row[2];
  return unit.includes("₹") ? unit.replaceAll("₹", currency) : unit;
}

export default function ROIResults({ form, results, pdfMode = false }) {
  const resultSections = getResultSections(form);

  return (
    <section
      className={`panel result-panel ${pdfMode ? "pdf-result-panel" : ""}`}
    >
      <div className="report-header print-only-block">
        <h1>GEM DRYTECH SYSTEMS LLP</h1>
        <p>Kolkata, West Bengal, India</p>
        <h2>Return on Investment Calculation Sheet</h2>
      </div>

      <div className="client-strip">
        <div>
          <span>First Name</span>
          <strong>{form.firstName || "-"}</strong>
        </div>
        <div>
          <span>Last Name</span>
          <strong>{form.lastName || "-"}</strong>
        </div>
        <div>
          <span>Phone Number</span>
          <strong>
            {form.phno ? `${form.clientCountryCode} ${form.phno}` : "-"}
          </strong>
        </div>
        <div>
          <span>Client Name</span>
          <strong>{form.clientName || "-"}</strong>
        </div>
        <div>
          <span>Client Address</span>
          <strong>{form.clientAddress || "-"}</strong>
        </div>
        <div>
          <span>Client Email</span>
          <strong>{form.clientMail || "-"}</strong>
        </div>
      </div>

      <div className="product-card">
        <div className="product-meta">
          <span className="meta-label">Material</span>
          <span className="meta-value material-highlight">{form.material}</span>
        </div>
      </div>

      {resultSections.map((section) => (
        <div key={section.title} className="table-section">
          <h3>{section.title}</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Particulars</th>
                  <th>Value</th>
                  <th>Unit</th>
                </tr>
              </thead>
              <tbody>
                {section.rows.map((row) => (
                  <tr key={`${section.title}-${row[1]}-${row[0]}`}>
                    <td>{row[0]}</td>
                    <td>{valueFromRow(row, form, results)}</td>
                    <td>{unitFromRow(row, form.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}

      {form.driedSludgeUse === "Burn" && (
        <p className="calculation-assumption result-assumption">
          Assumption: Coal/wood gross calorific value (GCV) is 4,000 kcal/kg.
        </p>
      )}
    </section>
  );
}
