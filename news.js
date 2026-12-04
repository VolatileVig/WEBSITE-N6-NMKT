// Vercel serverless function: gom tiêu đề từ RSS của các báo quốc tế
const FEEDS=[['BBC Technology','https://feeds.bbci.co.uk/news/technology/rss.xml'],['IEEE Spectrum','https://spectrum.ieee.org/feeds/feed.rss'],['The Guardian Tech','https://www.theguardian.com/uk/technology/rss'],['MIT Technology Review','https://www.technologyreview.com/feed/'],['Nature','https://www.nature.com/nature.rss']];
const dec=s=>s.replace(/<!\[CDATA\[|\]\]>/g,'').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#0?39;|&apos;/g,"'").trim();
const tag=(x,t)=>{const m=x.match(new RegExp('<'+t+'[^>]*>([\\s\\S]*?)</'+t+'>'));return m?dec(m[1]):''};
async function feed([source,url]){const c=new AbortController(),t=setTimeout(()=>c.abort(),6000);
 try{const r=await fetch(url,{signal:c.signal,headers:{'user-agent':'NMKT-Toolkit/1.0'}});const x=await r.text();
 return [...x.matchAll(/<item[\s>][\s\S]*?<\/item>/g)].slice(0,5).map(m=>{const i=m[0],d=new Date(tag(i,'pubDate'));
  return {source,title:tag(i,'title'),link:tag(i,'link'),ts:+d||0,date:isNaN(d)?'':d.toISOString().slice(0,10)}}).filter(n=>n.title&&/^https?:\/\//.test(n.link))}
 catch(e){return []}finally{clearTimeout(t)}}
module.exports=async(req,res)=>{const all=(await Promise.all(FEEDS.map(feed))).flat().sort((a,b)=>b.ts-a.ts).slice(0,25);
 res.setHeader('Cache-Control','s-maxage=900, stale-while-revalidate=3600');res.status(200).json({items:all.map(({ts,...n})=>n)})};
