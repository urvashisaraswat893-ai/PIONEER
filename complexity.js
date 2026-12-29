// Canvas line charts on a log10 y axis.
const Chart={draw(cv,series,xs){const w=cv.width=cv.clientWidth||600,h=cv.height=260,g=cv.getContext('2d');
const all=series.flatMap(s=>s.y).map(v=>Math.log10(Math.max(v,1e-3))),lo=Math.min(...all),hi=Math.max(...all,lo+1);
g.font='12px system-ui';g.strokeStyle='#1d3358';g.strokeRect(40,10,w-50,h-40);g.fillStyle='#8da4c7';g.fillText('10^'+hi.toFixed(1),2,18);g.fillText('10^'+lo.toFixed(1),2,h-30);g.fillText('n='+xs[0],40,h-12);g.fillText('n='+xs.at(-1),w-50,h-12);
series.forEach((s,k)=>{g.strokeStyle=g.fillStyle=s.color;g.beginPath();s.y.forEach((v,i)=>{const x=40+(w-50)*i/(xs.length-1),y=h-30-(h-40)*(Math.log10(Math.max(v,1e-3))-lo)/(hi-lo);i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke();g.fillText(s.name,50,26+k*15)})},
theory(cv,max){const xs=Array.from({length:max},(_,i)=>i+1);this.draw(cv,[['O(n)','#38e1ff',n=>n],['O(n²)','#2f7bff',n=>n*n],['O(n³)','#a78bfa',n=>n**3],['O(2ⁿ)','#ff7a90',n=>2**n]].map(([name,color,f])=>({name,color,y:xs.map(f)})),xs)}};
