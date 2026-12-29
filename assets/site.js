(()=>{
'use strict';
const root=document.documentElement;
const theme=document.querySelector('.theme');
if(theme){
  try{const saved=localStorage.getItem('mongwoi:theme:v1');if(['dark','light'].includes(saved))root.dataset.theme=saved}catch{}
  const sync=()=>{
    const dark=root.dataset.theme==='dark';
    theme.setAttribute('aria-label','Switch to '+(dark?'light':'dark')+' theme');
    document.querySelector('meta[name=theme-color]').content=dark?'#080f15':'#f6f3ec';
    const icon=dark
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'
      : '<path d="M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z"/>';
    theme.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icon+'</svg>';
  };
  theme.hidden=false;sync();
  theme.addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('mongwoi:theme:v1',root.dataset.theme)}catch{}sync()});
}
const menu=document.querySelector('.menu-toggle'),nav=document.getElementById('main-nav');
if(menu&&nav){
  document.querySelector('.menu-fallback')?.remove();
  const mq=matchMedia('(max-width:700px)');
  const setOpen=open=>{nav.hidden=mq.matches&&!open;menu.setAttribute('aria-expanded',String(open));menu.querySelector('span').textContent=open?'−':'+'};
  const sync=()=>{menu.hidden=!mq.matches;setOpen(!mq.matches)};
  menu.addEventListener('click',()=>setOpen(menu.getAttribute('aria-expanded')!=='true'));
  nav.addEventListener('click',e=>{if(e.target.closest('a')&&mq.matches)setOpen(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mq.matches&&!nav.hidden){setOpen(false);menu.focus()}});
  mq.addEventListener('change',sync);sync();
}
const filters=document.querySelector('.filters'),tools=document.querySelector('.catalog-tools');
if(filters&&tools){
  filters.hidden=false;tools.hidden=false;
  const directory=document.getElementById('directory'),cards=[...directory.querySelectorAll('[data-group]')],count=document.getElementById('count'),search=document.getElementById('product-search'),reset=document.querySelector('.reset-filters'),empty=document.querySelector('.empty-state'),buttons=[...filters.querySelectorAll('[data-filter]')];
  let field='all';
  const restore=()=>{
  const params=new URLSearchParams(location.search);field='all';
  if(buttons.some(b=>b.dataset.filter===params.get('field')))field=params.get('field');
  search.value=params.get('q')||'';};restore();
  const render=(push=false)=>{
    const query=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.filter===field));
    let n=0;
    for(const c of cards){c.hidden=!(field==='all'||c.dataset.group===field)||!query.every(q=>c.dataset.search.includes(q));if(!c.hidden)n++}
    count.textContent=n+' project'+(n===1?'':'s');empty.hidden=n!==0;reset.hidden=field==='all'&&!query.length;
    try{const url=new URL(location.href);if(field==='all')url.searchParams.delete('field');else url.searchParams.set('field',field);if(search.value.trim())url.searchParams.set('q',search.value.trim());else url.searchParams.delete('q');if(url.href!==location.href)history[push?'pushState':'replaceState'](null,'',url)}catch{}
  };
  filters.addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(b){field=b.dataset.filter;render(true)}});
  search.addEventListener('input',()=>render());
  addEventListener('popstate',()=>{restore();render()});
  const clear=()=>{field='all';search.value='';render(true);search.focus()};
  reset.addEventListener('click',clear);document.querySelector('.reset-empty').addEventListener('click',clear);
  const views=[...tools.querySelectorAll('[data-view]')];let mode='grid';try{if(localStorage.getItem('mongwoi:catalog:v2')==='list')mode='list'}catch{}
  const view=m=>{directory.dataset.view=m;for(const b of views)b.setAttribute('aria-pressed',String(b.dataset.view===m));try{localStorage.setItem('mongwoi:catalog:v2',m)}catch{}};
  for(const b of views)b.addEventListener('click',()=>view(b.dataset.view));view(mode);render();
}
const map=document.querySelector('.map-select');
if(map){map.hidden=false;const bs=[...map.querySelectorAll('[data-map-field]')],details=[...document.querySelectorAll('.map-list details')];for(const b of bs)b.addEventListener('click',()=>{const target=details.find(d=>d.dataset.field===b.dataset.mapField);if(!target)return;for(const d of details)d.open=d===target;target.querySelector('summary').focus({preventScroll:true});target.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});for(const d of details)d.addEventListener('toggle',()=>{for(const b of bs)b.setAttribute('aria-pressed',String(details.some(x=>x.open&&x.dataset.field===b.dataset.mapField)))});}
})();
const show=document.getElementById('showcase');
if(show){
  const group=document.querySelector('.display-mode');
  const modes=[...group.querySelectorAll('button')];
  const key='mongwoi:showcase:v1';
  function render(mode){
    show.dataset.layout=mode;
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layout===mode)));
  }
  try{if(localStorage.getItem(key)==='rows')render('rows')}catch{}
  modes.forEach(b=>b.addEventListener('click',()=>{
    render(b.dataset.layout);
    try{localStorage.setItem(key,b.dataset.layout)}catch{}
  }));
  group.hidden=false;
}
const goals=document.querySelector('.goals');
if(goals){
  const choices=[...goals.querySelectorAll('button')];
  function choose(){
    const chosen=choices.find(b=>b.dataset.goal===location.hash.slice(1))||choices[0];
    for(const b of choices){
      b.setAttribute('aria-pressed',String(b===chosen));
      document.getElementById(b.dataset.goal).hidden=b!==chosen;
    }
  }
  goals.hidden=false;
  choices.forEach(b=>b.addEventListener('click',()=>{
    if(location.hash!=='#'+b.dataset.goal) history.pushState(null,'','#'+b.dataset.goal);
    choose();
  }));
  addEventListener('popstate',choose);
  choose();
}

