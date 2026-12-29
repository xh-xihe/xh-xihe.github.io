// Loaded only on first open. The data contains representative points, never individual locations.
export async function init(regions) {
const [landBuffer, centers] = await Promise.all(['earth.bin','centers.json'].map(async file=>{
  const response=await fetch(new URL(file,import.meta.url));
  if(!response.ok) throw Error('Map asset unavailable');
  return file.endsWith('.bin') ? response.arrayBuffer() : response.json();
}));
const $=id=>document.getElementById(id), q=id=>$('va-'+id), dlg=$('va'), canvas=q('sphere'), c=canvas.getContext('2d');
const root=document.documentElement, motion=matchMedia('(prefers-reduced-motion: reduce)');
const t=(zh,en)=>root.lang==='zh'?zh:en;
const icon=id=>'<svg aria-hidden="true" class="ico"><use href="#i-'+id+'"/></svg>';

const places = regions.filter(code=>Object.hasOwn(centers,code)).map(code=>({
  code, coordinates:centers[code],
  flag:String.fromCodePoint(...Array.from(code,ch=>ch.charCodeAt(0)+127397))
}));
const visible=places.map((_,i)=>i);
let names,selected=null,playing=!motion.matches,raf=0,last=0,timer=0;
let lon=-44,lat=27,goal=null,drag=null,hover=null,hit=[],width=1,height=1,scale=1;
const pi=Math.PI,rad=pi/180,sin=Math.sin,cos=Math.cos,min=Math.min,max=Math.max;
const clamp=(v,a,b)=>min(max(v,a),b),wrap=x=>((x+540)%360+360)%360-180;
function xyz(l,b){return [cos(b*rad)*sin(l*rad),sin(b*rad),cos(b*rad)*cos(l*rad)]}
const packed=new DataView(landBuffer),land=[];
for(let i=0;i<packed.byteLength;i+=4)land.push(...xyz(packed.getInt16(i,true)/100,packed.getInt16(i+2,true)/100));
const home=xyz(-96.75,32.99);
const graticules=[];
for(let y=-75;y<=75;y+=15)graticules.push(Array.from({length:181},(_,i)=>xyz(i*2,y)));
for(let x=0;x<360;x+=15)graticules.push(Array.from({length:91},(_,i)=>xyz(x,i*2-90)));
const pins=places.map(v=>xyz(...v.coordinates));
const paths=pins.map(v=>{
 const theta=Math.acos(clamp(v.reduce((s,x,i)=>s+x*home[i],0),-1,1));
 return Array.from({length:91},(_,i)=>{
  const f=i/90,h=1+sin(pi*f)*min(.33,.23*theta);
  return v.map((x,k)=>(home[k]*sin((1-f)*theta)+x*sin(f*theta))*h/sin(theta));
 });
});
let seed=43;
function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const stars=Array.from({length:235},()=>[random(),random(),random()]);
function circle(x,y,r,fill,stroke,lw=1){
 c.beginPath();c.arc(x,y,r,0,pi*2);
 if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
}
function glow(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');circle(x,y,r,g)
}
function resize(){
 width=canvas.clientWidth;height=canvas.clientHeight;scale=min(2,devicePixelRatio||1);
 canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);draw()
}
function draw(){
 const W=width,H=height,small=H<410,x0=W*.5,y0=H*.485,R=min(W*.409,H*(small?.345:.364));
 if(R<1)return;
 c.setTransform(scale,0,0,scale,0,0);
 c.fillStyle='#061326';c.fillRect(0,0,W,H);
 glow(x0*.72,y0*.8,R*1.75,'#164778');glow(W*.88,H*.84,R*1.38,'#0d3350');
 for(const [x,y,s] of stars)circle(x*W,y*H,s*.9+.18,'rgba(200,230,255,'+(.16+.63*s)+')');
 const a=cos(lon*rad),b=sin(lon*rad),d=cos(lat*rad),e=sin(lat*rad);
 function project(v){
  const z=b*v[0]+a*v[2];
  return [x0+R*(a*v[0]-b*v[2]),y0-R*(v[1]*d-z*e),v[1]*e+z*d];
 }
 function shown(p){return p[2]>0||(p[0]-x0)**2+(p[1]-y0)**2>R*R+.2}
 c.save();c.shadowColor='#239aff';c.shadowBlur=R*.16*scale;circle(x0,y0,R,'#103757','#79cfff99',1);c.restore();
 let ocean=c.createRadialGradient(x0-R*.32,y0-R*.4,R*.06,x0,y0,R);
 [[0,'#194b76'],[.48,'#103259'],[.82,'#071c3b'],[.94,'#0b2a4f'],[.988,'#1a5883'],[1,'#489bca']].forEach(([v,col])=>ocean.addColorStop(v,col));
 circle(x0,y0,R,ocean,'#8addff',.8);
 c.save();c.beginPath();c.arc(x0,y0,R,0,2*pi);c.clip();
 c.strokeStyle='#85c9ff2e';c.lineWidth=.64;c.beginPath();
 for(let grid of graticules){
  let on=false;
  for(const v of grid){const [x,y,z]=project(v);if(z>0){if(on)c.lineTo(x,y);else c.moveTo(x,y)}on=z>0}
 }
 c.stroke();
 const bins=[[],[],[],[],[],[]];
 for(let i=0;i<land.length;i+=3){
   const x=land[i],y=land[i+1],z=land[i+2],p=x*b+z*a,depth=y*e+p*d;
   if(depth<0)continue;
   const u=a*x-b*z,v=y*d-p*e;
   bins[clamp(Math.floor(1+depth*3+v*1.6-u*1.25),0,5)].push(x0+R*u,y0-R*v)
 }
 bins.forEach((pts,i)=>{
  c.fillStyle=['#327c9f','#3a8caf','#4ba6bc','#6cbbcf','#8cd6da','#a8e9dd'][i];
  let r=R*.00565;c.beginPath();
  for(let j=0;j<pts.length;j+=2){let x=pts[j],y=pts[j+1];c.moveTo(x+r,y);c.arc(x,y,r,0,2*pi)}
  c.fill()
 });
 c.restore();
 const active=hover??selected;
 const ids=places.map((_,i)=>i).filter(i=>i%Math.ceil(places.length/12)===0);
 if(active!==null&&!ids.includes(active))ids.push(active);
 for(let id of ids){
  let line=paths[id].map(project),isHot=active===id;
  let on=false;c.beginPath();
  for(const p of line){
    if(shown(p)){if(on)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1]);on=true}else on=false;
  }
  c.strokeStyle=isHot?'#ffdc93':active!==null?'#a6dcff4d':'#ffcf8c99';c.lineWidth=isHot?1.8:.92;c.stroke();
  const f=((timer*.21+.173*id)%1)*89;
  let point=line[Math.floor(f)].map((n,k)=>n+(line[Math.floor(f)+1][k]-n)*(f%1));
  if(shown(point)&&(active===null||isHot)){
    glow(point[0],point[1],8,'#ff973a');circle(point[0],point[1],1.75,'#fff6d0')
  }
 }
 hit=[];
 for(const id of visible){
  const [x,y,z]=project(pins[id]);if(z<.02)continue;
  hit.push([id,x,y]);const r=3.1;
  glow(x,y,r*3.7,'#ff8925ea');circle(x,y,r,'#ffad54','#fff4c9',.85);
  if(id===active){circle(x,y,9,null,'#ffcb7a',1.4);circle(x,y,12+4*sin(timer*3),null,'#ffd5849e',.9)}
 }
 const [hx,hy,hz]=project(home);
 if(hz>0){
   glow(hx,hy,21,'#fe671aff');circle(hx,hy,9+sin(timer*3)*3,null,'#ffcd8eb0',1);
   c.save();c.translate(hx,hy);c.beginPath();
   for(let n=0;n<8;n++){let s=n%2?2.6:8;c.lineTo(cos(n*pi/4)*s,sin(n*pi/4)*s)}
   c.closePath();c.fillStyle='#ffedb1';c.fill();c.restore();
 }
 if(active!==null){
  let xy=hit.find(p=>p[0]===active);
  if(xy){
   const label=placeName(active),x=xy[1],y=xy[2];
   c.font='550 12px Inter, system-ui, sans-serif';let w=c.measureText(label).width+22;
   let mx=clamp(x,w*.5+6,W-w*.5-6),my=y<68?y+28:y-28;
   c.fillStyle='#fef8ea';c.beginPath();c.roundRect(mx-w/2,my-13,w,26,8);c.fill();c.textAlign='center';c.textBaseline='middle';c.fillStyle='#172644';c.fillText(label,mx,my+1)
  }
 }
}
const placeName=i=>names?.of(places[i].code) || places[i].code;
function schedule(){if(!raf&&dlg.open&&!document.hidden)raf=requestAnimationFrame(frame)}
function frame(now){
 raf=0;if(!dlg.open||document.hidden)return;
 if(now-last<32){schedule();return}
 const dt=min(.05,(now-last)/1000);last=now;
 if(playing)timer+=dt;
 if(goal){
  let k=1-Math.exp(-6.8*dt),dx=wrap(goal[0]-lon),dy=goal[1]-lat;
  lon+=k*dx;lat+=k*dy;
  if(Math.abs(dx)+Math.abs(dy)<.15){lon=goal[0];lat=goal[1];goal=null}
 }else if(playing&&!drag&&hover===null&&selected===null)lon=wrap(lon+dt*2.1);
 draw();if(playing||goal)schedule()
}
function pointAt(x,y){if(motion.matches){lon=x;lat=y;goal=null}else goal=[x,y];schedule()}
function label(el,str){el.title=str;el.setAttribute('aria-label',str)}
function playback(){
 q('play').innerHTML=icon(playing?'pause':'play');
 label(q('play'),playing?t('暂停动画','Pause motion'):t('播放动画','Play motion'));schedule()
}
function caption(){
 const id=hover??selected;
 q('place').textContent=id===null?t('从达拉斯到世界各地','From Dallas to the world'):placeName(id);
 q('guide').textContent=places.length?t('拖动地球旋转 · 点击光点定位','Drag to rotate · Select a point'):t('拖动地球旋转 · 点击校名定位','Drag to rotate · Select the campus');
}
function focusPlace(i,byKeyboard=false){
 selected=selected===i?null:i;hover=null;
 let a=places[selected];if(a)pointAt(...a.coordinates);else pointAt(-44,27);
 caption();q('list').querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.id===selected)));
 if(byKeyboard&&selected!==null)q('list').querySelector('[data-id="'+selected+'"]')?.scrollIntoView({block:'nearest'})
}

