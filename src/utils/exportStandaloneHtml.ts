import {
  BUSINESS_INFO,
  COVERAGE_COUNTIES,
  DOCUMENTS_SERVED,
  EVERY_SERVICE_INCLUDES,
  FAQ_ITEMS,
  KEY_METRICS,
  NAV_LINKS,
  SERVICE_TIERS,
  WHY_FIRMS_SWITCH,
} from '../data/processServingData';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildStandaloneSingleFileHtml(): string {
  const coverageJson = JSON.stringify(
    COVERAGE_COUNTIES.map((c) => ({
      id: c.id,
      county: c.county,
      state: c.state,
      stateAbbr: c.stateAbbr,
      coverageType: c.coverageType,
      scopeNote: c.scopeNote,
      towns: c.towns,
      additionalZips: c.additionalZips ?? {},
    }))
  ).replace(/</g, '\\u003c');

  const countiesMarkup = COVERAGE_COUNTIES.map(
    (county) => `
      <article class="card county-card" data-state="${escapeHtml(county.state)}">
        <div class="county-head">
          <div class="meta-line">
            <span>${escapeHtml(county.state)}</span>
            <span>${
              county.coverageType === 'full'
                ? 'Full County Coverage'
                : `${county.towns.length} Listed Municipalities`
            }</span>
          </div>
          <h3>${escapeHtml(county.county)}, ${escapeHtml(county.state)}</h3>
          <p class="muted">${escapeHtml(county.scopeNote)}</p>
        </div>
        <div class="town-list">
          ${county.towns
            .map(
              (t) => `
            <button type="button" class="town-row" data-zip="${escapeHtml(
              t.zips[0]
            )}" data-city="${escapeHtml(
                t.town.replace(/\s*\(Home Base\)/i, '').split('/')[0].trim()
              )}" data-state="${escapeHtml(county.stateAbbr)}">
              <span>${escapeHtml(t.town)}</span>
              <span class="mono zip-text">${escapeHtml(t.zips.join(', '))}</span>
            </button>`
            )
            .join('')}
        </div>
      </article>`
  ).join('');

  const tiersMarkup = SERVICE_TIERS.map(
    (tier) => `
      <article class="tier-card ${tier.id === 'standard' ? 'tier-featured' : ''}">
        <div>
          <div class="tier-meta">
            <span class="cyan-text">${escapeHtml(tier.turnaround)}</span>
            ${tier.highlight ? `<span class="gold-text">${escapeHtml(tier.highlight)}</span>` : ''}
          </div>
          <h3>${escapeHtml(tier.name)}</h3>
          <div class="tier-price">
            <strong>$${tier.price}</strong>
            <span>Flat · ${escapeHtml(tier.attempts)}</span>
          </div>
          <p class="tier-desc">${escapeHtml(tier.description)}</p>
          <ul class="check-list">
            ${tier.deliverables.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
          </ul>
        </div>
        <button type="button" class="btn ${
          tier.id === 'standard' ? 'btn-primary' : 'btn-outline'
        } select-tier-btn" data-tier="${escapeHtml(tier.id)}">
          Select ${escapeHtml(tier.name)}
        </button>
      </article>`
  ).join('');

  const faqMarkup = FAQ_ITEMS.map(
    (item, idx) => `
      <div class="faq-item">
        <h3>
          <button type="button" class="faq-trigger" aria-expanded="${
            idx === 0 ? 'true' : 'false'
          }" aria-controls="faq-ans-${idx}">
            <span>${escapeHtml(item.question)}</span>
            <span class="faq-icon" aria-hidden="true">${idx === 0 ? '−' : '+'}</span>
          </button>
        </h3>
        <div id="faq-ans-${idx}" class="faq-panel" ${idx === 0 ? '' : 'hidden'}>
          <p>${escapeHtml(item.answer)}</p>
        </div>
      </div>`
  ).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(BUSINESS_INFO.domain)} — Operated by ${escapeHtml(BUSINESS_INFO.owner)} | Legal Process Serving</title>
  <meta name="description" content="${escapeHtml(BUSINESS_INFO.assumedNameDisclosure)} Professional legal process serving based in Hollis Center, Maine. Flat-rate pricing, zero mileage fees, GPS-stamped photo proof (body-cam available by request), and same-day affidavits." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #040B16;
      --bg-alt: #061224;
      --glass-border: rgba(125, 211, 252, 0.18);
      --text: #F8FAFC;
      --muted: #CBD5E1;
      --dim: #94A3B8;
      --cyan: #38BDF8;
      --gold: #DFC38C;
      --error: #FDA4AF;
      --ok: #6EE7B7;
    }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; scroll-padding-top: 76px; font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: var(--text); background: var(--bg); color-scheme: dark; }
    body { margin: 0; line-height: 1.6; background: var(--bg); }
    h1, h2, h3 { font-family: "Playfair Display", Georgia, serif; margin: 0; line-height: 1.15; color: #FFFFFF; text-wrap: balance; }
    p { margin: 0; }
    a { color: inherit; }
    .mono { font-family: "IBM Plex Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums; }
    .cyan-text { color: var(--cyan); }
    .gold-text { color: var(--gold); }
    .zip-text { color: #7DD3FC; }
    .container { max-width: 1180px; margin: 0 auto; padding: 0 24px; position: relative; z-index: 2; }
    header { position: sticky; top: 0; z-index: 40; height: 64px; background: rgba(4, 11, 22, 0.82); backdrop-filter: blur(18px); border-bottom: 1px solid var(--glass-border); }
    .nav-inner { height: 100%; display: flex; align-items: center; justify-content: space-between; gap: 32px; }
    .brand { font-family: "Playfair Display", Georgia, serif; font-size: 1.25rem; font-weight: 700; color: #fff; text-decoration: none; white-space: nowrap; }
    .nav-links { display: flex; gap: 26px; font-size: 0.875rem; font-weight: 500; color: var(--muted); }
    .nav-links a { text-decoration: none; white-space: nowrap; padding: 4px 0; border-bottom: 2px solid transparent; }
    .nav-links a:hover { color: #7DD3FC; border-bottom-color: var(--cyan); }
    .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 11px 20px; border-radius: 6px; font-size: 0.875rem; font-weight: 600; text-decoration: none; cursor: pointer; transition: filter 150ms ease, transform 150ms ease, border-color 150ms ease; white-space: nowrap; font-family: inherit; }
    .btn-primary { color: #fff; background: linear-gradient(180deg, #2B82F6 0%, #1252B8 52%, #0B3A8A 100%); border: 1px solid rgba(147, 197, 253, 0.45); box-shadow: inset 0 1px 0 rgba(255,255,255,0.4), 0 10px 26px -8px rgba(37, 99, 235, 0.65); }
    .btn-primary:hover { filter: brightness(1.12); transform: translateY(-1px); }
    .btn-outline { color: #E0F2FE; background: linear-gradient(180deg, rgba(255,255,255,0.1), rgba(255,255,255,0.03)); border: 1px solid rgba(148, 163, 184, 0.3); box-shadow: inset 0 1px 0 rgba(255,255,255,0.18); }
    .btn-outline:hover { border-color: rgba(56, 189, 248, 0.6); }
    section { padding: 72px 0; border-bottom: 1px solid var(--glass-border); position: relative; overflow: hidden; }
    .hero { background: radial-gradient(ellipse 65% 55% at 18% 12%, rgba(14,165,233,0.24) 0%, transparent 65%), radial-gradient(ellipse 55% 50% at 82% 24%, rgba(37,99,235,0.26) 0%, transparent 65%), radial-gradient(ellipse 40% 35% at 62% 78%, rgba(245,158,11,0.12) 0%, transparent 68%), linear-gradient(180deg, #040D1C 0%, #071A33 48%, #040B16 100%); }
    .bg-alt { background: var(--bg-alt); }
    .kicker { font-size: 0.875rem; font-weight: 600; color: var(--gold); margin-bottom: 12px; }
    .muted { color: var(--muted); font-size: 0.925rem; }
    .hero-grid { display: grid; grid-template-columns: 1.35fr 1fr; gap: 44px; align-items: stretch; }
    .hero h1 { font-size: clamp(2.1rem, 4vw, 3.35rem); margin-bottom: 20px; }
    .hero-lead { font-size: 1.05rem; color: var(--muted); max-width: 58ch; margin-bottom: 28px; }
    .hero-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 20px; }
    .phone-link { font-weight: 700; color: #BAE6FD; text-decoration: none; font-variant-numeric: tabular-nums; }
    .card, .credential-card, .tier-card, .lookup-bar, .metrics-strip {
      background: linear-gradient(155deg, rgba(255,255,255,0.09) 0%, rgba(125,211,252,0.03) 36%, rgba(6,18,36,0.78) 100%), rgba(8,22,43,0.72);
      backdrop-filter: blur(18px) saturate(145%);
      border: 1px solid var(--glass-border);
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.2), 0 20px 45px -24px rgba(2,8,23,0.85);
      border-radius: 12px;
    }
    .credential-card { padding: 32px; display: flex; flex-direction: column; justify-content: space-between; }
    .credential-card h2 { color: var(--gold); font-size: 1.6rem; letter-spacing: 0.04em; text-align: center; }
    .credential-sub { color: var(--muted); text-align: center; font-size: 0.9rem; margin-top: 8px; }
    .credential-box { border: 1px solid rgba(223,195,140,0.35); border-radius: 8px; padding: 24px; margin: 20px 0; text-align: center; background: rgba(3,10,21,0.55); }
    .metrics-strip { margin-top: 48px; padding: 26px 30px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 28px; }
    .metric-val { font-family: "Playfair Display", Georgia, serif; font-size: 1.75rem; font-weight: 700; color: #fff; font-variant-numeric: tabular-nums; }
    .metric-lbl { font-weight: 600; font-size: 0.9rem; color: #7DD3FC; margin-top: 4px; }
    .two-col { display: grid; grid-template-columns: 1fr 1.3fr; gap: 36px; align-items: start; }
    .card { padding: 28px; }
    .check-list { list-style: none; padding: 0; margin: 16px 0 0; display: grid; gap: 10px; font-size: 0.9rem; color: #E2E8F0; }
    .check-list li::before { content: "✓ "; font-weight: 700; color: var(--cyan); }
    .why-row { display: grid; grid-template-columns: 56px 1fr; gap: 12px; padding: 20px 0; border-top: 1px solid var(--glass-border); }
    .why-row:first-of-type { border-top: 0; }
    .tier-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-top: 36px; }
    .tier-card { display: flex; flex-direction: column; justify-content: space-between; padding: 28px; }
    .tier-featured { background: linear-gradient(155deg, rgba(56,189,248,0.22) 0%, rgba(30,64,175,0.24) 42%, rgba(7,22,48,0.92) 100%); border-color: rgba(56,189,248,0.42); }
    .tier-meta { display: flex; justify-content: space-between; font-size: 0.78rem; font-weight: 600; margin-bottom: 12px; }
    .tier-price { margin: 14px 0; padding-bottom: 16px; border-bottom: 1px solid var(--glass-border); display: flex; align-items: baseline; gap: 8px; }
    .tier-price strong { font-family: "Playfair Display", Georgia, serif; font-size: 2.25rem; font-variant-numeric: tabular-nums; }
    .tier-desc { font-size: 0.9rem; color: var(--muted); }
    .tier-card .btn { margin-top: 24px; width: 100%; }
    .lookup-bar { padding: 24px; margin: 28px 0; }
    .lookup-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; }
    .lookup-input { width: 320px; max-width: 100%; padding: 11px 14px; border: 1px solid var(--glass-border); border-radius: 6px; font-size: 0.925rem; font-family: inherit; background: rgba(4,12,26,0.82); color: #fff; }
    .tabs { display: inline-flex; gap: 4px; padding: 4px; background: rgba(8,22,43,0.9); border: 1px solid var(--glass-border); border-radius: 8px; margin-bottom: 20px; flex-wrap: wrap; }
    .tab-btn { border: 1px solid transparent; background: transparent; padding: 8px 14px; border-radius: 6px; font-size: 0.85rem; font-weight: 600; color: var(--muted); cursor: pointer; font-family: inherit; }
    .tab-btn.active { background: rgba(56,189,248,0.22); color: #fff; border-color: rgba(56,189,248,0.4); }
    .county-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 22px; }
    .county-head { padding-bottom: 14px; border-bottom: 1px solid var(--glass-border); margin-bottom: 12px; }
    .meta-line { display: flex; justify-content: space-between; font-size: 0.78rem; font-weight: 600; color: var(--gold); margin-bottom: 6px; }
    .town-row { width: 100%; background: transparent; border: 0; border-bottom: 1px solid rgba(125,211,252,0.1); padding: 9px 6px; display: flex; justify-content: space-between; gap: 12px; text-align: left; cursor: pointer; font-size: 0.88rem; font-family: inherit; color: #F1F5F9; border-radius: 4px; }
    .town-row:hover { background: rgba(56,189,248,0.12); color: #BAE6FD; }
    .faq-item { border-bottom: 1px solid var(--glass-border); }
    .faq-item:last-child { border-bottom: 0; }
    .faq-trigger { width: 100%; background: transparent; border: 0; padding: 20px 0; display: flex; justify-content: space-between; align-items: center; gap: 16px; text-align: left; font-size: 1rem; font-weight: 600; color: #fff; cursor: pointer; font-family: inherit; }
    .faq-panel { padding-bottom: 20px; color: var(--muted); font-size: 0.95rem; }
    .form-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px; }
    .full { grid-column: 1 / -1; }
    label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 6px; color: #E2E8F0; }
    input[type="text"], input[type="email"], input[type="tel"], input[type="date"], select, textarea { width: 100%; padding: 10px 12px; border: 1px solid var(--glass-border); border-radius: 6px; font-size: 0.9rem; font-family: inherit; background: rgba(4,12,26,0.82); color: #fff; }
    input:focus, select:focus, textarea:focus { outline: none; border-color: var(--cyan); box-shadow: 0 0 0 3px rgba(56,189,248,0.16); }
    .field-error { color: var(--error); font-size: 0.78rem; margin-top: 5px; display: block; }
    .alert-box { padding: 14px 16px; border-radius: 6px; font-size: 0.875rem; margin-bottom: 18px; }
    .alert-error { background: rgba(136,19,55,0.45); border: 1px solid rgba(251,113,133,0.45); color: #FFE4E6; }
    .alert-ok { background: rgba(6,78,59,0.45); border: 1px solid rgba(52,211,153,0.4); color: #D1FAE5; }
    footer { background: #030812; color: var(--dim); padding: 44px 0; font-size: 0.875rem; border-top: 1px solid var(--glass-border); }
    .footer-inner { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 24px; align-items: center; }
    .mobile-menu-btn { display: none; align-items: center; justify-content: center; width: 42px; height: 42px; border-radius: 6px; border: 1px solid var(--glass-border); background: rgba(255,255,255,0.06); color: #fff; font-size: 1.25rem; cursor: pointer; }
    .mobile-nav { display: none; background: rgba(6, 19, 38, 0.97); border-bottom: 1px solid var(--glass-border); padding: 12px 16px 18px; }
    .mobile-nav.open { display: flex; flex-direction: column; gap: 4px; }
    .mobile-nav a { padding: 10px 4px; text-decoration: none; border-bottom: 1px solid rgba(125,211,252,0.12); font-weight: 600; color: #F1F5F9; }
    @media (max-width: 900px) {
      .nav-links, .nav-desktop-cta { display: none; }
      .mobile-menu-btn { display: inline-flex; }
      .hero-grid, .two-col, .tier-grid, .county-grid, .metrics-strip, .form-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 640px) {
      .container { padding: 0 16px; }
      section { padding: 48px 0; }
      .nav-inner { gap: 12px; }
      .brand { font-size: 0.98rem; min-width: 0; overflow: hidden; }
      .brand span { overflow: hidden; text-overflow: ellipsis; }
      .card, .credential-card, .tier-card, .lookup-bar { padding: 20px; }
      .metrics-strip { grid-template-columns: repeat(2, 1fr); gap: 18px; padding: 20px; }
      .hero-actions .btn, .lookup-input { width: 100%; }
      input[type="text"], input[type="email"], input[type="tel"], input[type="date"], select, textarea { font-size: 16px; }
    }
  </style>
</head>
<body>
  <header>
    <div class="container nav-inner">
      <a href="#top" class="brand" style="display:flex;flex-direction:column;line-height:1.15;">
        <span>${escapeHtml(BUSINESS_INFO.brandName)}</span>
        <span style="font-family:'Plus Jakarta Sans',sans-serif;font-size:0.7rem;font-weight:500;color:var(--gold);">Operated by ${escapeHtml(BUSINESS_INFO.owner)}</span>
      </a>
      <nav class="nav-links" aria-label="Primary navigation">
        ${NAV_LINKS.map((l) => `<a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a>`).join('')}
      </nav>
      <a href="#submit-documents" class="btn btn-primary nav-desktop-cta">Submit Documents</a>
      <button type="button" id="mobileMenuBtn" class="mobile-menu-btn" aria-expanded="false" aria-label="Toggle menu">&#9776;</button>
    </div>
    <nav id="mobileNav" class="mobile-nav" aria-label="Mobile navigation">
      ${NAV_LINKS.map((l) => `<a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a>`).join('')}
      <a href="#submit-documents" class="btn btn-primary" style="margin-top:10px; border-bottom:0;">Submit Documents</a>
    </nav>
  </header>

  <main id="top">
    <section class="hero">
      <svg aria-hidden="true" viewBox="0 0 1440 760" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%;opacity:0.6;pointer-events:none;">
        <g stroke="#38BDF8" stroke-opacity="0.26" stroke-width="1">
          <line x1="90" y1="120" x2="390" y2="165" /><line x1="390" y1="165" x2="740" y2="150" /><line x1="740" y1="150" x2="1110" y2="155" /><line x1="1110" y1="155" x2="1320" y2="98" />
          <line x1="90" y1="120" x2="170" y2="310" /><line x1="390" y1="165" x2="170" y2="310" /><line x1="390" y1="165" x2="540" y2="280" /><line x1="740" y1="150" x2="540" y2="280" />
          <line x1="740" y1="150" x2="900" y2="295" /><line x1="1110" y1="155" x2="900" y2="295" /><line x1="1110" y1="155" x2="1280" y2="285" />
          <line x1="170" y1="310" x2="515" y2="495" /><line x1="540" y1="280" x2="515" y2="495" /><line x1="540" y1="280" x2="900" y2="295" />
          <line x1="900" y1="295" x2="935" y2="510" /><line x1="1280" y1="285" x2="935" y2="510" /><line x1="515" y1="495" x2="935" y2="510" />
        </g>
        <g>
          <circle cx="390" cy="165" r="4" fill="#FBBF24" /><circle cx="170" cy="310" r="3.5" fill="#FBBF24" /><circle cx="515" cy="495" r="3.5" fill="#FBBF24" /><circle cx="1110" cy="155" r="3.5" fill="#38BDF8" /><circle cx="540" cy="280" r="3.5" fill="#38BDF8" /><circle cx="900" cy="295" r="3.5" fill="#38BDF8" /><circle cx="1280" cy="285" r="3.5" fill="#38BDF8" />
        </g>
      </svg>

      <div class="container">
        <div class="hero-grid">
          <div>
            <p class="kicker">${escapeHtml(BUSINESS_INFO.domain)} · Operated by ${escapeHtml(BUSINESS_INFO.owner)} · Hollis Center, ME 04042</p>
            <h1>Legal Process Serving Backed by GPS &amp; Photo Proof.</h1>
            <p class="hero-lead">Direct, flat-rate civil process serving within 1 hour and 30 minutes of Hollis, Maine—covering York, Cumberland, Androscoggin, Oxford, Strafford, Rockingham, and southern Carroll counties with GPS-stamped photo proof (body-cam available by request), zero mileage fees, and same-day typed affidavits.</p>
            <div class="hero-actions">
              <a href="#submit-documents" class="btn btn-primary">Submit Documents for Service</a>
              <a href="${escapeHtml(BUSINESS_INFO.phoneHref)}" class="phone-link">Call or Text ${escapeHtml(BUSINESS_INFO.phoneDisplay)}</a>
            </div>
            <p style="margin-top:12px; font-size:0.78rem; color:var(--dim);">${escapeHtml(BUSINESS_INFO.callScreeningShort)}</p>
          </div>
          <div class="credential-card" style="background:radial-gradient(circle at 50% 42%, rgba(14,165,233,0.34) 0%, rgba(5,20,42,0.88) 54%, #030A15 100%);">
            <div>
              <p class="mono" style="text-align:center; font-size:0.78rem; color:#7DD3FC; margin-bottom:4px;">${escapeHtml(BUSINESS_INFO.domain)}</p>
              <h2>CHRISTOPHER MOWRY</h2>
              <p class="credential-sub">OPERATED BY ${escapeHtml(BUSINESS_INFO.owner.toUpperCase())} · ${escapeHtml(BUSINESS_INFO.title.toUpperCase())}</p>
            </div>
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; padding:16px 0;">
              <svg viewBox="0 0 120 110" width="128" height="118" fill="none" aria-label="Golden brass Scales of Justice">
                <defs>
                  <linearGradient id="html-gold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#FEF08A" />
                    <stop offset="45%" stop-color="#D4A650" />
                    <stop offset="100%" stop-color="#8C6726" />
                  </linearGradient>
                </defs>
                <path d="M60 10L64 21H56L60 10Z" fill="url(#html-gold)" />
                <circle cx="60" cy="25" r="4.5" fill="url(#html-gold)" />
                <rect x="56.5" y="29" width="7" height="58" rx="2.5" fill="url(#html-gold)" />
                <path d="M42 91C42 87 47 85 60 85C73 85 78 87 78 91V94H42V91Z" fill="url(#html-gold)" />
                <rect x="34" y="94" width="52" height="9" rx="2" fill="#E2E8F0" />
                <path d="M20 35C31 34 44 28 60 28C76 28 89 34 100 35" stroke="url(#html-gold)" stroke-width="4.5" stroke-linecap="round" />
                <path d="M24 36L12 68M24 36L24 68M24 36L36 68" stroke="#DFC38C" stroke-width="1.8" />
                <path d="M9 68H39C37.5 75 31.5 78.5 24 78.5C16.5 78.5 10.5 75 9 68Z" fill="url(#html-gold)" />
                <path d="M96 36L84 68M96 36L96 68M96 36L108 68" stroke="#DFC38C" stroke-width="1.8" />
                <path d="M81 68H111C109.5 75 103.5 78.5 96 78.5C88.5 78.5 82.5 75 81 68Z" fill="url(#html-gold)" />
              </svg>
              <p style="font-weight:600; color:#fff; margin-top:10px;">GPS with Photo Proof · Body-Cam by Request</p>
              <p style="font-size:0.84rem; color:#BAE6FD; margin-top:4px;">No Mileage Fees · Flat Rate Anywhere in Service Area</p>
            </div>
            <div style="text-align:center; font-size:0.9rem; color:#E2E8F0; border-top:1px solid rgba(125,211,252,0.18); padding-top:14px;" class="mono">
              <div>Hollis Center, Maine 04042 · ${escapeHtml(BUSINESS_INFO.phoneDisplay)}</div>
              <div style="color:#BAE6FD;">${escapeHtml(BUSINESS_INFO.email)}</div>
            </div>
          </div>
        </div>

        <div class="metrics-strip">
          ${KEY_METRICS.map(
            (m) =>
              `<div><div class="metric-val">${escapeHtml(m.value)}</div><div class="metric-lbl">${escapeHtml(m.label)}</div><p class="muted">${escapeHtml(m.detail)}</p></div>`
          ).join('')}
        </div>
      </div>
    </section>

    <section id="services">
      <div class="container">
        <p class="kicker">Services &amp; Court-Ready Proof</p>
        <h2 style="font-size:2.15rem; margin-bottom:28px;">Every Service Includes Verifiable Field Documentation.</h2>
        <div class="two-col">
          <div class="card">
            <h3 style="font-size:1.35rem;">Every Service Includes</h3>
            <ul class="check-list">
              ${EVERY_SERVICE_INCLUDES.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}
            </ul>
            <h3 style="font-size:1.25rem; margin-top:28px;">Documents We Serve</h3>
            <ul class="check-list">
              ${DOCUMENTS_SERVED.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
            </ul>
          </div>
          <div class="card">
            <h3 style="font-size:1.45rem; margin-bottom:10px;">Why Law Firms Switch</h3>
            ${WHY_FIRMS_SWITCH.map(
              (w) => `
              <div class="why-row">
                <div class="mono gold-text" style="font-weight:600;">${escapeHtml(w.number)}</div>
                <div>
                  <strong style="display:block; margin-bottom:4px; color:#fff;">${escapeHtml(w.title)}</strong>
                  <p class="muted">${escapeHtml(w.detail)}</p>
                </div>
              </div>`
            ).join('')}
          </div>
        </div>
      </div>
    </section>

    <section id="turnaround" class="bg-alt">
      <div class="container">
        <p class="kicker">Turnaround Times &amp; Flat-Rate Pricing</p>
        <h2 style="font-size:2.15rem;">Transparent Flat Rates. Zero Mileage Fees in Service Area.</h2>
        <div class="tier-grid">${tiersMarkup}</div>
      </div>
    </section>

    <section id="coverage">
      <div class="container">
        <p class="kicker">Coverage Areas — Within 1 Hour 30 Minutes of Hollis, ME (04042)</p>
        <h2 style="font-size:2.15rem;">Southern Maine &amp; Seacoast New Hampshire Counties &amp; ZIP Codes.</h2>
        <div class="lookup-bar">
          <div class="lookup-row">
            <div>
              <strong>Verify a ZIP Code or Municipality</strong>
              <p class="muted">Enter a 5-digit ZIP code or town name to confirm flat-rate coverage.</p>
            </div>
            <input id="zipSearch" class="lookup-input mono" type="text" placeholder="e.g. 04042, 04101, 03801, Dover" />
          </div>
          <div id="zipResult" style="margin-top:14px;"></div>
        </div>

        <div class="tabs" role="tablist">
          <button type="button" class="tab-btn active" data-filter="all">All Regions (7 Counties)</button>
          <button type="button" class="tab-btn" data-filter="Maine">Maine (4 Counties)</button>
          <button type="button" class="tab-btn" data-filter="New Hampshire">New Hampshire (3 Counties)</button>
        </div>

        <div class="county-grid" id="countyGrid">${countiesMarkup}</div>
      </div>
    </section>

    <section id="faq" class="bg-alt">
      <div class="container">
        <p class="kicker">Frequently Asked Questions</p>
        <h2 style="font-size:2.15rem; margin-bottom:24px;">Clear Answers Before You Dispatch.</h2>
        <div class="card" style="padding:8px 28px;">${faqMarkup}</div>
      </div>
    </section>

    <section id="reviews">
      <div class="container">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:20px; margin-bottom:28px;">
          <div>
            <p class="kicker">Client Reviews · Google Listing &amp; Direct Feedback</p>
            <h2 style="font-size:2.15rem;">Trusted by Maine &amp; New Hampshire Legal Teams.</h2>
          </div>
          <div style="display:flex; gap:12px; flex-wrap:wrap;">
            <button type="button" id="toggleReviewFormBtn" class="btn btn-primary">Leave a Review Here</button>
            <a href="${escapeHtml(BUSINESS_INFO.googleReviewSearchUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">Review on Google</a>
          </div>
        </div>

        <div id="reviewFormWrap" class="card" hidden style="margin-bottom:24px;">
          <h3 style="font-size:1.25rem; margin-bottom:14px;">Leave a Website Review</h3>
          <div id="reviewFeedback" aria-live="polite"></div>
          <form id="reviewForm" novalidate class="form-grid">
            <div>
              <label for="revAuthor">Your Name *</label>
              <input id="revAuthor" type="text" required placeholder="e.g. Sarah Collins" />
            </div>
            <div>
              <label for="revRole">Firm, Role, or Town</label>
              <input id="revRole" type="text" placeholder="e.g. Paralegal · Saco, ME" />
            </div>
            <div>
              <label for="revRating">Rating *</label>
              <select id="revRating">
                <option value="5">5 Stars — Excellent</option>
                <option value="4">4 Stars — Very Good</option>
                <option value="3">3 Stars — Good</option>
                <option value="2">2 Stars — Fair</option>
                <option value="1">1 Star — Poor</option>
              </select>
            </div>
            <div>
              <label for="revService">Service Used</label>
              <select id="revService">
                ${SERVICE_TIERS.map((t) => `<option value="${escapeHtml(t.name)}">${escapeHtml(t.name)}</option>`).join('')}
              </select>
            </div>
            <div class="full">
              <label for="revComment">Your Review *</label>
              <textarea id="revComment" rows="3" required placeholder="Share your experience..."></textarea>
            </div>
            <div class="full">
              <button type="submit" class="btn btn-primary">Post Review</button>
            </div>
          </form>
        </div>

        <div id="reviewsGrid" class="county-grid"></div>
      </div>
    </section>

    <section id="submit-documents">
      <div class="container">
        <div class="two-col">
          <div>
            <p class="kicker">Document Submission &amp; Direct Contact</p>
            <h2 style="font-size:2.15rem; margin-bottom:14px;">Submit Your Serve Directly.</h2>
            <p class="muted" style="margin-bottom:24px;">Upload your court documents directly through this form to forward them straight to ${escapeHtml(BUSINESS_INFO.email)}, or use the email option below to send from your own inbox.</p>
            <div class="card">
              <p><strong>Website:</strong> <span class="gold-text">${escapeHtml(BUSINESS_INFO.domain)}</span></p>
              <p style="margin-top:4px; font-size:0.82rem; color:var(--muted);">${escapeHtml(BUSINESS_INFO.assumedNameDisclosure)}</p>
              <p style="margin-top:12px;"><strong>Phone / Text:</strong> <a class="mono cyan-text" href="${escapeHtml(BUSINESS_INFO.phoneHref)}">${escapeHtml(BUSINESS_INFO.phoneDisplay)}</a></p>
              <p style="margin-top:8px; font-size:0.8rem; color:var(--dim);">${escapeHtml(BUSINESS_INFO.callScreeningFull)}</p>
              <p style="margin-top:12px;"><strong>Email:</strong> <a class="cyan-text" href="${escapeHtml(BUSINESS_INFO.emailHref)}">${escapeHtml(BUSINESS_INFO.email)}</a></p>
              <p style="margin-top:10px;"><strong>Location:</strong> ${escapeHtml(BUSINESS_INFO.baseLocation)}</p>
            </div>
          </div>

          <div class="card">
            <div id="formFeedback" aria-live="polite"></div>
            <form id="intakeForm" enctype="multipart/form-data" novalidate>
              <input type="text" name="_honey" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px;opacity:0;" aria-hidden="true" />
              <div class="form-grid">
                <div>
                  <label for="contactName">Your Full Name *</label>
                  <input id="contactName" name="contactName" type="text" required />
                  <span class="field-error" id="err-contactName"></span>
                </div>
                <div>
                  <label for="firmName">Law Firm / Organization</label>
                  <input id="firmName" name="firmName" type="text" />
                </div>
                <div>
                  <label for="email">Email Address *</label>
                  <input id="email" name="email" type="email" required />
                  <span class="field-error" id="err-email"></span>
                </div>
                <div>
                  <label for="phone">Phone Number *</label>
                  <input id="phone" name="phone" type="tel" placeholder="207-555-0148" required />
                  <span class="field-error" id="err-phone"></span>
                </div>
                <div class="full">
                  <label for="serviceTier">Service Turnaround *</label>
                  <select id="serviceTier" name="serviceTier">
                    ${SERVICE_TIERS.map(
                      (t) =>
                        `<option value="${escapeHtml(t.id)}">${escapeHtml(t.name)} (${escapeHtml(t.turnaround)}) — ${escapeHtml(t.priceLabel)}</option>`
                    ).join('')}
                  </select>
                </div>
                <div>
                  <label for="recipientName">Recipient Full Name *</label>
                  <input id="recipientName" name="recipientName" type="text" required />
                  <span class="field-error" id="err-recipientName"></span>
                </div>
                <div>
                  <label for="documentType">Document Type</label>
                  <select id="documentType" name="documentType">
                    ${DOCUMENTS_SERVED.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('')}
                  </select>
                </div>
                <div class="full">
                  <label for="streetAddress">Service Street Address *</label>
                  <input id="streetAddress" name="streetAddress" type="text" required />
                  <span class="field-error" id="err-streetAddress"></span>
                </div>
                <div>
                  <label for="city">Town / City *</label>
                  <input id="city" name="city" type="text" required />
                  <span class="field-error" id="err-city"></span>
                </div>
                <div>
                  <label for="state">State *</label>
                  <select id="state" name="state">
                    <option value="ME">Maine (ME)</option>
                    <option value="NH">New Hampshire (NH)</option>
                  </select>
                </div>
                <div class="full">
                  <label for="zipCode">5-Digit ZIP Code *</label>
                  <input id="zipCode" name="zipCode" type="text" maxlength="5" class="mono" required />
                  <span class="field-error" id="err-zipCode"></span>
                </div>
                <div class="full">
                  <label for="attachments">Legal Documents (PDF, DOC, DOCX, JPG, PNG · up to 5 files)</label>
                  <input id="attachments" name="attachments[]" type="file" multiple accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,application/pdf,image/png,image/jpeg" style="width:100%; padding:10px; border:1px solid var(--glass-border); border-radius:6px; background:rgba(4,12,26,0.82); color:#fff;" />
                  <span class="field-error" id="err-attachments"></span>
                </div>
                <div class="full">
                  <label for="instructions">Special Instructions / Court Deadline</label>
                  <textarea id="instructions" name="instructions" rows="3" placeholder="Gate codes, vehicle details, notarization request, or deadline..."></textarea>
                </div>
                <div class="full" style="display:flex; flex-wrap:wrap; gap:12px;">
                  <button type="submit" id="directSubmitBtn" class="btn btn-primary" style="flex:1 1 220px;">${BUSINESS_INFO.directUploadEndpoint ? 'Submit &amp; Forward Documents' : 'Validate &amp; Prepare Email Dispatch'}</button>
                  ${BUSINESS_INFO.directUploadEndpoint ? '<button type="button" id="emailInsteadBtn" class="btn btn-outline" style="flex:1 1 200px;">Send via Email Instead</button>' : ''}
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer>
    <div class="container footer-inner">
      <div>
        <strong style="color:#fff; font-family:'Playfair Display',Georgia,serif; font-size:1.1rem;">${escapeHtml(BUSINESS_INFO.domain)}</strong>
        <p style="margin-top:4px; color:var(--gold);">${escapeHtml(BUSINESS_INFO.assumedNameDisclosure)}</p>
        <p style="margin-top:4px;">${escapeHtml(BUSINESS_INFO.title)} · ${escapeHtml(BUSINESS_INFO.baseLocation)} · ${escapeHtml(BUSINESS_INFO.phoneDisplay)}</p>
      </div>
      <div>&copy; ${new Date().getFullYear()} ${escapeHtml(BUSINESS_INFO.domain)} — Operated by ${escapeHtml(BUSINESS_INFO.owner)}. Southern Maine &amp; Seacoast New Hampshire.</div>
    </div>
  </footer>

  <script>
    (function () {
      const mobileMenuBtn = document.getElementById('mobileMenuBtn');
      const mobileNav = document.getElementById('mobileNav');
      if (mobileMenuBtn && mobileNav) {
        mobileMenuBtn.addEventListener('click', function () {
          const isOpen = mobileNav.classList.toggle('open');
          mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
          mobileMenuBtn.innerHTML = isOpen ? '&times;' : '&#9776;';
        });
        mobileNav.querySelectorAll('a').forEach(function (link) {
          link.addEventListener('click', function () {
            mobileNav.classList.remove('open');
            mobileMenuBtn.setAttribute('aria-expanded', 'false');
            mobileMenuBtn.innerHTML = '&#9776;';
          });
        });
      }

      const COUNTIES = ${coverageJson};

      function esc(str) {
        return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
      }

      function findCoverage(raw) {
        const q = raw.trim().toLowerCase();
        if (!q) return [];
        const isZip = /^\\d{5}$/.test(q);
        const results = [];
        const seen = new Set();
        for (const c of COUNTIES) {
          const fullDictZips = new Set();
          for (const [zip, town] of Object.entries(c.additionalZips || {})) {
            fullDictZips.add(zip);
            if ((isZip && zip === q) || (!isZip && (zip.startsWith(q) || town.toLowerCase().includes(q) || c.county.toLowerCase().includes(q)))) {
              const key = zip + '-' + town.toLowerCase() + '-' + c.id;
              if (!seen.has(key)) { seen.add(key); results.push({ zip, town, county: c.county, stateAbbr: c.stateAbbr }); }
            }
          }
          for (const entry of c.towns) {
            for (const zip of entry.zips) {
              if (fullDictZips.has(zip)) continue;
              if ((isZip && zip === q) || (!isZip && (zip.startsWith(q) || entry.town.toLowerCase().includes(q) || c.county.toLowerCase().includes(q)))) {
                const key = zip + '-' + entry.town.toLowerCase() + '-' + c.id;
                if (!seen.has(key)) { seen.add(key); results.push({ zip, town: entry.town, county: c.county, stateAbbr: c.stateAbbr }); }
              }
            }
          }
        }
        return results.slice(0, 8);
      }

      const zipSearch = document.getElementById('zipSearch');
      const zipResult = document.getElementById('zipResult');
      zipSearch.addEventListener('input', function () {
        const q = zipSearch.value.trim();
        if (!q) { zipResult.innerHTML = ''; return; }
        const matches = findCoverage(q);
        if (matches.length > 0) {
          zipResult.innerHTML = '<div class="alert-box alert-ok"><strong>Covered — Flat Rate, No Mileage Fees:</strong> ' +
            matches.map(m => esc(m.town) + ', ' + esc(m.stateAbbr) + ' (' + esc(m.zip) + ' · ' + esc(m.county) + ')').join(' &nbsp;|&nbsp; ') + '</div>';
        } else {
          zipResult.innerHTML = '<div class="alert-box alert-error">Not found in standard 1 hr 30 min flat-rate ZIP list. Call ${escapeHtml(BUSINESS_INFO.phoneDisplay)} for a direct quote.</div>';
        }
      });

      document.querySelectorAll('.tab-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const filter = btn.getAttribute('data-filter');
          document.querySelectorAll('.county-card').forEach(function (card) {
            card.style.display = (filter === 'all' || card.getAttribute('data-state') === filter) ? '' : 'none';
          });
        });
      });

      document.querySelectorAll('.town-row').forEach(function (row) {
        row.addEventListener('click', function () {
          document.getElementById('zipCode').value = row.getAttribute('data-zip') || '';
          document.getElementById('city').value = row.getAttribute('data-city') || '';
          const stateEl = document.getElementById('state');
          if (stateEl) stateEl.value = row.getAttribute('data-state') || 'ME';
          document.getElementById('submit-documents').scrollIntoView({ behavior: 'smooth' });
        });
      });

      document.querySelectorAll('.select-tier-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          document.getElementById('serviceTier').value = btn.getAttribute('data-tier');
          document.getElementById('submit-documents').scrollIntoView({ behavior: 'smooth' });
        });
      });

      document.querySelectorAll('.faq-trigger').forEach(function (trigger) {
        trigger.addEventListener('click', function () {
          const expanded = trigger.getAttribute('aria-expanded') === 'true';
          const panel = document.getElementById(trigger.getAttribute('aria-controls'));
          trigger.setAttribute('aria-expanded', String(!expanded));
          trigger.querySelector('.faq-icon').textContent = expanded ? '+' : '−';
          if (panel) panel.hidden = expanded;
        });
      });

      const form = document.getElementById('intakeForm');
      const feedback = document.getElementById('formFeedback');
      const directSubmitBtn = document.getElementById('directSubmitBtn');
      const emailInsteadBtn = document.getElementById('emailInsteadBtn');
      const fileEl = document.getElementById('attachments');

      function validateIntake(checkDirectFileLimit) {
        const fields = ['contactName', 'email', 'phone', 'recipientName', 'streetAddress', 'city', 'zipCode', 'attachments'];
        fields.forEach(f => { const el = document.getElementById('err-' + f); if (el) el.textContent = ''; });
        feedback.innerHTML = '';

        const data = Object.fromEntries(new FormData(form).entries());
        const errs = {};
        if (!String(data.contactName || '').trim()) errs.contactName = 'Enter your full name.';
        if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(String(data.email || '').trim())) errs.email = 'Enter a valid email address.';
        if (String(data.phone || '').replace(/\\D/g, '').length !== 10) errs.phone = 'Enter a 10-digit phone number.';
        if (!String(data.recipientName || '').trim()) errs.recipientName = 'Enter the recipient name.';
        if (!String(data.streetAddress || '').trim()) errs.streetAddress = 'Enter the street address.';
        if (!String(data.city || '').trim()) errs.city = 'Enter the town or city.';
        if (!/^\\d{5}$/.test(String(data.zipCode || '').trim())) errs.zipCode = 'Enter a valid 5-digit ZIP code.';

        const selectedFiles = Array.from(fileEl && fileEl.files ? fileEl.files : []);
        const allowed = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'];
        let totalSize = 0;
        if (selectedFiles.length > 5) {
          errs.attachments = 'Maximum 5 files can be attached per request.';
        } else {
          for (const f of selectedFiles) {
            const lower = f.name.toLowerCase();
            if (!allowed.some(ext => lower.endsWith(ext))) {
              errs.attachments = 'Unsupported file "' + f.name + '". Use PDF, DOC, DOCX, JPG, or PNG.';
              break;
            }
            totalSize += f.size;
          }
          if (!errs.attachments && checkDirectFileLimit && totalSize > 10 * 1024 * 1024) {
            errs.attachments = 'Total file size exceeds 10 MB for direct website upload. Click "Send via Email Instead" for larger files.';
          }
        }

        if (Object.keys(errs).length > 0) {
          Object.entries(errs).forEach(([k, msg]) => { const el = document.getElementById('err-' + k); if (el) el.textContent = msg; });
          feedback.innerHTML = '<div class="alert-box alert-error">Please fix the highlighted fields before submitting.</div>';
          return null;
        }
        return { data, selectedFiles };
      }

      function buildMailtoData(data, selectedFiles, ref) {
        const body = [
          'Process Serving Request (' + ref + ')',
          '${escapeHtml(BUSINESS_INFO.domain)} (Operated by ${escapeHtml(BUSINESS_INFO.owner)})',
          'Contact: ' + data.contactName + (data.firmName ? ' (' + data.firmName + ')' : ''),
          'Email: ' + data.email + ' | Phone: ' + data.phone,
          'Turnaround: ' + data.serviceTier,
          'Document Type: ' + data.documentType,
          'Recipient: ' + data.recipientName,
          'Address: ' + data.streetAddress + ', ' + data.city + ', ' + (data.state || 'ME') + ' ' + data.zipCode,
          'Files: ' + (selectedFiles.length ? selectedFiles.map(f => f.name).join(', ') : 'None attached'),
          'Notes: ' + (data.instructions || 'None')
        ].join('\\n');
        return 'mailto:${escapeHtml(BUSINESS_INFO.email)}?subject=' +
          encodeURIComponent('Process Serving Request (' + ref + ') - ' + data.recipientName) +
          '&body=' + encodeURIComponent(body);
      }

      const DIRECT_ENDPOINT = '${escapeHtml(BUSINESS_INFO.directUploadEndpoint)}';

      function showEmailReceipt(validated) {
        const ref = 'CM-' + Date.now().toString().slice(-6);
        const mailto = buildMailtoData(validated.data, validated.selectedFiles, ref);
        feedback.innerHTML =
          '<div class="alert-box alert-ok"><strong>Validated (' + esc(ref) + ')!</strong> Your intake is ready. ' +
          '<a href="' + esc(mailto) + '" style="font-weight:700; text-decoration:underline; color:#fff;">Click here to open your pre-filled email to ${escapeHtml(BUSINESS_INFO.email)}</a> and attach your PDFs.</div>';
      }

      if (emailInsteadBtn) {
        emailInsteadBtn.addEventListener('click', function () {
          const validated = validateIntake(false);
          if (validated) showEmailReceipt(validated);
        });
      }

      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        if (!DIRECT_ENDPOINT) {
          const validated = validateIntake(false);
          if (validated) showEmailReceipt(validated);
          return;
        }
        const validated = validateIntake(true);
        if (!validated) return;
        const { data, selectedFiles } = validated;
        const ref = 'CM-' + Date.now().toString().slice(-6);
        const mailto = buildMailtoData(data, selectedFiles, ref);

        if (String(data._honey || '').trim()) {
          feedback.innerHTML = '<div class="alert-box alert-ok"><strong>Submitted (' + esc(ref) + ')!</strong> Your request has been received.</div>';
          return;
        }

        directSubmitBtn.disabled = true;
        directSubmitBtn.textContent = 'Uploading & Forwarding...';

        try {
          const readBase64 = function (file) {
            return new Promise(function (resolve, reject) {
              const reader = new FileReader();
              reader.onload = function () {
                const resStr = String(reader.result || '');
                const idx = resStr.indexOf(',');
                resolve(idx >= 0 ? resStr.slice(idx + 1) : resStr);
              };
              reader.onerror = function () { reject(new Error('Could not read file.')); };
              reader.readAsDataURL(file);
            });
          };
          const encodedFiles = await Promise.all(selectedFiles.map(async function (file) {
            return {
              name: file.name,
              mimeType: file.type || 'application/octet-stream',
              base64: await readBase64(file)
            };
          }));
          const tierSelect = document.getElementById('serviceTier');
          const tierLabel = tierSelect && tierSelect.selectedIndex >= 0
            ? tierSelect.options[tierSelect.selectedIndex].text
            : String(data.serviceTier || '');
          const zipMatches = findCoverage(String(data.zipCode || ''));
          const coverageNote = zipMatches.length > 0
            ? 'Confirmed inside flat-rate coverage area (' + zipMatches[0].county + ', ' + zipMatches[0].stateAbbr + ' — No mileage fees)'
            : 'ZIP ' + String(data.zipCode || '') + ' is outside the standard 1 hr 30 min flat-rate zone — Christopher will confirm pricing before dispatch.';

          const res = await fetch(DIRECT_ENDPOINT, {
            method: 'POST',
            redirect: 'follow',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
              honeypot: String(data._honey || ''),
              referenceId: ref,
              submittedAt: new Date().toLocaleString('en-US'),
              website: '${escapeHtml(BUSINESS_INFO.domain)} (Operated by ${escapeHtml(BUSINESS_INFO.owner)})',
              contactName: String(data.contactName || ''),
              firmName: String(data.firmName || 'Individual / Pro Se'),
              email: String(data.email || ''),
              phone: String(data.phone || ''),
              serviceTier: tierLabel,
              documentType: String(data.documentType || ''),
              caseNumber: 'Not provided',
              recipientName: String(data.recipientName || ''),
              serviceAddress: data.streetAddress + ', ' + data.city + ', ' + (data.state || 'ME') + ' ' + data.zipCode,
              coverageNote: coverageNote,
              deadlineDate: 'None specified',
              notarizationRequired: 'No',
              instructions: String(data.instructions || 'None'),
              files: encodedFiles
            })
          });
          const text = await res.text();
          let parsed = null;
          try { parsed = JSON.parse(text); } catch (e) { parsed = null; }
          if (!res.ok || !parsed || parsed.ok !== true) {
            throw new Error((parsed && parsed.error) || 'Upload could not be completed.');
          }
          feedback.innerHTML =
            '<div class="alert-box alert-ok"><strong>Sent (' + esc(ref) + ')!</strong> Your service request and documents (labeled with Form ID ' + esc(ref) + ') have been forwarded directly to ${escapeHtml(BUSINESS_INFO.email)}.</div>';
          form.reset();
        } catch (err) {
          feedback.innerHTML =
            '<div class="alert-box alert-error">Direct upload could not be completed right now. ' +
            '<a href="' + esc(mailto) + '" style="font-weight:700; text-decoration:underline; color:#fff;">Click here to send via email instead.</a></div>';
        } finally {
          directSubmitBtn.disabled = false;
          directSubmitBtn.textContent = 'Submit & Forward Documents';
        }
      });
      const REV_KEY = 'cm_standalone_reviews_v1';
      let userReviews = [];
      try {
        const parsed = JSON.parse(localStorage.getItem(REV_KEY) || '[]');
        userReviews = Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        userReviews = [];
      }

      function renderReviews() {
        const grid = document.getElementById('reviewsGrid');
        if (userReviews.length === 0) {
          grid.innerHTML = '<article class="card full"><strong style="color:#fff;">No website reviews posted yet.</strong><p class="muted" style="margin-top:6px;">Read verified feedback on our Google Business Profile or click &ldquo;Leave a Review Here&rdquo; above to share your experience.</p></article>';
          return;
        }
        grid.innerHTML = userReviews.map(function (r) {
          const safeRating = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5)));
          const stars = '★'.repeat(safeRating) + '☆'.repeat(5 - safeRating);
          return '<article class="card">' +
            '<div class="meta-line"><span style="color:#FBBF24; letter-spacing:2px;">' + stars + '</span><span class="cyan-text">' + esc(r.source || 'Website') + ' · ' + esc(r.dateLabel || 'Recent') + '</span></div>' +
            '<p style="color:#F1F5F9; margin:10px 0 18px;">&ldquo;' + esc(r.comment || '') + '&rdquo;</p>' +
            '<div style="border-top:1px solid rgba(125,211,252,0.16); padding-top:12px; display:flex; justify-content:space-between; gap:12px;">' +
            '<div><strong style="color:#fff;">' + esc(r.author || 'Client') + '</strong><div class="muted" style="font-size:0.8rem;">' + esc(r.roleOrLocation || 'Client') + '</div></div>' +
            '<span class="gold-text" style="font-size:0.8rem; font-weight:600;">' + esc(r.serviceUsed || 'Standard Service') + '</span>' +
            '</div></article>';
        }).join('');
      }
      renderReviews();

      const toggleBtn = document.getElementById('toggleReviewFormBtn');
      const revWrap = document.getElementById('reviewFormWrap');
      toggleBtn.addEventListener('click', function () {
        revWrap.hidden = !revWrap.hidden;
        toggleBtn.textContent = revWrap.hidden ? 'Leave a Review Here' : 'Close Review Form';
      });

      document.getElementById('reviewForm').addEventListener('submit', function (e) {
        e.preventDefault();
        const revFeedback = document.getElementById('reviewFeedback');
        revFeedback.innerHTML = '';
        const authorVal = document.getElementById('revAuthor').value.trim();
        const roleVal = document.getElementById('revRole').value.trim();
        const ratingVal = Math.min(5, Math.max(1, Math.round(Number(document.getElementById('revRating').value) || 5)));
        const serviceVal = document.getElementById('revService').value;
        const commentVal = document.getElementById('revComment').value.trim();
        if (authorVal.length < 2 || commentVal.length < 15) {
          revFeedback.innerHTML = '<div class="alert-box alert-error">Please enter your name and at least a short review.</div>';
          return;
        }
        userReviews.unshift({
          id: 'web-' + Date.now(),
          author: authorVal,
          roleOrLocation: roleVal || 'Client',
          rating: ratingVal,
          serviceUsed: serviceVal,
          source: 'Website',
          dateLabel: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
          comment: commentVal
        });
        try { localStorage.setItem(REV_KEY, JSON.stringify(userReviews)); } catch (err) {}
        e.target.reset();
        revWrap.hidden = true;
        toggleBtn.textContent = 'Leave a Review Here';
        renderReviews();
      });
    })();
  </script>
</body>
</html>`;
}

export function downloadStandaloneHtml(): void {
  const html = buildStandaloneSingleFileHtml();
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'christopher-mowry-process-serving.html';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
