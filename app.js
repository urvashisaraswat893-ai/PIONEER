const $=id=>document.getElementById(id);
function show(id){document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id===id));[...$('nav').children].forEach(b=>b.classList.toggle('on',b.dataset.id===id));if(id==='dashboard')dash();if(id==='complexity'){Chart.theory($('theory'),+$('nMax').value)}}
document.querySelectorAll('section').forEach(s=>{const b=document.createElement('button');b.textContent=s.dataset.t;b.dataset.id=s.id;b.onclick=()=>show(s.id);$('nav').append(b)});
function log(algo,result,ms){Store.set('history',[{when:new Date().toLocaleString(),algo,result,ms:+ms.toFixed(2)},...Store.get('history',[])].slice(0,200))}
function table(el,head,rows){el.replaceChildren();if(!rows.length){el.textContent='Nothing yet. Run an experiment.';return}const t=document.createElement('table');for(const[i,r]of[head,...rows].entries()){const tr=t.insertRow();for(const v of r){const c=document.createElement(i?'td':'th');c.textContent=v;tr.append(c)}}el.append(t)}
function dash(){const h=Store.get('history',[]),by={};for(const e of h)(by[e.algo]??=[]).push(e.ms);table($('stats'),['Algorithm','Runs','Mean ms','Max ms'],Object.entries(by).map(([k,v])=>[k,v.length,(v.reduce((a,b)=>a+b)/v.length).toFixed(2),Math.max(...v)]));table($('history'),['When','Algorithm','Result','ms'],h.map(e=>[e.when,e.algo,e.result,e.ms]))}
$('notes').value=Store.get('notes','');$('notes').oninput=e=>Store.set('notes',e.target.value);
$('clearH').onclick=()=>{if(confirm('Clear all history?')){Store.set('history',[]);dash()}};

$('solveSat').onclick=()=>{try{const f=SAT.parse($('cnf').value),r=SAT.solve(f,$('heur').value);
$('satOut').textContent=`${r.status}\n${f.n} variables, ${f.clauses.length} clauses\n${r.ms.toFixed(2)} ms; ${JSON.stringify(r.stats)}`+(r.model?'\nVerified witness: '+r.model.map((v,i)=>v?i+1:-(i+1)).join(' '):r.status==='UNSAT'?'\nExhaustive search finished. No independent UNSAT proof certificate is produced.':'');log('DPLL '+$('heur').value,r.status,r.ms)}catch(e){$('satOut').textContent=e.message}};
$('cnfFile').onchange=async e=>{if(e.target.files[0])$('cnf').value=await e.target.files[0].text()};
$('unsat').onclick=()=>$('cnf').value='p cnf 2 4\n1 2 0\n1 -2 0\n-1 2 0\n-1 -2 0';
let randSeed=1;$('rand').onclick=()=>$('cnf').value=`c seed ${randSeed}\n`+toDimacs(random3SAT(20,85,rng(randSeed++)));
$('solveZ').onclick=()=>{try{const a=ZeroSum.parse($('ints').value),r=ZeroSum.solve(a);$('zOut').textContent=`${r.status}\n${r.states} reachable sums, ${r.ms.toFixed(2)} ms`+(r.indices?`\nIndices (from 0): ${r.indices.join(', ')}\nValues: ${r.indices.map(i=>a[i]).join(' + ')} = 0\nVerified: ${ZeroSum.verify(a,r.indices)}`:'');log('Zero-sum DP',r.status,r.ms)}catch(e){$('zOut').textContent=e.message}};

