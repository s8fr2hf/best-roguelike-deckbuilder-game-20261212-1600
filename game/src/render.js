// All rendering: DOM built from template strings, event delegation in
// main.js via data-action attributes. Every visual is CSS/SVG drawn in
// code — no images, no fonts, no network.

import { cardDef, cardText } from './cards.js';
import { ENEMIES, intentInfo } from './enemies.js';
import { RELICS, POTIONS } from './relics.js';
import { NODE_TYPES } from './map.js';

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

// ---------------------------------------------------------------- icons
const ICONS = {
  shears: '<circle cx="30" cy="72" r="11"/><circle cx="70" cy="72" r="11"/><path d="M36 62 L72 14 L62 10 L30 54 Z"/><path d="M64 62 L28 14 L38 10 L70 54 Z"/>',
  shield: '<path d="M50 8 L84 20 V48 C84 72 68 86 50 94 C32 86 16 72 16 48 V20 Z"/><path d="M50 20 V82" stroke="#00000033" stroke-width="5" fill="none"/>',
  thorn: '<path d="M50 4 C58 30 58 60 50 96 C42 60 42 30 50 4Z"/><path d="M50 40 L78 26 L54 52Z"/><path d="M50 58 L24 44 L46 70Z"/>',
  spade: '<path d="M50 44 C70 58 74 76 50 96 C26 76 30 58 50 44Z"/><rect x="45" y="10" width="10" height="38" rx="4"/><rect x="34" y="4" width="32" height="10" rx="5"/>',
  pollen: '<circle cx="50" cy="50" r="13"/><circle cx="24" cy="30" r="8"/><circle cx="76" cy="28" r="9"/><circle cx="82" cy="66" r="7"/><circle cx="20" cy="70" r="9"/><circle cx="50" cy="16" r="6"/><circle cx="36" cy="84" r="6"/>',
  vine: '<path d="M20 92 C20 50 80 70 80 34 C80 14 58 10 52 24 C47 36 62 42 66 32" fill="none" stroke-width="9" stroke-linecap="round"/><path d="M28 66 C12 60 8 44 12 34 C26 38 32 52 28 66Z"/><path d="M70 52 C86 48 92 34 90 22 C76 24 68 38 70 52Z"/>',
  acorn: '<path d="M28 40 H72 C72 68 62 86 50 94 C38 86 28 68 28 40Z"/><path d="M22 40 C22 26 36 18 50 18 C64 18 78 26 78 40 C64 34 36 34 22 40Z"/><rect x="46" y="4" width="8" height="16" rx="4"/>',
  rain: '<path d="M28 52 a18 15 0 1 1 6-28 a22 18 0 0 1 40 6 a15 13 0 1 1-2 22 Z"/><path d="M32 66 l-5 14 M52 66 l-5 14 M72 66 l-5 14" stroke-width="7" stroke-linecap="round" fill="none"/>',
  sprout: '<path d="M50 94 V52" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M50 54 C50 34 36 22 16 22 C16 44 30 56 50 54Z"/><path d="M50 44 C50 24 64 12 84 12 C84 34 70 46 50 44Z"/>',
  sun: '<circle cx="50" cy="50" r="19"/><path d="M50 6 v14 M50 80 v14 M6 50 h14 M80 50 h14 M19 19 l10 10 M71 71 l10 10 M81 19 L71 29 M29 71 L19 81" stroke-width="8" stroke-linecap="round" fill="none"/>',
  dew: '<path d="M50 6 C62 30 78 46 78 64 a28 26 0 1 1 -56 0 C22 46 38 30 50 6Z"/><ellipse cx="40" cy="64" rx="7" ry="11" fill="#ffffff88"/>',
  rose: '<circle cx="50" cy="36" r="24"/><path d="M38 36 a12 12 0 1 1 12 12 a8 8 0 1 0-8-8" fill="none" stroke="#00000044" stroke-width="5"/><path d="M50 60 V94" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M50 78 C36 78 28 68 28 58 C42 58 50 66 50 78Z"/>',
  bee: '<ellipse cx="50" cy="58" rx="24" ry="28"/><path d="M30 48 h40 M28 64 h44" stroke="#3a2c10" stroke-width="9" fill="none"/><ellipse cx="30" cy="28" rx="17" ry="10" fill="#ffffffaa" transform="rotate(-28 30 28)"/><ellipse cx="70" cy="28" rx="17" ry="10" fill="#ffffffaa" transform="rotate(28 70 28)"/>',
  gear: '<path d="M50 26 a24 24 0 1 0 0 48 a24 24 0 1 0 0-48Z"/><path d="M44 4 h12 l3 16 h-18Z M44 96 h12 l-3-16 h-18Z M4 44 v12 l16 3 v-18Z M96 44 v12 l-16 3 v-18Z M17 17 l9 9 -9 12 -12-9Z M83 83 l-9-9 9-12 12 9Z M83 17 l-9 9 12 9 9-12Z M17 83 l9-9 -12-9 -9 12Z"/><circle cx="50" cy="50" r="11" fill="#00000055"/>',
  saw: '<path d="M8 30 L78 30 L92 48 L78 48 L84 58 L70 56 L76 66 L62 64 L66 74 L8 66 Z"/><rect x="4" y="24" width="16" height="48" rx="6"/>',
  knife: '<path d="M70 6 C84 30 78 58 52 74 L40 62 C58 46 64 28 70 6Z"/><rect x="18" y="66" width="30" height="12" rx="6" transform="rotate(-42 33 72)"/>',
  storm: '<path d="M28 44 a17 14 0 1 1 6-26 a21 17 0 0 1 38 5 a14 12 0 1 1-2 21 Z"/><path d="M54 42 L36 72 h13 L42 96 L70 60 H55 L66 42Z"/>',
  glass: '<path d="M22 92 V44 a28 30 0 0 1 56 0 V92Z" fill="#ffffff33"/><path d="M22 92 V44 a28 30 0 0 1 56 0 V92 M50 15 V92 M22 58 H78" fill="none" stroke-width="6"/>',
  moon: '<path d="M68 8 a42 42 0 1 0 24 66 A34 34 0 0 1 68 8Z"/><path d="M78 18 l3 8 8 3 -8 3 -3 8 -3-8 -8-3 8-3Z"/>',
  roots: '<path d="M50 8 V44 M50 44 C50 62 34 66 26 84 M50 44 C50 64 66 68 74 86 M50 44 V92 M38 30 C30 22 20 20 12 24 M62 30 C70 22 80 20 88 24" fill="none" stroke-width="8" stroke-linecap="round"/>',
};

export function iconSvg(name, cls = 'card-icon') {
  return `<svg class="${cls}" viewBox="0 0 100 100" fill="currentColor" stroke="currentColor">${ICONS[name] || ICONS.sprout}</svg>`;
}

