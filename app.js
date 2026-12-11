import {settings,projects,studies,translations} from './content.js?v=quatre-projectes';
import {renderInterior} from './interiors.js?v=titols-renders';

const main=document.querySelector('#main');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let lang=localStorage.getItem('portfolio-language')||'ca';
if(!['ca','en','es'].includes(lang))lang='ca';
let paused=sessionStorage.getItem('portfolio-paused')==='true';
let disposers=[];
let media,biography,interiors;
const copy={ca:{technique:'Tècnica',year:'Any de creació',pendingYear:'Any per confirmar',with:'Amb',photo:'Fotografia pendent de seleccionar',portrait:'La meva fotografia',pause:'Pausar les imatges',play:'Reprendre les imatges',back:'Experimentació',close:'Tanca',previous:'Anterior',next:'Següent',formation:'Formació',tools:'Eines',languages:'Idiomes',contact:'Parlem?',inProgress:'En curs',additional:'Formació complementària',instagram:'Instagram pendent d’afegir',future:'Les fitxes dels projectes s’incorporaran més endavant.',drawings:'Dibuixos, proves i processos.',zoom:'Amplia la fotografia',all:'Totes les investigacions',galleryPending:'Fotografies i vídeos pendents',caption:'Arxiu de la investigació',more:'Continua explorant',error:'No hem pogut carregar aquesta pàgina.',retry:'Torna-ho a provar'},en:{technique:'Technique',year:'Year created',pendingYear:'Year to confirm',with:'With',photo:'Photograph to be selected',portrait:'My portrait',pause:'Pause images',play:'Resume images',back:'Experimentation',close:'Close',previous:'Previous',next:'Next',formation:'Education',tools:'Tools',languages:'Languages',contact:'Let’s talk',inProgress:'In progress',additional:'Additional training',instagram:'Instagram to be added',future:'Project case studies will be added later.',drawings:'Drawings, tests and processes.',zoom:'Enlarge photograph',all:'All investigations',galleryPending:'Photographs and videos to be added',caption:'Investigation archive',more:'Keep exploring',error:'This page could not be loaded.',retry:'Try again'},es:{technique:'Técnica',year:'Año de creación',pendingYear:'Año por confirmar',with:'Con',photo:'Fotografía pendiente de seleccionar',portrait:'Mi fotografía',pause:'Pausar imágenes',play:'Reanudar imágenes',back:'Experimentación',close:'Cerrar',previous:'Anterior',next:'Siguiente',formation:'Formación',tools:'Herramientas',languages:'Idiomas',contact:'¿Hablamos?',inProgress:'En curso',additional:'Formación complementaria',instagram:'Instagram pendiente de añadir',future:'Las fichas de los proyectos se incorporarán más adelante.',drawings:'Dibujos, pruebas y procesos.',zoom:'Ampliar fotografía',all:'Todas las investigaciones',galleryPending:'Fotografías y vídeos pendientes',caption:'Archivo de la investigación',more:'Sigue explorando',error:'No se ha podido cargar esta página.',retry:'Volver a intentar'}};
const t=key=>copy[lang][key];
const tr=text=>translations[lang]?.[text]||text;
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const photoFramingStyle=item=>{
  const [x,y,zoom,background='#d3d3d3']=item.framing;
  return `--photo-ratio:${item.width/item.height};--photo-zoom:${zoom*100}%;--photo-x:${(0.5-x)*zoom*100}%;--photo-y:${(0.5-y)*zoom*100}%;--photo-bg:${background}`;
};
const picture=(item,alt,lazy=true)=>{
  const image=`<img src="/assets/${esc(item.src)}" alt="${esc(alt)}" ${item.width?`width="${item.width}" height="${item.height}"`:''} ${lazy?'loading="lazy"':'fetchpriority="high"'} decoding="async">`;
  return item.framing?`<span class="reframed-photo" style="${esc(photoFramingStyle(item))}">${image}</span>`:image;
};
const placeholder=(label=t('photo'))=>`<div class="placeholder"><span>${esc(label)}</span></div>`;
const frame=(item,alt,extra='')=>`<div class="frame ${extra}">${item?.src?picture(item,alt):placeholder()}</div>`;

