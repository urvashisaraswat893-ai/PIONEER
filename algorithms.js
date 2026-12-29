// Shared utilities: storage, seeded randomness, generators.
const Store={get(k,d){try{return JSON.parse(localStorage.getItem('pioneer.'+k))??d}catch{return d}},
set(k,v){try{localStorage.setItem('pioneer.'+k,JSON.stringify(v))}catch{alert('Could not save: browser storage is full or blocked. Export your work.')}}};
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function randomInts(n,r){return Array.from({length:n},()=>Math.floor(r()*41)-20)}
function random3SAT(n,m,r){const clauses=[];for(let i=0;i<m;i++){const s=new Set();while(s.size<3)s.add(1+Math.floor(r()*n));clauses.push([...s].map(v=>r()<.5?v:-v))}return{n,clauses}}
function toDimacs({n,clauses}){return`p cnf ${n} ${clauses.length}\n`+clauses.map(c=>c.join(' ')+' 0').join('\n')}
function download(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
