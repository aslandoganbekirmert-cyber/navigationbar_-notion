import fs from 'fs';import {feature} from 'topojson-client';import {geoMercator,geoPath} from 'd3-geo';
const t=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));const tr=feature(t,t.objects.countries).features.find(f=>f.properties.name==='Turkey');
const s=2000/(2*Math.PI),proj=geoMercator().scale(s).translate([1000,645.5]);const [[X0,Y0],[X1,Y1]]=geoPath(proj).bounds(tr);
const raw=JSON.parse(fs.readFileSync('iller-raw.json'));let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const r of raw)for(const g of r.rings)for(const [x,y] of g){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
const T=([x,y])=>[X0+(x-x0)/(x1-x0)*(X1-X0),Y0+(y-y0)/(y1-y0)*(Y1-Y0)];
const src=fs.readFileSync('oyun.src.html','utf8');const ILC=eval('('+src.match(/const ILC=(\{[^;]+\});/)[1]+')');
const norm=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ı/g,'i').replace(/[^a-z]/g,'');const key={};for(const k in ILC)key[norm(k)]=k;
let e=0;const il={};for(const r of raw){const k=key[norm(r.name)];const c=T(r.c),p=proj(ILC[k]);e+=Math.hypot(c[0]-p[0],c[1]-p[1]);il[k]=r.rings.map(g=>'M'+g.map(p=>T(p).map(v=>v.toFixed(1)).join(' ')).join('L')+'Z').join('')}
console.log('ort sapma birim',(e/81).toFixed(2),'(1 birim≈',(40075/2000*Math.cos(39*Math.PI/180)).toFixed(1),'km)');fs.writeFileSync('il.json',JSON.stringify(il));
