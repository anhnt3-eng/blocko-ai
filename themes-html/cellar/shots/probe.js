async () => {
  window.scrollTo(0, document.body.scrollHeight); await new Promise(r=>setTimeout(r,1200)); window.scrollTo(0,0);
  const rgb=s=>(s.match(/[\d.]+/g)||[]).map(Number);
  const lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
  const bgOf=e=>{for(;e;e=e.parentElement){const c=rgb(getComputedStyle(e).backgroundColor);if(c.length===3||(c[3]??1)===1)return c.slice(0,3);}return [255,255,255]};
  const low=[];
  for(const e of document.querySelectorAll('body *')){ if(!e.offsetParent && getComputedStyle(e).position!=='fixed') continue;
    if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())) continue;
    const cs=getComputedStyle(e); if(cs.visibility==='hidden'||+cs.opacity===0) continue;
    const a=lum(rgb(cs.color)),b=lum(bgOf(e)); const r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    const big=parseFloat(cs.fontSize)>=24||(parseFloat(cs.fontSize)>=18.6&&+cs.fontWeight>=700);
    if(r<(big?3:4.5)) low.push(e.tagName+'.'+(e.className+'').slice(0,30)+' "'+e.textContent.trim().slice(0,25)+'" '+r.toFixed(2)); }
  const small=[...document.querySelectorAll('a,button,input,select,summary')].filter(e=>e.offsetParent).map(e=>[e,e.getBoundingClientRect()]).filter(([e,r])=>r.width>0&&(r.height<24)).map(([e,r])=>e.tagName+' "'+(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,20)+'" '+Math.round(r.width)+'x'+Math.round(r.height));
  return {page:location.pathname.split('/').pop(), w:innerWidth, h1:document.querySelectorAll('h1').length, overflowX:document.documentElement.scrollWidth>innerWidth, broken:[...document.images].filter(i=>i.complete&&i.naturalWidth===0).length, lowContrast:low.slice(0,15), lowCount:low.length, tinyTargets:small.slice(0,10), tinyCount:small.length, deadLinks:[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')).filter(h=>h==='#'||h==='').length};
}
