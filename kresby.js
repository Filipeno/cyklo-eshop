// Kresby dílů: jedna sada, stejná tloušťka čar a barvy z proměnných v CSS.
const kruh = (r, f, s = '', w = 0, x = 100, y = 100) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s || 'none'}" stroke-width="${w}"/>`;
const T = 'var(--ink)', A = 'var(--ram)', S = 'var(--ocel)', L = 'var(--svetla)';
function zuby(x, y, r, n, h) {
  let d = '';
  for (let i = 0; i < n; i++) [[-.42, 0], [-.16, h], [.16, h], [.42, 0]].forEach(([o, p], j) => {
    const a = (i + o) / n * Math.PI * 2; d += (d ? 'L' : 'M') + (x + Math.cos(a) * (r + p)).toFixed(1) + ' ' + (y + Math.sin(a) * (r + p)).toFixed(1);
  });
  return d + 'Z';
}
const paprsky = (x, y, r1, r2, n, w, c = T) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return `<line x1="${(x + Math.cos(a) * r1).toFixed(1)}" y1="${(y + Math.sin(a) * r1).toFixed(1)}" x2="${(x + Math.cos(a) * r2).toFixed(1)}" y2="${(y + Math.sin(a) * r2).toFixed(1)}" stroke="${c}" stroke-width="${w}"/>`; }).join('');
const KRESBY = {
  plaste: p => {
    const bok = p.barva === 'hneda' ? '#B98A54' : S;
    const vz = { hruby: `<path d="${zuby(100, 100, 82, 44, 7)}" fill="${T}"/>`, jemny: `<path d="${zuby(100, 100, 84, 90, 3)}" fill="${T}"/>`, hladky: kruh(86, T), uzky: kruh(82, T) }[p.vzor];
    return vz + kruh(70, 'none', bok, p.vzor === 'hladky' ? 3 : p.vzor === 'uzky' ? 0 : 8) + kruh(p.vzor === 'uzky' ? 72 : 63, 'var(--podklad)') + kruh(p.vzor === 'uzky' ? 72 : 63, 'none', T, 3);
  },
  duse: p => kruh(76, 'none', T, 15) + kruh(76, 'none', S, 2) + (p.id === 'duse-auto' ? `<path d="M100 32v16" stroke="${T}" stroke-width="13"/><path d="M100 46v13" stroke="${A}" stroke-width="15"/>` : `<path d="M100 32v26" stroke="${S}" stroke-width="7"/><path d="M100 54v12" stroke="${A}" stroke-width="9"/>`),
  retezy: p => {
    let o = ''; const n = 22, b = i => { const t = i / n * Math.PI * 2; return [100 + Math.cos(t) * 78, 100 + Math.sin(t) * 46 + Math.cos(t * 2) * 12]; };
    for (let i = 0; i < n; i++) { const [a, c] = b(i), [d, e] = b(i + 1); o += `<line x1="${a}" y1="${c}" x2="${d}" y2="${e}" stroke="${i === 4 ? A : i % 2 ? T : S}" stroke-width="${(i % 2 ? 15 : 10) + (p.barva === 'jeden' ? 4 : 0)}" stroke-linecap="round"/>`; }
    for (let i = 0; i < n; i++) { const [a, c] = b(i); o += kruh(2.8, 'var(--podklad)', '', 0, a, c); } return o;
  },
  kazety: p => {
    const k = { 'kazeta-kopec': [84, 72, 60, 49, 39, 30], 'kazeta-vrchol': [88, 74, 61, 50, 40, 31], vicekolecko: [62, 54, 46, 38, 30] }[p.id] || [68, 60, 52, 44, 36, 28];
    return k.map((r, i) => `<path d="${zuby(100, 100, r, Math.round(r / 2.1), 5)}" fill="${i % 2 ? S : T}"/>` + kruh(r - 5, i % 2 ? T : S)).join('') + kruh(19, 'var(--podklad)') + (p.id === 'vicekolecko' ? kruh(14, 'none', A, 4) + kruh(8, 'none', A, 2) : `<path d="${zuby(100, 100, 15, 9, 4)}" fill="none" stroke="${A}" stroke-width="3"/>`);
  },
  brzdy: p => p.id === 'spalky-v' ? [66, 122].map(y => `<path d="M26 ${y - 14}q74 -16 148 0v26q-74 -16 -148 0z" fill="${T}"/><path d="M52 ${y - 16}v18M76 ${y - 20}v18M124 ${y - 20}v18M148 ${y - 16}v18" stroke="${S}" stroke-width="3"/><rect x="94" y="${y - 44}" width="12" height="24" fill="${S}"/><rect x="88" y="${y - 36}" width="24" height="9" rx="2" fill="${A}"/>`).join('') : [52, 108].map((x, i) => `<g transform="translate(${x} 38)${i ? ' translate(40 0) scale(-1 1)' : ''}"><path d="M8 0h24v26l10 16v58q0 16-16 16H6q-10 0-10-12V44L8 26z" fill="${S}"/><path d="M4 48h30v46q0 12-12 12H4z" fill="${p.id === 'desticky-sjezd' ? A : T}"/>${kruh(4.5, 'var(--podklad)', '', 0, 20, 13)}</g>`).join('') + `<path d="M84 168q16-22 32 0" fill="none" stroke="${T}" stroke-width="4"/>`,
  pedaly: () => `<rect x="150" y="93" width="38" height="14" fill="${S}"/><path d="M34 48h100l18 18v68l-18 18H34L20 136V64z" fill="${T}"/><path d="M50 66h32v24H50zM50 110h32v24H50zM100 66h30v24h-30zM100 110h30v24h-30z" fill="var(--podklad)"/>` + [[34, 60], [34, 140], [91, 56], [91, 144], [140, 62], [140, 138]].map(([x, y]) => kruh(4, A, '', 0, x, y)).join(''),
  sedla: () => `<path d="M50 118q40 28 104-4" fill="none" stroke="${S}" stroke-width="6"/><path d="M70 122l12 18h28l14-20" fill="none" stroke="${S}" stroke-width="6"/><path d="M14 74q2-20 26-18 40 6 78 6 40-4 62 6 12 8 0 16-26 6-50 12-34 22-78 24-36 0-38-46z" fill="${T}"/><path d="M36 74q50 10 124 2" fill="none" stroke="${A}" stroke-width="4"/>`,
  gripy: p => p.id === 'omotavka' ? [[70, 78], [130, 122]].map(([x, y]) => kruh(44, T, '', 0, x, y) + [34, 25, 16].map(r => kruh(r, 'none', S, 2.5, x, y)).join('') + kruh(9, A, '', 0, x, y)).join('') + `<path d="M70 122h62" stroke="${T}" stroke-width="6"/>` : [58, 112].map(y => `<g transform="rotate(-14 100 100)"><rect x="24" y="${y}" width="142" height="30" rx="6" fill="${T}"/>${Array.from({ length: 11 }, (_, i) => `<line x1="${50 + i * 9}" y1="${y + 5}" x2="${44 + i * 9}" y2="${y + 25}" stroke="${S}" stroke-width="2.5"/>`).join('')}<rect x="158" y="${y - 3}" width="16" height="36" rx="3" fill="${A}"/></g>`).join(''),
  svetla: p => p.vzor === 'zadni' ? `<rect x="62" y="30" width="76" height="134" rx="24" fill="${T}"/><rect x="74" y="44" width="52" height="92" rx="14" fill="#C62F36"/>${[62, 78, 94, 110].map(y => `<path d="M80 ${y}h40" stroke="#F1A3A3" stroke-width="5"/>`).join('')}<rect x="92" y="144" width="16" height="8" rx="4" fill="${S}"/>`
    : `<path d="M36 66h84l32-12v84l-32-12H36q-12 0-12-12V78q0-12 12-12z" fill="${T}"/><rect x="152" y="50" width="16" height="92" rx="7" fill="${L}" stroke="${T}" stroke-width="4"/><path d="M58 126h36v14q0 16-18 16t-18-16z" fill="${S}"/><rect x="52" y="76" width="30" height="9" rx="4.5" fill="${A}"/><path d="M96 78v36M106 78v36" stroke="${S}" stroke-width="3"/>`,
  brasny: () => `<path d="M46 58h108l12 104q0 12-12 12H46q-12 0-12-12z" fill="${A}"/><path d="M42 40h116v24H42z" fill="${T}"/><path d="M66 40V28q34-14 68 0v12" fill="none" stroke="${T}" stroke-width="6"/><path d="M100 64v44" stroke="${T}" stroke-width="7"/><rect x="88" y="100" width="24" height="16" rx="3" fill="${S}"/><path d="M48 142h104" stroke="${L}" stroke-width="7"/>`,
  lahve: () => `<path d="M86 14h28v18H86z" fill="${T}"/><path d="M70 32h60l6 22H64z" fill="${T}"/><path d="M62 56h76v36q-10 10 0 22v60q0 12-12 12H74q-12 0-12-12v-60q10-12 0-22z" fill="${A}"/><path d="M74 128h52M74 142h34" stroke="${T}" stroke-width="5"/>`,
  helmy: () => `<path d="M18 116q-2-74 78-78 66 0 82 62l4 20-26 6q-60-12-138-10z" fill="${A}"/><path d="M58 52q-14 24-14 62M92 42q-12 30-10 72M126 48q-2 30 0 68" fill="none" stroke="${T}" stroke-width="13" stroke-linecap="round"/><path d="M150 112l44 10-4 12-46-8z" fill="${T}"/><path d="M46 118l34 52 42-50M80 170l10 12" fill="none" stroke="${T}" stroke-width="5"/>`,
  zamky: () => `<path d="M56 122V76a44 44 0 0 1 88 0v46" fill="none" stroke="${S}" stroke-width="17"/><rect x="32" y="116" width="136" height="42" rx="10" fill="${T}"/><rect x="32" y="116" width="26" height="42" rx="10" fill="${A}"/>${kruh(8, S, '', 0, 100, 137)}<path d="M100 133v9" stroke="${T}" stroke-width="3"/>`,
  hustilky: () => `<rect x="62" y="16" width="76" height="13" rx="6" fill="${T}"/><path d="M100 28v42" stroke="${S}" stroke-width="7"/><rect x="87" y="62" width="26" height="94" fill="${A}"/><path d="M56 172q44-30 88 0z" fill="${T}"/><path d="M113 146c50 6 56-40 44-84" fill="none" stroke="${T}" stroke-width="5"/><rect x="149" y="42" width="15" height="24" rx="3" fill="${S}"/>${kruh(19, 'var(--podklad)', T, 5, 100, 138)}<path d="M100 138l8-9" stroke="${T}" stroke-width="3"/>`,
  naradi: () => `<g stroke-linecap="round" fill="none" stroke="${S}" stroke-width="9"><path d="M66 84V26h20"/><path d="M134 84V40h22"/><path d="M66 118v50h-22"/><path d="M134 118v36"/></g><rect x="42" y="76" width="116" height="50" rx="15" fill="${T}"/><rect x="54" y="92" width="92" height="18" rx="9" fill="${A}"/>${kruh(6, S, '', 0, 62, 101)}${kruh(6, S, '', 0, 138, 101)}`
};
const kresba = p => `<svg class="kresba" viewBox="0 0 200 200" aria-hidden="true">${KRESBY[p.kat](p)}</svg>`;

