// A deterministic, layered relief. Every contour is drawn from the same
// height function as its ridge, so the gold edges follow the terrain.
export function landscape(){
  let seed=107;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const {sin,cos}=Math;
  let scene=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 380" preserveAspectRatio="none">
  <defs>
    <radialGradient id="sky" cx="72%" cy="70%" r="64%">
      <stop stop-color="#db9861"/><stop offset=".21" stop-color="#40646a"/>
      <stop offset=".47" stop-color="#10404a"/><stop offset="1" stop-color="#061628"/>
    </radialGradient>
    <linearGradient id="shade"><stop stop-color="#041326" stop-opacity=".89"/><stop offset=".32" stop-color="#07172c" stop-opacity=".84"/><stop offset=".65" stop-color="#061628" stop-opacity="0"/></linearGradient>
  </defs><rect width="1600" height="380" fill="url(#sky)"/>`;
  for(let i=0;i<310;i++){
    scene+=`<circle cx="${Math.floor(random()*1600)}" cy="${Math.floor(random()*300)}" r="${(.3+random()**4*1.3).toFixed(1)}" fill="#fff4d0" opacity="${(.18+random()*.65).toFixed(2)}"/>`;
  }
  const tones=['#53696c','#33545c','#214351','#103342','#0b2335','#061425'];
  for(const [k,tone] of tones.entries()){
    let line='';
    for(let x=0;x<=1600;x+=4){
      const distance=Math.abs(x-1140)/460;
      const slope=Math.min(1,distance);
      const ridge=sin(x*.009+k*1.7)*35+cos(x*.024+k*2)*14+sin(x*.058+k)*6+random()*4;
      const y=262+k*23-slope*(106-k*10+ridge)+sin(x*.019+k)*8;
      line+=(x?' L':'M')+x+' '+Math.round(y);
    }
    scene+=`<path d="${line} V380 H0Z" fill="${tone}"/><path d="${line}" fill="none" stroke="#ffda96" stroke-opacity=".45" stroke-width=".8"/>`;
  }
  return scene+'<rect width="1600" height="380" fill="url(#shade)"/></svg>';
}