const samples={zero:['for(let i=0;i<input.length;i++){\n if(input[i]===0) return [i];\n for(let j=i+1;j<input.length;j++)\n  if(input[i]+input[j]===0) return [i,j];\n}\nreturn null;',''],sat:['const all = Array(input.n).fill(true);\nreturn input.clauses.every(c => c.some(l => l > 0)) ? all : null;','']};
const loadSample=()=>{[$('codeA').value,$('codeB').value]=samples[$('prob').value]};$('prob').onchange=loadSample;loadSample();
// Candidates run in a worker so that a runaway loop can be terminated.
const workerSrc=`onmessage=e=>{const{code,input}=e.data;try{const f=new Function('input',code),m=performance.memory?.usedJSHeapSize,t=performance.now();const out=f(input);const ms=performance.now()-t;postMessage({out,ms,mem:m==null?null:performance.memory.usedJSHeapSize-m})}catch(x){postMessage({error:String(x)})}}`;
let worker=null,cancel=null,stopped=false,running=false;
const kill=()=>{worker?.terminate();worker=null};
function exec(code,input){return new Promise(res=>{worker??=new Worker(URL.createObjectURL(new Blob([workerSrc])));
const done=v=>{clearTimeout(t);cancel=null;res(v)},t=setTimeout(()=>{kill();done({error:'timeout (2 s)'})},2000);cancel=()=>done({error:'stopped'});worker.onmessage=e=>done(e.data);worker.postMessage({code,input})})}
$('stop').onclick=()=>{stopped=true;kill();cancel?.()};
function judge(p,input,ref,r){if(r.error)return r.error;if(ref)return(p==='zero'?ZeroSum.verify(input,r.out):SAT.verify(input,r.out))?null:'missing or invalid witness';return r.out===null?null:'claimed a solution where none exists'}
$('run').onclick=async()=>{if(running)return;running=true;stopped=false;
const p=$('prob').value,n=Math.min(18,Math.max(3,+$('size').value|0)),T=Math.min(1000,Math.max(1,+$('trials').value|0)),r=rng(+$('seed').value),codes=[$('codeA').value,$('codeB').value];
const res=codes.map(c=>c.trim()?{pass:0,fail:0,ms:0,mem:null,first:null}:null);let done=0,skipped=0;
for(let k=0;k<T&&!stopped;k++){const input=p==='zero'?randomInts(n,r):random3SAT(n,Math.round(n*4.26),r);
const x=p==='zero'?ZeroSum.solve(input):SAT.solve(input);if(x.status.startsWith('UNKNOWN')){skipped++;continue}
const ref=x.status==='FOUND'||x.status==='SAT';
for(let j=0;j<2;j++){if(!res[j]||stopped)continue;const out=await exec(codes[j],input);if(stopped)break;const why=judge(p,input,ref,out),s=res[j];s.ms+=out.ms||0;if(out.mem!=null)s.mem=Math.max(s.mem??0,out.mem);
if(why){s.fail++;if(!s.first){s.first=why;Store.set('ces',[{name:$('name').value,candidate:'AB'[j],problem:p,why,input,code:codes[j]},...Store.get('ces',[])].slice(0,50))}}else s.pass++}
done++;$('labOut').textContent=`Running ${done}/${T}`}
$('labOut').textContent=`${done} instances${skipped?`, ${skipped} skipped (reference limit)`:''}${stopped?' (stopped)':''}\n`+res.map((s,j)=>{if(!s)return'';const runs=s.pass+s.fail;if(runs)log($('name').value+' '+'AB'[j],`${s.pass}/${runs} passed`,s.ms/runs);return`Candidate ${'AB'[j]}: ${s.pass} passed, ${s.fail} failed, mean ${(s.ms/(runs||1)).toFixed(3)} ms, heap change ${s.mem==null?'not available':s.mem+' bytes (coarse)'}${s.first?'\n  First failure: '+s.first:''}`}).join('\n')+'\nPassing finite tests does not prove correctness.';
running=false;ces()};
function ces(){table($('ces'),['Experiment','Problem','Failure','Input'],Store.get('ces',[]).map(c=>[c.name+' '+c.candidate,c.problem,c.why,JSON.stringify(c.input)]));$('ces').classList.add('scroll')}
$('expC').onclick=()=>download('counterexamples.json',JSON.stringify(Store.get('ces',[]),null,2));

$('nMax').oninput=e=>{$('nOut').textContent=e.target.value;Chart.theory($('theory'),+e.target.value)};
$('bench').onclick=()=>{const xs=[8,10,12,14,16,18],rows=xs.map(n=>ZeroSum.solve(Array.from({length:n},(_,i)=>2**i)));Chart.draw($('emp'),[{name:'ms',color:'#38e1ff',y:rows.map(r=>r.ms)}],xs);$('bOut').textContent=rows.map((r,i)=>`n=${xs[i]}: ${r.states} states, ${r.ms.toFixed(2)} ms`).join('\n')};
Notebook.init();ces();show('dashboard');
