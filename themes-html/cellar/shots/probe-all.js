async () => {
  const pages=['index.html','collection.html','policy.html','page.html','cart.html','search.html','404.html','password.html','blog.html','article.html'];
  const out=[];
  for (const p of pages){
    const f=document.createElement('iframe'); f.style.cssText='position:fixed;left:-3000px;top:0;width:1440px;height:900px'; f.src=p; document.body.appendChild(f);
    await new Promise(r=>f.onload=r); await new Promise(r=>setTimeout(r,800));
    try{ const d=f.contentDocument, w=f.contentWindow;
      out.push({p, h1:d.querySelectorAll('h1').length, broken:[...d.images].filter(i=>i.complete&&i.naturalWidth===0).length, overflow:d.documentElement.scrollWidth>1440, dead:[...d.querySelectorAll('a[href]')].filter(a=>['#',''].includes(a.getAttribute('href'))).length, text:/lorem|Example|·/.test(d.body.innerText)});
    }catch(e){ out.push({p, err:String(e)}) }
    f.remove();
  }
  return out;
}