// Tilt each display about its centre without moving the pointer target.
for (const link of document.querySelectorAll('.show-item')) {
  link.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const box = link.getBoundingClientRect();
    link.style.setProperty('--rx', (0.5 - (event.clientY-box.top)/box.height)*24+'deg');
    link.style.setProperty('--ry', ((event.clientX-box.left)/box.width-0.5)*32+'deg');
  });
}

// Product controls have no destinations. Keep the visitor on this exact page.
(() => {
  const focus = new WeakMap();
  document.addEventListener('click', event => {
    const target = event.target.closest('button[data-product]');
    if (!target) return;
    event.preventDefault();
    const notice = document.getElementById(target.getAttribute('commandfor'));
    if (!notice || typeof notice.showModal !== 'function') {
      window.alert(target.getAttribute('aria-label'));
      return;
    }
    if (notice.open) return;
    focus.set(notice, target);
    notice.showModal();
  });
  for (const notice of document.querySelectorAll('dialog.notice')) {
    notice.addEventListener('click', event => {
      if (event.target === notice) notice.close();
    });
    notice.addEventListener('close', () => {
      const button = focus.get(notice);
      if (button?.isConnected) button.focus({preventScroll:true});
      focus.delete(notice);
    });
  }
})();

// A shallow terrain mesh, viewed from a fixed origin. XY are image coordinates.
// The far peaks stay anchored while the path and nearby slopes move in perspective.
(() => {
  const scene = document.querySelector('.passage');
  if (!scene) return;
  const poster = scene.querySelector('.terrain img');
  const canvas = scene.querySelector('.relief');
  const sky = scene.querySelector('.sky');
  const toggle = scene.querySelector('.motion');
  const ctx = sky.getContext('2d');
  if (!ctx || !window.IntersectionObserver) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const economy = navigator.connection?.saveData || navigator.hardwareConcurrency <= 2;
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  let enabled = !reduced.matches && !economy;
  let visible = false, frame = 0, last = 0, time = 0;
  let x = 0, y = 0, tx = 0, ty = 0, draw, attempted = false;
  function terrain() {
    const gl = canvas.getContext('webgl',{alpha:true,antialias:false,failIfMajorPerformanceCaveat:true});
    if (!gl) return;
    canvas.addEventListener('webglcontextlost', () => {canvas.hidden=true;draw=null});
    const program=gl.createProgram();
    function shader(type,code) {
      const s=gl.createShader(type);
      gl.shaderSource(s,code);gl.compileShader(s);
      if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) return false;
      gl.attachShader(program,s);
      return true;
    }
    if (!shader(gl.VERTEX_SHADER,`
      attribute vec2 uv;
      uniform vec2 camera;
      varying vec2 coord;
      void main(){
        coord=uv;
        float d=abs(uv.x-.68);
        float slope=smoothstep(.32,.9,uv.y+d*.5);
        float ridge=smoothstep(.55,.69,uv.y+.3*(uv.x-.68));
        float z=.38*slope+.62*ridge;
        float w=1.45-.45*z;
        vec2 edge=smoothstep(vec2(0.),vec2(.07),min(uv,1.-uv));
        vec2 projected=(uv-.5)*vec2(2.,-2.)*w+camera*z*edge;
        gl_Position=vec4(projected,-.3*z,w);
      }`) || !shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec2 coord;
      uniform sampler2D surface;
      void main(){gl_FragColor=texture2D(surface,coord);}
    `)) return;
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
    gl.useProgram(program);
    const vertices=[];
    for(let j=0;j<48;j++) for(let i=0;i<72;i++){
      for(const [a,b] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]]) vertices.push((i+a)/72,(j+b)/48);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
    const uv=gl.getAttribLocation(program,'uv');
    gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(uv);
    const camera=gl.getUniformLocation(program,'camera');
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    let source;
    return (dx,dy)=>{
      if(source!==poster.currentSrc){
        if(!poster.complete||!poster.naturalWidth)return;
        source=poster.currentSrc;
        canvas.width=1536;canvas.height=1024;gl.viewport(0,0,1536,1024);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,poster);
        if(gl.getError()!==gl.NO_ERROR){canvas.hidden=true;draw=null;return}
      }
      gl.uniform2f(camera,dx*.014,-dy*.012);
      gl.drawArrays(gl.TRIANGLES,0,vertices.length/2);
    };
  }
  const reset=()=>{tx=ty=0};
  scene.addEventListener('pointermove',event=>{
    if(!visible||!enabled||economy||!fine.matches||event.pointerType!=='mouse')return;
    const rect=scene.getBoundingClientRect();
    tx=(event.clientX-rect.x)*2/rect.width-1;ty=(event.clientY-rect.y)*2/rect.height-1;
    if(!attempted&&poster.complete&&poster.naturalWidth){
      attempted=true;
      try {draw=terrain()} catch {canvas.hidden=true}
    }
  });
  scene.addEventListener('pointerleave',reset);
  sky.width=1080;sky.height=480;
  function step(now){
    frame=requestAnimationFrame(step);
    const moving=Math.abs(tx-x)+Math.abs(ty-y)>.001;
    if(moving&&draw){
      x+=(tx-x)*.12;y+=(ty-y)*.12;
      draw(x,y);
    }
    if(now-last<65)return;
    time+=Math.min(100,now-last)*.001;last=now;
    ctx.clearRect(0,0,1080,480);
    // Sparse wind-borne points of light in the valley.
    for(let i=0;i<24;i++){
      ctx.fillStyle='rgba(255,229,173,'+(.32+.29*Math.sin(i*15+time*.8))+')';
      ctx.beginPath();
      ctx.arc(440+(i*119.3+time*4)%620,460-(i*19.6+time*2)%160,.55+(i%4)*.27,0,Math.PI*2);
      ctx.fill();
    }
  }
  function sync(){
    cancelAnimationFrame(frame);
    toggle.setAttribute('aria-label',enabled?'Pause animation':'Play animation');
    if(visible&&enabled&&!document.hidden)frame=requestAnimationFrame(step);
    else{reset();x=y=0;canvas.style.opacity='0';ctx.clearRect(0,0,1080,480)}
    if(enabled&&visible&&!document.hidden)canvas.style.opacity='1';
  }
  toggle.hidden=false;
  toggle.addEventListener('click',()=>{enabled=!enabled;sync()});
  reduced.addEventListener('change',()=>{enabled=!reduced.matches&&!economy;sync()});
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(scene);
  sync();
})();
