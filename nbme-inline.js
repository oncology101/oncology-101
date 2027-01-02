(function(){
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const images=new Map();
 function chunk(i){
  if(window.NBMEImages?.[i])return Promise.resolve();
  let n=Math.floor(i/12);
  if(!images.has(n))images.set(n,new Promise((resolve,reject)=>{
   let s=document.createElement('script');s.src='nbme-images/images-'+String(n).padStart(2,'0')+'.js';
   s.onload=resolve;s.onerror=()=>{images.delete(n);reject(Error('Image unavailable'))};document.head.append(s);
  }));
  return images.get(n);
 }
 const url=async i=>{await chunk(i);return 'data:image/webp;base64,'+window.NBMEImages[i]};
 const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>entries.forEach(e=>{
  if(!e.isIntersecting)return;observer.unobserve(e.target);let img=e.target;
  url(+img.dataset.inlineImage).then(u=>img.src=u).catch(()=>img.alt='Image unavailable');
 }),{rootMargin:'300px'}):null;
 function scan(){document.querySelectorAll('img[data-inline-image]:not([data-watched])').forEach(img=>{
  img.dataset.watched='1';if(observer)observer.observe(img);else url(+img.dataset.inlineImage).then(u=>img.src=u).catch(()=>{});
 })}
 new MutationObserver(scan).observe(document.getElementById('results'),{childList:true,subtree:true});
 window.inlineShots=function(r){
  let ids=window.NBMEInlineMatches[r[0]+'-'+r[1]+'-'+r[2]]||[];
  if(!ids.length)return '<p class="shot-missing">No matching uploaded screenshot identified.</p>';
  function thumb(i){let x=window.NBMEScreens[i];return '<button type="button" class="shot-thumb" data-shot="'+i+'" data-shot-list="'+ids.join(',')+'"><img loading="lazy" data-inline-image="'+i+'" alt="'+esc(x.title)+'"><span>'+esc(x.title)+' · Zoom ↗</span></button>'}
  return '<section class="shot-inline"><strong>Related uploaded screenshots</strong>'+thumb(ids[0])+(ids.length>1?'<details><summary>Show '+(ids.length-1)+' more related screenshots</summary>'+ids.slice(1).map(thumb).join('')+'</details>':'')+'</section>';
 };
 let dialog=document.createElement('dialog');dialog.className='shot-dialog';dialog.setAttribute('aria-label','Screenshot viewer');
 dialog.innerHTML='<div class="shot-tools"><strong id="shot-title"></strong><button data-prev>←</button><button data-next>→</button><button data-zoom>Zoom</button><button data-close>Close</button></div><div class="shot-stage"><img alt=""></div>';
 document.body.append(dialog);let list=[],pos=0,request=0;
 async function show(n){
  if(n<0||n>=list.length)return;pos=n;let i=list[n],seq=++request,x=window.NBMEScreens[i],img=dialog.querySelector('img');
  dialog.querySelector('#shot-title').textContent=x.title+' · '+(n+1)+' / '+list.length;
  dialog.querySelector('[data-prev]').disabled=n===0;dialog.querySelector('[data-next]').disabled=n===list.length-1;
  dialog.querySelector('.shot-stage').classList.remove('zoom');img.removeAttribute('src');img.alt=x.title;
  if(!dialog.open)dialog.showModal();
  try{let u=await url(i);if(seq===request)img.src=u}catch(e){img.alt='Image unavailable'}
 }
 document.addEventListener('click',e=>{
  let b=e.target.closest('[data-shot]');if(!b)return;
  list=b.dataset.shotList.split(',').map(Number);show(list.indexOf(+b.dataset.shot));
 });
 dialog.querySelector('[data-prev]').onclick=()=>show(pos-1);
 dialog.querySelector('[data-next]').onclick=()=>show(pos+1);
 dialog.querySelector('[data-close]').onclick=()=>dialog.close();
 dialog.querySelector('[data-zoom]').onclick=()=>dialog.querySelector('.shot-stage').classList.toggle('zoom');
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(pos-1);if(e.key==='ArrowRight')show(pos+1)});
 scan();
})();
