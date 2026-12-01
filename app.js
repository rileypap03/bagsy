window.BAGSY_VERSION='762a7c23';
{
/* ---------- trip-type scenes: soft 3D illustrations, one per kind of trip ---------- */
const PLACE_KIND = {lisbon:'coast',lisboa:'coast',barcelona:'coast',copenhagen:'city','københavn':'city',rome:'city',roma:'city',paris:'city',london:'city','new york':'city',tokyo:'city',berlin:'city',amsterdam:'city',bruges:'city',porto:'coast',madrid:'city',milan:'city',florence:'city',athens:'coast',nice:'coast',santorini:'coast',ibiza:'tropical',mallorca:'coast',bali:'tropical',cancun:'tropical',maldives:'tropical',dubai:'desert',marrakech:'desert',cairo:'desert',zermatt:'mountains',chamonix:'mountains',innsbruck:'mountains',reykjavik:'snow',cotswolds:'countryside',tuscany:'countryside',provence:'countryside',lapland:'snow',rovaniemi:'snow',tromsø:'snow',tromso:'snow','val thorens':'snow',courchevel:'snow',verbier:'snow','st anton':'snow',niseko:'snow',whistler:'snow','lake como':'lakes',como:'lakes','lake garda':'lakes',garda:'lakes',annecy:'lakes',lucerne:'lakes',luzern:'lakes',geneva:'lakes',bled:'lakes',hallstatt:'lakes','lake district':'lakes',windermere:'lakes',tenerife:'coast',lanzarote:'coast',crete:'coast',algarve:'coast',dubrovnik:'coast',split:'coast',phuket:'tropical',thailand:'tropical',mauritius:'tropical',barbados:'tropical',jamaica:'tropical','sri lanka':'tropical',prague:'city',vienna:'city',budapest:'city',seville:'city',krakow:'city',edinburgh:'city',petra:'desert',jordan:'desert','abu dhabi':'desert',wadi:'desert',scotland:'countryside',devon:'countryside',cornwall:'coast',dordogne:'countryside',yorkshire:'countryside'};
const SCENE_KINDS = ['coast','city','mountains','countryside','tropical','desert','snow','lakes'];
/* the sky colour at the top of each picture, so the area above it blends in */
const SCENE_SKY = {coast:'#e8f9f7',city:'#e2ebee',lakes:'#efecfc',snow:'#e8f3fa',desert:'#f4f5ef',tropical:'#edf6ee',countryside:'#f8f8ed',mountains:'#e8f8f7'};
const OLD_KIND = {lisbon:'coast',barcelona:'coast',copenhagen:'city',rome:'city'};   // trips saved before the 3D scenes
function sceneKind(t){ const k = t.kind || PLACE_KIND[(t.place||'').trim().toLowerCase()] || 'coast'; return OLD_KIND[k] || (SCENE_KINDS.includes(k)?k:'coast'); }
const sceneBg = t => `background:linear-gradient(${SCENE_SKY[sceneKind(t)]},${SCENE_SKY[sceneKind(t)]})`;
function scene(t){ return `<img class="scene" src="img/scene-${sceneKind(t)}.webp" alt="" aria-hidden="true">`; }
const stars = n => `<svg aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%" viewBox="0 0 390 470">${[[40,70],[90,40],[180,30],[250,60],[300,140],[60,150],[370,40],[140,120]].slice(0,n).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.4" fill="#C9D6FF"/>`).join('')}</svg>`;
const flag = t => (t.place||'').trim().toLowerCase()==='lisbon'?`<svg class="flag" viewBox="0 0 24 24" aria-hidden="true"><rect width="10" height="24" fill="#046A38"/><rect x="10" width="14" height="24" fill="#DA291C"/><circle cx="10" cy="12" r="3.8" fill="#FFE000"/></svg>`:`<span class="flag" aria-hidden="true">${esc(((t.place||'?')[0]||'?').toUpperCase())}</span>`;
/* ---------- bag avatars: everyone bagsies a bag, with straps in their colour ---------- */
const BAGS = ['suitcase','backpack','duffel','hatbox','trunk','tote','satchel','bumbag'];
const BAG_NAMES = {suitcase:'Suitcase',backpack:'Backpack',duffel:'Duffel',hatbox:'Hatbox',trunk:'Trunk',tote:'Tote',satchel:'Satchel',bumbag:'Bum bag'};
const BAG_COLS = {mustard:null, terracotta:'#C8603F', sage:'#7E9B7A', blue:'#5F82B0', pink:'#D98A95', navy:'#2C3A5A'};
const BAG_SWATCH = {mustard:'#E2AE3A', terracotta:'#C8603F', sage:'#7E9B7A', blue:'#5F82B0', pink:'#D98A95', navy:'#2C3A5A'};
const COL_ORDER = Object.keys(BAG_COLS);
/* a steady default for anyone who hasn't picked (or still has an old drawn avatar) */
function hashPick(id, list){ let h=0; for(const c of String(id||'x')) h=(h*31+c.charCodeAt(0))>>>0; return list[h%list.length]; }
function bagOf(id, avatar){ const a=avatar||{}; return { bag: BAGS.includes(a.bag)?a.bag:hashPick(id,BAGS), col: BAG_COLS.hasOwnProperty(a.col)?a.col:hashPick(id+'c',COL_ORDER) }; }

/* recolour the mustard straps in the browser, once per bag and colour, and remember the result */
const bagCache = {}, bagWaiting = {};
function hexHsv(h){ const r=parseInt(h.slice(1,3),16)/255,g=parseInt(h.slice(3,5),16)/255,b=parseInt(h.slice(5,7),16)/255; const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn; let hu=0; if(d){ hu=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4; hu/=6; if(hu<0) hu+=1; } return [hu,mx?d/mx:0,mx]; }
function hsvRgb(h,s,v){ const i=Math.floor(h*6),f=h*6-i,p=v*(1-s),q=v*(1-f*s),t=v*(1-(1-f)*s); return [[v,t,p],[q,v,p],[p,v,t],[p,q,v],[t,p,v],[v,p,q]][i%6]; }
function bagSrc(bag,col){
  const base=`img/bag-${bag}.png`, hex=BAG_COLS[col]; if(!hex) return base;
  const k=bag+'/'+col; if(bagCache[k]) return bagCache[k];
  if(!bagWaiting[k]){ bagWaiting[k]=true; const im=new Image(); im.onload=()=>{ try{
      const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; const x=c.getContext('2d'); x.drawImage(im,0,0);
      const d=x.getImageData(0,0,c.width,c.height), p=d.data, [th,ts,tv]=hexHsv(hex);
      for(let i=0;i<p.length;i+=4){ if(!p[i+3]) continue; const [h,s,v]=hexHsv('#'+[p[i],p[i+1],p[i+2]].map(n=>n.toString(16).padStart(2,'0')).join(''));
        if(h>0.08&&h<0.17&&s>0.45){ const nv=Math.min(1,v*(tv<0.6?tv/0.85:Math.min(1.1,tv/0.85))); const [r,g,b]=hsvRgb(th,Math.min(1,ts*(s/0.7)),nv); p[i]=r*255; p[i+1]=g*255; p[i+2]=b*255; } }
      x.putImageData(d,0,0); bagCache[k]=c.toDataURL('image/png');
      document.querySelectorAll(`img[data-bag="${k}"]`).forEach(el=>{ el.src=bagCache[k]; });
    }catch(e){} }; im.src=base; }
  return base;   // shows the mustard one for a moment, then swaps in place
}
function bagImg(bag,col,s,cls='bagav'){ return `<img class="${cls}" data-bag="${bag}/${col}" src="${bagSrc(bag,col)}" width="${s}" height="${s}" alt="" aria-hidden="true">`; }
/* Typical eating-out prices by city, in pounds. Source: Numbeo (crowd-sourced), checked 30 Nov 2026.
   Converted at about £1 = €1.16 = 28.5 Kč. Replace with the live Numbeo API: see COSTS.md. */
const CITY_COSTS = {
  prague:     { name:'Prague',     coffee:2.8, lunch:8.3,  dinner2:42, beer:2.3 },
  lisbon:     { name:'Lisbon',     coffee:2.3, lunch:12.9, dinner2:47, beer:2.6 },
  madeira:    { name:'Madeira',    coffee:1.5, lunch:11.6, dinner2:50, beer:2.2 },
  funchal:    { name:'Madeira',    coffee:1.5, lunch:11.6, dinner2:50, beer:2.2 },
  copenhagen: { name:'Copenhagen', coffee:5.2, lunch:15.1, dinner2:90, beer:7.3 },
  tenerife:   { name:'Tenerife',   coffee:1.5, lunch:15.0, dinner2:50, beer:2.1 },
};
const COST_CHECKED = 'Nov 2026';
function cityCosts(place){ const k=String(place||'').toLowerCase(); return Object.entries(CITY_COSTS).find(([key])=>k.includes(key))?.[1]||null; }
/* one person, one day, split into the four things people actually spend on */
function dayParts(c, style){
  const m = style==='hi'?1.5:1;
  const p = style==='lo'
    ? { coffee:c.coffee, lunch:c.lunch, dinner:c.lunch, drinks:c.beer }
    : { coffee:c.coffee, lunch:c.lunch, dinner:c.dinner2/2, drinks:c.beer*2 };
  return Object.fromEntries(Object.entries(p).map(([k,v])=>[k,v*m]));
}
function dayCost(c, style){ return Math.round(Object.values(dayParts(c,style)).reduce((a,b)=>a+b,0)); }
/* ---------- one payment per person, shared across their parts ----------
   Each person sets one regular payment for a trip. It's stored on every part they're saving for
   with a schedule (pot or account), and Bagsy shares each payment out: the deadline that's soonest
   gets filled first. A deposit is just an earlier deadline. Paid-in-full and as-and-when parts sit outside it. */
const SCHED = p => p.method==='pot'||p.method==='account';
function planParts(t,key){ return t.parts.filter(p=>ownerKey(t,p)===key&&SCHED(p)).sort((a,b)=>String(a.created).localeCompare(String(b.created))||String(a.id).localeCompare(String(b.id))); }
function planOf(t,key){
  const ps=planParts(t,key); if(!ps.length) return null;
  const one=ps.every(p=>p.amt===ps[0].amt&&p.freq===ps[0].freq&&p.scheduleFrom===ps[0].scheduleFrom);
  return { oneoffs:(ps[0].oneoffs||[]), parts:ps, rep:ps[0], amt: one?ps[0].amt:ps.reduce((a,p)=>a+(p.amt||0),0), freq:ps[0].freq, into:ps[0].into,
           checks:ps.some(p=>p.checks), scheduleFrom:ps[0].scheduleFrom, method:ps[0].method };
}
/* bookings come first: flights, stay, package holidays and anything with a deposit; spending money, food and days out after */
const BOOKING=/flight|travel|train|ferry|stay|hotel|villa|apartment|accommodation|package|cruise|holiday|deposit/i;
const tierOf = p => (p.deposit>0||BOOKING.test(p.name)) ? 0 : 1;
/* what still needs covering: bookings first, then extras, each in date order */
/* a part's payments in order: any earlier ones (a deposit, or staggered instalments), then the rest by its own date */
function earlyRows(p){ if(p.instalments&&p.instalments.length) return p.instalments.filter(r=>r.amount>0&&r.due); if(p.deposit>0&&p.depositDue) return [{amount:p.deposit,due:p.depositDue}]; return []; }
const ORDN=['1st','2nd','3rd','4th','5th','6th','7th','8th'];
function payRows(p){ const e=earlyRows(p), early=e.reduce((a,r)=>a+r.amount,0);
  const rows=e.map((r,i)=>({amount:r.amount,due:r.due,label:e.length===1?'deposit':ORDN[i]+' payment'}));
  rows.push({amount:Math.max(0,p.cost-early),due:p.due,label:e.length>1?'final payment':'',final:true}); return rows; }
function buckets(ps){
  const b=[];
  for(const p of ps){ let s=p.saved, carry=0;
    for(const r of payRows(p)){ const take=Math.min(s,r.amount); s-=take; const need=r.amount-take+carry; carry=0;
      if(need<=0) continue;
      if(!r.final&&D(r.due)<TODAY){ carry=need; continue; }   // a date that's passed: roll what's owed into the next payment
      b.push({p,due:r.due,need,dep:!r.final,label:r.label}); } }
  // your own order, if you've set one; otherwise bookings first, then everything else, each by date
  if(ps.some(x=>x.coverOrder!=null)) return b.sort((a,c)=>(a.p.coverOrder??99)-(c.p.coverOrder??99)||D(a.due)-D(c.due));
  return b.sort((a,c)=>tierOf(a.p)-tierOf(c.p)||D(a.due)-D(c.due));
}
/* pour each future payment into the soonest deadline that still needs money */
function allocate(ps,amt,freq,anchor,extras){
  const b=buckets(ps).map(x=>({...x,got:0,hit:null})); if(!b.length) return b;
  const last=b.reduce((m,x)=>D(x.due)>m?D(x.due):m,D(b[0].due));
  const pays=(amt>0?payDates(freq,iso(last),anchor).map(d=>({d,a:amt})):[]).concat((extras||[]).filter(o=>o.amount>0&&D(o.date)>TODAY&&D(o.date)<last).map(o=>({d:D(o.date),a:+o.amount,one:true}))).sort((x,y)=>x.d-y.d);
  for(const {d,a,one} of pays){ let left=a;
    for(const x of b){ if(left<=0) break; if(x.got>=x.need||D(x.due)<=d) continue;
      const put=Math.min(left,x.need-x.got); x.got+=put; left-=put; if(x.got>=x.need){ x.hit=d; if(one) x.one=true; } } }
  return b;
}
/* the smallest regular payment that meets every deadline */
function suggestPlan(ps,freq,anchor,extras){
  const b=buckets(ps); if(!b.length) return 1; const total=b.reduce((a,x)=>a+x.need,0);
  // a deadline with no pay day or one-off before it can't be met by the regular payment, so leave it out (the sheet offers a one-off for it)
  const first=firstPay(freq,addDays(TODAY,-1),anchor), reach=x=>D(x.due)>first||(extras||[]).some(o=>o.amount>0&&D(o.date)>TODAY&&D(o.date)<D(x.due));
  const meets=a=>allocate(ps,a,freq,anchor,extras).every(x=>!reach(x)||x.got>=x.need-0.5);
  if(!meets(Math.ceil(total))) { let cum=0,a=1; for(const x of [...b].sort((m,n)=>D(m.due)-D(n.due))){ cum+=x.need; a=Math.max(a,Math.ceil(cum/Math.max(1,payDates(freq,x.due,anchor).length))); } return a; }
  let lo=1, hi=Math.ceil(total); while(lo<hi){ const mid=(lo+hi)>>1; if(meets(mid)) hi=mid; else lo=mid+1; } return lo;
}
/* a part's share of its owner's plan */
function partPlan(p){
  const t=(A&&A.trips||[]).find(x=>x.parts.includes(p)); if(!t) return null;
  const pl=planOf(t,ownerKey(t,p)); if(!pl||!pl.parts.includes(p)) return null;
  const al=allocate(pl.parts,pl.amt,pl.freq,pl.scheduleFrom,pl.oneoffs); return { t, pl, al, mine:al.filter(x=>x.p===p) };
}
/* split one payment across the plan's parts, soonest deadline first: [{p, amount}] */
function splitPayment(ps,amt){
  const out=new Map(); let left=amt;
  for(const x of buckets(ps)){ if(left<=0) break; const put=Math.min(left,x.need); out.set(x.p,(out.get(x.p)||0)+put); left-=put; }
  if(left>0&&ps.length){ const last=ps[ps.length-1]; out.set(last,(out.get(last)||0)+left); }
  return [...out].map(([p,a])=>({p,amount:Math.round(a*100)/100})).filter(x=>x.amount>0);
}
/* ---------- basics ---------- */
const api = window.bagsyApi;
const DAY = 864e5;
const now0 = new Date(); let TODAY = new Date(Date.UTC(now0.getFullYear(), now0.getMonth(), now0.getDate()));
const BASE_PARTS = [['Flights',''],['Stay',''],['Package holiday',''],['Days out',''],['Spending money','']];
/* how many days before the trip each part is usually needed, who takes it by default, and whether it starts switched on */
const SHORT_PARTS = [['Travel',''],['Stay',''],['Dinner',''],['Tickets',''],['Spending money','']];
const PART_DEF = {'Travel':[21,'me',true],'Dinner':[3,'split',true],'Tickets':[7,'me',false],'Flights':[150,'me',true],'Stay':[100,'partner',true],'Package holiday':[120,'split',false],'Days out':[40,'me',false],'Spending money':[2,'partner',true]};
const partDue = (name,start) => { const d=iso(addDays(D(start),-((PART_DEF[name]||[14])[0]))); return d<iso(TODAY)?iso(addDays(TODAY,7)):d; };
const PLACES = ['Lisbon','Prague','Copenhagen','Madeira'];
/* breakdown bars (flights, stay, spending…) use shades of your own strap colour, not gold */
const shades = () => { const c=(user&&A)?colOf(user.id):'var(--brass)'; return [c,`color-mix(in srgb, ${c} 62%, #fff)`,`color-mix(in srgb, ${c} 38%, #fff)`,`color-mix(in srgb, ${c} 72%, #000)`]; };
const I = (d,s=20,w=2.2)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const IC = {pen:'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',back:'M15 18l-6-6 6-6',plus:'M12 5v14M5 12h14',close:'M6 6l12 12M18 6L6 18',warn:'M12 8v5M12 16.5v.01M10.3 3.9L2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',bulb:'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z',tick:'M5 12.5l4.5 4.5L19 7.5',chev:'M9 6l6 6-6 6',lock:'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3',refresh:'M21 12a9 9 0 1 1-3-6.7M21 4v5h-5',trips:'M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M4 7h16v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM9 11v6M15 11v6',act:'M3 12h4l3-7 4 14 3-7h4',you:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6 8-6s8 2 8 6',share:'M12 3v12M7 8l5-5 5 5M5 14v6h14v-6',gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',mail:'M3 6h18v12H3zM3 7l9 6 9-6',home:'M3 11l9-7 9 7M5 10v10h14V10'};
const PART_IMG = {Travel:'plane',Tickets:'tickets',Dinner:'wallet',Flights:'plane',Stay:'bed','Package holiday':'package','Days out':'tickets','Spending money':'wallet'};
const partIcon = n => `<span class="ico img"><img src="img/${PART_IMG[n]||'case'}.png" alt="" aria-hidden="true"></span>`;
const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => { n=+n||0; return '£'+(Number.isInteger(Math.round(n*100)/100)?Math.round(n).toLocaleString('en-GB'):n.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2})); };
const D = s => new Date(String(s).slice(0,10)+'T00:00:00Z');
const iso = d => d.toISOString().slice(0,10);
const localDay = ts => { const d=new Date(ts); return iso(new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))); };
const DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fmt = (d,day=true)=>(day?DN[d.getUTCDay()]+' ':'')+d.getUTCDate()+' '+MN[d.getUTCMonth()];
const tripEnd = t => new Date(D(t.start).getTime()+t.nights*DAY);
const tripDates = t => { const a=D(t.start), b=tripEnd(t); return a.getUTCMonth()===b.getUTCMonth()?`${a.getUTCDate()}–${b.getUTCDate()} ${MN[b.getUTCMonth()]} ${b.getUTCFullYear()}`:`${fmt(a,false)} – ${fmt(b,false)} ${b.getUTCFullYear()}`; };
const weeksTo = s => Math.max(0,Math.floor((D(s)-TODAY)/(7*DAY)));
const addDays = (d,n) => new Date(d.getTime()+n*DAY);
const nextFridayAfter = d => { const x=addDays(d,1); while(x.getUTCDay()!==5) x.setUTCDate(x.getUTCDate()+1); return x; };
const nextFriday = () => nextFridayAfter(TODAY);
/* pay day: a day of the month (1-31, shortened in short months) or a day of the week (0 Sun - 6 Sat) */
const daysIn=(y,m)=>new Date(Date.UTC(y,m+1,0)).getUTCDate();
const onDay=(y,m,day)=>new Date(Date.UTC(y,m,Math.min(day,daysIn(y,m))));
function payDayOf(freq, anchor){ const a=anchor?D(anchor):null; return freq==='month'?(a?a.getUTCDate():27):(a?a.getUTCDay():5); }
function firstPay(freq, from, anchor){ const day=payDayOf(freq,anchor);
  if(freq==='month'){ let x=onDay(from.getUTCFullYear(),from.getUTCMonth(),day); if(x<=from) x=onDay(from.getUTCFullYear(),from.getUTCMonth()+1,day); return x; }
  const x=new Date(from); x.setUTCDate(x.getUTCDate()+(((day-x.getUTCDay())+7)%7||7)); return x; }
function stepPay(freq, d, anchor){ if(freq==='month'){ return onDay(d.getUTCFullYear(),d.getUTCMonth()+1,payDayOf('month',anchor)); } const x=new Date(d); x.setUTCDate(x.getUTCDate()+(freq==='week'?7:14)); return x; }
/* future payment dates, from the next one after today up to (not including) the due date */
function payDates(freq, due, anchor){ const out=[], end=D(due); let d=firstPay(freq,TODAY,anchor);
  /* fortnightly keeps step with the first payment, not just the weekday */
  if(freq==='fortnight'&&anchor){ const a=D(anchor); if(a>TODAY) d=a; else { d=new Date(a); while(d<=TODAY) d=addDays(d,14); } }
  while(d<end&&out.length<400){ out.push(d); d=stepPay(freq,d,anchor); } return out; }
const ORD=n=>n+(n%100>=11&&n%100<=13?'th':['th','st','nd','rd'][n%10]||'th');
const WDAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function payWhen(freq, anchor){ const d=payDayOf(freq,anchor); return freq==='month'?`on the ${ORD(d)}`:freq==='week'?`every ${WDAY[d]}`:`every other ${WDAY[d]}`; }
const PER={week:'a week',fortnight:'a fortnight',month:'a month'};
const ls = { get(k,d){ try{ const v=localStorage.getItem(k); return v==null?d:JSON.parse(v); }catch(e){ return d; } }, set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} } };

/* ---------- state ---------- */
let A = ls.get('bagsy-cache', null);     // last loaded data, for a fast, offline-friendly start
let user = null, booting = true, offline = false, busy = false, loadErr = '';
let UI = { tab:'trips', screen:{name:'tabs'} };
/* intro cards: shown once before sign-in, or again from You → How Bagsy works */
let intro = ls.get('bagsy-intro',0)?-1:0, introOpen=false;
let plan=null, sheet=null, toast=null, toastTimer=null, auth={ mode:'in', email:'', err:'', sending:false };
let topCol=''; // last colour painted behind the status bar
let splashSeen = false;   // the splash plays every time the app is opened fresh (not when you switch back to it)
const rgbOf=c=>{ if(c[0]==='#'){ const n=parseInt(c.slice(1),16); return [n>>16&255,n>>8&255,n&255]; } return (c.match(/\d+/g)||[0,0,0]).slice(0,3).map(Number); };
const dim=(c,a)=>{ const [r,g,b]=rgbOf(c); return `rgb(${Math.round(r*(1-a)+17*a)},${Math.round(g*(1-a)+18*a)},${Math.round(b*(1-a)+20*a)})`; };
const splashCol='#ECB54E'; // the new splash's background as an iPhone actually shows it (measured from a screenshot, 24 Nov)
const view=document.getElementById('view'), layer=document.getElementById('layer');
const params = new URLSearchParams(location.search);
if(params.get('surprise')) ls.set('bagsy-open-surprise', params.get('surprise'));
if(params.get('join')) ls.set('bagsy-join', params.get('join').toUpperCase());
let navQ = params.get('trip')||params.get('tab') ? { trip:params.get('trip'), tab:params.get('tab') } : null;   // opened from a notification
if(location.search && !/type=recovery/.test(location.search)) history.replaceState(null,'',location.pathname+location.hash);
function applyNav(){ if(!navQ||!A) return; const q=navQ; navQ=null; sheet=null;
  if(q.trip&&trip(q.trip)) UI.screen={name:'trip',id:q.trip}; else { UI.tab=q.tab==='activity'?'activity':'trips'; UI.screen={name:'tabs'}; }
  render(); view.scrollTop=0; }
let push = { on:false, known:false, busy:false, key:'' };   // notifications on this phone

function shape(raw, uid){
  const profiles = {}; for(const p of raw.profiles) profiles[p.id]={...p,name:nameCase(p.name)};
  const trips = raw.trips.map(t=>{
    const members = raw.members.filter(m=>m.trip_id===t.id).map(m=>m.user_id);
    const logs = raw.logs.filter(l=>l.trip_id===t.id);
    const parts = raw.parts.filter(p=>p.trip_id===t.id).map(p=>({
      id:p.id, name:p.name, cost:+p.cost, owner:p.owner, forPartner:p.for_partner, due:p.due, method:p.method, freq:p.freq, amt:+p.amount,
      into:p.into_label||'', checks:p.checks, scheduleFrom:p.schedule_from, created:p.created_at, deposit:+p.deposit||0, bankSet:p.bank_set_at||null, depositDue:p.deposit_due||null, coverOrder:(p.cover_order==null?null:+p.cover_order), instalments:Array.isArray(p.instalments)&&p.instalments.length?p.instalments.map(r=>({amount:+r.amount,due:r.due})):null, oneoffs:Array.isArray(p.oneoffs)?p.oneoffs.map(o=>({amount:+o.amount,date:o.date})):[],
      saved: logs.filter(l=>l.part_id===p.id).reduce((s,l)=>s+(+l.amount),0) }));
    return { id:t.id, place:t.place, kind:t.kind, start:t.start_date, nights:t.nights, partnerName:nameCase(t.partner_name||''), code:t.invite_code, createdBy:t.created_by, members, parts, logs, type:t.trip_type||'holiday', surprise:!!t.surprise, agreed:t.agreed||{}, sur:(raw.surprises||[]).find(x=>x.trip_id===t.id)||null };
  });
  return { uid, profiles, trips, activity:raw.activity, replies:raw.replies, forMe:raw.forMe||[], at:Date.now() };
}
async function reload(){
  if(!user) return;
  try{ const raw = await api.load(user.id); A = shape(raw, user.id); ls.set('bagsy-cache', A); offline=false; loadErr=''; if(navQ){ render(); applyNav(); return; } }
  catch(e){ offline = !navigator.onLine || /fetch|network/i.test(String(e&&e.message)); if(!offline) console.error(e); if(!A) loadErr = friendly(e); }
  render();
}
const me = () => A && A.profiles[user.id] || { id:user&&user.id, name:'' };
const trip = id => A.trips.find(t=>t.id===id);
const total = t => t.parts.reduce((s,p)=>s+p.cost,0), savedOf = t => t.parts.reduce((s,p)=>s+Math.min(p.saved,p.cost),0);
/* the other person on a trip: a joined member, or the name you planned it with */
function partnerOf(t){ const id=t.members.find(m=>m!==user.id); if(id) return { id, name:(A.profiles[id]||{}).name||'Your partner', joined:true }; if(t.partnerName||t.parts.some(p=>p.forPartner)) return { id:'partner:'+t.id, name:t.partnerName||'Your partner', joined:false }; return null; }
const ownerKey = (t,p) => p.owner || (p.forPartner ? 'partner:'+t.id : null);
const nameOf = (t,key) => key===user.id ? (me().name||'You') : key&&key.startsWith('partner:') ? (t.partnerName||'Your partner') : ((A.profiles[key]||{}).name||'Someone');
const isMine = p => p.owner===user.id;
/* part details: what's left after the instalment rows */
const instRest = d => { const c=+String(d.cost).replace(/[^\d.]/g,'')||0, sum=(d.rows||[]).reduce((a,r)=>a+(+String(r.amount).replace(/[^\d.]/g,'')||0),0);
  return sum>=c&&c? 'That adds up to the full cost. Make the payments less than '+money(c)+'.' : 'Then '+money(Math.max(0,c-sum))+(d.rows&&d.rows.length>1?' final payment':'')+' by '+fmt(D(d.due),false)+'.'; };
