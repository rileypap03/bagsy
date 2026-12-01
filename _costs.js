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
