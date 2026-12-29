import {products} from './products.mjs';

// Only the free academy is published. Product records cannot supply destinations.
const hubUrl='https://mongwoi-labs.github.io/Tohkkhui-Learning-Hub/';
const hubSections=['#paths','#library','#study-studio'];
export const journeys = [
  {id:'hub',goal:'Free academy',title:'Learn at your own pace',
    text:'Choose a subject, find a free course or book, then set aside time to study. TOHKHHUI Learning Hub brings all three steps together.',
    topics:['Choose a path','Resource library','Study studio']},
  {id:'origin', goal:'Explore ideas', title:'Think from first principles',
    text:'Start with a question. Work through a guided lesson, then see how it connects to another discipline.',
    topics:["Choose a course", "Explore knowledge", "Origin Frontier"]},
  {id:'german', goal:'Learn German', title:'Practise a new language',
    text:'Choose your level, listen to a phrase and recall it aloud. Test yourself with a timed practice exam.',
    topics:["Choose a level", "Practise vocabulary", "Mock exams"]},
  {id:'praxis', goal:'Build skills', title:'Take on a work assignment',
    text:'Pick an apprenticeship track, follow a simulated brief and produce a piece of work you can review.',
    topics:["Choose a track", "Mission lab", "Project Studio"]},
  {id:'lantern', goal:'Read books', title:'Read an open textbook',
    text:'Study a full edition online or keep its PDF. Save a reading position in your browser and return to it later.',
    topics:["Browse books", "Open Data Structures", "Study Desk"]}
];
const byId = id=>products.find(p=>p.id===id);
export const arrow = (diagonal=false)=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(diagonal?'M5 19 19 5M6 5h13v13':'M3 12h18m-7-7 7 7-7 7')+'"/></svg>';
export const clock = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
export function showcase({u,esc}){
  // Declarative dialog commands also work without scripts in supporting browsers.
  const soon = '<span class="availability">'+clock+'Coming soon</span>';
  const status = (p,action=false) => p.id==='hub'
    ? '<span class="availability available">'+(action?'Open free academy':'Free academy')+arrow(true)+'</span>'
    : soon;
  const trigger = (p,body,cl='preview-button',label=p.name,topicIndex=null) => {
    if(p.id==='hub'){
      const section=topicIndex===null?'':hubSections[topicIndex];
      if(section===undefined)throw Error('Unrecognized academy section');
      return `<a href="${hubUrl}${section}" class="${cl} hub-link" rel="noopener noreferrer" aria-label="${esc(label)} · Open free academy">${body}</a>`;
    }
    return `<button type="button" class="${cl}" data-product="${p.id}" aria-label="${esc(label)} · Coming soon" aria-haspopup="dialog" commandfor="notice-${p.id}" command="show-modal">${body}</button>`;
  };
  function notices(body){
    return products.filter(p=>body.includes('data-product="'+p.id+'"')).map(p=>
      `<dialog class="notice" id="notice-${p.id}" aria-labelledby="title-${p.id}" aria-describedby="info-${p.id}">
        <div class="notice-inner">
          <div class="notice-sky">
            <img src="${u('assets/logo-tm.svg')}" alt="" width="34" height="34">
            <span>Mongwoi Labs</span>
            <form method="dialog"><button type="submit" aria-label="Close" class="dismiss"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg></button></form>
          </div>
          <div class="notice-copy">
            <h2 id="title-${p.id}">${soon}<span>${esc(p.name)}</span></h2>
            <div id="info-${p.id}"><p>${esc(p.description)}</p><p>We’re preparing this product for release. Updates will appear here.</p></div>
            <form method="dialog"><button class="button" autofocus>Got it</button></form>
          </div>
        </div>
      </dialog>`).join('');
  }
  const preview = p=>`<span class="screen" data-tone="${p.id}"><img src="${u('assets/previews/'+p.id+'.webp')}" alt="" loading="lazy" width="1040" height="641"></span>`;
  const hub=byId('hub');
  const launch=trigger(hub,'Open the free academy '+arrow(true),'button','TOHKHHUI Learning Hub · Open the free academy');
  const hero = `<section class="passage knowledge-horizon">
    <div class="vista" aria-hidden="true">
      <div class="terrain">
        <img width="1536" height="1024" fetchpriority="high" alt="" srcset="${u('assets/hills.webp')} 840w, ${u('assets/summit.webp')} 1536w" sizes="(max-width:700px) 95vw, 84vw" src="${u('assets/summit.webp')}">
        <canvas class="relief"></canvas>
      </div>
      <canvas class="sky"></canvas>
    </div>
    <div class="wrap"><div class="passage-copy">
      <p class="eyebrow"><svg viewBox="0 0 36 22" width="36" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M1 17h34M8 21h20M9 17a9 9 0 1 1 18 0M18 1v3M7 5l2 2M29 5l-2 2M1 12l3 1m28 0 3-1"/></svg>Independent technology studio</p>
      <h1>Tools for people<br>who teach<br><em>themselves.</em></h1>
      <p class="intro-line">Mongwoi Labs builds software for independent learning and creative work. Start with our free academy, choose a path and build something of your own.</p>
      <div class="actions">${launch}<a class="button outline" href="${u('products/')}">Explore our products ${arrow()}</a></div>
    </div></div>
    <button class="motion" hidden type="button" aria-label="Pause animation"></button>
  </section>`;

  function feature(p){
    return `<article class="show-item" data-tone="${p.id}">
      <div class="project-view">
        <span class="plinth"><span class="deck" aria-hidden="true"></span><img src="${u('assets/previews/'+p.id+'.webp')}" alt="" width="520" height="321" loading="lazy"></span>
      </div>
      <div class="show-title"><h3>${trigger(p,'<span class="product-name">'+esc(p.name)+'</span> '+status(p),'preview-button cover',p.name+(p.id==='hub'?' Free academy':''))}</h3></div>
      <p>${esc(p.description)}</p>
    </article>`;
  }
  const order=['hub','origin','german','praxis','lantern','finalora'];
  const ordered=[...order.map(byId),...products.filter(p=>!order.includes(p.id))];
  const featured = `<section class="wrap highlights" aria-labelledby="featured">
    <div class="show-head">
      <h2 id="featured">Our products <sup>${products.length}</sup></h2>
      <div class="display-mode" role="group" aria-label="Project layout" hidden>
        <button type="button" data-layout="diamonds" aria-controls="showcase" aria-pressed="true" aria-label="Gallery view" title="Gallery view">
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
    return entry?`<div class="starts">${entry.topics.map((topic,i)=>trigger(p,esc(topic),'topic-button',p.name+' · '+topic,i)).join('')}</div>`:'';
  };
  const spotlight=`<section class="wrap spotlight">
    <div><p class="kicker">Free academy</p><h2>TOHKHHUI<br><em>Learning Hub</em></h2>
      <p>Education Without Boundaries.</p>
      <p>Choose a subject, find a free book or course, then plan your next study session.</p>
      ${start(hub)}<a class="text-link" href="${u('academy/')}">Explore Academy ${arrow()}</a>
    </div>
    ${trigger(hub,'<img width="1140" height="760" src="'+u('assets/previews/hub.webp')+'" alt="TOHKHHUI Learning Hub with the geometric wolf and learning path controls">','exhibit')}
  </section>`;
  const invitation=`<section class="wrap invite"><p class="kicker">Build for a world without limits.</p><h2>What would you like to <em>learn?</em></h2><div class="actions">${launch}<a href="${u('collaborate/')}" class="button outline">Collaborate ${arrow()}</a></div></section>`;
  const academy = `<section class="wrap school">
    <p class="eyebrow">Mongwoi Labs™ Academy</p>
    <h1>What will you <em>learn?</em></h1>
    <p class="lede">Choose a goal to see what you can use today and what’s coming soon.</p>
    <div class="goals" role="group" aria-label="Learning goal" hidden>
      ${journeys.map(({id,goal})=>`<button type="button" data-goal="${id}" aria-controls="${id}">${goal}</button>`).join('')}
    </div>
    ${journeys.map(({id,title,text})=>{
      const p=byId(id);
      return `<article class="route-card" id="${id}">
        <div><p class="kicker">${esc(p.name)}</p>
          <h2>${title}</h2><p>${text}</p>${start(p)}
          ${trigger(p,status(p,true),"preview-button route-status")}
        </div>
        ${trigger(p,preview(p),"preview-image",p.name+" preview")}
      </article>`;
    }).join('')}
    <p class="study-note">TOHKHHUI Learning Hub is free to use. The other learning tools are coming soon.</p>
  </section>`;
  return {hero,spotlight,invitation,featured,academy,start,status,trigger,notices};
}