/* names in normal case: INES or ines → Ines; leaves McDonald or Mary-Jo as typed */
const nameCase = n => String(n||'').replace(/[^\s\-']+/g, w => (w===w.toUpperCase()||w===w.toLowerCase()) ? w.charAt(0).toUpperCase()+w.slice(1).toLowerCase() : w);
/* the line under a part's name: the next payment that's due, then the rest */
const dueCap = p => { if(p.saved>=p.cost||!earlyRows(p).length) return 'Due '+fmt(D(p.due),false);
  let s=p.saved; const rows=payRows(p); for(const r of rows){ if(s>=r.amount){ s-=r.amount; continue; }
    if(r.final) return (rows.length>2?'Final payment':'Rest')+' by '+fmt(D(r.due),false);
    const nm=r.label==='deposit'?'Deposit':r.label[0].toUpperCase()+r.label.slice(1); return nm+' '+money(r.amount-s)+' by '+fmt(D(r.due),false)+' · '+(rows.length>2?'final':'rest')+' by '+fmt(D(p.due),false); }
  return 'Due '+fmt(D(p.due),false); };
/* a deposit still to cover: how much, and by when */
const depLeft = p => p.deposit>0&&p.depositDue&&p.saved<p.deposit ? p.deposit-p.saved : 0;
/* the weekly/monthly amount that covers the deposit by its date and the rest by the due date */
function suggest(p,freq){ const rem=Math.max(0,p.cost-p.saved), n=Math.max(1,payDates(freq,p.due).length); let a=Math.ceil(rem/n);
  const dl=depLeft(p); if(dl&&D(p.depositDue)>TODAY) a=Math.max(a,Math.ceil(dl/Math.max(1,payDates(freq,p.depositDue).length)));
  return Math.max(1,a); }
const PILL=(k,t,tick)=>`<span class="pill pill-${k}">${tick?I(IC.tick,13,3):''}${t}</span>`;
function eatCard(P){
  const c=cityCosts(P.place), sp=P.parts.findIndex(p=>p.on&&p.name==='Spending money'); if(!c||sp<0) return '';
  const st=P.eat||'mid', ppl=P.withPartner&&!P.surprise?2:(P.surprise?2:1), days=Math.max(1,+P.nights||1), day=dayCost(c,st), total=day*ppl*days;
  const f=n=>'£'+(n<10?n.toFixed(2).replace(/\.00$/,''):Math.round(n));
  return `<div class="card eat" style="display:flex;flex-direction:column;gap:12px"><div class="row" style="gap:12px">${partIcon('Spending money')}<div class="col"><span class="b">Eating and drinking in ${esc(c.name)}</span><span class="cap muted">A day for one person</span></div></div>
  <div class="seg" role="group" aria-label="How you like to eat">${[['lo','Thrifty'],['mid','Comfortable'],['hi','Lavish']].map(([k,l])=>`<button data-eat="${k}" aria-pressed="${st===k}">${l}</button>`).join('')}</div>
  ${(()=>{const d=dayParts(c,st);return `<div class="eatgrid" aria-label="A day for one person">${[['coffee','Coffee'],['lunch','Lunch'],['dinner','Dinner'],['drinks',st==='lo'?'A drink':'Drinks']].map(([k,l])=>`<span><b>${f(d[k])}</b>${l}</span>`).join('')}</div>`})()}
  
  <div class="row" style="justify-content:space-between;align-items:baseline"><span class="sm"><b>About ${money(day)} a day</b> each</span><span class="sm muted">${money(total)} for ${days} day${days===1?'':'s'}${ppl>1?' for two':''}</span></div>
  ${+P.parts[sp].cost===total?`<span class="cap ok row" style="gap:6px">${I(IC.tick,14,3)} Set as your spending money</span>`:`<button class="btn s" data-eatuse="${total}" data-eati="${sp}">Use ${money(total)} for spending money</button>`}
  <span class="cap muted">Bagsy’s estimate from Numbeo’s crowd-sourced prices, ${COST_CHECKED}. Covers food and drink, not shopping or days out.</span></div>`;
}
function status(p){
  if(p.saved>=p.cost) return {txt:'Packed',k:'ok'};
  const dl=depLeft(p);
  if(dl&&p.method!=='paid'){
    if(D(p.depositDue)<TODAY) return {txt:'Deposit due',k:'behind',dep:'late',short:dl};
    const pace=Math.ceil(dl/Math.max(1,weeksTo(p.depositDue)));
    if(SCHED(p)){ const pp=partPlan(p), db=pp&&pp.mine.find(x=>x.dep); if(db&&db.got<db.need) return {txt:'Behind',k:'behind',dep:'short',pace}; }
    if(p.method==='adhoc'&&weeksTo(p.depositDue)<2) return {txt:'Deposit soon',k:'behind',dep:'short',pace};
  }
  const rem=p.cost-p.saved, wl=Math.max(1,weeksTo(p.due));
  if(p.method==='adhoc'){ const startD=D(p.created||TODAY), span=Math.max(1,(D(p.due)-startD)/(7*DAY)), el=(TODAY-startD)/(7*DAY); const ideal=p.cost*Math.min(1,el/span); const behind = el>=2 && p.saved < ideal - p.cost*0.05; return behind?{txt:'Behind',k:'behind',pace:Math.ceil(rem/wl)}:{txt:'As and when',k:'muted',pace:Math.ceil(rem/wl)}; }
  if(p.method==='paid') return {txt:'Paid',k:'ok'};
  if(p.method==='none') return {txt:'Not set up',k:'muted'};
  const pp=partPlan(p), miss=pp&&pp.mine.find(x=>x.got<x.need-0.5);
  return miss?{txt:'Behind',k:'behind',short:Math.round(miss.need-miss.got),miss}:{txt:'On track',k:'ok'};
}
function how(p){ return p.method==='none'?'<span class="setup">Set up how you’ll save</span>':p.method==='paid'?'Paid in full':p.method==='adhoc'?'As and when':(()=>{ const pp=partPlan(p); const pre = SCHED(p)?(p.bankSet?(p.method==='pot'?'Pot transfer set up · ':'Standing order set up · '):(isMine(p)?'Not set up in your bank yet · ':'')):''; if(pp&&pp.pl.parts.length>1) return pre+`Part of ${isMine(p)?'your':esc(nameOf(pp.t,ownerKey(pp.t,p)))+'’s'} ${money(pp.pl.amt)} ${pp.pl.freq==='month'?'monthly':pp.pl.freq==='week'?'weekly':'fortnightly'}`; return pre+`Auto ${money(p.amt)} ${payWhen(p.freq,p.scheduleFrom).replace(/^on the /,'on the ')}`; })(); }
/* "Did £x go in?" checks: the latest scheduled payment day that's passed and hasn't been confirmed */
function dueChecks(){
  if(!A) return [];
  const out=[];
  for(const t of A.trips){ const pl=planOf(t,user.id); if(!pl||!pl.checks||!(pl.amt>0)) continue;
    const left=pl.parts.reduce((a,p)=>a+Math.max(0,p.cost-p.saved),0); if(!left) continue;
    const a=D(pl.scheduleFrom); let d=a, last=null; while(d<=TODAY){ last=d; d=pl.freq==='fortnight'?addDays(d,14):stepPay(pl.freq,d,pl.scheduleFrom); }
    if(!last||(TODAY-last)/DAY>21) continue;
    const p=pl.rep, due=iso(last), r=A.replies.find(x=>x.part_id===p.id&&x.due_date===due);
    if(r&&r.reply==='yes') continue;
    if(r&&r.reply==='notyet'){ const c=D(localDay(r.created_at)); const mon=addDays(c,((8-c.getUTCDay())%7)||7); if(TODAY<mon) continue; }
    out.push({ trip:t.id, part:p.id, due, amt:Math.min(pl.amt,left), plan:pl.parts.length>1, names:pl.parts.filter(x=>x.saved<x.cost).map(x=>x.name) });
  }
  for(const t of A.trips){ const pl=planOf(t,user.id); if(!pl) continue; const left=pl.parts.reduce((a,p)=>a+Math.max(0,p.cost-p.saved),0); if(!left) continue;
    for(const o of pl.oneoffs){ const od=D(o.date); if(od>TODAY||(TODAY-od)/DAY>21) continue; const r=A.replies.find(x=>x.part_id===pl.rep.id&&x.due_date===o.date);
      if(r&&r.reply==='yes') continue; if(r&&r.reply==='notyet'){ const c=D(localDay(r.created_at)); const mon=addDays(c,((8-c.getUTCDay())%7)||7); if(TODAY<mon) continue; }
      out.push({ trip:t.id, part:pl.rep.id, due:o.date, amt:Math.min(o.amount,left), plan:true, oneoff:true, names:pl.parts.filter(x=>x.saved<x.cost).map(x=>x.name) }); } }
  return out;
}

/* the next "Did £x go in?" still to come, so Activity can say when it'll next need you */
function nextCheck(){
  if(!A) return null; let best=null;
  for(const t of A.trips){ const pl=planOf(t,user.id); if(!pl) continue; const left=pl.parts.reduce((a,p)=>a+Math.max(0,p.cost-p.saved),0); if(!left) continue;
    if(pl.checks&&pl.amt>0){ let d=D(pl.scheduleFrom), n=0; while(d<=TODAY&&n++<600) d=pl.freq==='fortnight'?addDays(d,14):stepPay(pl.freq,d,pl.scheduleFrom);
      if(!best||d<best.d) best={ d, amt:Math.min(pl.amt,left), t }; }
    for(const o of pl.oneoffs||[]){ const od=D(o.date); if(od>TODAY&&(!best||od<best.d)) best={ d:od, amt:Math.min(o.amount,left), t, oneoff:true }; } }
  return best;
}

/* ---------- avatars ---------- */
const newAv = () => ({ bag:hashPick(user&&user.id,BAGS), col:'mustard' });
function colOf(key,t){
  const prof = key&&!String(key).startsWith('partner:') ? A&&A.profiles[key] : null;
  let b; try{ const mine=bagOf(user.id,me().avatar);
    if(prof){ b=bagOf(key,prof.avatar); if(t&&key!==user.id&&mine.col===b.col) b={...b,col:COL_ORDER[(COL_ORDER.indexOf(b.col)+1)%COL_ORDER.length]}; }
    else if(key===null||key===undefined){ return 'var(--line-control)'; }
    else { b=bagOf('partner:'+(t&&t.partnerName||'?'),null); if(mine.col===b.col) b={...b,col:COL_ORDER[(COL_ORDER.indexOf(b.col)+1)%COL_ORDER.length]}; }
  }catch(e){ return 'var(--brass)'; }
  return BAG_SWATCH[b.col]||'var(--brass)';
}
function av(key,s=40,t){
  const prof = key&&!String(key).startsWith('partner:') ? A&&A.profiles[key] : null;
  if(prof){ let b=bagOf(key,prof.avatar);
    /* two people on one trip never share a colour: the other person shows their next one */
    if(t&&key!==user.id){ const mine=bagOf(user.id,me().avatar); if(mine.col===b.col) b={...b,col:COL_ORDER[(COL_ORDER.indexOf(b.col)+1)%COL_ORDER.length]}; }
    return `<span class="av bag" style="width:${s}px;height:${s}px">${bagImg(b.bag,b.col,s)}</span>`; }
  const nm = t ? (t.partnerName||'?') : '?';   // invited but not joined yet: a stand-in bag, never in your colour, until they pick their own
  let b=bagOf('partner:'+nm,null); try{ const mine=bagOf(user.id,me().avatar); if(mine.col===b.col) b={...b,col:COL_ORDER[(COL_ORDER.indexOf(b.col)+1)%COL_ORDER.length]}; if(mine.bag===b.bag) b={...b,bag:BAGS[(BAGS.indexOf(b.bag)+1)%BAGS.length]}; }catch(e){}
  return `<span class="av bag" style="width:${s}px;height:${s}px">${bagImg(b.bag,b.col,s)}</span>`;
}

/* ---------- rendering ---------- */
function render(){
  if(tipOn&&!(user&&UI.screen.name==='trip')){ document.getElementById('tipov')?.remove(); tipOn=false; }
  TODAY = (n=>new Date(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())))(new Date());
  let chrome='';
  if(booting){ view.innerHTML=`<div class="center"><span class="spin"></span></div>`; }
  else if(api.recovering()){ view.innerHTML=newPassword(); }
  else if(introOpen||(!user&&intro>=0)){ view.innerHTML=introView(); }
  else if(!user){ view.innerHTML=signIn(); }
  else if(!A){ view.innerHTML=loadErr?`<div class="center" style="padding:24px;text-align:center"><p class="behind">${esc(loadErr)}</p><button class="btn sec" data-act="retry" style="max-width:240px">Try again</button><button class="link" data-act="signOut">Sign out</button></div>`:`<div class="center"><span class="spin"></span><p class="muted">Loading your trips…</p></div>`; }
  else if(!me().name){ view.innerHTML=onboarding(); }
  else {
    const sc=UI.screen;
    if(sc.name==='plan'&&!plan) UI.screen={name:'tabs'};
    if(sc.name==='find'&&!find) UI.screen={name:'tabs'};
    if(UI.screen.name==='trip'&&!trip(UI.screen.id)) UI.screen={name:'tabs'};
    if(UI.screen.name==='tabs'&&UI.tab==='trips') setTimeout(checkReveal,0);
    if(UI.screen.name==='tabs'){ view.innerHTML = UI.tab==='trips'?trips():UI.tab==='activity'?activity():you(); chrome=tabbar(); }
    else if(UI.screen.name==='trip'){ const t=trip(UI.screen.id); view.innerHTML = tripView(t); setTimeout(showTip,500);
      // compact bar that slides in once the scene has scrolled away, so Back and Settings are always in reach
      chrome=`<div class="minibar" aria-hidden="true" inert><button class="round" data-act="home" aria-label="Back">${I(IC.back)}</button><span class="b minititle">${flag(t)}${esc(t.place)}</span><button class="round" data-act="tripSettings" aria-label="Trip settings">${I(IC.gear,18,2)}</button></div>`+tabbar(); }
    else if(UI.screen.name==='plan'){ const r=planView(); view.innerHTML=r.main; chrome=`<div class="bottom">${r.bottom}</div>`; }
    else if(UI.screen.name==='find'){ const r=findView(); view.innerHTML=r.main; if(r.bottom) chrome=`<div class="bottom">${r.bottom}</div>`; }
    const pending = ls.get('bagsy-join', null);
    if(pending && !sheet){ sheet={type:'join',code:pending,preview:undefined}; ls.set('bagsy-join',null); loadInvite(sheet); }
  }
  document.getElementById('chrome').innerHTML=chrome;
  const tp=document.querySelector('#chrome .tpill');
  if(tp){ const to=TABS.indexOf(UI.tab); if(lastTabIdx>=0&&lastTabIdx!==to){ tp.getBoundingClientRect(); requestAnimationFrame(()=>{ tp.style.setProperty('--i',to); tp.classList.add('grow'); }); const cur=document.querySelector('#chrome .tab[aria-current=page]'); if(cur) cur.classList.add('pop'); } else tp.style.setProperty('--i',to); lastTabIdx=to; }
  else lastTabIdx=-1;
  if(navigator.setAppBadge){ const n=user&&A?dueChecks().length:0; (n?navigator.setAppBadge(n):navigator.clearAppBadge()).catch(()=>{}); }
  renderLayer();
}
function tabbar(){
  const n=dueChecks().length;
  const t=(k,label,ic)=>`<button class="tab" data-tab="${k}" ${UI.tab===k?'aria-current="page"':''}>${I(IC[ic],22,2)}<span>${label}</span>${k==='activity'&&n?`<span class="badge" aria-hidden="true">${n}</span><span class="sr">, ${n} thing${n===1?'':'s'} need${n===1?'s':''} you</span>`:''}</button>`;
  // the yellow pill is drawn where the last tab was, then glides to the new one (see render)
  const from=lastTabIdx<0?TABS.indexOf(UI.tab):lastTabIdx;
  return `<nav class="tabs" aria-label="Main"><span class="tpill" aria-hidden="true" style="--i:${from}"></span>${t('trips','Trips','trips')}${t('activity','Activity','act')}${t('you','You','you')}</nav>`;
}
const TABS=['trips','activity','you']; let lastTabIdx=-1;
const banner = () => (api.preview?`<div class="pv">Preview mode: everything is saved in this browser only.</div>`:'')+(offline?`<div class="pv off">You’re offline. Showing what was saved last time.</div>`:'');

/* sign in with email and password; new accounts are ready straight away (email confirmation is off in Supabase) */
// "Check your email": one clear next step (open the mail app), a resend with a short wait, and a way back
const RESEND_WAIT=30;
function mailApp(em){ const d=(em.split('@')[1]||'').toLowerCase();
  if(/^(gmail|googlemail)\.com$/.test(d)) return ['Open Gmail', /iPhone|iPad/.test(navigator.userAgent)?'googlegmail://':'https://mail.google.com/'];
  if(/^(icloud|me|mac)\.com$/.test(d)) return ['Open Mail','message://'];
  if(/^(outlook|hotmail|live|msn)\.(com|co\.uk)$/.test(d)) return ['Open Outlook','https://outlook.live.com/mail/'];
  if(/^yahoo\./.test(d)) return ['Open Yahoo Mail','https://mail.yahoo.com/'];
  return null; }
let resendTimer=null;
function sentScreen(e){
  const left=Math.max(0,RESEND_WAIT-Math.floor((Date.now()-(e.sentAt||0))/1000)), app=mailApp(e.email||'');
  clearTimeout(resendTimer); if(left>0) resendTimer=setTimeout(()=>{ if(auth&&auth.mode==='sent'){ const b=document.querySelector('[data-act=resend]'); if(b) render(); } },1000);
  return `<div class="auth">${banner()}<div class="card sent" style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px;padding:28px 20px 20px;margin-top:max(40px,8vh)">
  <img src="img/bag-backpack.png" alt="" style="width:104px;height:104px;object-fit:contain" class="sentbag">
  <div class="col" style="gap:6px;flex:none"><h1 style="margin:0;font-size:1.4118rem;line-height:1.7647rem">Check your email</h1><p class="muted" style="margin:0">We’ve sent a reset link to<br><b style="color:var(--ink)">${esc(e.email)}</b></p></div>
  <p class="sm muted" style="margin:0">Tap the link, choose a new password, then come back here to sign in.</p>
  ${app?`<a class="btn" href="${app[1]}" style="text-decoration:none;display:flex;align-items:center;justify-content:center;color:var(--ink)">${app[0]}</a>`:''}
  <button class="btn ${app?'sec':''}" data-act="resend" ${left?'disabled':''}>${left?`Send it again in ${left}s`:'Send it again'}</button>
  <div class="row" style="justify-content:center;gap:20px;flex:none"><button class="link" data-act="forgot">Use a different email</button><button class="link" data-authmode="in">Sign in</button></div>
  <p class="cap muted" style="margin:0">Not there after a few minutes? Check your junk folder.</p></div></div>`;
}
function signIn(){
  const e=auth, up=e.mode==='up';
  if(e.mode==='sent') return sentScreen(e);
  if(e.mode==='forgot') return `<div class="auth">${banner()}<div class="authtop" style="padding-bottom:0"><img src="img/bagsy-black.svg" alt="Bagsy" style="height:44px"></div>
  <div class="card" style="display:flex;flex-direction:column;gap:12px"><span class="b" style="font-size:1.0588rem">Forgot your password?</span><p class="sm muted" style="margin:0">Put in the email you signed up with and we’ll send you a link to choose a new one.</p><label class="b" for="email">Email</label><input id="email" class="field" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com" value="${esc(e.email)}"><button class="btn" data-act="sendReset" ${e.sending?'disabled':''}>${e.sending?'Sending…':'Send reset link'}</button>${e.err?`<p class="cap behind" role="alert" style="margin:0">${e.err}</p>`:''}
    <button class="link" data-authmode="in" style="align-self:center">Back to sign in</button></div></div>`;
  return `<div class="auth">${banner()}<div class="authtop"><img src="img/bagsy-black.svg" alt="Bagsy" style="height:56px"><p class="muted" style="margin:14px 0 0;font-size:0.9412rem">Split a trip fairly.<br>Each of you bagsies your part.</p></div>
  <div class="card" style="display:flex;flex-direction:column;gap:12px">
    <div class="seg" role="group" aria-label="Sign in or create an account"><button data-authmode="in" aria-pressed="${!up}">Sign in</button><button data-authmode="up" aria-pressed="${up}">Create account</button></div>
    <label class="b" for="email">Email</label><input id="email" class="field" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com" value="${esc(e.email)}">
    <label class="b" for="pw">Password</label><input id="pw" class="field" type="password" autocomplete="${up?'new-password':'current-password'}" placeholder="${up?'At least 8 characters':''}">
    <button class="btn" data-act="auth" ${e.sending?'disabled':''}>${e.sending?(up?'Creating…':'Signing in…'):(up?'Create account':'Sign in')}</button>
    ${e.err?`<p class="cap behind" role="alert" style="margin:0">${e.err}</p>`:''}
    <p class="cap muted" style="margin:0">${up?'Use a password you’ll remember. Your password manager can save it.':'New here? Tap Create account.'}</p></div>
    ${up?`<p class="cap muted" style="margin:0 8px;text-align:center">Bagsy is Paul’s test app. As the person running it, he can see the trips and amounts you add. He won’t look, and he’ll delete them when testing ends.</p>`:`<button class="link" data-act="forgot" style="align-self:center">Forgot your password?</button>`}</div>`;
}
/* arrived from the reset email: choose a new password */
function newPassword(){
  const e=auth;
  return `<div class="auth">${banner()}<div class="authtop" style="padding-bottom:0"><img src="img/bagsy-black.svg" alt="Bagsy" style="height:44px"></div>
  <div class="card" style="display:flex;flex-direction:column;gap:12px">${user?`<span class="b" style="font-size:1.0588rem">Choose a new password</span><p class="sm muted" style="margin:0">For ${esc(user.email||'your account')}.</p>
    <label class="b" for="npw">New password</label><input id="npw" class="field" type="password" autocomplete="new-password" placeholder="At least 8 characters">
    <button class="btn" data-act="savePw" ${e.sending?'disabled':''}>${e.sending?'Saving…':'Save new password'}</button>${e.err?`<p class="cap behind" role="alert" style="margin:0">${e.err}</p>`:''}`
    :`<span class="b" style="font-size:1.0588rem">That link has run out</span><p class="sm muted" style="margin:0">Reset links only work once and for a short time. Ask for a new one.</p><button class="btn" data-act="forgot">Send a new link</button>`}</div></div>`;
}
function onboarding(){
  const d = sheet&&sheet.type==='onboard' ? sheet.draft : (sheet={type:'onboard',draft:newAv(),name:''}).draft;
  return `<div class="auth">${banner()}<div style="padding:8px 8px 0"><h1>Welcome to Bagsy</h1><p class="muted" style="margin:6px 0 0">Tell us your name and bagsy a bag. Your trip partner sees both.</p></div>
  <div class="card" style="display:flex;flex-direction:column;gap:16px"><label class="b" for="nm">Your first name</label><input id="nm" class="field" autocomplete="given-name" value="${esc(sheet.name)}" placeholder="Paul">
  ${avatarControls(d)}
  <button class="btn" data-act="finishOnboard">Let’s go</button></div></div>`;
}
const INTRO=[
  { h:'Split a trip fairly', p:'Plan one trip and break it into parts like flights, stay and spending money, so you know what it really costs before you book.' },
  { h:'Each of you bagsies your part', p:'Decide who covers what, in pounds, and agree it together. Fair doesn’t have to mean half each.' },
  { h:'Your money stays in your bank', p:'Bagsy never holds or moves money. If you like, it can keep an eye on your saving with a quick check on pay day.' }];
function introArt(i){
  const im=(src,st)=>`<img src="img/${src}" alt="" style="position:absolute;${st}">`;
  if(i===0){ const t={place:'Lisbon'}, parts=[['plane.png','Flights',320,320],['bed.png','Stay',480,216],['tickets.png','Days out',120,40],['wallet.png','Spending',148,40]];
    return `<div class="introart" style="background:#FFF4D6;padding:18px;display:flex;flex-direction:column;gap:14px;justify-content:center"><div class="card" style="padding:0;overflow:hidden"><div class="scenehead" style="height:104px;${sceneBg(t)}">${scene(t)}<span class="pill" style="position:absolute;left:12px;top:12px">Lisbon</span></div>
    <div style="padding:12px 16px 14px;display:flex;flex-direction:column;gap:10px"><div class="row" style="align-items:flex-end"><span class="col"><span class="cap muted">9–16 Apr · 20 weeks to go</span><span style="font-size:1.2941rem;line-height:1.6471rem;font-weight:700;letter-spacing:-.03em">£616 <span class="muted" style="font-size:0.8235rem;font-weight:500;letter-spacing:0">of £1,068</span></span></span><span style="padding-bottom:2px">${PILL('ok','58% covered')}</span></div>
    <div style="display:flex;gap:3px;height:6px">${parts.map((p,i)=>`<span class="bar" style="flex:${p[2]}"><i style="width:${Math.round(p[3]/p[2]*100)}%;background:${i%2?BAG_SWATCH.blue:BAG_SWATCH.terracotta}"></i></span>`).join('')}</div></div></div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">${parts.map(p=>`<span style="display:flex;flex-direction:column;align-items:center;gap:2px"><img src="img/${p[0]}" alt="" style="width:44px;height:44px;object-fit:contain"><span class="cap" style="font-weight:600">${p[1]}</span></span>`).join('')}</div></div>`; }
  const row=(bag,col,name,part,icon,amt,of,pct,st)=>`<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="row" style="gap:12px"><span class="av bag" style="width:48px;height:48px">${bagImg(bag,col,48)}</span><span class="col" style="flex:1"><span class="b" style="font-size:1.0588rem">${name}</span><span class="cap muted">bagsied ${part}</span></span>${PILL('ok',st,st==='Packed')}</div><div class="row" style="gap:12px"><img src="img/${icon}" alt="" style="width:48px;height:48px;object-fit:contain"><span class="col" style="flex:1;gap:8px"><span class="row" style="justify-content:space-between"><span style="font-weight:500">${part}</span><span><b>${amt}</b> <span class="muted">of ${of}</span></span></span><span class="bar"><i style="width:${pct}%"></i></span></span></div></div>`;
  if(i===1) return `<div class="introart" style="background:#FFF4D6;padding:18px;display:flex;flex-direction:column;gap:12px;justify-content:center">${row('duffel','blue','You','Flights','plane.png','£336','£336',100,'Packed')}${row('tote','terracotta','Your partner','Stay','bed.png','£240','£583',41,'On track')}</div>`;
  const tick=t=>`<span class="row" style="gap:10px">${I(IC.tick,20,2.4).replace('currentColor','var(--ok)')}${t}</span>`;
  return `<div class="introart" style="background:#FFF4D6;padding:18px;display:flex;flex-direction:column;gap:14px;justify-content:center"><div class="card" style="display:flex;flex-direction:column;gap:14px"><div class="row" style="gap:12px"><img src="img/wallet.png" alt="" style="width:48px;height:48px;object-fit:contain"><span class="col"><span class="b" style="font-size:0.9412rem">Did £20 go in?</span><span class="cap muted">Spending money · Tenerife · payday</span></span></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px" aria-hidden="true"><span class="btn s" style="display:grid;place-items:center">Yes, it went in</span><span class="btn s sec" style="display:grid;place-items:center">Not yet</span></div></div><div style="display:flex;flex-direction:column;gap:10px;padding:0 6px">${tick('Money stays in your own bank')}${tick('No bank login, no card details')}${tick('A nudge on payday, one tap to log')}</div></div>`;
}
function introView(){
  const i=Math.max(0,intro), c=INTRO[i], last=i===INTRO.length-1;
  return `<div class="intro" id="intro"><div class="row" style="justify-content:space-between;height:44px;padding:0 8px">${i?`<button class="round" data-act="introBack" aria-label="Back">${I(IC.back)}</button>`:`<img src="img/bagsy-black.svg" alt="Bagsy" style="height:26px">`}${introOpen?`<button class="round" style="box-shadow:none;background:#fff" data-act="introDone" aria-label="Close">${I(IC.close,18,2.4)}</button>`:`<button class="link" data-act="introDone" style="font-weight:600;color:var(--ink)">Skip</button>`}</div>
  ${introArt(i)}<div style="padding:24px 8px 0;display:flex;flex-direction:column;gap:10px"><h1 style="font-size:1.7647rem;line-height:2.1176rem">${c.h}</h1><p class="muted" style="margin:0;font-size:0.9412rem;line-height:1.4118rem">${c.p}</p></div>
  <div style="flex:1"></div><div class="introdots" role="img" aria-label="Card ${i+1} of ${INTRO.length}">${INTRO.map((_,k)=>`<span class="${k===i?'on':''}"></span>`).join('')}</div>
  ${!last?`<button class="btn" data-act="introNext">Next</button><span class="link" aria-hidden="true" style="visibility:hidden;align-self:center;padding:12px">.</span>`:introOpen?`<button class="btn" data-act="introDone">Done</button><span class="link" aria-hidden="true" style="visibility:hidden;align-self:center;padding:12px">.</span>`:`<button class="btn" data-act="introUp">Create account</button><button class="link" data-act="introIn" style="align-self:center;font-weight:600;color:var(--ink);padding:12px">I already have an account</button>`}</div>`;
}
function firstTrip(){
  return `<div style="padding:8px 8px 0;display:flex;flex-direction:column;gap:6px"><h1 style="font-size:2rem;line-height:2.3529rem">Hi ${esc(me().name)}</h1><p class="muted" style="margin:0;font-size:0.9412rem;line-height:1.4118rem">Let’s plan your first trip. You can invite your partner once it’s planned.</p></div>
  <button class="card row" data-act="plan" style="border:0;text-align:left;width:100%;gap:14px;padding:18px"><img src="img/plane.png" alt="" style="width:64px;height:64px;object-fit:contain"><span class="col" style="flex:1"><span class="b" style="font-size:1.0588rem">Plan a trip</span><span class="sm muted">You know where you’re going</span></span><span class="muted">${I(IC.chev,20,2.2)}</span></button>
  <button class="card" data-act="find" style="border:0;text-align:left;width:100%;padding:0;overflow:hidden;display:flex;flex-direction:column"><img src="img/scene-city.webp" alt="" style="width:100%;height:120px;object-fit:cover;object-position:50% 100%;background:#E2EBEE"><span class="row" style="gap:14px;padding:16px 18px"><span class="col" style="flex:1"><span class="b" style="font-size:1.0588rem">Find ideas</span><span class="sm muted">Not sure where? Pick a feeling and a budget</span></span><span class="muted">${I(IC.chev,20,2.2)}</span></span></button>
  <button class="dash" data-act="enterCode" style="justify-content:flex-start;gap:14px;padding:12px 18px;text-align:left"><img src="img/case.png" alt="" style="width:44px;height:44px;object-fit:contain"><span class="col"><span class="b">Got an invite code?</span><span class="sm muted" style="font-weight:400">Join your partner’s trip</span></span></button>`;
}
/* one-time tips on your first trip: how you'll save, Log a saving, invite your partner */
let tipOn=false;
function tipTargets(){ const t=trip(UI.screen.id); if(!t) return []; const pt=partnerOf(t);
  return [ { el:document.querySelector('#view .setup')?.closest('[data-part]'), h:'Set up how you’ll save', p:'Tap a part to choose a pot and an amount. Bagsy nudges you on payday.' },
           { el:document.querySelector('#view [data-log]'), h:'Put some money aside? Tap here to log it.', p:'Your partner sees it straight away, and the bar fills up.' },
           { el:pt&&!pt.joined?document.querySelector('#view [data-act=share]'):null, h:`Invite ${pt?esc(pt.name):'your partner'}`, p:'Send the link. They sign in and their parts are waiting for them.' } ]; }
function showTip(){
  if(tipOn||sheet||UI.screen.name!=='trip') return; let n=ls.get('bagsy-tips',0); const ts=tipTargets();
  while(n<3&&!(ts[n]&&ts[n].el)) n++;
  if(n>=3){ ls.set('bagsy-tips',3); return; }
  const tg=ts[n]; tipOn=true; tg.el.scrollIntoView({block:'center',behavior:'smooth'});
  setTimeout(()=>{ const ph=document.getElementById('phone').getBoundingClientRect(), r=tg.el.getBoundingClientRect();
    const top=r.top-ph.top, below=top+r.height+16, bub=190, up=below+bub>ph.height-24;
    const el=document.createElement('div'); el.className='tipov'; el.id='tipov';
    el.innerHTML=`<div class="tipspot" style="left:${r.left-ph.left-6}px;top:${top-6}px;width:${r.width+12}px;height:${r.height+12}px"></div>
    <div class="tipbub${up?' up':''}" role="dialog" aria-label="Tip" style="${up?`bottom:${ph.height-top+16}px`:`top:${below}px`}"><span class="tipn">TIP ${n+1} OF 3</span><span class="tiph">${tg.h}</span><span class="tipp">${tg.p}</span><span class="row" style="justify-content:space-between"><button class="link" data-act="tipSkip" style="color:#B9BDBB">Skip tips</button><button class="btn s" data-act="tipNext" style="width:auto;padding:0 22px">Got it</button></span></div>`;
    document.getElementById('phone').appendChild(el); topTint(); },420);
}
function endTip(next){ document.getElementById('tipov')?.remove(); tipOn=false; topTint(); ls.set('bagsy-tips',next); if(next<3) setTimeout(showTip,150); }
function trips(){
  const live=A.trips.filter(t=>tripEnd(t)>=TODAY), past=A.trips.filter(t=>tripEnd(t)<TODAY), checks=dueChecks();
  let h=`<div class="pad">${banner()}<div class="top"><h1>Trips</h1><button class="round" data-act="plan" aria-label="Plan a trip">${I(IC.plus,18,2.4)}</button></div>`;
  h+=forMeCards();
  if(UI.firstPreview) return `<div class="pad">${banner()}<h1 class="sr">Trips</h1>`+firstTrip()+`<button class="link" data-act="firstBack" style="align-self:center">Back to my trips</button></div>`;
  if(!live.length&&!past.length&&!h.includes('data-reveal')&&!forMeCards()) return `<div class="pad">${banner()}<h1 class="sr">Trips</h1>`+firstTrip()+`</div>`;
  if(!live.length) h+=`<div class="card" style="text-align:center;padding:28px 20px;display:flex;flex-direction:column;gap:12px"><h1 style="font-size:1.4118rem">Where to next?</h1><p class="muted" style="margin:0">Plan a trip, split it into parts, and invite the person you’re going with.</p><button class="btn" data-act="plan">Plan a trip</button><button class="btn sec" data-act="find">Help me choose where</button></div>`;
  else { h+=`<h2>Coming up</h2>`; for(const t of live){ const tot=total(t),sv=savedOf(t),pct=tot?Math.round(sv/tot*100):0, pt=partnerOf(t);
    h+=`<button class="card" data-open="${t.id}" style="padding:0;overflow:hidden;border:0;text-align:left;width:100%"><div class="scenehead" style="${sceneBg(t)}">${scene(t)}<span class="pill" style="position:absolute;left:12px;top:12px">${flag(t)}${esc(t.place)}</span><span style="position:absolute;right:10px;top:6px;display:flex;gap:2px">${[user.id].concat(pt?[pt.id]:[]).map(p=>av(p,44,t)).join('')}</span></div>
    <div style="padding:14px 16px 16px;display:flex;flex-direction:column;gap:12px"><div class="row" style="align-items:flex-end"><div class="col"><span class="cap muted">${tripDates(t)} · ${weeksTo(t.start)} weeks to go</span><span style="font-size:1.5294rem;line-height:1.8824rem;font-weight:700;letter-spacing:-.03em">${money(sv)} <span class="muted" style="font-size:0.8824rem;font-weight:500;letter-spacing:0">of ${money(tot)}</span></span></div><span style="padding-bottom:2px">${PILL('ok',pct+'% covered')}</span></div>
    <div style="display:flex;gap:3px;height:6px">${t.parts.map(p=>`<span class="bar" style="flex:${p.cost||1}"><i style="width:${p.cost?Math.min(100,p.saved/p.cost*100):0}%;background:${colOf(ownerKey(t,p),t)}"></i></span>`).join('')}</div>
    ${t.surprise?`<span class="notice" style="padding:10px 12px;align-items:center">🎁 <span class="b" style="color:var(--ink)">Surprise${t.sur&&t.sur.to_user?' for '+esc(nameOf(t,t.sur.to_user)):''}</span> ${t.sur&&t.sur.revealed_at?'Revealed':t.sur&&t.sur.save_date_at?'Save the date sent':'Still a secret'}</span>`:''}
    ${pt&&!pt.joined?`<span class="notice" style="padding:10px 12px;align-items:center"><span class="b" style="color:var(--ink)">Invite ${esc(pt.name)}</span> They haven’t joined yet</span>`:''}
    ${checks.filter(c=>c.trip===t.id).map(c=>`<span class="notice" style="padding:10px 12px;align-items:center"><span class="b" style="color:var(--ink)">Did ${money(c.amt)} go in?</span> ${c.plan?'Your '+esc(t.place)+' saving':esc((t.parts.find(p=>p.id===c.part)||{}).name)}</span>`).join('')}</div></button>`; } }
  h+=`${live.length?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px"><button class="btn" data-act="plan">${I(IC.plus,16,2.6)} Plan a trip</button><button class="btn sec" data-act="find">Find ideas</button></div>`:''}<button class="link" data-act="enterCode" style="align-self:center">Got an invite code?</button>`;
  h+=`<h2>Been and gone</h2>`+(past.length?past.map(t=>`<button class="card row" data-open="${t.id}" style="border:0;text-align:left;width:100%"><span class="ico" style="border-radius:22px">${I(IC.trips,22,2)}</span><span class="col"><span class="b">${esc(t.place)}</span><span class="cap muted">${tripDates(t)}</span></span><span class="b">${money(savedOf(t))}</span></button>`).join(''):`<p class="sm muted" style="margin:0 8px">Finished trips land here, with what each part really cost.</p>`);
  return h+`</div>`;
}
/* ---------- the split: who's covering what, in pounds, and agreeing it together ----------
   Amounts only, never percentages: fair is whatever you both agree, not half each. */
const splitSig = t => t.parts.map(p=>p.id+':'+(ownerKey(t,p)||'-')+':'+Math.round(p.cost)).sort().join('|');
function agreeState(t){
  const pt=partnerOf(t); if(!pt||t.surprise) return null;
  const sig=splitSig(t), ag=t.agreed||{}, mine=ag[user.id], theirs=pt.joined?ag[pt.id]:null;
  const okMe=!!(mine&&mine.sig===sig), okThem=!!(theirs&&theirs.sig===sig);
  return { pt, okMe, okThem, both:okMe&&okThem, changed:!!((mine&&!okMe)||(theirs&&!okThem)), at:okMe&&okThem?[mine.at,theirs.at].sort().pop():null };
}
const coverList = (t,key) => t.parts.filter(p=>ownerKey(t,p)===key);
const coverSum = (t,key) => coverList(t,key).reduce((a,p)=>a+p.cost,0);
function coverCard(t){
  const s=agreeState(t); if(!s) return '';
  const row=(key,label)=>{ const ps=coverList(t,key); return `<div class="row" style="gap:12px;align-items:flex-start"><span style="width:12px;height:12px;border-radius:6px;background:${key?colOf(key,t):'var(--line-control)'};margin-top:5px;flex:none" aria-hidden="true"></span><div class="col" style="flex:1;gap:2px"><div class="row" style="justify-content:space-between;gap:8px"><span class="b">${label}</span><span class="b">${money(coverSum(t,key))}</span></div><span class="cap muted">${ps.length?ps.map(p=>esc(p.name)+' '+money(p.cost)).join(' · '):'Nothing bagsied yet'}</span></div></div>`; };
  const line=`<div style="height:1px;background:var(--line-subtle)"></div>`;
  let foot;
  if(s.both) foot=`<div class="row" style="gap:8px">${PILL('ok','Agreed',1)}<span class="cap muted">You and ${esc(s.pt.name)} · ${fmt(D(localDay(s.at)),false)}</span></div>`;
  else if(!s.pt.joined) foot=`<span class="cap muted">You can agree it together once ${esc(s.pt.name)} has joined.</span>`;
  else if(s.okMe) foot=`<span class="cap muted">You’ve agreed. Waiting for ${esc(s.pt.name)}.</span>`;
  else foot=`<button class="btn" data-agree="${t.id}">${s.changed?'Agree the new split':'Agree the split'}</button><span class="cap muted" style="text-align:center">${s.changed?'Something’s changed since you agreed, so it needs you both again.':'You’ll both say you’re happy with it. You can change it any time.'}</span>`;
  return `<div class="card" style="display:flex;flex-direction:column;gap:14px"><h2 style="margin:0">Who’s covering what</h2>${row(user.id,'You')}${line}${row(s.pt.id,esc(s.pt.name))}${t.parts.some(p=>!ownerKey(t,p))?line+row(null,'Nobody yet'):''}${foot}</div>`;
}
function agreeSheet(){
  const t=trip(sheet.trip), s=t&&agreeState(t); if(!s) return '';
  const box=(key,label)=>`<div style="background:var(--surface-page);border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:10px"><div class="row" style="gap:10px"><span style="width:12px;height:12px;border-radius:6px;background:${colOf(key,t)};flex:none" aria-hidden="true"></span><span class="b" style="flex:1">${label}</span><span class="b">${money(coverSum(t,key))}</span></div>${coverList(t,key).map(p=>`<div class="row sm" style="justify-content:space-between;padding-left:22px"><span>${esc(p.name)}</span><span>${money(p.cost)}</span></div>`).join('')||'<span class="sm muted" style="padding-left:22px">Nothing yet</span>'}</div>`;
  return wrap('agree','agt',`${sheetHead('agt','Agree the split',esc(t.place)+' · '+money(total(t)))}
  <p class="sm muted" style="margin:0">Here’s who’s covering what. When you’re both happy, Bagsy marks the plan as agreed.</p>
  ${box(user.id,'You’re covering')}${box(s.pt.id,esc(s.pt.name)+' is covering')}
  <p class="cap muted" style="margin:0">${s.okThem?esc(s.pt.name)+' has already agreed.':esc(s.pt.name)+' gets asked too.'} If either of you changes a part later, you’ll both agree again.</p>
  <button class="btn" data-act="doAgree" ${busy?'disabled':''}>I’m happy with this</button><button class="btn sec" data-act="closeSheet">Change something first</button>`);
}
async function agreeSplit(tid){
  if(busy) return; busy=true; renderLayer();
  try{ await reload(); const t=trip(tid); const ag={...(t.agreed||{}),[user.id]:{at:new Date().toISOString(),sig:splitSig(t)}};
    await api.updateTrip(tid,{agreed:ag}); await api.addActivity(tid,'agreed',{});
    busy=false; sheet=null; await reload(); const s=agreeState(trip(tid));
    showToast(s&&s.both?`Agreed. You and ${esc(s.pt.name)} are on the same page.`:`Agreed. ${esc(s?s.pt.name:'Your partner')} will be asked too.`);
  }catch(e){ busy=false; sheet=null; renderLayer(); fail(e); }   // close the sheet so the reason isn't hidden behind it
}
/* once the split's agreed, keeping an eye on saving is an optional extra */
function savingOffer(t){
  const s=agreeState(t); if(s&&!s.both) return '';
  const mine=t.parts.filter(p=>isMine(p)&&p.saved<p.cost); if(!mine.length||mine.some(p=>p.method!=='none')||ls.get('bagsy-nosave-'+t.id,false)) return '';
  return `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="row" style="gap:12px"><img src="img/wallet.png" alt="" style="width:44px;height:44px;object-fit:contain"><div class="col"><span class="b">Want Bagsy to keep an eye on saving?</span><span class="cap muted">Set one payment from your pay day and get a quick “Did it go in?” Totally optional.</span></div></div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"><button class="btn s" data-part="${mine[0].id}">Yes, set it up</button><button class="btn s sec" data-act="noSave" data-trip="${t.id}">No thanks</button></div></div>`;
}
/* Bagsy can't see your bank, so it asks once whether the standing order is set up, then trusts you */
function bankPrompt(t){
  const pl=planOf(t,user.id); if(!pl||pl.rep.bankSet||!(pl.amt>0)) return '';
  const left=pl.parts.reduce((a,p)=>a+Math.max(0,p.cost-p.saved),0); if(!left) return '';
  const what=`${money(pl.amt)} ${pl.freq==='month'?'a month':pl.freq==='week'?'a week':'a fortnight'} into ${esc(pl.into||'your pot')}, ${payWhen(pl.freq,pl.scheduleFrom)}`;
  return `<div class="notice" style="margin:4px 0 12px">${I(IC.bulb,20,2)}<div class="col" style="gap:6px"><span><b style="color:var(--ink)">Set it up in your bank:</b> ${what}.</span><span class="row" style="gap:16px"><button class="link" style="padding:0;color:var(--ink)" data-act="banked" data-trip="${t.id}">I’ve set it up</button></span></div></div>`;
}
async function markBanked(tid){
  const t=trip(tid), pl=t&&planOf(t,user.id); if(!pl||busy) return; busy=true;
  try{ const at=new Date().toISOString(); for(const p of pl.parts) await api.updatePart(p.id,{bank_set_at:at}); busy=false; await reload(); showToast(pl.checks?'Nice. Bagsy will check in on pay day.':'Nice. That’s your saving sorted.'); }
  catch(e){ busy=false; fail(e); }
}
function tripView(t){
  const tot=total(t), sv=savedOf(t), pct=tot?Math.round(sv/tot*100):0, pt=partnerOf(t);
  const mine=t.parts.filter(p=>isMine(p)&&(p.method==='pot'||p.method==='account')&&p.saved<p.cost);
  const mpl=planOf(t,user.id), mleft=mpl?mpl.parts.reduce((a,p)=>a+Math.max(0,p.cost-p.saved),0):0;
  const nxt = mpl&&mleft?`Next saving <b style="color:var(--ink)">${money(Math.min(mpl.amt,mleft))} on ${fmt(payDates(mpl.freq,addDays(D(t.start),400),mpl.scheduleFrom)[0]||firstPay(mpl.freq,TODAY,mpl.scheduleFrom))}</b>`:`No regular saving set up yet`;
  const people=[user.id].concat(pt?[pt.id]:[]);
  let h=`<div class="mast" data-sky="${SCENE_SKY[sceneKind(t)]}" style="${sceneBg(t)}">${scene(t)}<div class="in"><div class="row" style="width:100%;justify-content:space-between;height:52px"><button class="round veil" data-act="home" aria-label="Back">${I(IC.back)}</button><span class="pill" style="font-size:0.8824rem">${flag(t)}${esc(t.place)}</span><button class="round veil" data-act="tripSettings" aria-label="Trip settings">${I(IC.gear,18,2)}</button></div>
  <div class="row" style="gap:8px;margin-top:18px;color:var(--on-mast-muted)"><span style="display:flex;gap:2px">${people.map(p=>av(p,36,t)).join('')}</span>${tripDates(t)}${pt?' · you and '+esc(pt.name):''}</div>
  <div class="amt">${money(sv)}</div><div style="margin-top:8px;color:var(--on-mast-muted)"><b style="color:var(--ok-mast)">${pct}% covered</b> of ${money(tot)} · ${weeksTo(t.start)} weeks to go</div>
  <div class="split" style="width:280px;margin-top:16px">${t.parts.map(p=>`<span style="flex:${p.cost||1}"><i style="width:${p.cost?Math.min(100,p.saved/p.cost*100):0}%;background:${colOf(ownerKey(t,p),t)}"></i></span>`).join('')}</div>
  <div class="row sm" style="gap:6px;margin-top:14px;color:var(--on-mast-muted)">${I(IC.refresh,15,2.4).replace('currentColor','var(--ok-mast)')}${nxt}</div></div></div><div class="pad" style="padding-top:12px">${banner()}`;
  if(t.surprise) h+=surpriseCard(t);
  if(pt&&!pt.joined) h+=`<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="row">${av(pt.id,44,t)}<div class="col"><span class="b" style="font-size:0.9412rem">Invite ${esc(pt.name)}</span><span class="cap muted">Send the link. They sign in with their email and the parts you set aside become theirs.</span></div></div><div class="codebox"><span class="cap muted">Invite code</span><span class="code-big">${esc(t.code)}</span></div><button class="btn" data-act="share" data-trip="${t.id}">${I(IC.share,18,2.2)} Share invite link</button></div>`;
  h+=coverCard(t)+savingOffer(t);
  const owners = people.concat(t.parts.some(p=>!ownerKey(t,p))?[null]:[]);
  for(const who of owners){
    const ps=t.parts.filter(p=>ownerKey(t,p)===who); if(who===null&&!ps.length) continue;
    const s1=ps.reduce((s,p)=>s+Math.min(p.saved,p.cost),0), s2=ps.reduce((s,p)=>s+p.cost,0), mineCard = who===user.id;
    h+=`<div class="card" style="padding:16px 16px 0"><div class="ownhd">${who?av(who,48,t):`<span class="av I" style="width:44px;height:44px">?</span>`}<span class="col" style="flex:1;min-width:0"><span class="ownnm">${who===null?'Nobody yet':mineCard?'You':esc(nameOf(t,who))}</span>${s2?`<span class="cap muted">${money(s1)} of ${money(s2)} saved</span>`:''}</span>${s2?`<span class="ownpct">${Math.round(s1/s2*100)}%</span>`:''}</div>`;
    if(!ps.length) h+=`<p class="sm muted" style="margin:0 0 12px">Nothing bagsied yet.</p>`;
    if(mineCard) h+=bankPrompt(t);
    for(const p of ps){ const st=status(p);
      h+=`<button class="prow" data-part="${p.id}" style="display:flex;gap:12px;padding:12px 0;width:100%;border:0;background:none;text-align:left">${partIcon(p.name)}<span class="col" style="gap:8px"><span class="row" style="align-items:flex-start;gap:8px"><span class="col"><span class="pnm">${esc(p.name)}</span><span class="cap muted">${dueCap(p)} · ${p.method==='none'&&!mineCard?'Not set up yet':how(p)}</span></span><span class="col" style="flex:none;align-items:flex-end"><span class="pam">${money(p.saved)}</span>${st.txt==='Packed'?PILL('ok','Packed',1):`<span class="cap muted" style="font-weight:500">of ${money(p.cost)}</span>`}</span></span><span class="bar" style="height:4px;position:relative"><i style="width:${p.cost?Math.min(100,p.saved/p.cost*100):0}%;background:${colOf(ownerKey(t,p),t)}"></i>${p.deposit>0&&p.deposit<p.cost?`<b class="depmark" style="left:${p.deposit/p.cost*100}%"></b>`:''}</span></span></button>`;
      if(st.k==='behind'){ const pace=st.pace||Math.ceil(st.short/Math.max(1,weeksTo(p.due)));
        const dw=earlyRows(p).length>1?'1st payment':'deposit'; const msg = st.dep==='late' ? `The ${money(p.deposit)} ${dw} for ${esc(p.name)} was due ${fmt(D(p.depositDue),false)}. Already paid it? Log it so it counts.`
          : st.dep ? `The ${esc(p.name)} ${dw} is behind. ${money(pace)} a week from now covers the ${money(p.deposit)} ${dw} by ${fmt(D(p.depositDue),false)}.`
          : st.miss ? `${esc(p.name)}${st.miss.label?'’s '+st.miss.label:''} will be ${money(st.short)} short on ${fmt(D(st.miss.due),false)}.`
          : `${esc(p.name)} is behind. ${money(pace)} a week from now gets it there by ${fmt(D(p.due),false)}.`;
        h+=`<div class="notice" style="margin:4px 0 8px">${I(IC.warn,18,2)}<div class="col" style="gap:6px"><span>${msg}</span><span class="row" style="gap:16px">${mineCard?(st.dep==='late'?`<button class="link" style="padding:0;color:var(--ink)" data-log="${t.id}" data-for="${p.id}" data-amt0="${st.short}">Log the ${dw}</button>`:`<button class="link" style="padding:0;color:var(--ink)" data-part="${p.id}">Change how I save</button>`):`<button class="link" style="padding:0;color:var(--ink)" data-log="${t.id}" data-for="${p.id}">Help ${esc(nameOf(t,who))} out</button>`}</span></div></div>`; } }
    if(who!==null) h+=`<div class="divider"></div><button data-log="${t.id}" data-who="${who}" style="display:flex;align-items:center;justify-content:center;gap:8px;height:52px;width:100%;border:0;background:none;font-weight:600"><span style="width:24px;height:24px;border-radius:12px;background:${mineCard?'var(--yellow)':'var(--line-subtle)'};display:grid;place-items:center">${I(IC.plus,14,2.6)}</span>Log a saving${mineCard?'':' for '+esc(nameOf(t,who))}</button>`;
    h+=`</div>`;
  }
  return h+`<button class="dash" data-act="addPartSheet" data-trip="${t.id}">${I(IC.plus,16,2.4)} Add a part</button><p class="demo">Bagsy never moves money. You log what goes into your own accounts.</p></div>`;
}
const AKIND = (e,t) => {
  const d=e.data||{}, who=e.user_id===user.id?'You':esc((A.profiles[e.user_id]||{}).name||'Someone'), whose = id => id===user.id?(e.user_id===user.id?'':'your '):esc(nameOf(t,id))+'’s ';
  switch(e.kind){
    case 'planned': return { text:`${who} planned ${esc(t.place)}: ${money(d.total)} in ${d.parts} parts`, meta:tripDates(t) };
    case 'joined': return { text:`${who} joined ${esc(t.place)}`, meta:'From the invite' };
    case 'log': return { text:`${who} put ${money(d.amount)} into ${d.owner&&d.owner!==e.user_id?whose(d.owner):''}${esc(d.part)}`, meta:d.split&&d.saved==null?(d.split.length>1?(d.check?'Confirmed · ':'')+d.split.map(x=>money(x.amount)+' '+esc(x.part)).join(', '):(d.check?'Confirmed':'Logged')):`${d.check?'Confirmed · ':''}now ${money(d.saved)} of ${money(d.cost)}`, amt:'+'+money(d.amount), tag:d.saved!=null&&d.saved>=d.cost?'Packed':'', k:'ok', lead:'' };
    case 'plan': return { text:`${who} changed ${esc(d.part)} to ${esc(d.desc)}`, meta:esc(t.place) };
    case 'packed': return { text:`${esc(d.part)} ${/s$/i.test(d.part)?'are':'is'} packed`, meta:`${who} paid ${money(d.amount)} in full`, amt:money(d.amount), tag:'Packed', k:'ok', lead:'part:'+d.part };
    case 'agreed': return { text:`${who} agreed the split for ${esc(t.place)}`, meta:'Who’s covering what' };
    case 'part': return { text:`${who} added ${esc(d.part)} to ${esc(t.place)}`, meta:money(d.cost) };
    default: return { text:`${who} updated ${esc(t.place)}`, meta:'' };
  }
};
function activity(){
  const checks=dueChecks();
  let h=`<div class="pad">${banner()}<div class="top"><h1>Activity</h1></div>`;
  h+=`<h2 style="margin-top:4px">Needs you</h2>`;
  if(checks.length){ for(const c of checks){ const t=trip(c.trip), p=t.parts.find(x=>x.id===c.part);
    h+=`<div class="card" style="display:flex;flex-direction:column;gap:14px"><div class="row">${c.plan?av(user.id,40,t):partIcon(p.name)}<div class="col"><span class="b" style="font-size:0.9412rem">Did ${c.oneoff?'your '+money(c.amt)+' one-off':money(c.amt)} go in?</span><span class="cap muted">${c.plan?'Your '+esc(t.place)+' saving for '+c.names.map(esc).join(', ').replace(/, ([^,]*)$/,' and $1'):esc(p.name)+' · '+esc(t.place)} · ${fmt(D(c.due))}${p.into?' into '+esc(p.into):''}</span></div></div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"><button class="btn s" data-yes="${c.part}" data-due="${c.due}">Yes, it went in</button><button class="btn s sec" data-notyet="${c.part}" data-due="${c.due}">Not yet</button></div></div>`; } }
  const live=A.trips.filter(t=>D(t.start)>=TODAY), todo=[];
  for(const t of live){ const pt=partnerOf(t);
    for(const p of t.parts){ const st=status(p); if(st.k!=='behind') continue; const k=ownerKey(t,p), mine=k===user.id, who=mine?'':nameOf(t,k)+'’s ';
      const pace=st.pace||Math.ceil((st.short||0)/Math.max(1,weeksTo(p.due)));
      todo.push(`<div class="card" style="display:flex;flex-direction:column;gap:14px"><div class="row">${partIcon(p.name)}<div class="col"><span class="b" style="font-size:0.9412rem">${who}${esc(mine?p.name:p.name.toLowerCase())} ${/s$/i.test(p.name)?'are':'is'} behind</span><span class="cap muted">${esc(t.place)}${pace?` · about ${money(pace)} a week gets it there by ${fmt(D(p.due))}`:''}</span></div></div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${mine?`<button class="btn s" data-log="${t.id}" data-for="${p.id}">Log a saving</button><button class="btn s sec" data-gopart="${t.id}|${p.id}">Change my plan</button>`:`<button class="btn s" data-log="${t.id}" data-for="${p.id}" data-who="${esc(k)}">Help ${esc(nameOf(t,k))} out</button><button class="btn s sec" data-open="${t.id}">See the trip</button>`}</div></div>`); }
    { const s=agreeState(t); if(s&&s.pt.joined&&!s.okMe) todo.push(`<div class="card" style="display:flex;flex-direction:column;gap:14px"><div class="row">${av(pt.id,40,t)}<div class="col"><span class="b" style="font-size:0.9412rem">${s.changed?'Agree the new split for ':'Agree the split for '}${esc(t.place)}</span><span class="cap muted">${s.okThem?esc(pt.name)+' has agreed. Have a look and say if you’re happy.':'See who’s covering what and say if you’re happy.'}</span></div></div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"><button class="btn s" data-agree="${t.id}">Have a look</button><button class="btn s sec" data-open="${t.id}">See the trip</button></div></div>`); }
    if(pt&&!pt.joined) todo.push(`<div class="card" style="display:flex;flex-direction:column;gap:14px"><div class="row">${av(pt.id,40,t)}<div class="col"><span class="b" style="font-size:0.9412rem">${esc(pt.name)} hasn’t joined ${esc(t.place)} yet</span><span class="cap muted">Send the invite code so they can see and save for their parts</span></div></div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"><button class="btn s" data-act="share" data-trip="${t.id}">Send invite</button><button class="btn s sec" data-open="${t.id}">See the trip</button></div></div>`); }
  h+=todo.join('');
  if(!checks.length&&!todo.length){ const nx=nextCheck();
    h+=`<div class="card row" style="gap:12px">${`<span style="width:40px;height:40px;border-radius:20px;background:var(--surface-page);color:var(--ok);display:grid;place-items:center;flex:none">${I(IC.tick,20,2.6)}</span>`}<div class="col"><span class="b" style="font-size:0.9412rem">Nothing to check today</span><span class="cap muted">${nx?`Next: ${nx.oneoff?'your '+money(nx.amt)+' one-off':money(nx.amt)} on ${fmt(nx.d)} for ${esc(nx.t.place)}`:'When a payment day comes round, Bagsy asks here if it went in'}</span></div></div>`; }
  const rows=A.activity.map(e=>({e,t:trip(e.trip_id)})).filter(x=>x.t);
  h+=`<h2 style="margin-top:24px">What’s happened</h2>`;
  if(!rows.length) h+=`<div class="card" style="text-align:center"><p class="muted" style="margin:0">Nothing yet. When you or your partner plan, log or change something, it shows up here.</p></div>`;
  const mon=addDays(TODAY,-((TODAY.getUTCDay()+6)%7)), lab=day=>{ const x=D(day), n=Math.round((TODAY-x)/DAY); return n<=0?'Today':n===1?'Yesterday':x>=mon?'Earlier this week':x>=addDays(mon,-7)?'Last week':'Earlier'; };
  const groups={}; for(const r of rows){ const g=lab(localDay(r.e.created_at)); (groups[g]=groups[g]||[]).push(r); }
  for(const g of ['Today','Yesterday','Earlier this week','Last week','Earlier']) if(groups[g]){ h+=`<div class="grp">${g}</div><div class="card" style="padding:4px 16px">`+groups[g].map(({e,t},i)=>{
    const x=AKIND(e,t), dd=new Date(e.created_at), when=g==='Today'||g==='Yesterday'?dd.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):g==='Earlier'?fmt(D(localDay(e.created_at)),false):DN[dd.getDay()];
    const lead = x.lead&&x.lead.startsWith('part:')?partIcon(x.lead.slice(5)).replace('class="ico img"','class="ico img" style="width:36px;height:36px"').replace('<img ','<img style="width:40px;height:40px;margin:-2px" '):av(e.user_id,40,t);
    const pname=(x.lead&&x.lead.startsWith('part:')?x.lead.slice(5):(e.data&&e.data.part))||'', pp=pname&&t.parts.find(q=>q.name===pname);
    const go=pp&&pp.saved<pp.cost?`data-gopart="${t.id}|${pp.id}"`:`data-open="${t.id}"`, lbl=pp&&pp.saved<pp.cost?`Open ${esc(pp.name)} in ${esc(t.place)}`:`Open ${esc(t.place)}`;
    return `<button class="actrow row" ${go} aria-label="${x.text.replace(/<[^>]+>/g,'').replace(/"/g,'')}. ${lbl}" style="${i?'border-top:1px solid var(--line-subtle)':''}">${lead}<div class="col"><span style="font-weight:500">${x.text}</span><span class="cap muted">${when}${x.meta?' · '+x.meta:''}</span></div>${x.amt?`<div class="col" style="flex:none;align-items:flex-end"><span class="b">${esc(x.amt)}</span>${x.tag?PILL(x.k==='behind'?'behind':'ok',esc(x.tag),x.tag==='Packed'):''}</div>`:''}<span class="actchev" aria-hidden="true">${I(IC.chev,16,2.2)}</span></button>`; }).join('')+`</div>`; }
  return h+`</div>`;
}
function you(){
  const mine=A.trips.flatMap(t=>t.parts.filter(isMine).map(p=>({t,p})));
  const s1=mine.reduce((s,x)=>s+Math.min(x.p.saved,x.p.cost),0), s2=mine.reduce((s,x)=>s+x.p.cost,0);
  const behind=mine.some(x=>status(x.p).k==='behind');
  const partners={}; for(const t of A.trips){ const pt=partnerOf(t); if(pt){ (partners[pt.id]=partners[pt.id]||{pt,t,trips:[]}).trips.push(t.place); } }
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  return `<div class="pad">${banner()}<div class="top"><h1>You</h1></div><div class="card row"><button class="avbtn" data-act="editMe" aria-label="Change your name and bag">${av(user.id,72)}<span class="pen" aria-hidden="true">${I(IC.pen,12,2.2)}</span></button><div class="col"><span class="b" style="font-size:1rem">${esc(me().name)}</span><span class="cap muted">${esc(user.email||'')}</span></div></div>
  <h2>Your saving</h2>${!mine.length?`<div class="card"><span class="muted">Once you bagsy a part of a trip, what you’ve saved shows here.</span></div>`:`<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="row" style="align-items:baseline"><span style="font-size:1.5294rem;font-weight:700;letter-spacing:-.03em">${money(s1)}</span><span class="muted">of ${money(s2)}</span><span style="margin-left:auto">${!mine.length?'':behind?PILL('behind','Something’s behind'):PILL('ok','On track')}</span></div><span class="bar"><i style="width:${s2?s1/s2*100:0}%;background:${colOf(user.id)}"></i></span><span class="cap muted">Payment-day checks show up in Activity${navigator.setAppBadge?' and on the app icon':''}.</span></div>`}
  ${mine.length?`<h2>Where your money sits</h2>${[...new Set(mine.map(x=>x.t.id))].map(tid=>{ const t=trip(tid), rows=mine.filter(x=>x.t.id===tid);
    return `<p class="cap muted b" style="margin:14px 4px 6px">${esc(t.place)}</p><div class="card" style="padding:4px 16px">${rows.map(({p},i)=>{ const none=p.method==='none';
      const how=none?'':p.method==='paid'?'Paid in full':p.method==='adhoc'?'As and when':(p.method==='pot'?'A pot in my banking app':'Another account')+(p.into?' · '+esc(p.into):'');
      return `<button class="actrow row" data-gopart="${t.id}|${p.id}" aria-label="${esc(p.name)}, ${esc(t.place)}: ${none?'not set up yet. Set it up':how+'. Change'}" style="padding:12px 0;${i?'border-top:1px solid var(--line-subtle)':''}">${partIcon(p.name)}<div class="col"><span class="b">${esc(p.name)}</span>${none?`<span class="cap" style="color:var(--behind-ink);font-weight:600">Not set up yet · Set it up</span>`:`<span class="cap muted">${how}</span>`}</div><span class="actchev" aria-hidden="true">${I(IC.chev,16,2.2)}</span></button>`; }).join('')}</div>`; }).join('')}<p class="cap muted" style="margin:10px 4px 0">Bagsy never moves your money. Your partner sees what you’ve saved for each part, never your balance.</p>`:''}
  ${Object.keys(partners).length?`<h2>Your people</h2><div class="card" style="padding:4px 16px">${Object.values(partners).map(({pt,t,trips},i)=>`<div class="row" style="padding:12px 0;${i?'border-top:1px solid var(--line-subtle)':''}">${av(pt.id,44,t)}<span class="b" style="flex:1">${esc(pt.name)}</span><span class="cap muted">${pt.joined?'':'Invited · '}${trips.map(esc).join(', ')}</span></div>`).join('')}</div>`:''}
  <h2>Notifications</h2>${notifyCard(standalone,ios)}
  ${standalone?'':`<h2>Put Bagsy on your home screen</h2><div class="card sm" style="display:flex;flex-direction:column;gap:6px">${ios?`<span>1. Open this page in <b>Safari</b>.</span><span>2. Tap the Share button, then <b>Add to Home Screen</b>.</span><span>3. Open Bagsy from your home screen and sign in once more.</span>`:`<span>Open your browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>.</span>`}</div>`}
  <h2>Getting started</h2><div class="card" style="padding:4px 16px">
    <button class="row fbrow" data-act="howItWorks"><span class="col"><span class="b">How Bagsy works</span><span class="cap muted">The three intro cards new people see</span></span><span class="muted" aria-hidden="true">${I(IC.chev,18,2.2)}</span></button>
    <button class="row fbrow" data-act="tipsReset" style="border-top:1px solid var(--line-subtle)"><span class="col"><span class="b">Show the trip tips again</span><span class="cap muted">They appear next time you open a trip</span></span><span class="muted" aria-hidden="true">${I(IC.chev,18,2.2)}</span></button>
    <button class="row fbrow" data-act="firstPreview" style="border-top:1px solid var(--line-subtle)"><span class="col"><span class="b">See the first-trip screen</span><span class="cap muted">What someone with no trips sees after signing up</span></span><span class="muted" aria-hidden="true">${I(IC.chev,18,2.2)}</span></button></div>
  <h2>Help make Bagsy better</h2><button class="card row fbcard" data-act="feedback"><span class="col"><span class="b">Send feedback</span><span class="cap muted">What’s confusing, broken or missing? Paul reads every one.</span></span><span class="muted" aria-hidden="true">${I(IC.chev,18,2.2)}</span></button>
  <button class="btn" data-act="signOut" style="margin-top:12px;background:var(--ink);color:#fff">Sign out</button>
  ${api.preview?`<h2>Preview tools</h2><div class="card" style="display:flex;flex-direction:column;gap:10px"><span class="cap muted">Pretend to be someone else to test the partner side. Sign out, then create another account with a different email.</span>${api._users().filter(u=>u.id!==user.id).map(u=>`<button class="btn s sec" data-switch="${u.id}">Switch to ${esc(u.name||u.email)}</button>`).join('')}<button class="btn s sec" data-act="wipe">Wipe preview data</button></div>`:''}
  <p class="demo">Bagsy ${window.BAGSY_VERSION||''}</p></div>`;
}
/* ---------- notifications ---------- */
const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
function notifyCard(standalone,ios){
  const wrap = x => `<div class="card" style="display:flex;flex-direction:column;gap:12px">${x}</div>`;
  if(api.preview) return wrap(`<span class="sm muted">Notifications work in the real app, not in preview.</span>`);
  if(!canPush()) return wrap(`<span class="sm muted">${ios&&!standalone?'Put Bagsy on your home screen first (see below), then open it from there to turn on notifications.':'This browser can’t show notifications. Try Bagsy on your phone.'}</span>`);
  if(push.known&&!push.key) return wrap(`<span class="sm muted">Notifications aren’t switched on for Bagsy yet.</span>`);
  if(Notification.permission==='denied') return wrap(`<span class="sm muted">Notifications are blocked for Bagsy. Turn them on in your phone’s Settings → Notifications → Bagsy, then come back here.</span>`);
  if(!push.on) return wrap(`<span class="sm">Get a nudge on payment day, when ${partnerWord()} logs a saving, and if something’s running behind.</span><button class="btn" data-act="pushOn" ${push.busy?'disabled':''}>${push.busy?'Turning on…':'Turn on notifications'}</button>`);
  const n = Object.assign({checks:true,partner:true,behind:true}, me().notify||{});
  const sw=(k,t,sub)=>`<label class="row" style="min-height:44px"><span class="col"><span class="b">${t}</span><span class="cap muted">${sub}</span></span><input type="checkbox" class="switch" data-notify="${k}" ${n[k]!==false?'checked':''}></label>`;
  return wrap(sw('checks','Payment days','“Did £25 go in?” on the day your saving is due')+sw('partner',`When ${partnerWord()} saves`,'They log a saving, pay a part in full or join a trip')+sw('behind','Running behind','A Sunday nudge if a part won’t make it, and deposits due')
    +`<div class="row" style="gap:16px"><button class="link" data-act="pushTest" style="padding:4px 0">Send a test</button><button class="link" data-act="pushOff" style="padding:4px 0;margin-left:auto;color:var(--ink-muted)">Turn off on this phone</button></div>`);
}
function partnerWord(){ const names=[...new Set(A.trips.map(partnerOf).filter(Boolean).map(p=>p.name))]; return names.length===1?esc(names[0]):'your partner'; }
const keyBytes = b => { const s=atob((b+'='.repeat((4-b.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/')); return Uint8Array.from(s,c=>c.charCodeAt(0)); };
async function pushCheck(){ if(!canPush()||api.preview||!user) return; try{ push.key=await api.pushKey().catch(()=>''); push.known=true; render(); const r=await navigator.serviceWorker.ready, s=await r.pushManager.getSubscription(); push.on=!!s&&Notification.permission==='granted'; push.known=true; if(push.on) api.savePush(s).catch(()=>{}); render(); }catch(e){} }
async function pushOn(){
  push.busy=true; render();
  try{
    const perm = await Notification.requestPermission();
    if(perm!=='granted'){ push.busy=false; render(); showToast(perm==='denied'?'Notifications are blocked. You can allow them in your phone’s Settings.':'No problem. You can turn them on here any time.'); return; }
    const r = await navigator.serviceWorker.ready;
    let s = await r.pushManager.getSubscription();
    if(!push.key) push.key = await api.pushKey();
    if(!push.key) throw new Error('Notifications aren’t switched on for Bagsy yet.');
    if(!s) s = await r.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:keyBytes(push.key) });
    await api.savePush(s); push.on=true; push.busy=false; render(); showToast('Notifications are on for this phone.');
  }catch(e){ push.busy=false; render(); fail(e); }
}
async function pushOff(quiet){
  if(!canPush()||api.preview) return;
  try{ const r=await navigator.serviceWorker.ready, s=await r.pushManager.getSubscription(); if(s){ await api.dropPush(s.endpoint).catch(()=>{}); await s.unsubscribe(); } }catch(e){}
  push.on=false; if(!quiet){ render(); showToast('Notifications are off on this phone.'); }
}
async function setNotify(k,v){ const n=Object.assign({checks:true,partner:true,behind:true}, me().notify||{}, {[k]:v}); try{ await api.saveProfile(user.id,{ notify:n }); A.profiles[user.id].notify=n; ls.set('bagsy-cache',A); }catch(e){ fail(e); render(); } }

/* ---------- plan a trip ---------- */
function planView(){
  const P=plan, step=P.step;
  const head=`<div style="display:flex;flex-direction:column;gap:10px;padding:0 4px"><div class="row" style="justify-content:space-between;height:52px"><button class="round" data-act="planback" aria-label="Back">${I(IC.back)}</button><span class="b" style="font-size:0.9412rem">New trip</span><span class="cap muted" style="width:44px;text-align:right">${step} of 3</span></div><div style="display:flex;gap:4px;height:4px" role="img" aria-label="Step ${step} of 3">${[1,2,3].map(i=>`<span style="flex:1;border-radius:2px;background:${i<=step?'var(--ink)':'var(--line)'}"></span>`).join('')}</div></div>`;
  let body='', bottom='';
  const pn = P.partnerName.trim()||'them';
  if(step===1){
    const kind = sceneKind({place:P.place,kind:P.kind}), preset = false;
    const short=P.type==='short', ideas=short?dateIdeas():[], co=coMembers();
    body=`<div style="padding:4px 8px 0"><h1>${P.surprise?'Where are you taking them?':'Where are you going?'}</h1><p class="muted" style="margin:6px 0 0">${P.surprise?'Plan it in secret. They only see it when you’re ready.':'Plan it now. You’ll invite the other person at the end.'}</p></div>
    ${P.fromIdea?`<div class="notice">${I(IC.bulb,20,2)}<span>Filled in from your idea, with rough costs for each part. Change anything you like.</span></div>`:P.place.trim()?'':`<button class="card row" data-act="findFromPlan" style="border:0;text-align:left;width:100%;gap:12px">${partIcon('Package holiday')}<span class="col" style="flex:1"><span class="b">Not sure where yet?</span><span class="cap muted">Find places that fit your budget, with real flight prices</span></span>${I('M9 18l6-6-6-6',18,2.4)}</button>`}
    <div class="seg" role="group" aria-label="Kind of trip">${[['holiday','Holiday'],['short','Short break']].map(([k,l])=>`<button data-ttype="${k}" aria-pressed="${(P.type||'holiday')===k}">${l}</button>`).join('')}</div>
    <div class="card" style="display:flex;flex-direction:column;gap:14px"><label class="b" for="place">Where</label><input id="place" class="field" value="${esc(P.place)}" placeholder="A city or somewhere warm" autocomplete="off"><div class="chips">${PLACES.map(p=>`<button class="chip" data-place="${p}" aria-pressed="${P.place===p}">${p}</button>`).join('')}</div>
    <div id="scenePrev" class="scenebox" style="${sceneBg({place:P.place,kind:P.kind})}">${scene({place:P.place,kind:P.kind})}</div>
    ${preset?'':`<div class="chips" role="group" aria-label="Scene">${SCENE_KINDS.map(k=>`<button class="chip" data-kind="${k}" aria-pressed="${kind===k}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div>`}
    ${short?`<span class="b">When</span><div class="chips" role="group" aria-label="Date ideas">${ideas.map(([lab,st,n])=>`<button class="chip" data-idea="${st}" data-in="${n}" aria-pressed="${P.start===st&&P.nights===n}">${lab}</button>`).join('')}</div>`:''}
    <label class="b" for="start">First night</label><input id="start" type="date" class="field" value="${P.start}" min="${iso(TODAY)}">
    <div class="row"><span class="col"><span class="b">Nights</span><span class="cap muted">Roughly is fine</span></span><div class="stepper" style="padding:0;background:none"><button data-nights="-1" aria-label="One less night">−</button><span class="b" style="min-width:28px;text-align:center;font-size:1rem" aria-live="polite">${P.nights}</span><button data-nights="1" aria-label="One more night">+</button></div></div>
    <label class="row" style="border-top:1px solid var(--line-subtle);padding-top:12px"><span class="col"><span class="b">It’s a surprise 🎁</span><span class="cap muted">You plan and save on your own. They don’t see anything until you send a save the date or reveal it.</span></span><input type="checkbox" class="switch" id="surprise" ${P.surprise?'checked':''}></label>
    ${P.surprise?`<span class="b">Who’s it for?</span>${co.length?`<div class="chips" role="group" aria-label="Who it’s for">${co.map(id=>`<button class="chip" data-sfor="${id}" aria-pressed="${P.forUser===id}">${esc(nameOf(null,id))}</button>`).join('')}</div>`:`<span class="cap muted">They need to be on one of your trips in Bagsy first. You can still plan it now and choose them later.</span>`}`:`<label class="row" for="withPartner" style="border-top:1px solid var(--line-subtle);padding-top:12px"><span class="col"><span class="b">Going with someone</span><span class="cap muted">Turn off to save for it on your own</span></span><input type="checkbox" class="switch" id="withPartner" ${P.withPartner?'checked':''}></label>`}
    ${P.withPartner&&!P.surprise?`<label class="b" for="pname">Who’s coming?</label><input id="pname" class="field" value="${esc(P.partnerName)}" placeholder="Their first name" autocomplete="off">`:''}</div>`;
    bottom=`<button class="btn" data-act="planNext" ${P.place.trim()&&(P.surprise||!P.withPartner||P.partnerName.trim())?'':'disabled'}>Next: what does it need?</button>`;
  } else if(step===2){
    const chosen=P.parts.filter(p=>p.on), tot=chosen.reduce((s,p)=>s+(+p.cost||0),0), wk=Math.max(1,weeksTo(P.start));
    body=`<div style="padding:4px 8px 0"><h1>What does the trip need?</h1><p class="muted" style="margin:6px 0 0">Pick the parts and give each a rough cost. You can change them later.</p></div>
    <div class="card plist" role="list">${P.parts.map((p,i)=>`<div class="prow2 ${p.on?'on':''}" role="listitem">${partIcon(p.name).replace('class="ico img"',`class="ico img" style="opacity:${p.on?1:.5}"`)}<label class="pname" for="cost${i}">${esc(p.name)}</label>${p.on?`<div class="pcost"><span class="muted">£</span><input id="cost${i}" inputmode="numeric" data-cost="${i}" value="${p.cost}" placeholder="0" aria-label="${esc(p.name)} cost"></div>`:`<span class="cap muted">Not added</span>`}<button class="ptick" data-toggle="${i}" aria-pressed="${!!p.on}" aria-label="${p.on?'Remove':'Add'} ${esc(p.name)}">${p.on?I(IC.tick,14,3):''}</button></div>`).join('')}</div>
    ${eatCard(P)}
    ${P.adding?`<div class="card" style="display:flex;flex-direction:column;gap:10px"><label class="b" for="newName">Your own part</label><input id="newName" class="field" placeholder="Insurance, a big dinner…"><div class="money"><span class="b muted">£</span><input id="newCost" inputmode="numeric" placeholder="Rough cost"></div><button class="btn s" data-act="addPlanPart">Add part</button></div>`:`<button class="dash" data-act="adding">${I(IC.plus,16,2.4)} Add your own part</button>`}
    <div class="notice">${I(IC.bulb,20,2)}<span>Flights and hotel booked as one deal? Add <b>Package holiday</b> instead, and split it between you on the next step. A rough cost is fine for now; you can change it later.</span></div>`;
    bottom=`<div class="row" style="align-items:baseline;justify-content:space-between"><span class="muted">Trip total · ${chosen.length} part${chosen.length===1?'':'s'}</span><span style="font-size:1.8824rem;font-weight:700;letter-spacing:-.03em" id="planTotal">${money(tot)}</span></div>
    <div class="splitc">${chosen.map((p,i)=>`<span style="flex:${+p.cost||1};background:${shades()[i%4]}"></span>`).join('')}</div>
    <div class="sm muted">About <b style="color:var(--ink)" id="planWeek">${money(Math.ceil(tot/wk))} a week</b>${P.withPartner?' between you':''}, over ${wk} weeks</div>
    ${chosen.length&&!chosen.every(p=>+p.cost>0)?`<span class="cap muted" id="costHint">Add a cost to each part to carry on.</span>`:''}<button class="btn" data-act="planNext" ${chosen.length&&chosen.every(p=>+p.cost>0)?'':'disabled'}>Next: who’s bagsying what</button>`;
  } else {
    const chosen=P.parts.filter(p=>p.on);
    body=`<div style="padding:4px 8px 0"><h1>Who’s bagsying what?</h1><p class="muted" style="margin:6px 0 0">Give each part an owner, or split it between you, and a date it’s needed by. Money stays in each person’s own bank.</p></div>
    ${chosen.map(p=>{ const i=P.parts.indexOf(p); return `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="row">${partIcon(p.name)}<span class="col"><span class="b" style="font-size:0.9412rem">${esc(p.name)}</span><span class="cap muted">${money(+p.cost||0)}</span></span></div>${P.withPartner?`<div class="seg" role="group" aria-label="Who bagsies ${esc(p.name)}">${['me','partner','split'].map(w=>`<button data-owner="${i}" data-w="${w}" aria-pressed="${p.owner===w}">${w==='me'?'Me':w==='split'?'Split it':esc(pn)}</button>`).join('')}</div>${p.owner==='split'?`<span class="cap muted">You each save ${money(Math.round((+p.cost||0)/2))} towards it, in your own bank.</span>`:''}`:''}<label class="cap muted" for="due${i}">${p.depOn?'Rest needed by':'Needed by'}</label><input id="due${i}" type="date" class="field" data-due="${i}" value="${p.due}" min="${iso(TODAY)}">
    ${!P.withPartner||p.owner!=='partner'?`<div class="row" style="min-height:44px;border-top:1px solid var(--line-subtle);padding-top:12px"><label class="col" for="had${i}"><span class="b">Already saved some?</span><span class="cap muted">${P.withPartner&&p.owner==='split'?'Towards your half. Leave blank if not':'Leave blank if not'}</span></label><div class="money" style="height:48px;width:120px;flex:none;background:#fff;border:1.5px solid var(--line-control)"><span class="b muted">£</span><input id="had${i}" inputmode="decimal" enterkeyhint="done" data-had="${i}" value="${esc(p.had||'')}" placeholder="0"></div></div>`:''}
    ${p.name==='Package holiday'||p.depOn?`<label class="row" style="min-height:44px;border-top:1px solid var(--line-subtle);padding-top:12px"><span class="col"><span class="b">Paying a deposit first?</span><span class="cap muted">Most package holidays take a deposit when you book</span></span><input type="checkbox" class="switch" data-depon="${i}" ${p.depOn?'checked':''}></label>
    ${p.depOn?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div class="col"><label class="cap muted" for="dep${i}">Deposit${p.owner==='split'&&P.withPartner?' (total)':''}</label><div class="money" style="height:48px;background:#fff;border:1.5px solid var(--line-control)"><span class="b muted">£</span><input id="dep${i}" inputmode="numeric" data-dep="${i}" value="${esc(p.dep||'')}" placeholder="0"></div></div><div class="col"><label class="cap muted" for="depd${i}">Deposit by</label><input id="depd${i}" type="date" class="field" data-depdue="${i}" value="${p.depDue}" min="${iso(TODAY)}"></div></div>`:''}`:''}</div>`; }).join('')}`;
    const mine=chosen.reduce((s,p)=>s+(!P.withPartner||p.owner==='me'?(+p.cost||0):p.owner==='split'?Math.round((+p.cost||0)/2):0),0);
    bottom=`<div class="row" style="justify-content:space-between"><span class="muted">You’re bagsying</span><span class="b" style="font-size:1.1765rem">${money(mine)}</span></div><button class="btn" data-act="create" ${busy?'disabled':''}>${busy?'Creating…':'Create trip'}</button>`;
  }
  return {main:`<div class="pad" style="padding-bottom:${step===2?300:200}px">${head}${body}</div>`, bottom};
}
function coMembers(){ const s=new Set(); for(const t of A.trips) for(const m of t.members||[]) if(m!==user.id) s.add(m); return [...s]; }
// short-break date ideas: next Valentine's weekend, the next few UK bank holiday weekends, and a weekend about a month out
function dateIdeas(){
  const out=[], y=TODAY.getUTCFullYear(); let v=new Date(Date.UTC(y,1,14)); if(v<=addDays(TODAY,7)) v=new Date(Date.UTC(y+1,1,14));
  out.push(['Valentine’s 💛',iso(v),2]);
  const BH=['2027-03-29','2027-05-03','2027-05-31','2027-08-30','2028-04-17','2028-05-01','2028-05-29','2028-08-28','2029-04-02','2029-05-07','2029-05-28','2029-08-27'];
  BH.map(m=>addDays(D(m),-3)).filter(f=>f>addDays(TODAY,14)).slice(0,2).forEach(f=>out.push([`Bank holiday ${f.getUTCDate()} ${MN[f.getUTCMonth()]}`,iso(f),3]));
  let f=addDays(TODAY,28); while(f.getUTCDay()!==5) f=addDays(f,1); out.push(['A weekend next month',iso(f),2]);
  return out;
}
function setPlanType(k){
  if(!plan||plan.type===k) return; plan.type=k;
  if(k==='short'){ let f=addDays(TODAY,42); while(f.getUTCDay()!==5) f=addDays(f,1); plan.start=iso(f); plan.nights=2; }
  else { plan.start=iso(addDays(TODAY,180)); plan.nights=7; }
  plan.parts=(k==='short'?SHORT_PARTS:BASE_PARTS).map(([name,cost])=>({name,cost,on:PART_DEF[name][2],owner:PART_DEF[name][1],due:partDue(name,plan.start),depOn:false,dep:'',depDue:iso(addDays(TODAY,14))}));
}
function startPlan(){
  const start=iso(addDays(TODAY,180));
  plan={step:1,type:'holiday',surprise:false,forUser:null,place:'',kind:null,start,nights:7,withPartner:true,partnerName:'',adding:false,
    parts:BASE_PARTS.map(([name,cost])=>({name,cost,on:PART_DEF[name][2],owner:PART_DEF[name][1],due:partDue(name,start),depOn:false,dep:'',depDue:iso(addDays(TODAY,14))}))};
  UI.screen={name:'plan'}; render(); view.scrollTop=0;
}
function fixDues(){ plan.parts.forEach(p=>{ p.due=partDue(p.name,plan.start); }); }
/* ---------- holiday finder: "winter sun in Feb, £600 each" → places that fit, with real flight prices ---------- */
const VIBES = [['Winter sun','winter sun, warm and sunny','tropical','Packing for somewhere warm…'],['City break','a city break with good food','city','Packing for city streets…'],['Beach','a beach holiday','coast','Packing for the beach…'],['Snow','snow, skiing or a winter wonderland','snow','Packing the warm layers…'],['Countryside','countryside, slow and quiet','countryside','Packing for somewhere quiet…'],['Surprise us','anywhere good value that suits the season',null,'Packing for anywhere…']];
const FROM = [['LON','London'],['MAN','Manchester'],['BHX','Birmingham'],['BRS','Bristol'],['EDI','Edinburgh'],['GLA','Glasgow'],['LBA','Leeds Bradford'],['NCL','Newcastle'],['LPL','Liverpool'],['EMA','East Midlands']];
const FULLM = ['January','February','March','April','May','June','July','August','September','October','November','December'];
let find=null;
function findMonths(){ const out=[]; for(let i=1;i<=12;i++){ const d=new Date(Date.UTC(TODAY.getUTCFullYear(),TODAY.getUTCMonth()+i,1)); out.push([iso(d).slice(0,7), MN[d.getUTCMonth()]+(d.getUTCFullYear()!==TODAY.getUTCFullYear()?' ’'+String(d.getUTCFullYear()).slice(2):'')]); } return out; }
const monthName = ym => FULLM[+ym.slice(5,7)-1];
function openFind(){
  const last=ls.get('bagsy-find',{}), months=findMonths();
  find={ step:'ask', vibe:VIBES.some(v=>v[0]===last.vibe)?last.vibe:'Winter sun', month:months.some(m=>m[0]===last.month)?last.month:months[2][0], nights:last.nights||7, from:last.from||'LON', budget:last.budget||600, people:last.people||2, notes:'', res:null, err:'', edit:null, prog:0 };
  UI.screen={name:'find'}; render(); view.scrollTop=0;
}
async function runFind(){
  const F=find; F.step='busy'; F.err=''; F.prog=0; F.edit=null; render(); view.scrollTop=0;
  ls.set('bagsy-find',{ vibe:F.vibe, month:F.month, nights:F.nights, from:F.from, budget:F.budget, people:F.people });
  // the server does these steps in order; tick them off on a rough clock so the wait reads as progress
  const tick=[4000,11000,16000].map((ms,i)=>setTimeout(()=>{ if(find===F&&F.step==='busy'&&F.prog<i+1){ F.prog=i+1; render(); } },ms));
  try{ const v=VIBES.find(x=>x[0]===F.vibe)||VIBES[0], o=FROM.find(x=>x[0]===F.from)||FROM[0];
    F.res=await api.findIdeas({ vibe:v[1], month:F.month, nights:F.nights, origin:o[0], originName:o[1], budget:+F.budget||600, people:F.people, notes:F.notes.trim() });
    if(find!==F) return; F.step='ideas'; F.card=0; buzz('success');
  }catch(e){ if(find!==F) return; console.error(e); F.step='ask'; F.err=friendly(e); }
  tick.forEach(clearTimeout); render(); view.scrollTop=0;
}
const monthsTo = d => Math.max(1, Math.round((D(d)-TODAY)/(30.44*DAY)));
const vibeScene = F => (VIBES.find(v=>v[0]===F.vibe)||VIBES[0])[2] || 'coast';
function findHead(title, sub, right){ return `<div class="row" style="justify-content:space-between;height:52px;padding:0 4px"><button class="round" data-act="findBack" aria-label="Back">${I(IC.back)}</button><span class="col" style="align-items:center;text-align:center;min-width:0"><span class="b" style="font-size:0.9412rem">${title}</span>${sub?`<span class="cap muted" style="font-size:0.7059rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:250px">${sub}</span>`:''}</span>${right||'<span style="width:44px"></span>'}</div>`; }
function findAsk(){
  const F=find, months=findMonths(), each=F.people>1?' each':'', from=(FROM.find(x=>x[0]===F.from)||FROM[0])[1];
  const pm=Math.ceil((+F.budget||0)/Math.max(1,monthsTo(F.month+'-15')));
  const pill=(k,label)=>`<button class="fpill" data-fedit="${k}" aria-expanded="${F.edit===k}">${esc(label)}</button>`;
  let editor='';
  if(F.edit==='people') editor=`<div class="chips">${[[2,'Two of us'],[1,'Just me']].map(([k,l])=>`<button class="chip" data-fpeople="${k}" aria-pressed="${F.people===k}">${l}</button>`).join('')}</div>`;
  if(F.edit==='from') editor=`<div class="chips">${FROM.map(([k,l])=>`<button class="chip" data-ffrom="${k}" aria-pressed="${F.from===k}">${l}</button>`).join('')}</div>`;
  if(F.edit==='nights') editor=`<div class="row"><span class="col"><span class="b">Nights</span><span class="cap muted">Roughly is fine</span></span><div class="stepper" style="padding:0;background:none"><button data-fnights="-1" aria-label="One less night">−</button><span class="b" style="min-width:28px;text-align:center;font-size:1rem" aria-live="polite">${F.nights}</span><button data-fnights="1" aria-label="One more night">+</button></div></div>`;
  if(F.edit==='month') editor=`<div class="chips">${months.map(([k,l])=>`<button class="chip" data-fmonth="${k}" aria-pressed="${F.month===k}">${l}</button>`).join('')}</div>`;
  const main=`<div class="pad" style="padding-bottom:140px;gap:16px">${findHead('Find a trip')}
  <div style="padding:0 8px" class="col"><h1>What do you fancy?</h1><p class="muted" style="margin:6px 0 0">Pick a feeling and a budget. Bagsy finds places that fit, with real flight prices.</p></div>
  ${F.err?`<div class="notice" style="background:#FDECEC;color:var(--behind)">${I(IC.warn,20,2)}<span>${esc(F.err)}</span></div>`:''}
  <div class="vibes" role="group" aria-label="What you fancy">${VIBES.map(([k,,sc])=>`<button class="vibe${sc?'':' any'}" data-fvibe="${k}" aria-pressed="${F.vibe===k}">${sc?`<img src="img/scene-${sc}.webp" alt="" style="background:${SCENE_SKY[sc]}">`:`<span class="vimg">${I('M12 3l1.8 4.9L19 9l-4.2 3.1L16 17l-4-2.8L8 17l1.2-4.9L5 9l5.2-1.1z',26,2)}</span>`}<span>${k}</span>${F.vibe===k?`<i class="vtick" aria-hidden="true">${I(IC.tick,14,3)}</i>`:''}</button>`).join('')}</div>
  <div class="card" style="display:flex;flex-direction:column;gap:12px"><label for="fbudget" class="row" style="justify-content:space-between;align-items:baseline"><span class="b">Budget${each}, all in</span><span class="cap muted">Flights, room, food, fun</span></label>
  <div class="row" style="gap:2px;align-items:baseline"><span class="fbig muted" style="width:auto;flex:none">£</span><input id="fbudget" class="fbig" style="flex:1" inputmode="numeric" enterkeyhint="done" value="${esc(F.budget)}" aria-label="Budget"></div>
  <div class="row" style="gap:8px">${[400,600,800,1000].map(v=>`<button class="chip" style="flex:1;padding:0" data-fbq="${v}" aria-pressed="${+F.budget===v}">${money(v)}</button>`).join('')}</div>
  <div class="notice" style="align-items:center;padding:10px 12px"><img src="img/wallet.png" alt="" style="width:32px;height:32px;object-fit:contain"><span id="fmonthly">That’s about <b>${money(pm)} a month${each}</b> if you go in ${monthName(F.month)}</span></div></div>
  <div class="card" style="display:flex;flex-direction:column;gap:10px"><span class="cap muted">Tap anything to change it</span>
  <p class="fsentence">${pill('people',F.people>1?'Two of us':'Just me')} flying from ${pill('from',from)} for ${pill('nights',F.nights+' night'+(F.nights===1?'':'s'))} in ${pill('month',monthName(F.month))}</p>${editor}</div></div>`;
  return { main, bottom:`<button class="btn" data-act="findGo" ${+F.budget>=50?'':'disabled'}>Find ideas</button>` };
}
function findBusy(){
  const F=find, v=VIBES.find(x=>x[0]===F.vibe)||VIBES[0], sc=vibeScene(F), from=(FROM.find(x=>x[0]===F.from)||FROM[0])[1];
  const steps=[`Places that suit ${monthName(F.month)}`,`Checking flights from ${from}`,'Adding up the stay and spending money','Keeping the ones in your budget'];
  return { main:`<div class="pad" style="gap:20px">${findHead('Finding ideas')}
  <div class="fscene" style="height:160px;background:${SCENE_SKY[sc]}"><img src="img/scene-${sc}.webp" alt=""><span class="pill" style="position:absolute;left:12px;top:12px;padding:0 12px">${esc(v[3])}</span></div>
  <div style="padding:0 8px" class="col"><h1 style="font-size:1.5294rem;line-height:1.8824rem">${esc(F.vibe)} for ${money(F.budget)}${F.people>1?' each':''}</h1><p class="muted" style="margin:6px 0 0">${esc(findMonths().find(m=>m[0]===F.month)[1])} · ${F.nights} nights · from ${esc(from)}. This takes about 20 seconds.</p></div>
  <ol class="card fsteps" aria-label="Progress">${steps.map((t,i)=>`<li class="${i<F.prog?'done':i===F.prog?'now':''}">${i<F.prog?`<span class="fdot ok">${I(IC.tick,14,3)}</span>`:i===F.prog?'<span class="fspin" aria-hidden="true"></span>':'<span class="fdot"></span>'}<span>${t}</span>${i<F.prog?'<span class="cap muted">Done</span>':''}</li>`).join('')}</ol></div>`, bottom:'' };
}
function ideaCard(x,i,F){
  // calm card: place, dates, one line of facts, the price and what it's made of, then one clear action
  const each=F.people>1?' each':'', pm=Math.ceil(x.total/monthsTo(x.start));
  const a=D(x.start), b=addDays(a,x.nights), sameM=a.getUTCMonth()===b.getUTCMonth();
  const dates=innerWidth<390?`${a.getUTCDate()}${sameM?'':' '+MN[a.getUTCMonth()]} – ${b.getUTCDate()} ${MN[b.getUTCMonth()]}`:`${DN[a.getUTCDay()]} ${a.getUTCDate()}${sameM?'':' '+MN[a.getUTCMonth()]} – ${DN[b.getUTCDay()]} ${b.getUTCDate()} ${MN[b.getUTCMonth()]}`;
  const sh=shades(), segs=[[x.flight.pp,sh[0]],[x.stay.pp,sh[1]],[x.spend.pp,sh[2]]], room=Math.max(0,(+F.budget||0)-x.total);
  const pt=partnerWord(), share=pt==='your partner'?'Share':'Send to '+pt;
  const fl=x.flight.live?(x.flight.direct?'direct':'recent fare'):'estimate';
  return `<article class="icard" aria-label="${esc(x.place)}, idea ${i+1}"><div class="fscene" style="height:120px;border-radius:0;background:${SCENE_SKY[sceneKind(x)]}">${scene(x)}<span class="pill" style="position:absolute;left:12px;top:12px">${flag(x)}${esc(x.place)}</span></div>
  <div class="ibody"><div class="col" style="flex:none;gap:2px"><div class="row" style="gap:10px;justify-content:space-between"><span class="b" style="font-size:1rem;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0">${dates}</span><button class="link" data-act="findDates" style="padding:2px 0;flex:none">Other dates</button></div><span class="cap muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${x.nights} nights · ${esc(x.weather)}</span></div>
  <div class="col" style="flex:none;gap:10px;border-top:1px solid var(--line-subtle);padding-top:14px"><div class="row" style="justify-content:space-between;align-items:baseline"><span style="font-size:1.8824rem;line-height:2.1176rem;font-weight:700;letter-spacing:-.03em">${money(x.total)}<span class="muted" style="font-size:0.8824rem;font-weight:500;letter-spacing:0">${each}</span></span>${x.over?PILL('behind',money(x.over)+' over budget'):PILL('ok',money(room)+' under budget')}</div>
  <div class="ibar" role="img" aria-label="Flights ${money(x.flight.pp)}, stay ${money(x.stay.pp)}, spending money ${money(x.spend.pp)}, of your ${money(F.budget)}">${segs.map(([v,c])=>`<span style="flex:${v||1};background:${c}"></span>`).join('')}${room?`<span style="flex:${room};background:var(--track)"></span>`:''}</div>
  <div class="col" style="flex:none;gap:6px">${[['Flights',x.flight.pp,fl,shades()[0]],['Stay',x.stay.pp,'',shades()[1]],['Spending',x.spend.pp,'',shades()[2]]].map(([n,v,d,c])=>`<div class="row irow"><span class="idot" style="background:${c}"></span><span style="flex:1">${n}${d?` <span class="muted">· ${d}</span>`:''}</span><span>${money(v)}</span></div>`).join('')}</div></div>
  <div class="col" style="flex:none;gap:4px;margin-top:auto"><span class="sm muted" style="text-align:center">${money(pm)} a month${each} to save it in time</span><button class="btn" data-pick="${i}">Plan this trip</button><div class="row" style="justify-content:space-between"><button class="link" data-shareidea="${i}" style="display:inline-flex;align-items:center;gap:6px;text-decoration:none">${I('M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13',18,2.2)}${esc(share)}</button><a class="link" href="${esc(x.flight.link)}" target="_blank" rel="noopener" style="color:var(--ink)">Check flights ↗</a></div></div></div></article>`;
}
function findIdeas(){
  const F=find, r=F.res, all=r.ideas||[], ok=all.filter(x=>!x.over), over=all.filter(x=>x.over), each=F.people>1?' each':'';
  const cards=(ok.length?ok:all), from=(FROM.find(x=>x[0]===F.from)||FROM[0])[1];
  const title=!all.length?'Nothing found':ok.length?`${ok.length} idea${ok.length===1?'':'s'} for ${money(F.budget)}${each}`:`Nothing quite fits ${money(F.budget)}`;
  const sub=`${esc(F.vibe)} · ${esc((findMonths().find(m=>m[0]===F.month)||['',''])[1])} · ${F.nights} nights · ${esc(from)}`;
  const head=findHead('', '', `<button class="round" data-act="findAgain" aria-label="Change what you’re looking for">${I('M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M14 4v4M8 10v4M16 16v4',20,2.2)}</button>`);
  if(!all.length) return { main:`<div class="pad">${head}<div class="card" style="text-align:center;padding:28px 20px;display:flex;flex-direction:column;gap:12px"><h2 style="margin:0">No ideas this time</h2><p class="muted" style="margin:0">Try another month, more budget or a different kind of trip.</p><button class="btn" data-act="findAgain">Change the search</button></div></div>`, bottom:'' };
  const n=cards.length+(ok.length&&over.length?1:0), cur=Math.min(F.card||0,n-1);
  const overCard=ok.length&&over.length?`<article class="icard" aria-label="Just over budget"><div class="ibody" style="gap:14px"><div class="col" style="flex:none"><h2 style="margin:0;font-size:1.2941rem">Just over budget</h2><span class="sm muted">Worth a look if you can stretch a little</span></div>${over.map(x=>{ const i=all.indexOf(x); return `<div class="row" style="gap:12px;border-top:1px solid var(--line-subtle);padding-top:12px"><span style="width:72px;height:52px;border-radius:12px;overflow:hidden;flex:none;background:${SCENE_SKY[sceneKind(x)]}"><img src="img/scene-${sceneKind(x)}.webp" alt="" style="width:100%;height:100%;object-fit:cover;object-position:60% 100%"></span><span class="col" style="flex:1;min-width:0"><span class="b">${esc(x.place)}</span><span class="cap muted">${money(x.total)}${each} · <b style="color:var(--behind)">${money(x.over)} over</b></span></span><button class="btn s sec" data-pick="${i}" style="width:auto;padding:0 16px;flex:none">Plan</button></div>`; }).join('')}</div></article>`:'';
  const main=`<div class="pad" style="padding-left:0;padding-right:0;gap:14px"><div style="padding:0 16px">${head}<div style="padding:4px 4px 0"><h1>${title}</h1><button class="link muted" data-act="findAgain" style="margin-top:4px;padding:0;text-decoration:none;font-size:0.8824rem">${sub}</button></div></div>
  <div class="irow-scroll" id="ideaRow">${cards.map(x=>ideaCard(x,all.indexOf(x),F)).join('')}${overCard}</div>
  <p class="cap muted" style="margin:0 24px;font-size:0.7059rem;line-height:1rem;text-align:center">Recent fares, plus Bagsy’s estimate for stay and spending.</p></div>`;
  return { main, bottom:'' };
}
function findView(){ const F=find; return F.step==='busy'?findBusy():F.step==='ideas'?findIdeas():findAsk(); }
async function shareIdea(x){
  const each=find&&find.people>1?' each':'', a=D(x.start), b=addDays(a,x.nights);
  const text=`How about ${x.place}? ${a.getUTCDate()} ${MN[a.getUTCMonth()]} – ${b.getUTCDate()} ${MN[b.getUTCMonth()]}, about ${money(x.total)}${each} all in (${money(Math.ceil(x.total/monthsTo(x.start)))} a month${each} to save). ${x.why}`;
  try{ if(navigator.share){ await navigator.share({ title:'Bagsy idea: '+x.place, text, url:location.origin+location.pathname }); return; }
    await navigator.clipboard.writeText(text+' '+location.origin+location.pathname); showToast('Copied. Paste it into a message.'); }
  catch(e){ if(e&&e.name!=='AbortError') showToast('Couldn’t share that. Try again.'); }
}
function planFromIdea(x){
  const ppl=find?find.people:2; startPlan();
  Object.assign(plan,{ place:x.place, kind:x.kind, start:x.start, nights:x.nights, withPartner:ppl>1, fromIdea:true });
  const cost={ 'Flights':x.flight.pp*ppl, 'Stay':x.stay.night*x.nights, 'Spending money':x.spend.pp*ppl };
  plan.parts.forEach(p=>{ p.on=p.name in cost; if(p.on) p.cost=String(Math.round(cost[p.name])); });
  fixDues(); find=null; render(); view.scrollTop=0;
}
async function createTrip(){
  if(busy) return; busy=true; render();
  const P=plan, chosen=P.parts.filter(p=>p.on);
  const kind = sceneKind({place:P.place,kind:P.kind});
  try{
    if(P.surprise) P.withPartner=false;
    const extra = {}; if(P.type==='short') extra.trip_type='short'; if(P.surprise) extra.surprise=true;
    const t = await api.createTrip({ place:P.place.trim(), kind, start_date:P.start, nights:P.nights, partner_name:P.withPartner?P.partnerName.trim():'', ...extra },
      chosen.flatMap(p=>{ const cost=Math.max(0,Math.round(+p.cost||0)), n=Math.max(1,payDates('week',p.due).length);
        const dep=p.depOn?Math.min(cost-1,Math.max(0,Math.round(+p.dep||0))):0;
        const row=(c,mine,dp)=>({ name:p.name, cost:c, owner:mine?user.id:null, for_partner:!mine, due:p.due, method:'none', freq:'week', amount:Math.ceil(c/n), into_label:mine?P.place.trim()+' pot':'', checks:true, schedule_from:iso(TODAY), deposit:dp>0?dp:0, deposit_due:dp>0?p.depDue:null });
        if(P.withPartner&&p.owner==='split'){ const a=Math.ceil(cost/2), da=Math.ceil(dep/2); return [row(a,true,da),row(cost-a,false,dep-da)]; }
        return [row(cost,!P.withPartner||p.owner==='me',dep)]; }));
    { const had=chosen.filter(p=>Math.round(+p.had||0)>0&&(!P.withPartner||p.owner!=='partner'));
      if(had.length){ await reload(); const nt=trip(t.id);
        for(const p of had){ const mp=nt&&nt.parts.find(x=>x.name===p.name&&x.owner===user.id); if(mp) await api.addLog({ trip_id:t.id, part_id:mp.id, amount:Math.min(Math.round(+p.had),mp.cost) }); } } }
    if(P.surprise) await api.setSurprise(t.id,{ to_user:P.forUser||null });
    await api.addActivity(t.id,'planned',{ total:chosen.reduce((s,p)=>s+Math.max(0,Math.round(+p.cost||0)),0), parts:chosen.length });
    plan=null; UI.screen={name:'trip',id:t.id}; busy=false; await reload(); view.scrollTop=0;
    showToast(P.surprise?`${esc(t.place)} is planned in secret 🤫 Send a save the date or reveal it when you’re ready.`:P.withPartner?`${esc(t.place)} is planned. Now invite ${esc(P.partnerName.trim())}.`:`${esc(t.place)} is planned. Tap a part to set how you’re saving.`);
  }catch(e){ busy=false; render(); fail(e); }
}
function fail(e){ console.error(e); showToast(esc(friendly(e))); }
const friendly = e => { const m=String(e&&(e.message||e.error_description)||e); if(/fetch|network|Failed/i.test(m)) return 'Couldn’t reach Bagsy. Check your connection and try again.'; return m; };

/* ---------- sheets ---------- */
function renderLayer(){
  const old=layer.querySelector('.sheet'), st=old?old.scrollTop:0, oldType=old?old.dataset.type:null;
  let h='';
  if(sheet&&user&&A){ const f={agree:agreeSheet,saving:savingSheet,lump:lumpSheet,order:orderSheet,log:logSheet,avatar:avatarSheet,join:joinSheet,code:codeSheet,settings:settingsSheet,addPart:addPartSheet,feedback:feedbackSheet}[sheet.type]; if(f) h=f(); }
  if(toast) h+=`<div class="toast" role="status"><span style="flex:1">${toast.msg}</span>${toast.undo?'<button data-act="undo">Undo</button>':''}</div>`;
  layer.innerHTML=h;
  const ns=layer.querySelector('.sheet'); if(ns&&old&&oldType===ns.dataset.type){ ns.style.animation='none'; ns.parentElement.style.animation='none'; ns.scrollTop=st; }
}
function showSplash(){
  document.documentElement.classList.add('app');
  const el=document.createElement('div'); el.className='splash'; el.id='splash'; el.setAttribute('aria-hidden','true');
  el.innerHTML=`<video id="sv" src="splash.mp4?v=${window.BAGSY_VERSION||1}" autoplay muted playsinline preload="auto" aria-label="Bagsy splash: the trip parts drop into a suitcase and the lid shuts"></video><img class="splogo" src="img/bagsy-black.svg" alt="Bagsy">`;
  document.getElementById('phone').appendChild(el); topCol=''; topTint();
  const v=el.querySelector('video'); v.muted=true; v.playsInline=true; v.onended=()=>setTimeout(endSplash,1000); // hold on the shut case and the logo for a beat
  const logo=el.querySelector('.splogo'); v.addEventListener('timeupdate',()=>{ if(v.currentTime>=2.42) logo.classList.add('on'); }); // the lid shuts at about 2.45s
 v.onerror=()=>setTimeout(endSplash,800);
  /* if the phone won't autoplay (Low Power Mode does this), show the finished splash still for a moment instead of a play button */
  let still=false; const fallback=()=>{ if(still||splashSeen) return; still=true; v.remove(); const im=document.createElement('img'); im.src='img/splash-end.jpg'; im.alt=''; im.style.cssText='width:100%;height:100%;object-fit:cover'; el.insertBefore(im,el.firstChild); logo.classList.add('on'); setTimeout(endSplash,1400); };
  /* only show the still when the phone has really refused to play (NotAllowedError: Low Power Mode, autoplay off).
     A slow download or an interrupted first play() used to land here too, which is why the closed case showed up on a fresh open after an update. */
  let tries=0; const go=()=>v.play().catch(e=>{ if(e&&e.name==='NotAllowedError') return fallback(); if(tries++<2) v.addEventListener('canplay',go,{once:true}); else fallback(); }); go();
  setTimeout(()=>{ if(v.paused&&v.currentTime===0&&v.readyState>=2) fallback(); },1200);   // loaded but sitting still: autoplay blocked without telling us
  setTimeout(()=>{ if(v.currentTime===0) fallback(); },3000);                                // still nothing after 3s (very slow connection): don't leave a blank yellow screen
  setTimeout(endSplash,7000);

}
function setTheme(c){ if(innerWidth<520){ document.documentElement.style.background=c; document.body.style.background=c; } }
function clearTheme(){ topCol=''; setTimeout(topTint,0); document.documentElement.style.background=''; document.body.style.background=''; document.documentElement.classList.add('app'); }
function endSplash(){ if(splashSeen) return; splashSeen=true; document.documentElement.classList.add('ready'); clearTheme(); topCol=''; topTint(); const el=document.getElementById('splash'); if(el){ el.style.transition='opacity .25s'; el.style.opacity='0'; setTimeout(()=>el.remove(),260); } }
const sheetHead = (id,title,sub) => `<div class="shead"><span class="grab" aria-hidden="true"></span><div class="row"><div class="col"><span id="${id}" style="font-size:1.1765rem;font-weight:700;letter-spacing:-.02em">${title}</span>${sub?`<span class="cap muted">${sub}</span>`:''}</div><button class="round" style="box-shadow:none;background:var(--surface-page)" data-act="closeSheet" aria-label="Close">${I(IC.close,18,2.4)}</button></div></div>`;
const wrap = (type,id,inner) => `<div class="scrim" data-act="closeSheet"><div class="sheet" data-type="${type}" role="dialog" aria-modal="true" aria-labelledby="${id}" data-stop>${inner}</div></div>`;
/* a stand-in date that carries just the pay day (a day of the month, or a weekday) */
function anchorFor(freq,day){ return freq==='month'?`2026-01-${String(day).padStart(2,'0')}`:iso(addDays(D('2026-01-04'),day)); }
/* the parts one payment will cover if this sheet is saved */
function sheetPlanParts(t,p,d){ const key=ownerKey(t,p);
  return t.parts.filter(x=>ownerKey(t,x)===key&&(x===p?SCHED({method:d.method}):(SCHED(x)||x.method==='none'))).sort((a,b)=>String(a.created).localeCompare(String(b.created))); }
function lumpSheet(){
  const t=trip(sheet.trip), p=t&&t.parts.find(x=>x.id===sheet.part), pl=p&&planOf(t,ownerKey(t,p)); if(!pl){ sheet=null; return ''; }
  const v=+(sheet.v||0), split=v>0?splitPayment(pl.parts,v):[];
  return wrap('lump','lt',`<span class="grab" aria-hidden="true"></span><div class="row"><div class="col"><span id="lt" style="font-size:1.1765rem;font-weight:700;letter-spacing:-.02em">Put in a one-off</span><span class="cap muted">${esc(t.place)} · on top of your ${money(pl.amt)} ${PER[pl.freq]}</span></div><button class="round" style="box-shadow:none;background:var(--surface-page)" data-act="closeSheet" aria-label="Close">${I(IC.close,18,2.4)}</button></div>
  <div class="money" style="height:56px;background:#fff;border:1.5px solid var(--line-control)"><span class="b muted">£</span><input id="lamt2" inputmode="decimal" enterkeyhint="done" placeholder="0" value="${sheet.v||''}" aria-label="Amount you put in"></div>
  <div class="card" style="padding:4px 14px;background:var(--surface-page);box-shadow:none"><p class="cap muted b" style="margin:10px 0 4px">Where it goes: bookings first</p>${split.length?split.map((x,i)=>`<div class="row" style="padding:9px 0;${i?'border-top:1px solid var(--line-subtle)':''}"><span class="sm b" style="flex:1">${esc(x.p.name)}</span><span class="sm b">${money(x.amount)}</span></div>`).join(''):`<div class="cap muted" style="padding:10px 0">Type an amount to see how it’s shared.</div>`}</div>
  <button class="btn" data-act="doLump" ${busy?'disabled':''}>Log it</button><span class="cap muted">Log it once you’ve moved it in your bank. Bagsy never moves money.</span>`);
}
/* "What £300 a month covers": the plan in the order it fills, with one clear message if anything's short */
function coverBlock(t,p,d,sp,amt,alloc,anc,psugg){
  if(!alloc.length) return `<div class="card" style="background:var(--surface-page);box-shadow:none"><span class="sm">Nothing left to save.</span></div>`;
  const per=PER[d.freq], sh=shades(), parts=[...new Set(alloc.map(x=>x.p))], colOfPart=q=>sh[parts.indexOf(q)%sh.length];
  const last=alloc.reduce((m,x)=>D(x.due)>m?D(x.due):m,D(alloc[0].due)), pays=payDates(d.freq,iso(last),anc);
  const need=alloc.reduce((a,x)=>a+x.need,0), got=alloc.reduce((a,x)=>a+x.got,0), short=Math.max(0,Math.round(need-got));
  const seg=parts.map(q=>[q,alloc.filter(x=>x.p===q).reduce((a,x)=>a+x.got,0)]).filter(([,g])=>g>0);
  const bar=`<div class="fund" role="img" aria-label="${money(Math.round(got))} of ${money(Math.round(need))} covered">${seg.map(([q,g])=>`<i style="flex:${g} 0 0;background:${colOfPart(q)}"></i>`).join('')}${short?`<i class="gap" style="flex:${short} 0 0"></i>`:''}</div>`;
  const span=pays.length?`${pays.length} payment${pays.length===1?'':'s'}, ${MN[pays[0].getUTCMonth()]}${pays.length>1?' to '+MN[pays[pays.length-1].getUTCMonth()]:''}`:'No pay days before it’s due';
  const rows=alloc.map((x,i)=>{ const ok=x.got>=x.need-0.5, gap=Math.round(x.need-x.got), byLast=pays.filter(q=>q<D(x.due)).pop();
    return `<div class="frow"><span class="fnum" aria-hidden="true">${i+1}</span>${partIcon(x.p.name)}<span class="col" style="flex:1;min-width:0"><span class="b" style="font-size:0.9412rem">${esc(x.p.name)}${x.label?' · '+x.label:''}</span><span class="cap muted">${money(Math.round(x.need))} · due ${fmt(D(x.due),false)}</span>
      ${ok?'':`<span class="mini"><i style="width:${Math.round(100*x.got/x.need)}%;background:${colOfPart(x.p)}"></i></span><span class="cap muted">${money(Math.round(x.got))} of ${money(Math.round(x.need))}${byLast?' by '+MN[byLast.getUTCMonth()]:''}</span>`}</span>
      ${ok?`<span class="cap ok b" style="text-align:right">Covered<br><span style="font-weight:500">by ${fmt(x.hit,false)}</span>${x.one?'<br><span class="muted" style="font-weight:500">with your one-off</span>':''}</span>`:`<span class="cap behind b" style="text-align:right">${money(gap)} short<br><span style="font-weight:500">by ${fmt(D(x.due),false)}</span></span>`}</div>`; }).join('');
  // one message, with ways to close the gap
  const shortParts=parts.map(q=>[q,Math.round(alloc.filter(x=>x.p===q).reduce((a,x)=>a+Math.max(0,x.need-x.got),0))]).filter(([,g])=>g>0.5);
  const safe=parts.filter(q=>!shortParts.some(([r])=>r===q)).map(q=>esc(q.name));
  const pt=partnerOf(t), list=a=>a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0]||'';
  let fix='';
  if(shortParts.length){ const [sp1,g1]=shortParts[0], one=shortParts.length===1;
    const unreachable=alloc.some(x=>x.got<x.need-0.5&&!payDates(d.freq,x.due,anc).length);
    fix=`<div class="notice warm">${I(IC.bulb,20,2)}<div class="col" style="gap:12px"><span><b>${one?esc(sp1.name)+' is '+money(g1)+' short.':list(shortParts.map(([q])=>esc(q.name)))+' are '+money(short)+' short.'}</b> ${safe.length?list(safe)+(safe.length>1?' are':' is')+' safe. ':''}Pick one way to close the gap:</span>
      <div class="col" style="gap:8px">${psugg>amt?`<button class="btn s fixb" data-act="sugg"><span>Save ${money(psugg)} ${per}</span><span style="font-weight:500">+${money(psugg-amt)}</span></button>`:''}
      ${unreachable||psugg<=amt?`<button class="btn s ${psugg>amt?'sec':''}" data-act="lump">Put in a one-off now</button>`:''}
      ${pt&&one?`<button class="btn s sec" style="justify-content:flex-start" data-act="askHelp" data-askpart="${sp1.id}" data-askamt="${g1}">Ask ${esc(pt.name)} to help with ${money(g1)}</button>`:''}
      ${one&&tierOf(sp1)===1&&sp1.cost-g1>0?`<button class="btn s sec" style="justify-content:flex-start" data-act="lowerPart" data-lowpart="${sp1.id}" data-lowto="${Math.round(sp1.cost-g1)}">Lower ${esc(sp1.name)} to ${money(Math.round(sp1.cost-g1))}</button>`:''}</div>
      <span class="cap" style="color:inherit;opacity:.8">Expecting a bonus or overtime? Add it under Money coming up.</span></div></div>`; }
  return `<div class="col" style="gap:4px;margin-top:4px"><span class="b" style="font-size:1rem">What ${money(amt)} ${per} covers</span><span class="cap muted">${parts.length>1?(parts.some(q=>q.coverOrder!=null)?'Filled in the order you set.':'Filled in date order, bookings first, so they’re never short.'):'One payment, filled before it’s due.'}</span></div>
  <div class="card" style="background:var(--surface-page);box-shadow:none;display:flex;flex-direction:column;gap:8px;padding:14px"><span class="cap muted">${span}</span>${bar}<div class="row" style="justify-content:space-between"><span class="cap muted">${money(Math.round(got))} saved by ${MN[(pays.length?pays[pays.length-1]:last).getUTCMonth()]}</span><span class="cap b">${money(Math.round(need))} needed</span></div></div>
  <div class="card" style="padding:2px 14px;background:var(--surface-page);box-shadow:none">${rows}</div>
  ${fix}
  ${parts.length>1?`<button class="link" style="align-self:center" data-act="order">Change the order parts are covered</button>`:''}`;
}
/* change a part, see the knock-on before it's saved */
function knockView(t,p,k){ const per=PER[k.freq], list=a=>a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0];
  const chg=[k.upd.cost!==k.was.cost?`Was ${money(k.was.cost)}`:'', k.upd.due!==k.was.due?`Was due ${fmt(D(k.was.due),false)}`:''].filter(Boolean).join(' · ');
  return wrap('saving','st',`<span class="grab" aria-hidden="true"></span><div class="row">${partIcon(k.upd.name)}<div class="col"><span id="st" style="font-size:1.1765rem;font-weight:700;letter-spacing:-.02em">${esc(k.upd.name)}</span><span class="cap muted">${money(k.upd.cost)} · due ${fmt(D(k.upd.due),false)}${chg?' · '+chg:''}</span></div></div>
  <div class="col" style="gap:8px"><span class="b" style="font-size:1rem">What this changes</span>
  <div class="card" style="background:var(--surface-page);box-shadow:none;display:flex;flex-direction:column;gap:8px;padding:14px"><div class="row" style="justify-content:space-between"><span class="sm">Your saving</span><span class="sm b"><s class="muted" style="font-weight:400">${money(k.amt)}</s> ${money(k.s2)} ${per}</span></div>
  <span class="cap muted">${k.ok3?list(k.names.map(esc))+(k.names.length>1?' all stay covered.':' stays covered.'):'Covers as much as can be done in time.'}</span></div>
  <span class="cap muted">Or keep ${money(k.amt)} ${per}, and ${esc(k.shortName)} will be ${money(k.gap)} short by ${fmt(D(k.shortDue),false)}.</span></div>
  <div class="col" style="gap:8px"><button class="btn" data-act="knockSave" ${busy?'disabled':''}>Save ${money(k.s2)} ${per}</button><button class="btn sec" data-act="knockKeep" ${busy?'disabled':''}>Keep ${money(k.amt)}, accept ${money(k.gap)} short</button><button class="link" style="align-self:center" data-act="knockCancel">Cancel</button></div>`);
}
/* change the order a plan fills in */
function orderSheet(){
  const t=trip(sheet.trip), p=t&&t.parts.find(x=>x.id===sheet.part); if(!p){ sheet=null; return ''; }
  const ids=sheet.ids, ps=ids.map(id=>t.parts.find(x=>x.id===id)).filter(Boolean);
  return wrap('order','ot',`${sheetHead('ot','Order parts are covered')}<span class="cap muted" style="margin-top:-6px">Your payment fills the top part first, then the next. Bookings usually go first.</span>
  <div class="card" style="padding:2px 14px;background:var(--surface-page);box-shadow:none">${ps.map((q,i)=>`<div class="frow"><span class="fnum">${i+1}</span>${partIcon(q.name)}<span class="col" style="flex:1"><span class="b" style="font-size:0.9412rem">${esc(q.name)}</span><span class="cap muted">${money(q.cost)} · due ${fmt(D(q.due),false)}</span></span><span class="row" style="gap:6px"><button class="round sm" data-mv="${i}" data-dir="-1" aria-label="Move ${esc(q.name)} up" ${i?'':'disabled'}>${I('M6 15l6-6 6 6',16,2.4)}</button><button class="round sm" data-mv="${i}" data-dir="1" aria-label="Move ${esc(q.name)} down" ${i<ps.length-1?'':'disabled'}>${I('M6 9l6 6 6-6',16,2.4)}</button></span></div>`).join('')}</div>
  <button class="btn" data-act="saveOrder" ${busy?'disabled':''}>Save order</button>${ps.some(q=>q.coverOrder!=null)?`<button class="link" style="align-self:center" data-act="resetOrder">Go back to date order</button>`:''}`);
}
function savingSheet(){
  const t=trip(sheet.trip), p=t&&t.parts.find(x=>x.id===sheet.part); if(!p){ sheet=null; return ''; }
  if(sheet.knock) return knockView(t,p,sheet.knock);
  const d=sheet.draft, ownerName=nameOf(t,ownerKey(t,p)), theirs=!isMine(p);
  const rem=Math.max(0,p.cost-p.saved), dates=payDates(d.freq,p.due), n=dates.length, sugg=suggest(p,d.freq), dl=depLeft(p);
  const sp=sheetPlanParts(t,p,d), anc=anchorFor(d.freq,d.payday||payDayOf(d.freq,null)), oo=d.oneoffs||[], psugg=sp.length?suggestPlan(sp,d.freq,anc,oo):sugg;
  const amt=d.amt||psugg, k=Math.ceil(rem/amt), planned=Math.min(amt*n,rem), alloc=allocate(sp,amt,d.freq,anc,oo);
  let outcome,col;
  if(!rem){ outcome='Already packed. Nothing left to save.'; col='var(--ok)'; }
  else if(!n){ outcome='The due date has passed or is this week. Log what you have, or move the date.'; col='var(--behind)'; }
  else if(k<=n){ const hit=dates[k-1], early=Math.round((D(p.due)-hit)/DAY); outcome=`Covered by ${fmt(hit)}, ${early} day${early===1?'':'s'} before it’s due`; col='var(--ok)'; }
  else { outcome=`Behind: ${money(rem-amt*n)} short on ${fmt(D(p.due),false)}`; col='var(--behind)'; }
  let depLine='';
  if(dl){ const dd=D(p.depositDue), nd=payDates(d.freq,p.depositDue).length, kd=Math.ceil(dl/amt);
    if(dd<TODAY) depLine=`The ${money(p.deposit)} deposit was due ${fmt(dd,false)}.`;
    else if(kd<=nd){ depLine=`Deposit of ${money(p.deposit)} covered by ${fmt(payDates(d.freq,p.depositDue)[kd-1])}, in time for ${fmt(dd,false)}.`; }
    else { depLine=`Deposit: ${money(dl-amt*nd)} short on ${fmt(dd,false)}.`; col='var(--behind)'; if(k<=n) outcome='The rest is covered in time'; } }
  const methods=[['pot','A pot in my banking app','A scheduled move into a pot or space, like Monzo, Starling or Revolut.','Most people'],['account','Another account','A standing order from your main bank to a savings account or a second bank.',''],['adhoc','As and when','You put money in when you can. No schedule.',''],['paid','Paid in full','You’ve already paid for this part.','']];
  const pt=partnerOf(t), owners=[[user.id,'Me']].concat(pt?[[pt.id,pt.name]]:[]);
  const details = `<details ${sheet.open?'open':''} id="pdet"><summary class="b">Part details</summary><div style="display:flex;flex-direction:column;gap:10px;margin-top:12px">
    <label class="cap muted" for="pName">Name</label><input id="pName" class="field" data-bind="name" value="${esc(d.name)}">
    <label class="cap muted" for="pCost">Cost</label><div class="money" style="height:48px;background:#fff;border:1.5px solid var(--line-control)"><span class="b muted">£</span><input id="pCost" inputmode="decimal" data-bind="cost" value="${d.cost}"></div>
    <label class="cap muted" for="pDue">Needed by</label><input id="pDue" type="date" class="field" data-bind="due" value="${d.due}">
    <label class="row" style="min-height:44px"><span class="col"><span class="b">Pay in instalments</span><span class="cap muted">A deposit, or set payments by set dates, like Airbnb or Love Holidays</span></span><input type="checkbox" class="switch" id="pDepOn" ${d.depOn?'checked':''}></label>
    ${d.depOn?`<div class="col" style="gap:8px">${(d.rows||[]).map((r,j)=>`<div class="col" style="gap:4px"><span class="row"><span class="cap muted b">${(d.rows.length>1?ORDN[j]+' payment':'Deposit')}</span>${d.rows.length>1?`<button class="link" style="padding:0;min-height:24px" data-irdel="${j}">Remove</button>`:''}</span><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div class="money" style="height:48px;background:#fff;border:1.5px solid var(--line-control)"><span class="b muted">£</span><input inputmode="decimal" data-ira="${j}" value="${esc(r.amount)}" placeholder="0" aria-label="${ORDN[j]} payment amount"></div><input type="date" class="field" data-ird="${j}" value="${r.due}" min="${iso(TODAY)}" aria-label="${ORDN[j]} payment by"></div></div>`).join('')}
      ${(d.rows||[]).length<5?`<button class="link" style="align-self:flex-start;padding:0" data-act="irAdd">${I(IC.plus,14,2.6)} Add another payment</button>`:''}
      <span class="cap muted" id="irRest">${instRest(d)}</span></div>`:''}
    ${owners.length>1?`<span class="cap muted">Who’s bagsying it</span><div class="seg">${owners.map(([id,l])=>`<button data-powner="${id}" aria-pressed="${d.owner===id}">${esc(l)}</button>`).join('')}</div>`:''}
    <button class="btn s" data-act="saveDetails">Save details</button><button class="link behind" data-act="deletePart" style="align-self:flex-start">${sheet.confirmDel?'Tap again to delete this part and its logged savings':'Delete this part'}</button></div></details>`;
  const plogs=t.logs.filter(l=>l.part_id===p.id).sort((a,b)=>a.created_at<b.created_at?1:-1);
  const logsBlock = plogs.length?`<div style="display:flex;flex-direction:column;gap:4px"><span class="b">Logged so far</span><div class="card sm" style="padding:2px 14px;background:var(--surface-page);box-shadow:none">${plogs.map((l,i)=>{ const ed=sheet.editLog===l.id, who=nameOf(t,l.user_id);
    return `<div style="padding:10px 0;${i?'border-top:1px solid var(--line-subtle)':''}">${ed?`<div class="col" style="gap:10px"><span class="cap muted">${fmt(D(localDay(l.created_at)),false)} · ${esc(who)}</span><div class="money" style="height:48px;background:#fff;border:1.5px solid var(--line-control)"><span class="b muted">£</span><input id="elamt" inputmode="decimal" enterkeyhint="done" value="${+l.amount}"></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn s" data-act="saveLog">Save</button><button class="btn s sec" data-act="cancelLog">Cancel</button></div><button class="link behind" data-act="delLog" style="align-self:flex-start;padding:0">${sheet.confirmLogDel?'Tap again to delete this saving':'Delete this saving'}</button></div>`
      :`<div class="row"><span class="col"><span class="b">${money(+l.amount)}</span><span class="cap muted">${fmt(D(localDay(l.created_at)),false)} · ${esc(who)}</span></span><button class="link" data-editlog="${l.id}" style="flex:none">Edit</button></div>`}</div>`; }).join('')}</div></div>`:'';
  if(!rem&&!theirs){ const via=p.method==='pot'||p.method==='account';
    return wrap('saving','st',`<span class="grab" aria-hidden="true"></span><div class="row">${partIcon(p.name)}<div class="col"><span id="st" style="font-size:1.1765rem;font-weight:700;letter-spacing:-.02em">${theirs?esc(ownerName)+'’s saving':'How I’m saving'}</span><span class="cap muted">${esc(p.name)} · ${money(p.saved)} of ${money(p.cost)} · due ${fmt(D(p.due))} · <button class="link" data-act="editPart" style="padding:0;font:inherit;font-weight:600;color:var(--ink)">Change</button></span></div><button class="round" style="box-shadow:none;background:var(--surface-page)" data-act="closeSheet" aria-label="Close">${I(IC.close,18,2.4)}</button></div>
  <div class="card" style="display:flex;flex-direction:column;gap:10px;background:var(--surface-page);box-shadow:none"><div class="row" style="justify-content:space-between"><span class="b">All saved</span>${PILL('ok','Packed',1)}</div><span class="sm">You’ve saved the full ${money(p.cost)} for ${esc(p.name)}. Nothing left to put aside.</span>${via?`<span class="cap muted">${p.method==='pot'?`You can stop the payments into ${p.into?esc(p.into):'your pot'} now.`:`You can cancel the standing order${p.into?' to '+esc(p.into):''} now.`}</span>`:''}</div>
  ${logsBlock}${details}`); }
  return wrap('saving','st',`<span class="grab" aria-hidden="true"></span><div class="row">${partIcon(p.name)}<div class="col"><span id="st" style="font-size:1.1765rem;font-weight:700;letter-spacing:-.02em">${theirs?esc(ownerName)+'’s saving':'How I’m saving'}</span><span class="cap muted">${esc(p.name)} · ${money(p.saved)} of ${money(p.cost)} · due ${fmt(D(p.due))} · <button class="link" data-act="editPart" style="padding:0;font:inherit;font-weight:600;color:var(--ink)">Change</button></span></div><button class="round" style="box-shadow:none;background:var(--surface-page)" data-act="closeSheet" aria-label="Close">${I(IC.close,18,2.4)}</button></div>
  ${theirs?`<div class="notice">${I(IC.lock,18,2)}<span>This is ${esc(ownerName)}’s part, so ${esc(ownerName)} sets how it’s saved. ${p.method==='none'?'They haven’t set it up yet.':p.method==='paid'?'It’s paid in full.':p.method==='adhoc'?'They’re saving as and when.':`They’re saving ${money(p.amt)} ${PER[p.freq]}.`} You can log a saving to help out.</span></div><button class="btn sec" data-log="${t.id}" data-for="${p.id}">Help ${esc(ownerName)} out</button>${logsBlock}${details}`:`
  <div role="radiogroup" aria-labelledby="mq" style="display:flex;flex-direction:column;gap:8px"><span id="mq" class="b">Where does the money go?</span>${methods.map(([id,nm,h,tag])=>`<button class="radio" role="radio" aria-checked="${d.method===id}" data-method="${id}"><span class="dot"></span><span class="col"><span class="b" style="font-size:0.9412rem">${nm}${tag?`<span class="tag">${tag}</span>`:''}</span><span class="cap muted">${h}</span></span></button>`).join('')}</div>
  ${d.method==='pot'||d.method==='account'?`<div style="display:flex;flex-direction:column;gap:12px"><span class="b">How often</span><div class="seg" role="group" aria-label="How often">${[['week','Weekly'],['fortnight','Fortnightly'],['month','Monthly']].map(([f,l])=>`<button data-freq="${f}" aria-pressed="${d.freq===f}">${l}</button>`).join('')}</div>
  <label class="row" style="justify-content:space-between;min-height:44px"><span class="b">${d.freq==='month'?'Pay day':'Pay day each '+(d.freq==='week'?'week':'fortnight')}</span><span class="pick"><select id="payday" class="field" style="width:calc(${(d.freq==='month'?ORD(d.payday||27):WDAY[d.payday??5]).length}ch + 50px)">${d.freq==='month'?Array.from({length:31},(_,i)=>i+1).map(n=>`<option value="${n}" ${n===(d.payday||27)?'selected':''}>${ORD(n)}${n>28?' (or last day)':''}</option>`).join(''):[1,2,3,4,5,6,0].map(n=>`<option value="${n}" ${n===(d.payday??5)?'selected':''}>${WDAY[n]}</option>`).join('')}</select>${I('M6 9l6 6 6-6',16,2.2)}</span></label>
  <div class="stepper"><button data-amt="-1" aria-label="Save £1 less">−</button><div class="col" style="text-align:center;align-items:center" aria-live="polite"><label class="amtin"><span aria-hidden="true">£</span><input id="samt" type="text" inputmode="decimal" enterkeyhint="done" autocomplete="off" aria-label="Amount each time" value="${amt}" style="width:${String(amt).length+.6}ch"></label><span class="cap muted">${PER[d.freq]}, ${payWhen(d.freq,anc)}</span></div><button data-amt="1" aria-label="Save £1 more">+</button></div>
  ${coverBlock(t,p,d,sp,amt,alloc,anc,psugg)}
  <div style="display:flex;flex-direction:column;gap:8px"><span class="b">Money coming up</span>${oo.length?`<div class="card sm" style="padding:2px 14px;background:var(--surface-page);box-shadow:none">${oo.map((o,i)=>`<div class="row" style="padding:10px 0;${i?'border-top:1px solid var(--line-subtle)':''}"><span class="col" style="flex:1"><span class="b">${money(o.amount)}</span><span class="cap muted">${fmt(D(o.date),false)}${D(o.date)<=TODAY?' · we’ll ask if it went in':''}</span></span><button class="link" data-oodel="${i}">Remove</button></div>`).join('')}</div>`:''}
  ${sheet.ooAdd?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div class="money" style="height:48px;background:#fff;border:1.5px solid var(--line-control)"><span class="b muted">£</span><input id="ooAmt" inputmode="decimal" placeholder="300" aria-label="One-off amount"></div><input id="ooDate" type="date" class="field" aria-label="When" value="${iso(addDays(TODAY,30))}"></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn s sec" data-act="ooCancel">Cancel</button><button class="btn s" data-act="ooSave">Add to my plan</button></div>`:`<button class="link" style="align-self:flex-start;padding:0" data-act="ooAdd">${I(IC.plus,14,2.6)} Add money you’re expecting</button>`}
  <span class="cap muted" style="margin-top:-2px">A bonus or overtime later on? Add it and the plan counts on it. We’ll ask on the day if it went in.</span></div>
  ${sp.length&&alloc.some(x=>x.got<x.need)?`<button class="btn s sec" data-act="lump">${I(IC.plus,14,2.6)} Put in a one-off now</button>`:''}</div>`:''}
  ${d.method==='adhoc'&&rem?`<div class="notice">${I(IC.bulb,20,2)}<span>No schedule, that’s fine. To be ready by ${fmt(D(p.due),false)} you’d need about <b>${money(Math.ceil(rem/Math.max(1,weeksTo(p.due))))} a week</b>${dl&&D(p.depositDue)>=TODAY?`, and ${money(dl)} by ${fmt(D(p.depositDue),false)} for the deposit`:''}.</span></div>`:''}
  ${dl&&d.method!=='paid'?`<div class="notice">${I(IC.tick,18,2.4)}<div class="col" style="gap:6px"><span>Already paid the ${money(p.deposit)} ${earlyRows(p).length>1?'1st payment':'deposit'}?</span><button class="link" style="padding:0;color:var(--ink);align-self:flex-start" data-log="${t.id}" data-for="${p.id}" data-amt0="${dl}">Log ${money(dl)} for the ${earlyRows(p).length>1?'1st payment':'deposit'}</button></div></div>`:''}
  ${rem&&d.method!=='paid'?`<div class="notice">${I(IC.bulb,20,2)}<div class="col" style="gap:6px"><span>${p.saved?'Put more aside before you set this up?':'Already saved some towards this?'} Log it once and the plan above works out the rest from there.</span><button class="link" style="padding:0;color:var(--ink);align-self:flex-start" data-log="${t.id}" data-for="${p.id}">Log what I’ve already saved</button></div></div>`:''}
  ${d.method==='paid'&&rem?`<div class="notice">${I(IC.tick,18,2.4)}<span>Saving this logs the last ${money(rem)} so the part shows as packed.</span></div>`:''}
  ${d.method!=='paid'?`<div style="display:flex;flex-direction:column;gap:8px"><label class="b" for="into">Saving into</label><input id="into" class="field" value="${esc(d.into)}" placeholder="Pot or account name"><span class="cap muted">Your own account. ${pt?esc(pt.name)+' sees':'Others see'} the name, never the balance.</span></div>
  ${d.method!=='adhoc'?`<label class="row" style="min-height:44px"><span class="col"><span class="b" style="font-size:0.9412rem">Check it went in</span><span class="cap muted">On payment day: “Did ${money(amt)} go in?” One tap to confirm.</span></span><input type="checkbox" class="switch" id="chk" ${d.checks?'checked':''}></label>`:''}`:''}
  <div style="display:flex;flex-direction:column;gap:10px"><button class="btn" data-act="saveSaving" ${busy?'disabled':''}>Save</button><span class="cap muted row" style="justify-content:center;gap:6px">${I(IC.lock,14,2)} Bagsy never moves your money. You set this up in your bank.</span></div>${logsBlock}${details}`}`);
}
/* logging goes to the person's total and Bagsy shares it across their parts, the same way their payment is shared.
   Only a specific payment (a deposit that's due, a part paid in full) is logged against one part. */
const logParts = (t,key) => t.parts.filter(p=>ownerKey(t,p)===key&&p.saved<p.cost&&p.method!=='paid');
function logPreview(t,key,amt){ const ps=logParts(t,key); if(!ps.length||!(amt>0)) return '';
  const sp=splitPayment(ps,amt); return `Goes to ${sp.map(x=>money(x.amount)+' '+esc(x.p.name)).join(', ').replace(/, ([^,]*)$/,' and $1')}`; }
function logSheet(){
  const t=trip(sheet.trip), d=sheet.draft, p=d.part&&t.parts.find(x=>x.id===d.part);
  const key=p?ownerKey(t,p):d.who, mine=key===user.id, who=nameOf(t,key), ps=p?[p]:logParts(t,key), amt=+String(d.amt||'').replace(/[^\d.]/g,'');
  const head=p?`${sheetHead('lt','Log a payment',esc(p.name)+' · '+money(p.saved)+' of '+money(p.cost))}`:sheetHead('lt',mine?'Log a saving':'Help '+esc(who)+' out',esc(t.place)+' · '+money(coverList(t,key).reduce((a,x)=>a+Math.min(x.saved,x.cost),0))+' of '+money(coverSum(t,key))+' saved');
  if(!ps.length) return wrap('log','lt',`${head}<p class="muted" style="margin:0">${mine?'Everything you’re covering is packed.':esc(who)+'’s parts are all packed.'}</p>`);
  return wrap('log','lt',`${head}
  <div style="display:flex;flex-direction:column;gap:10px"><label class="b" for="lamt">How much went in?</label><div class="money" style="height:56px;background:#fff;border:1.5px solid var(--line-control)"><span class="b muted" style="font-size:1.2941rem">£</span><input id="lamt" inputmode="decimal" value="${d.amt||''}" placeholder="0" style="font-size:1.4118rem"></div><div class="chips">${[20,50,100,200].map(a=>`<button class="chip" data-lq="${a}" aria-pressed="${+d.amt===a}">${money(a)}</button>`).join('')}</div>
  ${p?'':`<p class="cap muted" id="lprev" style="margin:0;min-height:1.1rem">${logPreview(t,key,amt)}</p>`}
  ${!mine?`<p class="cap muted" style="margin:0">This counts towards ${esc(who)}’s side. They’ll see you helped.</p>`:''}</div>
  <button class="btn" data-act="doLog" ${busy?'disabled':''}>Log ${d.amt?money(amt):'it'}</button>
  <span class="cap muted row" style="justify-content:center;gap:6px">${I(IC.lock,14,2)} Logging only records it. Bagsy never moves your money.</span>`);
}
/* pick a bag and a strap colour */
function avatarControls(d,big=128){
  return `${big?`<div style="display:grid;place-items:center;padding:4px 0">${bagImg(d.bag,d.col,big,'bagav big')}</div>`:''}
  <div style="display:flex;flex-direction:column;gap:8px"><span class="b">Your bag</span><div class="bagpick" role="group" aria-label="Your bag">${BAGS.map(b=>`<button data-avk="bag" data-avv="${b}" aria-pressed="${d.bag===b}" aria-label="${BAG_NAMES[b]}">${bagImg(b,d.col,56)}</button>`).join('')}</div></div>
  <div style="display:flex;flex-direction:column;gap:8px"><span class="b">Strap colour</span><div class="chips" role="group" aria-label="Strap colour">${COL_ORDER.map(c=>`<button class="sw" style="background:${BAG_SWATCH[c]}" data-avk="col" data-avv="${c}" aria-pressed="${d.col===c}" aria-label="${c}"></button>`).join('')}</div><span class="cap muted">Your trip partner sees your bag next to your name. If you both pick the same colour, theirs shifts on your phone so you can tell you apart.</span></div>`;
}
function avatarSheet(){
  const d=sheet.draft;
  // compact so it fits one screen: the bag preview sits beside the name instead of above the picker
  return wrap('avatar','avt',`${sheetHead('avt','You')}<div class="row" style="gap:14px;align-items:flex-end"><div class="col" style="gap:8px;flex:1"><label class="b" for="nm2">Your first name</label><input id="nm2" class="field" value="${esc(sheet.name)}"></div><div style="width:76px;height:76px;flex:none;display:grid;place-items:center">${bagImg(d.bag,d.col,76,'bagav')}</div></div>${avatarControls(d,0)}<button class="btn" data-act="saveMe" ${busy?'disabled':''}>Save</button>`);
}

async function loadInvite(s){ try{ s.preview = await api.invitePreview(s.code); }catch(e){ s.preview=null; s.err=friendly(e); } if(sheet===s) renderLayer(); }
function joinSheet(){
  const s=sheet, p=s.preview, already=A.trips.some(t=>t.code===s.code);
  return wrap('join','jt',`${sheetHead('jt','Join a trip')}${s.preview===undefined?`<div class="center" style="min-height:120px"><span class="spin"></span></div>`:p?`<div class="scenebox" style="height:120px;${sceneBg({place:p.place})}">${scene({place:p.place})}</div><div class="col"><span class="b" style="font-size:1.0588rem">${esc(p.from||'Someone')} invited you to ${esc(p.place)}</span><span class="cap muted">${fmt(D(p.start_date),false)} ${D(p.start_date).getUTCFullYear()}</span></div><p class="sm muted" style="margin:0">You’ll see the whole trip and the parts set aside for you. Your money stays in your own bank.</p><button class="btn" data-act="doJoin" ${busy?'disabled':''}>${already?'Open the trip':'Join the trip'}</button>`:`<p class="behind" style="margin:0">${esc(s.err||'That code doesn’t match a trip. Check it with whoever invited you.')}</p><button class="btn sec" data-act="enterCode">Type the code</button>`}`);
}
function feedbackSheet(){
  if(sheet.sent) return wrap('feedback','fbt',`${sheetHead('fbt','Thank you')}<p style="margin:0">Got it. Paul will read it and use it to make Bagsy better.</p><button class="btn" data-act="closeSheet">Done</button>`);
  return wrap('feedback','fbt',`${sheetHead('fbt','Send feedback','Goes straight to Paul, along with your app version')}
  <div class="chips" role="group" aria-label="What kind of feedback">${['Something’s confusing','Something’s broken','An idea'].map(k=>`<button class="chip" data-fbkind="${k}" aria-pressed="${sheet.kind===k}">${k}</button>`).join('')}</div>
  <label class="b" for="fbText">Tell us more</label><textarea id="fbText" class="field" rows="5" maxlength="2000" placeholder="What were you trying to do, and what happened?" style="resize:vertical;min-height:120px;font:inherit">${esc(sheet.text||'')}</textarea>
  ${sheet.err?`<p class="cap behind" role="alert" style="margin:0">${sheet.err}</p>`:''}
  <button class="btn" data-act="sendFeedback" ${sheet.sending?'disabled':''}>${sheet.sending?'Sending…':'Send'}</button>`);
}
function codeSheet(){ return wrap('code','ct',`${sheetHead('ct','Got an invite code?')}<input id="joinCode" class="field code" autocapitalize="characters" maxlength="8" placeholder="ABC123" value="${esc(sheet.val||'')}"><button class="btn" data-act="lookupCode">Find the trip</button>`); }
function settingsSheet(){
  const t=trip(sheet.trip), d=sheet.draft, creator=t.createdBy===user.id, pt=partnerOf(t);
  return wrap('settings','tst',`${sheetHead('tst','Trip settings')}
  <label class="b" for="sPlace">Where</label><input id="sPlace" class="field" data-bind="place" value="${esc(d.place)}">
  <div class="chips" role="group" aria-label="Scene">${SCENE_KINDS.map(k=>`<button class="chip" data-skind="${k}" aria-pressed="${sceneKind({place:t.place,kind:d.kind||t.kind})===k}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div>
  <label class="b" for="sStart">First night</label><input id="sStart" type="date" class="field" data-bind="start" value="${d.start}">
  <div class="row"><span class="col"><span class="b">Nights</span></span><div class="stepper" style="padding:0;background:none"><button data-snights="-1" aria-label="One less night">−</button><span class="b" style="min-width:28px;text-align:center;font-size:1rem">${d.nights}</span><button data-snights="1" aria-label="One more night">+</button></div></div>
  <button class="btn" data-act="saveTrip" ${busy?'disabled':''}>Save</button>
  ${pt&&pt.joined?'':`<div class="codebox"><span class="cap muted">Invite code</span><span class="code-big">${esc(t.code)}</span></div><button class="btn sec" data-act="share" data-trip="${t.id}">${I(IC.share,18,2.2)} Share invite link</button>`}
  <button class="link behind" data-act="${creator?'deleteTrip':'leaveTrip'}" style="align-self:center">${sheet.confirm?(creator?'Tap again to delete this trip for both of you':'Tap again to leave this trip'):(creator?'Delete this trip':'Leave this trip')}</button>`);
}
function addPartSheet(){
  const t=trip(sheet.trip), d=sheet.draft, pt=partnerOf(t);
  return wrap('addPart','apt',`${sheetHead('apt','Add a part')}<label class="b" for="apName">What is it?</label><input id="apName" class="field" data-bind="name" value="${esc(d.name)}" placeholder="Insurance, car hire…">
  <label class="b" for="apCost">Rough cost</label><div class="money" style="height:48px;background:#fff;border:1.5px solid var(--line-control)"><span class="b muted">£</span><input id="apCost" inputmode="decimal" data-bind="cost" value="${esc(d.cost)}"></div>
  <label class="b" for="apDue">Needed by</label><input id="apDue" type="date" class="field" data-bind="due" value="${d.due}">
  ${pt?`<span class="b">Who’s bagsying it</span><div class="seg">${[[user.id,'Me'],[pt.id,pt.name],['split','Split it']].map(([id,l])=>`<button data-apowner="${id}" aria-pressed="${d.owner===id}">${esc(l)}</button>`).join('')}</div>${d.owner==='split'?`<span class="cap muted">Adds it to both your cards, half each.</span>`:''}`:''}
  <button class="btn" data-act="doAddPart" ${busy?'disabled':''}>Add part</button>`);
}
function showToast(msg,undo){ toast={msg,undo}; clearTimeout(toastTimer); toastTimer=setTimeout(()=>{ toast=null; renderLayer(); },5500); renderLayer(); }
const ownerFields = (t,key) => key&&key.startsWith('partner:') ? { owner:null, for_partner:true } : { owner:key, for_partner:false };

async function logSaving(tid,pid,amt,checkDue){
  const t=trip(tid), p=t.parts.find(x=>x.id===pid); if(!p||!(amt>0)) return;
  const pl=checkDue&&planOf(t,ownerKey(t,p));
  if(pl&&pl.parts.length>1&&pl.parts.includes(p)) return logPlan(t,pl,amt,checkDue);
  busy=true; renderLayer();
  try{
    const log = await api.addLog({ trip_id:tid, part_id:pid, amount:amt, check_date:checkDue||null });
    const saved = p.saved+amt;
    const act = await api.addActivity(tid,'log',{ part:p.name, amount:amt, owner:p.owner, saved:Math.min(saved,p.cost), cost:p.cost, check:!!checkDue });
    if(checkDue) await api.reply(tid,pid,checkDue,'yes');
    busy=false; sheet=null; await reload();
    const pt=partnerOf(t);
    showToast(`Logged. ${esc(p.name)} is now ${money(Math.min(saved,p.cost))} of ${money(p.cost)}.${pt&&pt.joined?' '+esc(pt.name)+' will see it.':''}`, async()=>{ await api.deleteLog(log.id); await api.deleteActivity(act.id); if(checkDue) await api.deleteReply(pid,checkDue); await reload(); });
  }catch(e){ busy=false; renderLayer(); fail(e); }
}
async function logTotal(tid,key,amt){ const t=trip(tid), ps=logParts(t,key); if(!ps.length) return; if(ps.length===1) return logSaving(tid,ps[0].id,amt); return logPlan(t,{parts:ps,rep:ps[0],owner:key.startsWith('partner:')?null:key},amt); }
async function logPlan(t,pl,amt,checkDue){
  const split=splitPayment(pl.parts,amt); busy=true; renderLayer();
  try{ const logs=[]; for(const x of split) logs.push(await api.addLog({ trip_id:t.id, part_id:x.p.id, amount:x.amount, check_date:checkDue||null }));
    const names=split.map(x=>x.p.name), list=names.length>1?names.slice(0,-1).join(', ')+' and '+names[names.length-1]:names[0];
    const act=await api.addActivity(t.id,'log',{ part:list, amount:amt, owner:pl.owner!==undefined?pl.owner:user.id, split:split.map(x=>({part:x.p.name,amount:x.amount})), check:!!checkDue });
    if(checkDue) await api.reply(t.id,pl.rep.id,checkDue,'yes');
    busy=false; sheet=null; await reload(); const pt=partnerOf(t);
    showToast(`Logged ${money(amt)}: ${split.map(x=>money(x.amount)+' to '+esc(x.p.name)).join(', ')}.${pt&&pt.joined?' '+esc(pt.name)+' will see it.':''}`, async()=>{ for(const l of logs) await api.deleteLog(l.id); await api.deleteActivity(act.id); if(checkDue) await api.deleteReply(pl.rep.id,checkDue); await reload(); });
  }catch(e){ busy=false; renderLayer(); fail(e); }
}
async function share(t){
  const url = location.origin+location.pathname+'?join='+t.code, pt=partnerOf(t);
  const text = `Join me saving for ${t.place} on Bagsy. Open the link, sign in with your email, and the parts set aside for you are yours. Code: ${t.code}`;
  if(navigator.share){ try{ await navigator.share({ title:'Bagsy: '+t.place, text, url }); return; }catch(e){ if(e&&e.name==='AbortError') return; } }
  try{ await navigator.clipboard.writeText(text+'\n'+url); showToast('Invite link copied. Paste it in a message'+(pt?' to '+esc(pt.name):'')+'.'); }catch(e){ showToast('Invite code: '+esc(t.code)); }
}

/* ---------- events ---------- */
/* swipe between intro cards */
let introX=null;
view.addEventListener('touchstart',e=>{ introX=document.getElementById('intro')?e.touches[0].clientX:null; },{passive:true});
view.addEventListener('touchend',e=>{ if(introX==null) return; const dx=e.changedTouches[0].clientX-introX; introX=null;
  if(Math.abs(dx)<50) return; const i=Math.max(0,intro); if(dx<0&&i<INTRO.length-1){ intro=i+1; render(); } else if(dx>0&&i>0){ intro=i-1; render(); } },{passive:true});
document.addEventListener('click',async e=>{
  const el=e.target.closest('button,[data-act],.scrim'); if(!el) return;
  if(e.target.closest('[data-stop]') && el.classList.contains('scrim')) return;
  const ds=el.dataset;
  if(ds.tab){ UI.firstPreview=false; UI.tab=ds.tab; UI.screen={name:'tabs'}; render(); view.scrollTop=0; return; }
  if(ds.open){ UI.screen={name:'trip',id:ds.open}; render(); view.scrollTop=0; return; }
  if(ds.gopart){ const [tid,pid]=ds.gopart.split('|'); UI.screen={name:'trip',id:tid}; render(); view.scrollTop=0; const t=trip(tid), p=t&&t.parts.find(x=>x.id===pid); if(!p) return; ds.part=pid; }
  if(ds.part){ const t=trip(UI.screen.id), p=t.parts.find(x=>x.id===ds.part), pl=planOf(t,ownerKey(t,p)), fq=pl?pl.freq:p.freq; sheet={type:'saving',trip:t.id,part:p.id,draft:{method:p.method==='none'?(pl?pl.method:'pot'):p.method,freq:fq,amt:pl?pl.amt:p.amt,payday:payDayOf(fq,pl?pl.scheduleFrom:(SCHED(p)?p.scheduleFrom:null)),oneoffs:pl?[...pl.oneoffs]:[],into:pl?pl.into:p.into,checks:pl?pl.checks:p.checks,name:p.name,cost:p.cost,due:p.due,owner:ownerKey(t,p),depOn:p.deposit>0,dep:p.deposit||'',depDue:p.depositDue||iso(addDays(TODAY,14)),rows:(p.instalments||(p.deposit>0?[{amount:p.deposit,due:p.depositDue||iso(addDays(TODAY,14))}]:[])).map(r=>({amount:String(r.amount),due:r.due})),hadInst:!!p.instalments}}; renderLayer(); return; }
  if(ds.agree){ sheet={type:'agree',trip:ds.agree}; renderLayer(); return; }
  if(ds.log){ const t=trip(ds.log); const pick=ds.for&&ds.amt0?ds.for:null, who=ds.who||(ds.for?ownerKey(t,t.parts.find(x=>x.id===ds.for)||{}):null)||user.id; sheet={type:'log',trip:t.id,draft:{part:pick,who,amt:ds.amt0?Math.round(+ds.amt0*100)/100:''}}; renderLayer(); return; }
  if(ds.eat&&plan){ plan.eat=ds.eat; render(); return; }
  if(ds.eatuse&&plan){ plan.parts[+ds.eati].cost=String(ds.eatuse); render(); return; }
  if(ds.lpart){ sheet.draft.part=ds.lpart; renderLayer(); return; }
  if(ds.lq){ sheet.draft.amt=+ds.lq; renderLayer(); return; }
  if(ds.method){ sheet.draft.method=ds.method; renderLayer(); return; }
  if(ds.irdel!==undefined&&sheet&&sheet.draft){ sheet.draft.rows.splice(+ds.irdel,1); sheet.open=true; renderLayer(); return; }
  if(ds.mv!==undefined&&sheet&&sheet.type==='order'){ const i=+ds.mv, j=i+(+ds.dir), a=sheet.ids; if(j>=0&&j<a.length){ [a[i],a[j]]=[a[j],a[i]]; renderLayer(); } return; }
  if(ds.oodel!==undefined&&sheet&&sheet.draft){ sheet.draft.oneoffs=(sheet.draft.oneoffs||[]).filter((_,i)=>i!==+ds.oodel); sheet.draft.amt=0; renderLayer(); return; }
  if(ds.freq){ const was=sheet.draft.freq; sheet.draft.freq=ds.freq; if((was==='month')!==(ds.freq==='month')) sheet.draft.payday=ds.freq==='month'?27:5; sheet.draft.amt=0; renderLayer(); return; }
  if(ds.powner){ sheet.draft.owner=ds.powner; sheet.open=true; renderLayer(); return; }
  if(ds.apowner){ sheet.draft.owner=ds.apowner; renderLayer(); return; }
  if(ds.skind){ sheet.draft.kind=ds.skind; renderLayer(); return; }
  if(ds.snights){ sheet.draft.nights=Math.min(60,Math.max(1,sheet.draft.nights+(+ds.snights))); renderLayer(); return; }
  if(ds.editlog){ sheet.editLog=ds.editlog; sheet.confirmLogDel=false; renderLayer(); setTimeout(()=>{ const x=document.getElementById('elamt'); if(x){ x.focus(); x.select(); } },50); return; }
  if(ds.amt){ const s=sheet, t=trip(s.trip), p=t.parts.find(x=>x.id===s.part); const cur=s.draft.amt||suggestPlan(sheetPlanParts(t,p,s.draft),s.draft.freq,anchorFor(s.draft.freq,s.draft.payday)); s.draft.amt=Math.max(1,cur+(+ds.amt)); renderLayer(); return; }
  if(ds.yes){ const c=dueChecks().find(x=>x.part===ds.yes&&x.due===ds.due); if(c) logSaving(c.trip,c.part,c.amt,c.due); return; }
  if(ds.notyet){ const c=dueChecks().find(x=>x.part===ds.notyet&&x.due===ds.due); if(!c) return; try{ await api.reply(c.trip,c.part,c.due,'notyet'); await reload(); showToast('No problem. We’ll ask again on Monday.', async()=>{ await api.deleteReply(c.part,c.due); await reload(); }); }catch(err){ fail(err); } return; }
  if(ds.fvibe&&find){ find.vibe=ds.fvibe; render(); return; }
  if(ds.fedit&&find){ find.edit=find.edit===ds.fedit?null:ds.fedit; render(); return; }
  if(ds.fbq&&find){ find.budget=String(ds.fbq); render(); return; }
  if(ds.shareidea&&find&&find.res){ const x=find.res.ideas[+ds.shareidea]; if(x) shareIdea(x); return; }
  if(ds.fmonth&&find){ find.month=ds.fmonth; find.edit=null; render(); return; }
  if(ds.ffrom&&find){ find.from=ds.ffrom; find.edit=null; render(); return; }
  if(ds.fpeople&&find){ find.people=+ds.fpeople; find.edit=null; render(); return; }
  if(ds.fnights&&find){ find.nights=Math.min(21,Math.max(1,find.nights+(+ds.fnights))); render(); return; }
  if(ds.pick&&find&&find.res){ const x=find.res.ideas[+ds.pick]; if(x) planFromIdea(x); return; }
  if(ds.ttype&&plan){ setPlanType(ds.ttype); render(); return; }
  if(ds.idea&&plan){ plan.start=ds.idea; plan.nights=+ds.in; fixDues(); render(); return; }
  if(ds.sfor&&plan){ plan.forUser=plan.forUser===ds.sfor?null:ds.sfor; render(); return; }
  if(ds.tsfor){ try{ await api.setSurprise(ds.trip,{ to_user:ds.tsfor }); await reload(); }catch(err){ fail(err); } return; }
  if(ds.surprise){ const x=(A.forMe||[]).find(y=>y.trip_id===ds.surprise); if(x) showReveal(x); return; }
  if(ds.place){ plan.place=ds.place; plan.kind=null; render(); return; }
  if(ds.kind){ plan.kind=ds.kind; render(); return; }
  if(ds.nights){ plan.nights=Math.min(60,Math.max(1,plan.nights+(+ds.nights))); render(); return; }
  if(ds.toggle){ const p=plan.parts[+ds.toggle]; p.on=!p.on;
    if(p.on&&p.name==='Package holiday') plan.parts.forEach(x=>{ if(x.name==='Flights'||x.name==='Stay') x.on=false; });
    if(p.on&&(p.name==='Flights'||p.name==='Stay')) plan.parts.forEach(x=>{ if(x.name==='Package holiday') x.on=false; });
    render(); return; }
  if(ds.owner){ plan.parts[+ds.owner].owner=ds.w; render(); return; }
  if(ds.fbkind&&sheet&&sheet.type==='feedback'){ const ta=document.getElementById('fbText'); if(ta) sheet.text=ta.value; sheet.kind=sheet.kind===ds.fbkind?'':ds.fbkind; renderLayer(); return; }
  if(ds.avk){ sheet.draft[ds.avk]=ds.avv; if(sheet.type==='onboard') render(); else renderLayer(); return; }
  if(ds.authmode){ auth.mode=ds.authmode; auth.err=''; const v=document.getElementById('email'); if(v) auth.email=v.value; render(); return; }
  if(ds.switch){ api._switch(ds.switch); user=await api.session(); A=null; sheet=null; UI={tab:'trips',screen:{name:'tabs'}}; render(); reload(); return; }
  switch(ds.act){
    case 'auth': { const em=(document.getElementById('email').value||'').trim(), pw=document.getElementById('pw').value||'', up=auth.mode==='up'; auth.email=em;
      if(!/^\S+@\S+\.\S+$/.test(em)){ auth.err='Enter your email address.'; render(); return; }
      if(pw.length<(up?8:1)){ auth.err=up?'Make your password at least 8 characters.':'Enter your password.'; render(); return; }
      auth.sending=true; auth.err=''; render();
      try{ user = up ? await api.signUp(em,pw) : await api.signIn(em,pw); auth={mode:'in',email:'',err:'',sending:false}; A=null; render(); await reload(); pushCheck(); }
      catch(err){ const m=String(err&&err.message||err); auth.sending=false;
        auth.err = /CONFIRM_ON|not confirmed/i.test(m) ? 'Your account was made, but Supabase still has “Confirm email” switched on. Turn it off (Authentication → Sign In / Providers → Email), then sign in.'
          : /already registered|already exists/i.test(m) ? 'There’s already an account with that email. Tap Sign in.'
          : /invalid login/i.test(m) ? 'That email and password don’t match. Check them, or tap Create account if you’re new.'
          : /weak|pwned|leaked/i.test(m) ? 'That password is too easy to guess. Try a longer one.'
          : esc(friendly(err));
        render(); } break; }
    case 'forgot': auth={mode:'forgot',email:auth.email||(document.getElementById('email')||{}).value||'',err:'',sending:false}; if(api.recovering()) location.replace(location.pathname); else render(); break;
    case 'resend': { if(!auth||!auth.email) break; try{ await api.resetPassword(auth.email); auth.sentAt=Date.now(); showToast('Sent again. Check your inbox and junk.'); }catch(err){ showToast(friendly(err)); } render(); break; }
    case 'sendReset': { const em=(document.getElementById('email').value||'').trim(); auth.email=em;
      if(!/^\S+@\S+\.\S+$/.test(em)){ auth.err='Enter your email address.'; render(); return; }
      auth.sending=true; auth.err=''; render();
      try{ await api.resetPassword(em); auth.sending=false; auth.mode='sent'; auth.sentAt=Date.now(); render(); }
      catch(err){ auth.sending=false; const m=String(err&&err.message||err); auth.err=/rate|seconds|too many/i.test(m)?'Too many tries. Wait a few minutes, then try again.':esc(friendly(err)); render(); } break; }
    case 'savePw': { const pw=document.getElementById('npw').value||''; if(pw.length<8){ auth.err='Make your password at least 8 characters.'; render(); return; }
      auth.sending=true; auth.err=''; render();
      try{ await api.newPassword(pw); auth={mode:'in',email:'',err:'',sending:false}; A=null; render(); await reload();
        const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
        showToast(standalone?'New password saved.':'New password saved. If Bagsy is on your home screen, open it there and sign in with it.'); }
      catch(err){ auth.sending=false; const m=String(err&&err.message||err); auth.err=/weak|pwned|leaked/i.test(m)?'That password is too easy to guess. Try a longer one.':/different from the old/i.test(m)?'Pick a password you haven’t used for Bagsy before.':esc(friendly(err)); render(); } break; }
    case 'pushOn': pushOn(); break;
    case 'pushOff': pushOff(); break;
    case 'pushTest': try{ const n=await api.testPush(); showToast(n?'Sent. It should pop up in a few seconds.':'No phones are signed up yet. Turn notifications on first.'); }catch(err){ fail(err); } break;
    case 'finishOnboard': { const nm=(document.getElementById('nm').value||'').trim(); if(!nm){ document.getElementById('nm').focus(); return; } try{ await api.saveProfile(user.id,{ name:nm, avatar:sheet.draft }); sheet=null; await reload(); }catch(err){ fail(err); } break; }
    case 'editMe': sheet={type:'avatar',name:me().name,draft:bagOf(user.id,me().avatar)}; renderLayer(); break;
    case 'saveMe': { const nm=(document.getElementById('nm2').value||'').trim()||me().name; busy=true; renderLayer(); try{ await api.saveProfile(user.id,{ name:nm, avatar:sheet.draft }); busy=false; sheet=null; await reload(); showToast('Saved. Your trip partner sees your bag.'); }catch(err){ busy=false; renderLayer(); fail(err); } break; }
    case 'plan': startPlan(); break;
    case 'find': openFind(); break;
    case 'findBack': if(find&&find.step==='ideas'){ find.step='ask'; render(); view.scrollTop=0; } else { const back=find&&find.fromPlan; find=null; if(back&&plan) UI.screen={name:'plan'}; else UI.screen={name:'tabs'}; render(); view.scrollTop=0; } break;
    case 'findGo': runFind(); break;
    case 'findAgain': find.step='ask'; render(); view.scrollTop=0; break;
    case 'findDates': find.step='ask'; find.edit='month'; render(); view.scrollTop=0; break;
    case 'findFromPlan': openFind(); find.fromPlan=true; break;
    case 'home': UI.screen={name:'tabs'}; UI.tab='trips'; render(); break;
    case 'planback': if(plan.step>1){ plan.step--; render(); } else { plan=null; UI.screen={name:'tabs'}; render(); } view.scrollTop=0; break;
    case 'planNext': if(plan.step===1) fixDues(); plan.step++; render(); view.scrollTop=0; break;
    case 'adding': plan.adding=true; render(); document.getElementById('newName')?.focus(); break;
    case 'addPlanPart': { const n=document.getElementById('newName').value.trim(), c=+document.getElementById('newCost').value.replace(/[^\d.]/g,''); if(n){ plan.parts.push({name:n,cost:c||0,on:true,owner:'me',due:iso(addDays(D(plan.start),-14))}); plan.adding=false; render(); } break; }
    case 'create': createTrip(); break;
    case 'closeSheet': sheet=null; renderLayer(); break;
    case 'doAgree': agreeSplit(sheet.trip); break;
    case 'noSave': ls.set('bagsy-nosave-'+ds.trip,true); render(); showToast('No problem. You can set it up from any part later.'); break;
    case 'banked': markBanked(ds.trip); break;
    case 'irAdd': { const d=sheet.draft, last=d.rows[d.rows.length-1]; d.rows.push({amount:'',due:iso(addDays(D(last&&last.due||iso(TODAY)),30))}); sheet.open=true; renderLayer(); break; }
    case 'knockCancel': sheet.knock=null; renderLayer(); break;
    case 'knockSave': case 'knockKeep': { const k=sheet.knock, p=sheet.part; busy=true; renderLayer();
      try{ await api.updatePart(p,k.upd); if(ds.act==='knockSave') for(const id of k.ids) await api.updatePart(id,{amount:k.s2}); busy=false; sheet=null; await reload(); showToast(ds.act==='knockSave'?'Updated. Saving '+money(k.s2)+' '+PER[k.freq]+' now.':'Part updated.'); }catch(err){ busy=false; fail(err); } break; }
    case 'order': { const t=trip(sheet.trip), p=t.parts.find(x=>x.id===sheet.part), sp=sheetPlanParts(t,p,sheet.draft);
      const ids=buckets(sp).map(x=>x.p.id).filter((v,i,a)=>a.indexOf(v)===i).concat(sp.map(x=>x.id)).filter((v,i,a)=>a.indexOf(v)===i);
      sheet={type:'order',trip:t.id,part:p.id,ids,back:sheet}; renderLayer(); break; }
    case 'saveOrder': case 'resetOrder': { const t=trip(sheet.trip), back=sheet.back, reset=ds.act==='resetOrder'; busy=true; renderLayer();
      try{ for(const [i,id] of sheet.ids.entries()) await api.updatePart(id,{cover_order:reset?null:i}); busy=false; await reload(); sheet=back; renderLayer(); showToast(reset?'Back to date order.':'Order saved.'); }catch(err){ busy=false; fail(err); } break; }
    case 'askHelp': { const t=trip(sheet.trip), q=t.parts.find(x=>x.id===el.dataset.askpart), pt=partnerOf(t), a=+el.dataset.askamt;
      const text=`Could you help with ${money(a)} towards ${q.name} for ${t.place}? It’s needed by ${fmt(D(q.due),false)}.`;
      try{ if(navigator.share){ await navigator.share({ title:'Bagsy', text, url:location.origin+location.pathname }); break; } await navigator.clipboard.writeText(text+' '+location.origin+location.pathname); showToast('Copied. Paste it to '+esc(pt?pt.name:'them')+'.'); }
      catch(e){ if(e&&e.name!=='AbortError') showToast('Couldn’t share that. Try again.'); } break; }
    case 'lowerPart': { const q=el.dataset.lowpart, to=+el.dataset.lowto; try{ await api.updatePart(q,{cost:to}); await reload(); renderLayer(); showToast('Lowered to '+money(to)+'.'); }catch(err){ fail(err); } break; }
    case 'ooCancel': sheet.ooAdd=false; renderLayer(); break;
    case 'ooAdd': sheet.ooAdd=true; renderLayer(); setTimeout(()=>{ const x=document.getElementById('ooAmt'); if(x) x.focus(); },60); break;
    case 'ooSave': { const a=+String(document.getElementById('ooAmt').value).replace(/[^\d.]/g,''), dt=document.getElementById('ooDate').value; if(!(a>0)||!dt){ document.getElementById('ooAmt').focus(); break; }
      sheet.draft.oneoffs=[...(sheet.draft.oneoffs||[]),{amount:Math.round(a*100)/100,date:dt}].sort((x,y)=>x.date.localeCompare(y.date)); sheet.ooAdd=false; sheet.draft.amt=0; renderLayer(); break; }
    case 'lump': { const t=trip(sheet.trip), p=t.parts.find(x=>x.id===sheet.part); sheet={type:'lump',trip:t.id,part:p.id}; renderLayer(); setTimeout(()=>{ const x=document.getElementById('lamt2'); if(x) x.focus(); },80); break; }
    case 'doLump': { const t=trip(sheet.trip), p=t.parts.find(x=>x.id===sheet.part), v=+String(document.getElementById('lamt2').value).replace(/[^\d.]/g,''); if(!(v>0)){ document.getElementById('lamt2').focus(); break; }
      const pl=planOf(t,ownerKey(t,p)); if(pl) logPlan(t,pl,Math.round(v*100)/100,null); break; }
    case 'sugg': sheet.draft.amt=0; renderLayer(); break;
    case 'saveSaving': { const t=trip(sheet.trip), p=t.parts.find(x=>x.id===sheet.part), d=sheet.draft, rem=Math.max(0,p.cost-p.saved);
      busy=true; renderLayer();
      try{
        if(SCHED(d)){ const sp=sheetPlanParts(t,p,d), anc=anchorFor(d.freq,d.payday||payDayOf(d.freq,null)), amt=d.amt||suggestPlan(sp,d.freq,anc);
          const first=iso(firstPay(d.freq,addDays(TODAY,-1),anc));
          const oo=d.oneoffs||[], hadOO=sp.some(x=>x.oneoffs&&x.oneoffs.length);
          for(const x of sp) await api.updatePart(x.id,{ method:d.method, freq:d.freq, amount:amt, into_label:d.into||'', checks:!!d.checks, schedule_from:first, ...(oo.length||hadOO?{oneoffs:oo.length?oo:null}:{}) });
          await api.addActivity(t.id,'plan',{ part:sp.length>1?sp.map(x=>x.name).join(', ').replace(/, ([^,]*)$/,' and $1'):p.name, desc:money(amt)+' '+PER[d.freq]+', '+payWhen(d.freq,anc) }); }
        else { await api.updatePart(p.id,{ method:d.method, amount:0, into_label:d.into||'', checks:false, schedule_from:iso(TODAY) });
          if(d.method==='paid'&&rem>0){ await api.addLog({ trip_id:t.id, part_id:p.id, amount:rem }); await api.addActivity(t.id,'packed',{ part:p.name, amount:p.cost }); }
          else await api.addActivity(t.id,'plan',{ part:p.name, desc: d.method==='adhoc'?'as and when':'paid in full' }); }
        busy=false; sheet=null; await reload(); const pt=partnerOf(t); showToast(`Saved.${pt&&pt.joined?' '+esc(pt.name)+' sees the plan, never your balance.':''}`); }catch(err){ busy=false; renderLayer(); fail(err); } break; }
    case 'saveDetails': { const t=trip(sheet.trip), p=t.parts.find(x=>x.id===sheet.part), d=sheet.draft; const cost=+String(document.getElementById('pCost').value).replace(/[^\d.]/g,''), name=document.getElementById('pName').value.trim()||p.name, due=document.getElementById('pDue').value||p.due;
      const dc=cost>=0?cost:p.cost, rows=d.depOn?(d.rows||[]).map(r=>({amount:Math.round((+String(r.amount).replace(/[^\d.]/g,'')||0)*100)/100,due:r.due})).filter(r=>r.amount>0&&r.due).sort((a,b)=>a.due.localeCompare(b.due)):[];
      const sum=rows.reduce((a,r)=>a+r.amount,0); if(rows.length&&sum>=dc){ showToast('Make the payments less than the full cost.'); break; }
      if(rows.some(r=>r.due>due)){ showToast('Each payment needs to be before the Needed by date.'); break; }
      const inst=rows.length>1||d.hadInst?{instalments:rows.length>1?rows:null}:{};
      const upd={ name, cost:dc, due, deposit:rows.length?rows[0].amount:0, deposit_due:rows.length?rows[0].due:null, ...inst, ...ownerFields(t,d.owner) };
      // what this changes for the plan: show it before saving if the change leaves something short
      const pl=isMine(p)&&SCHED(p)?planOf(t,ownerKey(t,p)):null;
      if(pl&&!sheet.knockSeen){ const pm={...p,cost:dc,due,deposit:upd.deposit,depositDue:upd.deposit_due,instalments:rows.length>1?rows:null}, ps2=pl.parts.map(x=>x===p?pm:x);
        const al2=allocate(ps2,pl.amt,pl.freq,pl.scheduleFrom,pl.oneoffs), gap=al2.reduce((a,x)=>a+Math.max(0,x.need-x.got),0);
        if(gap>0.5){ const s2=suggestPlan(ps2,pl.freq,pl.scheduleFrom,pl.oneoffs), worst=al2.filter(x=>x.got<x.need-0.5).sort((a,b)=>D(b.due)-D(a.due))[0];
          const al3=allocate(ps2,s2,pl.freq,pl.scheduleFrom,pl.oneoffs), ok3=al3.every(x=>x.got>=x.need-0.5);
          sheet.knock={ upd, was:{cost:p.cost,due:p.due}, amt:pl.amt, s2, ok3, gap:Math.round(gap), shortName:worst.p===p?name:worst.p.name, shortDue:worst.due, names:[...new Set(ps2.map(x=>x===pm?name:x.name))], freq:pl.freq, ids:pl.parts.map(x=>x.id) };
          renderLayer(); break; } }
      try{ await api.updatePart(p.id,{ name, cost:dc, due, deposit:rows.length?rows[0].amount:0, deposit_due:rows.length?rows[0].due:null, ...inst, ...ownerFields(t,d.owner) }); sheet=null; await reload(); showToast('Part updated.'); }catch(err){ fail(err); } break; }
    case 'deletePart': if(!sheet.confirmDel){ sheet.confirmDel=true; sheet.open=true; renderLayer(); break; } try{ await api.deletePart(sheet.part); sheet=null; await reload(); showToast('Part deleted.'); }catch(err){ fail(err); } break;
    case 'doLog': { const v=+String(document.getElementById('lamt').value).replace(/[^\d.]/g,''); if(v>0) (sheet.draft.part?logSaving(sheet.trip,sheet.draft.part,Math.round(v*100)/100):logTotal(sheet.trip,sheet.draft.who,Math.round(v*100)/100)); else document.getElementById('lamt').focus(); break; }
    case 'editPart': { sheet.open=true; renderLayer(); setTimeout(()=>{ const x=document.getElementById('pdet'); if(x) x.scrollIntoView({behavior:'smooth',block:'start'}); },50); } break;
    case 'cancelLog': sheet.editLog=null; sheet.confirmLogDel=false; renderLayer(); break;
    case 'saveLog': { const v=Math.round((+(document.getElementById('elamt')||{}).value||0)*100)/100; if(!(v>0)){ document.getElementById('elamt')?.focus(); break; }
      const id=sheet.editLog; try{ await api.updateLog(id,{amount:v}); sheet.editLog=null; await reload(); showToast(`Changed to ${money(v)}.`); }catch(err){ fail(err); } } break;
    case 'delLog': { if(!sheet.confirmLogDel){ sheet.confirmLogDel=true; renderLayer(); break; }
      const t=trip(sheet.trip), l=t&&t.logs.find(x=>x.id===sheet.editLog); if(!l) break;
      try{ await api.deleteLog(l.id); sheet.editLog=null; sheet.confirmLogDel=false; await reload();
        showToast(`Deleted the ${money(+l.amount)} saving.`, async()=>{ await api.addLog({ trip_id:l.trip_id, part_id:l.part_id, amount:+l.amount, check_date:l.check_date||null }); await reload(); }); }catch(err){ fail(err); } } break;
    case 'saveDate': { const tid=el.dataset.trip, hint=((UI.shint||{})[tid]??(trip(tid).sur||{}).hint??'').trim();
      try{ await api.setSurprise(tid,{ hint, save_date_at:new Date().toISOString() }); await reload(); const t=trip(tid); showToast(`Save the date sent. ${esc(nameOf(t,t.sur.to_user))} knows to keep ${sDates(t.start,t.nights)} free.`); }catch(err){ fail(err); } } break;
    case 'reveal': { const tid=el.dataset.trip; if(UI.confirmReveal!==tid){ UI.confirmReveal=tid; render(); break; } UI.confirmReveal=null;
      const hint=((UI.shint||{})[tid]??(trip(tid).sur||{}).hint??'').trim();
      try{ await api.setSurprise(tid,{ hint, revealed_at:new Date().toISOString() }); await reload(); const t=trip(tid); showToast(`Revealed ✨ ${esc(nameOf(t,t.sur.to_user))} can see ${esc(t.place)} now.`); }catch(err){ fail(err); } } break;
    case 'closeReveal': { const el=document.getElementById('reveal'); if(el){ el.classList.remove('on'); setTimeout(()=>el.remove(),300); } } break;
    case 'undo': if(toast&&toast.undo){ const u=toast.undo; toast=null; renderLayer(); try{ await u(); }catch(err){ fail(err); } } break;
    case 'skip': endSplash(); break;
    case 'retry': loadErr=''; render(); reload(); break;
    case 'share': share(trip(ds.trip)); break;
    case 'enterCode': sheet={type:'code'}; renderLayer(); document.getElementById('joinCode')?.focus(); break;
    case 'feedback': sheet={type:'feedback',kind:'',text:''}; renderLayer(); break;
    case 'sendFeedback': { const t=(document.getElementById('fbText').value||'').trim(); sheet.text=t; if(!t){ sheet.err='Add a line or two first.'; renderLayer(); return; }
      sheet.sending=true; sheet.err=''; renderLayer();
      const ua=navigator.userAgent, device=/iphone|ipad/i.test(ua)?'iPhone':/android/i.test(ua)?'Android':'Desktop';
      try{ await api.sendFeedback((sheet.kind?sheet.kind+': ':'')+t, { version:window.BAGSY_VERSION||'', device:device+((matchMedia('(display-mode: standalone)').matches||navigator.standalone)?' app':' browser') }); sheet.sending=false; sheet.sent=true; buzz('success'); }
      catch(err){ sheet.sending=false; sheet.err='That didn’t send. Check your connection and try again.'; }
      renderLayer(); break; }
    case 'lookupCode': { const v=(document.getElementById('joinCode').value||'').trim().toUpperCase(); if(!v) return; sheet={type:'join',code:v,preview:undefined}; renderLayer(); loadInvite(sheet); break; }
    case 'doJoin': { const s=sheet; busy=true; renderLayer(); try{ const id=await api.join(s.code); busy=false; sheet=null; await reload(); UI.screen={name:'trip',id}; render(); view.scrollTop=0; showToast(`You’re in. Tap one of your parts to set how you’ll save.`); }catch(err){ busy=false; s.err=friendly(err); s.preview=null; renderLayer(); } break; }
    case 'tripSettings': { const t=trip(UI.screen.id); sheet={type:'settings',trip:t.id,draft:{place:t.place,kind:t.kind,start:t.start,nights:t.nights}}; renderLayer(); break; }
    case 'saveTrip': { const t=trip(sheet.trip), d=sheet.draft; const place=document.getElementById('sPlace').value.trim()||t.place, start=document.getElementById('sStart').value||t.start;
      try{ await api.updateTrip(t.id,{ place, kind:d.kind||t.kind, start_date:start, nights:d.nights }); sheet=null; await reload(); showToast('Trip updated.'); }catch(err){ fail(err); } break; }
    case 'deleteTrip': if(!sheet.confirm){ sheet.confirm=true; renderLayer(); break; } try{ await api.deleteTrip(sheet.trip); sheet=null; UI.screen={name:'tabs'}; await reload(); showToast('Trip deleted.'); }catch(err){ fail(err); } break;
    case 'leaveTrip': if(!sheet.confirm){ sheet.confirm=true; renderLayer(); break; } try{ await api.leaveTrip(sheet.trip,user.id); sheet=null; UI.screen={name:'tabs'}; await reload(); showToast('You left the trip.'); }catch(err){ fail(err); } break;
    case 'addPartSheet': { const t=trip(ds.trip); sheet={type:'addPart',trip:t.id,draft:{name:'',cost:'',due:iso(addDays(D(t.start),-14)<TODAY?addDays(TODAY,7):addDays(D(t.start),-14)),owner:user.id}}; renderLayer(); document.getElementById('apName')?.focus(); break; }
    case 'doAddPart': { const t=trip(sheet.trip), d=sheet.draft, name=document.getElementById('apName').value.trim(), cost=+String(document.getElementById('apCost').value).replace(/[^\d.]/g,''), due=document.getElementById('apDue').value||d.due;
      if(!name){ document.getElementById('apName').focus(); return; } const mine=d.owner===user.id, n=Math.max(1,payDates('week',due).length);
      busy=true; renderLayer();
      try{ const pt=partnerOf(t), c=cost||0, base={ trip_id:t.id, name, due, method:'none', position:t.parts.length, schedule_from:iso(TODAY) };
        if(d.owner==='split'&&pt){ const a=Math.ceil(c/2); await api.addPart({ ...base, cost:a, ...ownerFields(t,user.id), amount:Math.ceil(a/n), into_label:t.place+' pot' }); await api.addPart({ ...base, cost:c-a, ...ownerFields(t,pt.id), amount:Math.ceil((c-a)/n), into_label:'', position:t.parts.length+1 }); }
        else await api.addPart({ ...base, cost:c, ...ownerFields(t,d.owner), amount:Math.ceil(c/n), into_label:mine?t.place+' pot':'' }); await api.addActivity(t.id,'part',{ part:name, cost:cost||0 }); busy=false; sheet=null; await reload(); showToast(`${esc(name)} added.`); }catch(err){ busy=false; renderLayer(); fail(err); } break; }
    case 'introNext': intro=Math.min(INTRO.length-1,Math.max(0,intro)+1); render(); break;
    case 'introBack': intro=Math.max(0,intro-1); render(); break;
    case 'introDone': ls.set('bagsy-intro',1); if(introOpen){ introOpen=false; intro=-1; } else intro=-1; render(); break;
    case 'introUp': ls.set('bagsy-intro',1); intro=-1; auth.mode='up'; auth.err=''; render(); break;
    case 'introIn': ls.set('bagsy-intro',1); intro=-1; auth.mode='in'; auth.err=''; render(); break;
    case 'tipsReset': ls.set('bagsy-tips',0); showToast('Done. Open a trip to see the tips.'); break;
    case 'firstPreview': UI.firstPreview=true; UI.tab='trips'; UI.screen={name:'tabs'}; render(); view.scrollTop=0; break;
    case 'firstBack': UI.firstPreview=false; render(); break;
    case 'howItWorks': introOpen=true; intro=0; render(); view.scrollTop=0; break;
    case 'tipNext': endTip(ls.get('bagsy-tips',0)+1); break;
    case 'tipSkip': endTip(3); break;
    case 'signOut': await pushOff(true); await api.signOut(); user=null; A=null; ls.set('bagsy-cache',null); sheet=null; UI={tab:'trips',screen:{name:'tabs'}}; render(); break;
    case 'wipe': api._wipe(); ls.set('bagsy-cache',null); location.reload(); break;
  }
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='lamt'&&sheet&&sheet.type==='log'){ sheet.draft.amt=t.value; const tt=trip(sheet.trip), pv=document.getElementById('lprev'), v=+String(t.value).replace(/[^\d.]/g,''); if(pv&&tt) pv.textContent=logPreview(tt,sheet.draft.who,v).replace(/&amp;/g,'&'); const b=document.querySelector('[data-act=doLog]'); if(b) b.textContent='Log '+(v>0?money(v):'it'); }
  if(t.id==='place'&&plan){ plan.place=t.value; plan.kind=null; const b=document.querySelector('[data-act=planNext]'); if(b) b.disabled=!(t.value.trim()&&(!plan.withPartner||plan.partnerName.trim())); document.querySelectorAll('[data-place]').forEach(c=>c.setAttribute('aria-pressed',c.dataset.place===t.value)); const sp=document.getElementById('scenePrev'); if(sp){ sp.innerHTML=scene({place:t.value}); sp.setAttribute('style',sceneBg({place:t.value})); } document.querySelectorAll('[data-kind]').forEach(c=>c.setAttribute('aria-pressed',c.dataset.kind===sceneKind({place:t.value}))); }
  if(t.id==='fbudget'&&find){ find.budget=t.value.replace(/[^\d]/g,''); const b=document.querySelector('[data-act=findGo]'); if(b) b.disabled=!(+find.budget>=50);
    const each=find.people>1?' each':'', m=document.getElementById('fmonthly'); if(m) m.innerHTML=`That’s about <b>${money(Math.ceil((+find.budget||0)/Math.max(1,monthsTo(find.month+'-15'))))} a month${each}</b> if you go in ${monthName(find.month)}`;
    document.querySelectorAll('[data-fbq]').forEach(c=>c.setAttribute('aria-pressed',+c.dataset.fbq===+find.budget)); }
  if(t.id==='fnotes'&&find){ find.notes=t.value; }
  if(t.id==='pname'&&plan){ plan.partnerName=t.value; const b=document.querySelector('[data-act=planNext]'); if(b) b.disabled=!(plan.place.trim()&&t.value.trim()); }
  if(t.id==='start'&&plan&&t.value) plan.start=t.value;
  if(t.dataset.cost!==undefined&&plan){ plan.parts[+t.dataset.cost].cost=t.value.replace(/[^\d]/g,''); const ch=plan.parts.filter(p=>p.on), tot=ch.reduce((s,p)=>s+(+p.cost||0),0); const el=document.getElementById('planTotal'); if(el) el.textContent=money(tot); const w=document.getElementById('planWeek'); if(w) w.textContent=money(Math.ceil(tot/Math.max(1,weeksTo(plan.start))))+' a week'; const ok=ch.length&&ch.every(p=>+p.cost>0), b=document.querySelector('[data-act=planNext]'); if(b) b.disabled=!ok; const hn=document.getElementById('costHint'); if(hn) hn.style.display=ok?'none':''; }
  if(t.dataset.due!==undefined&&plan&&t.value) plan.parts[+t.dataset.due].due=t.value;
  if(t.dataset.had!==undefined&&plan) plan.parts[+t.dataset.had].had=t.value.replace(/[^\d.]/g,'');
  if(t.dataset.dep!==undefined&&plan) plan.parts[+t.dataset.dep].dep=t.value.replace(/[^\d]/g,'');
  if(t.dataset.depdue!==undefined&&plan&&t.value) plan.parts[+t.dataset.depdue].depDue=t.value;
  if(t.id==='lamt2'&&sheet&&sheet.type==='lump'){ sheet.v=t.value.replace(/[^\d.]/g,''); const pos=t.selectionStart; renderLayer(); const n=document.getElementById('lamt2'); if(n){ n.focus(); try{n.setSelectionRange(pos,pos);}catch(_){} } }
  if(t.id==='samt'&&sheet){ t.value=t.value.replace(/[^\d.]/g,''); t.style.width=(Math.max(1,t.value.length)+.6)+'ch'; }
  if(t.id==='shint'){ UI.shint=UI.shint||{}; UI.shint[t.dataset.strip]=t.value; }
  if(t.id==='into'&&sheet) sheet.draft.into=t.value;
  if(t.dataset.bind&&sheet&&sheet.draft) sheet.draft[t.dataset.bind]=t.value;
  if(sheet&&sheet.draft&&sheet.draft.rows&&(t.dataset.ira!==undefined||t.dataset.ird!==undefined||t.dataset.bind==='cost'||t.dataset.bind==='due')){ if(t.dataset.ira!==undefined) sheet.draft.rows[+t.dataset.ira].amount=t.value; if(t.dataset.ird!==undefined) sheet.draft.rows[+t.dataset.ird].due=t.value; const r=document.getElementById('irRest'); if(r) r.textContent=instRest(sheet.draft); }
  if(t.id==='nm'&&sheet) sheet.name=t.value;
  if(t.id==='nm2'&&sheet) sheet.name=t.value;
  if(t.id==='joinCode'&&sheet) sheet.val=t.value;
  if(t.id==='lamt'&&sheet){ sheet.draft.amt=+t.value.replace(/[^\d.]/g,'')||''; const b=document.querySelector('[data-act=doLog]'); if(b) b.textContent='Log '+(sheet.draft.amt?money(sheet.draft.amt):'it'); document.querySelectorAll('[data-lq]').forEach(c=>c.setAttribute('aria-pressed',+c.dataset.lq===sheet.draft.amt)); }
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='withPartner'&&plan){ plan.withPartner=t.checked; render(); }
  if(t.id==='surprise'&&plan){ plan.surprise=t.checked; if(t.checked){ plan.withPartner=false; const co=coMembers(); if(co.length===1) plan.forUser=co[0]; } else plan.withPartner=true; render(); }
  if(t.id==='chk'&&sheet) sheet.draft.checks=t.checked;
  if(t.id==='payday'&&sheet){ sheet.draft.payday=+t.value; sheet.draft.amt=0; renderLayer(); }
  if(t.id==='samt'&&sheet){ const v=Math.round(+t.value||0); if(v>=1) sheet.draft.amt=v; renderLayer(); }
  if(t.id==='pDepOn'&&sheet){ const d=sheet.draft; d.depOn=t.checked; if(t.checked&&!(d.rows||[]).length) d.rows=[{amount:'',due:iso(addDays(TODAY,14))}]; sheet.open=true; renderLayer(); }
  if(t.dataset.depon!==undefined&&plan){ const x=plan.parts[+t.dataset.depon]; x.depOn=t.checked; if(t.checked&&!x.depDue) x.depDue=iso(addDays(TODAY,14)); render(); }
  if(t.dataset.notify&&user&&A){ setNotify(t.dataset.notify,t.checked); }
  if(t.id==='start'&&plan) fixDues();
  if(t.dataset.cost!==undefined&&plan) render();
});

document.addEventListener('toggle',e=>{ if(e.target.id==='pdet'&&sheet) sheet.open=e.target.open; },true);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&sheet&&sheet.type!=='onboard'){ sheet=null; renderLayer(); }
  if(e.key==='Enter'&&(e.target.id==='email'||e.target.id==='pw')) document.querySelector('[data-act=auth]')?.click();
  if(e.key==='Enter'&&e.target.id==='samt') e.target.blur();
  if(e.key==='Enter'&&e.target.id==='elamt') document.querySelector('[data-act=saveLog]')?.click();
  if(e.key==='Enter'&&e.target.id==='fbudget'){ e.target.blur(); }
  if(e.key==='Enter'&&e.target.id==='joinCode') document.querySelector('[data-act=lookupCode]')?.click();
});
/* keep both phones in step: refresh when the app comes back to the front, and every 30 seconds while open */
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') reload(); });
setInterval(()=>{ if(document.visibilityState==='visible'&&user&&!sheet&&!plan) reload(); },30000);
window.addEventListener('online',reload);
window.addEventListener('bagsy-recovery',async()=>{ try{ user=await api.session(); }catch(e){} render(); });
if('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message',e=>{ const u=e.data&&e.data.open; if(!u) return; const q=new URL(u).searchParams; navQ={ trip:q.get('trip'), tab:q.get('tab') }; reload(); });

(async function boot(){
  showSplash();
  render();
  try{ user = await api.session(); }catch(e){ user=null; }
  if(user && A && A.uid!==user.id) A=null;
  if(!user) A=null;
  booting=false; render();
  if(user){ reload(); pushCheck(); }
})();
if('serviceWorker' in navigator && location.protocol==='https:' && !api.preview){
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache:'none' }).then(r=>{ r.update().catch(()=>{}); document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') r.update().catch(()=>{}); }); }).catch(()=>{});
  /* a new version just took over: reload once so you see it straight away */
  let reloaded=false; navigator.serviceWorker.addEventListener('controllerchange',()=>{ if(hadController&&!reloaded&&!sheet&&!plan){ reloaded=true; location.reload(); } });
}

// Segmented controls: one sliding white pill under the chosen option. Screens re-render on tap,
// so remember where each control's pill was and slide from there to the new choice.
const segLast={};
function segKey(seg){ const b=seg.querySelector('button'); if(!b) return ''; const a=[...b.attributes].find(x=>x.name.startsWith('data-')); return a?a.name+'='+(a.name==='data-w'?'':a.value)+'|'+(b.dataset.owner||''):b.textContent; }
/* segmented controls: the white pill glides and swells like the tab bar's (0.6s, same curves).
   Sheets redraw on every tap, so the pill is moved with the Web Animations API from where it was, not by a CSS transition. */
const segCalm = matchMedia('(prefers-reduced-motion: reduce)');
function segSync(root){ (root.querySelectorAll?root:document).querySelectorAll('.seg').forEach(seg=>{
  const bs=[...seg.querySelectorAll(':scope>button')]; const i=bs.findIndex(b=>b.getAttribute('aria-pressed')==='true'); seg.style.setProperty('--n',bs.length);
  let pill=seg.querySelector(':scope>.segpill'); if(!pill){ pill=document.createElement('span'); pill.className='segpill'; pill.setAttribute('aria-hidden','true'); seg.prepend(pill); }
  if(i<0){ seg.style.removeProperty('--i'); return; }
  const k=segKey(seg), was=segLast[k]; segLast[k]=i;
  if(String(seg.style.getPropertyValue('--i'))!==String(i)) seg.style.setProperty('--i',i);
  if(was!=null&&was!==i&&!segCalm.matches&&pill.animate){
    pill.animate([{translate:`${(was-i)*100}% 0`},{translate:'0 0'}],{duration:600,easing:'cubic-bezier(.22,1,.36,1)'});
    pill.animate([{scale:'1'},{scale:'1.07 1.1',offset:.4},{scale:'1'}],{duration:600,easing:'cubic-bezier(.37,0,.2,1)'}); }
}); }
new MutationObserver(()=>segSync(document)).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});

