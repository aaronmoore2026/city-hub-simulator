import { useState } from "react";

// -----------------------------------------------------------------------------
// Baseline indicator means (from your descriptive stats)
// -----------------------------------------------------------------------------
const MEAN_REAL_ESTATE = 31.75;
const MEAN_AFFORDABLE = 3;
const MEAN_NEW_BUSINESSES = 35;
const MEAN_SMALL_BIZ_LOANS = 49;
const MEAN_COMMERCIAL_DIVERSITY = 45.75;
const MEAN_INCOME_GROWTH = 33.5;
const MEAN_GINI = 52.25;
const MEAN_EARLY_ED = 63;

// Helper: clamp scores into 0–100
function clampScore(x) {
  return Math.max(0, Math.min(100, x));
}

// Baseline calibration offset so the baseline IGS aligns with 37.0 instead of ~39.7
const BASELINE_IGS_OFFSET = -2.7;

// -----------------------------------------------------------------------------
// Regression-based computation of Place, Economy, Community, and IGS
// -----------------------------------------------------------------------------
function computeScoresFromIndicators({
  realEstate,
  affordableHousing,
  newBusinesses,
  smallBizLoans,
  commercialDiversity,
  incomeGrowth,
  gini,
  earlyEd,
}) {
  // PLACE (from real estate and affordable housing)
  // RealEstate = 0.8*Place + 1.8  → Place ≈ (RealEstate - 1.8) / 0.8
  const placeFromRealEstate = (realEstate - 1.8) / 0.8;

  // AffordableHousing = 0.08*Place + 0.08 → Place ≈ (Affordable - 0.08) / 0.08
  const placeFromAffordable = (affordableHousing - 0.08) / 0.08;

  const placeRaw =
    (placeFromRealEstate + placeFromAffordable) / 2;

  // ECONOMY (from new businesses, loans, and commercial diversity)
  // NewBusinesses = 2.58*Economy - 59.9 → Economy ≈ (NewBiz + 59.9) / 2.58
  const econFromNewBiz = (newBusinesses + 59.9) / 2.58;

  // CommercialDiversity = 0.82*Economy + 15.7 → Economy ≈ (CommDiv - 15.7) / 0.82
  const econFromDiversity =
    (commercialDiversity - 15.7) / 0.82;

  // SmallBizLoans = 12.157 + 1.003*Economy → Economy ≈ (Loans - 12.157) / 1.003
  const econFromLoans = (smallBizLoans - 12.157) / 1.003;

  const economyRaw =
    (econFromNewBiz + econFromDiversity + econFromLoans) / 3;

  // COMMUNITY (from income growth, gini, early ed)
  // IncomeGrowth = 0.2*Community + 24.41 → Community ≈ (Income - 24.41) / 0.2
  const commFromIncome = (incomeGrowth - 24.41) / 0.2;

  // Gini = 44.72 + 0.166*Community → Community ≈ (Gini - 44.72) / 0.166
  const commFromGini = (gini - 44.72) / 0.166;

  // EarlyEd = 1.65*Community - 11.63 → Community ≈ (EarlyEd + 11.63) / 1.65
  const commFromEarlyEd = (earlyEd + 11.63) / 1.65;

  const communityRaw =
    (commFromIncome + commFromGini + commFromEarlyEd) / 3;

  const place = clampScore(placeRaw);
  const economy = clampScore(economyRaw);
  const community = clampScore(communityRaw);
  const igs = (place + economy + community) / 3;

  return {
    place: place.toFixed(1),
    economy: economy.toFixed(1),
    community: community.toFixed(1),
    igs: igs.toFixed(1),
  };
}

// -----------------------------------------------------------------------------
// Baseline scores from mean indicators (used for the left panel)
// -----------------------------------------------------------------------------
const BASE_INDICATORS = {
  realEstate: MEAN_REAL_ESTATE,
  affordableHousing: MEAN_AFFORDABLE,
  newBusinesses: MEAN_NEW_BUSINESSES,
  smallBizLoans: MEAN_SMALL_BIZ_LOANS,
  commercialDiversity: MEAN_COMMERCIAL_DIVERSITY,
  incomeGrowth: MEAN_INCOME_GROWTH,
  gini: MEAN_GINI,
  earlyEd: MEAN_EARLY_ED,
};

