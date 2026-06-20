/* js/router.js — Hash-based client-side router */

const Router = (() => {

  const ROUTES = {
    home:    { title: 'Home',        render: renderHome },
    calc:    { title: 'Calculator',  render: (c) => Calculator.renderForm(c) },
    tips:    { title: 'Tips',        render: (c) => Tips.render(c) },
    tracker: { title: 'Log',         render: (c) => Tracker.render(c) },
    compare: { title: 'Compare',     render: (c) => Compare.render(c) },
    chat:    { title: 'AI Advisor',  render: (c) => Chat.render(c) },
  };

  let currentSection = 'home';

  function go(section) {
    if (!ROUTES[section]) section = 'home';
    currentSection = section;

    // Update hash without triggering hashchange loop
    history.replaceState(null, '', `#${section}`);

    // Highlight nav
    document.querySelectorAll('.nav__link').forEach(a => {
      a.classList.toggle('active', a.dataset.section === section);
    });

    // Render into app root
    const root = document.getElementById('app-root');
    root.innerHTML = '';

    if (section === 'home') {
      renderHome(root);
      return;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'page active';
    root.appendChild(wrapper);

    ROUTES[section].render(wrapper);
    document.title = `${ROUTES[section].title} · CarbonLens`;
  }

  function renderHome(root) {
    document.title = 'CarbonLens – Know Your Carbon Footprint';
    const lastCalc = Store.getLastCalc();
    const stats    = Store.getActivityStats();

    root.innerHTML = `
      <!-- HERO -->
      <section class="hero">
        <div class="eyebrow">Virtual: PromptWars Hackathon · Challenge 3</div>
        <h1 style="font-family:var(--font-display); font-size:clamp(2rem,5vw,3.5rem); font-weight:700; color:var(--offwhite); line-height:1.08; letter-spacing:-0.03em; margin-bottom:20px; max-width:680px; margin-left:auto; margin-right:auto;">
          See the <em style="font-style:normal; color:var(--sage);">real cost</em><br/>of how you live.<br/>Then change it.
        </h1>
        <p style="color:rgba(245,240,232,0.62); font-size:1.05rem; max-width:460px; margin:0 auto 36px; line-height:1.7;">
          Calculate your annual carbon output, discover personalised ways to cut it, and track your daily impact over time.
        </p>
        <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
          <button class="btn btn-primary" onclick="Router.go('calc')">Calculate my footprint →</button>
          <button class="btn btn-secondary" onclick="Router.go('chat')">Ask the AI advisor</button>
        </div>
      </section>

      <!-- STATS BAR (if user has data) -->
      ${lastCalc ? `
      <div style="background:var(--forest-mid); padding:20px 32px;">
        <div style="max-width:1100px; margin:0 auto; display:flex; gap:32px; align-items:center; flex-wrap:wrap;">
          <div style="color:rgba(245,240,232,0.5); font-size:var(--text-xs); text-transform:uppercase; letter-spacing:0.08em;">Your last calculation</div>
          <div style="font-family:var(--font-display); font-size:var(--text-xl); font-weight:700; color:${Utils.footprintColor(lastCalc.total)};">${lastCalc.total} t CO₂/year</div>
          <div style="font-size:var(--text-sm); color:rgba(245,240,232,0.6);">${Utils.footprintStatus(lastCalc.total).emoji} ${Utils.footprintStatus(lastCalc.total).label}</div>
          <button class="btn btn-outline btn-sm" onclick="Router.go('calc')" style="margin-left:auto; color:var(--offwhite); border-color:rgba(255,255,255,0.2);">Recalculate</button>
        </div>
      </div>` : ''}

      <!-- FEATURE CARDS -->
      <div style="max-width:1100px; margin:0 auto; padding:48px 24px;">

        <div style="text-align:center; margin-bottom:40px;">
          <div class="eyebrow">Everything you need</div>
          <h2 style="font-family:var(--font-display); font-size:var(--text-2xl); font-weight:700; letter-spacing:-0.02em;">Track. Understand. Reduce.</h2>
        </div>

        <div class="grid-2 stagger" style="gap:20px; margin-bottom:48px;">
          <div class="card card--hover" onclick="Router.go('calc')" style="cursor:pointer;">
            <div style="font-size:2.2rem; margin-bottom:14px;">🌍</div>
            <div style="font-family:var(--font-display); font-size:var(--text-lg); font-weight:700; margin-bottom:8px;">Carbon Calculator</div>
            <div style="font-size:var(--text-sm); color:var(--muted); line-height:1.6;">Enter your transport, energy, diet and shopping habits. Get an animated footprint gauge with instant breakdown by category.</div>
            <div style="margin-top:16px; color:var(--sage); font-size:var(--text-sm); font-weight:600;">Calculate now →</div>
          </div>

          <div class="card card--hover" onclick="Router.go('tips')" style="cursor:pointer;">
            <div style="font-size:2.2rem; margin-bottom:14px;">💡</div>
            <div style="font-family:var(--font-display); font-size:var(--text-lg); font-weight:700; margin-bottom:8px;">Tips & Actions</div>
            <div style="font-size:var(--text-sm); color:var(--muted); line-height:1.6;">20 actionable ways to reduce your footprint, filtered by category and impact level — all grounded in the Indian context.</div>
            <div style="margin-top:16px; color:var(--sage); font-size:var(--text-sm); font-weight:600;">Browse tips →</div>
          </div>

          <div class="card card--hover" onclick="Router.go('tracker')" style="cursor:pointer;">
            <div style="font-size:2.2rem; margin-bottom:14px;">📋</div>
            <div style="font-family:var(--font-display); font-size:var(--text-lg); font-weight:700; margin-bottom:8px;">Activity Logger</div>
            <div style="font-size:var(--text-sm); color:var(--muted); line-height:1.6;">Log individual activities day by day. See your monthly CO₂ total, your biggest source, and progress versus India's average.</div>
            <div style="margin-top:16px; color:var(--sage); font-size:var(--text-sm); font-weight:600;">${stats ? `${stats.count} activities logged →` : 'Start logging →'}</div>
          </div>

          <div class="card card--hover" onclick="Router.go('compare')" style="cursor:pointer;">
            <div style="font-size:2.2rem; margin-bottom:14px;">📊</div>
            <div style="font-family:var(--font-display); font-size:var(--text-lg); font-weight:700; margin-bottom:8px;">Global Compare</div>
            <div style="font-size:var(--text-sm); color:var(--muted); line-height:1.6;">See how your footprint compares to India, the EU, USA, China and the Paris 2050 target in a visual bar chart.</div>
            <div style="margin-top:16px; color:var(--sage); font-size:var(--text-sm); font-weight:600;">Compare countries →</div>
          </div>
        </div>

        <!-- AI advisor promo -->
        <div class="card-dark" style="display:flex; align-items:center; gap:32px; flex-wrap:wrap;">
          <div style="font-size:3rem;">🤖</div>
          <div style="flex:1;">
            <div style="font-family:var(--font-display); font-size:var(--text-xl); font-weight:700; margin-bottom:8px;">AI Eco Advisor</div>
            <div style="font-size:var(--text-sm); color:rgba(245,240,232,0.65); line-height:1.7;">
              Powered by Claude AI — asks about your lifestyle, knows your calculated footprint, and gives personalised advice for reducing emissions in India.
            </div>
          </div>
          <button class="btn btn-primary" onclick="Router.go('chat')">Chat now →</button>
        </div>

        <!-- Data sources note -->
        <div style="margin-top:40px; padding:20px; background:var(--surface); border:1.5px solid var(--border); border-radius:var(--radius-md); font-size:var(--text-xs); color:var(--muted); line-height:1.8;">
          <strong style="color:var(--text);">Data sources:</strong>
          CEA India (electricity grid intensity) · IEA World Energy Outlook 2023 · IPCC AR6 (emission factors) ·
          FAO (food lifecycle) · World Bank (per-capita emissions) · Bureau of Energy Efficiency, India · GHG Protocol (LPG/PNG factors)
        </div>
      </div>
    `;
  }

  function init() {
    // Read hash on load
    const hash = window.location.hash.replace('#', '') || 'home';
    go(ROUTES[hash] ? hash : 'home');

    window.addEventListener('hashchange', () => {
      const h = window.location.hash.replace('#', '') || 'home';
      go(ROUTES[h] ? h : 'home');
    });
  }

  function current() { return currentSection; }

  return { go, init, current };

})();
