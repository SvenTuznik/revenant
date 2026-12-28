import assert from 'node:assert/strict';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {C,plan,fresh,validDraft,paths,shoes,restore,openers,examples,items,recall} from './veil/planner.js';
import {lanes} from './veil/lanes.js';
import {stats} from './veil/results.js';
// Keep the registered Riot URL usable by both browsers and static readers.
// Only the HTML shells are mirrored. All planner assets still live in revenant/.
const file=name=>new URL(name,import.meta.url);
const product='https://sventuznik.github.io/revenant/';
for(const page of ['index.html','about.html']){
 const source=readFileSync(file('revenant/'+page),'utf8');
 const expected=source.replace('<meta charset="utf-8">','<meta charset="utf-8">\n<base href="./revenant/">');
 assert(expected.includes('<base href="./revenant/">'));
 assert(expected.includes('rel="canonical" href="'+product+(page==='index.html'?'':page)+'"'));
 assert.doesNotMatch(expected,/http-equiv=["']refresh|location\.(?:replace|assign|href)/i);
 if(process.argv.includes('--sync'))writeFileSync(file(page),expected);
 assert.equal(readFileSync(file(page),'utf8'),expected,'Update '+page+' with node verify.mjs --sync');
}
const homepage=readFileSync(file('index.html'),'utf8');
assert.match(homepage,/<h1>Mordekaiser<\/h1>/);
assert.match(homepage,/<script type="module" src="\.\/app\.js[?"]/);
assert(existsSync(file('riot.txt')));
const all=Object.keys(C).filter(k=>k!=='Akali');
let tests=0;
for(const id of all){
 const s=fresh(4);s.draft[7]=id;
 if(C[id].roles.includes('M'))assert.ok(lanes[id],id);
 for(const k in paths){
  s.builds[id]=k;let r=plan(s);
  assert.equal(r.build.length,6);assert.equal(new Set(r.build).size,6);
  assert.equal(r.build.filter(k=>shoes.includes(k)).length,1);
  assert(r.build.every(k=>items[k]));
  for(const t of [r.profile.title,r.profile.six,r.profile.wave,r.profile.trade,r.op?.threat,r.op?.when])assert(t&&!t.includes('undefined'),id);
  assert.equal(r.op.id,id);tests++
 }
}
for(let i=0;i<examples.length;i++){
 const s=fresh(i);assert(validDraft(s.draft));assert.deepEqual(restore(s).draft,s.draft);
 const p=plan(s);
 for(const key of openers){
  s.phase='live';s.mr=true;s.owned=[key,'steel'];s.observed={};for(const k of s.draft.slice(5))if(k)s.observed[k]='tank';
  let u=plan(s);assert(u.build.includes('void'));assert.equal(u.build[0],key);assert.equal(u.build[1],'steel');
  assert.equal(u.key,p.key);assert.equal(u.spell,p.spell);assert.equal(u.build.length,6);
  assert.equal(recall(u,0)[0],'');tests++
 }
}
assert.equal(plan(fresh(0)).start,'shield');assert.equal(plan(fresh(1)).start,'ring');
assert.equal(plan(fresh(1)).build[2],'zhon');
assert.equal(plan(fresh(2)).key,'Conqueror');
assert.equal(recall(plan(fresh()),1100)[0],'alt');
assert(!validDraft([...examples[0].slice(0,9),'Akali']));
for(const [k,r] of Object.entries(stats)){
 assert(C[k]&&r.link.includes('/'+k.toLowerCase()+'/items'));assert(r.starts.ring&&r.starts.shield&&r.slots.gun&&r.slots.storm);
 for(const v of Object.values(r.slots)){assert.equal(v.length,6);v.filter(Boolean).forEach(([w,h])=>assert(w<=100&&w>=0&&(h==='<0.1'||h<=100&&h>=0)))}
 for(const [item,[wr,n]] of Object.entries({...r.boots,...r.starts}))assert(n>0&&n<=r.games&&wr>=0&&wr<=100&&items[item]);
 for(const it of Object.keys(r.slots))assert(items[it])
}
for(const k of ['index.html','revenant/index.html','veil/index.html','veil/about.html','about.html','veil/art/banner.jpg'])assert(existsSync(new URL(k,import.meta.url)));
console.log(tests,'draft scenarios,',Object.keys(stats).length,'opponent tables,',Object.keys(lanes).length,'lane guides.');
