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
      attribute vec3 xyz, rgb;
      uniform vec4 rowX, rowY;
      uniform float size;
      varying lowp vec3 color;
      void main(){
        vec4 p = vec4(xyz, 1.);
        gl_Position = vec4(dot(rowX,p), dot(rowY,p), 0., 1.);
        gl_PointSize = size;
        color = rgb;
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
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    for (const [name,offset] of [['xyz',0],['rgb',12]]) {
      const index = gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index,3,gl.FLOAT,false,24,offset);
    }
    const [x,y,size] = ['rowX','rowY','size'].map(key=>gl.getUniformLocation(program,key));
    return {
      upload(points) { gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW); },
      draw(rowX,rowY,count) {
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform4fv(x,rowX);
        gl.uniform4fv(y,rowY);
        gl.uniform1f(size, Math.max(2.15,Math.max(canvas.width,canvas.height*1.25)/790));
        gl.drawArrays(gl.POINTS,0,count);
      }
    };
  }

  // Bilinear splats keep subpixel motion smooth without GPU acceleration.
  function softwareRenderer(canvas) {
    const ctx = canvas.getContext('2d', {alpha:false});
    let points, frame, pixels, words;
    function plot(pos,i,a) {
      pixels[pos] += (points[i+3]*255-pixels[pos])*a;
      pixels[pos+1] += (points[i+4]*255-pixels[pos+1])*a;
      pixels[pos+2] += (points[i+5]*255-pixels[pos+2])*a;
    }
    return {
      software:true,
      upload(data) { points=data; },
      draw(rx,ry,count) {
        const w=canvas.width,h=canvas.height;
        if (!frame || frame.width!==w || frame.height!==h) {
          frame=ctx.createImageData(w,h);
          pixels=frame.data;
          words=new Uint32Array(pixels.buffer);
        }
        words.fill(0xff170c05);
        for (let i=0;i<count*6;i+=6) {
          const x=points[i],y=points[i+1],z=points[i+2];
          const u=(1+rx[0]*x+rx[1]*y+rx[2]*z+rx[3])*.5*w;
          const v=(1-ry[0]*x-ry[1]*y-ry[2]*z-ry[3])*.5*h;
          if (u<0 || v<0 || u>=w-1 || v>=h-1) continue;
          const pos=((v|0)*w+(u|0))*4, a=u-(u|0), b=v-(v|0);
          plot(pos,i,(1-a)*(1-b));
          plot(pos+4,i,a*(1-b));
          plot(pos+w*4,i,(1-a)*b);
          plot(pos+w*4+4,i,a*b);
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
    ['campus3','Campus 3','校园 3',.94,-.045,0], ['office1','Office 1','办公楼 1',.91,-.056,.02],
    ['campus1','Campus 1','校园 1',1,0,0], ['office9','Office 9','办公楼 9',.96,.044,0],
    ['campus4','Campus 4','校园 4',.93,.052,.065]
  ];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const views = [{},{}];
  const cache = new Map();
  let current=0, target=0, active=0, elapsed=0, last=0, frame=0;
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
      script.src='static/cover/'+id+'.js';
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

  function render(view) {
    const {canvas,renderer,camera,count}=view;
    if (!renderer) return;
    const w=layer.clientWidth, h=layer.clientHeight;
    const ratio=Math.min(devicePixelRatio,Math.sqrt((renderer.software?2600000:8500000)/(w*h)));
    const width=Math.round(w*ratio), height=Math.round(h*ratio);
    if (!width || !height) return;
    if (canvas.width!==width) canvas.width=width;
    if (canvas.height!==height) canvas.height=height;
    const [az,el,dx,dy]=camera, phase=elapsed*Math.PI/7000;
    const a=az+.095*Math.sin(phase), b=el+.036*Math.cos(phase);
    const ca=Math.cos(a),sa=Math.sin(a),sb=Math.sin(b),cb=Math.cos(b);
    const [, , ,zoom,panX,panY]=scenes[current];
    const scale=2*zoom*Math.max(w,1.21*h)*(1+.02*Math.cos(phase));
    const sx=scale/w,sy=scale/h;
    renderer.draw([ca*sx,sa*sx,0,(dx+panX)*2],[-sa*sb*sy,ca*sb*sy,cb*sy,-(dy+panY)*2],count);
  }

  async function show(index) {
    target=index;
    loading=true;
    const id=scenes[index][0];
    const next=views[1-active];
    let cloud;
    try { cloud=await load(id); } catch { cache.delete(id); }
    if (index!==target || !loading) return;
    let incoming;
    if (cloud) {
      try {
        if (!next.canvas) {
          next.canvas=document.createElement('canvas');
          next.renderer=pointRenderer(next.canvas);
          next.canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault(); next.renderer=null; if (next===views[active]) show(current); });
        }
        const data=unpack(cloud);
        next.renderer.upload(data);
        next.camera=cloud.camera;
        next.count=data.length/6;
        incoming=next.canvas;
      } catch { next.renderer=null; next.canvas=null; }
    }
    if (!incoming) {
      incoming=new Image();
      incoming.src='static/cover/'+id+'.webp';
      try { await incoming.decode(); } catch { if (index===target) { loading=false; elapsed=0; } return; }
      if (index!==target || !loading) return;
      next.renderer=null;
      next.canvas=null;
    }
    incoming.className='cloud-film';
    const old=layer.lastElementChild;
    old.getAnimations().forEach(a=>a.finish());
    active=1-active;
    current=index;
    elapsed=0;
    loading=false;
    render(next);
    layer.append(incoming);
    const fade=incoming.animate([{opacity:0},{opacity:1}],{duration:reduced.matches?0:950,easing:'ease-in-out'});
    fade.onfinish=()=>{ if (layer.lastElementChild!==old) old.remove(); };
    labels();
    sync();
  }

  function tick(now) {
    frame=requestAnimationFrame(tick);
    const view=views[active];
    if (last && now-last < (view.renderer?.software ? 32 : 15)) return;
    if (last) elapsed+=Math.min(500,now-last);
    last=now;
    render(view);
    if (elapsed>7200 && elapsed<10000 && !loading && !navigator.connection?.saveData) load(scenes[(current+1)%scenes.length][0]).catch(()=>{});
    if (elapsed>10000 && !loading) show((current+1)%scenes.length);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last=0;
    labels();
    if (visible && !document.hidden && motion) frame=requestAnimationFrame(tick);
  }
  controls.hidden=false;
  controls.querySelector('.scene-prev').onclick=()=>show((target+scenes.length-1)%scenes.length);
  controls.querySelector('.scene-next').onclick=()=>show((target+1)%scenes.length);
  toggle.onclick=()=>{ motion=!motion; sync(); };
  window.addEventListener('elevator:langchange',labels);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',()=>{ motion=!reduced.matches; sync(); });
  new ResizeObserver(()=>render(views[active])).observe(layer);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if (visible && !loading && !views[active].canvas && !cache.size) show(current);
    sync();
  }).observe(hero);
})();
