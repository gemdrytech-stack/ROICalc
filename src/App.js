import { useMemo, useState } from "react";
import { Calculator, FileText } from "lucide-react";
import logo from "./assets/hderlgo.png";
import ROIForm from "./components/ROIForm";
import ROIResults from "./components/ROIResults";
import ROISummaryCards from "./components/ROISummaryCards";
import { calculateROI, defaultROIInput } from "./utils/roiCalculations";
// import { FaBoxOpen } from "react-icons/fa";
// import { MdWaterDrop } from "react-icons/md";
import "./App.css"

export default function App() {
  const [form, setForm] = useState(defaultROIInput);
  const [calculatorType, ] = useState(null);

  const results = useMemo(() => calculateROI(form), [form]);

  function handleChange(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleReset() {
    setForm(defaultROIInput);
  }

  function handlePrint() {
    window.print();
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

  return (
    <main className="app-shell">
      <header className="hero no-print">
        <div className="hero-brand">
          <img src={logo} alt="GEM Drytech Systems LLP" className="brand-logo" />
          <div>
            <p className="eyebrow">GEM Drytech Systems LLP</p>
            <h1>{calculatorType} Dryer ROI Calculator</h1>
            <p className="hero-text">
              Calculate drying cost, disposal savings, fuel recovery, product value,
              and annual ROI using the same calculation structure as the Excel sheet.
            </p>
          </div>
        </div>

        <div className="hero-actions">
          <button type="button" className="primary-btn" onClick={handlePrint}>
            <FileText size={18} /> Print / Save PDF
          </button>
        </div>
      </header>

      <section className="brand-band no-print">
        <Calculator size={22} />
        <span>Dried & Tested — Proven, not Assumed.</span>
      </section>

      <ROISummaryCards results={results} />

      <div className="main-grid">
        <ROIForm
          form={form}
          onChange={handleChange}
          onReset={handleReset}
          calculatorType={calculatorType}
        />

        <ROIResults
          form={form}
          results={results}
          calculatorType={calculatorType}
        />
      </div>
    </main>
  );
}
