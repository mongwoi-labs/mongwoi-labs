import {products} from './products.mjs';

// Routes point to public entry points on each independent application.
// The portfolio never needs access to a learner's account or progress.
export const journeys = [
  {id:'origin', goal:'Explore ideas', title:'Think from first principles',
    text:'Start with a question. Work through a guided lesson, then see how it connects to another discipline.',
    links:[['Choose a course','#academy'],['Explore knowledge','#knowledge'],['Origin Frontier','#frontier']]},
  {id:'german', goal:'Learn German', title:'Practise a new language',
    text:'Choose your level, listen to a phrase and recall it aloud. Test yourself with a timed practice exam.',
    links:[['Choose a level','courses/'],['Practise vocabulary','library/'],['Mock exams','certification/']]},
  {id:'praxis', goal:'Build skills', title:'Take on a work assignment',
    text:'Pick an apprenticeship track, follow a simulated brief and produce a piece of work you can review.',
    links:[['Choose a track','#curriculum'],['Mission lab','#lab'],['Project Studio','src/projects.html']]},
  {id:'lantern', goal:'Read books', title:'Read an open textbook',
    text:'Study a full edition online or keep its PDF. Save a reading position in your browser and return to it later.',
    links:[['Browse books','explore/'],['Open Data Structures','reading/data-structures/'],['Study Desk','shelf/']]},
  {id:'hub', goal:'Plan study', title:'Design your study path',
    text:'Find a learning path, collect resources around one topic and start a focused session in the study studio.',
    links:[['Choose a path','#paths'],['Resource library','#library'],['Study studio','#study-studio']]}
];
const byId = id=>products.find(p=>p.id===id);
export const arrow = (diagonal=false)=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(diagonal?'M5 19 19 5M6 5h13v13':'M3 12h18m-7-7 7 7-7 7')+'"/></svg>';
export function showcase({u,esc}){
  const preview = p=>`<span class="screen" style="--tint:${p.pale}"><img src="${u('assets/previews/'+p.id+'.webp')}" alt="" loading="lazy" width="1040" height="641"></span>`;
  const hero = `<section class="passage">
    <div class="wrap">
      <div class="passage-copy">
        <p class="eyebrow">Independent technology initiative</p>
        <h1>Build for a world<br>without <em>limits.</em></h1>
        <p class="intro-line">Building technology for a better human future.</p>
        <div class="actions">
          <a class="button" href="${u('academy/')}">Explore the academy ${arrow()}</a>
          <a class="button outline" href="${u('products/')}">All products</a>
        </div>
      </div>
      <div class="vista" aria-hidden="true">
        <picture><source srcset="${u('assets/passage.webp')}" type="image/webp">
          <img src="${u('assets/hero.svg')}" alt="" fetchpriority="high" width="1536" height="1024">
        </picture>
        <svg viewBox="0 0 600 300" fill="none" preserveAspectRatio="none">
          <path d="M208 0 58 150 208 300M247 0 97 150 247 300M155 0 305 150 155 300" stroke="currentColor" stroke-opacity=".5"/>
          <path d="M87 42Q87 74 60 74Q87 74 87 106Q87 74 114 74Q87 74 87 42M43 197Q43 213 29 213Q43 213 43 229Q43 213 57 213Q43 213 43 197" fill="currentColor"/>
        </svg>
      </div>
    </div>
  </section>`;

  function feature(p){
    return `<article class="show-item" style="--tint:${p.pale};--tone:${p.color}">
      <a class="project-view" href="${u('products/'+p.id+'/')}" aria-label="About ${esc(p.name)}">
        <span class="plinth"><img src="${u('assets/previews/'+p.id+'.webp')}" alt="" width="520" height="321" loading="lazy"></span>
      </a>
      <div class="show-title">
        <h3><a class="open-app" href="${p.url}" aria-label="Open ${esc(p.name)}">${esc(p.name)}&nbsp;${arrow(true)}</a></h3>
      </div>
      <p>${esc(p.description)}</p>
    </article>`;
  }
  const order=['origin','german','praxis','lantern','hub','finalora'];
  const ordered=[...order.map(byId),...products.filter(p=>!order.includes(p.id))];
  const featured = `<section class="wrap highlights" aria-labelledby="featured">
    <div class="show-head">
      <h2 id="featured">Projects <sup>${products.length}</sup></h2>
      <div class="display-mode" role="group" aria-label="Project layout" hidden>
        <button type="button" data-layout="diamonds" aria-controls="showcase" aria-pressed="true" aria-label="Diamond view" title="Diamond view">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 1 5 5-5 5-5-5Zm0 12 5 5-5 5-5-5ZM6 7l5 5-5 5-5-5Zm12 0 5 5-5 5-5-5Z"/></svg>
        </button>
        <button type="button" data-layout="rows" aria-controls="showcase" aria-pressed="false" aria-label="List view with descriptions" title="List view with descriptions">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3"/></svg>
        </button>
      </div>
    </div>
    <div class="show-grid" id="showcase" data-layout="diamonds">${ordered.map(feature).join('')}</div>
  </section>`;
  const start = p=>{
    const entry=journeys.find(item=>item.id===p.id);
    return entry?`<div class="starts">${entry.links.map(([label,path])=>`<a href="${esc(new URL(path,p.url).href)}">${esc(label)} ${arrow(true)}</a>`).join('')}</div>`:'';
  };
  const academy = `<section class="wrap school">
    <p class="eyebrow">Mongwoi Labs Academy</p>
    <h1>What will you <em>learn?</em></h1>
    <div class="goals" role="group" aria-label="Learning goal" hidden>
      ${journeys.map(({id,goal})=>`<button type="button" data-goal="${id}" aria-controls="${id}">${goal}</button>`).join('')}
    </div>
    ${journeys.map(({id,title,text})=>{
      const p=byId(id);
      return `<article class="route-card" id="${id}">
        <div><p class="kicker">${esc(p.name)}</p>
          <h2>${title}</h2><p>${text}</p>${start(p)}
          <a href="${u('products/'+id+'/')}" class="more-info">About this project ${arrow()}</a>
        </div>
        <a href="${p.url}" aria-label="Open ${esc(p.name)}">${preview(p)}</a>
      </article>`;
    }).join('')}
    <p class="study-note">Each project saves its own progress. Keep using the same browser to return to your work.</p>
  </section>`;
  return {hero,featured,academy,start};
}
