import fs from 'fs';import {feature} from 'topojson-client';import {geoMercator,geoPath,geoCentroid} from 'd3-geo';
const s=2000/(2*Math.PI),tx=1000,ty=645.5;
const proj=geoMercator().scale(s).translate([tx,ty]).clipExtent([[0,0],[2000,967]]);
const path=geoPath(proj).digits(1);
const load=f=>{const t=JSON.parse(fs.readFileSync('node_modules/world-atlas/'+f));return feature(t,t.objects.countries).features};
const c50=load('countries-50m.json'),c110=load('countries-110m.json');
const inReg=f=>{const [x,y]=geoCentroid(f);return x>-25&&x<75&&y>0&&y<68};
let reg='',far='',tr='';
for(const f of c50){if(f.properties.name==='Turkey'){tr=path(f);continue} if(inReg(f))reg+=path(f)||""}
for(const f of c110){if(f.properties.name==='Turkey'||inReg(f)||f.properties.name==='Antarctica')continue;far+=path(f)||""}
const out={w:2000,h:967,s,tx,ty,reg,far,tr};
fs.writeFileSync('map.json',JSON.stringify(out));
console.log((JSON.stringify(out).length/1024).toFixed(0)+'KB',reg.length,far.length,tr.length);
