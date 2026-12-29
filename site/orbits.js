// A shallow terrain mesh, viewed from a fixed origin. XY are image coordinates.
// The far peaks stay anchored while the path and nearby slopes move in perspective.
(() => {
  const scene = document.querySelector('.passage');
  if (!scene) return;
  const poster = scene.querySelector('.terrain img');
  const canvas = scene.querySelector('.relief');
  const sky = scene.querySelector('.sky');
  const toggle = scene.querySelector('.motion');
  const ctx = sky.getContext('2d');
  if (!ctx || !window.IntersectionObserver) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const economy = navigator.connection?.saveData || navigator.hardwareConcurrency <= 2;
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  let enabled = !reduced.matches && !economy;
  let visible = false, frame = 0, last = 0, time = 0;
  let x = 0, y = 0, tx = 0, ty = 0, draw, attempted = false;
  function terrain() {
    const gl = canvas.getContext('webgl',{alpha:true,antialias:false,failIfMajorPerformanceCaveat:true});
    if (!gl) return;
    canvas.addEventListener('webglcontextlost', () => {canvas.hidden=true;draw=null});
    const program=gl.createProgram();
    function shader(type,code) {
      const s=gl.createShader(type);
      gl.shaderSource(s,code);gl.compileShader(s);
      if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) return false;
      gl.attachShader(program,s);
      return true;
    }
    if (!shader(gl.VERTEX_SHADER,`
      attribute vec2 uv;
      uniform vec2 camera;
      varying vec2 coord;
      void main(){
        coord=uv;
        float d=abs(uv.x-.68);
        float slope=smoothstep(.32,.9,uv.y+d*.5);
        float ridge=smoothstep(.55,.69,uv.y+.3*(uv.x-.68));
        float z=.38*slope+.62*ridge;
        float w=1.45-.45*z;
        vec2 edge=smoothstep(vec2(0.),vec2(.07),min(uv,1.-uv));
        vec2 projected=(uv-.5)*vec2(2.,-2.)*w+camera*z*edge;
        gl_Position=vec4(projected,-.3*z,w);
      }`) || !shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec2 coord;
      uniform sampler2D surface;
      void main(){gl_FragColor=texture2D(surface,coord);}
    `)) return;
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
    gl.useProgram(program);
    const vertices=[];
    for(let j=0;j<48;j++) for(let i=0;i<72;i++){
      for(const [a,b] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]]) vertices.push((i+a)/72,(j+b)/48);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
    const uv=gl.getAttribLocation(program,'uv');
    gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(uv);
    const camera=gl.getUniformLocation(program,'camera');
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    let source;
    return (dx,dy)=>{
      if(source!==poster.currentSrc){
        if(!poster.complete||!poster.naturalWidth)return;
        source=poster.currentSrc;
        canvas.width=1536;canvas.height=1024;gl.viewport(0,0,1536,1024);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,poster);
        if(gl.getError()!==gl.NO_ERROR){canvas.hidden=true;draw=null;return}
      }
      gl.uniform2f(camera,dx*.014,-dy*.012);
      gl.drawArrays(gl.TRIANGLES,0,vertices.length/2);
    };
  }
  const reset=()=>{tx=ty=0};
  scene.addEventListener('pointermove',event=>{
    if(!visible||!enabled||economy||!fine.matches||event.pointerType!=='mouse')return;
    const rect=scene.getBoundingClientRect();
    tx=(event.clientX-rect.x)*2/rect.width-1;ty=(event.clientY-rect.y)*2/rect.height-1;
    if(!attempted&&poster.complete&&poster.naturalWidth){
      attempted=true;
      try {draw=terrain()} catch {canvas.hidden=true}
    }
  });
  scene.addEventListener('pointerleave',reset);
  sky.width=1080;sky.height=480;
  function step(now){
    frame=requestAnimationFrame(step);
    const moving=Math.abs(tx-x)+Math.abs(ty-y)>.001;
    if(moving&&draw){
      x+=(tx-x)*.12;y+=(ty-y)*.12;
      draw(x,y);
    }
    if(now-last<65)return;
    time+=Math.min(100,now-last)*.001;last=now;
    ctx.clearRect(0,0,1080,480);
    // Sparse wind-borne points of light in the valley.
    for(let i=0;i<24;i++){
      ctx.fillStyle='rgba(255,229,173,'+(.32+.29*Math.sin(i*15+time*.8))+')';
      ctx.beginPath();
      ctx.arc(440+(i*119.3+time*4)%620,460-(i*19.6+time*2)%160,.55+(i%4)*.27,0,Math.PI*2);
      ctx.fill();
    }
  }
  function sync(){
    cancelAnimationFrame(frame);
    toggle.setAttribute('aria-label',enabled?'Pause animation':'Play animation');
    if(visible&&enabled&&!document.hidden)frame=requestAnimationFrame(step);
    else{reset();x=y=0;canvas.style.opacity='0';ctx.clearRect(0,0,1080,480)}
    if(enabled&&visible&&!document.hidden)canvas.style.opacity='1';
  }
  toggle.hidden=false;
  toggle.addEventListener('click',()=>{enabled=!enabled;sync()});
  reduced.addEventListener('change',()=>{enabled=!reduced.matches&&!economy;sync()});
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(scene);
  sync();
})();