function carousel(root,items,interval,alt,{link,ready=false,waitForImage=false}={}){
  if(!root||!items.length)return;
  let index=0,timer=null,hover=false,focus=false,visible=true,request=0,disposed=false,pending=false;
  // Warm the image cache before a fast carousel reaches each photograph.
  if(ready)for(const item of items)if(item.src){const img=new Image();img.src='/assets/'+item.src;}
  async function draw(){
    const item=items[index];
    const token=++request;
    if(item.src){
      const img=new Image();img.src='/assets/'+item.src;img.alt=typeof alt==='function'?alt(item):alt;img.decoding='async';
      if(item.width){img.width=item.width;img.height=item.height;}
      try{await img.decode();}catch{if(!img.complete||!img.naturalWidth)return;}
      if(disposed||token!==request)return;
      root.replaceChildren(img);
    }else{root.innerHTML=placeholder(t('photo'));}
    if(link)link(item);
  }
  function stop(){
    if(waitForImage)clearTimeout(timer);
    else clearInterval(timer);
    timer=null;
  }
  async function showFrame(step){
    pending=true;
    index=(index+step)%items.length;
    try{await draw();}
    finally{pending=false;start();}
  }
  function start(){
    stop();
    if(disposed||items.length<2||paused||reduced.matches||hover||focus||!visible||document.hidden)return;
    if(waitForImage){
      if(!pending)timer=setTimeout(()=>showFrame(1),interval);
    }else{
      timer=setInterval(()=>{index=(index+1)%items.length;draw();},interval);
    }
  }
  const events=[['mouseenter',()=>{hover=true;stop();}],['mouseleave',()=>{hover=false;start();}],['focusin',()=>{focus=true;stop();}],['focusout',e=>{if(!root.contains(e.relatedTarget)){focus=false;start();}}],['touchstart',()=>{hover=true;stop();}],['touchend',()=>{hover=false;start();}],['touchcancel',()=>{hover=false;start();}]];
  for(const [name,fn]of events)root.addEventListener(name,fn,{passive:true});
  const visibility=()=>start();document.addEventListener('visibilitychange',visibility);
  const motion=()=>start();document.addEventListener('portfolio-motion',motion);
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;start();});observer.observe(root);
  if(waitForImage)showFrame(0);
  else{draw();start();}
  disposers.push(()=>{disposed=true;stop();observer.disconnect();document.removeEventListener('visibilitychange',visibility);document.removeEventListener('portfolio-motion',motion);for(const [name,fn]of events)root.removeEventListener(name,fn);});
}