// Status bar colour follows the page: the trip's sky while its scene is at the top, light grey once you scroll past.
// iOS 26 Safari ignores theme-color and tints the status bar from a fixed element at the top, so we keep one there.
function miniBar(){ const mb=document.querySelector('#chrome .minibar'), m=document.querySelector('#view .mast'); if(!mb||!m) return;
  const show=m.getBoundingClientRect().bottom<80; if(show===mb.classList.contains('on')) return;
  mb.classList.toggle('on',show); if(show){ mb.removeAttribute('inert'); mb.removeAttribute('aria-hidden'); } else { mb.setAttribute('inert',''); mb.setAttribute('aria-hidden','true'); } }
function topTint(){ const bar=document.getElementById('topbar'); if(!bar) return; const m=document.querySelector('#view .mast'); let c='#F1F3F2';
  if(document.getElementById('splash')&&!splashSeen) c=splashCol; // fixed: sampling the video read the colour differently from how the phone displays it, and flickered when items crossed the top edge
  if(m&&m.dataset.sky){ const r=m.getBoundingClientRect(); if(r.bottom>bar.offsetHeight+60) c=m.dataset.sky; }
  if(layer.querySelector('.scrim')||document.getElementById('tipov')) c=dim(c,.5); // a sheet is open: darken the strip with the same scrim
  if(c===topCol) return; topCol=c; bar.style.background=c; const t=document.querySelector('meta[name=theme-color]'); if(t) t.setAttribute('content',c); }
