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
      { name: "firstName", label: "First Name", type: "text" },
      { name: "lastName", label: "Last Name", type: "text" },
      { name: "phno", label: "Phone Number", type: "number" },
      { name: "clientName", label: "Company Name", type: "text" },
      { name: "clientAddress", label: "Client Address", type: "text" },
      { name: "clientMail", label: "Client E-Mail", type: "email" },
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


export default function ROIForm({ form, onChange, onReset, errors }) {

  function sanitizeNumberInput(value) {
    let cleaned = value.replace(/[^0-9.]/g, "");

    const parts = cleaned.split(".");

    if (parts.length > 2) {
      cleaned = `${parts[0]}.${parts.slice(1).join("")}`;
    }

    if (
      cleaned.length > 1 &&
      cleaned.startsWith("0") &&
      !cleaned.startsWith("0.")
    ) {
      cleaned = cleaned.replace(/^0+/, "");
    }

    return cleaned;
  }

  function handleChange(event) {
    const { name, value, type } = event.target;

    if (name === "fuelType") {
      onChange("fuelType", value);
      onChange("fuelCost", getDefaultFuelCost(value));
      return;
    }

    if (name === "materialType" && value === "Product") {
      onChange("driedSludgeUse", "Product");
      onChange("hasDisposalCost", "No");
    }

    onChange(
      name,
      type === "number"
        ? value === ""
          ? ""
          : sanitizeNumberInput(value)
        : value
    );
  }

  function renderField(field) {
    if (field.type === "select") {
      return (
        <>
          <select
            name={field.name}
            value={form[field.name]}
            onChange={handleChange}
            className={errors[field.name] ? "input-error" : ""}
            required
          >
            <option value="">Select an option</option>

            {field.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </>
      );
    }

    return (
      <>
        <input
          name={field.name}
          type={field.type || "number"}
          value={form[field.name]}
          onChange={handleChange}
          min={field.type === "text" || field.type === "email" ? undefined : 0}
          max={
            field.name === "inputMoisture" ||
              field.name === "outputMoisture"
              ? 100
              : undefined
          }
          step={
            field.type === "text" || field.type === "email"
              ? undefined
              : "any"
          }
          className={errors[field.name] ? "input-error" : ""}
          required
        />
      </>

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
                {errors[field.name] && (
                  <span className="error-message">
                    {errors[field.name]}
                  </span>
                )}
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
                    required={form.hasDisposalCost === "Yes"}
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
                  <input
                    type="text"
                    value="Product"
                    readOnly
                    className="w-full rounded-lg border border-gray-300 bg-gray-100 px-3 py-2 cursor-not-allowed"
                  />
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
                    required={form.driedSludgeUse === "Burn"}
                  />
                  <small>kcal/kg</small>
                </div>
              </label>

              <label className="field">
                <span>Current Fuel Cost - Wood / Coal</span>
                <div className="input-with-unit">
                  <input
                    name="burnRecoveryCost"
                    type="number"
                    value={form.burnRecoveryCost}
                    onChange={handleChange}
                    min="0"
                    step="any"
                    required={form.driedSludgeUse === "Burn"}
                  />
                  <small>₹/kg</small>
                </div>
              </label>
            </>
          ) : (
            form.driedSludgeUse === "Dry Disposal" ?
              (
                <>
                  <label className="field">
                    <span>Dry Disposal Price</span>
                    <div className="input-with-unit">
                      <input
                        name="dryDisposalCost"
                        type="number"
                        value={form.dryDisposalCost}
                        onChange={handleChange}
                        min="0"
                        step="any"
                        required={form.driedSludgeUse === "Dry Disposal"}
                      />
                      <small>₹/kg</small>
                    </div>
                  </label>
                </>
              ) :
              form.driedSludgeUse === "Product" ?
                (<>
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
                        required={form.driedSludgeUse === "Product"}
                      />
                      <small>₹/kg</small>
                    </div>
                  </label>
                </>)
                :
                <></>
          )}
        </div>
      </section>
    </aside >
  );
}
