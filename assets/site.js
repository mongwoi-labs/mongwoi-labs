(()=>{
'use strict';
const root=document.documentElement;
const theme=document.querySelector('.theme');
if(theme){
  try{const saved=localStorage.getItem('mongwoi:theme:v1');if(['dark','light'].includes(saved))root.dataset.theme=saved}catch{}
  const sync=()=>{
    const dark=root.dataset.theme==='dark';
    theme.setAttribute('aria-label','Switch to '+(dark?'light':'dark')+' theme');
    document.querySelector('meta[name=theme-color]').content=dark?'#060e21':'#faf9f6';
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
    if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = link.getBoundingClientRect();
    link.style.setProperty('--rx', (0.5 - (event.clientY-box.top)/box.height)*12+'deg');
    link.style.setProperty('--ry', ((event.clientX-box.left)/box.width-0.5)*16+'deg');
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

(() => {
  const canvas = document.querySelector('.vista canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const button = document.querySelector('.motion');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI} = Math;
  const lowPower = navigator.connection?.saveData || navigator.hardwareConcurrency <= 2;
  let paused=motion.matches || lowPower, visible=false, frame, last, t=0, w, h;
  const tau=2*PI;
  function circle(x,y,r){
    ctx.beginPath();ctx.arc(x,y,r,0,tau);
  }
  function gradient(paint,colors){
    colors.forEach((color,i)=>paint.addColorStop(i/(colors.length-1),color));
    return paint;
  }
  // Trace one current around the outer circle and back along the S seam.
  // Offset contours taper toward the tip, like the grain of polished stone.
  function current(jade){
    ctx.save();
    if(jade) ctx.rotate(PI);
    ctx.beginPath();
    ctx.arc(0,0,100,-PI/2,PI/2);
    ctx.arc(0,50,50,PI/2,3*PI/2);
    ctx.arc(0,-50,50,PI/2,-PI/2,true);
    ctx.closePath();
    ctx.fillStyle=gradient(ctx.createLinearGradient(-55,65,89,-70),jade
      ?['#9cfbe1','#28858b','#073948','#031c2e','#156570']
      :['#fff9d4','#f4c176','#b26731','#fbd48d','#fff8d7']);
    ctx.fill();
    ctx.lineWidth=1.3;ctx.strokeStyle='#ffe4ad';ctx.stroke();
    ctx.clip();
    for(let i=1;i<=42;i++){
      const q=i/43;
      ctx.beginPath();
      ctx.moveTo(0,-100);
      ctx.bezierCurveTo(91+q*32,-90,45+q*97,14,0,50+q*50);
      ctx.bezierCurveTo(-q*65,50+q*50,-q*65,50-q*50,0,50-q*50);
      ctx.strokeStyle=jade?'#a2f7e9':'#fff2c6';
      ctx.globalAlpha=.14+.2*(.5+.5*sin(i*.6+t*.8));
      ctx.lineWidth=i%7===0?1.05:.45;ctx.stroke();
    }
    ctx.globalAlpha=1;
    // The seed of each side carries the other side's colour.
    circle(0,50,17);
    ctx.fillStyle=gradient(ctx.createRadialGradient(-5,44,1,0,50,17),jade
      ?['#fffdeb','#ffd688','#ac6028']:['#76ebd2','#176071','#031b29']);
    ctx.shadowColor='#031523aa';ctx.shadowBlur=6;ctx.fill();ctx.shadowBlur=0;
    ctx.strokeStyle='#fff1be';ctx.lineWidth=1;ctx.stroke();
    ctx.restore();
  }
  function draw(){
    const small=w<=700;
    const radius=small?44:Math.min(h*.344,w*.137);
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.translate(small?w/2:w/2+Math.min(w,1480)*.215,small?h-62:h*.485);
    ctx.scale(radius/100,radius/100);
    circle(0,0,153);
    ctx.fillStyle=gradient(ctx.createRadialGradient(0,0,85,0,0,153),['#fff2b28a','#ffcc6e20','#ffcf7000']);
    ctx.fill();
    ctx.strokeStyle='#ffe3a7ad';
    for(const r of [105,116,119]){
      circle(0,0,r);ctx.lineWidth=r===116?1:.5;ctx.stroke();
    }
    for(let i=0;i<96;i++){
      const angle=i*tau/96;
      const r=i%8===0?109:113;
      ctx.beginPath();ctx.moveTo(r*cos(angle),r*sin(angle));ctx.lineTo(116*cos(angle),116*sin(angle));ctx.stroke();
    }
    ctx.rotate(.58+t*.105);
    current(false);
    current(true);
    for(const side of [-1,1]){
      circle(0,119*side,3.5);
      ctx.fillStyle=side===1?'#ffdc8d':'#9affee';ctx.fill();
    }
    ctx.restore();
  }
  new ResizeObserver(()=>{
    w=canvas.clientWidth;h=canvas.clientHeight;
    const ratio=Math.min(devicePixelRatio,2);
    canvas.width=w*ratio;canvas.height=h*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    draw();
  }).observe(canvas);
  function tick(now){
    if(now-last>=32){
      t+=Math.min(64,now-last)/1000;last=now;draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    button.hidden=false;
    button.setAttribute('aria-label',paused?'Play animation':'Pause animation');
    if(visible && !document.hidden && !paused){last=performance.now();frame=requestAnimationFrame(tick)}
  }
  button.onclick=()=>{paused=!paused;sync()};
  motion.onchange=()=>{paused=motion.matches || lowPower;sync()};
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
})();

// AGORA orbital artwork, shared with the MIT-licensed workspace.
;(() => {
const canvas = document.querySelector('[data-agora-globe]');
if (!canvas || !canvas.getContext('2d') || !window.ResizeObserver || !window.IntersectionObserver) return;
const stop = document.querySelector('[data-agora-motion]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !reduced.matches;
let cleanup;
function display() {
  if (cleanup) cleanup();
  cleanup = orbit(canvas,playing,true);
  stop.hidden = reduced.matches;
  stop.textContent = playing ? 'Pause motion' : 'Resume motion';
}
reduced.addEventListener('change', () => {playing = !reduced.matches; display()});
stop.addEventListener('click', () => {playing = !playing; display()});
display();
// Project a woven sphere from latitude curves. Only visible canvases schedule frames.
function orbit(canvas, motion, light) {
    const ctx = canvas.getContext('2d');
    if (!ctx)
        return () => { };
    const c = ctx;
    let dx = 0, dy = 0, tx = 0, ty = 0, raf = 0, last = 0, visible = false, turn = 0;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const weak = (navigator.hardwareConcurrency || 4) <= 2;
    const { sin, cos, PI } = Math;
    const tau = PI * 2;
    const bands = weak ? 32 : 56, steps = weak ? 52 : 96;
    const lines = Array.from({ length: bands + 1 }, (_, k) => {
        const lat = (k / bands - 0.5) * 3.06;
        return Array.from({ length: steps + 1 }, (_, i) => {
            const a = (tau * i) / steps;
            const alt = lat + cos(lat) * (0.24 * sin(a * 2 + lat * 4) + 0.075 * sin(a * 5 - lat * 3));
            return [cos(a) * cos(alt), sin(alt), sin(a) * cos(alt)];
        });
    });
    function draw() {
        const w = canvas.width, h = canvas.height;
        if (!w || !h)
            return;
        const r = Math.min(w / 3.95, h / 2.41);
        c.clearRect(0, 0, w, h);
        c.save();
        c.translate(w * 0.5, h * 0.51);
        c.scale(r, r);
        const angle = 0.66 + dx + turn, ca = cos(angle), sa = sin(angle), tilt = 0.2 + dy;
        const ct = cos(tilt), st = sin(tilt);
        const glow = (x, y, radius, col) => {
            const g = c.createRadialGradient(x, y, 0, x, y, radius);
            g.addColorStop(0, col);
            g.addColorStop(1, 'transparent');
            c.fillStyle = g;
            c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
        };
        glow(-0.15, 0, 1.57, 'rgba(117,76,255,.48)');
        glow(0.52, -0.41, 1.11, 'rgba(63,232,204,.23)');
        c.save();
        c.rotate(-0.24 + dy * 0.28);
        function ring(a, start, color) {
            c.beginPath();
            c.ellipse(0, 0, a, 0.25 * a, 0, start, start + PI);
            c.strokeStyle = color;
            c.lineWidth = 0.006;
            c.stroke();
        }
        for (let i = 0; i < 3; i++)
            ring(1.54 + i * 0.19, PI, ['#9984f777', '#f3d18a99', '#8889ff55'][i]);
        const body = c.createRadialGradient(0.53, -0.68, 0.035, 0, 0, 1.02);
        ['#37998e', '#333b75', '#141333', '#342956'].forEach((color, i) => body.addColorStop([0, 0.48, 0.87, 1][i], color));
        c.beginPath();
        c.arc(0, 0, 1, 0, tau);
        c.fillStyle = body;
        c.fill();
        c.strokeStyle = '#d0cdffaa';
        c.lineWidth = 0.009;
        c.stroke();
        const silk = c.createLinearGradient(-0.7, 0.8, 0.6, -0.84);
        ['#e1acff', '#ad93ff', '#7267ed', '#a9d3ff', '#7ffade'].forEach((col, i) => silk.addColorStop(i / 4, col));
        c.globalCompositeOperation = 'lighter';
        for (const [i, band] of lines.entries()) {
            c.lineWidth = i % 7 === 0 ? 0.009 : 0.0055;
            c.strokeStyle = i % 14 === 0 ? '#f4c877' : silk;
            c.beginPath();
            let linked = false;
            for (const [x, y, z] of band) {
                const az = sa * x + ca * z, depth = az * ct + st * y;
                if (depth < -0.01) {
                    linked = false;
                    continue;
                }
                const px = ca * x - sa * z, py = ct * y - st * az;
                if (linked)
                    c.lineTo(px, py);
                else
                    c.moveTo(px, py);
                linked = true;
            }
            c.globalAlpha = i % 7 === 0 ? 0.86 : 0.58;
            c.stroke();
        }
        c.globalAlpha = 1;
        for (let i = 0; i < 3; i++) {
            const a = 1.54 + i * 0.19;
            ring(a, 0, ['#beaffe88', '#e4c992bb', '#cdd5ff55'][i]);
            const t = [0.23, 2.66, 1.84][i] + turn * (i === 1 ? -0.47 : 0.42);
            const x = cos(t) * a, y = sin(t) * 0.25 * a;
            if (y < 0 && x * x + y * y < 1)
                continue;
            const color = ['#62eeca', '#f6c569', '#be9cff'][i];
            glow(x, y, 0.17, color);
            c.beginPath();
            c.arc(x, y, 0.034, 0, tau);
            c.fillStyle = color;
            c.fill();
        }
        glow(0.67, -0.71, 0.15, '#78f3dc');
        glow(-0.83, 0.54, 0.17, '#c6a1ff');
        c.restore();
        c.restore();
    }
    function animate(t) {
        if (!visible || document.hidden || reduce.matches || !motion || weak)
            return;
        if (t - last >= 40) {
            turn += Math.min(t - last, 80) * 0.000105;
            last = t;
            dx += (tx - dx) * 0.12;
            dy += (ty - dy) * 0.12;
            draw();
        }
        raf = requestAnimationFrame(animate);
    }
    function start() {
        cancelAnimationFrame(raf);
        draw();
        animate(performance.now());
    }
    function pointer(e) {
        if (!light)
            return;
        const rect = canvas.getBoundingClientRect();
        tx = ((e.clientX - rect.left) / rect.width - 0.5) * 1.5;
        ty = ((e.clientY - rect.top) / rect.height - 0.5) * 0.92;
    }
    function reset() {
        tx = 0;
        ty = 0;
    }
    const size = new ResizeObserver(() => {
        const ratio = Math.min(devicePixelRatio, 1.8);
        canvas.width = Math.floor(canvas.clientWidth * ratio);
        canvas.height = Math.floor(canvas.clientHeight * ratio);
        draw();
    });
    const watch = new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        start();
    });
    size.observe(canvas);
    watch.observe(canvas);
    canvas.addEventListener('pointermove', pointer);
    canvas.addEventListener('pointerleave', reset);
    document.addEventListener('visibilitychange', start);
    reduce.addEventListener('change', start);
    return () => {
        size.disconnect();
        watch.disconnect();
        cancelAnimationFrame(raf);
        document.removeEventListener('visibilitychange', start);
        reduce.removeEventListener('change', start);
        canvas.removeEventListener('pointermove', pointer);
        canvas.removeEventListener('pointerleave', reset);
    };
}
})();