document.getElementById('view').addEventListener('scroll',()=>{ topTint(); miniBar(); },{passive:true});
new MutationObserver(topTint).observe(document.getElementById('view'),{childList:true});
new MutationObserver(topTint).observe(layer,{childList:true});
topTint();

document.addEventListener('focusin',e=>{ if(e.target.id==='samt') setTimeout(()=>e.target.select(),0); });
// hide the floating tabs while typing, so they never sit on the field
const typing = el => el&&el.matches&&el.matches('input:not([type=checkbox]):not([type=radio]),textarea,select');
document.addEventListener('focusin',e=>{ if(typing(e.target)) document.documentElement.classList.add('kb'); });
document.addEventListener('focusout',()=>setTimeout(()=>{ if(!typing(document.activeElement)) document.documentElement.classList.remove('kb'); },50));

// Haptics. Android: the Vibration API. iPhone (iOS 18+): Safari has no vibration API, but toggling a native
// switch gives the system tick, so we click a hidden one. Only fires inside a tap, which is when we want it.
const hapt=(()=>{ const l=document.createElement('label'); l.setAttribute('aria-hidden','true'); l.style.cssText='position:fixed;left:-9999px;top:0;opacity:0;pointer-events:none';
  l.innerHTML='<input type="checkbox" switch tabindex="-1">'; document.body.appendChild(l); return l; })();
