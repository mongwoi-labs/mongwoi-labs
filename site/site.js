(()=>{
'use strict';
const root=document.documentElement;
const theme=document.querySelector('.theme');
if(theme){
  try{const saved=localStorage.getItem('mongwoi:theme:v1');if(['dark','light'].includes(saved))root.dataset.theme=saved}catch{}
  const sync=()=>{theme.setAttribute('aria-label','Switch to '+(root.dataset.theme==='dark'?'light':'dark')+' theme');theme.setAttribute('aria-pressed',String(root.dataset.theme==='dark'));theme.textContent=root.dataset.theme==='dark'?'☀':'◐'};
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
  search.value=params.get('q')||'';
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