// Non-empty zero-sum subset by DP over reachable sums (exact, BigInt).
const ZeroSum={
parse(t){const p=t.split(/[\s,;\[\]]+/).filter(Boolean);return p.map(x=>{if(!/^[+-]?\d+$/.test(x))throw Error('Not an integer: '+x);return BigInt(x)})},
solve(input,limit=500000){const a=input.map(BigInt),reach=new Map(),start=performance.now();let status='NONE';
for(let i=0;i<a.length&&!reach.has(0n);i++){const old=[...reach.keys()],add=(s,prev)=>{if(!reach.has(s))reach.set(s,{i,prev})};
add(a[i],null);for(const s of old){add(s+a[i],s);if(reach.size>limit)break}
if(reach.size>limit){status='UNKNOWN (state limit)';break}}
let indices=null;if(reach.has(0n)){indices=[];for(let s=0n;s!==null;){const e=reach.get(s);indices.push(e.i);s=e.prev}indices.reverse();status='FOUND'}
return{status,indices,states:reach.size,ms:performance.now()-start}},
verify(a,idx){return Array.isArray(idx)&&idx.length>0&&new Set(idx).size===idx.length&&idx.every(i=>Number.isInteger(i)&&i>=0&&i<a.length)&&idx.reduce((s,i)=>s+BigInt(a[i]),0n)===0n}};