// Three strengths: tap (controls), success (saved / set up), celebrate (a part or the whole trip packed, a surprise opened).
// iPhone ticks only count inside the tap, so celebrations are worked out here, before the save goes off, not after it lands.
function buzz(kind){ try{ if(navigator.vibrate){ navigator.vibrate(kind==='celebrate'?[14,50,14,50,40]:kind==='success'?[12,60,24]:kind==='warn'?[30,40,30]:8); return; }
  hapt.click(); if(kind==='success'||kind==='celebrate') setTimeout(()=>hapt.click(),110); if(kind==='celebrate') setTimeout(()=>hapt.click(),220); }catch(e){} }
function willPack(tid,pid,amt){ const t=trip(tid), p=t&&t.parts.find(x=>x.id===pid); return !!(p&&amt>0&&p.saved<p.cost&&p.saved+amt>=p.cost); }
document.addEventListener('click',e=>{ const b=e.target.closest('button,input[type=checkbox].switch'); if(!b||b.disabled) return;
  const a=b.dataset.act, ds=b.dataset;
  if(a==='doLog'&&sheet){ const v=+String((document.getElementById('lamt')||{}).value||'').replace(/[^\d.]/g,''); buzz(willPack(sheet.trip,sheet.draft&&sheet.draft.part,v)?'celebrate':'success'); }
  else if(ds.yes){ const c=dueChecks().find(x=>x.part===ds.yes&&x.due===ds.due); buzz(c&&willPack(c.trip,c.part,c.amt)?'celebrate':'success'); }
  else if(ds.surprise||(a==='reveal'&&UI.confirmReveal===ds.trip)) buzz('celebrate');
  else if(a==='saveSaving'||a==='create'||a==='saveLog'||a==='saveDate'||a==='closeReveal'||a==='doJoin'||a==='saveMe'||a==='pushOn'||(a==='finishOnboard'&&(document.getElementById('nm')||{}).value?.trim())) buzz('success');
  else if(a==='delLog'||a==='deletePart') buzz('warn');
  else if(a==='planNext'||a==='planback'||a==='auth'||b.closest('.seg,.chips,.stepper,[role=radiogroup],.tabbar,nav')||b.matches('.switch,[data-lq],[data-editlog],[data-notyet],[data-avk],[data-avv],[data-kind],[data-place],[data-pick]')) buzz('tap'); },true);

