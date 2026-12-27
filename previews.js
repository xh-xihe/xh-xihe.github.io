// Paper figures remain the default when motion is off. Synthetic diagrams are
// explanatory only, with no samples taken from a paper's experimental results.
(() => {
  'use strict';
  const toggle = document.getElementById('motion');
  if (!toggle || !window.IntersectionObserver || !window.CanvasRenderingContext2D) return;
  const {sin, cos, PI} = Math, tau = 2 * PI;
  const mint = '#60f2d3', gold = '#ffce75', blue = '#75baff', red = '#ff897e',
    white = '#eff9ff', ink = '#101930', thin = '#b8daff42';
  const mix = (a,b,p) => a + (b-a)*p;
  const steps = (n, fn) => Array.from({length:n+1}, (_,i) => fn(n ? i/n : 0,i));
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
  // Each stage is a caption, a focal point and one or more traces in
  // the original figure's coordinates. Keep diagrams and data intact.
  const tours={
    'qcode-agents':[520,221,[
      ['Synthesis',100,44,[38,38,78,38,137,38,174,38]],
      ['Code search',168,160,[76,160,147,160,218,160,270,160]],
      ['Reconstruction',328,147,[286,165,337,165,349,126,349,98]],
      ['Lean verification',420,99,[358,101,402,101,446,101,470,101]]
    ]],
    gates:[530,364,[
      ['Researcher',86,125,[36,142,36,66,131,66]],
      ['Agent synthesis',197,78,[159,66,159,156]],
      ['Search',304,167,[172,171,261,171,294,171,345,171]],
      ['Independent audit',261,265,[168,270,409,270,409,216]]
    ]],
    variance:[520,166,[
      ['Code spectrum',82,73,[31,73,121,73]],
      ['Stabilizer points',232,73,[191,73,228,73,252,73,270,73]],
      ['Symmetry constraint',430,79,[404,51,474,51],[404,51,439,73],[474,51,439,73]]
    ]],
    fusion:[520,161,[
      ['Encoding',99,79,[48,44,140,44],[48,124,140,124]],
      ['Quantum channel',281,78,[183,47,218,80,242,80,290,80,332,80],[183,123,218,94,332,94]],
      ['Prediction',433,87,[353,87,399,87,471,87,471,128]]
    ]],
    metrology:[486,157,[
      ['Driving force',89,78,[25,74,95,74]],
      ['Coupling g₁',146,62,[95,40,192,75]],
      ['Coupling g₂',251,65,[196,40,300,75]],
      ['Oscillator chain',360,61,[301,39,348,57,384,57,443,57]]
    ]],
    qtca:[520,329,[
      ['Two domains',258,88,[39,78,150,78],[479,78,369,78]],
      ['Feature mapping',257,167,[148,119,175,191],[378,118,351,191]],
      ['Shared space',262,242,[199,252,316,252]],
      ['Prediction',384,244,[359,248,439,248]]
    ]],
    qcda:[520,457,[
      ['Source classes',113,173,[116,238,116,114]],
      ['Adaptation',275,170,[248,177,336,177]],
      ['Target classes',405,166,[403,112,403,202]],
      ['Decision boundary',406,322,[316,317,515,317]]
    ]],
    qsa:[520,318,[
      ['PCA',259,102,[91,75,91,161],[417,75,417,161]],
      ['Align subspaces',169,187,[122,189,205,189]],
      ['Transfer classifier',338,210,[313,253,380,151]]
    ]],
    qca:[520,496,[
      ['Decorrelation',251,109,[119,111,402,111]],
      ['Alignment',257,223,[361,160,156,288]],
      ['Classification',261,362,[117,363,409,363]],
      ['Decision boundary',406,361,[319,335,501,389]]
    ]],
    qlle:[520,567,[
      ['Local neighbors',237,173,[239,174,221,140],[239,174,195,162],[239,174,277,188],[239,174,245,201]],
      ['Embedding',238,293,[197,162,197,397],[239,174,239,414],[277,188,277,426]],
      ['Preserve weights',234,416,[240,414,217,385],[240,414,196,413],[240,414,277,423],[240,414,222,442]]
    ]],
    citnet:[520,122,[
      ['Feature map',89,60,[47,63,104,63,128,30]],
      ['Learn offsets',230,48,[140,32,200,32,272,32]],
      ['Kernel weights',353,45,[298,33,361,33,408,61]],
      ['Deformable sampling',444,67,[414,77,436,55,465,48,483,73,453,95,421,83]]
    ]],
    'pat-ridge':[520,367,[
      ['Ridge line',235,125,[124,122,400,122]],
      ['Coupling region',256,178,[215,103,215,260],[305,103,305,260]],
      ['Second ridge',244,249,[396,243,125,243]]
    ]],
    'pat-filter':[520,280,[
      ['Input line',168,81,[93,96,187,96,255,96]],
      ['Coupled cavities',284,136,[187,67,187,208],[256,67,256,208],[324,67,324,208],[391,67,391,208]],
      ['Output line',365,190,[256,184,501,184]]
    ]],
    'pat-omt':[520,635,[
      ['Common port',263,353,[263,427,263,297]],
      ['Mirror symmetry',260,297,[262,294,170,334,109,334],[262,294,358,334,413,334]],
      ['Axial branch',265,192,[264,282,264,119]]
    ]]
  };
  const ease=p=>p*p*(3-2*p);
  const clamp=p=>Math.min(1,Math.max(0,p));
  function caption(title,index,count,progress) {
    rect(0,123,240,27,'#142741');
    label(120,141,title,white,14);
    for(let i=0;i<count;i++) {
      const x=240*i/count, width=240/count-1;
      rect(x,147,width,3,'#3b526a');
      if(i<=index) rect(x,147,width*(i===index?progress:1),3,mint);
    }
  }
  function trace(points,progress,scale) {
    const n=points.length/2-1;
    const value=Math.min(n-.0001,n*progress), k=Math.floor(value)*2;
    const x=mix(points[k],points[k+2],value%1), y=mix(points[k+1],points[k+3],value%1);
    const line=steps(k/2,(_,j)=>[points[j*2],points[j*2+1]]);
    line.push([x,y]);
    path(line,'#ffffffbc',3.8/scale);
    path(line,'#007c89',2/scale);
    dot(x,y,white,5/scale);
    dot(x,y,'#d95427',3.5/scale,true);
  }
  function diagram(key,source,t) {
    const [w,h,stages]=tours[key];
    const phase=t/2.35%stages.length, index=Math.floor(phase), u=phase%1;
    const [title,x,y,...paths]=stages[index];
    // Start and finish on the full diagram, easing between focal points.
    const previous=stages[(index+stages.length-1)%stages.length];
    const k=ease(clamp(u*3.3));
    const zoom=ease(clamp(Math.min(phase,stages.length-phase)*1.7));
    const scale=Math.min(234/w,117/h)*(1+zoom*(w/h<1.3?1.05:.64));
    const offset=(size,extent,focus)=>extent*scale<=size?(size-extent*scale)/2:
      Math.max(size-extent*scale,Math.min(0,size/2-scale*focus));
    rect(0,0,240,150,'#fff');
    ctx.save();
    ctx.translate(offset(240,w,mix(previous[1],x,k)),offset(123,h,mix(previous[2],y,k)));
    ctx.scale(scale,scale);
    ctx.drawImage(source,0,0,w,h);
    ctx.globalAlpha=clamp(u*8)*clamp((1-u)*8);
    for(const route of paths) trace(route,ease(clamp((u-.08)*1.2)),scale);
    ctx.restore();
    caption(title,index,stages.length,u);
  }

  // A small illustrative colour mask, never a prediction from the paper.
  function landscape(img) {
    const out=document.createElement('canvas');
    out.width=480; out.height=300;
    const pen=out.getContext('2d');
    pen.drawImage(img,0,0,480,300);
    const pixels=pen.getImageData(0,0,480,300), data=pixels.data;
    for(let i=0;i<data.length;i+=4) {
      const r=data[i],g=data[i+1],b=data[i+2];
      const color=r<80?[28,111,109]:g>192?[255,209,113]:r>b+18?[230,140,85]:[114,177,146];
      for(let c=0;c<3;c++) data[i+c]=color[c];
    }
    pen.putImageData(pixels,0,0);
    return out;
  }
  // Model clouds have deterministic positions so points can be followed.
  function cloud(x,y,a,w,h,c,n=28) {
    for(let i=1;i<=n;i++) {
      const r=Math.sqrt(i/n), u=w*r*cos(i*2.4), v=h*r*sin(i*2.4);
      dot(x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),c,2.6);
    }
  }
  function domains(key,p) {
    if(key==='qksa') {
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
    } else if(key==='qjda') {
      for(const sign of [-1,1]) {
        const x=120+sign*46;
        cloud(x,48,.1,31,18,sign===1?gold:mint);
        cloud(x+sign*22*(1-p),96-p*48,.1,30,18,sign===1?red:blue);
        oval(x,48,34,21,.1,sign===1?gold:mint);
      }
    }
  }
  function manifold(t,p) {
    const project=(u,v)=>{
      const x=u*149-75, y=28*sin(7*u+v);
      return [120+mix(x,u*154-77,p)+21*v,65+mix(y+v*15,v*38,p)];
    };
    for(let i=-4;i<=4;i++) path(steps(72,u=>project(u,i/4)),thin,1.2);
    for(let i=0;i<=24;i++) {
      const c='hsl('+(172+95*i/24)+',88%,68%)';
      path([project(i/24,-1),project(i/24,1)],c,1.3);
      for(const v of [-1,0,1]) dot(...project(i/24,v),c,2.4);
    }
    const u=(t*.2)%1;
    for(const v of [-.42,.42]) {
      path([project(u,0),project(u,v)],gold);
      dot(...project(u,v),gold,3);
    }
    dot(...project((t*.2)%1,0),gold,5,true);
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
  function waves(t) {
    function guide(points) {path(points,blue+'77',36);path(points,ink,32);}
    const wave=(x,y,w,h,a,c,phase=0)=>path(steps(100,u=>
      [x+w*u,y+h*u].map((n,i)=>n+(i?(w?1:0):(w?0:1))*a*sin(4*PI*u-5*t+phase))),c,2.6);
    guide([[26,39],[120,39],[214,39]]); guide([[120,39],[120,113]]);
    wave(120,114,0,-75,9,mint);
    wave(120,39,-91,0,10,mint);
    wave(120,39,91,0,10,mint,PI);
    label(58,90,'0°'); label(181,90,'180°');
    for(const side of [-1,1]) dot(120+side*91*(t%1),39-side*10*sin(4*PI*(t%1)-5*t),gold,3.6,true);
  }
  const clips={
    upshot:'https://xh-xihe.github.io/upshot/Upshot_files/videos/sf3_strike_R016.mp4',
    msiu:'msiu-scene.mp4',
    speech:'talking-scene.mp4'
  };
  const topics={
    qjda:['Domain shift','Joint alignment'],
    qksa:['Input space','Kernel projection'],
    qlr:['Overfitting','Regularized fit'],
    manifold:['Curved manifold','Local embedding'],
    carbon:['Mobile ions','Charge storage'],
    tjunction:['Input wave','Opposite phases']
  };
  function illustrate(key,t,item) {
    if(tours[key]) return diagram(key,item.source,t);
    const phase=(t/3)%2, p=(1-cos(phase*PI))/2;
    if(key==='genn') {
      ctx.drawImage(item.source,0,0,240,150);
      const x=240*p;
      if(x>0) ctx.drawImage(item.mask,0,0,2*x,300,0,0,x,150);
      rect(x-1,0,2,150,white);
      return;
    }
    background(['manifold','qksa','carbon'].includes(key)?'#392e61':'#164256');
    switch(key) {
      case 'manifold': manifold(t,p); break;
      case 'carbon': capacitor(t,p); break;
      case 'tjunction': waves(t); break;
      default: domains(key,p);
    }
    const stage=Math.floor((phase+.5)%2);
    caption(topics[key][stage],stage,2,(phase+.5)%1);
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
    if(item.layer instanceof HTMLVideoElement) {
      item.layer.pause();
      item.layer.removeAttribute('src');
      item.layer.load();
    }
    if(!active.size) {cancelAnimationFrame(frame);frame=0;}
  }
  function tick(now) {
    frame=0;
    let running=false;
    for(const [fig,item] of active) {
      if(!item.ready) continue;
      running=true;
      if(now-last<48) continue;
      ctx=item.ctx;
      try {
        illustrate(fig.dataset.preview,(now-item.start)/1000,item);
        fig.classList.add('live');
      } catch (_) {stop(fig);}
    }
    if(now-last>=48) last=now;
    if(running && active.size) frame=requestAnimationFrame(tick);
  }
  function start(fig) {
    if(!enabled || document.hidden || active.has(fig)) return;
    const key=fig.dataset.preview, gif=key==='finite', video=clips[key];
    let badge=['Illustration','概念示意'];
    if(gif) badge=['Project GIF','项目动图'];
    if(video) badge=key==='upshot'?['SF III · Game','街霸 III · 游戏画面']:['Stock footage','实拍示例'];
    if(tours[key]) badge=[key.startsWith('pat-')?'Patent':'Figure',key.startsWith('pat-')?'专利图':'论文图'];
    if(key==='genn') badge=['NASA · Illustration','NASA · 概念示意'];
    [fig.dataset.en,fig.dataset.zh]=badge;
    const layer=document.createElement(gif?'img':video?'video':'canvas');
    const item={layer};
    active.set(fig,item);
    const current=()=>active.get(fig)===item;
    const fail=()=>{if(current()) stop(fig);};
    const reveal=()=>{if(current()) fig.classList.add('live');};
    layer.className='motion-layer';
    layer.setAttribute('aria-hidden','true');
    fig.append(layer);
    if(gif) {
      layer.onload=reveal;
      layer.onerror=fail;
      layer.alt=''; layer.src='gates.gif';
      return;
    }
    if(video) {
      layer.muted=true; layer.loop=true; layer.playsInline=true;
      layer.disablePictureInPicture=true;
      layer.onerror=fail;
      layer.src=video;
      if(key==='upshot') layer.playbackRate=1.5;
      layer.play().then(reveal).catch(fail);
      return;
    }
    layer.width=720; layer.height=450;
    item.ctx=layer.getContext('2d');
    if(!item.ctx) return fail();
    item.ctx.scale(3,3);
    item.ctx.lineCap=item.ctx.lineJoin='round';
    const draw=()=>{
      if(!current()) return;
      if(key==='genn') item.mask=landscape(item.source);
      item.start=performance.now();
      item.ready=true;
      if(!frame) frame=requestAnimationFrame(tick);
    };
    if(tours[key] || key==='genn') {
      item.source=new Image();
      item.source.onload=draw;
      item.source.onerror=fail;
      item.source.src=key==='genn'?'river.jpg':fig.querySelector('img').src;
    } else draw();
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