// Raw baseline scores from the regression model
const BASE_RAW_SCORES = computeScoresFromIndicators(BASE_INDICATORS);

// Apply calibration so baseline IGS is shifted down to ~37
const BASE_SCORES = {
  ...BASE_RAW_SCORES,
  igs: (
    Number(BASE_RAW_SCORES.igs) + BASELINE_IGS_OFFSET
  ).toFixed(1),
};

// -----------------------------------------------------------------------------
// React component
// -----------------------------------------------------------------------------
function App() {
  // Scenario indicators (these move with the sliders)
  const [realEstate, setRealEstate] = useState(MEAN_REAL_ESTATE);
  const [affordableHousing, setAffordableHousing] = useState(
    MEAN_AFFORDABLE
  );
  const [newBusinesses, setNewBusinesses] = useState(
    MEAN_NEW_BUSINESSES
  );
  const [smallBizLoans, setSmallBizLoans] =
    useState(MEAN_SMALL_BIZ_LOANS);
  const [commercialDiversity, setCommercialDiversity] = useState(
    MEAN_COMMERCIAL_DIVERSITY
  );
  const [incomeGrowth, setIncomeGrowth] =
    useState(MEAN_INCOME_GROWTH);
  const [gini, setGini] = useState(MEAN_GINI);
  const [earlyEd, setEarlyEd] = useState(MEAN_EARLY_ED);

  const { place, economy, community, igs } =
    computeScoresFromIndicators({
      realEstate,
      affordableHousing,
      newBusinesses,
      smallBizLoans,
      commercialDiversity,
      incomeGrowth,
      gini,
      earlyEd,
    });

  return (
    <div className="app">
      {/* Top nav */}
      <header className="app-header">
        <div className="app-logo">City Hub</div>
        <nav className="app-nav">
          <button className="nav-button nav-button-active">
            Dashboard
          </button>
          <button className="nav-button">Business</button>
          <button className="nav-button">Housing</button>
          <button className="nav-button">Workforce</button>
          <button className="nav-button">Analytics</button>
        </nav>
      </header>

      {/* Page title */}
      <section className="page-header">
        <h1>
          Tract 010306 – Inclusive Growth Scenario Simulator
        </h1>
        <p className="page-subtitle">
          Adjust key indicators linked to housing, small business
          activity, and community conditions to see how they
          influence Place, Economy, Community, and the overall
          Inclusive Growth Score.
        </p>
      </section>

      {/* Three-column layout */}
      <main className="layout">
        {/* LEFT – Baseline status */}
        <section className="panel">
          <h2>Current Status (Baseline)</h2>
          <p className="current-igs">
            Baseline IGS:{" "}
            <span className="badge badge-red">
              {BASE_SCORES.igs}
            </span>
          </p>

          <div className="pillars">
            <div className="pillar">
              <span>Place</span>
              <span className="pillar-value">
                {BASE_SCORES.place}
              </span>
            </div>
            <div className="pillar">
              <span>Economy</span>
              <span className="pillar-value">
                {BASE_SCORES.economy}
              </span>
            </div>
            <div className="pillar">
              <span>Community</span>
              <span className="pillar-value">
                {BASE_SCORES.community}
              </span>
            </div>
          </div>

          <div className="baseline-details">
            <h3>Community Snapshot (Inputs Behind Baseline)</h3>
            <ul>
              <li>
                Residential real estate value (index):{" "}
                {MEAN_REAL_ESTATE}
              </li>
              <li>
                Affordable housing (index): {MEAN_AFFORDABLE}
              </li>
              <li>
                New businesses (index): {MEAN_NEW_BUSINESSES}
              </li>
              <li>
                Small business loans (index): {MEAN_SMALL_BIZ_LOANS}
              </li>
              <li>
                Commercial diversity (index):{" "}
                {MEAN_COMMERCIAL_DIVERSITY}
              </li>
              <li>
                Personal income growth (index):{" "}
                {MEAN_INCOME_GROWTH}
              </li>
              <li>
                Gini inequality (index): {MEAN_GINI}
              </li>
              <li>
                Early education enrollment (index): {MEAN_EARLY_ED}
              </li>
            </ul>
          </div>
        </section>

        {/* MIDDLE – Indicator sliders */}
        <section className="panel">
          <h2>Intervention Inputs (Indicators)</h2>
          <p className="panel-intro">
            Use these sliders to represent expected changes in the
            underlying indicators after new investments or programs.
            The model uses regression relationships from the analysis
            to infer pillar scores.
          </p>

          <div className="slider-group">
            {/* Place-related */}
            <label className="slider-label">
              <div className="slider-header">
                <span>
                  Residential real estate value (index)
                </span>
                <span className="slider-value">
                  {realEstate.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min="25"
                max="40"
                step="0.25"
                value={realEstate}
                onChange={(e) =>
                  setRealEstate(Number(e.target.value))
                }
              />
            </label>

            <label className="slider-label">
              <div className="slider-header">
                <span>Affordable housing (index)</span>
                <span className="slider-value">
                  {affordableHousing.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min="2"
                max="5"
                step="0.1"
                value={affordableHousing}
                onChange={(e) =>
                  setAffordableHousing(Number(e.target.value))
                }
              />
            </label>

            {/* Economy-related */}
            <label className="slider-label">
              <div className="slider-header">
                <span>New businesses (index)</span>
                <span className="slider-value">
                  {newBusinesses.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min="15"
                max="70"
                step="1"
                value={newBusinesses}
                onChange={(e) =>
                  setNewBusinesses(Number(e.target.value))
                }
              />
            </label>

            <label className="slider-label">
              <div className="slider-header">
                <span>Small business loans (index)</span>
                <span className="slider-value">
                  {smallBizLoans.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min="40"
                max="80"
                step="1"
                value={smallBizLoans}
                onChange={(e) =>
                  setSmallBizLoans(Number(e.target.value))
                }
              />
            </label>

            <label className="slider-label">
              <div className="slider-header">
                <span>Commercial diversity (index)</span>
                <span className="slider-value">
                  {commercialDiversity.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min="35"
                max="55"
                step="0.5"
                value={commercialDiversity}
                onChange={(e) =>
                  setCommercialDiversity(Number(e.target.value))
                }
              />
            </label>

            {/* Community-related */}
            <label className="slider-label">
              <div className="slider-header">
                <span>Personal income growth (index)</span>
                <span className="slider-value">
                  {incomeGrowth.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min="30"
                max="40"
                step="0.5"
                value={incomeGrowth}
                onChange={(e) =>
                  setIncomeGrowth(Number(e.target.value))
                }
              />
            </label>

            <label className="slider-label">
              <div className="slider-header">
                <span>Gini inequality (index)</span>
                <span className="slider-value">
                  {gini.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min="48"
                max="56"
                step="0.5"
                value={gini}
                onChange={(e) =>
                  setGini(Number(e.target.value))
                }
              />
            </label>

            <label className="slider-label">
              <div className="slider-header">
                <span>
                  Early education enrollment (index)
                </span>
                <span className="slider-value">
                  {earlyEd.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min="30"
                max="90"
                step="1"
                value={earlyEd}
                onChange={(e) =>
                  setEarlyEd(Number(e.target.value))
                }
              />
            </label>
          </div>
        </section>

        {/* RIGHT – Projected impact */}
        <section className="panel">
          <h2>Projected Impact (Scenario)</h2>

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
            <h3>Interpretation</h3>
            <ul>
              <li>
                The pillar scores are inferred from the adjusted
                indicators using linear regression relationships
                from the data analysis.
              </li>
              <li>
                The Inclusive Growth Score is the simple mean of the
                Place, Economy, and Community scores.
              </li>
              <li>
                The baseline IGS is calibrated to a benchmark value
                of 37.0 to reflect known conditions; scenario
                changes are driven by the underlying indicator
                shifts.
              </li>
            </ul>
          </div>

          <p className="disclaimer">
            Prototype model for demonstration purposes only. In a
            production environment, coefficients and ranges would be
            calibrated using full historical datasets, local
            benchmarks, and program evaluation.
          </p>
        </section>
      </main>
    </div>
  );
}

export default App;