/* ---------- surprises ---------- */
const sDates = (start,nights) => tripDates({start,nights});
function surpriseCard(t){
  const s=t.sur||{}, to=s.to_user, who=to?esc(nameOf(t,to)):'them', co=coMembers(), hint=(UI.shint&&UI.shint[t.id]!=null)?UI.shint[t.id]:(s.hint||'');
  let h=`<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="row"><span style="font-size:1.7647rem;line-height:1" aria-hidden="true">🎁</span><div class="col"><span class="b" style="font-size:0.9412rem">A surprise for ${who}</span><span class="cap muted">${s.revealed_at?`Revealed ${fmt(D(localDay(s.revealed_at)),false)}. ${who} can see the place and dates, never the cost.`:s.save_date_at?`Save the date sent ${fmt(D(localDay(s.save_date_at)),false)}. ${who} knows the dates, not where.`:`Only you can see this trip. ${who==='them'?'They see':who+' sees'} nothing yet.`}</span></div></div>`;
  if(!to) h+= co.length?`<span class="b">Who’s it for?</span><div class="chips">${co.map(id=>`<button class="chip" data-tsfor="${id}" data-trip="${t.id}">${esc(nameOf(t,id))}</button>`).join('')}</div>`:`<span class="cap muted">Once they’re on one of your trips in Bagsy, you can choose them here.</span>`;
  if(!s.revealed_at&&to){
    h+=`<label class="b" for="shint">Packing hint <span class="muted" style="font-weight:400">(optional)</span></label><input id="shint" class="field" data-strip="${t.id}" value="${esc(hint)}" placeholder="Bring walking shoes and something smart" maxlength="140">`;
    h+=`<div style="display:grid;grid-template-columns:${s.save_date_at?'1fr':'1fr 1fr'};gap:8px">${s.save_date_at?'':`<button class="btn s sec" data-act="saveDate" data-trip="${t.id}">Save the date</button>`}<button class="btn s" data-act="reveal" data-trip="${t.id}">${UI.confirmReveal===t.id?'Tap again to reveal':'Reveal it ✨'}</button></div>`;
    h+=`<span class="cap muted">${s.save_date_at?'':`Save the date: ${who} gets “Keep ${sDates(t.start,t.nights)} free”, no place. `}Reveal: ${who} sees ${esc(t.place)} and the dates. Never the cost.</span>`;
  }
  return h+`</div>`;
}
function forMeCards(){
  const list=(A.forMe||[]).filter(x=>tripEnd({start:x.start_date,nights:x.nights})>=TODAY); if(!list.length) return '';
  let h=`<h2>For you</h2>`;
  for(const x of list){ const from=esc(x.from_name||'Someone'), dates=sDates(x.start_date,x.nights), wk=weeksTo(x.start_date), days=Math.max(0,Math.round((D(x.start_date)-TODAY)/DAY));
    const togo = wk>=2?`${wk} weeks to go`:days===0?'Today!':`${days} day${days===1?'':'s'} to go`;
    if(x.revealed_at){ const st={place:x.place,kind:x.kind};
      h+=`<button class="card" data-surprise="${x.trip_id}" style="padding:0;overflow:hidden;border:0;text-align:left;width:100%"><div class="scenehead" style="${sceneBg(st)}">${scene(st)}<span class="pill" style="position:absolute;left:12px;top:12px">🎁 ${esc(x.place)}</span></div>
      <div style="padding:14px 16px 16px;display:flex;flex-direction:column;gap:8px"><span class="cap muted">${dates} · ${togo}</span><span style="font-size:1.2941rem;line-height:1.6471rem;font-weight:700;letter-spacing:-.02em">${from} has bagsied you ${esc(x.place)}</span>${x.hint?`<span class="notice" style="padding:10px 12px">🧳 <span>${esc(x.hint)}</span></span>`:''}</div></button>`;
    } else {
      h+=`<div class="card mystery" style="display:flex;flex-direction:column;gap:10px;text-align:center;align-items:center;padding:24px 20px"><span class="gift" aria-hidden="true">🎁</span><span class="cap muted">${togo}</span><span style="font-size:1.2941rem;line-height:1.6471rem;font-weight:700;letter-spacing:-.02em">Keep ${dates} free</span><span class="muted">${from} is planning something. Where is a secret.</span>${x.hint?`<span class="notice" style="padding:10px 12px;text-align:left">🧳 <span>${esc(x.hint)}</span></span>`:''}</div>`;
    } }
  return h;
}
// the reveal: blurred scene comes into focus, the place name rises in, the bag hops
function showReveal(x){
  if(!x||document.getElementById('reveal')) return;
  const st={place:x.place,kind:x.kind}, el=document.createElement('div'); el.id='reveal'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Your surprise');
  el.style.background=SCENE_SKY[sceneKind(st)]; el.innerHTML=`<div class="rv-scene" style="${sceneBg(st)}">${scene(st)}</div><div class="rv-in"><span class="rv-from">${esc(x.from_name||'Someone')} has bagsied you…</span><span class="rv-place">${esc(x.place)}</span><span class="rv-dates">${sDates(x.start_date,x.nights)}</span>${x.hint?`<span class="rv-hint">🧳 ${esc(x.hint)}</span>`:''}<button class="btn" data-act="closeReveal">Woohoo!</button></div>`;
  document.body.appendChild(el); requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('on')));
  const seen=ls.get('bagsy-seen-surprises',[]); if(!seen.includes(x.trip_id)){ seen.push(x.trip_id); ls.set('bagsy-seen-surprises',seen); }
}
function checkReveal(){
  if(!A||!A.forMe||!user) return; const want=ls.get('bagsy-open-surprise',null), seen=ls.get('bagsy-seen-surprises',[]);
  const x=A.forMe.find(y=>y.revealed_at&&(y.trip_id===want||!seen.includes(y.trip_id))); if(want) ls.set('bagsy-open-surprise',null);
  if(x) setTimeout(()=>showReveal(x),400);
}

