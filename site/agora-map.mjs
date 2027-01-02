// The illustration uses the same three roles as a new board in the web app.
const roles = [
  ['Find sources', 'M6 0a6 6 0 1 0-12 0 6 6 0 0 0 12 0ZM4.5 4.5 10 10'],
  ['Write a draft', 'M-8 4 4-8l4 4L-4 8l-5 1 1-5ZM1-5l4 4M2 8h7'],
  ['Review', 'M-8 0l5 5L7-5']
];

export function agentMap(u) {
  const routes=roles.map(([label,path],i)=>{
    const y=78+126*i;
    const line='M297 204H326C381 204 341 '+y+' 398 '+y+'H428';
    return `<g class="ag-role ag-role-${i}">
      <path class="ag-wire" d="${line}"/>
      <path class="ag-signal" pathLength="100" d="${line}"/>
      <g transform="translate(420 ${y-30})">
        <rect class="ag-node" width="186" height="60" rx="13"/>
        <path class="ag-role-icon" transform="translate(28 30)" d="${path}"/>
        <text x="53" y="36">${label}</text>
      </g>
    </g>`;
  }).join('');
  return `<figure class="ag-map" data-agora-map>
    <svg class="ag-circuit" viewBox="0 0 620 408" fill="none" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="AGORA routes one brief to three agents to find sources, write a draft and review it.">
      <path class="ag-wire" d="M98 204H180"/>
      <path class="ag-signal ag-input" pathLength="100" d="M98 204H180"/>
      <g transform="translate(11 174)">
        <rect class="ag-node" width="103" height="60" rx="13"/>
        <path class="ag-role-icon" d="M17 23h16M17 30h16M17 37h10"/>
        <text x="45" y="36">Brief</text>
      </g>
      ${routes}
      <g class="ag-stack">
        <rect x="163" y="132" width="144" height="144" rx="34" class="ag-sheet ag-back"/>
        <rect x="163" y="132" width="144" height="144" rx="34" class="ag-sheet ag-middle"/>
        <rect x="163" y="132" width="144" height="144" rx="34" class="ag-sheet ag-front"/>
        <image href="${u('assets/releases/agora.svg')}" x="181" y="149" width="108" height="108"/>
      </g>
      <path class="ag-index" d="M160 84h15m-7.5-7.5v15M293 84h15m-7.5-7.5v15M160 324h15m-7.5-7.5v15M293 324h15m-7.5-7.5v15"/>
    </svg>
    <figcaption><span>One brief · Three roles</span>
      <button type="button" hidden data-agora-motion>Pause motion</button>
    </figcaption>
  </figure>`;
}
