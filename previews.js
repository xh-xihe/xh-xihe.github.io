// Paper figures remain the default when motion is off. Synthetic diagrams are
// explanatory only, with no samples taken from a paper's experimental results.
(() => {
  'use strict';
  const toggle = document.getElementById('motion');
  if (!toggle || !window.IntersectionObserver || !window.CanvasRenderingContext2D) return;
  const {sin, cos, PI} = Math, tau = 2 * PI;
  const mint = '#60f2d3', gold = '#ffce75', blue = '#75baff', red = '#ff897e',
    lilac = '#bc9cff', white = '#eff9ff', ink = '#101930', thin = '#b8daff42';
  const mix = (a,b,p) => a + (b-a)*p;
  const steps = (n, fn) => Array.from({length:n+1}, (_,i) => fn(i/n,i));
  const polar = (x,y,a,r) => [x+r*cos(a),y+r*sin(a)];
  let ctx;
  function path(points, color, width=2, fill) {
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    if (fill) {ctx.fillStyle=fill; ctx.fill();}
    ctx.lineWidth=width; ctx.strokeStyle=color; ctx.stroke();
  }
  function oval(x,y,rx,ry,angle,color,fill) {
    ctx.beginPath(); ctx.ellipse(x,y,rx,ry,angle,0,tau);
    if (fill) {ctx.fillStyle=fill; ctx.fill();}
    if (color) {ctx.lineWidth=1.6; ctx.strokeStyle=color; ctx.stroke();}
  }
  function dot(x,y,color,r=3,glow=false) {
    if (glow) oval(x,y,r*2.1,r*2.1,0,null,color+'39');
    oval(x,y,r,r,0,null,color);
  }
  function rect(x,y,w,h,color) {
    ctx.fillStyle=color; ctx.fillRect(x,y,w,h);
  }
  function label(x,y,str,color=white,size=14) {
    ctx.fillStyle=color; ctx.font='600 '+size+'px system-ui';
    ctx.textAlign='center'; ctx.fillText(str,x,y);
  }
  function background(color) {
    const gradient=ctx.createRadialGradient(135,58,6,120,75,135);
    gradient.addColorStop(0,color); gradient.addColorStop(1,'#0e182e');
    rect(0,0,240,150,gradient);
    for(let x=8;x<240;x+=16) for(let y=8;y<150;y+=16) rect(x,y,1.4,1.4,'#d6f1ff29');
  }
  function conversation(t,pov) {
    const turn=Math.floor(t/2.2), f=t/2.2%1;
    const faces=pov ? [[78,54],[175,54],[120,109]] : [[52,85],[120,34],[188,85]];
    const speaker=pov?0:turn%3, listener=pov?1+turn%2:(speaker+1)%3;
    if(pov) {
      for(const x of [18,222]) for(const y of [12,118])
        path([[x,y+(y<60?12:-12)],[x,y],[x+(x<100?12:-12),y]],blue);
    }
    const [sx,sy]=faces[speaker], [dx,dy]=faces[listener];
    const arc=u=>[mix(sx,dx,u),mix(sy,dy,u)-18*sin(PI*u)];
    path(steps(40,arc),thin,3);
    for(let j=0;j<5;j++) dot(...arc((f*2+j*.06)%1),gold,1.2+j*.65,j===4);
    faces.forEach(([x,y],i)=>{
      const talking=i===speaker, color=talking?gold:i===listener?mint:blue;
      if(pov && i===2) {
        oval(x,y,15,15,0,color,ink); dot(x,y,color,7,true); return;
      }
      if(talking) for(let j=0;j<3;j++) {
        const r=23+j*5+sin(17*t)*2;
        path(steps(12,u=>polar(x,y,-1.05+u*.64,r)),gold,2);
      }
      oval(x,y,21,21,0,color,ink);
      const offset=talking?(dx-x)*.047:0;
      for (const a of [-7,7]) dot(x+a+offset,y-4,color,2.6);
      if(talking) oval(x+offset,y+7,5,3+2*sin(17*t),0,null,color);
      else path(steps(12,u=>[x-6+u*12,y+5+3*sin(u*PI)]),color);
    });
  }
  function quantum(key,t,p) {
    if(key==='qcode-agents') {
      const vertices=steps(5,(_,i)=>polar(78,66,i*PI/3+t*.21,44));
      vertices.forEach((v,i)=>{
        path([v,vertices[(i+1)%6],vertices[(i+3)%6]],thin);
        dot(...v,i<(t*3)%7?mint:blue,5,true);
      });
      path([[129,66],[150,66]],blue);
      dot(129+21*(t%1),66,white,3);
      path([[184,29],[214,40],[210,80],[184,100],[158,80],[154,40],[184,29]],mint,2,mint+'21');
      path([[169,63],[180,74],[200,51]],mint,5);
      label(183,118,'Lean');
    } else if(key==='variance') {
      const torus=(a,b)=>{
        const r=60+29*cos(b);
        return [120+r*cos(a),65+.4*r*sin(a)+19*sin(b)+.17*r*cos(a)];
      };
      for(let i=0;i<26;i++) path(steps(32,u=>torus(i*tau/26+t*.18,u*tau)),thin,1);
      for(let j=0;j<10;j++) path(steps(64,u=>torus(u*tau,j*tau/10)),blue+'86',1);
      path(steps(100,u=>torus(u*tau,3*u*tau)),mint,2.5);
      dot(...torus(t,3*t),gold,5,true);
    } else if(key==='gates') {
      for(let j=0;j<4;j++) {
        const y=24+j*28;
        path([[22,y],[220,y]],thin,2);
        dot(24,y,blue,4); dot(216,y,mint,4);
        for(const x of [78,154]) {
          oval(x,y,11,11,0,x===78?blue:mint,ink);
          path([[x,y],polar(x,y,(x===78?1:-1)*t+j*PI/2,8)],white);
        }
        dot(25+189*((t*.32)%1),y,gold,3,true);
      }
    } else if(key==='metrology') {
      path([[20,65],[220,65]],thin); path([[120,9],[120,122]],thin);
      oval(120,65,31,31,0,thin);
      const a=t*.7, r=1+.63*p;
      for(let i=5;i>0;i--) oval(120,65,8*i*r,8*i/r,a,i===4?mint:null,mint+'24');
      path([polar(120,65,a+PI,45*r),polar(120,65,a,45*r)],mint);
      dot(...polar(120,65,a,45*r),gold,4,true);
      label(216,58,'x'); label(134,18,'p');
    } else if(key==='fusion') {
      for(const sign of [-1,1]) {
        const route=u=>[24+192*u,65+sign*38*(1-Math.tanh((u-.42)*6))/2+7*sin(u*15-t*2)];
        path(steps(50,route),sign>0?blue:gold);
        for(let j=0;j<8;j++) {
          const f=(j/8+t*.26)%1;
          dot(...route(f),f>.52?mint:sign>0?blue:gold,4);
        }
      }
      oval(120,65,22,44,0,mint,mint+'20');
      dot(120,65,white,4,true);
    }
  }
  // Model clouds have deterministic positions so points can be followed.
  function cloud(x,y,a,w,h,c,n=28) {
    for(let i=1;i<=n;i++) {
      const r=Math.sqrt(i/n), u=w*r*cos(i*2.4), v=h*r*sin(i*2.4);
      dot(x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),c,2.6);
    }
  }
  function domains(key,p) {
    if(key==='qca') {
      const a=mix(-.7,.7,p), w=32+23*Math.abs(1-2*p), h=32-12*Math.abs(1-2*p);
      oval(154,64,55,20,.7,gold,gold+'1a');
      const x=86+68*p;
      oval(x,64,w,h,a,mint,mint+'1a'); cloud(x,64,a,w-5,h-4,mint);
    } else if(key==='qsa') {
      for(const [a,c] of [[-.65,gold],[.68-p*1.33,mint]]) {
        const plane=(u,v)=>[120+u*76+v*17,64+u*50*a+v*22];
        for(let j=-4;j<=4;j++) {
          path([plane(j/4,-1),plane(j/4,1)],c+'94',1);
          path([plane(-1,j/4),plane(1,j/4)],c+'94',1);
        }
        for(let j=0;j<14;j++) dot(...plane(sin(j*7)*.86,cos(j*3)*.8),c,3.3);
      }
    } else if(key==='qksa') {
      for(let j=-6;j<=6;j++) {
        const surface=(x,y)=>[120+x*72+16*y,72+y*28+p*(20-33*(x*x+y*y))];
        path(steps(24,u=>surface(j/6,2*u-1)),thin,1);
        path(steps(24,u=>surface(2*u-1,j/6)),thin,1);
      }
      for(let i=0;i<30;i++) {
        const a=i*tau/30;
        dot(120+85*cos(a),74+35*sin(a)-p*24,blue,3.4);
        if(i%2) dot(120+34*cos(a),74+14*sin(a)+p*23,gold,3.4);
      }
    } else if(key==='qlr') {
      path([[26,13],[26,115],[220,115]],thin);
      const data=u=>[37+174*u,91-57*u+sin(31*u)*12+8*cos(17*u)];
      steps(12,u=>dot(...data(u),gold,4));
      path(steps(120,u=>[data(u)[0],mix(data(u)[1],91-57*u,p)]),mint,3);
    } else if(key==='qcda') {
      for(const j of [-1,1]) {
        const c=j===1?gold:mint;
        cloud(63+j*19,63+j*22,-.4,27,15,c,16);
        cloud(177-j*14,63+j*22,.4,27,15,p>.45?c:'#a3b4d0',16);
      }
      path([[19,83],[106,43]],white);
      path([[137,83-40*p],[220,43+40*p]],white);
    } else if(key==='qjda') {
      for(const sign of [-1,1]) {
        const x=120+sign*46;
        cloud(x,48,.1,31,18,sign===1?gold:mint);
        cloud(x+sign*22*(1-p),96-p*48,.1,30,18,sign===1?red:blue);
      }
    } else {
      for(const j of [-1,1]) {
        const c=j===1?gold:mint;
        path([[120+j*88,22],[120,65],[120+j*88,108]],c+'60');
        cloud(120+j*66*(1-p),65,j*(1-p),39,23,c,34);
      }
      oval(120,65,48,31,0,thin);
    }
  }
  function manifold(key,t,p) {
    const project=(u,v)=>{
      const a=1+u*10, r=12+37*u;
      const x=key==='qlle'?r*cos(a):u*149-75;
      const y=key==='qlle'?r*sin(a):28*sin(7*u+v);
      return [120+mix(x,u*154-77,p)+21*v,65+mix(y+v*15,v*38,p)];
    };
    for(let i=-4;i<=4;i++) path(steps(72,u=>project(u,i/4)),thin,1.2);
    for(let i=0;i<=24;i++) {
      const c='hsl('+(172+95*i/24)+',88%,68%)';
      path([project(i/24,-1),project(i/24,1)],c,1.3);
      for(const v of [-1,0,1]) dot(...project(i/24,v),c,2.4);
    }
    dot(...project((t*.2)%1,0),gold,5,true);
  }
  function segmentation(key,p) {
    const x=16+208*p;
    if(key==='genn') {
      for(let i=0;i<30;i++) for(let j=0;j<15;j++) {
        const river= Math.abs(i-15-4*sin(j*.44))<2;
        const road= Math.abs(i*.33+3-j)<1;
        const block= (i>>2)+(j>>2)*3;
        const base=river?'#376790':road?'#c1b8ac':['#44716a','#6e9067','#a0a569','#596473'][block%4];
        const mask=river?blue:road?gold:block%4===3?red:mint;
        rect(i*8,6+j*8,8,8,i*8<x?mask:base);
        rect(i*8,6+j*8,8,8,i*8<x?'#09264326':'rgba(10,20,30,'+(.17+.15*cos(i*j*8))+')');
      }
    } else {
      for(const [cx,c] of [[63,blue],[177,mint]]) {
        oval(cx,64,47,50,0,thin,'#cbdeec35');
        for (const j of [-1,1]) {
          oval(cx+j*19,62,17,34,j*.17,thin,ink);
          const shape=steps(40,u=>[cx+j*(19+14*cos(u*tau)+4*sin(u*2*tau)),62+30*sin(u*tau)]);
          path(shape,c,1.7,c+(cx<x?'99':'22'));
        }
        label(cx,112,cx===63?'CNN':'ViT',white,13);
      }
      path([[104,52],[134,52],[129,47]],gold);
      path([[136,77],[106,77],[111,82]],gold);
    }
    rect(x-4,10,8,110,'#ffffff36'); rect(x-1,10,2,110,white);
  }
  function capacitor(t,p) {
    for(const j of [-1,1]) {
      const x=120+j*86, c=j===1?gold:mint;
      rect(x-5,14,10,104,c);
      for(let k=0;k<6;k++) {
        rect(x-(j>0?37:0),18+17*k,37,9,c+'66');
        for(let i=0;i<4;i++) dot(x-j*(9+8*i),22+17*k,ink,2);
      }
      for(let i=0;i<8;i++) {
        const a=mix(120+27*cos(i*3.7+j+t),120+j*(36+16*(i%2)),p);
        const b=21+i*12+4*sin(i+t*2);
        dot(a,b,c,6); rect(a-3,b-1,6,2,ink);
        if(j===1) rect(a-1,b-3,2,6,ink);
      }
    }
  }
  function waves(key,t) {
    function guide(points) {path(points,blue+'77',36);path(points,ink,32);}
    const wave=(x,y,w,h,a,c,phase=0)=>path(steps(100,u=>
      [x+w*u,y+h*u].map((n,i)=>n+(i?(w?1:0):(w?0:1))*a*sin(4*PI*u-5*t+phase))),c,2.6);
    if(key==='tjunction'||key==='pat-omt') {
      guide([[26,39],[120,39],[214,39]]); guide([[120,39],[120,113]]);
      wave(120,114,0,-75,9,mint);
      wave(120,39,-91,0,10,mint);
      if(key==='tjunction') {
        wave(120,39,91,0,10,mint,PI);
        label(58,90,'0°'); label(181,90,'180°');
      } else {
        wave(120,39,91,0,10,gold);
        for(let j=0;j<7;j++) dot(120,114-((j*11+t*24)%75),gold,3);
        label(58,90,'H',mint); label(181,90,'V',gold);
      }
    } else {
      guide([[20,66],[220,66]]);
      if(key==='pat-filter') {
        for(let i=0;i<3;i++) {
          const x=74+46*i;
          rect(x-19,25,38,82,'#365377');
          rect(x-16,29,32,74,ink);
          oval(x,66,12,19+13*cos(t*5-i),0,blue,blue+'55');
        }
        wave(8,66,46,0,13,red);
        wave(8,66,224,0,6,mint);
      } else {
        for(const j of [-1,1]) {
          const edge=u=>[18+204*u,66+j*(13+24*Math.abs(cos(u*PI)))];
          path(steps(50,edge),blue,6);
          path(steps(50,u=>[18+204*u,66+j*(10+23*Math.abs(cos(u*PI)))*sin(9*u-t*4)]),j<0?mint:gold);
        }
        dot(18+204*(t*.32%1),66,white,4,true);
      }
    }
  }
  function illustrate(key,t) {
    const p=(1-cos(t*1.3))/2;
    background(['variance','gates','qsa','manifold','qksa'].includes(key)?'#392e61':'#164256');
    switch(key) {
      case 'msiu': case 'speech': conversation(t,key==='speech'); break;
      case 'qcode-agents': case 'variance': case 'gates': case 'metrology': case 'fusion':
        quantum(key,t,p); break;
      case 'citnet': case 'genn': segmentation(key,p); break;
      case 'manifold': case 'qlle': manifold(key,t,p); break;
      case 'carbon': capacitor(t,p); break;
      case 'tjunction': case 'pat-omt': case 'pat-filter': case 'pat-ridge': waves(key,t); break;
      default: domains(key,p);
    }
  }

  // Preserve the original project pixels, cropping the two detail panels
  // from the five-column comparison so the trajectory is visible at 180px.
  function demo(video) {
    rect(0,0,240,150,'#131b2b');
    for(const [x,sx,name] of [[5,125,'Game'],[122,1573,'Upshot']]) {
      label(x+56,16,name,white,14);
      ctx.drawImage(video,sx,391,222,222,x,20,112,112);
    }
  }

  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const visible=new Set(), active=new Map();
  let enabled, frame=0, last=0, choice;
  try { choice=localStorage.getItem('xihe-previews'); } catch (_) {}
  function stop(fig) {
    const item=active.get(fig);
    if(!item) return;
    active.delete(fig);
    fig.classList.remove('live');
    item.layer.remove();
    if(item.media) {
      item.media.onerror=item.media.onload=null;
      if(item.media.pause) item.media.pause();
      item.media.removeAttribute('src');
    }
    if(!active.size) {cancelAnimationFrame(frame);frame=0;}
  }
  function tick(now) {
    frame=0;
    let running=false;
    for (const [fig,item] of active) {
      if(!item.ctx || (item.media && !item.ready)) continue;
      running=true;
      if(now-last<48) continue;
      ctx=item.ctx;
      try {
        if(item.media) {
          if(item.media.readyState<2 || item.media.paused) continue;
          demo(item.media);
        } else illustrate(fig.dataset.preview,now*.001);
        fig.classList.add('live');
      } catch (_) {stop(fig);}
    }
    if(now-last>=48) last=now;
    if(running && active.size) frame=requestAnimationFrame(tick);
  }
  function start(fig) {
    if(!enabled || document.hidden || active.has(fig)) return;
    const key=fig.dataset.preview;
    const gif=key==='finite', video=key==='upshot';
    fig.dataset.en=gif?'Project GIF':video?'Project video':'Illustration';
    fig.dataset.zh=gif?'项目动图':video?'项目视频':'概念示意';
    const layer=gif?new Image():document.createElement('canvas');
    const item={layer};
    active.set(fig,item);
    const fail=()=>{if(active.get(fig)===item) stop(fig);};
    layer.className='motion-layer';
    layer.setAttribute('aria-hidden','true');
    fig.append(layer);
    if(gif) {
      item.media=layer;
      layer.onload=()=>fig.classList.add('live');
      layer.onerror=fail;
      layer.alt=''; layer.src='gates.gif';
      return;
    }
    layer.width=720; layer.height=450;
    item.ctx=layer.getContext('2d');
    if(!item.ctx) return fail();
    item.ctx.scale(3,3);
    item.ctx.lineCap=item.ctx.lineJoin='round';
    if(video) {
      const clip=item.media=document.createElement('video');
      clip.muted=true; clip.loop=true; clip.playsInline=true;
      clip.onerror=fail; clip.src='upshot-demo.mp4'; clip.playbackRate=.75;
      // Keep the figure visible until playback really begins. Blocked
      // autoplay should never display a blank frame or spin a render loop.
      clip.play().then(()=>{
        if(active.get(fig)===item) {
          item.ready=true;
          if(!frame) frame=requestAnimationFrame(tick);
        }
      }).catch(fail);
      return;
    }
    if(!frame) frame=requestAnimationFrame(tick);
  }
  function refresh() {
    enabled=choice?choice==='on':!reduced.matches;
    document.documentElement.classList.toggle('previews-on',enabled);
    toggle.setAttribute('aria-pressed',String(enabled));
    document.getElementById('preview-note').hidden=!enabled;
    visible.forEach(enabled && !document.hidden?start:stop);
  }
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries) {
      if(isIntersecting) {visible.add(target); start(target);}
      else {visible.delete(target); stop(target);}
    }
  });
  toggle.addEventListener('click',()=>{
    choice=enabled?'off':'on';
    try {localStorage.setItem('xihe-previews',choice);} catch (_) {}
    refresh();
  });
  document.addEventListener('visibilitychange',refresh);
  if(reduced.addEventListener) reduced.addEventListener('change',refresh);
  toggle.hidden=false;
  refresh();
  document.querySelectorAll('.pub-fig[data-preview]').forEach(fig=>observer.observe(fig));
})();