/* drag a sheet's header down to close it */
(function(){ let sh=null,hd=null,y0=0,dy=0,t0=0;
  document.addEventListener('pointerdown',e=>{ const h=e.target.closest('.sheet > .row'); if(!h||!h.querySelector(':scope > [data-act="closeSheet"]')||e.target.closest('button,a,input')) return;
    sh=h.closest('.sheet'); hd=h; y0=e.clientY; dy=0; t0=Date.now(); sh.classList.add('dragging'); try{h.setPointerCapture(e.pointerId);}catch(_){} },{passive:true});
  document.addEventListener('pointermove',e=>{ if(!sh) return; dy=Math.max(0,e.clientY-y0); sh.style.transform=`translateY(${dy}px)`; },{passive:true});
  const end=()=>{ if(!sh) return; const s=sh, fast=dy>40&&(Date.now()-t0)<250; s.classList.remove('dragging'); s.classList.add('letgo');
    if(dy>120||fast){ s.style.transform='translateY(100%)'; setTimeout(()=>{ const b=s.querySelector('[data-act="closeSheet"]'); if(b) b.click(); },180); }
    else { s.style.transform=''; setTimeout(()=>s.classList.remove('letgo'),240); }
    sh=null; hd=null; };
  document.addEventListener('pointerup',end); document.addEventListener('pointercancel',end);
})();

}