function render(){
 const locale=t('zh-CN','en');
 names=Intl.DisplayNames && new Intl.DisplayNames(locale,{type:'region'});
 visible.sort((a,b)=>placeName(a).localeCompare(placeName(b),locale));
 q('kicker').textContent=t('全球读者','GLOBAL READERS');
 q('title').textContent=t('访客足迹','Reader atlas');
 q('intro').textContent=t('从达拉斯出发，和世界各地好奇的你相遇。','Connecting curious minds across the world.');
 q('lang').textContent=t('EN','中文');
 label(q('lang'),t('切换到英文','Switch to Chinese'));
 label(q('close'),t('收起到页脚','Close to footer'));
 label(q('center'),t('回到初始视角','Reset view'));
 label(canvas,t('访客地球，方向键旋转，按 Home 复位','Reader globe. Arrow keys rotate, Home resets.'));
 const n=visible.length;
 q('summary').textContent=n?t('近 30 天 · '+n+' 个国家和地区','Last 30 days · '+n+(n===1?' country or region':' countries and regions')):t('起点 · 得克萨斯州理查森市','Home base · Richardson, Texas');
 q('note').textContent=n?t('光点代表国家或地区，弧线仅作示意。访问较少的地区已隐藏。','Each dot represents a country or region. Arcs are illustrative. Low-volume regions are omitted.'):t('星标是达拉斯德州大学。积累足够访问后，地图才会点亮相应地区。','The star marks UT Dallas. Regions light up once enough visits have accumulated.');
 const list=q('list');
 list.replaceChildren();list.scrollTop=0;
 if(!n){
  const campus=document.createElement('button');
  campus.className='va-campus';
  campus.innerHTML=q('center').innerHTML+'<span>UT Dallas</span><small>32.99° N &nbsp; 96.75° W</small>';
  campus.onclick=()=>pointAt(-96.75,32.99);
  list.append(campus);
 }
 for(const i of visible){
  const row=document.createElement('button');
  row.className='va-row';
  row.innerHTML='<span aria-hidden="true"></span><span></span>'+q('center').innerHTML;
  row.children[0].textContent=places[i].flag;
  row.children[1].textContent=placeName(i);
  row.dataset.id=i;
  row.setAttribute('aria-pressed',i===selected);
  row.onclick=()=>focusPlace(i);
  row.onpointerenter=ev=>{if(ev.pointerType==='mouse'){hover=i;caption();schedule()}};
  row.onpointerleave=()=>{hover=null;caption();schedule()};
  list.append(row);
 }
 caption();playback()
}
function reset(){selected=hover=null;pointAt(-44,27);render()}
function findPin(ev){
 const b=canvas.getBoundingClientRect();let best=ev.pointerType==='touch'?20:12,id=null;
 for(let [i,x,y] of hit){const dist=Math.hypot(x-ev.clientX+b.left,y-ev.clientY+b.top);if(dist<best){id=i;best=dist}}
 return id
}
canvas.onpointerdown=ev=>{if(!ev.isPrimary)return;canvas.setPointerCapture(ev.pointerId);drag={x:ev.clientX,y:ev.clientY,a:lon,b:lat,moved:false};goal=null};
canvas.onpointermove=ev=>{
 if(!ev.isPrimary)return;
 if(drag){
  let dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;
  if(Math.hypot(dx,dy)>4){drag.moved=true;lon=wrap(drag.a-155*dx/width);lat=clamp(drag.b+155*dy/height,-78,78);hover=null;schedule()}
 }else if(ev.pointerType==='mouse'){
   hover=findPin(ev);canvas.style.cursor=hover!==null?'pointer':'grab';caption();schedule()
 }
};
canvas.onpointerleave=()=>{hover=null;caption();schedule()};
canvas.onpointerup=ev=>{if(!ev.isPrimary)return;let id=findPin(ev);if(drag&&!drag.moved&&id!==null)focusPlace(id,true);drag=null;schedule()};
canvas.onlostpointercapture=()=>{drag=null};
canvas.onkeydown=ev=>{
 if(ev.key==='Home'){ev.preventDefault();reset();return}
 if(!ev.key.startsWith('Arrow'))return;
 ev.preventDefault();goal=null;lon=wrap(lon+({ArrowLeft:-12,ArrowRight:12}[ev.key]||0));lat=clamp(lat+({ArrowUp:9,ArrowDown:-9}[ev.key]||0),-78,78);schedule()
};
q('play').onclick=()=>{playing=!playing;playback()};q('center').onclick=reset;

q('lang').onclick=()=>{$('lang-toggle').click();render()};
const entry=document.querySelector('.va-open');
q('close').onclick=()=>dlg.close();dlg.onclick=ev=>{if(ev.target===dlg)dlg.close()};
dlg.onclose=()=>{q('privacy').open=false;cancelAnimationFrame(raf);raf=0;hover=null;drag=null;entry.focus({preventScroll:true})};
document.addEventListener('visibilitychange',schedule);
new ResizeObserver(()=>{if(dlg.open)resize()}).observe(canvas);
motion.addEventListener('change',()=>{playing=!motion.matches;playback()});
return ()=>{render();if(!dlg.open)dlg.showModal();resize();schedule()};
}
