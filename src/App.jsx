import { useState } from "react";

const BASE_IGS = 37;
const BASE_PLACE = 39;
const BASE_ECON = 29;
const BASE_COMM = 44;

// Simple projection model (demo math you can explain to judges)
function projectScores(loans, housingUnits, trainees) {
  // Normalize sliders to 0–1
  const loansFactor = loans / 100;
  const housingFactor = housingUnits / 300;
  const traineeFactor = trainees / 800;

  // Boosts – simple and explainable
  const placeBoost = 4 * housingFactor; // up to +4
  const econBoost = 8 * loansFactor;    // up to +8
  const commBoost = 6 * traineeFactor;  // up to +6

  const place = BASE_PLACE + placeBoost;
  const economy = BASE_ECON + econBoost;
  const community = BASE_COMM + commBoost;

  const igs = (place + economy + community) / 3;

  // Rough economic uplift estimate (illustrative)
  const annualIncomeUplift = Math.round(
    loans * 150000 + housingUnits * 20000 + trainees * 5000
  );

  return {
    place: place.toFixed(1),
    economy: economy.toFixed(1),
    community: community.toFixed(1),
    igs: igs.toFixed(1),
    annualIncomeUplift,
  };
}

function App() {
  const [loans, setLoans] = useState(20);
  const [housing, setHousing] = useState(80);
  const [trainees, setTrainees] = useState(300);

  const { place, economy, community, igs, annualIncomeUplift } = projectScores(
    loans,
    housing,
    trainees
  );

  return (
    <div className="app">
      {/* Top nav */}
      <header className="app-header">
        <div className="app-logo">City Hub</div>
        <nav className="app-nav">
          <button className="nav-button nav-button-active">Dashboard</button>
          <button className="nav-button">Business</button>
          <button className="nav-button">Housing</button>
          <button className="nav-button">Workforce</button>
          <button className="nav-button">Analytics</button>
        </nav>
      </header>

      {/* Page title */}
      <section className="page-header">
        <h1>Tract 010306 – Inclusive Growth Scenario Simulator</h1>
        <p className="page-subtitle">
          Model how microloans, housing rehab, and workforce training can shift
          Hampton City&apos;s Inclusive Growth Score over the next 24–36 months.
        </p>
      </section>

      {/* Three-column layout */}
      <main className="layout">
        {/* LEFT – Current status */}
        <section className="panel">
          <h2>Current Status (2024)</h2>
          <p className="current-igs">
            Overall IGS: <span className="badge badge-red">{BASE_IGS}</span>
          </p>

          <div className="pillars">
            <div className="pillar">
              <span>Place</span>
              <span className="pillar-value">{BASE_PLACE}</span>
            </div>
            <div className="pillar">
              <span>Economy</span>
              <span className="pillar-value pillar-value-bad">
                {BASE_ECON}
              </span>
            </div>
            <div className="pillar">
              <span>Community</span>
              <span className="pillar-value">{BASE_COMM}</span>
            </div>
          </div>

          <div className="baseline-details">
            <h3>Community Snapshot</h3>
            <ul>
              <li>Population: 6,185 (Tract 010306)</li>
              <li>Median household income: $55,250</li>
              <li>Housing cost-burdened households: 51%</li>
              <li>Poverty rate: 20%</li>
              <li>Renter-occupied units: 59%</li>
            </ul>
          </div>
        </section>

        {/* MIDDLE – Inputs */}
        <section className="panel">
          <h2>Intervention Inputs</h2>
          <p className="panel-intro">
            Adjust the sliders to simulate different levels of investment in
            local businesses, housing stabilization, and workforce development.
          </p>

          <div className="slider-group">
            <label className="slider-label">
              <div className="slider-header">
                <span>Microloans issued to local businesses</span>
                <span className="slider-value">{loans}</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={loans}
                onChange={(e) => setLoans(Number(e.target.value))}
              />
              <div className="slider-caption">
                Includes capital, coaching, and anchor procurement access for up
                to 100 businesses.
              </div>
            </label>

            <label className="slider-label">
              <div className="slider-header">
                <span>Housing units rehabilitated</span>
                <span className="slider-value">{housing}</span>
              </div>
              <input
                type="range"
                min="0"
                max="300"
                value={housing}
                onChange={(e) => setHousing(Number(e.target.value))}
              />
              <div className="slider-caption">
                Rehab and stabilization of up to 300 units in high-burden
                areas.
              </div>
            </label>

            <label className="slider-label">
              <div className="slider-header">
                <span>Workforce trainees placed</span>
                <span className="slider-value">{trainees}</span>
              </div>
              <input
                type="range"
                min="0"
                max="800"
                value={trainees}
                onChange={(e) => setTrainees(Number(e.target.value))}
              />
              <div className="slider-caption">
                Residents completing sector-aligned training and entering
                apprenticeships or jobs.
              </div>
            </label>
          </div>
        </section>

        {/* RIGHT – Projected impact */}
        <section className="panel">
          <h2>Projected Impact (24–36 Months)</h2>

          <p className="projected-igs">
            Projected Inclusive Growth Score:{" "}
            <span className="badge badge-green">{igs}</span>
          </p>

          <div className="pillars projected-pillars">
            <div className="pillar">
              <span>Place</span>
              <span className="pillar-value">{place}</span>
            </div>
            <div className="pillar">
              <span>Economy</span>
              <span className="pillar-value">{economy}</span>
            </div>
            <div className="pillar">
              <span>Community</span>
              <span className="pillar-value">{community}</span>
            </div>
          </div>

          <div className="impact-details">
            <h3>Economic &amp; Social Outcomes (Illustrative)</h3>
            <ul>
              <li>
                Estimated annual income uplift:{" "}
                <strong>
                  $
                  {annualIncomeUplift.toLocaleString("en-US", {
                    maximumFractionDigits: 0,
                  })}
                </strong>
              </li>
              <li>More resilient small businesses and local jobs.</li>
              <li>Reduced housing cost burden through targeted rehab.</li>
              <li>
                Increased access to living-wage work via the STEP Talent
                Platform.
              </li>
            </ul>
          </div>

          <p className="disclaimer">
            Note: This simulator is a prototype for policy planning. Final
            models would be calibrated using historical IGS data, regression
            analysis, and program evaluation.
          </p>
        </section>
      </main>
    </div>
  );
}

export default App;