// ---------------------------------------------------------------- gear bg
export function gearPath(cx, cy, r, teeth, toothDepth) {
  const pts = [];
  const steps = teeth * 4;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const rr = i % 4 === 1 || i % 4 === 2 ? r + toothDepth : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join(' L')} Z`;
}

const FIREFLIES = (() => {
  let s = 1234567;
  const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  return Array.from({ length: 42 }, () => ({
    x: (rnd() * 100).toFixed(1), y: (rnd() * 72).toFixed(1),
    d: (rnd() * 6).toFixed(1), s: (2 + rnd() * 3).toFixed(1),
  }));
})();

export function backgroundHtml() {
  const flies = FIREFLIES.map((f) =>
    `<span class="firefly" style="left:${f.x}%;top:${f.y}%;width:${f.s}px;height:${f.s}px;animation-delay:-${f.d}s"></span>`,
  ).join('');
  return `
  <div class="bg">
    <div class="bg-sky"></div>
    <svg class="bg-gears" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">
      <g class="gear-spin slow"><path d="${gearPath(1120, 120, 150, 12, 26)}"/></g>
      <g class="gear-spin rev"><path d="${gearPath(150, 90, 95, 10, 18)}"/></g>
      <g class="gear-spin slower"><path d="${gearPath(640, 40, 70, 9, 14)}"/></g>
      <circle cx="1120" cy="120" r="52" class="gear-hole"/>
      <circle cx="150" cy="90" r="34" class="gear-hole"/>
    </svg>
    <svg class="bg-hills" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMax slice">
      <path d="M0 620 Q 240 540 480 600 T 960 580 T 1280 610 V800 H0Z" class="hill-far"/>
      <path d="M0 700 Q 320 630 640 685 T 1280 675 V800 H0Z" class="hill-near"/>
      <g class="greenhouse">
        <path d="M880 640 V520 a90 95 0 0 1 180 0 V640Z"/>
        <path d="M925 640 V500 M970 640 V470 M1015 640 V500 M880 570 H1060" fill="none"/>
      </g>
      <g class="greenhouse small">
        <path d="M120 660 V570 a60 64 0 0 1 120 0 V660Z"/>
        <path d="M180 660 V520 M120 615 H240" fill="none"/>
      </g>
    </svg>
    ${flies}
    <div class="bg-vignette"></div>
  </div>`;
}

// ---------------------------------------------------------------- cards
export function cardHtml(inst, opts = {}) {
  const def = cardDef(inst);
  const cls = [
    'card', `rarity-${def.rarity}`, `type-${def.type}`,
    opts.cls || '', def.up ? 'upgraded' : '',
  ].join(' ');
  const costCls = opts.unaffordable ? 'cost unaffordable' : 'cost';
  return `
  <div class="${cls}" ${opts.attrs || ''}>
    <div class="${costCls}" data-tip="Costs ${def.cost} Sunlight">${def.cost}</div>
    <div class="card-name">${esc(def.name)}${def.up ? '<span class="plus">+</span>' : ''}</div>
    <div class="card-art">${iconSvg(def.art)}</div>
    <div class="card-type">${def.type} · ${def.rarity}</div>
    <div class="card-text">${cardText(def)}</div>
    <div class="card-flavor">${esc(def.flavor)}</div>
  </div>`;
}

export function miniCardHtml(inst, opts = {}) {
  return cardHtml(inst, { ...opts, cls: `mini ${opts.cls || ''}` });
}

// ---------------------------------------------------------------- actors
export function gardenerSvg() {
  return `
  <svg class="actor-svg" viewBox="0 0 200 220">
    <defs>
      <linearGradient id="cloak" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2e7d5b"/><stop offset="1" stop-color="#123c2a"/>
      </linearGradient>
      <radialGradient id="lamp" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#ffe9a8"/><stop offset="0.55" stop-color="#ffb84d"/>
        <stop offset="1" stop-color="#ff8c1a" stop-opacity="0.15"/>
      </radialGradient>
    </defs>
    <ellipse cx="100" cy="208" rx="58" ry="10" class="ground-shadow"/>
    <path d="M100 62 C66 74 54 130 48 206 L152 206 C146 130 134 74 100 62Z" fill="url(#cloak)"/>
    <path d="M100 62 C84 70 76 120 74 206 L96 206 C94 130 95 88 100 62Z" fill="#ffffff14"/>
    <path d="M62 120 C40 132 30 156 34 178 L52 172 C50 152 56 138 68 130Z" fill="#1d5c40"/>
    <path d="M138 118 C160 108 176 92 182 70 L164 60 C156 80 146 94 132 104Z" fill="#1d5c40"/>
    <g transform="translate(168 44) rotate(24)">
      <circle cx="-8" cy="26" r="8" fill="none" stroke="#c9a24d" stroke-width="5"/>
      <circle cx="12" cy="26" r="8" fill="none" stroke="#c9a24d" stroke-width="5"/>
      <path d="M-4 20 L14 -26 L20 -22 L4 22Z" fill="#dfe6ea"/>
      <path d="M8 20 L-12 -24 L-6 -28 L12 18Z" fill="#b9c6cd"/>
    </g>
    <circle cx="100" cy="52" r="24" fill="#e8b98a"/>
    <path d="M72 50 a28 24 0 0 1 56 0 l16 6 a4 4 0 0 1-2 8 H58 a4 4 0 0 1-2-8Z" fill="#8a5a2b"/>
    <path d="M74 44 a26 20 0 0 1 52 0Z" fill="#a9713a"/>
    <path d="M100 22 C100 12 108 6 118 6 C118 16 110 22 100 22Z" fill="#57b368"/>
    <circle cx="91" cy="54" r="3.2" fill="#2b1c10"/><circle cx="109" cy="54" r="3.2" fill="#2b1c10"/>
    <path d="M92 66 q8 6 16 0" stroke="#8a5a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M78 84 q22 12 44 0 l-4 16 q-18 8-36 0Z" fill="#c94f4f"/>
    <rect x="82" y="128" width="36" height="10" rx="4" fill="#6b4423"/>
    <rect x="94" y="126" width="12" height="14" rx="3" fill="#c9a24d"/>
    <g>
      <circle cx="38" cy="190" r="26" fill="url(#lamp)" opacity="0.85"/>
      <path d="M30 202 L34 178 H42 L46 202Z" fill="#3d2c17"/>
      <ellipse cx="38" cy="191" rx="5" ry="8" fill="#ffd97a"/>
      <rect x="31" y="173" width="14" height="6" rx="3" fill="#c9a24d"/>
      <path d="M32 173 q6-11 12 0" stroke="#c9a24d" stroke-width="3.5" fill="none"/>
    </g>
  </svg>`;
}

const ENEMY_ART = {
  wisp: (u) => `
    <defs><radialGradient id="w${u}" cx="0.5" cy="0.42" r="0.65">
      <stop offset="0" stop-color="#fff3b0"/><stop offset="0.55" stop-color="#f4c542"/>
      <stop offset="1" stop-color="#e07b24"/></radialGradient></defs>
    <ellipse cx="100" cy="192" rx="40" ry="8" class="ground-shadow"/>
    <path d="M100 22 C126 58 140 86 132 122 C126 152 112 168 100 182 C88 168 74 152 68 122 C60 86 74 58 100 22Z" fill="url(#w${u})"/>
    <path d="M100 62 C114 86 120 104 114 128 C110 144 104 152 100 158 C96 152 90 144 86 128 C80 104 86 86 100 62Z" fill="#fff8d6" opacity="0.85"/>
    <circle cx="86" cy="112" r="6" fill="#4a2c07"/><circle cx="114" cy="112" r="6" fill="#4a2c07"/>
    <ellipse cx="100" cy="130" rx="7" ry="9" fill="#4a2c07"/>
    <circle cx="52" cy="80" r="6" fill="#f4c542" opacity="0.8"/><circle cx="150" cy="66" r="5" fill="#f4c542" opacity="0.7"/>
    <circle cx="144" cy="130" r="7" fill="#f4c542" opacity="0.6"/><circle cx="56" cy="140" r="5" fill="#f4c542" opacity="0.6"/>`,
  hound: (u) => `
    <defs><linearGradient id="h${u}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4c8a4f"/><stop offset="1" stop-color="#1e4426"/></linearGradient></defs>
    <ellipse cx="100" cy="196" rx="66" ry="9" class="ground-shadow"/>
    <path d="M38 128 q-22-6-30-30 q20 2 32 16Z" fill="#2c5c34"/>
    <rect x="52" y="150" width="15" height="44" rx="7" fill="#24502d"/>
    <rect x="128" y="150" width="15" height="44" rx="7" fill="#24502d"/>
    <path d="M34 104 C34 76 66 62 102 62 C140 62 164 80 164 108 C164 140 136 158 100 158 C62 158 34 138 34 104Z" fill="url(#h${u})"/>
    <path d="M52 66 L62 34 L76 62 M84 60 L98 28 L110 58 M116 62 L132 36 L140 66" fill="#7fae4c"/>
    <path d="M140 84 C162 76 182 86 186 104 C189 120 176 132 156 132 L138 126Z" fill="#356b3d"/>
    <path d="M158 78 L168 48 L182 74Z" fill="#2c5c34"/>
    <circle cx="162" cy="102" r="6" fill="#ffd94d"/><circle cx="162" cy="102" r="2.6" fill="#201404"/>
    <path d="M168 122 l4 12 6-11 M182 118 l3 11 6-9" fill="#f2ead2"/>
    <ellipse cx="184" cy="112" rx="7" ry="5" fill="#17281a"/>
    <path d="M60 96 q10 8 22 2 M96 110 q10 8 22 2" stroke="#17301d" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  beetle: (u) => `
    <defs><linearGradient id="b${u}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d9a441"/><stop offset="0.55" stop-color="#a8742a"/>
      <stop offset="1" stop-color="#6e4a17"/></linearGradient></defs>
    <ellipse cx="100" cy="196" rx="70" ry="9" class="ground-shadow"/>
    <path d="M44 140 l-26 34 M52 158 l-16 36 M156 140 l26 34 M148 158 l16 36" stroke="#4a3312" stroke-width="10" stroke-linecap="round"/>
    <path d="M100 44 C146 44 168 84 168 124 C168 164 140 186 100 186 C60 186 32 164 32 124 C32 84 54 44 100 44Z" fill="url(#b${u})"/>
    <path d="M100 46 V184" stroke="#5c3d12" stroke-width="6"/>
    <path d="M40 96 q60 26 120 0 M44 138 q56 22 112 0" stroke="#7d551c" stroke-width="5" fill="none"/>
    <circle cx="100" cy="96" r="17" fill="none" stroke="#ffe1a0" stroke-width="6"/>
    <circle cx="100" cy="96" r="6" fill="#ffe1a0"/>
    <path d="M74 52 C56 30 38 24 22 30 M126 52 C144 30 162 24 178 30" stroke="#4a3312" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="20" cy="31" r="8" fill="#f4c542"/><circle cx="180" cy="31" r="8" fill="#f4c542"/>
    <circle cx="78" cy="66" r="7" fill="#2b1c07"/><circle cx="122" cy="66" r="7" fill="#2b1c07"/>
    <circle cx="80" cy="63" r="2.4" fill="#ffe9b0"/><circle cx="124" cy="63" r="2.4" fill="#ffe9b0"/>`,
  mushroom: (u) => `
    <defs><linearGradient id="m${u}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#b8577a"/><stop offset="1" stop-color="#6e2c47"/></linearGradient></defs>
    <ellipse cx="100" cy="196" rx="56" ry="9" class="ground-shadow"/>
    <path d="M72 196 C70 150 76 118 86 104 L114 104 C124 118 130 150 128 196Z" fill="#e6d7b8"/>
    <path d="M18 108 C18 58 56 26 100 26 C144 26 182 58 182 108 C140 92 60 92 18 108Z" fill="url(#m${u})"/>
    <circle cx="62" cy="62" r="13" fill="#f3e2c8" opacity="0.9"/><circle cx="118" cy="48" r="10" fill="#f3e2c8" opacity="0.9"/>
    <circle cx="146" cy="76" r="8" fill="#f3e2c8" opacity="0.85"/><circle cx="88" cy="80" r="7" fill="#f3e2c8" opacity="0.8"/>
    <circle cx="86" cy="138" r="6" fill="#33241a"/><circle cx="114" cy="138" r="6" fill="#33241a"/>
    <path d="M88 158 q12 8 24 0" stroke="#8a6b4a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M72 150 q-24 4-34 22 M128 150 q24 4 34 22" stroke="#d9c49c" stroke-width="11" fill="none" stroke-linecap="round"/>
    <circle cx="36" cy="52" r="5" fill="#f0b8cc" opacity="0.8"/><circle cx="168" cy="40" r="4" fill="#f0b8cc" opacity="0.7"/>`,
  crow: (u) => `
    <defs><linearGradient id="c${u}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a5a72"/><stop offset="1" stop-color="#1d2738"/></linearGradient></defs>
    <ellipse cx="100" cy="196" rx="52" ry="9" class="ground-shadow"/>
    <path d="M84 158 l-6 36 M112 158 l6 36" stroke="#c9a24d" stroke-width="7" stroke-linecap="round"/>
    <path d="M58 150 L18 196 L52 192 L34 168 L66 172Z" fill="#141d2c"/>
    <path d="M100 58 C132 58 150 92 146 128 C142 160 124 176 100 176 C76 176 58 160 54 128 C50 92 68 58 100 58Z" fill="url(#c${u})"/>
    <path d="M60 96 C34 104 20 130 24 156 C44 150 58 132 62 112Z" fill="#2c3a52"/>
    <path d="M140 96 C166 104 180 130 176 156 C156 150 142 132 138 112Z" fill="#2c3a52"/>
    <circle cx="100" cy="52" r="27" fill="#33445f"/>
    <path d="M118 48 L162 60 L120 72Z" fill="#c9a24d"/>
    <circle cx="108" cy="48" r="6" fill="#ffd94d"/><circle cx="108" cy="48" r="2.6" fill="#14100a"/>
    <circle cx="100" cy="118" r="15" fill="none" stroke="#c9a24d" stroke-width="6"/>
    <path d="M100 103 v30 M85 118 h30" stroke="#c9a24d" stroke-width="5"/>
    <path d="M84 30 q16-16 34-8 q-12 12-26 14Z" fill="#57b368"/>`,
  serpent: (u) => `
    <defs><linearGradient id="s${u}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3f9d8a"/><stop offset="1" stop-color="#17594c"/></linearGradient></defs>
    <ellipse cx="100" cy="196" rx="72" ry="9" class="ground-shadow"/>
    <path d="M28 182 C28 150 172 168 172 138 C172 112 60 122 62 92 C64 64 128 66 138 44" fill="none" stroke="url(#s${u})" stroke-width="30" stroke-linecap="round"/>
    <path d="M28 182 C28 150 172 168 172 138 C172 112 60 122 62 92" fill="none" stroke="#ffffff2a" stroke-width="9" stroke-linecap="round"/>
    <path d="M126 26 C150 14 176 26 180 46 C183 64 166 78 144 76 L122 68 C112 52 114 34 126 26Z" fill="#2a7a68"/>
    <circle cx="152" cy="44" r="7" fill="#ffd94d"/><circle cx="152" cy="44" r="3" fill="#10241e"/>
    <path d="M176 60 l18 4 M194 64 l-8-8 M194 64 l-10 6" stroke="#e05656" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M132 24 l6-18 10 14 M116 34 l-2-18 14 10" fill="#c9a24d"/>
    <circle cx="70" cy="150" r="7" fill="#c9a24d"/><circle cx="130" cy="142" r="7" fill="#c9a24d"/>
    <circle cx="96" cy="104" r="7" fill="#c9a24d"/>`,
  snail: (u) => `
    <defs><radialGradient id="n${u}" cx="0.42" cy="0.4" r="0.7">
      <stop offset="0" stop-color="#e8b84d"/><stop offset="0.6" stop-color="#b57f2a"/>
      <stop offset="1" stop-color="#77511a"/></radialGradient></defs>
    <ellipse cx="100" cy="196" rx="78" ry="9" class="ground-shadow"/>
    <path d="M16 190 C16 164 60 156 108 156 L168 156 C186 156 192 172 188 190Z" fill="#7d9b6a"/>
    <circle cx="84" cy="104" r="68" fill="url(#n${u})"/>
    <path d="M84 104 m-46 0 a46 46 0 1 1 46 46 a32 32 0 1 0-32-32 a18 18 0 1 1 18 18" fill="none" stroke="#5c3d12" stroke-width="8"/>
    <path d="M150 156 C150 118 158 96 172 82 L186 96 C176 112 172 132 172 156Z" fill="#8fae77"/>
    <path d="M166 84 C160 62 148 50 134 46 M180 88 C182 64 190 50 202 44" stroke="#7d9b6a" stroke-width="8" fill="none" stroke-linecap="round" transform="translate(-14 0)"/>
    <circle cx="122" cy="46" r="9" fill="#a8c48d"/><circle cx="188" cy="44" r="9" fill="#a8c48d"/>
    <circle cx="122" cy="46" r="4" fill="#22301a"/><circle cx="188" cy="44" r="4" fill="#22301a"/>
    <path d="M168 124 q10 6 18 0" stroke="#4a5c3a" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  knight: (u) => `
    <defs><linearGradient id="k${u}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3f7d46"/><stop offset="1" stop-color="#173d20"/></linearGradient></defs>
    <ellipse cx="100" cy="198" rx="56" ry="9" class="ground-shadow"/>
    <path d="M100 18 C128 60 140 118 138 196 L62 196 C60 118 72 60 100 18Z" fill="url(#k${u})"/>
    <path d="M76 84 q24 14 48 0 M70 128 q30 16 60 0 M68 168 q32 16 64 0" stroke="#0f2c16" stroke-width="7" fill="none"/>
    <circle cx="86" cy="66" r="5" fill="#ffd94d"/><circle cx="114" cy="66" r="5" fill="#ffd94d"/>
    <path d="M84 84 h32" stroke="#0f2c16" stroke-width="6" stroke-linecap="round"/>
    <path d="M100 18 q4-16 20-20 q0 16-12 22Z" fill="#c94f4f"/>
    <g transform="translate(146 96) rotate(18)">
      <rect x="-5" y="-72" width="10" height="86" rx="4" fill="#dfe6ea"/>
      <path d="M-5 -72 L0 -92 L5 -72Z" fill="#dfe6ea"/>
      <rect x="-20" y="12" width="40" height="9" rx="4" fill="#c9a24d"/>
      <rect x="-4" y="20" width="8" height="24" rx="4" fill="#6b4423"/>
    </g>
    <path d="M56 108 L24 96 L30 158 L58 150Z" fill="#8a5a2b"/>
    <path d="M32 104 L52 112 L50 144 L34 150Z" fill="#c9a24d"/>
    <circle cx="70" cy="44" r="6" fill="#e0567a"/><circle cx="128" cy="52" r="6" fill="#e0567a"/>
    <circle cx="84" cy="150" r="6" fill="#e0567a"/>`,
  golem: (u) => `
    <defs><linearGradient id="g${u}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9aa3a8"/><stop offset="1" stop-color="#4c565e"/></linearGradient></defs>
    <ellipse cx="100" cy="198" rx="70" ry="9" class="ground-shadow"/>
    <rect x="58" y="150" width="30" height="46" rx="8" fill="#3d464e"/>
    <rect x="112" y="150" width="30" height="46" rx="8" fill="#3d464e"/>
    <path d="M100 52 C140 52 158 84 156 122 C154 152 132 168 100 168 C68 168 46 152 44 122 C42 84 60 52 100 52Z" fill="url(#g${u})"/>
    <path d="M30 84 C12 96 8 124 18 146 L40 138 C34 120 36 102 44 92Z" fill="#5c686f"/>
    <path d="M170 84 C188 96 192 124 182 146 L160 138 C166 120 164 102 156 92Z" fill="#5c686f"/>
    <circle cx="100" cy="112" r="34" fill="#e8dcc0"/>
    <circle cx="100" cy="112" r="34" fill="none" stroke="#8a6b3a" stroke-width="6"/>
    <path d="M100 112 L100 84 M100 112 L122 124" stroke="#8a6b3a" stroke-width="6" stroke-linecap="round"/>
    <path d="M100 80 v8 M132 112 h-8 M100 144 v-8 M68 112 h8" stroke="#8a6b3a" stroke-width="5"/>
    <rect x="70" y="22" width="60" height="38" rx="10" fill="#6b767e"/>
    <circle cx="88" cy="42" r="6" fill="#ffb84d"/><circle cx="112" cy="42" r="6" fill="#ffb84d"/>
    <path d="M84 22 L100 2 L116 22Z" fill="#c9a24d"/>
    <path d="M56 70 q14-10 28-4 M120 66 q14-6 24 4" stroke="#39424a" stroke-width="6" fill="none"/>`,
  queen: (u) => `
    <defs>
      <linearGradient id="q${u}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#8a4a2b"/><stop offset="0.6" stop-color="#5c2e1a"/>
        <stop offset="1" stop-color="#33180d"/></linearGradient>
      <radialGradient id="qe${u}" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#ff8c1a"/></radialGradient>
    </defs>
    <ellipse cx="100" cy="202" rx="72" ry="10" class="ground-shadow"/>
    <path d="M100 66 C64 82 46 140 38 202 L162 202 C154 140 136 82 100 66Z" fill="url(#q${u})"/>
    <path d="M100 66 C84 96 78 150 80 202 L94 202 C92 146 94 100 100 66Z" fill="#ffffff12"/>
    <path d="M52 130 q48 22 96 0 M46 168 q54 24 108 0" stroke="#2a130a" stroke-width="7" fill="none"/>
    <path d="M58 104 C32 96 16 76 14 52 L34 46 C38 66 48 80 64 88Z" fill="#6e3a20"/>
    <path d="M142 104 C168 96 184 76 186 52 L166 46 C162 66 152 80 136 88Z" fill="#6e3a20"/>
    <circle cx="22" cy="44" r="11" fill="url(#qe${u})"/><circle cx="178" cy="44" r="11" fill="url(#qe${u})"/>
    <circle cx="100" cy="52" r="26" fill="#c98a5a"/>
    <path d="M74 44 C70 20 84 8 100 8 C116 8 130 20 126 44 C116 34 84 34 74 44Z" fill="#3d2013"/>
    <path d="M72 30 L80 4 L94 24 L100 0 L106 24 L120 4 L128 30 C112 22 88 22 72 30Z" fill="#c9a24d"/>
    <circle cx="100" cy="18" r="6" fill="#e05656"/>
    <circle cx="90" cy="54" r="4.5" fill="url(#qe${u})"/><circle cx="110" cy="54" r="4.5" fill="url(#qe${u})"/>
    <path d="M88 70 q12-7 24 0" stroke="#5c2e1a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="108" r="16" fill="none" stroke="#c9a24d" stroke-width="7"/>
    <path d="M100 92 v32 M84 108 h32 M89 97 l22 22 M111 97 l-22 22" stroke="#c9a24d" stroke-width="5"/>
    <path d="M64 150 q-14 10-12 26 M136 150 q14 10 12 26" stroke="#57b368" stroke-width="6" fill="none" stroke-linecap="round"/>`,
};

export function enemySvg(defId, uid) {
  const def = ENEMIES[defId];
  const art = ENEMY_ART[def.art] || ENEMY_ART.wisp;
  return `<svg class="actor-svg" viewBox="0 0 200 210">${art(uid)}</svg>`;
}

// ---------------------------------------------------------------- chips
const STATUS_INFO = {
  block: ['🛡', 'Bark', 'Absorbs damage. Resets at the start of the turn.'],
  str: ['💪', 'Strength', 'Attacks deal this much extra damage.'],
  dex: ['🍃', 'Dexterity', 'Cards that grant Bark grant this much extra.'],
  thorns: ['🌵', 'Thorns', 'Attackers take this much damage per hit.'],
  regen: ['🌱', 'Regrowth', 'Heal this much HP at the start of your turn.'],
  vuln: ['💔', 'Exposed', 'Takes 50% more damage from attacks.'],
  weak: ['🥀', 'Wilted', 'Deals 25% less attack damage.'],
  sap: ['🍯', 'Sap', 'Loses this much HP at turn start, then Sap decreases by 1.'],
};

export function statusChips(entity, isPlayer = false) {
  const chips = [];
  const add = (key, value, cls = '') => {
    if (!value) return;
    const [icon, name, desc] = STATUS_INFO[key];
    chips.push(`<span class="chip ${cls}" data-tip="${name} ${value}: ${desc}">${icon} ${value}</span>`);
  };
  add('block', entity.block, 'chip-block');
  add('str', entity.str, 'chip-buff');
  if (isPlayer) {
    add('dex', entity.dex, 'chip-buff');
    add('thorns', entity.thorns, 'chip-buff');
    add('regen', entity.regen, 'chip-buff');
  }
  add('vuln', entity.vuln, 'chip-debuff');
  add('weak', entity.weak, 'chip-debuff');
  add('sap', entity.sap, 'chip-sap');
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '<div class="chips"></div>';
}

export function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  const low = pct <= 30 ? ' low' : '';
  return `<div class="hpbar ${cls}${low}"><div class="hpfill" style="width:${pct}%"></div><span class="hptext">${Math.max(0, hp)} / ${maxHp}</span></div>`;
}

// ---------------------------------------------------------------- top bar
export function topBarHtml(app) {
  const run = app.run;
  const relics = run.relics.map((id) => {
    const r = RELICS[id];
    return `<span class="relic" data-tip="${esc(r.name)} — ${esc(r.desc)}">${r.icon}</span>`;
  }).join('');
  const potions = [0, 1, 2].map((i) => {
    const id = run.potions[i];
    if (!id) return '<span class="potion-slot empty" data-tip="Empty potion slot"></span>';
    const p = POTIONS[id];
    const usable = app.screen === 'combat' && app.combat && !app.combat.over;
    return `<button class="potion-slot" data-action="potion" data-idx="${i}" ${usable ? '' : 'disabled'}
      data-tip="${esc(p.name)} — ${esc(p.desc)}${usable ? ' (click to use)' : ''}">${p.icon}</button>`;
  }).join('');
  return `
  <div class="topbar">
    <div class="tb-group tb-hp">
      <span class="tb-heart">❤</span>
      ${hpBar(run.hp, run.maxHp, 'tb-bar')}
    </div>
    <div class="tb-group" data-tip="Gold. Spend it at the Potting Shed.">
      <span class="tb-gold">🪙 ${run.gold}</span>
    </div>
    <div class="tb-group tb-floor" data-tip="Current floor of the garden">
      ${run.floor === null ? '🌿 Garden Gate' : run.floor >= 8 ? '👑 The Rust Queen' : `🌿 Floor ${run.floor + 1} / 9`}
    </div>
    <div class="tb-relics">${relics || '<span class="tb-none">no relics yet</span>'}</div>
    <div class="tb-potions">${potions}</div>
    <button class="tb-btn" data-action="deck" data-tip="View your deck (D)">🂡 Deck ${run.deck.length}</button>
    <div class="tb-seed" data-tip="Run seed — the same seed grows the same garden">seed ${esc(run.seed)}</div>
    <button class="tb-btn icon-btn" data-action="mute" data-tip="Toggle sound (M)">${app.muted ? '🔇' : '🔊'}</button>
    <button class="tb-btn icon-btn" data-action="help" data-tip="How to play">?</button>
  </div>`;
}

// ---------------------------------------------------------------- screens
export function titleHtml(app) {
  const best = app.best
    ? `<div class="best-run">Best run: ${app.best.victory ? '👑 garden saved' : `reached floor ${app.best.floor + 1}`} · ${app.best.kills} pruned · seed ${esc(app.best.seed)}</div>`
    : '';
  return `
  <div class="screen title-screen">
    <div class="title-art-left">${gardenerSvg()}</div>
    <div class="title-art-right">${enemySvg('rustqueen', 'title')}</div>
    <div class="title-center">
      <div class="title-kicker">A CLOCKWORK GARDEN ROGUELIKE DECKBUILDER</div>
      <h1 class="game-title">VERDIGRIS</h1>
      <p class="title-sub">The garden has wound itself too tight. Brass beasts patrol the
      hedges, the Rust Queen turns the great key — and you, the last gardener,
      carry a deck of shears, sunlight and stubborn green things.</p>
      <div class="title-actions">
        <button class="big-btn primary" data-action="start">🌱 Start the Run</button>
        <div class="seed-row">
          <label for="seed-input">Seed</label>
          <input id="seed-input" maxlength="24" value="${esc(app.seedInput)}" autocomplete="off" spellcheck="false">
          <button class="small-btn" data-action="random-seed" data-tip="Random seed">🎲</button>
        </div>
        <button class="big-btn" data-action="help">📖 How to Play</button>
      </div>
      ${best}
      <div class="title-keys">Mouse or keys <b>1–9</b> play cards · <b>E</b> end turn · <b>D</b> deck · <b>Esc</b> cancel</div>
    </div>
  </div>`;
}

export function mapHtml(app) {
  const run = app.run;
  const map = run.map;
  const W = 780, H = 612;
  const pos = (node) => ({
    x: 90 + node.col * ((W - 180) / 4),
    y: H - 52 - node.floor * ((H - 110) / 8),
  });
  const reachable = new Set(app.reachable || []);
  const visited = new Set(run.visited);
  let edges = '';
  for (const node of map.nodes) {
    const a = pos(node);
    for (const nextId of node.next) {
      const b = pos(map.nodes[nextId]);
      const taken = visited.has(node.id) && visited.has(nextId);
      const open = run.currentNodeId === node.id && reachable.has(nextId);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-edge${taken ? ' taken' : ''}${open ? ' open' : ''}"/>`;
    }
  }
  const nodes = map.nodes.map((node) => {
    const p = pos(node);
    const info = NODE_TYPES[node.type];
    const isCurrent = run.currentNodeId === node.id;
    const isReachable = reachable.has(node.id);
    const isVisited = visited.has(node.id);
    const cls = [
      'map-node', `node-${node.type}`,
      isCurrent ? 'current' : '', isReachable ? 'reachable' : '',
      isVisited && !isCurrent ? 'visited' : '',
      !isReachable && !isVisited && !isCurrent ? 'locked' : '',
    ].join(' ');
    const tip = `${info.label} — ${info.desc}${isReachable ? ' (click to travel)' : ''}`;
    return `<button class="${cls}" style="left:${p.x}px;top:${p.y}px"
      data-action="map-node" data-id="${node.id}" ${isReachable ? '' : 'disabled'}
      data-tip="${esc(tip)}"><span class="node-icon">${isVisited && !isCurrent ? '✓' : info.icon}</span></button>`;
  }).join('');
  const legend = Object.entries(NODE_TYPES).map(([type, info]) =>
    `<div class="legend-row"><span class="legend-icon node-${type}">${info.icon}</span>
     <div><b>${info.label}</b><div class="legend-desc">${info.desc}</div></div></div>`,
  ).join('');
  const prompt = run.currentNodeId === null
    ? 'Choose where to enter the garden.'
    : 'Choose your next path, gardener.';
  return `
  <div class="screen map-screen">
    ${topBarHtml(app)}
    <div class="map-wrap">
      <div class="map-board" style="width:${W}px;height:${H}px">
        <svg class="map-edges" width="${W}" height="${H}">${edges}</svg>
        ${nodes}
        <div class="map-start-label">🌱 garden gate</div>
      </div>
      <aside class="map-side panel">
        <h2>The Garden Path</h2>
        <p class="map-prompt">${prompt}</p>
        ${legend}
        <div class="map-tip">Elites and the Queen guard relics. Greenhouses heal or
        upgrade. Every path reaches the crown — the question is what shape
        you're in when you get there.</div>
      </aside>
    </div>
  </div>`;
}

