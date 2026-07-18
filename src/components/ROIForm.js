import {
  fuelCategoryOptions,
  getFuelOptions,
  getFuelUnits,
  getFuelCostUnit,
  materialFeedUnits,
  sludgeUseOptions,
  feedMaterialType,
} from "../utils/roiCalculations";
import { currencyCodes, getCurrencyName, getCurrencySymbol } from "../utils/currencies";


const countryCodeOptions = [
  { country: "India", code: "+91" },
  { country: "United States", code: "+1" },
  { country: "Canada", code: "+1" },
  { country: "United Kingdom", code: "+44" },
  { country: "Germany", code: "+49" },
  { country: "France", code: "+33" },
  { country: "Italy", code: "+39" },
  { country: "Spain", code: "+34" },
  { country: "Netherlands", code: "+31" },
  { country: "Belgium", code: "+32" },
  { country: "Saudi Arabia", code: "+966" },
  { country: "United Arab Emirates", code: "+971" },
  { country: "Qatar", code: "+974" },
  { country: "Oman", code: "+968" },
  { country: "Kuwait", code: "+965" },
  { country: "Bahrain", code: "+973" },
  { country: "Indonesia", code: "+62" },
  { country: "Malaysia", code: "+60" },
  { country: "Singapore", code: "+65" },
  { country: "Thailand", code: "+66" },
  { country: "Vietnam", code: "+84" },
  { country: "Philippines", code: "+63" },
  { country: "Japan", code: "+81" },
  { country: "China", code: "+86" },
  { country: "Australia", code: "+61" },
  { country: "New Zealand", code: "+64" },
  { country: "South Africa", code: "+27" },
  { country: "Brazil", code: "+55" },
  { country: "Chile", code: "+56" },
  { country: "Mexico", code: "+52" },
  { country: "Russia", code: "+7" },
];

const inputSections = [
  {
    title: "Client Details",
    fields: [
      { name: "firstName", label: "First Name", type: "text" },
      { name: "lastName", label: "Last Name", type: "text" },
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
      { name: "materialFeed", label: "Material Feed", unitSelect: "materialFeedUnit", unitOptions: materialFeedUnits },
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
        name: "fuelCategory",
        label: "Fuel Type",
        type: "select",
        options: fuelCategoryOptions,
      },
      {
        name: "fuelType",
        label: "Fuel / Heat Source",
        type: "dynamicFuelSelect",
      },
      { name: "fuelConsumption", label: "Fuel Consumption", unitSelect: "fuelConsumptionUnit", dynamicFuelUnits: true },
      { name: "fuelCost", label: "Fuel Cost", dynamicFuelPriceUnit: true },
      { name: "electricConsumption", label: "Electric Consumption", unit: "kWh" },
      { name: "electricCost", label: "Electric Cost", priceUnit: "/kWh" },
      { name: "rawMaterialCost", label: "Raw Material Cost", priceUnit: "/kg" },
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

    if (name === "phno") {
      onChange("phno", value.replace(/\D/g, "").slice(0, 15));
      return;
    }

    if (name === "fuelCategory") {
      const fuelOptions = getFuelOptions(value);
      const unitOptions = getFuelUnits(value);
      onChange("fuelCategory", value);
      onChange("fuelType", fuelOptions[0] || "");
      onChange("fuelConsumptionUnit", unitOptions[0] || "kg/h");
      onChange("fuelCost", 0);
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
    if (field.type === "dynamicFuelSelect") {
      const options = getFuelOptions(form.fuelCategory);
      return (
        <select
          name={field.name}
          value={form[field.name]}
          onChange={handleChange}
          className={errors[field.name] ? "input-error" : ""}
          required
        >
          {options.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      );
    }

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
            {section.title === "Utility / Operational Cost" && (
              <label className="field">
                <span>Currency</span>
                <div className="input-with-unit">
                  <select name="currency" value={form.currency} onChange={handleChange} required>
                    {currencyCodes.map((code) => (
                      <option key={code} value={code}>
                        {getCurrencySymbol(code)} {code} — {getCurrencyName(code)}
                      </option>
                    ))}
                  </select>
                </div>
              </label>
            )}
            {section.fields
              .filter(
                (field) =>
                  field.name !== "rawMaterialCost" ||
                  form.materialType === "Product"
              )
              .map((field) => (
                <label key={field.name} className="field">
                  <span>{field.label}</span>

                  <div className="input-with-unit">
                    {renderField(field)}

                    {field.unit && <small>{field.unit}</small>}

                    {field.unitSelect && (
                      <select
                        className="attached-unit-select"
                        name={field.unitSelect}
                        value={form[field.unitSelect]}
                        onChange={handleChange}
                        aria-label={`${field.label} unit`}
                      >
                        {(field.dynamicFuelUnits
                          ? getFuelUnits(form.fuelCategory)
                          : field.unitOptions
                        ).map((unit) => (
                          <option key={unit} value={unit}>
                            {unit}
                          </option>
                        ))}
                      </select>
                    )}

                    {field.priceUnit && (
                      <small>
                        {getCurrencySymbol(form.currency)}
                        {field.priceUnit}
                      </small>
                    )}

                    {field.dynamicFuelPriceUnit && (
                      <small>
                        {getCurrencySymbol(form.currency)}/
                        {getFuelCostUnit(form.fuelConsumptionUnit)}
                      </small>
                    )}
                  </div>

                  {errors[field.name] && (
                    <span className="error-message">
                      {errors[field.name]}
                    </span>
                  )}
                </label>
              ))}

            {section.title === "Client Details" && (
              <label className="field phone-field">
                <span>Phone Number</span>
                <div
                  className={`phone-input-group ${errors.clientCountryCode || errors.phno
                    ? "phone-input-error"
                    : ""
                    }`}
                >
                  <select
                    name="clientCountryCode"
                    value={form.clientCountryCode}
                    onChange={handleChange}
                    className="country-code-select"
                    aria-label="Country code"
                    required
                  >
                    {countryCodeOptions.map((item) => (
                      <option
                        key={`${item.country}-${item.code}`}
                        value={item.code}
                      >
                        {item.country} ({item.code})
                      </option>
                    ))}
                  </select>

                  <input
                    name="phno"
                    type="tel"
                    value={form.phno}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    className={errors.phno ? "input-error" : ""}
                    required
                  />
                </div>

                {(errors.clientCountryCode || errors.phno) && (
                  <span className="error-message">
                    {errors.clientCountryCode || errors.phno}
                  </span>
                )}
              </label>
            )}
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
                  <small>{getCurrencySymbol(form.currency)}/kg</small>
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
              {(
                <p className="calculation-assumption">
                  Fuel-recovery calculations assume coal/wood GCV of 4,000 kcal/kg.
                </p>
              )}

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
                  <small>{getCurrencySymbol(form.currency)}/kg</small>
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
                      <small>{getCurrencySymbol(form.currency)}/kg</small>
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
                      <small>{getCurrencySymbol(form.currency)}/kg</small>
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