function home(){
  const intro=lang==='ca'?'Una pràctica que explora<br>materials, processos i objectes quotidians.':lang==='es'?'Una práctica que explora<br>materiales, procesos y objetos cotidianos.':'A practice that explores<br>materials, processes and everyday objects.';
  main.innerHTML=`<section class="hero" aria-label="Paula Cifuentes"><a class="hero-name" href="/about/" aria-label="Paula Cifuentes"><img src="/assets/paula-original.svg" alt="Paula Cifuentes"></a><p class="hero-intro">${intro}</p><a href="/projects/" class="hero-image" aria-label="Projectes"><div class="frame cover" data-home-carousel></div></a><button type="button" class="hero-motion" data-motion></button></section>`;
  document.querySelector('.hero-name').addEventListener('click',e=>{
    if(reduced.matches||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();e.currentTarget.classList.add('leaving');
    const timer=setTimeout(()=>{navigate(new URL('/about/',location.origin));},180);disposers.push(()=>clearTimeout(timer));
  });
  const projectName=item=>projects.find(project=>project.id===item.project)?.name||'Projecte';
  carousel(document.querySelector('[data-home-carousel]'),media.home||settings.homePhotos,settings.homeInterval,projectName,{
    ready:true,
    waitForImage:true,
    link:item=>{
      const link=main.querySelector('.hero-image');
      link.href=`/projects/${item.project}/`;
      link.setAttribute('aria-label',projectName(item));
    },
  });
  document.querySelector('[data-motion]').onclick=toggleMotion;
}

function projectIndex(){
  main.innerHTML=`<section class="page projects-page"><h1 class="sr-only">${lang==='ca'?'Projectes':lang==='es'?'Proyectos':'Projects'}</h1><div class="projects-grid">${projects.map(p=>`<article class="project" id="${p.id}"><a class="frame" href="/projects/${p.id}/" data-project="${p.id}" aria-label="${esc(p.name)}"></a><h2><a href="/projects/${p.id}/">${p.name}</a></h2><p>${esc(tr(p.description))}</p><div class="project-meta"><span>${esc(tr(p.category))}</span><span>${p.year||t('pendingYear')}</span>${p.with?`<span>${t('with')} ${p.with}</span>`:''}</div></article>`).join('')}</div></section>`;
  projects.forEach((p,i)=>carousel(document.querySelector(`[data-project="${p.id}"]`),media.projects[p.id]||[],settings.projectInterval+i*170,p.name));
  main.querySelectorAll('.project').forEach(article=>{const group=document.createElement('div');group.className='project-copy';group.append(...article.querySelectorAll(':scope > h2, :scope > p, :scope > .project-meta'));article.append(group);});
}

function studyPhotos(s){return s.id==='aixetes'?[...media.studies.aixetes,...media.studies.textures]:media.studies[s.media]||[];}
function experimentIndex(){
  const investigation=lang==='en'?'Investigation':lang==='es'?'Investigación':'Investigació';
  main.innerHTML=`<section class="page experiments-page"><h1 class="sr-only">Experimentation</h1><div class="experiment-table"><div class="experiment-columns" aria-hidden="true"><span>${investigation}</span><span>${t('technique')}</span><span>${t('year')}</span><span></span></div>${studies.map(s=>{const list=studyPhotos(s),cover=list[s.cover||0]||list[0];return `<a class="experiment-row" href="/experimentation/${s.id}/"><div class="experiment-name"><h2>${esc(tr(s.name))}</h2><p>${esc(tr(s.description))}</p></div><p class="technique" data-label="${t('technique')}">${esc(tr(s.technique))}</p><p class="year">${s.year||t('pendingYear')}</p>${frame(cover,tr(s.name),'cover')}</a>`;}).join('')}</div></section>`;
}

function studyPage(id,technique){
  if(renderInterior(interiors,id,'studies',{main,esc,picture,openLightbox,carousel,disposers,technique,lang,previous:t('previous'),next:t('next')}))return;
  const s=studies.find(s=>s.id===id);if(!s)return notFound();
  const photos=studyPhotos(s),next=studies[(studies.indexOf(s)+1)%studies.length];
  let gallery='';
  photos.forEach((p,i)=>{
    gallery+=`<figure class="gallery-figure"><button type="button" data-photo="${i}" aria-label="${esc(t('zoom')+' — '+tr(s.name)+' '+(i+1))}">${picture(p,tr(s.name)+' — '+(i+1))}</button><figcaption>${esc(tr(s.name))} · ${esc(t('caption'))}</figcaption></figure>`;
    const note=s.notes.find(n=>n.after===i+1);
    if(note)gallery+=`<section class="gallery-note"><h2>${esc(tr(note.title))}</h2><p>${esc(tr(note.text))}</p></section>`;
  });
  main.innerHTML=`<article class="page study-page"><p class="breadcrumb"><a href="/experimentation/">${t('back')}</a> / ${esc(tr(s.name))}</p><header class="study-intro"><div><h1>${esc(tr(s.name))}</h1><span class="study-technique">${esc(tr(s.technique))}</span></div><p>${esc(tr(s.intro))}</p></header>${photos.length?`<div class="photo-gallery">${gallery}</div>`:`<div class="empty-gallery">${placeholder(t('galleryPending'))}${placeholder(t('galleryPending'))}${placeholder(t('galleryPending'))}</div>`}<nav class="study-navigation" aria-label="Investigacions"><a href="/experimentation/">${t('all')}</a><a href="/experimentation/${next.id}/">${esc(tr(next.name))}</a></nav></article>`;
  document.querySelectorAll('[data-photo]').forEach(btn=>btn.onclick=()=>openLightbox(photos,+btn.dataset.photo,tr(s.name)));
  main.querySelector('.study-intro h1').classList.add('textured-title');
}

function aboutPage(){
  const paragraphs=biography[lang]||biography.ca;
  main.innerHTML=`<article class="page"><h1 class="page-title">ABOUT ME</h1><div class="about-layout"><div class="about-text">${paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}</div><figure class="about-portrait"><div class="portrait">${settings.portrait?picture({src:settings.portrait},'Paula Cifuentes'):placeholder(t('portrait'))}</div></figure></div><div class="about-cv-layout"><figure class="about-process"><div class="frame about-carousel" data-about-carousel tabindex="0" aria-label="${esc(t('drawings'))}"></div><figcaption>${t('drawings')}</figcaption></figure><div class="about-details"><section><h2>${t('formation')}</h2><div class="entry"><h3>${lang==='en'?'Product Design':lang==='es'?'Diseño de Producto':'Disseny de Producte'}</h3><p>ESDAPC · ${t('inProgress')}</p></div><div class="entry"><h3>${lang==='en'?'First year of Chemistry':lang==='es'?'Primer curso de Química':'Primer curs de Química'} · 60 ECTS</h3><p>Universitat de Girona · 2022–2023</p></div><div class="entry"><h3>${lang==='en'?'Science Baccalaureate':lang==='es'?'Bachillerato científico':'Batxillerat científic'}</h3><p>Institut de Vilafant · 2020–2022</p></div></section><section><h2>${t('tools')}</h2><div class="entry">Adobe · Autodesk<br>Rhinoceros 3D · KeyShot<br>Figma</div></section><section><h2>${t('languages')}</h2><div class="entry">${lang==='en'?'Catalan':lang==='es'?'Catalán':'Català'} · C2<br>${lang==='en'?'Spanish':lang==='es'?'Castellano':'Castellà'} · C2<br>${lang==='en'?'English':lang==='es'?'Inglés':'Anglès'} · B2</div></section></div></div><section class="contact"><h2>${t('contact')}</h2><div class="contact-links"><a href="mailto:${settings.email}">${settings.email}</a>${settings.instagram?`<a href="${esc(settings.instagram)}" target="_blank" rel="noopener noreferrer">Instagram</a>`:`<span class="pending">${t('instagram')}</span>`}</div></section></article>`;
  main.querySelector('article').classList.add('about-page');
  main.querySelector('.about-details').insertAdjacentHTML('beforeend',`<a class="cv-download" href="/assets/curriculum-paula-cifuentes.pdf" download="Paula-Cifuentes-CV.pdf">${lang==='ca'?'Descarrega el currículum · PDF':lang==='es'?'Descargar currículum · PDF':'Download CV · PDF'}</a>`);
  const contact=main.querySelector('.contact');
  contact.querySelector('.pending').outerHTML='<a href="tel:+34677227738">+34 677 227 738</a><a href="https://www.instagram.com/ppau.design/" target="_blank" rel="noopener noreferrer">@ppau.design</a>';
  main.querySelector('.about-details').append(contact);
  const heading=main.querySelector('.page-title');heading.className='sr-only';heading.textContent=lang==='ca'?'Sobre mi':lang==='es'?'Sobre mí':'About me';
  carousel(document.querySelector('[data-about-carousel]'),media.about,settings.aboutInterval,t('drawings'),{ready:true});
  if(!media.about.length)document.querySelector('[data-about-carousel]').innerHTML=placeholder();
}

function notFound(){main.innerHTML=`<section class="not-found"><h1>${lang==='en'?'Page not found':lang==='es'?'Página no encontrada':'Pàgina no trobada'}</h1><a href="/projects/">Projects</a></section>`;}

function updateMotion(){
  document.querySelectorAll('#motion-toggle,[data-motion]').forEach(btn=>{btn.textContent=paused?t('play'):t('pause');btn.setAttribute('aria-pressed',String(paused));});
  document.dispatchEvent(new Event('portfolio-motion'));
}
function toggleMotion(){paused=!paused;sessionStorage.setItem('portfolio-paused',String(paused));updateMotion();}
document.querySelector('#motion-toggle').onclick=toggleMotion;
reduced.addEventListener('change',updateMotion);

let lightboxPhotos=[],lightboxIndex=0,lightboxName='';
const lightbox=document.querySelector('#lightbox');
function applyLightboxFraming(image,item){
  let frame=image.closest('.reframed-photo');
  if(!item.framing){
    if(frame)frame.replaceWith(image);
    return;
  }
  if(!frame){
    frame=document.createElement('span');
    frame.className='reframed-photo';
    image.before(frame);
    frame.append(image);
  }
  frame.setAttribute('style',photoFramingStyle(item));
}
function lightboxDraw(){const p=lightboxPhotos[lightboxIndex];const image=lightbox.querySelector('img');applyLightboxFraming(image,p);image.src='/assets/'+p.src;image.classList.toggle('rotated-sketch',!!p.rotate);image.style.setProperty('--sketch-turn',(p.rotate||0)+'deg');image.alt=lightboxName+' — '+(lightboxIndex+1);document.querySelector('#lightbox-title').textContent=lightboxName;lightbox.querySelector('[aria-live]').textContent=`${lightboxIndex+1} / ${lightboxPhotos.length}`;lightbox.querySelector('[data-close]').textContent=t('close')+' ×';lightbox.querySelector('[data-prev]').textContent=t('previous');lightbox.querySelector('[data-next]').textContent=t('next');lightbox.querySelector('[data-prev]').disabled=lightboxPhotos.length<2;lightbox.querySelector('[data-next]').disabled=lightboxPhotos.length<2;}
function openLightbox(photos,index,name){lightboxPhotos=photos;lightboxIndex=index;lightboxName=name;lightboxDraw();lightbox.showModal();document.documentElement.style.overflow='hidden';}
lightbox.querySelector('[data-close]').onclick=()=>lightbox.close();
lightbox.addEventListener('close',()=>{document.documentElement.style.overflow='';});
lightbox.querySelector('[data-prev]').onclick=()=>{lightboxIndex=(lightboxIndex-1+lightboxPhotos.length)%lightboxPhotos.length;lightboxDraw();};
lightbox.querySelector('[data-next]').onclick=()=>{lightboxIndex=(lightboxIndex+1)%lightboxPhotos.length;lightboxDraw();};
lightbox.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();lightbox.querySelector('[data-prev]').click();}if(e.key==='ArrowRight'){e.preventDefault();lightbox.querySelector('[data-next]').click();}});
lightbox.addEventListener('click',e=>{if(e.target===lightbox){const r=lightbox.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)lightbox.close();}});

