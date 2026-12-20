const nav = document.querySelector('nav');
const toggle = document.querySelector('.toggle');
function menu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  nav.classList.toggle('open', open);
}
toggle.onclick = () => menu(!nav.classList.contains('open'));
document.addEventListener('click', e => { if (!toggle.contains(e.target)) menu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); toggle.focus(); }
});
document.addEventListener('focusin', e => { if (!e.target.closest('header')) menu(false); });
const links = [...nav.querySelectorAll('a')];
function highlight() {
  const active = links.filter(a => document.querySelector(a.hash).getBoundingClientRect().top <= 120).pop();
  for (const link of links) {
    if (link === active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', highlight, {passive:true});
highlight();
const photo = document.querySelector('.portrait img');
photo.onerror = () => photo.hidden = true;
if (photo.complete && !photo.naturalWidth) photo.hidden = true;

// Draw the network field and four small research illustrations at display resolution.
const teal = '#096c68', amber = '#dc813a', light = '#f7fbf7';
const {sin,cos,PI} = Math;
function artwork(canvas, paint) {
  const redraw = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const scale = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = w * scale;
    canvas.height = h * scale;
    const g = canvas.getContext('2d');
    if (!g) return;
    g.scale(scale,scale);
    g.translate(w/2,h/2);
    const line = (points, color=teal, weight=1) => {
      g.strokeStyle = color;
      g.lineWidth = weight;
      g.beginPath();
      for(const [x,y] of points) g.lineTo(x,y);
      g.stroke();
    };
    const dot = ([x,y],r=3,color=teal) => {
      g.beginPath(); g.arc(x,y,r,0,PI*2); g.fillStyle=color; g.fill();
    };
    paint({g,w,h,line,dot});
  };
  new ResizeObserver(redraw).observe(canvas);
}
artwork(document.querySelector('#wave'), ({g,w,h,line,dot}) => {
  const fade = g.createLinearGradient(-w/2,0,w/2,0);
  fade.addColorStop(0,'#00746e00');fade.addColorStop(.24,'#16776f63');
  fade.addColorStop(.72,'#16776f75');fade.addColorStop(1,'#16776f05');
  for(let i=0;i<=38;i++){
    const p = i/38;
    const points = [];
    for(let j=0;j<=260;j++){
      const t=j/260;
      const y= .14*sin(7*t+1.8*p-1.4)+.22*(p-.5) + .06*cos(14*t+2*p);
      points.push([(t-.5)*w,y*h]);
    }
    line(points,fade,.8);
  }
  const r = document.querySelector('.portrait').offsetWidth/2;
  for(const [size,start,end] of [[1.24,-2.9,.85],[1.36,.6,4.35],[1.56,3.46,5.9],[1.52,-.46,1.9]]){
    g.beginPath();g.arc(0,0,r*size,start,end);g.lineWidth=.9;g.strokeStyle='#07615d38';g.stroke();
  }
  const nodes = [[-1.46,-.25],[-1.14,-.49],[-.72,-1.01],[-.08,-1.36],[.59,-1.08],[1.11,-.95],[1.34,-.39],[1.19,.35],[.92,.94],[.38,1.18],[-.32,1.2],[-.95,.98],[-1.19,.34],[-1.68,.56],[1.74,.09],[1.59,.72],[-1.53,-.83]].map(([x,y])=>[x*r,y*r]);
  for(const [i,a] of nodes.entries())for(const b of nodes.slice(i+1)){
    if(Math.hypot(a[0]-b[0],a[1]-b[1])<r*.91)line([a,b],'#277f7655',.9);
  }
  nodes.forEach((a,i)=>{
    const rad=[1,5,8,12,14].includes(i)?5:3;
    dot(a,rad+1.5,light);dot(a,rad,[2,7,11].includes(i)?amber:teal);
  });
});
const renderers = [
  ({line,dot})=>{
    const nodes=[[-83,10],[-64,-27],[-42,35],[-29,-6],[-10,-40],[5,17],[28,-16],[40,37],[59,3],[79,-31],[86,23]];
    nodes.forEach((a,i)=>nodes.slice(i+1).forEach(b=>{
      if(Math.hypot(a[0]-b[0],a[1]-b[1])<64)line([a,b],'#16716eaa',1.25);
    }));
    nodes.forEach((a,i)=>{
      if(i===3||i===8)for(const r of [13,21,29]) {
        line(Array.from({length:81},(_,k)=>[a[0]+r*cos(k*PI/40),a[1]+r*sin(k*PI/40)]),'#16847655');
      }
      dot(a,6,light);dot(a,4.5,i===3||i===8?amber:teal);
    });
  },
  ({line,dot})=>{
    const pt=(x,y)=>[(x-y)*14,(x+y)*7];
    for(let i=-3;i<=3;i++)for(const d of [1,-1])line([pt(i,-3),pt(i,3)].map(([x,y])=>[x*d,y]),'#42827864');
    const routes=[[[-3,2],[-2,2],[-2,0],[1,0],[1,-3]],[[3,1],[2,1],[2,-1],[-1,-1],[-1,-3]],[[-1,3],[-1,1],[1,1],[1,2],[3,2]]];
    routes.forEach((path,i)=>{
      const points=path.map(a=>pt(...a)), color=i===1?amber:teal;
      line(points,light,6);line(points,color,2.4);
      for(const a of [points[0],points.at(-1)]){dot(a,6,color);dot(a,3,light)}
    });
  },
  ({line,dot,g})=>{
    for (const y of [20,0,-20]) {
      const face=[[0,y-25],[55,y],[0,y+25],[-55,y],[0,y-25]];
      line(face,teal,1.6);g.fillStyle=y===0?'#c4e3da':'#f4f9f5';g.fill();
      for(const pt of face)dot(pt,2.2,teal);
    }
    line([[-28,-32],[28,-7]],teal);line([[-28,-7],[28,-32]],teal);
    for(const k of [-1,1]) {
      line([[k*29,-8],[k*65,-8],[k*83,-20]],amber,1.5);
      dot([k*29,-8],3,amber);dot([k*83,-20],4,amber);
    }
  },
  ({line,dot})=>{
    const layers=[3,5,6,5,3].map((n,i)=>Array.from({length:n},(_,j)=>[(i-2)*39,(j-(n-1)/2)*17]));
    layers.slice(1).forEach((layer,i)=>layer.forEach(a=>layers[i].forEach(b=>line([a,b],'#117b765e',.9))));
    line([layers[0][1],layers[1][0],layers[2][2],layers[3][3],layers[4][1]],amber,1.6);
    layers.forEach((layer,i)=>layer.forEach((a,j)=>{dot(a,5,light);dot(a,3.8,j===[1,0,2,3,1][i]?amber:teal)}));
  }
];
document.querySelectorAll('article canvas').forEach((canvas,i)=>artwork(canvas,tools=>{
  const s=Math.min(tools.w/187,tools.h/104);
  tools.g.scale(s,s);
  renderers[i](tools);
}));
