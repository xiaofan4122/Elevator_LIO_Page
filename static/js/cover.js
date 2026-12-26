(() => {
  // Packed records: XYZ (three normalized uint16s), elevation and brightness.
  function pointRenderer(canvas) {
    const gl = canvas.getContext('webgl', {alpha:false, antialias:false, depth:false});
    if (!gl) return softwareRenderer(canvas);
    const program = gl.createProgram();
    function shader(type, source) {
      const s = gl.createShader(type);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      gl.attachShader(program, s);
      gl.deleteShader(s);
    }
    shader(gl.VERTEX_SHADER, `
      attribute vec3 xyz, rgb, prevXYZ, prevRGB;
      uniform vec4 rowX, rowY, oldX, oldY;
      uniform float size, progress;
      varying lowp vec3 color;
      void main(){
        vec4 p = vec4(xyz, 1.);
        vec2 pos = vec2(dot(rowX,p),dot(rowY,p));
        color = rgb;
        if (progress < 1.) {
          vec4 q = vec4(prevXYZ, 1.);
          vec2 origin = vec2(dot(oldX,q),dot(oldY,q));
          float seed = fract(prevRGB.r*37. + rgb.b*71.);
          float delay = .21*clamp(.5+.5*origin.x,0.,1.) + .12*seed;
          float t = smoothstep(delay,delay+.67,progress);
          vec2 delta = pos-origin;
          float arc = t*(1.-t)*(.68+seed*.7);
          pos = mix(origin,pos,t) + vec2(-delta.y*.62,delta.x)*arc;
          color = mix(prevRGB,rgb,t) + vec3(.15,.25,.28)*arc;
        }
        gl_Position = vec4(pos,0.,1.);
        gl_PointSize = size;
      }`);
    shader(gl.FRAGMENT_SHADER, `
      precision mediump float;
      varying lowp vec3 color;
      void main(){
        float radius = length(gl_PointCoord - .5);
        gl_FragColor = vec4(color, .91 * (1. - smoothstep(.19, .5, radius)));
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('Point renderer unavailable');
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(5/255,12/255,23/255,1);
    let current=gl.createBuffer(), previous=gl.createBuffer();
    function bind(buffer,position,color) {
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      for (const [name,offset] of [[position,0],[color,12]]) {
        const i=gl.getAttribLocation(program,name);
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,offset);
      }
    }
    const [x,y,ox,oy,size,progress]=['rowX','rowY','oldX','oldY','size','progress']
      .map(key=>gl.getUniformLocation(program,key));
    let ready=false;
    return {
      upload(points) {
        [current,previous]=[previous,current];
        bind(current,'xyz','rgb');
        gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
        bind(ready?previous:current,'prevXYZ','prevRGB');
        ready=true;
      },
      draw([rowX,rowY],[oldX,oldY],amount,count) {
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform4fv(x,rowX);
        gl.uniform4fv(y,rowY);
        gl.uniform4fv(ox,oldX);
        gl.uniform4fv(oy,oldY);
        gl.uniform1f(progress,amount);
        gl.uniform1f(size, Math.max(2.15,Math.max(canvas.width,canvas.height*1.25)/790));
        gl.drawArrays(gl.POINTS,0,count);
      }
    };
  }

  // Bilinear splats keep subpixel motion smooth without GPU acceleration.
  function softwareRenderer(canvas) {
    const ctx = canvas.getContext('2d', {alpha:false});
    let points, previous, frame, pixels, words, r, g, b;
    function plot(pos,a) {
      pixels[pos] += (r-pixels[pos])*a;
      pixels[pos+1] += (g-pixels[pos+1])*a;
      pixels[pos+2] += (b-pixels[pos+2])*a;
    }
    return {
      software:true,
      upload(data) { previous=points; points=data; },
      draw([rx,ry],[ox,oy],amount,count) {
        const w=canvas.width,h=canvas.height;
        if (!frame || frame.width!==w || frame.height!==h) {
          frame=ctx.createImageData(w,h);
          pixels=frame.data;
          words=new Uint32Array(pixels.buffer);
        }
        words.fill(0xff170c05);
        for (let i=0;i<count*6;i+=6) {
          const x=points[i],y=points[i+1],z=points[i+2];
          let u=rx[0]*x+rx[1]*y+rx[2]*z+rx[3];
          let v=ry[0]*x+ry[1]*y+ry[2]*z+ry[3];
          r=points[i+3]; g=points[i+4]; b=points[i+5];
          if (amount<1) {
            const X=previous[i],Y=previous[i+1],Z=previous[i+2];
            const fromX=ox[0]*X+ox[1]*Y+ox[2]*Z+ox[3];
            const fromY=oy[0]*X+oy[1]*Y+oy[2]*Z+oy[3];
            const seed=(previous[i+3]*37+b*71)%1;
            const delay=.21*Math.min(1,Math.max(0,.5+.5*fromX))+.12*seed;
            let t=Math.min(1,Math.max(0,(amount-delay)/.67));
            t=t*t*(3-2*t);
            const arc=t*(1-t)*(.68+seed*.7), dx=u-fromX, dy=v-fromY;
            u=fromX+dx*t-dy*.62*arc;
            v=fromY+dy*t+dx*arc;
            r=previous[i+3]*(1-t)+r*t+.15*arc;
            g=previous[i+4]*(1-t)+g*t+.25*arc;
            b=previous[i+5]*(1-t)+b*t+.28*arc;
          }
          r*=255; g*=255; b*=255;
          u=(1+u)*.5*w; v=(1-v)*.5*h;
          if (u<0 || v<0 || u>=w-1 || v>=h-1) continue;
          const pos=((v|0)*w+(u|0))*4, a=u-(u|0), f=v-(v|0);
          plot(pos,(1-a)*(1-f));
          plot(pos+4,a*(1-f));
          plot(pos+w*4,(1-a)*f);
          plot(pos+w*4+4,a*f);
        }
        ctx.putImageData(frame,0,0);
      }
    };
  }

  function unpack({data,low,span}) {
    const bytes=Uint8Array.fromBase64 ? Uint8Array.fromBase64(data) : Uint8Array.from(atob(data),c=>c.charCodeAt(0));
    const words=new Uint16Array(bytes.buffer);
    const points=new Float32Array(bytes.length/8*6);
    const stops=[[0,24,81,246],[43,5,166,255],[97,28,229,247],[128,73,239,195],
                 [179,255,204,99],[224,255,129,74],[255,255,63,60]];
    const palette=Array.from({length:256},(_,h)=>{
      const i=stops.findIndex(s=>s[0]>=h), a=stops[Math.max(0,i-1)], b=stops[i];
      const t=(h-a[0])/(b[0]-a[0] || 1);
      return [1,2,3].map(k=>(a[k]+(b[k]-a[k])*t)/255);
    });
    for (let i=0,j=0;i<bytes.length;i+=8,j+=6) {
      const rgb=palette[bytes[i+6]], light=.5+bytes[i+7]/285;
      for (let k=0;k<3;k++) {
        points[j+k]=low[k]+span[k]*words[i/2+k]/65535;
        points[j+k+3]=Math.min(1,rgb[k]*light);
      }
    }
    return points;
  }

  const abstract = document.querySelector('.abstract-toggle');
  const panel = document.getElementById(abstract.getAttribute('aria-controls'));
  panel.hidden = true;
  abstract.hidden = false;
  abstract.onclick = () => {
    panel.hidden = !panel.hidden;
    abstract.setAttribute('aria-expanded', String(!panel.hidden));
  };

  const hero = document.querySelector('.hero-section');
  const layer = hero.querySelector('.cloud-layer');
  const controls = hero.querySelector('.scene-controls');
  const toggle = controls.querySelector('.scene-toggle');
  const scenes = [
    ['campus3','Campus 3','校园 3',.85,-.016,-.02], ['office1','Office 1','办公楼 1',.91,-.056,.02],
    ['campus1','Campus 1','校园 1',.735,0,-.045], ['office9','Office 9','办公楼 9',.76,-.018,0],
    ['campus4','Campus 4','校园 4',.665,.037,-.029]
  ];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas=document.createElement('canvas');
  const trace=document.createElement('canvas');
  const pen=trace.getContext('2d');
  canvas.className='cloud-film';
  trace.className='cloud-trace';
  const cache=new Map();
  const transferTime=1650;
  let renderer, scene, outgoing, drag, pending;
  let current=0, target=0, elapsed=0, last=0, frame=0, change=0, hold=0;
  let visible=false, motion=!reduced.matches, loading=false;
  function labels() {
    const zh=document.documentElement.lang.startsWith('zh');
    const number=n=>String(n).padStart(2,'0');
    hero.querySelector('.scene-number').textContent=number(current+1)+' / '+number(scenes.length);
    hero.querySelector('.scene-name').textContent=scenes[current][zh?2:1];
    toggle.classList.toggle('stopped', !motion);
    toggle.setAttribute('aria-label', motion ? (zh?'暂停':'Pause motion') : (zh?'播放':'Play motion'));
    controls.firstElementChild.setAttribute('aria-label', zh?'上一场景':'Previous view');
    controls.lastElementChild.setAttribute('aria-label', zh?'下一场景':'Next view');
  }

  // Classic scripts also work on the sandboxed review page with an opaque origin.
  function load(id) {
    if (!cache.has(id)) cache.set(id,new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='static/cover/'+id+'.js?v=3';
      script.onload=()=>{
        script.remove();
        if (script.cloud) resolve(script.cloud);
        else reject();
      };
      script.onerror=()=>{ script.remove(); reject(); };
      document.head.append(script);
    }));
    return cache.get(id);
  }

  // The camera is shared by the point and trajectory layers. Drag offsets
  // persist independently of the slow, periodic orbit.
  function projection(view,w,h) {
    const [az,el,dx,dy]=view.camera;
    const phase=view.time*Math.PI/7000;
    const a=az+(Math.PI/2-az)*.12+view.yaw+.06*Math.sin(phase);
    const b=el*.74+view.pitch+.022*Math.cos(phase);
    const ca=Math.cos(a),sa=Math.sin(a),sb=Math.sin(b),cb=Math.cos(b);
    const [, , ,zoom,panX,panY]=scenes[view.index];
    const scale=2*zoom*view.magnification*Math.max(w,.91*h);
    const sx=scale/w,sy=scale/h;
    return [[ca*sx,sa*sx,0,(dx+panX+view.shiftX)*2],[-sa*sb*sy,ca*sb*sy,cb*sy,-(dy+panY+view.shiftY)*2]];
  }

  // Intervals of nonzero elevator displacement (Ez), indexed on the same
  // 1,201 equal-distance samples as each trajectory, including both endpoints.
  const rides={
    campus1:[[47, 97], [605, 630]],
    campus3:[[985, 1092]],
    campus4:[[51, 69], [434, 451], [814, 831]],
    office1:[[411, 617], [629, 826]],
    office9:[[550, 586], [1116, 1147]],
  };

  // Reserve enough time to see even the shortest elevator ride.
  function pathPosition(intervals,end) {
    if (scene.still || elapsed>=8800) return end;
    const msPerSample=(8800-intervals.length*550)/end;
    let t=elapsed;
    for (const [start,stop] of intervals) {
      if (t<start*msPerSample) break;
      if (t<=stop*msPerSample+550) {
        const fraction=(t-start*msPerSample)/((stop-start)*msPerSample+550);
        return start+fraction*(stop-start);
      }
      t-=550;
    }
    return t/msPerSample;
  }

  function trajectory([rx,ry],w,h) {
    const path=scene.route;
    const project=(i,row)=>row[0]*path[3*i]+row[1]*path[3*i+1]+row[2]*path[3*i+2]+row[3];
    const end=path.length/3-1;
    const intervals=rides[scenes[scene.index][0]];
    const step=pathPosition(intervals,end);
    const inCabin=intervals.some(([start,stop])=>step>=start && step<stop);
    const head=Math.floor(step);
    const density=Math.max(.9,Math.min(1.6,w/1440));
    let x=0,y=0;
    function line(start,stop,color,width,extend=true) {
      pen.beginPath();
      for (let i=start;i<=stop;i++) {
        x=(1+project(i,rx))*w*.5;
        y=(1-project(i,ry))*h*.5;
        pen.lineTo(x,y);
      }
      if (extend && stop===head && head<end) {
        x+=((1+project(head+1,rx))*w*.5-x)*(step-head);
        y+=((1-project(head+1,ry))*h*.5-y)*(step-head);
        pen.lineTo(x,y);
      }
      pen.strokeStyle=color;
      pen.lineWidth=width*density;
      pen.stroke();
    }
    pen.lineCap='round';
    pen.lineJoin='round';
    line(0,end,'rgba(210,243,255,.28)',1.25);
    for (const [start,stop] of intervals) line(start,stop,'rgba(255,157,58,.55)',2.5,false);
    line(0,head,'rgba(0,15,32,.88)',5);
    line(0,head,'#f4fcff',2.35);
    line(Math.max(0,head-54),head,'#7afffa',3);
    const headX=x,headY=y;
    for (const [start,stop] of intervals) {
      if (head<start) break;
      line(start,Math.min(stop,head),'#ff9c34',3.6,head<stop);
    }
    x=headX;
    y=headY;
    const radius=(8+1.3*Math.sin(elapsed*.006))*density;
    pen.beginPath();
    pen.arc(x,y,radius,0,Math.PI*2);
    pen.strokeStyle=inCabin?'#ffad49':'#93fff2';
    pen.lineWidth=1.4*density;
    pen.stroke();
    pen.beginPath();
    pen.arc(x,y,4.1*density,0,Math.PI*2);
    pen.fillStyle=inCabin?'#ffb44d':'white';
    pen.shadowColor=inCabin?'#ff8700':'#32fff3';
    pen.shadowBlur=10*density;
    pen.fill();
    pen.shadowBlur=0;
  }

  function render() {
    if (!scene || !renderer) return;
    const w=layer.clientWidth, h=layer.clientHeight;
    if (!w || !h) return;
    const ratio=Math.min(devicePixelRatio,Math.sqrt((renderer.software?2600000:8500000)/(w*h)));
    const width=Math.round(w*ratio), height=Math.round(h*ratio);
    for (const c of [canvas,trace]) {
      if (c.width!==width) c.width=width;
      if (c.height!==height) c.height=height;
    }
    const camera=projection(scene,w,h);
    const from=outgoing?projection(outgoing,w,h):camera;
    renderer.draw(camera,from,outgoing?change/transferTime:1,scene.count);
    pen.setTransform(width/w,0,0,height/h,0,0);
    pen.clearRect(0,0,w,h);
    if (!outgoing) trajectory(camera,w,h);
  }

  function present(next) {
    if (drag || outgoing) { pending=next; return; }
    const {cloud,index}=next;
    if (!renderer) renderer=pointRenderer(canvas);
    const points=unpack(cloud);
    if (motion && scene && scene.count===points.length/6) outgoing=scene;
    renderer.upload(points);
    scene={camera:cloud.camera,route:cloud.route,count:points.length/6,index,time:0,yaw:0,pitch:0,still:!motion,
           shiftX:0,shiftY:0,magnification:1};
    coast=null;
    endInteraction();
    current=index;
    elapsed=change=hold=0;
    if (!canvas.isConnected) layer.replaceChildren(canvas,trace);
    render();
    sync();
  }

  async function show(index) {
    target=index;
    pending=null;
    loading=true;
    const id=scenes[index][0];
    let cloud;
    try {
      cloud=await load(id);
    } catch {
      cache.delete(id);
    }
    if (index!==target || !loading) return;
    loading=false;
    if (cloud?.route) {
      present({cloud,index});
    } else {
      // Keep the current map in place if the next download fails.
      elapsed=0;
      if (!scene) layer.querySelector('img').src='static/cover/'+id+'.webp';
    }
  }

  function tick(now) {
    frame=requestAnimationFrame(tick);
    if (last && now-last < (renderer?.software?32:15)) return;
    const dt=last?Math.min(120,now-last):0;
    last=now;
    follow(dt);
    if (outgoing) {
      change+=dt;
      if (change>=transferTime) outgoing=null;
    } else if (scene && motion) {
      scene.still=false;
      scene.time+=dt;
      elapsed+=dt;
    }
    if (!drag && !outgoing && pending) {
      const next=pending;
      pending=null;
      present(next);
      return;
    }
    render();
    if (!motion) {
      if (!drag?.active && !coast) cancelAnimationFrame(frame);
      return;
    }
    if (drag || loading || outgoing || !scene) return;
    const next=(current+1)%scenes.length;
    if (elapsed>7200 && !navigator.connection?.saveData && !cache.has(scenes[next][0])) {
      load(scenes[next][0]).catch(()=>{});
    }
    if (elapsed>11000 && now>hold) show(next);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last=0;
    labels();
    if (!motion) {
      outgoing=null;
      if (pending && !drag) {
        const next=pending;
        pending=null;
        present(next);
        return;
      }
      render();
    }
    if (visible && !document.hidden && (motion || drag?.active || coast)) frame=requestAnimationFrame(tick);
  }

  // Sample the live type so particles start at the actual letter positions,
  // including translated text and wrapped lines. Only run while dragging.
  function makeDispersal() {
    const header=hero.querySelector('.hero-header');
    const dust=document.createElement('canvas');
    const ctx=dust.getContext('2d');
    dust.className='type-dust';
    dust.setAttribute('aria-hidden','true');
    hero.append(dust);
    let particles=[], request=0, level=0, lastTime=0, hiding=false, returnAt=0, releasedAt=0;

    function sample() {
      const bounds=hero.getBoundingClientRect();
      dust.width=Math.round(bounds.width);
      dust.height=Math.round(bounds.height);
      dust.hidden=false;
      ctx.fillStyle='#fff';
      ctx.strokeStyle='#fff';
      ctx.textBaseline='middle';
      const walker=document.createTreeWalker(header,NodeFilter.SHOW_TEXT);
      const range=document.createRange();
      while (walker.nextNode()) {
        const node=walker.currentNode;
        if (!node.textContent.trim() || node.parentElement.closest('svg')) continue;
        const style=getComputedStyle(node.parentElement);
        ctx.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
        let start=0;
        for (const glyph of node.textContent) {
          range.setStart(node,start);
          start+=glyph.length;
          range.setEnd(node,start);
          if (!glyph.trim()) continue;
          const box=range.getBoundingClientRect();
          if (box.width) ctx.fillText(glyph,box.left-bounds.left,box.top-bounds.top+box.height*.51);
        }
      }
      for (const button of header.querySelectorAll('.btn')) {
        const r=button.getBoundingClientRect();
        ctx.beginPath();
        ctx.roundRect(r.left-bounds.left,r.top-bounds.top,r.width,r.height,r.height/2);
        ctx.lineWidth=2;
        ctx.stroke();
      }
      const area=header.getBoundingClientRect();
      const left=Math.max(0,Math.floor(area.left-bounds.left));
      const top=Math.max(0,Math.floor(area.top-bounds.top));
      const width=Math.ceil(area.width),height=Math.ceil(area.height);
      if (!width || !height) return;
      const pixels=ctx.getImageData(left,top,width,height).data;
      const stride=Math.max(2,Math.floor(width/455));
      particles=[];
      for (let y=0;y<height;y+=stride) {
        for (let x=0;x<width;x+=stride) {
          if (pixels[(x+y*width)*4+3]<75) continue;
          const angle=Math.random()*2*Math.PI;
          const distance=22+Math.random()*110;
          particles.push([x+left,y+top,Math.cos(angle)*distance,Math.sin(angle)*distance-28,Math.random()]);
        }
      }
      ctx.clearRect(0,0,dust.width,dust.height);
    }

    function paint(now) {
      const dt=Math.min(64,now-lastTime);
      lastTime=now;
      const away=hiding || now<returnAt;
      // Finish a short flick's dispersal within the same two-second return.
      const progress=away?0:Math.min(1,(now-returnAt)/(releasedAt+2000-returnAt));
      level=away?Math.min(1,level+dt/430):1-progress*progress*(3-2*progress);
      const cut=away?Math.min(1,level*2.8):Math.sqrt(level);
      header.style.opacity=1-cut*cut;
      header.style.maskImage='radial-gradient(circle, black '+(3.6-3.5*cut)+'px, transparent '+(4-3.5*cut)+'px)';
      ctx.clearRect(0,0,dust.width,dust.height);
      ctx.fillStyle='#e0faff';
      for (const [x,y,dx,dy,seed] of particles) {
        const t=Math.max(0,(level-seed*.18)/(1-seed*.18));
        const size=(1.2+seed*1.4)*(1-.64*t);
        ctx.globalAlpha=cut*(1-t)*(.5+seed*.5);
        ctx.fillRect(x+dx*t*t,y+dy*t*t,size,size);
      }
      ctx.globalAlpha=1;
      if ((away && level<1) || (!hiding && level>0)) {
        request=requestAnimationFrame(paint);
      } else {
        request=0;
        dust.hidden=true;
        if (level===0) {
          header.style.removeProperty('mask-image');
          header.style.removeProperty('opacity');
          particles=[];
        }
      }
    }

    return hide=>{
      hiding=hide;
      hero.classList.toggle('is-orbiting',hide);
      if (reduced.matches) {
        cancelAnimationFrame(request);
        request=level=0;
        dust.hidden=true;
        header.style.removeProperty('mask-image');
        header.style.opacity=hide?'0':'';
        return;
      }
      if (hide && !level) sample();
      if (!hide) {
        releasedAt=performance.now();
        returnAt=releasedAt+(1-level)*430;
      }
      dust.hidden=false;
      if (!request) {
        lastTime=performance.now();
        request=requestAnimationFrame(paint);
      }
    };
  }
  const disperse=makeDispersal();

  // Match the RViz Orbit camera. Positive screen X decreases azimuth,
  // positive screen Y increases elevation. Keep a little momentum on release.
  const radiansPerPixel=.005;
  const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  const interactionMs=2000;
  let coast=null, zoomUntil=0, idleTimer=0;
  function endInteraction() {
    clearTimeout(idleTimer);
    if (hero.classList.contains('is-orbiting')) disperse(false);
    zoomUntil=0;
  }
  // The last drag or wheel zoom sets both the wheel deadline and the
  // start of the lettering's return. Never bring it back mid-drag.
  function renewInteraction() {
    clearTimeout(idleTimer);
    zoomUntil=performance.now()+interactionMs;
    idleTimer=setTimeout(endInteraction,interactionMs);
    hold=performance.now()+6500;
  }

  function follow(dt) {
    const input=drag?.active?drag:coast;
    if (!input || input.pan || !scene) return;
    if (coast) {
      const decay=Math.exp(-dt/165);
      const travel=165*(1-decay);
      input.yaw+=input.vx*travel;
      input.pitch+=input.vy*travel;
      input.vx*=decay;
      input.vy*=decay;
    }
    const base=scene.camera[1]*.74;
    input.pitch=clamp(input.pitch+base,-1.47,1.47)-base;
    const gain=reduced.matches?1:1-Math.exp(-dt/32);
    const dx=(input.yaw-scene.yaw)*gain;
    const dy=(input.pitch-scene.pitch)*gain;
    scene.yaw+=dx;
    scene.pitch+=dy;
    if (outgoing) {
      outgoing.yaw+=dx;
      outgoing.pitch+=dy;
    }
    if (coast && Math.abs(input.vx)+Math.abs(input.vy)<.00002 &&
        Math.abs(input.yaw-scene.yaw)+Math.abs(input.pitch-scene.pitch)<.0003) coast=null;
  }

  // Keep browser shortcuts and link menus outside the point-cloud controls.
  const interactive=target=>target.closest('a,button,input,select,textarea');
  hero.addEventListener('contextmenu',e=>{
    if (scene && e.button===2 && !interactive(e.target)) e.preventDefault();
  });
  hero.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button>2 || !scene || interactive(e.target)) return;
    const pan=e.button===1 || e.button===2;
    if (pan) e.preventDefault();
    coast=null;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,pan,
          yaw:scene.yaw,pitch:scene.pitch,vx:0,vy:0,active:false};
    hero.setPointerCapture(e.pointerId);
  });
  hero.addEventListener('pointermove',e=>{
    if (drag?.id!==e.pointerId) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if (!drag.active) {
      if (Math.hypot(dx,dy)<5 || (e.pointerType==='touch' && Math.abs(dy)>Math.abs(dx))) return;
      drag.active=true;
      // A delayed scene download must not reset the camera during a gesture.
      loading=false;
      pending=null;
      target=current;
      clearTimeout(idleTimer);
      if (!hero.classList.contains('is-orbiting')) disperse(true);
      if (!motion) sync();
    }
    if (drag.pan) {
      for (const view of [scene,outgoing]) {
        if (!view) continue;
        view.shiftX+=dx/layer.clientWidth;
        view.shiftY+=dy/layer.clientHeight;
      }
      drag.x=e.clientX;
      drag.y=e.clientY;
      return;
    }
    const dt=clamp(e.timeStamp-drag.time,4,100);
    const weight=1-Math.exp(-dt/42);
    const vx=-dx*radiansPerPixel,vy=dy*radiansPerPixel;
    drag.vx+=(vx/dt-drag.vx)*weight;
    drag.vy+=(vy/dt-drag.vy)*weight;
    drag.yaw+=vx;
    drag.pitch+=vy;
    drag.x=e.clientX;
    drag.y=e.clientY;
    drag.time=e.timeStamp;
  });
  function release(e) {
    if (drag?.id!==e.pointerId) return;
    if (drag.active) {
      const strength=e.type==='pointerup' && !reduced.matches ?
        Math.exp(-Math.max(0,e.timeStamp-drag.time-12)/45):0;
      if (!drag.pan) coast={yaw:drag.yaw,pitch:drag.pitch,vx:clamp(drag.vx*strength,-.004,.004),
            vy:clamp(drag.vy*strength,-.003,.003)};
      if (e.type==='pointerup') renewInteraction();
      else endInteraction();
    }
    drag=null;
    if (!motion) sync();
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) hero.addEventListener(type,release);
  hero.addEventListener('wheel',e=>{
    const now=performance.now();
    if (!scene || (!drag?.active && now>=zoomUntil) || !e.deltaY || e.ctrlKey || e.metaKey ||
        !e.cancelable || interactive(e.target)) return;
    e.preventDefault();
    const rect=layer.getBoundingClientRect();
    const x=(e.clientX-rect.left)/rect.width-.5;
    const y=(e.clientY-rect.top)/rect.height-.5;
    const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?rect.height:1);
    const factor=Math.exp(-clamp(pixels,-240,240)*.00165);
    for (const view of [scene,outgoing]) {
      if (!view) continue;
      const magnification=clamp(view.magnification*factor,.4,4);
      const ratio=magnification/view.magnification;
      // Zoom about the cursor in the same orthographic projection as the trace.
      const [, , , ,panX,panY]=scenes[view.index];
      view.shiftX+=(x-view.camera[2]-panX-view.shiftX)*(1-ratio);
      view.shiftY+=(y-view.camera[3]-panY-view.shiftY)*(1-ratio);
      view.magnification=magnification;
    }
    if (!drag?.active) renewInteraction();
    if (!motion) render();
  },{passive:false});
  hero.addEventListener('dblclick',e=>{
    if (!scene || outgoing || e.button!==0 || interactive(e.target)) return;
    coast=null;
    endInteraction();
    scene.yaw=scene.pitch=scene.shiftX=scene.shiftY=0;
    scene.magnification=1;
    render();
  });
  canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault(); cancelAnimationFrame(frame); });
  canvas.addEventListener('webglcontextrestored',()=>{ renderer=scene=outgoing=null; show(current); });
  controls.hidden=false;
  controls.querySelector('.scene-prev').onclick=()=>show((target+scenes.length-1)%scenes.length);
  controls.querySelector('.scene-next').onclick=()=>show((target+1)%scenes.length);
  toggle.onclick=()=>{ motion=!motion; sync(); };
  window.addEventListener('elevator:langchange',labels);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',()=>{ motion=!reduced.matches; sync(); });
  new ResizeObserver(render).observe(layer);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if (visible && !loading && !scene && !cache.size) show(current);
    sync();
  }).observe(hero);
})();
