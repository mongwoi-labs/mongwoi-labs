import {apk, published, version} from './agora-release.mjs';
// Public metadata is built at export time. Browsers and crawlers receive the
// same HTML, including the complete navigation and product availability.
import {products} from './products.mjs';
import {journeys} from './showcase.mjs';

const brand='Mongwoi Labs';
const founderName='Mongwoiching Marma';
const sections={
  'academy/':['Academy','CollectionPage'],
  'products/':['Products','CollectionPage'],
  'products/agora/':[`AGORA ${version}`,'ItemPage'],
  'why-we-build/':['Why we build','AboutPage'],
  'ecosystem/':['Disciplines','CollectionPage'],
  'about/':['About','AboutPage'],
  'collaborate/':['Collaborate','ContactPage'],
  'privacy/':['Privacy','WebPage']
};

function itemList(names) {
  return {
    '@type':'ItemList',
    numberOfItems:names.length,
    itemListElement:names.map((name,i)=>({'@type':'ListItem',position:i+1,name}))
  };
}

export function metadata({route,title,desc,indexable,origin,u,esc}) {
  const absolute=path=>origin+u(path);
  const home=absolute('');
  const canonical=absolute(route);
  const pageTitle=route ? title+' · Mongwoi Labs™' : 'Mongwoi Labs™ | '+title;
  const product=products.find(p=>route==='products/'+p.id+'/');
  const preview=route==='academy/'?products.find(p=>p.id==='hub'):product;
  const share=absolute(preview?'assets/previews/'+preview.id+'.webp':'assets/summit.webp');
  const imageAlt=preview?preview.name+' interface preview':'A sunlit mountain trail overlooking the valley at dawn, Mongwoi Labs';
  const organization={'@id':home+'#organization'};
  const website={'@id':home+'#website'};
  const person={'@id':absolute('about/')+'#founder'};
  const page={
    '@type':sections[route]?.[1]||'WebPage',
    '@id':canonical+'#webpage',name:pageTitle,url:canonical,
    description:desc,inLanguage:'en',isPartOf:website,publisher:organization,
    primaryImageOfPage:{'@type':'ImageObject',url:share,caption:imageAlt}
  };
  const graph=[
    {'@type':'Organization',...organization,name:brand,url:home,
      description:'An independent technology studio building software for independent learning and creative work.',
      logo:{'@type':'ImageObject',url:absolute('assets/logo-tm.svg'),width:1024,height:1024},
      founder:person},
    {'@type':'Person',...person,name:founderName,jobTitle:'Founder & Chief Product Architect',
      url:absolute('about/'),worksFor:organization,image:absolute('assets/profile.jpg'),
      sameAs:['https://bd.linkedin.com/in/m0ng']},
    {'@type':'WebSite',...website,name:brand,alternateName:'Mongwoi Labs™',url:home,
      inLanguage:'en',publisher:organization},
    page
  ];
  if(sections[route]) {
    const crumb={'@id':canonical+'#breadcrumbs'};
    page.breadcrumb=crumb;
    graph.push({'@type':'BreadcrumbList',...crumb,itemListElement:[
      {'@type':'ListItem',position:1,name:'Home',item:home},
      {'@type':'ListItem',position:2,name:sections[route][0],item:canonical}
    ]});
  }
  if(route==='products/agora/') page.mainEntity={
    '@type':'SoftwareApplication',name:'AGORA',softwareVersion:version,datePublished:published,
    applicationCategory:'ProductivityApplication',operatingSystem:'Web, Android, Windows, macOS',
    isAccessibleForFree:true,provider:organization,url:canonical,description:desc,
    downloadUrl:absolute(apk)
  };
  if(route==='products/') page.mainEntity=itemList(products.map(p=>p.name));
  if(route==='ecosystem/') page.mainEntity=itemList([...new Set(products.map(p=>p.field))]);
  if(route==='academy/') {
    page.mainEntity=itemList(journeys.map(j=>products.find(p=>p.id===j.id).name));
    page.about={'@type':'LearningResource',name:preview.name,description:preview.description,
      isAccessibleForFree:true,provider:organization};
  }
  if(route==='about/') page.mainEntity=person;
  if(!route || route==='why-we-build/' || route==='collaborate/') page.about=organization;
  const schema=JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c');
  return [
    '<title>'+esc(pageTitle)+'</title>',
    '<meta name="description" content="'+esc(desc)+'">',
    '<link rel="canonical" href="'+esc(canonical)+'">',
    '<meta name="robots" content="'+(indexable?'index, follow, max-image-preview:large':'noindex, follow')+'">',
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="Mongwoi Labs">',
    '<meta property="og:title" content="'+esc(pageTitle)+'">',
    '<meta property="og:description" content="'+esc(desc)+'">',
    '<meta property="og:url" content="'+esc(canonical)+'">',
    '<meta property="og:image" content="'+esc(share)+'">',
    '<meta property="og:image:type" content="image/webp">',
    '<meta property="og:image:alt" content="'+esc(imageAlt)+'">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="'+esc(pageTitle)+'">',
    '<meta name="twitter:description" content="'+esc(desc)+'">',
    '<meta name="twitter:image" content="'+esc(share)+'">',
    '<meta name="twitter:image:alt" content="'+esc(imageAlt)+'">',
    route==='404/'?'':'<script type="application/ld+json">'+schema+'</script>'
  ].join('');
}
