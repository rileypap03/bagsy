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
