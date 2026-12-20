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
    <picture><source srcset="${u('assets/passage.webp')}" type="image/webp">
      <img src="${u('assets/hero.svg')}" alt="" fetchpriority="high" width="1536" height="1024">
    </picture>
    <div class="wrap"><div class="passage-copy">
      <p class="eyebrow">Independent product studio</p>
      <h1>Build for a world<br>without <em>limits.</em></h1>
      <p class="intro-line">Mongwoi Labs builds open learning platforms and creative tools for people who teach themselves.</p>
      <div class="actions">
        <a class="button" href="${u('academy/')}">Explore the academy ${arrow()}</a>
        <a class="button outline" href="${u('products/')}">All products</a>
      </div>
    </div></div>
  </section>`;

  function feature(p){
    return `<article class="show-item">
      <a class="project-view" href="${u('products/'+p.id+'/')}" aria-label="About ${esc(p.name)}">${preview(p)}</a>
      <div class="show-title"><h3><a href="${u('products/'+p.id+'/')}">${esc(p.name)}</a></h3>
        <a class="open-app" href="${p.url}" aria-label="Open ${esc(p.name)}" title="Open project">${arrow(true)}</a>
      </div>
      <p>${esc(p.description)}</p>
    </article>`;
  }
  const featured = `<section class="wrap highlights" aria-labelledby="featured">
    <div class="show-head">
      <h2 id="featured">Selected work</h2>
      <div class="paging" hidden>
        <button type="button" aria-label="Previous projects" aria-controls="showcase">${arrow()}</button>
        <button type="button" aria-label="Next projects" aria-controls="showcase">${arrow()}</button>
      </div>
    </div>
    <div class="show-grid" id="showcase">${['origin','german','praxis','lantern','finalora','hub'].map(id=>feature(byId(id))).join('')}</div>
    <span class="sr-only" id="project-status" role="status"></span>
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
