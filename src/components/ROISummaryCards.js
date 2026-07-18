import { formatCurrency, formatNumber } from "../utils/roiCalculations";

const getCards = (materialFeedUnit) => [
  {
    label: "Material Discharge",
    key: "materialDischarge",
    unit: materialFeedUnit,
    type: "number",
  },
  {
    label: "Water Evaporation",
    key: "waterEvaporation",
    unit: materialFeedUnit,
    type: "number",
  },
  {
    label: "Utility Cost / Year",
    key: "utilityCostPerYear",
    type: "currency",
  },
  {
    label: "Total Recovery / Year",
    key: "totalRecoveryPerYear",
    type: "currency",
  },
  {
    label: "Net Recovery / Year",
    key: "netRecoveryPerYear",
    type: "currency",
    highlight: true,
  },
];

export default function ROISummaryCards({ results, currency = "INR", materialFeedUnit = "kg/h" }) {
  const cards = getCards(materialFeedUnit);
  return (
    <section className="summary-grid">
      {cards.map((card) => {
        const value =
          card.type === "currency"
            ? formatCurrency(results[card.key], currency)
            : `${formatNumber(results[card.key])} ${card.unit}`;

        return (
          <article
            key={card.key}
            className={`summary-card ${card.highlight ? "highlight" : ""}`}
          >
            <p>{card.label}</p>
            <strong>{value}</strong>
          </article>
        );
      })}
    </section>
  );
}
