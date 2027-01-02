(() => {
'use strict';
const slides=[...document.querySelectorAll('.pxs-gallery__slide')];
const dots=[...document.querySelectorAll('#galleryDots button')];
const prev=document.getElementById('galleryPrev'),next=document.getElementById('galleryNext');
const track=document.getElementById('galleryTrack');
const zoom=document.getElementById('galleryZoom'),zoomImage=document.getElementById('galleryZoomImage');
const zoomClose=document.getElementById('galleryZoomClose');
const zoomIn=document.getElementById('galleryZoomIn'),zoomOut=document.getElementById('galleryZoomOut');
const zoomReset=document.getElementById('galleryZoomReset'),zoomViewport=document.getElementById('galleryZoomViewport');
if(!slides.length||!track)return;
let zoomLevel=1,current=0,touchStartX=null;
function show(index){
  current=(index+slides.length)%slides.length;
  slides.forEach((slide,i)=>{
    const active=i===current;
    slide.classList.toggle('is-active',active);
    slide.setAttribute('aria-hidden',String(!active));
  });
  dots.forEach((dot,i)=>{
    const active=i===current;
    dot.classList.toggle('is-active',active);
    if(active)dot.setAttribute('aria-current','true');else dot.removeAttribute('aria-current');
  });
}
function applyZoom(level){
  zoomLevel=Math.max(1,Math.min(3,level));
  zoomImage.classList.toggle('is-zoomed',zoomLevel>1);
  zoomImage.style.width=zoomLevel>1?`min(${190*zoomLevel/2}vw, ${2200*zoomLevel/2}px)`:'';
  if(zoomLevel===1)zoomViewport?.scrollTo({left:0,top:0,behavior:'smooth'});
}
function openZoom(img){
  if(!zoom||!zoomImage||!img||!img.complete||!img.naturalWidth)return;
  zoomImage.src=img.currentSrc||img.src;
  zoomImage.alt=img.alt;
  applyZoom(1);
  if(typeof zoom.showModal==='function')zoom.showModal();else zoom.setAttribute('open','');
  zoomClose?.focus();
}
function closeZoom(){if(!zoom)return;if(typeof zoom.close==='function')zoom.close();else zoom.removeAttribute('open');}
if(prev)prev.addEventListener('click',()=>show(current-1));
if(next)next.addEventListener('click',()=>show(current+1));
dots.forEach((dot,i)=>dot.addEventListener('click',()=>show(i)));
slides.forEach(slide=>{
  const img=slide.querySelector('img'),zoomButton=slide.querySelector('.pxs-gallery__zoom');
  if(!img)return;
  const frame=slide.querySelector('.pxs-gallery__image-frame');
  img.addEventListener('error',()=>{
    if(frame&&!frame.querySelector('.pxs-gallery__image-error')){
      const message=document.createElement('p');
      message.className='pxs-gallery__image-error';
      message.setAttribute('role','status');
      message.textContent='This gallery image could not load. Please refresh the page or check your connection.';
      frame.appendChild(message);
    }
    if(zoomButton)zoomButton.disabled=true;
  });
  img.addEventListener('click',()=>openZoom(img));
  zoomButton?.addEventListener('click',()=>openZoom(img));
});
zoomClose?.addEventListener('click',closeZoom);
zoom?.addEventListener('click',event=>{if(event.target===zoom)closeZoom();});
zoomIn?.addEventListener('click',()=>applyZoom(zoomLevel+.5));
zoomOut?.addEventListener('click',()=>applyZoom(zoomLevel-.5));
zoomReset?.addEventListener('click',()=>applyZoom(1));
document.addEventListener('keydown',event=>{
  const target=event.target;
  const typing=target instanceof HTMLElement&&/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
  if(zoom?.open){if(event.key==='+'||event.key==='=')applyZoom(zoomLevel+.5);if(event.key==='-')applyZoom(zoomLevel-.5);return;}
  if(typing)return;
  if(event.key==='ArrowLeft')show(current-1);
  if(event.key==='ArrowRight')show(current+1);
});
track.addEventListener('touchstart',event=>{touchStartX=event.changedTouches[0]?.clientX??null;},{passive:true});
track.addEventListener('touchend',event=>{
  if(touchStartX===null)return;
  const delta=(event.changedTouches[0]?.clientX??touchStartX)-touchStartX;
  if(Math.abs(delta)>45)show(current+(delta<0?1:-1));
  touchStartX=null;
},{passive:true});
show(0);
})();
