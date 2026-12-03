// Animated underground scenery and articulated explorer.
function dungeon(g,t,n,platforms){
g.fillStyle='#201a19';g.fillRect(0,0,1000,450);
for(let y=0;y<450;y+=32)for(let x=-48+(y/32%2)*48;x<1000;x+=96){g.fillStyle=['#493b35','#53423a','#40352f'][Math.abs(Math.floor(x/96)+Math.floor(y/32)*7)%3];g.fillRect(x+2,y+2,92,28)}
for(let i=0;i<12;i++){let x=(i*173+37)%970,y=30+(i*71)%280;g.fillStyle='#796553';g.beginPath();g.moveTo(x,y);g.lineTo(x+45,y-8);g.lineTo(x+68,y+18);g.lineTo(x+20,y+34);g.fill()}
for(const x of [100,330,580,850]){const glow=g.createRadialGradient(x,110,4,x,110,120);glow.addColorStop(0,'#ffb34b88');glow.addColorStop(1,'#ff922000');g.fillStyle=glow;g.fillRect(x-120,0,240,240);g.fillStyle='#694329';g.fillRect(x-5,115,10,42);g.fillStyle='#ff8b24';g.beginPath();g.moveTo(x-12,118);g.quadraticCurveTo(x-19,100,x+Math.sin(t*13+x)*9,78);g.quadraticCurveTo(x+20,105,x+12,118);g.fill();g.fillStyle='#ffe49b';g.beginPath();g.ellipse(x,108,5,12,0,0,7);g.fill()}
for(let i=0;i<3;i++){let x=(t*35+i*320)%1060-30,y=55+i*24+Math.sin(t*2+i)*12,w=10*Math.sin(t*12+i);g.fillStyle='#171315';g.beginPath();g.moveTo(x,y);g.lineTo(x-19,y-w);g.lineTo(x-12,y+9);g.lineTo(x,y+4);g.lineTo(x+12,y+9);g.lineTo(x+19,y-w);g.fill()}
for(const s of platforms){g.fillStyle='#322b26';g.fillRect(s.x,s.y,s.w,s.h);for(let y=s.y;y<450;y+=20)for(let x=s.x;x<s.x+s.w;x+=42){g.fillStyle='#716050';g.fillRect(x+1,y+1,Math.min(40,s.x+s.w-x-1),17)}g.fillStyle='#a18a68';g.fillRect(s.x,s.y,s.w,5)}
const rx=20+(Math.sin(t*1.5)+1)*65;g.fillStyle='#292321';g.beginPath();g.ellipse(rx,393,12,6,0,0,7);g.fill();g.beginPath();g.ellipse(rx+10,390,5,5,0,0,7);g.fill();g.strokeStyle='#292321';g.beginPath();g.moveTo(rx-10,393);g.quadraticCurveTo(rx-23,385,rx-27,396);g.stroke();
}
function explorer(g,p,t,pose,face,death=0){
g.save();g.translate(p.x+p.w/2,p.y+22);g.scale(face,1);if(pose==='dead'){g.rotate(death*2.8);g.globalAlpha=Math.max(.15,1-death*.65)}
const swing=pose==='walk'?Math.sin(t*13)*.8:pose==='jump'?.65:pose==='fall'?Math.sin(t*17)*.65:0;
function limb(x,y,a,len,color){g.save();g.translate(x,y);g.rotate(a);g.strokeStyle=color;g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.lineTo(0,len);g.stroke();g.restore()}
limb(-5,8,swing,14,'#735333');limb(5,8,-swing,14,'#523c28');limb(-9,-7,-swing+(pose==='fall'?2.3:0),15,'#a67a49');limb(9,-7,swing-(pose==='fall'?2.3:0),15,'#a67a49');
g.fillStyle='#a77b4a';g.fillRect(-10,-10,20,22);g.fillStyle='#dca976';g.beginPath();g.ellipse(2,-17,9,11,0,0,7);g.fill();g.fillStyle='#65452b';g.fillRect(-8,-32,17,10);g.fillRect(-15,-23,31,5);g.fillStyle='#34251b';g.fillRect(6,-18,2,2);g.strokeStyle='#a92720';g.lineWidth=5;g.beginPath();g.moveTo(8,-8);g.lineTo(-9,-8);g.quadraticCurveTo(-20,-9+Math.sin(t*9)*5,-28,-4+Math.sin(t*9)*7);g.stroke();g.restore()
}
function celebrate(root){const layer=document.createElement('div');layer.className='celebration';layer.setAttribute('aria-hidden','true');for(let i=0;i<65;i++){const e=document.createElement('i');e.style.cssText='--x:'+((i*37)%100)+'%;--delay:'+((i%13)*.13)+'s;--h:'+((i*53)%360)+';--dx:'+((i%9-4)*20)+'px';layer.append(e)}for(let i=0;i<3;i++){const e=document.createElement('b');e.className='firework';e.style.cssText='left:'+(20+i*30)+'%;top:'+(15+i%2*20)+'%;animation-delay:'+i*.5+'s';layer.append(e)}root.append(layer)}