function kolo() {
  const W = (x, id) => `<g data-dil="${id}">${kruh(143, 'none', T, 13, x, 340)}</g>` + `<g data-dil="duse">${kruh(133, 'none', S, 5, x, 340)}</g>` + paprsky(x, 340, 14, 131, 28, 1.3, S);
  return `<svg class="kolo" viewBox="20 20 860 480" aria-hidden="true">
  <path d="M30 490h840" stroke="${S}" stroke-width="3"/>
  ${W(200, 'plaste')}${W(700, 'plaste')}
  <g data-dil="duse"><path d="M795 245l-24 24" stroke="${T}" stroke-width="7"/></g>
  <g data-dil="brzdy"><path d="${zuby(700, 340, 36, 24, 4)}" fill="${S}"/>${kruh(24, 'var(--podklad)', T, 3, 700, 340)}</g>
  <path d="M410 356l-42 -72" stroke="${S}" stroke-width="12" stroke-linecap="round"/><rect x="330" y="271" width="66" height="15" rx="4" fill="${S}"/>
  <path d="M120 176h234M140 178l60 160M250 178l-50 160" fill="none" stroke="${T}" stroke-width="6"/>
  <g data-dil="brasny"><path d="M108 186h114l10 96q0 10-10 10H112q-12 0-12-10z" fill="${T}"/><path d="M108 186h114v18H107z" fill="${S}"/><path d="M112 262h108" stroke="${L}" stroke-width="6"/></g>
  <g fill="none" stroke="${A}" stroke-linejoin="round" stroke-linecap="round"><path d="M200 340L357 178M200 340L410 356" stroke-width="10"/><path d="M410 356L350 142M357 170L604 158M410 356L618 206" stroke-width="17"/><path d="M598 132L622 212" stroke-width="21"/><path d="M622 214q18 58 78 126" stroke-width="13"/></g>
  <g data-dil="kazety"><path d="${zuby(200, 340, 33, 18, 5)}" fill="${T}"/>${kruh(25, S, T, 3, 200, 340)}${kruh(9, T, '', 0, 200, 340)}</g>
  <g data-dil="retezy"><path d="M198 304L408 308M206 398L412 402" stroke="${T}" stroke-width="6" stroke-dasharray="7 3"/><path d="M206 372l8 26" stroke="${T}" stroke-width="9"/>${kruh(10, S, T, 3, 206, 396)}</g>
  <path d="${zuby(410, 356, 44, 30, 5)}" fill="${T}"/>${kruh(33, 'var(--podklad)', '', 0, 410, 356)}${paprsky(410, 356, 0, 38, 5, 9)}${kruh(12, S, T, 3, 410, 356)}
  <path d="M410 356l42 72" stroke="${T}" stroke-width="12" stroke-linecap="round"/><g data-dil="pedaly"><rect x="424" y="426" width="66" height="15" rx="4" fill="${T}"/></g>
  <path d="M350 142l-12-44" stroke="${T}" stroke-width="11"/>
  <g data-dil="sedla"><path d="M276 82q4-14 24-11 50 8 104 9 10 6-2 12-34 4-60 16-60 6-66-26z" fill="${T}"/></g>
  <g data-dil="svetla"><rect x="325" y="112" width="14" height="26" rx="4" fill="#C62F36"/><path d="M596 118h18" stroke="${S}" stroke-width="9"/><path d="M612 108h30l14-7v34l-14-7h-30z" fill="${T}"/><rect x="655" y="99" width="8" height="38" rx="3" fill="${L}" stroke="${T}" stroke-width="2"/></g>
  <path d="M598 132l-8-32 30-4" fill="none" stroke="${T}" stroke-width="12" stroke-linejoin="round"/>
  <g data-dil="gripy"><path d="M622 96L540 88" stroke="${T}" stroke-width="15" stroke-linecap="round"/><path d="M606 104l-34 28" stroke="${S}" stroke-width="6" stroke-linecap="round"/></g>
  <g data-dil="lahve"><g transform="translate(514 281) rotate(-35.8)"><rect x="-40" y="-38" width="74" height="27" rx="5" fill="${T}"/><rect x="34" y="-33" width="14" height="17" rx="3" fill="${S}"/><path d="M-44 -30v20h56M-14 -40v30" fill="none" stroke="${S}" stroke-width="4"/></g></g>
  </svg>`;
}
