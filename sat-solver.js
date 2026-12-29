// DPLL with unit propagation and pure-literal elimination. Exponential worst case.
const SAT={
parse(text){let n=null,c=[],all=[];for(const line of text.split('\n')){const s=line.trim();if(!s||s[0]==='c')continue;if(s[0]==='%')break;
if(s[0]==='p'){const m=s.match(/^p\s+cnf\s+(\d+)\s+\d+$/);if(!m)throw Error('Bad header: '+s);n=+m[1];continue}
for(const t of s.split(/\s+/)){if(!/^-?\d+$/.test(t))throw Error('Not a literal: '+t);const l=+t;if(l)c.push(l);else{all.push(c);c=[]}}}
if(c.length)all.push(c);for(const cl of all)for(const l of cl)n=Math.max(n??0,Math.abs(l));if(n===null)throw Error('Empty input');if(n>5000)throw Error('Limit: 5000 variables');return{n,clauses:all}},
verify({n,clauses},model){return Array.isArray(model)&&model.length===n&&clauses.every(c=>c.some(l=>model[Math.abs(l)-1]===(l>0)))},
solve(f,heur='occur',ms=10000){const stats={nodes:0,propagations:0,pure:0},start=performance.now();
const assign=(cs,l)=>{const out=[];for(const c of cs){if(c.includes(l))continue;const d=c.filter(x=>x!==-l);if(!d.length)return null;out.push(d)}return out};
function dpll(cs,lits){stats.nodes++;if(performance.now()-start>ms)throw 'timeout';
for(;;){if(cs.some(c=>!c.length))return null;const u=cs.find(c=>c.length===1);let l=u&&u[0];
if(l)stats.propagations++;else{const s=new Set(cs.flat());l=[...s].find(x=>!s.has(-x));if(l)stats.pure++}
if(!l)break;lits=[...lits,l];cs=assign(cs,l);if(!cs)return null}
if(!cs.length)return lits;
let v=Math.abs(cs[0][0]);if(heur!=='first'){const score={};for(const c of cs)for(const x of c){const k=Math.abs(x);score[k]=(score[k]||0)+(heur==='jw'?2**-c.length:1)}v=+Object.keys(score).reduce((a,b)=>score[b]>score[a]?b:a)}
else v=Math.min(...cs.flat().map(Math.abs));
for(const l of[v,-v]){const next=assign(cs,l);if(next){const r=dpll(next,[...lits,l]);if(r)return r}}return null}
let status,model=null;try{const r=dpll(f.clauses,[]);if(r){model=Array(f.n).fill(false);for(const l of r)model[Math.abs(l)-1]=l>0;if(!this.verify(f,model))throw Error('Witness failed verification');status='SAT'}else status='UNSAT'}
catch(e){if(e!=='timeout')throw e;status='UNKNOWN (time limit)'}
return{status,model,stats,ms:performance.now()-start}}};
