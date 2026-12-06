const {chromium}=require('playwright');
const {cities}=require('./tmr/package/lib/data/index.js');
(async()=>{const b=await chromium.launch(),p=await b.newPage();
await p.setContent('<svg id=s xmlns="http://www.w3.org/2000/svg"></svg>');
const out=await p.evaluate(cs=>{const s=document.getElementById('s');return cs.map(c=>{const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',c.path);s.appendChild(e);
 // alt yolları ayır: her M yeni halka
 const subs=c.path.split(/(?=M)/i).filter(x=>x.trim());const rings=[];
 for(const sp of subs){const q=document.createElementNS('http://www.w3.org/2000/svg','path');q.setAttribute('d',sp.trim().replace(/^m/,'M'));s.appendChild(q);const L=q.getTotalLength();if(L<3)continue;const n=Math.max(8,Math.round(L/1.6));const pts=[];for(let i=0;i<n;i++){const pt=q.getPointAtLength(L*i/n);pts.push([pt.x,pt.y])}rings.push(pts)}
 const bb=e.getBBox();let A=0,cx=0,cy=0;for(const r of rings)for(let i=0;i<r.length;i++){const [x0,y0]=r[i],[x1,y1]=r[(i+1)%r.length],f=x0*y1-x1*y0;A+=f;cx+=(x0+x1)*f;cy+=(y0+y1)*f}
 return{name:c.name,rings,c:[cx/(3*A),cy/(3*A)]}})},cities);
require('fs').writeFileSync('iller-raw.json',JSON.stringify(out));console.log(out.length,out.reduce((a,c)=>a+c.rings.length,0),out[0].c);await b.close()})();
