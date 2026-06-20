/* js/calculator.js — Carbon footprint calculation engine */

const Calculator = (() => {

  const EF = CONFIG.EF;

  /**
   * Calculate annual carbon footprint from form inputs.
   * All outputs are in tonnes CO₂ per year.
   */
  function calculate(inputs) {
    const {
      carKmPerWeek   = 0,
      carFactor      = EF.CAR_PETROL,
      flightsShort   = 0,
      flightsLong    = 0,
      publicTransKmPerWeek = 0,
      elecBillMonthly = 0,
      cookingType    = 'lpg',
      lpgCylinders   = 0,
      dietType       = 'low_meat',
      shoppingMonthly = 0,
    } = inputs;

    /* Transport */
    const car       = (carKmPerWeek * parseFloat(carFactor) * 52) / 1000;
    const flights   = (flightsShort * EF.FLIGHT_SHORT + flightsLong * EF.FLIGHT_LONG) / 1000;
    const pubTrans  = (publicTransKmPerWeek * EF.PUBLIC_TRANSPORT * 52) / 1000;

    /* Home energy */
    const kwhPerMonth = elecBillMonthly / EF.ELECTRICITY_RS_PER_KWH;
    const electricity = (kwhPerMonth * 12 * EF.ELECTRICITY_KG_PER_KWH) / 1000;
    const cooking     = _cookingEmissions(cookingType, lpgCylinders);

    /* Diet */
    const diet = _dietEmissions(dietType);

    /* Shopping & consumption */
    const shopping = (shoppingMonthly * 12 * EF.SHOPPING_KG_PER_RS);

    const breakdown = { car, flights, pubTrans, electricity, cooking, diet, shopping };
    const total = Object.values(breakdown).reduce((s, v) => s + v, 0);

    return {
      total: parseFloat(total.toFixed(3)),
      breakdown,
      inputs,
      comparedTo: _comparisons(total),
      percentiles: _percentiles(total),
    };
  }

  function _cookingEmissions(type, cylinders) {
    if (type === 'lpg')  return (cylinders * EF.LPG_KG_PER_CYLINDER * EF.LPG_EF) / 1000;
    if (type === 'png')  return (cylinders * EF.LPG_KG_PER_CYLINDER * EF.PNG_EF) / 1000;
    return 0; // induction / electric
  }

  function _dietEmissions(type) {
    const map = {
      vegan:       EF.DIET_VEGAN,
      vegetarian:  EF.DIET_VEGETARIAN,
      pescatarian: EF.DIET_PESCATARIAN,
      low_meat:    EF.DIET_LOW_MEAT,
      high_meat:   EF.DIET_HIGH_MEAT,
    };
    return map[type] ?? EF.DIET_LOW_MEAT;
  }

  function _comparisons(total) {
    const B = CONFIG.BENCHMARKS;
    return {
      vsIndiaAvg:  ((total / B.INDIA_AVG - 1) * 100).toFixed(1),
      vsGlobalAvg: ((total / B.GLOBAL_AVG - 1) * 100).toFixed(1),
      vsParis:     ((total / B.PARIS_2050 - 1) * 100).toFixed(1),
      toSaveForParis: Math.max(0, total - B.PARIS_2050).toFixed(2),
    };
  }

  function _percentiles(total) {
    // Approximate India distribution (log-normal, mean 1.9t, sd~0.8t)
    const z = (Math.log(Math.max(total, 0.01)) - Math.log(1.9)) / 0.8;
    const pct = Math.round(100 * (0.5 * (1 + erf(z / Math.sqrt(2)))));
    return { india: Utils.clamp(pct, 1, 99) };
  }

  // Simple erf approximation (Abramowitz & Stegun)
  function erf(x) {
    const t = 1 / (1 + 0.3275911 * Math.abs(x));
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return x < 0 ? -y : y;
  }

  /**
   * Render the calculator form into a container element.
   */
  function renderForm(container) {
    container.innerHTML = `
    <div class="page-header">
      <h2>Carbon Footprint Calculator</h2>
      <p>Enter your lifestyle details to estimate your annual CO₂ emissions.</p>
    </div>

    <div class="grid-2" style="gap:24px; align-items:start;">

      <!-- LEFT: inputs -->
      <div style="display:flex; flex-direction:column; gap:20px;">

        <div class="card">
          <div class="card-title">🚗 Transport</div>
          <div class="field">
            <label>Weekly car travel (km)</label>
            <input type="number" id="c-car-km" value="100" min="0" />
            <div class="field-hint">Leave 0 if you don't drive</div>
          </div>
          <div class="field">
            <label>Car fuel type</label>
            <select id="c-car-type">
              <option value="${EF.CAR_PETROL}">Petrol</option>
              <option value="${EF.CAR_DIESEL}">Diesel</option>
              <option value="${EF.CAR_HYBRID}">Petrol Hybrid</option>
              <option value="${EF.CAR_ELECTRIC}">Electric</option>
              <option value="${EF.CAR_NONE}">No car</option>
            </select>
          </div>
          <div class="field-row">
            <div class="field">
              <label>Short-haul flights / yr</label>
              <input type="number" id="c-flights-short" value="2" min="0"/>
              <div class="field-hint">≈ 0.25 t / flight</div>
            </div>
            <div class="field">
              <label>Long-haul flights / yr</label>
              <input type="number" id="c-flights-long" value="0" min="0"/>
              <div class="field-hint">≈ 1.5 t / flight</div>
            </div>
          </div>
          <div class="field">
            <label>Public transport (km / week)</label>
            <input type="number" id="c-pub-trans" value="20" min="0"/>
          </div>
        </div>

        <div class="card">
          <div class="card-title">⚡ Home Energy</div>
          <div class="field">
            <label>Monthly electricity bill (₹)</label>
            <input type="number" id="c-elec-bill" value="1500" min="0"/>
            <div class="field-hint">Grid intensity: 0.82 kg CO₂ / kWh (CEA India)</div>
          </div>
          <div class="field">
            <label>Cooking fuel</label>
            <select id="c-cooking">
              <option value="lpg">LPG cylinders</option>
              <option value="png">PNG (piped gas)</option>
              <option value="electric">Induction / Electric</option>
            </select>
          </div>
          <div class="field" id="c-lpg-row">
            <label>LPG cylinders per year</label>
            <input type="number" id="c-lpg" value="6" min="0"/>
          </div>
        </div>

      </div>

      <!-- RIGHT: gauge + diet + result -->
      <div style="display:flex; flex-direction:column; gap:20px;">

        <!-- Earth Gauge -->
        <div class="card-dark" style="display:flex; flex-direction:column; align-items:center; text-align:center; padding:28px 20px;">
          <div class="eyebrow" style="margin-bottom:12px;">Your Footprint</div>
          <div class="gauge-wrap" style="margin-bottom:16px;">
            <svg width="180" height="180" viewBox="0 0 180 180" aria-hidden="true">
              <circle class="gauge-bg" cx="90" cy="90" r="72"/>
              <circle class="gauge-arc" id="gauge-arc" cx="90" cy="90" r="72"
                stroke="#7fb069"
                stroke-dasharray="${CONFIG.GAUGE_CIRCUMFERENCE}"
                stroke-dashoffset="${CONFIG.GAUGE_CIRCUMFERENCE}"/>
            </svg>
            <div class="gauge-label">
              <div class="gauge-value" id="gauge-value">–</div>
              <div class="gauge-unit">t CO₂ / yr</div>
            </div>
          </div>
          <div id="gauge-status" style="font-size:0.83rem; color:rgba(245,240,232,0.65); max-width:200px; line-height:1.5; margin-bottom:16px;">
            Fill in your details and press Calculate.
          </div>
          <div style="width:100%; background:rgba(255,255,255,0.05); border-radius:10px; padding:12px 16px;">
            <div class="compare-row"><span>India avg</span><span class="compare-val">1.9 t</span></div>
            <div class="compare-row"><span>Global avg</span><span class="compare-val">4.8 t</span></div>
            <div class="compare-row"><span>Paris 2050</span><span class="compare-val">&lt; 2.0 t</span></div>
          </div>
          <div id="gauge-badge" style="margin-top:14px;"></div>
        </div>

        <!-- Diet & lifestyle -->
        <div class="card">
          <div class="card-title">🥗 Diet & Lifestyle</div>
          <div class="field">
            <label>Diet type</label>
            <select id="c-diet">
              <option value="high_meat">Heavy meat-eater (daily)</option>
              <option value="low_meat" selected>Moderate meat (few times/week)</option>
              <option value="pescatarian">Pescatarian</option>
              <option value="vegetarian">Vegetarian</option>
              <option value="vegan">Vegan</option>
            </select>
          </div>
          <div class="field">
            <label>Monthly shopping spend (₹)</label>
            <input type="number" id="c-shopping" value="3000" min="0"/>
            <div class="field-hint">Clothing, electronics, household goods</div>
          </div>
          <button class="btn btn-primary btn-full" onclick="Calculator.runAndRender()">
            Calculate my footprint →
          </button>
        </div>

      </div>
    </div>

    <!-- Breakdown section (hidden until calculated) -->
    <div class="card" id="breakdown-card" style="display:none; margin-top:24px;">
      <div class="card-title">Emissions Breakdown</div>
      <div id="breakdown-bars"></div>
      <hr class="divider"/>
      <div id="reduction-hint" style="font-size:0.85rem; color:var(--muted); line-height:1.6;"></div>
    </div>
    `;

    // Show/hide LPG row based on cooking selection
    document.getElementById('c-cooking').addEventListener('change', e => {
      document.getElementById('c-lpg-row').style.display =
        e.target.value === 'electric' ? 'none' : 'block';
    });
  }

  /** Read inputs, calculate, update gauge + breakdown */
  function runAndRender() {
    const inputs = {
      carKmPerWeek:         parseFloat(document.getElementById('c-car-km')?.value) || 0,
      carFactor:            parseFloat(document.getElementById('c-car-type')?.value) || EF.CAR_PETROL,
      flightsShort:         parseFloat(document.getElementById('c-flights-short')?.value) || 0,
      flightsLong:          parseFloat(document.getElementById('c-flights-long')?.value) || 0,
      publicTransKmPerWeek: parseFloat(document.getElementById('c-pub-trans')?.value) || 0,
      elecBillMonthly:      parseFloat(document.getElementById('c-elec-bill')?.value) || 0,
      cookingType:          document.getElementById('c-cooking')?.value || 'lpg',
      lpgCylinders:         parseFloat(document.getElementById('c-lpg')?.value) || 0,
      dietType:             document.getElementById('c-diet')?.value || 'low_meat',
      shoppingMonthly:      parseFloat(document.getElementById('c-shopping')?.value) || 0,
    };

    const result = calculate(inputs);
    Store.saveCalcResult(result);
    _updateGauge(result);
    _updateBreakdown(result);
    Utils.toast('Footprint calculated!', 'success');
    return result;
  }

  function _updateGauge(result) {
    const { total } = result;
    const ratio  = Utils.clamp(total / CONFIG.GAUGE_MAX, 0, 1);
    const offset = CONFIG.GAUGE_CIRCUMFERENCE * (1 - ratio);
    const color  = Utils.footprintColor(total);
    const status = Utils.footprintStatus(total);

    const arc = document.getElementById('gauge-arc');
    const val = document.getElementById('gauge-value');
    const sts = document.getElementById('gauge-status');
    const bdg = document.getElementById('gauge-badge');

    if (arc) { arc.style.strokeDashoffset = offset; arc.style.stroke = color; }
    if (val) Utils.animateCounter(val, total, 900);
    if (sts) sts.textContent = `${status.emoji} ${status.label}`;
    if (bdg) bdg.innerHTML = `<span class="badge ${status.cls}">${status.label}</span>`;
  }

  function _updateBreakdown(result) {
    const { breakdown, comparedTo, percentiles } = result;
    const card = document.getElementById('breakdown-card');
    const bars = document.getElementById('breakdown-bars');
    const hint = document.getElementById('reduction-hint');
    if (!card || !bars) return;

    card.style.display = 'block';

    const items = [
      { label: 'Car travel',        val: breakdown.car,         color: '#e8a838' },
      { label: 'Flights',           val: breakdown.flights,     color: '#d64e4e' },
      { label: 'Public transport',  val: breakdown.pubTrans,    color: '#7fb069' },
      { label: 'Electricity',       val: breakdown.electricity, color: '#8b5e3c' },
      { label: 'Cooking fuel',      val: breakdown.cooking,     color: '#b07a3c' },
      { label: 'Diet',              val: breakdown.diet,        color: '#5a9e4a' },
      { label: 'Shopping',          val: breakdown.shopping,    color: '#3a7a6a' },
    ].sort((a, b) => b.val - a.val);

    const maxVal = Math.max(...items.map(i => i.val), 0.01);

    bars.innerHTML = items.map(i => `
      <div class="bar-item">
        <div class="bar-header">
          <span class="bar-label">${i.label}</span>
          <span class="bar-val">${Utils.fmtTons(i.val)}</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${((i.val / maxVal) * 100).toFixed(1)}%; background:${i.color};"></div>
        </div>
      </div>`).join('');

    // Largest source recommendation
    const top = items[0];
    if (hint) {
      hint.innerHTML = `
        <strong>Your biggest source:</strong> ${top.label} (${Utils.fmtTons(top.val)}).
        You are in the top <strong>${percentiles.india}%</strong> of Indian emitters.
        To reach the Paris 2050 target you need to cut <strong>${comparedTo.toSaveForParis} t</strong> more.
        Head to <a href="#" onclick="Router.go('tips')" style="color:var(--sage);">Tips</a> for personalised actions.
      `;
    }
  }

  return { calculate, renderForm, runAndRender };

})();
