import logo from "../assets/hderlgo.png";
import { dryers } from "../data/dryers";
import ROIResults from "./ROIResults";
import coverImage from "../assets/catalogue-cover.png"

function PDFHeader() {
    return (
        <header className="pdf-company-header">
            <img
                src={logo}
                alt="GEM Drytech Systems LLP"
                className="pdf-logo"
            />

            <div className="pdf-header-content">
                <h1>GEM DRYTECH SYSTEMS LLP</h1>

                <a
                    href="https://gemdrytech.com/"
                    target="_blank"
                    rel="noreferrer"
                >
                    www.gemdrytech.com
                </a>

                <p>Dried & Tested — Proven, not Assumed.</p>
            </div>
        </header>
    );
}

function PDFFooter() {
    return (
        <footer className="pdf-company-footer">
            <span>GEM Drytech Systems LLP</span>
            <span>Industrial Drying Solutions</span>
            <span>www.gemdrytech.com</span>
        </footer>
    );
}

export default function PDFReport({ form, results, calculatorType }) {
    return (
        <div id="pdf-report" className="pdf-report">
            {/* PAGE 1: CALCULATION RESULTS */}
            <section className="pdf-page calculation-pdf-page">
                <PDFHeader />

                <div className="pdf-page-body">
                    <div className="pdf-report-title">
                        <span>TECHNICAL & COMMERCIAL ANALYSIS</span>
                        <h2>Dryer Return on Investment Report</h2>

                        <p>
                            Prepared for:{" "}
                            <strong>{form.clientName || "Client"}</strong>
                        </p>
                    </div>

                    <ROIResults
                        form={form}
                        results={results}
                        calculatorType={calculatorType}
                        pdfMode
                    />
                </div>

                <PDFFooter />
            </section>

            {/* PAGE 2: DRYER TECHNOLOGY COVER */}
            <section className="pdf-page dryer-portfolio-page pdf-cover-page">
                <img className="dryer-portfolio-image" src={coverImage} alt="coverimage" />
            </section>

            {/* PAGE 3: DRYER TECHNOLOGY PORTFOLIO */}
            <section className="pdf-page dryer-portfolio-page">
                <PDFHeader />

                <div className="pdf-page-body">
                    <div className="dryer-portfolio-heading">
                        <span>GEM DRYTECH TECHNOLOGY PORTFOLIO</span>
                        <h2>Our Industrial Drying Systems</h2>

                        <p>
                            Custom-engineered drying technologies for food,
                            chemical, pharmaceutical, sludge, biomass and
                            agro-processing applications.
                        </p>
                    </div>

                    <div className="dryer-image-grid">
                        {dryers.map((dryer, index) => (
                            <article className="dryer-image-card" key={dryer.name}>
                                <div className="dryer-image-wrapper">
                                    <img
                                        src={dryer.image}
                                        alt={dryer.name}
                                        className="dryer-portfolio-image"
                                    />
                                </div>

                                <div className="dryer-card-bottom">
                                    <span className="dryer-number">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>

                                    <h3>{dryer.name}</h3>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>

                <PDFFooter />
            </section>
        </div>
    );
}