function route({preserveScroll=false}={}){
  if(location.hash.startsWith('#/')){
    const legacy=location.hash.slice(2).replace(/\/+$/,'').split('/');
    const [section,id,technique,extra]=legacy;
    const known=!id&&['','projects','experimentation','about'].includes(section)
      || section==='projects'&&Object.hasOwn(interiors.projects,id)&&!technique
      || section==='experimentation'&&Object.hasOwn(interiors.studies,id)
         &&(!technique||interiors.studies[id].techniques?.some(item=>item.id===technique));
    if(known&&!extra){
      const target=section?'/'+legacy.join('/')+'/':'/';
      history.replaceState(null,'',target+location.search);
    }
  }
  const position=window.scrollY;disposers.forEach(fn=>fn());disposers=[];
  if(lightbox.open)lightbox.close();
  const path=location.pathname.replace(/\/index\.html$/,'/').replace(/^\/+|\/+$/g,'').split('/');
  const page=path[0];document.body.classList.toggle('home',!page);
  document.body.dataset.view=path[1]&&(page==='experimentation'||page==='projects')?'interior':page||'home';
  document.documentElement.lang=lang;
  const labels=lang==='ca'?['Projectes','Experimentació','Sobre mi']:lang==='es'?['Proyectos','Experimentación','Sobre mí']:['Projects','Experimentation','About'];
  document.querySelectorAll('[data-nav]').forEach((a,i)=>a.textContent=labels[i]);
  document.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
  if(!page)home();else if(page==='projects'){if(!path[1])projectIndex();else if(!renderInterior(interiors,path[1],'projects',{main,esc,picture,openLightbox,carousel,disposers,lang,previous:t('previous'),next:t('next')}))notFound();}else if(page==='experimentation')path[1]?studyPage(path[1],path[2]):experimentIndex();else if(page==='about')aboutPage();else notFound();
  const detailTitle=path[1]?(page==='projects'?interiors.projects[path[1]]?.title:interiors.studies[path[1]]?.title):null;
  document.title=`${detailTitle||(page==='about'?labels[2]:page==='projects'?labels[0]:page==='experimentation'?labels[1]:lang==='ca'?'Disseny de producte':lang==='es'?'Diseño de producto':'Product design')} — Paula Cifuentes`;
  updateMotion();main.focus({preventScroll:true});window.scrollTo({top:preserveScroll?position:0,behavior:'instant'});
}
document.querySelectorAll('[data-lang]').forEach(btn=>btn.onclick=()=>{lang=btn.dataset.lang;localStorage.setItem('portfolio-language',lang);route({preserveScroll:true});});