export function combatHtml(app) {
  const run = app.run;
  const state = app.combat;
  const selected = app.selectedCard;
  const targeting = selected !== null && selected !== undefined;

  const enemies = state.enemies.map((enemy, i) => {
    if (enemy.hp <= 0) return `<div class="enemy dead" data-enemy="${i}"></div>`;
    const def = ENEMIES[enemy.defId];
    const intent = intentInfo(enemy.intent, enemy);
    const scale = def.scale || 1;
    return `
    <div class="enemy ${targeting ? 'targetable' : ''}" data-action="enemy" data-idx="${i}" data-enemy="${i}">
      <div class="intent ${intent.cls}" data-tip="${esc(intent.tip)}">
        <span class="intent-icon">${intent.icon}</span>${intent.label ? `<span class="intent-num">${intent.label}</span>` : ''}
      </div>
      <div class="enemy-art" style="width:${Math.round(190 * scale)}px;height:${Math.round(200 * scale)}px">
        ${enemySvg(enemy.defId, `e${i}`)}
      </div>
      <div class="actor-name">${esc(enemy.name)}${def.elite ? ' <span class="elite-tag">ELITE</span>' : ''}${def.boss ? ' <span class="boss-tag">BOSS</span>' : ''}</div>
      ${hpBar(enemy.hp, enemy.maxHp)}
      ${statusChips(enemy)}
    </div>`;
  }).join('');

  const handCount = state.hand.length;
  const hand = state.hand.map((inst, i) => {
    const def = cardDef(inst);
    const affordable = def.cost === 'X' ? state.energy > 0 : def.cost <= state.energy;
    const mid = (handCount - 1) / 2;
    const rot = (i - mid) * 4.2;
    const lift = Math.abs(i - mid) * Math.abs(i - mid) * 3.2;
    const isSel = selected === i;
    return `
    <div class="hand-slot ${isSel ? 'selected' : ''} ${affordable ? '' : 'unaffordable'}"
      style="transform: rotate(${rot}deg) translateY(${lift}px); z-index:${isSel ? 40 : 10 + i}">
      ${cardHtml(inst, {
        cls: 'hand-card',
        unaffordable: !affordable,
        attrs: `data-action="card" data-idx="${i}" data-tip="${esc(def.name)} — click to ${def.target === 'enemy' ? 'aim, then click an enemy' : 'play'} (key ${i + 1})"`,
      })}
      <div class="key-hint">${i + 1}</div>
    </div>`;
  }).join('');

  const logLines = state.log.slice(-6).map((l) => `<div>${esc(l)}</div>`).join('');
  const energyPips = Array.from({ length: Math.max(state.maxEnergy + state.energyPerTurn, state.energy) }, (_, i) =>
    `<span class="pip ${i < state.energy ? 'full' : ''}"></span>`).join('');

  return `
  <div class="screen combat-screen ${targeting ? 'targeting' : ''}">
    ${topBarHtml(app)}
    <div class="battlefield">
      <div class="player-side" data-enemy="player">
        <div class="player-art">${gardenerSvg()}</div>
        <div class="actor-name">The Gardener</div>
        ${hpBar(run.hp, run.maxHp)}
        ${statusChips(state.player, true)}
      </div>
      <div class="combat-log panel">${logLines}</div>
      <div class="enemies">${enemies}</div>
      ${targeting ? '<div class="target-banner">Choose a target — click an enemy (Esc to cancel)</div>' : ''}
    </div>
    <div class="combat-bottom">
      <div class="pile-col">
        <button class="pile draw-pile" data-action="pile" data-pile="draw"
          data-tip="Draw pile — ${state.drawPile.length} cards. Click to view.">
          <span class="pile-icon">🃏</span><span class="pile-count">${state.drawPile.length}</span>
        </button>
        <div class="pile-label">Draw</div>
      </div>
      <div class="energy-orb" data-tip="Sunlight — spent to play cards, refills each turn">
        <div class="energy-num">${state.energy}<span class="energy-max">/${state.maxEnergy + state.energyPerTurn}</span></div>
        <div class="energy-pips">${energyPips}</div>
        <div class="energy-label">☀ Sunlight</div>
      </div>
      <div class="hand">${hand || '<div class="hand-empty">No cards in hand</div>'}</div>
      <div class="right-controls">
        <button class="end-turn-btn" data-action="end-turn" ${state.over ? 'disabled' : ''}
          data-tip="End your turn (E). Enemies act on their intents.">End Turn ⏭</button>
        <div class="pile-row">
          <div class="pile-col">
            <button class="pile discard-pile" data-action="pile" data-pile="discard"
              data-tip="Discard pile — ${state.discardPile.length} cards. Click to view.">
              <span class="pile-icon">🂡</span><span class="pile-count">${state.discardPile.length}</span>
            </button>
            <div class="pile-label">Discard</div>
          </div>
          <div class="pile-col">
            <button class="pile exhaust-pile" data-action="pile" data-pile="exhaust"
              data-tip="Exhaust pile — ${state.exhaustPile.length} cards spent for this combat.">
              <span class="pile-icon">🍂</span><span class="pile-count">${state.exhaustPile.length}</span>
            </button>
            <div class="pile-label">Exhaust</div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

export function rewardHtml(app) {
  const r = app.reward;
  const cards = r.cards.map((inst, i) => `
    <div class="reward-card-wrap">
      ${cardHtml(inst, { cls: 'reward-card', attrs: `data-action="reward-card" data-idx="${i}"` })}
    </div>`).join('');
  const extras = [
    r.gold ? `<span class="reward-extra">🪙 +${r.gold} gold</span>` : '',
    r.relic ? `<span class="reward-extra" data-tip="${esc(RELICS[r.relic].desc)}">${RELICS[r.relic].icon} ${esc(RELICS[r.relic].name)}</span>` : '',
    r.potion ? `<span class="reward-extra" data-tip="${esc(POTIONS[r.potion].desc)}">${POTIONS[r.potion].icon} ${esc(POTIONS[r.potion].name)}</span>` : '',
    r.healed ? `<span class="reward-extra">❤ healed ${r.healed} HP</span>` : '',
  ].join('');
  return `
  <div class="screen reward-screen">
    ${topBarHtml(app)}
    <div class="center-panel panel reward-panel">
      <h2>${r.title || '🌼 The Path Clears'}</h2>
      <div class="reward-extras">${extras}</div>
      <p class="panel-sub">Choose a card to graft into your deck — or skip and keep it lean.</p>
      <div class="reward-cards">${cards}</div>
      <button class="big-btn" data-action="reward-skip">Skip card</button>
    </div>
  </div>`;
}

export function shopHtml(app) {
  const run = app.run;
  const shop = app.shop;
  const cardItems = shop.cards.map((item, i) => `
    <div class="shop-item ${item.sold ? 'sold' : ''}">
      ${cardHtml(item.inst, { cls: 'shop-card' })}
      <button class="price-btn" data-action="shop-card" data-idx="${i}"
        ${item.sold || run.gold < item.price ? 'disabled' : ''}>
        ${item.sold ? 'Sold' : `🪙 ${item.price}`}</button>
    </div>`).join('');
  const relicItem = shop.relic ? `
    <div class="shop-special ${shop.relic.sold ? 'sold' : ''}">
      <div class="shop-special-icon">${RELICS[shop.relic.id].icon}</div>
      <div class="shop-special-name">${esc(RELICS[shop.relic.id].name)}</div>
      <div class="shop-special-desc">${esc(RELICS[shop.relic.id].desc)}</div>
      <button class="price-btn" data-action="shop-relic"
        ${shop.relic.sold || run.gold < shop.relic.price ? 'disabled' : ''}>
        ${shop.relic.sold ? 'Sold' : `🪙 ${shop.relic.price}`}</button>
    </div>` : '';
  const potionItem = shop.potion ? `
    <div class="shop-special ${shop.potion.sold ? 'sold' : ''}">
      <div class="shop-special-icon">${POTIONS[shop.potion.id].icon}</div>
      <div class="shop-special-name">${esc(POTIONS[shop.potion.id].name)}</div>
      <div class="shop-special-desc">${esc(POTIONS[shop.potion.id].desc)}</div>
      <button class="price-btn" data-action="shop-potion"
        ${shop.potion.sold || run.gold < shop.potion.price || run.potions.length >= 3 ? 'disabled' : ''}>
        ${shop.potion.sold ? 'Sold' : run.potions.length >= 3 ? 'Slots full' : `🪙 ${shop.potion.price}`}</button>
    </div>` : '';
  return `
  <div class="screen shop-screen">
    ${topBarHtml(app)}
    <div class="center-panel panel shop-panel">
      <h2>🪴 The Potting Shed</h2>
      <p class="panel-sub">“Mind the thorns, dear. Everything's fresh-cut.” &nbsp;·&nbsp; You have <b class="gold-text">🪙 ${run.gold}</b></p>
      <div class="shop-cards">${cardItems}</div>
      <div class="shop-specials">
        ${relicItem}${potionItem}
        <div class="shop-special ${shop.removed ? 'sold' : ''}">
          <div class="shop-special-icon">♻</div>
          <div class="shop-special-name">Compost a Card</div>
          <div class="shop-special-desc">Remove one card from your deck, forever.</div>
          <button class="price-btn" data-action="shop-remove"
            ${shop.removed || run.gold < shop.removePrice ? 'disabled' : ''}>
            ${shop.removed ? 'Done' : `🪙 ${shop.removePrice}`}</button>
        </div>
      </div>
      <button class="big-btn primary" data-action="leave">Back to the Path →</button>
    </div>
  </div>`;
}

export function restHtml(app) {
  const run = app.run;
  const healAmt = Math.floor(run.maxHp * (run.relics.includes('moonpetal') ? 0.5 : 0.3));
  const canUpgrade = run.deck.some((c) => !c.up);
  return `
  <div class="screen rest-screen">
    ${topBarHtml(app)}
    <div class="center-panel panel rest-panel">
      <h2>⛺ The Greenhouse</h2>
      <p class="panel-sub">Warm glass, wet earth, a kettle on the little stove.
      The gears outside sound very far away. Choose one:</p>
      <div class="rest-options">
        <button class="rest-option" data-action="rest-heal">
          <div class="rest-icon">❤</div>
          <div class="rest-name">Rest</div>
          <div class="rest-desc">Heal ${healAmt} HP (${run.hp} → ${Math.min(run.maxHp, run.hp + healAmt)} of ${run.maxHp})</div>
        </button>
        <button class="rest-option" data-action="rest-upgrade" ${canUpgrade ? '' : 'disabled'}>
          <div class="rest-icon">🔨</div>
          <div class="rest-name">Sharpen &amp; Graft</div>
          <div class="rest-desc">Upgrade a card in your deck (+). Stronger forever.</div>
        </button>
      </div>
      <button class="small-btn ghost" data-action="leave">Leave without resting</button>
    </div>
  </div>`;
}

export function eventHtml(app) {
  const ev = app.event;
  const body = ev.result
    ? `<p class="event-text">${ev.result}</p>
       <button class="big-btn primary" data-action="leave">Continue →</button>`
    : `<p class="event-text">${ev.text}</p>
       <div class="event-choices">${ev.choices.map((c, i) => `
         <button class="event-choice" data-action="event-choice" data-idx="${i}" ${c.disabled ? 'disabled' : ''}>
           <b>${c.label}</b><span>${c.desc}</span>
         </button>`).join('')}
       </div>`;
  return `
  <div class="screen event-screen">
    ${topBarHtml(app)}
    <div class="center-panel panel event-panel">
      <div class="event-icon">${ev.icon}</div>
      <h2>${esc(ev.title)}</h2>
      ${body}
    </div>
  </div>`;
}

export function treasureHtml(app) {
  const t = app.treasure;
  const relic = t.relic ? RELICS[t.relic] : null;
  return `
  <div class="screen treasure-screen">
    ${topBarHtml(app)}
    <div class="center-panel panel treasure-panel">
      <h2>🎁 Buried in the Mulch</h2>
      <div class="chest">${t.opened ? '📭' : '🧰'}</div>
      ${t.opened
        ? `<p class="panel-sub">You found <b>${relic ? `${relic.icon} ${esc(relic.name)}` : '🪙 gold'}</b>
           ${relic ? `— ${esc(relic.desc)}` : ''} ${t.gold ? `and 🪙 ${t.gold} gold.` : ''}</p>
           <button class="big-btn primary" data-action="leave">Continue →</button>`
        : `<p class="panel-sub">A brass-bound chest, half-swallowed by roots. Something inside ticks, gently.</p>
           <button class="big-btn primary" data-action="treasure-open">Open it</button>`}
    </div>
  </div>`;
}

export function endHtml(app) {
  const run = app.run;
  const won = app.screen === 'victory';
  const s = run.stats;
  const score = s.kills * 25 + s.floors * 100 + run.gold + (won ? 500 : 0) + Math.max(0, run.hp) * 2;
  return `
  <div class="screen end-screen">
    <div class="center-panel panel end-panel">
      <div class="end-icon">${won ? '👑' : '🍂'}</div>
      <h2 class="${won ? 'victory-title' : 'defeat-title'}">${won ? 'The Garden Breathes Again' : 'Composted'}</h2>
      <p class="panel-sub">${won
        ? 'The Rust Queen\u2019s key turns one last time, then stills. Hedges unclench. Somewhere, a brass beetle takes a nap. Verdigris is a garden again — and you are still its gardener.'
        : 'The hedges close over the path. But seeds are patient, gardener, and spring always files a second attempt.'}</p>
      <div class="end-stats">
        <div><span>${s.floors}</span><label>floors cleared</label></div>
        <div><span>${s.kills}</span><label>beasts pruned</label></div>
        <div><span>${s.cardsPlayed}</span><label>cards played</label></div>
        <div><span>${run.deck.length}</span><label>cards in deck</label></div>
        <div><span>${run.relics.length}</span><label>relics found</label></div>
        <div><span>${score}</span><label>score</label></div>
      </div>
      <div class="end-seed">seed ${esc(run.seed)}</div>
      <div class="end-actions">
        <button class="big-btn primary" data-action="start">🌱 New Run</button>
        <button class="big-btn" data-action="to-title">Title Screen</button>
      </div>
    </div>
  </div>`;
}

// ---------------------------------------------------------------- modals
export function modalHtml(app) {
  const modal = app.modal;
  if (!modal) return '';
  if (modal.kind === 'help') {
    return `
    <div class="modal-backdrop" data-action="close-modal">
      <div class="modal panel help-modal" data-stop="1">
        <h2>📖 How to Play</h2>
        <div class="help-cols">
          <div>
            <h3>The Run</h3>
            <p>Climb 8 floors of branching paths to the <b>Rust Queen</b>. Battles earn gold
            and a choice of 1 of 3 cards. Elites guard <b>relics</b>. Greenhouses heal or
            upgrade. The Potting Shed sells cards — and composts the ones you regret.</p>
            <h3>Combat</h3>
            <p>Each turn: <b>3 ☀ Sunlight</b>, draw <b>5 cards</b>. Click a card to play it;
            attacks then ask you to click a target. Unplayed cards are discarded.
            Enemy <b>intent bubbles</b> show exactly what they'll do next — plan around them.</p>
          </div>
          <div>
            <h3>Statuses</h3>
            <ul class="help-list">
              <li>🛡 <b>Bark</b> — block; absorbs damage, resets each turn.</li>
              <li>💔 <b>Exposed</b> — takes 50% more attack damage.</li>
              <li>🥀 <b>Wilted</b> — deals 25% less attack damage.</li>
              <li>🍯 <b>Sap</b> — poison; drains HP at turn start, ticks down.</li>
              <li>💪 <b>Strength</b> / 🍃 <b>Dexterity</b> — +damage / +Bark per card.</li>
              <li>🌵 <b>Thorns</b> — attackers hurt themselves. 🌱 <b>Regrowth</b> — heal per turn.</li>
            </ul>
            <h3>Keys</h3>
            <p><b>1–9</b> play card · <b>E</b>/Space end turn · <b>D</b> deck · <b>M</b> mute · <b>Esc</b> cancel/close</p>
          </div>
        </div>
        <button class="big-btn primary" data-action="close-modal">Back to the Garden</button>
      </div>
    </div>`;
  }
  const titles = {
    draw: '🂠 Draw Pile', discard: '🂡 Discard Pile', exhaust: '🍂 Exhaust Pile',
    deck: '🂡 Your Deck', upgrade: '🔨 Choose a card to upgrade',
    remove: '♻ Choose a card to compost away',
  };
  const cards = modal.cards || [];
  const sorted = cards.slice().sort((a, b) => {
    const da = cardDef(a), db = cardDef(b);
    const order = { attack: 0, skill: 1, power: 2 };
    return order[da.type] - order[db.type] || da.name.localeCompare(db.name);
  });
  const grid = sorted.map((inst) => {
    const selectable = (modal.kind === 'upgrade' && !inst.up) || modal.kind === 'remove';
    return `<div class="modal-card-wrap ${selectable ? 'selectable' : ''} ${modal.kind === 'upgrade' && inst.up ? 'dimmed' : ''}">
      ${miniCardHtml(inst, selectable
        ? { attrs: `data-action="modal-pick" data-uid="${inst.uid}"` } : {})}
    </div>`;
  }).join('');
  return `
  <div class="modal-backdrop" data-action="close-modal">
    <div class="modal panel pile-modal" data-stop="1">
      <h2>${titles[modal.kind] || 'Cards'} <span class="modal-count">${cards.length} cards</span></h2>
      <div class="modal-grid">${grid || '<p class="panel-sub">Empty.</p>'}</div>
      <button class="big-btn" data-action="close-modal">Close (Esc)</button>
    </div>
  </div>`;
}
