(()=>{
'use strict';
const root=document.documentElement;
const theme=document.querySelector('.theme');
if(theme){
  try{const saved=localStorage.getItem('mongwoi:theme:v1');if(['dark','light'].includes(saved))root.dataset.theme=saved}catch{}
  const sync=()=>{
    const dark=root.dataset.theme==='dark';
    theme.setAttribute('aria-label','Switch to '+(dark?'light':'dark')+' theme');
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    for(const [key,value] of Object.entries({width:'19',height:'19',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(key,value);
    const parts=dark?[['circle',{cx:'12',cy:'12',r:'4'}],['path',{d:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5'}]]:[['path',{d:'M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z'}]];
    for(const [tag,attributes] of parts){const part=document.createElementNS(ns,tag);for(const [key,value] of Object.entries(attributes))part.setAttribute(key,value);svg.append(part)}
    theme.replaceChildren(svg);
  };
  theme.hidden=false;sync();
  theme.addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('mongwoi:theme:v1',root.dataset.theme)}catch{}sync()});
}
const menu=document.querySelector('.menu-toggle'),nav=document.getElementById('main-nav');
if(menu&&nav){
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
  const params=new URLSearchParams(location.search);
  if(buttons.some(b=>b.dataset.filter===params.get('field')))field=params.get('field');
  search.maxLength=256;
  search.value=(params.get('q')||'').slice(0,256);
  const render=()=>{
    const query=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.filter===field));
    let n=0;
    for(const c of cards){c.hidden=!(field==='all'||c.dataset.group===field)||!query.every(q=>c.dataset.search.includes(q));if(!c.hidden)n++}
    count.textContent=n+' project'+(n===1?'':'s');empty.hidden=n!==0;reset.hidden=field==='all'&&!query.length;
    try{const url=new URL(location.href);if(field==='all')url.searchParams.delete('field');else url.searchParams.set('field',field);if(search.value.trim())url.searchParams.set('q',search.value.trim());else url.searchParams.delete('q');history.replaceState(null,'',url)}catch{}
  };
  filters.addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(b){field=b.dataset.filter;render()}});
  search.addEventListener('input',render);
  const clear=()=>{field='all';search.value='';render();search.focus()};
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
for (const link of document.querySelectorAll('.project-view')) {
  link.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const box = link.getBoundingClientRect();
    link.style.setProperty('--rx', (0.5 - (event.clientY-box.top)/box.height)*24+'deg');
    link.style.setProperty('--ry', ((event.clientX-box.left)/box.width-0.5)*32+'deg');
  });
}

// Browser-level copy deterrence: protects ordinary interactions, not downloaded HTML or OS screenshots.
(() => {
  const notice=document.getElementById('content-protection-status');
  if(!notice)return;
  let timer;
  function announce(text){clearTimeout(timer);notice.hidden=false;notice.textContent=text;timer=setTimeout(()=>{notice.hidden=true;notice.textContent=''},4000)}
  const editable=element=>element instanceof Element&&element.closest('input,textarea,[contenteditable]:not([contenteditable="false"])');
  function editing(event){
    if(editable(event.target))return true;
    if(event.target===document||event.target===document.body)return !!editable(document.activeElement);
    return false;
  }
  const message='Portfolio content is protected. Please share the page link instead.';
  document.addEventListener('selectstart',event=>{
    if(!editing(event))event.preventDefault();
  },true);
  document.addEventListener('copy',event=>{
    if(editing(event))return;
    event.preventDefault();announce(message);
  },true);
  document.addEventListener('dragstart',event=>{
    if(editing(event))return;
    if(event.target instanceof HTMLImageElement||(window.getSelection()&&!window.getSelection().isCollapsed)){
      event.preventDefault();announce(message);
    }
  },true);
  document.addEventListener('keydown',event=>{
    if(!editing(event)&&((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='c'||event.ctrlKey&&event.key==='Insert')){
      event.preventDefault();announce(message);
    }
    if(event.key==='PrintScreen'){event.preventDefault();announce('Please respect original content rights. System screenshots cannot be controlled by a website.')}
  },true);
})();