function navigate(url){
  if(url.href===location.href)return;
  history.pushState(null,'',url);
  route();
}

document.addEventListener('click',event=>{
  if(!interiors||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const link=event.target.closest('a[href]');
  if(!link||link.hasAttribute('download')||link.target)return;
  const url=new URL(link.href,location.href);
  if(url.origin!==location.origin||url.hash||!/^\/(?:$|(?:projects|experimentation|about)(?:\/[a-z0-9-]+)*\/$)/.test(url.pathname))return;
  event.preventDefault();
  navigate(url);
});
addEventListener('popstate',()=>{if(interiors)route();});
addEventListener('hashchange',()=>{if(interiors&&location.hash.startsWith('#/'))route();});

async function loadContent(name){
  const versions={media:'maquetes-aixetes',interiors:'projectes-plataforma',about:'projectes-mobil'};
  const version=versions[name]??'punta-curta';
  const url=`/assets/${name}.json?v=${version}`;
  const read=async options=>{
    const response=await fetch(url,options);
    if(!response.ok)throw Error(`Could not load ${name}`);
    return response.json();
  };
  try{return await read();}
  catch{return read({cache:'reload'});}
}

async function init(){
  try{
    [media,biography,interiors]=await Promise.all(['media','about','interiors'].map(loadContent));
    for(const p of projects){
      const detail=interiors.projects[p.id];p.year=detail.year;
      if(detail.credit)p.with=detail.credit.replace(/^Amb /,'');
      media.projects[p.id]=detail.previewImages||detail.sections[0].images.slice(0,4);
    }
    studies.sort((a,b)=>Number(a.id==='amulet')-Number(b.id==='amulet'));
    for(const s of studies){
      const detail=interiors.studies[s.id];s.year=detail.year;s.name=detail.title;s.technique=detail.category;
      const first=detail.sections.find(section=>section.images?.length);
      if(detail.coverImage){s.cover=0;media.studies[s.media]=[detail.coverImage];}
      else if(first)media.studies[s.media]=first.images.slice(0,9);
      if(s.id==='amulet')media.studies[s.media]=detail.sections[0].series.map(series=>series[0]);
    }
    route();
  }catch(error){console.error(error);main.insertAdjacentHTML('beforeend',`<section class="page" role="status"><p>${t('error')}</p><button onclick="location.reload()">${t('retry')}</button></section>`);}
}
init();
