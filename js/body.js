const BASE = `
    <circle cx="60" cy="16" r="10"/>
    <rect x="55.5" y="24" width="9" height="9" rx="3"/>
    <path d="M40 34 Q60 29 80 34 L82 56 Q76 76 74 88 Q84 100 84 110 L36 110 Q36 100 46 88 Q44 76 38 56 Z"/>
    <path d="M38 35 Q28 38 28 52 L26 84 L22 114 L29 116 L33 86 L38 60 Z"/>
    <path d="M82 35 Q92 38 92 52 L94 84 L98 114 L91 116 L87 86 L82 60 Z"/>
    <path d="M36 106 L84 106 Q88 124 80 150 L76 198 L66 198 L62 136 L60 128 L58 136 L54 198 L44 198 L40 150 Q32 124 36 106 Z"/>`;

const FRONT = {
  base: BASE,
  zones: {
    deltAnt: `<ellipse cx="42" cy="39" rx="5" ry="6"/><ellipse cx="78" cy="39" rx="5" ry="6"/>`,
    deltLat: `<ellipse cx="34" cy="43" rx="4" ry="7"/><ellipse cx="86" cy="43" rx="4" ry="7"/>`,
    pecs: `<path d="M45 44 Q52 41 58 43 L58 56 Q50 58 45 53 Z"/><path d="M75 44 Q68 41 62 43 L62 56 Q70 58 75 53 Z"/>`,
    biceps: `<ellipse cx="31" cy="62" rx="4" ry="10"/><ellipse cx="89" cy="62" rx="4" ry="10"/>`,
    abdos: `<rect x="53" y="60" width="14" height="30" rx="5"/>`,
    obliques: `<ellipse cx="47" cy="76" rx="4" ry="10"/><ellipse cx="73" cy="76" rx="4" ry="10"/>`,
    quadriceps: `<ellipse cx="49" cy="140" rx="8" ry="20"/><ellipse cx="71" cy="140" rx="8" ry="20"/>`,
    adducteurs: `<ellipse cx="57" cy="131" rx="2.8" ry="12"/><ellipse cx="63" cy="131" rx="2.8" ry="12"/>`,
    flechisseurs: `<ellipse cx="50" cy="111" rx="6" ry="4.5"/><ellipse cx="70" cy="111" rx="6" ry="4.5"/>`,
    mollets: `<ellipse cx="49" cy="178" rx="4" ry="12"/><ellipse cx="71" cy="178" rx="4" ry="12"/>`
  }
};

const BACK = {
  base: BASE,
  zones: {
    trapezes: `<path d="M54 30 L66 30 L76 36 L66 48 L60 52 L54 48 L44 36 Z"/>`,
    deltPost: `<ellipse cx="41" cy="40" rx="5" ry="6"/><ellipse cx="79" cy="40" rx="5" ry="6"/>`,
    deltLat: `<ellipse cx="34" cy="44" rx="4" ry="7"/><ellipse cx="86" cy="44" rx="4" ry="7"/>`,
    dosMilieu: `<rect x="53" y="50" width="14" height="22" rx="4"/>`,
    dorsaux: `<path d="M42 48 L53 54 L54 80 L47 84 L41 62 Z"/><path d="M78 48 L67 54 L66 80 L73 84 L79 62 Z"/>`,
    lombaires: `<rect x="54" y="82" width="12" height="14" rx="4"/>`,
    triceps: `<ellipse cx="31" cy="62" rx="4" ry="10"/><ellipse cx="89" cy="62" rx="4" ry="10"/>`,
    moyenFessier: `<ellipse cx="44" cy="107" rx="6" ry="5"/><ellipse cx="76" cy="107" rx="6" ry="5"/>`,
    fessiers: `<ellipse cx="51" cy="118" rx="10" ry="10"/><ellipse cx="69" cy="118" rx="10" ry="10"/>`,
    ischios: `<ellipse cx="50" cy="150" rx="7.5" ry="18"/><ellipse cx="70" cy="150" rx="7.5" ry="18"/>`,
    mollets: `<ellipse cx="49" cy="178" rx="5" ry="12"/><ellipse cx="71" cy="178" rx="5" ry="12"/>`
  }
};

function figure(def, primary, secondary, dx, label) {
  const z = Object.entries(def.zones).map(([k, svg]) => {
    const cls = primary.includes(k) ? 'z-main' : secondary.includes(k) ? 'z-sec' : 'z-off';
    return `<g class="${cls}">${svg}</g>`;
  }).join('');
  return `<g transform="translate(${dx},0)"><g class="z-body">${def.base}</g>${z}<text x="60" y="212" text-anchor="middle">${label}</text></g>`;
}

export function bodySvg(primary, secondary) {
  return `<svg class="body" viewBox="0 0 250 220" role="img" aria-label="Muscles travaillés">
    ${figure(FRONT, primary, secondary, 0, 'Face')}
    ${figure(BACK, primary, secondary, 130, 'Dos')}
  </svg>`;
}
