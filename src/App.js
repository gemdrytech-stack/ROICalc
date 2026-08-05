import { useMemo, useState } from "react";
import { FileText, Calculator } from "lucide-react";
import logo from "./assets/logo.jpeg";
import ROIForm from "./components/ROIForm";
import ROIResults from "./components/ROIResults";
import ROISummaryCards from "./components/ROISummaryCards";
import { calculateROI, defaultROIInput } from "./utils/roiCalculations";
// import { FaBoxOpen } from "react-icons/fa";
// import { MdWaterDrop } from "react-icons/md";
import "./App.css"
import PDFReport from "./components/PDFReport";
import { generateCustomPDF } from "./utils/generatePDF";

export default function App() {
  const [form, setForm] = useState(defaultROIInput);
  const [calculatorType,] = useState(null);
  const [errors, setErrors] = useState({});

  const results = useMemo(() => calculateROI(form), [form]);

  function handleChange(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleReset() {
    setForm(defaultROIInput);
  }

  async function handlePrint() {
    const isValid = validateForm();

    if (!isValid) {
      setTimeout(() => {
        const firstInvalidField =
          document.querySelector(".input-error");

        firstInvalidField?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

        firstInvalidField?.focus();
      }, 0);

      return;
    }

    try {
      await generateCustomPDF(form.clientName);
    } catch (error) {
      console.error("PDF generation failed:", error);

      alert(
        "The PDF could not be generated. Please check the report and try again."
      );
    }
  }

  // if (!calculatorType) {
  //   return (
  //     <main className="app-shell">
  //       <section className="selector-screen no-print">
  //         <img src={logo} alt="GEM Drytech Systems LLP" className="brand-logo" />

  //         <p className="eyebrow">GEM Drytech ROI Calculator</p>
  //         <h1>Select Calculator Type</h1>

  //         <div className="selector-actions">
  //           <button
  //             type="button"
  //             onClick={() => setCalculatorType("Product")}
  //           >
  //             <FaBoxOpen size={42} />
  //             <span>Product</span>
  //           </button>

  //           <button
  //             type="button"
  //             onClick={() => setCalculatorType("Sludge")}
  //           >
  //             <MdWaterDrop size={42} />
  //             <span>Sludge</span>
  //           </button>
  //         </div>
  //       </section>
  //     </main>
  //   );
  // }

  const validateForm = () => {
    const newErrors = {};

    if (!form.firstName.trim()) {
      newErrors.firstName = "First name is required.";
    }

    if (!form.lastName.trim()) {
      newErrors.lastName = "Last name is required.";
    }

    if (!form.clientCountryCode) {
      newErrors.clientCountryCode = "Please select a country code.";
    }

    if (!form.phno || !/^[0-9]{6,15}$/.test(form.phno)) {
      newErrors.phno = "Enter a valid phone number containing 6 to 15 digits.";
    }

    if (!form.clientName.trim()) {
      newErrors.clientName = "Company name is required.";
    }

    if (!form.clientAddress.trim()) {
      newErrors.clientAddress = "Client address is required.";
    }

    if (!form.clientMail.trim()) {
      newErrors.clientMail = "Client email is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.clientMail.trim())
    ) {
      newErrors.clientMail = "Please enter a valid email address.";
    }

    if (!form.material.trim()) {
      newErrors.material = "Material name is required.";
    }

    if (!form.materialType) {
      newErrors.materialType = "Please select a material type.";
    }

    if (!form.materialFeed || Number(form.materialFeed) <= 0) {
      newErrors.materialFeed = "Material feed must be greater than zero.";
    }

    if (
      form.inputMoisture === "" ||
      Number(form.inputMoisture) <= 0 ||
      Number(form.inputMoisture) > 100
    ) {
      newErrors.inputMoisture =
        "Input moisture must be between 1% and 100%.";
    }

    if (
      form.outputMoisture === "" ||
      Number(form.outputMoisture) < 0 ||
      Number(form.outputMoisture) >= 100
    ) {
      newErrors.outputMoisture =
        "Output moisture must be between 0% and 99%.";
    } else if (
      Number(form.outputMoisture) >= Number(form.inputMoisture)
    ) {
      newErrors.outputMoisture =
        "Output moisture must be lower than input moisture.";
    }

    if (
      !form.operatingHoursPerDay ||
      Number(form.operatingHoursPerDay) <= 0 ||
      Number(form.operatingHoursPerDay) > 24
    ) {
      newErrors.operatingHoursPerDay =
        "Operating hours must be between 1 and 24.";
    }

    if (
      !form.operatingDaysPerYear ||
      Number(form.operatingDaysPerYear) <= 0 ||
      Number(form.operatingDaysPerYear) > 365
    ) {
      newErrors.operatingDaysPerYear =
        "Operating days must be between 1 and 365.";
    }

    if (!form.fuelCategory) {
      newErrors.fuelCategory = "Please select a fuel type.";
    }

    if (!form.fuelType) {
      newErrors.fuelType = "Please select a fuel or heat source.";
    }

    if (!form.fuelConsumption || Number(form.fuelConsumption) <= 0) {
      newErrors.fuelConsumption =
        "Fuel consumption must be greater than zero.";
    }

    if ((!form.fuelCost || Number(form.fuelCost) <= 0) && form.fuelCategory !== "Waste-Heat Sources") {
      console.log("============", form)
      newErrors.fuelCost = "Fuel cost must be greater than zero.";
    }

    if (
      form.electricConsumption === "" ||
      Number(form.electricConsumption) < 0
    ) {
      newErrors.electricConsumption =
        "Electricity consumption cannot be negative.";
    }

    if (!form.electricCost || Number(form.electricCost) <= 0) {
      newErrors.electricCost =
        "Electricity cost must be greater than zero.";
    }

    if (
      form.materialType === "Product" &&
      (form.rawMaterialCost === "" ||
        Number(form.rawMaterialCost) < 0)
    ) {
      newErrors.rawMaterialCost =
        "Raw Material cost cannot be negative.";
    }

    if (
      form.materialType === "Sludge" &&
      form.hasDisposalCost === "Yes" &&
      (!form.currentDisposalCost ||
        Number(form.currentDisposalCost) <= 0)
    ) {
      newErrors.currentDisposalCost =
        "Current disposal cost is required.";
    }

    if (form.driedSludgeUse === "Burn") {
      if (
        !form.gcvOfDriedSludge ||
        Number(form.gcvOfDriedSludge) <= 0
      ) {
        newErrors.gcvOfDriedSludge =
          "GCV of dried sludge is required.";
      }

      if (
        !form.burnRecoveryCost ||
        Number(form.burnRecoveryCost) <= 0
      ) {
        newErrors.burnRecoveryCost =
          "Fuel recovery value is required.";
      }
    }

    if (
      form.driedSludgeUse === "Product" &&
      (!form.productPrice || Number(form.productPrice) <= 0)
    ) {
      newErrors.productPrice = "Product selling price is required.";
    }

    if (
      form.driedSludgeUse === "Dry Disposal" &&
      (!form.dryDisposalCost ||
        Number(form.dryDisposalCost) <= 0)
    ) {
      newErrors.dryDisposalCost =
        "Dry disposal cost is required.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
  //   form.clientMail.trim()
  // );

  // const basicFieldsValid =
  //   form.clientName.trim() !== "" &&
  //   form.clientAddress.trim() !== "" &&
  //   form.clientMail.trim() !== "" &&
  //   form.material.trim() !== "" &&
  //   form.materialType !== "" &&
  //   Number(form.materialFeed) > 0 &&
  //   Number(form.inputMoisture) > 0 &&
  //   Number(form.outputMoisture) >= 0 &&
  //   Number(form.operatingHoursPerDay) > 0 &&
  //   Number(form.operatingDaysPerYear) > 0 &&
  //   form.fuelType !== "" &&
  //   Number(form.fuelConsumption) > 0 &&
  //   Number(form.fuelCost) > 0 &&
  //   Number(form.electricConsumption) >= 0 &&
  //   Number(form.electricCost) > 0;

  // const moistureValid =
  //   Number(form.inputMoisture) > Number(form.outputMoisture) &&
  //   Number(form.inputMoisture) <= 100 &&
  //   Number(form.outputMoisture) < 100;

  // const disposalFieldsValid =
  //   form.materialType !== "Sludge" ||
  //   form.hasDisposalCost === "No" ||
  //   Number(form.currentDisposalCost) > 0;

  // const utilizationFieldsValid =
  //   form.driedSludgeUse === "Burn"
  //     ? Number(form.gcvOfDriedSludge) > 0 &&
  //     Number(form.burnRecoveryCost) > 0
  //     : form.driedSludgeUse === "Product"
  //       ? Number(form.productPrice) > 0
  //       : form.driedSludgeUse === "Dry Disposal"
  //         ? Number(form.dryDisposalCost) > 0
  //         : form.driedSludgeUse === "Waste";

  // const isFormValid =
  //   basicFieldsValid &&
  //   moistureValid &&
  //   emailValid &&
  //   disposalFieldsValid &&
  //   utilizationFieldsValid;

  return (
    <main className="app-shell">
      <header className="hero no-print">
        <div className="hero-brand">
          <img src={logo} alt="GEM Drytech Systems LLP" className="brand-logo" />
          <div>
            {/* <p className="eyebrow">GEM Drytech Systems LLP</p> */}
            <h1>{calculatorType} Dryer ROI Calculator</h1>
            <h3> GEM DRYTECH SYSTEMS LLP</h3>
            <p className="hero-text">
              Calculate drying cost, disposal savings, fuel recovery, product value, and annual Return On Investment using the calculation
            </p>
            <div className="header-website">
              <p>visit our website :</p>
              <a
                href="https://gemdrytech.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="website-link"
              >
                🌐 www.gemdrytech.com
              </a>
            </div>
            <div className="header-website address">
              <div>Address:</div>
              <p className="header-website-p">10C, Middleton Row, 3rd Floor, Kolkata - 700071, IN</p>
            </div>
          </div>
        </div>

        {/* <div className="hero-actions">
          <button type="button" className="primary-btn" onClick={handlePrint}>
            <FileText size={18} /> Print / Save PDF
          </button>
          <button
            type="button"
            className="primary-btn"
            variant="contained"
            onClick={handlePrint}
          >
            <FileText size={18} /> Print / Save PDF
          </button>
        </div> */}
        <div className="hero-actions download-action-group">
          <button
            type="button"
            className="primary-btn"
            onClick={handlePrint}
          >
            <FileText size={18} />
            Download PDF
          </button>
          <small className="download-consent">
            By downloading, you agree that GEM Drytech may contact you about your requirements.
          </small>
        </div>
      </header>

      <section className="brand-band no-print">
        <Calculator size={22} />
        <span>Dried & Tested — Proven, not Assumed.</span>
      </section>

      <ROISummaryCards results={results} currency={form.currency} materialFeedUnit={form.materialFeedUnit} />

      <div className="main-grid">
        <ROIForm
          form={form}
          onChange={handleChange}
          onReset={handleReset}
          calculatorType={calculatorType}
          errors={errors}

        />

        <ROIResults
          form={form}
          results={results}
          calculatorType={calculatorType}
        />

        <div className="pdf-render-container" aria-hidden="true">
          <PDFReport
            form={form}
            results={results}
            calculatorType={calculatorType}
          />
        </div>

        <div className="pdf-render-container">
          <PDFReport form={form} results={results} />
        </div>
      </div>

      <section className="bottom-download no-print">
        <button
          type="button"
          className="primary-btn"
          onClick={handlePrint}
        >
          <FileText size={18} />
          Download PDF
        </button>
        <small className="download-consent">
          By downloading, you agree that GEM Drytech may contact you about your requirements.
        </small>
      </section>

      <div className="pdf-render-container">
        <PDFReport form={form} results={results} />
      </div>
    </main>
  );
}
