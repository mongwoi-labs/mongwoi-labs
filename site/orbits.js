// Orthographic projection. Land samples from Natural Earth 1:110m (public domain).
(() => {
  const canvas = document.querySelector('.vista canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const button = document.querySelector('.motion');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI} = Math;
  const land = []/*LAND*/.map(([lon,lat]) => {
    const a = lon*PI/180, b = lat*PI/180;
    return [sin(a)*cos(b), -sin(b), cos(a)*cos(b)];
  });
  let paused = motion.matches, visible = false, frame, last, t=0;
  let x,y,r,w,h;
  function draw(){
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(r,r);
    ctx.globalCompositeOperation='lighter';
    const angle=t*.18-.5, c=cos(angle), s=sin(angle);
    ctx.fillStyle='rgba(255,195,104,.68)';
    ctx.beginPath();
    for(const [a,b,d] of land){
      const z=d*c-a*s;
      if(z<0 || b>.52-.38*(a*c+d*s)) continue;
      const size=.009+.013*z;
      ctx.rect(a*c+d*s,b,size,size);
    }
    ctx.fill();
    // A circular orbit projected at inclination i has minor radius R cos(i).
    for(let k=0;k<3;k++){
      ctx.save();
      const R=1.75+k*.27, i=1.18+.21*sin(.32*t+k), phase=t*(.52+k*.12)+2*k;
      ctx.rotate(k*1.08-.5+.12*sin(t*.27+k));
      ctx.lineWidth=.008;
      ctx.strokeStyle='rgba(255,195,117,.48)';
      const cut=Math.asin(Math.min(1,Math.sqrt(1-1/(R*R))/sin(i)));
      ctx.beginPath();
      ctx.ellipse(0,0,R,R*cos(i),0,-cut,PI+cut);
      ctx.stroke();
      const u=R*cos(phase), v=R*cos(i)*sin(phase);
      if(sin(phase)>0 || u*u+v*v>1){
        const glow=ctx.createRadialGradient(u,v,0,u,v,.19);
        glow.addColorStop(0,'#fffbed');glow.addColorStop(.19,'#ffbf54');glow.addColorStop(1,'#ff810000');
        ctx.fillStyle=glow;ctx.fillRect(u-.19,v-.19,.38,.38);
      }
      ctx.restore();
    }
    ctx.restore();
  }
  new ResizeObserver(()=>{
    w=canvas.clientWidth;h=canvas.clientHeight;
    const ratio=Math.min(devicePixelRatio,2);
    canvas.width=w*ratio;canvas.height=h*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const scale=Math.max(w/1942,h/809);
    x=330*scale;y=h/2+(366-809/2)*scale;r=118*scale;
    draw();
  }).observe(canvas);
  function tick(now){
    if(now-last>=32){
      t+=Math.min(64,now-last)/1000;last=now;draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    button.hidden=false;
    button.setAttribute('aria-label',paused?'Play animation':'Pause animation');
    button.textContent=paused?'▶︎':'Ⅱ';
    if(visible && !document.hidden && !paused){last=performance.now();frame=requestAnimationFrame(tick)}
  }
  button.onclick=()=>{paused=!paused;sync()};
  motion.onchange=()=>{paused=motion.matches;sync()};
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
})();
