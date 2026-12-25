// Only accept typed numeric totals. Player IDs and individual matches never enter the import.
export const profileKey='revenant:prefs:v2', journalKey='revenant:results:v1';
export const baseline=()=>({mode:'standard',opener:'gun',pair:'shield',watch:['unend'],snapshot:null});
export function parseSample(input) {
 if(typeof input!=='string'||!/^\d{1,8}(?:\.\d{1,5}){14}$/.test(input))return null;
 const [date,n,w,cs,dw,dl,t,dusk,duskW,gun,gunW,ryl,rylW,shield,gust]=input.split('.').map(Number);
 if(!n||!t||n>10000||t>n||w>n||cs>3000||dw>9000||dl>9000||shield>t||gust>t||dusk+gun+ryl>t||gunW>gun||duskW>dusk||rylW>ryl||duskW+gunW+rylW>w||dusk+gun+ryl-duskW-gunW-rylW>n-w)return null;
 if(date<20200101||date>21001231)return null;
 const day=String(date).replace(/^(....)(..)(..)$/,'$1-$2-$3');
 if(!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day)return null;
 return {date:day,n,w,cs:cs/100,dw:dw/100,dl:dl/100,t,dusk,duskW,gun,gunW,ryl,rylW,shield,gust};
}
export function normalize(raw,keys) {
 const base=baseline();
 if(!raw||typeof raw!=='object')return base;
 for(const [field,valid] of Object.entries({mode:['standard','personalized'],opener:['gun','dusk','ryl','liand','rift','rocket'],pair:['auto','shield','tank','scale','speed','invade','hunt','active','stick','river']})){
  if(valid.includes(raw[field]))base[field]=raw[field];
 }
 if(Array.isArray(raw.watch))base.watch=keys.filter(k=>raw.watch.includes(k));
 if(parseSample(raw.snapshot))base.snapshot=raw.snapshot;
 return base;
}
export function importProfile(raw,hash) {
 if(hash==='#personalized')return {...raw,mode:'personalized'};
 if(!hash.startsWith('#personalized='))return raw;
 const snapshot=hash.slice('#personalized='.length),stats=parseSample(snapshot);
 if(!stats)return raw;
 return {...raw,mode:'personalized',snapshot};
}
export function groupGames(log,state,slot=1){
 const entries=log.filter(x=>x.state===state&&(x.slot||1)===slot),by=new Map();
 for(const x of entries){
  const row=by.get(x.first)||{first:x.first,wins:0,losses:0,helped:0,rated:0};
  if(typeof x.helped==='boolean'){row.rated++;if(x.helped)row.helped++}
  row[x.won?'wins':'losses']++;
  by.set(x.first,row);
 }
 return [...by.values()].sort((a,b)=>b.wins+b.losses-a.wins-a.losses);
}
