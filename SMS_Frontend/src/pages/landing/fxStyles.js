// File: src/pages/landing/fxStyles.js
// Scoped to .fx-page. Works across Landing (navy/gold/cream), Programs (forest/brass/ivory),
// and Contact (burgundy/copper/alabaster) without touching global CSS.
const P = ".fx-page.fx-page";

const cards = `:is(.rp-bcard,.rp-tile,.rp-portal,.rp-role,.rp-stat,.rp-step,.pg-hero-card,.pg-course-card,.pg-explore-point,.pg-highlight,.ct-hub,.ct-support-card,.ct-form-card)`;
const lifters = `:is(.rp-stat,.rp-step,.pg-explore-point,.pg-highlight,.ct-support-card)`;
const buttons = `:is(.rp-btn,.rp-dock button,.pg-btn,.pg-nav-cta,.ct-btn,.ct-nav-cta)`;
const footLinks = `:is(.rp-footer-col,.pg-footer-column,.ct-footer-col) :is(a,button)`;

export const fxCss = `
/* 3D layer: behind everything, never clickable */
${P} .fx-bg { position: fixed; inset: 0; z-index: 0; pointer-events: none; }
${P} > main, ${P} > footer { position: relative; z-index: 1; }

/* Landing (Navy + Gold + Cream) translucent layers */
${P} .rp-hero { background: radial-gradient(760px 520px at 88% 24%, rgba(200,166,106,.34), transparent 68%),
  linear-gradient(155deg, rgba(255,253,248,.72), rgba(255,248,234,.66) 52%, rgba(242,226,189,.74)); }
${P} .rp-services { background: radial-gradient(rgba(138,90,20,.14) 1.2px, transparent 1.4px) 0 0 / 24px 24px,
  linear-gradient(180deg, rgba(255,255,255,.66), rgba(255,248,234,.7)); }
${P} .rp-campus { background: linear-gradient(180deg, rgba(255,248,234,.68), rgba(255,255,255,.66)); }
${P} .rp-contact { background: rgba(255,255,255,.64); }
${P} .rp-portals { background: linear-gradient(170deg, rgba(41,46,77,.88), rgba(25,29,53,.9)); }
${P} .rp-stats { background: linear-gradient(90deg, rgba(25,29,53,.9), rgba(59,66,102,.86)); }

/* Programs (Deep Forest Emerald + Antique Brass + Warm Ivory) translucent layers */
${P} .pg-hero { background: radial-gradient(720px 480px at 88% 22%, rgba(201,168,106,.28), transparent 70%),
  linear-gradient(155deg, rgba(248,250,245,.74), rgba(241,246,238,.68) 55%, rgba(232,237,221,.76)); }
${P} .pg-highlights { background: linear-gradient(90deg, rgba(15,38,34,.92), rgba(35,83,71,.88)); }
${P} .pg-catalog-section { background: linear-gradient(180deg, rgba(249,250,246,.72), rgba(240,244,234,.72)); }
${P} :is(.pg-explore-section,.pg-contact-section) { background: rgba(250,251,247,.68); }

/* Contact (Imperial Burgundy + Warm Copper + Alabaster) translucent layers */
${P} .ct-hero { background: radial-gradient(720px 480px at 88% 22%, rgba(200,148,110,.28), transparent 70%),
  linear-gradient(155deg, rgba(252,248,245,.74), rgba(249,239,233,.68) 55%, rgba(242,226,216,.76)); }
${P} .ct-support { background: linear-gradient(90deg, rgba(46,17,27,.92), rgba(99,44,62,.88)); }
${P} .ct-main { background: linear-gradient(180deg, rgba(252,249,246,.72), rgba(247,237,231,.72)); }
${P} .ct-banner-wrap { background: rgba(249,241,236,.7); }

/* Parallax layers */
${P} :is(.rp-bg3d,.pg-bg3d,.ct-bg3d) { pointer-events: none; }
${P} :is(.rp-hero,.pg-hero,.ct-hero) :is(.rp-bg3d,.pg-bg3d,.ct-bg3d) { translate: 0 calc(var(--fx-y, 0) * .28px); }
${P} .rp-hero::before { translate: 0 calc(var(--fx-y, 0) * .18px); }

/* Cursor light + lift */
${P} ${cards} { position: relative; }
${P} ${cards} > fx-light { position: absolute !important; inset: 0; z-index: 2 !important; display: block; border-radius: inherit;
  pointer-events: none; opacity: 0; transition: opacity .25s;
  background: radial-gradient(220px circle at var(--lx, 50%) var(--ly, 50%), rgba(200,166,106,.24), transparent 70%); }
${P} ${cards}:is(:hover,:active,:focus-visible) > fx-light { opacity: 1; }
${P} ${lifters} { transition: translate .25s, box-shadow .25s, background .2s, border-color .2s; }
${P} ${lifters}:is(:hover,:active) { translate: 0 -5px; }
${P} [role="button"] { cursor: pointer; }
${P} .rp-step[role="button"]:hover { border-color: var(--rp-gold-light); }
${P} .rp-stat[role="button"]:hover { background: rgba(255,255,255,.07); }
${P} .rp-banner-link { border-radius: 28px; transition: translate .25s; }
${P} .rp-banner-link:hover { translate: 0 -4px; }
${P} :is(#portal-cards,#facility-tiles) { scroll-margin-top: 90px; }

/* Facility photos on the tiles */
${P} .fx-photo { display: grid; place-items: center; align-self: stretch; height: 160px; margin: -28px -28px 20px; overflow: hidden;
  background: linear-gradient(135deg, var(--rp-navy-light), var(--rp-gold)); color: rgba(234,217,179,.55); }
${P} .fx-photo img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .5s ease; }
${P} .rp-tile:is(:hover,:focus-visible) .fx-photo img { transform: scale(1.1); }
${P} .rp-tile-num { top: 166px; }

/* Button shine */
${P} ${buttons} { position: relative; overflow: hidden; }
${P} ${buttons}::after { content: ""; position: absolute; inset: 0; pointer-events: none; transform: translateX(-120%); transition: transform .55s ease;
  background: linear-gradient(115deg, transparent 35%, rgba(255,255,255,.4) 50%, transparent 65%); }
${P} ${buttons}:is(:hover,:active)::after { transform: translateX(120%); }

/* Link underline */
${P} ${footLinks} { justify-self: start; background: linear-gradient(currentColor, currentColor) 0 100% / 0 2px no-repeat; transition: background-size .25s, color .2s; }
${P} ${footLinks}:is(:hover,:focus-visible) { background-size: 100% 2px; }

/* Phone menu: show Programs and Contact links too */
@media (max-width: 1020px) {
  ${P} .rp-links a.rp-link { display: flex; width: 100%; text-align: left; padding: 14px; color: #fff; }
}

/* Touch screens: 48px targets */
@media (pointer: coarse) {
  ${P} button, ${P} :is(.rp-link,.rp-btn,.rp-brand,.pg-btn,.pg-nav-link,.pg-nav-cta,.ct-btn,.ct-nav-link,.ct-nav-cta) { min-height: 48px; }
  ${P} ${footLinks} { display: inline-flex; align-items: center; min-height: 48px; }
  ${P} :is(.rp-toggle,.rp-modal-x,.pg-toggle,.pg-modal-x,.ct-toggle,.ct-modal-x,.rp-dock-top) { min-width: 48px; min-height: 48px; }
}

@media (prefers-reduced-motion: reduce) {
  ${P} :is(.rp-bg3d,.pg-bg3d,.ct-bg3d,.rp-hero::before) { translate: none; }
  ${P} .fx-photo img, ${P} ${buttons}::after, ${P} ${lifters}, ${P} .rp-banner-link { transition: none; }
}
`;
