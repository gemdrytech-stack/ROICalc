import {
  fuelTypeOptions,
  getDefaultFuelCost,
  sludgeUseOptions,
  feedMaterialType,
} from "../utils/roiCalculations";

const inputSections = [
  {
    title: "Client Details",
    fields: [
      { name: "clientName", label: "Client Name", type: "text" },
      { name: "clientAddress", label: "Client Address", type: "text" },
      { name: "clientMail", label: "Client E-Mail", type: "text" },
    ],
  },
  {
    title: "Feed Material",
    fields: [
      { name: "material", label: "Material", type: "text" },
      { name: "materialType", label: "Material Type", type: "select", options: feedMaterialType }
    ],
  },
  {
    title: "Material Balance",
    fields: [
      { name: "materialFeed", label: "Material Feed", unit: "kg/hr" },
      { name: "inputMoisture", label: "Input Moisture", unit: "%" },
      { name: "outputMoisture", label: "Output Moisture", unit: "%" },
      { name: "operatingHoursPerDay", label: "Operating Hours / Day", unit: "hrs" },
      { name: "operatingDaysPerYear", label: "Operating Days / Year", unit: "days" },
    ],
  },
  {
    title: "Utility / Operational Cost",
    fields: [
      {
        name: "fuelType",
        label: "Fuel Type",
        type: "select",
        options: fuelTypeOptions,
      },
      { name: "fuelConsumption", label: "Fuel Consumption", unit: "kg/hr or SCM/hr" },
      { name: "fuelCost", label: "Fuel Cost", unit: "₹/kg or ₹/SCM" },
      { name: "electricConsumption", label: "Electric Consumption", unit: "kWh" },
      { name: "electricCost", label: "Electric Cost", unit: "₹/kWh" },
    ],
  },
];

export default function ROIForm({ form, onChange, onReset }) {
  function handleChange(event) {
    const { name, value, type } = event.target;
    console.log("==================", name, value, type, form)

    if (name === "fuelType") {
      onChange("fuelType", value);
      onChange("fuelCost", getDefaultFuelCost(value));
      return;
    }
    if(name === "materialType" && value === "Product") {
      form.driedSludgeUse = "Product"
    }

    onChange(name, type === "number" ? Number(value) : value);
  }

  function renderField(field) {
    if (field.type === "select") {
      return (
        <select name={field.name} value={form[field.name]} onChange={handleChange}>
          {field.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      );
    }

    return (
      <input
        name={field.name}
        type={field.type || "number"}
        value={form[field.name]}
        onChange={handleChange}
        min={field.type === "text" ? undefined : 0}
        step={field.type === "text" ? undefined : "any"}
      />
    );
  }

  return (
    <aside className="panel form-panel no-print">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Input Sheet</p>
          <h2>ROI Calculator Inputs</h2>
        </div>
        <button className="secondary-btn" type="button" onClick={onReset}>
          Reset
        </button>
      </div>

      {inputSections.map((section) => (
        <section key={section.title} className="form-section">
          <h3>{section.title}</h3>

          <div className="input-grid">
            {section.fields.map((field) => (
              <label key={field.name} className="field">
                <span>{field.label}</span>
                <div className="input-with-unit">
                  {renderField(field)}
                  {field.unit && <small>{field.unit}</small>}
                </div>
              </label>
            ))}
          </div>
        </section>
      ))}


      {form.materialType === "Sludge" &&
        (<section className="form-section">
          <h3>Current Wet Disposal Cost</h3>
          <div className="input-grid">
            <label className="field">
              <span>Disposal Cost Applicable?</span>
              <div className="input-with-unit">
                <select name="hasDisposalCost" value={form.hasDisposalCost} onChange={handleChange}>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>
            </label>

            {form.hasDisposalCost === "Yes" && (
              <label className="field">
                <span>Cost Per Kg</span>
                <div className="input-with-unit">
                  <input
                    name="currentDisposalCost"
                    type="number"
                    value={form.currentDisposalCost}
                    onChange={handleChange}
                    min="0"
                    step="any"
                  />
                  <small>₹/kg</small>
                </div>
              </label>
            )}
          </div>
        </section>)}

      <section className="form-section">
        <h3>Dried {form.materialType} Utilization</h3>
        <div className="input-grid">
          <label className="field">
            <span>Use Dried {form.materialType} As</span>
            <div className="input-with-unit">
              {form.materialType === "Sludge" ? (
                <select name="driedSludgeUse" value={form.driedSludgeUse} onChange={handleChange}>
                  {sludgeUseOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>) :
                (
                  <select name="driedSludgeUse" value={form.driedSludgeUse} onChange={handleChange} disabled>
                  {sludgeUseOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                )}
            </div>
          </label>

          {form.driedSludgeUse === "Burn" ? (
            <>
              <label className="field">
                <span>GCV</span>
                <div className="input-with-unit">
                  <input
                    name="gcvOfDriedSludge"
                    type="number"
                    value={form.gcvOfDriedSludge}
                    onChange={handleChange}
                    min="0"
                    step="any"
                  />
                  <small>kcal/kg</small>
                </div>
              </label>

              <label className="field">
                <span>Current Fuel Cost</span>
                <div className="input-with-unit">
                  <input
                    name="burnRecoveryCost"
                    type="number"
                    value={form.burnRecoveryCost}
                    onChange={handleChange}
                    min="0"
                    step="any"
                  />
                  <small>₹/kg steam eq.</small>
                </div>
              </label>
            </>
          ) : (
            <label className="field">
              <span>Product Price</span>
              <div className="input-with-unit">
                <input
                  name="productPrice"
                  type="number"
                  value={form.productPrice}
                  onChange={handleChange}
                  min="0"
                  step="any"
                />
                <small>₹/kg</small>
              </div>
            </label>
          )}
        </div>
      </section>
    </aside>
  );
}
