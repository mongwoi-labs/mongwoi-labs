(() => {
  const canvas = document.querySelector('.vista canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const button = document.querySelector('.motion');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI} = Math;
  let paused=motion.matches, visible=false, frame, last, t=0, w, h;
  // Each discipline follows a twisted ribbon on a spatial lemniscate.
  const colors=['#42caff','#54f5df','#88fff7','#eefaff','#ffcf81','#ff9166','#a690ff'];
  const steps=240;
  const angles=Array.from({length:steps+1},(_,i)=>{
    const u=2*PI*i/steps;
    return [sin(u),cos(u),sin(2*u),cos(2*u),sin(3*u),cos(3*u)];
  });
  function draw(){
    const small=w<=700;
    const r=small?Math.min(76,w*.23):Math.min(h*.63,w*.197,285);
    const cx=small?w/2:w/2+Math.min(1480,w)*.217;
    const cy=small?h-62:h*.5;
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.translate(cx,cy);
    ctx.rotate(-.14);
    ctx.globalCompositeOperation='lighter';
    // Fixed samples keep the projected curves smooth at every frame.
    for(let k=0;k<colors.length;k++){
      ctx.strokeStyle=ctx.fillStyle=colors[k];
      for(let j=-3;j<=3;j++){
        const phase=k*2*PI/7+t*.39+j*.088;
        const a=cos(phase),b=sin(phase);
        const runner=(t*.083+k/7)*steps%steps;
        let px,py;
        ctx.beginPath();
        for(let n=0;n<=steps;n++){
          const [s,c,s2,c2,s3,c3]=angles[n];
          const twist=a*s3+b*c3, depth=b*s3-a*c3;
          const scale=r/(1+.17*c+.05*depth);
          const x=scale*(s+.075*depth*s+.05*twist*c2);
          const y=scale*(.365*s2+.112*twist+.035*c*sin(t*.53));
          ctx.lineTo(x,y);
          if(j===0 && n===Math.floor(runner)){px=x;py=y}
        }
        ctx.globalAlpha=j===0?.74:.21;
        ctx.lineWidth=j===0?1.05:.58;
        ctx.stroke();
        if(j===0){
          ctx.globalAlpha=.065;
          ctx.lineWidth=8;
          ctx.stroke();
          ctx.globalAlpha=1;
          ctx.shadowBlur=10;ctx.shadowColor=colors[k];
          ctx.beginPath();ctx.arc(px,py,small?1.6:2.7,0,2*PI);ctx.fill();
          ctx.shadowBlur=0;
        }
      }
    }
    ctx.restore();
  }
  new ResizeObserver(()=>{
    w=canvas.clientWidth;h=canvas.clientHeight;
    const ratio=Math.min(devicePixelRatio,2);
    canvas.width=w*ratio;canvas.height=h*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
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
    if(visible && !document.hidden && !paused){last=performance.now();frame=requestAnimationFrame(tick)}
  }
  button.onclick=()=>{paused=!paused;sync()};
  motion.onchange=()=>{paused=motion.matches;sync()};
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
})();
