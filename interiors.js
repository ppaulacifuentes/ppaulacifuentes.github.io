import {localizeEditorial} from './editorial-translations.js';
// Editorial modules shared by case studies; their order and content remain project-specific.
export function renderInterior(data,id,group,api){
 const {main,esc,picture,openLightbox,carousel,disposers}=api;
 const english=api.lang==='en',spanish=api.lang==='es';
 const enlarge=english?'Enlarge':spanish?'Ampliar':'Amplia';
 let page=data[group]?.[id];if(!page)return false;
 page=localizeEditorial(page,id,api.lang);
 const techniques=id==='maquetes'?page.techniques:null;
 const selected=techniques?Math.max(0,techniques.findIndex(t=>t.id===api.technique)):0;
 if(techniques)page={...page,sections:(techniques[selected].sections||[techniques[selected].section]).map(i=>page.sections[i])};
 const isStudy=group==='studies',base=isStudy?'experimentation':'projects';
 const boxes={biomaterials:[45,30,745,160],textil:[45,200,830,160],packaging:[45,365,1240,162],maquetes:[45,525,1060,160],amulet:[45,686,470,145],aixetes:[45,834,1110,175]};
 const b=boxes[id];
 const title=isStudy&&b?`<h1 class="stitched-heading"><span class="sr-only">${esc(page.title)}</span><svg aria-hidden="true" focusable="false" viewBox="${b.join(' ')}" style="--title-width:${b[2]}"><image href="/assets/approved-titles.png" width="1536" height="1024"/></svg></h1>`:`<h1>${esc(page.title)}</h1>`;
 const zoom=[];
 const videoFigure=(item,showCaption)=>`<figure class="editorial-video editorial-photo"><video controls playsinline preload="metadata" aria-label="${esc(item.label)}"><source src="/assets/${esc(item.src)}"></video><figcaption class="${showCaption?'clip-caption':'sr-only'}">${esc(item.label)}</figcaption></figure>`;
 function figure(p,position,context=''){
  if(p.slides?.length)return `<figure class="editorial-photo"><button type="button" class="archive-sketch-carousel" data-archive-slides="${position}" aria-label="Amplia els esbossos del projecte"></button><figcaption>Esbossos</figcaption></figure>`;
  const n=zoom.push(p)-1;
  const label=p.labels?.[api.lang]||p.caption||`${page.title} — ${context}, ${english?'view':'vista'} ${position+1}`;
  return `<figure class="editorial-photo photo-${position%6}"><button type="button" data-zoom="${n}" aria-label="${enlarge}: ${esc(label)}">${picture(p,label)}</button>${p.caption?`<figcaption>${esc(label)}</figcaption>`:''}</figure>`;
 }
 function rail(images,title){
  return `<div class="editorial-rail"><div class="editorial-gallery rail-track" tabindex="0" aria-label="${esc(title)}">${images.map((p,n)=>figure(p,n,title)).join('')}</div><div class="reader-controls"><button type="button" data-rail-step="-1">${esc(api.previous)}</button><button type="button" data-rail-step="1">${esc(api.next)}</button></div></div>`;
 }
 function gallery(s,i){
  if(s.screenSequence?.length)return `<figure class="audi-screen-demo"><div class="frame" data-screen-sequence="${i}">${picture(s.screenSequence[0],s.screenSequence[0].caption,false)}</div><figcaption>${english?'Charging screen · the states change automatically':spanish?'Pantalla de carga · secuencia automática de estados':'Pantalla de càrrega · seqüència automàtica dels estats'}</figcaption></figure><div class="editorial-gallery case-gallery">${s.images.map((p,n)=>figure(p,n,s.title)).join('')}</div>`;
  if(s.kind==='audi-prototype')return `<div class="audi-prototype-pair"><button type="button" class="frame audi-prototype-sequence" data-prototype-sequence="${i}" aria-label="Amplia les fotos de la pistola impresa en 3D"></button><div class="dossier-reader photo-reader audi-model-reader" data-reader="${i}" tabindex="0" aria-label="${esc(s.title)}"><div class="reader-image"></div><div class="reader-controls"><button type="button" data-prev-page>${esc(api.previous)}</button><span aria-live="polite"></span><button type="button" data-next-page>${esc(api.next)}</button></div><p data-reader-caption></p></div></div>`;
  if(s.kind==='editorial-rail')return `<div class="editorial-rail${s.mockup?' rail-with-mockup':''}">${s.mockup?figure(s.mockup,0,s.title):''}<div class="editorial-gallery rail-track" tabindex="0" aria-label="${esc(s.title)}">${s.images.map((p,n)=>figure(p,n,s.title)).join('')}</div><div class="reader-controls"><button type="button" data-rail-step="-1">${esc(api.previous||'Anterior')}</button><button type="button" data-rail-step="1">${esc(api.next||'Següent')}</button></div></div>`;
  if(s.kind==='fixed-rotation'){
   const frames=s.images.slice(0,2).map(item=>`<button class="frame rotation-frame" type="button" aria-label="${enlarge}: ${esc(s.title)}">${picture(item,s.title,false)}</button>`).join('');
   return `<div data-fixed-rotation="${i}"><div class="rotation-frames">${frames}</div><div class="reader-controls"><button type="button" data-rotation-step="-1">${esc(api.previous)}</button><button type="button" data-rotation-step="1">${esc(api.next)}</button></div></div>`;
  }
  if(s.kind==='publication')return `<div class="dossier-reader publication-reader" data-reader="${i}" tabindex="0" aria-label="Catàleg consultable amb les fletxes del teclat"><div class="reader-image"></div><div class="reader-controls"><button type="button" data-prev-page>Anterior</button><span aria-live="polite"></span><button type="button" data-next-page>Següent</button></div></div>`;
  if(s.kind==='manual')return `<div class="dossier-reader manual-plans" data-reader="${i}" tabindex="0" aria-label="Carrusel manual de plànols"><div class="reader-image"></div><div class="reader-controls"><button type="button" data-prev-page aria-label="Plànol anterior">← Anterior</button><span aria-live="polite"></span><button type="button" data-next-page aria-label="Plànol següent">Següent →</button></div></div>`;
  if(s.kind==='photo-carousel')return `<div class="dossier-reader photo-reader" data-reader="${i}" tabindex="0" aria-label="${esc(s.title)}"><div class="reader-image"></div><div class="reader-controls"><button type="button" data-prev-page>${esc(api.previous)}</button><span aria-live="polite"></span><button type="button" data-next-page>${esc(api.next)}</button></div></div>`;
  if(s.kind==='reader')return `<div class="dossier-reader" data-reader="${i}" tabindex="0" aria-label="Dossier consultable amb les fletxes del teclat"><div class="reader-image"></div><div class="reader-controls"><button type="button" data-prev-page>Anterior</button><span aria-live="polite"></span><button type="button" data-next-page>Següent</button></div></div>`;
  if(s.kind==='sequences')return `<div class="amulet-sequences">${s.series.map((list,n)=>`<div class="frame sequence" tabindex="0" data-sequence="${n}" aria-label="Amulet ${n+1}: pausa amb el cursor o el teclat"></div>`).join('')}</div><p class="media-hint">La peça queda fixa; el fons canvia. Passa-hi el cursor per aturar la seqüència.</p>`;
  if(s.kind==='strip'||s.kind==='strip-vertical')return `<div class="textile-scroll-track${s.kind==='strip-vertical'?' textile-track-vertical':''}"><div class="textile-scroll-sticky"><div class="strip-controls"><p>Fes scroll cap avall per recórrer les fotografies.</p><div><button type="button" data-strip-prev aria-label="Fotografia anterior">Anterior</button><button type="button" data-strip-next aria-label="Fotografia següent">Següent</button></div></div><div class="textile-strip" tabindex="0" aria-label="Galeria de fotografies. Avança fent scroll cap avall.">${s.images.map((p,n)=>figure(p,n,s.title)).join('')}</div></div></div>`;
  const featured=s.railAfter?s.images.slice(0,s.railAfter):s.images;
  const photos=featured.map((p,n)=>{
    const slides=s.slideGroups?.[n]||(n===0?s.leadSlides:null);
    return slides?.length
      ?`<figure class="editorial-photo photo-${n%6}"><button class="frame study-lead" type="button" data-study-slide="${i}" data-slide-group="${n}" aria-label="${enlarge}: ${esc(s.title)}">${picture(slides[0],s.title,false)}</button></figure>`
      :figure(p,n,s.title);
  }).join('');
  const clips=(s.clips||[]).map(clip=>videoFigure({...clip,label:clip.labels?.[api.lang]||clip.label},s.clipsFirst)).join('');
  const clipsAbove=s.clipsFirst&&clips
    ?`<div class="editorial-gallery art-gallery featured-clips">${clips}</div>`:'';
  const catalogue=s.slideGroups?`<details class="study-catalogue"><summary>${english?'Open photo catalogue':spanish?'Ver catálogo fotográfico':'Obre el catàleg fotogràfic'}</summary><div class="editorial-gallery art-gallery">${s.slideGroups.flat().map((p,n)=>figure(p,n,s.title)).join('')}</div></details>`:'';
  const moreViews=s.moreViews?.length?`<button type="button" class="model-views" data-model-views="${i}">${english?'More views':spanish?'Más vistas':'Més vistes'}</button>`:'';
  return photos||clips?`${clipsAbove}<div class="editorial-gallery ${isStudy?'art-gallery':'case-gallery'} ${s.kind==='archive'?'archive-gallery':''} ${featured.length===1&&!clips?'single-photo':''}">${photos}${clipsAbove?'':clips}</div>${s.railAfter&&s.images.length>s.railAfter?rail(s.images.slice(s.railAfter),s.title):''}${catalogue}${moreViews}`:'';
 }
 const sections=page.sections.map((s,i)=>`<section class="editorial-section section-${esc(s.kind)}${s.layout?` layout-${esc(s.layout)}`:''}" aria-labelledby="section-${i}"><div class="section-copy${s.hideTitle&&!s.text?' sr-only':''}"><h2 id="section-${i}"${s.hideTitle?' class="sr-only"':''}>${esc(s.title)}</h2>${s.text?`<p>${esc(s.text)}</p>`:''}</div>${gallery(s,i)}${s.video?`<figure class="editorial-video"><video controls playsinline preload="metadata" aria-label="${esc(s.video.label)}"><source src="/assets/${esc(s.video.src)}">El navegador no pot reproduir aquest vídeo.</video><figcaption>${esc(s.video.label)} · <a href="/assets/${esc(s.video.src)}" download>Descarrega el vídeo</a></figcaption></figure>`:''}${s.pending?`<p class="pending-media">${esc(s.pending)}</p>`:''}${s.docs?.length?`<ul class="document-links">${s.docs.map(d=>`<li><a href="/assets/${esc(d.src)}" target="_blank" rel="noopener">${esc(d.labels?.[api.lang]||d.label)}</a></li>`).join('')}</ul>`:''}</section>`).join('');
 const ids=Object.keys(data[group]),next=ids[(ids.indexOf(id)+1)%ids.length];
 const entries=page.index||page.sections.map((s,i)=>({label:s.title,section:i}));
 const index=isStudy?'':`<nav class="case-index" aria-label="Índex del projecte"><span class="case-index-label">Índex</span>${entries.map((entry,i)=>`<button type="button" data-section="${entry.section}" ${i===0?'aria-current="location"':''}>${esc(entry.label)}</button>`).join('')}</nav>`;
 const techniqueIndex=techniques?`<nav class="technique-index" aria-label="Tècniques de maquetes"><span>Tècniques</span>${techniques.map((t,i)=>`<a href="/experimentation/maquetes/${t.id}/" ${i===selected?'aria-current="page"':''}>${esc(t.label)}</a>`).join('')}</nav>`:'';
 main.innerHTML=`<article data-case="${esc(id)}" class="page interior-page ${isStudy?'investigation-interior':'project-interior'}"><a class="interior-back" href="/${base}/">${isStudy?'Experimentació':'Projectes'}</a><header class="interior-intro"><div>${title}<div class="interior-meta">${page.year?`<span>${esc(page.year)}</span>`:''}<span>${esc(page.category)}</span>${page.credit?`<span>${esc(page.credit)}</span>`:''}</div></div><div><p>${esc(page.intro)}</p>${!isStudy&&page.strength?`<p class="project-strength">${esc(page.strength)}</p>`:''}</div></header>${isStudy?sections:`<div class="case-layout">${index}<div class="case-content">${sections}</div></div>`}<nav class="interior-navigation" aria-label="Continua explorant"><a href="/${base}/">${isStudy?'Tota l’experimentació':'Tots els projectes'}</a><a href="/${base}/${next}/">${esc(data[group][next].title)}</a></nav></article>`;
 if(isStudy){const intro=main.querySelector('.interior-intro');const wrapper=intro.lastElementChild;wrapper.replaceWith(...wrapper.childNodes);}
 if(techniques){const layout=document.createElement('div');layout.className='technique-layout';layout.innerHTML=techniqueIndex+'<div class="technique-content"></div>';const first=main.querySelector('.editorial-section');first.before(layout);layout.querySelector('.technique-content').append(...main.querySelectorAll('.editorial-section'));}
 main.querySelectorAll('.editorial-section').forEach((section,i)=>{const extra=page.sections[i].secondVideo;if(!extra)return;const first=section.querySelector('.editorial-video');const pair=document.createElement('div');pair.className='material-video-pair';first.before(pair);pair.append(first);pair.insertAdjacentHTML('beforeend',`<figure class="editorial-video"><video controls playsinline preload="metadata" aria-label="${esc(extra.label)}"><source src="/assets/${esc(extra.src)}"></video><figcaption>${esc(extra.label)}</figcaption></figure>`);});
 if(!isStudy){
  const allSections=[...main.querySelectorAll('.editorial-section')],buttons=[...main.querySelectorAll('[data-section]')],targets=buttons.map(b=>allSections[+b.dataset.section]);
  const active=i=>buttons.forEach((b,n)=>{if(n===i)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current');});
  buttons.forEach((b,i)=>b.onclick=()=>{targets[i].scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});active(i);});
  let scheduled=false;
  const track=()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;let current=0;const offset=(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0)+(parseFloat(getComputedStyle(targets[0]).scrollMarginTop)||0)+2;targets.forEach((s,i)=>{if(s.getBoundingClientRect().top<Math.max(innerHeight*.32,offset))current=i;});active(current);});};
  window.addEventListener('scroll',track,{passive:true});disposers.push(()=>window.removeEventListener('scroll',track));track();
 }
 main.querySelectorAll('[data-zoom]').forEach(button=>button.onclick=()=>openLightbox(zoom,+button.dataset.zoom,page.title));
 main.querySelectorAll('.editorial-rail').forEach(rail=>{
  const track=rail.querySelector('.rail-track');
  rail.querySelectorAll('[data-rail-step]').forEach(button=>{
   button.onclick=()=>track.scrollBy({left:Number(button.dataset.railStep)*track.firstElementChild.offsetWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
 });
 main.querySelectorAll('[data-model-views]').forEach(button=>{
  const {moreViews,title}=page.sections[+button.dataset.modelViews];
  button.onclick=()=>openLightbox(moreViews,0,title);
 });
 main.querySelectorAll('[data-fixed-rotation]').forEach(rotation=>{
  const {images,title,autoInterval}=page.sections[+rotation.dataset.fixedRotation];
  const frames=[...rotation.querySelectorAll('.rotation-frame')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const media=frames.map(frame=>frame.querySelector('img'));
  const imageAt=index=>{
   if(!media[index]){
    const item=images[index];
    const img=new Image(item.width,item.height);
    img.src='/assets/'+item.src;img.alt=title;
    media[index]=img;
   }
   return media[index];
  };
  let shown=0,target=0,serial=0,visible=false,pending=false;
  const at=(index,offset)=>(index+offset+images.length)%images.length;
  async function change(step){
   target=at(target,step);
   const index=target,request=++serial;
   const next=frames.map((_,slot)=>imageAt(at(index,slot)));
   pending=true;
   const loaded=await Promise.all(next.map(img=>img.decode().then(()=>true,()=>img.complete&&img.naturalWidth>0)));
   if(request!==serial)return;
   pending=false;
   if(!loaded.every(Boolean))return;
   frames.forEach((frame,slot)=>frame.replaceChildren(next[slot]));
   shown=index;
  }
  frames.forEach((frame,slot)=>{frame.onclick=()=>openLightbox(images,at(shown,slot),title);});
  rotation.querySelectorAll('[data-rotation-step]').forEach(button=>{
   button.onclick=()=>change(Number(button.dataset.rotationStep));
  });
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;},{threshold:.35});
  observer.observe(rotation.querySelector('.rotation-frames'));
  const timer=setInterval(()=>{
   if(!visible||pending||document.hidden||reduced.matches||sessionStorage.getItem('portfolio-paused')==='true'||rotation.matches(':hover, :focus-within')||document.querySelector('dialog[open]'))return;
   change(1);
  },autoInterval);
  disposers.push(()=>{serial++;clearInterval(timer);observer.disconnect();});
 });
 main.querySelectorAll('[data-archive-slides]').forEach(el=>{const list=page.sections.find(s=>s.kind==='archive').images[+el.dataset.archiveSlides].slides;carousel(el,list,1800,'Esbossos d’Essentials',{ready:true,link:item=>{el.classList.toggle('rotate-sketch',!!item.rotate);el.style.setProperty('--sketch-turn',(item.rotate||0)+'deg');el.onclick=()=>openLightbox(list,list.indexOf(item),'Esbossos');}});});
 main.querySelectorAll('[data-reader]').forEach(reader=>{
  const readerSection=page.sections[+reader.dataset.reader],images=readerSection.images,readerName=['photo-carousel','audi-prototype'].includes(readerSection.kind)?readerSection.title:readerSection.kind==='publication'?'Catàleg':readerSection.kind==='manual'?'Plànols':'Dossier';let index=0;
  const prev=reader.querySelector('[data-prev-page]'),next=reader.querySelector('[data-next-page]');
  const caption=reader.querySelector('[data-reader-caption]');
  const draw=()=>{const label=images[index].caption||`${readerName} · ${index+1}`;reader.querySelector('.reader-image').innerHTML=`<button type="button" aria-label="Amplia la pàgina ${index+1}">${picture(images[index],label,false)}</button>`;reader.querySelector('.reader-image button').onclick=()=>openLightbox(images,index,readerName);reader.querySelector('[aria-live]').textContent=`${index+1} / ${images.length}`;if(caption)caption.textContent=images[index].caption||'';prev.disabled=index===0;next.disabled=index===images.length-1;};
  prev.onclick=()=>{if(index>0){index--;draw();}};next.onclick=()=>{if(index<images.length-1){index++;draw();}};
  reader.onkeydown=e=>{if(e.key==='ArrowLeft'){e.preventDefault();prev.click();}if(e.key==='ArrowRight'){e.preventDefault();next.click();}};draw();
  if(readerSection.autoInterval&&images.length>1){
   const reduced=matchMedia('(prefers-reduced-motion: reduce)');
   let visible=false;
   const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;});
   observer.observe(reader);
   const timer=setInterval(()=>{
    if(!visible||document.hidden||reduced.matches||sessionStorage.getItem('portfolio-paused')==='true'||reader.matches(':hover, :focus-within')||document.querySelector('dialog[open]'))return;
    index=(index+1)%images.length;
    draw();
   },readerSection.autoInterval);
   disposers.push(()=>{clearInterval(timer);observer.disconnect();});
  }
 });
 main.querySelectorAll('[data-screen-sequence]').forEach(el=>{
  const states=page.sections[+el.dataset.screenSequence].screenSequence;
  carousel(el,states,1450,item=>item.caption,{ready:true});
 });
 main.querySelectorAll('[data-study-slide]').forEach(el=>{
  const section=page.sections[+el.dataset.studySlide],group=+el.dataset.slideGroup;
  const slides=section.slideGroups?.[group]||section.leadSlides;
  const interval=section.slideGroups?2600+group*700:650;
  carousel(el,slides,interval,section.title,{ready:!section.slideGroups,link:item=>{el.onclick=()=>openLightbox(slides,slides.indexOf(item),section.title);}});
 });
 const sequences=page.sections.find(s=>s.kind==='sequences');
 main.querySelectorAll('[data-sequence]').forEach(el=>carousel(el,sequences.series[+el.dataset.sequence],700,'Amulet'));
 main.querySelectorAll('[data-prototype-sequence]').forEach(el=>{
  const images=page.sections[+el.dataset.prototypeSequence].sequence;
  carousel(el,images,500,item=>item.caption,{ready:true,link:item=>{el.onclick=()=>openLightbox(images,images.indexOf(item),'Pistola impresa en 3D');}});
 });
 main.querySelectorAll('.textile-strip').forEach(strip=>{
  const track=strip.closest('.textile-scroll-track'),sticky=track.firstElementChild,ratio=1.35;
  const vertical=track.classList.contains('textile-track-vertical');
  const position=vertical?'scrollTop':'scrollLeft';
  const size=()=>vertical?strip.clientHeight:strip.clientWidth;
  let distance=0,top=0,frame=0;
  const sync=()=>{frame=0;strip[position]=Math.max(0,Math.min(distance,(window.scrollY-top)*ratio));};
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(sync);};
  const measure=()=>{distance=Math.max(0,(vertical?strip.scrollHeight:strip.scrollWidth)-size());const inset=parseFloat(getComputedStyle(sticky).top)||0;top=track.getBoundingClientRect().top+window.scrollY-inset;track.style.height=`${sticky.offsetHeight+distance/ratio}px`;schedule();};
  const move=(position,smooth=true)=>{const target=Math.max(0,Math.min(distance,position));window.scrollTo({top:top+target/ratio,behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});};
  const step=()=>vertical?strip.firstElementChild.offsetHeight+parseFloat(getComputedStyle(strip).rowGap):size()*.7;
  track.querySelector('[data-strip-prev]').onclick=()=>move(strip[position]-step());
  track.querySelector('[data-strip-next]').onclick=()=>move(strip[position]+step());
  const resize=new ResizeObserver(measure);resize.observe(strip);resize.observe(sticky);window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',measure);measure();
  disposers.push(()=>{resize.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',measure);cancelAnimationFrame(frame);});
  if(vertical){
   strip.addEventListener('keydown',e=>{if(e.target===strip&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();move(strip.scrollTop+step()*(e.key==='ArrowDown'?1:-1));}});
   return;
  }
  let down=false,start=0,left=0,moved=false;
  strip.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0){down=true;moved=false;start=e.clientX;left=strip.scrollLeft;strip.classList.add('dragging');}});
  strip.addEventListener('pointermove',e=>{if(down){const delta=e.clientX-start;if(Math.abs(delta)>6)moved=true;if(moved){e.preventDefault();move(left-delta,false);}}});
  const stop=()=>{down=false;strip.classList.remove('dragging');};window.addEventListener('pointerup',stop);disposers.push(()=>window.removeEventListener('pointerup',stop));
  strip.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopImmediatePropagation();moved=false;}},true);
  strip.addEventListener('dragstart',e=>e.preventDefault());
  strip.addEventListener('keydown',e=>{if(e.target===strip&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(strip.scrollLeft+strip.clientWidth*.7*(e.key==='ArrowRight'?1:-1));}});
 });
 return true;
}
