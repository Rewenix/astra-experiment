// Layered pixel landscape. Paint at a low native resolution, then scale by nearest neighbor.
const scene = (() => {
  const canvas = document.querySelector('canvas'), screen = canvas.getContext('2d');
  const layer = document.createElement('canvas');
  let ctx = layer.getContext('2d'), W,H,seed,stars,lights,rx,ry,scale,freeze=false,frame,last=0;
  const rand = () => (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const pick = a => a[Math.floor(rand()*a.length)];
  const r = Math.round, abs = Math.abs, sin = Math.sin, cos=Math.cos;
  function box(x,y,w,h,c){
    ctx.fillStyle=c; ctx.fillRect(r(x),r(y),r(w),r(h));
  }
  function disk(x,y,a,b,c){
    for(let i=-r(b);i<=r(b);i++){
      let d=r(a*Math.sqrt(Math.max(0,1-i*i/(b*b))));
      box(x-d,y+i,d*2+1,1,c);
    }
  }
  function gradient(y0,y1,colors){
    let g=ctx.createLinearGradient(0,y0,0,y1);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    box(0,y0,W,y1-y0,g);
  }
  function glow(x,y,size,color){
    let g=ctx.createRadialGradient(x,y,0,x,y,size);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    box(x-size,y-size,size*2,size*2,g);
  }
  function spark(x,y,size,color){
    box(x-size,y,size*2+1,1,color);box(x,y-size-1,1,2*size+3,color);
    if(size>2)box(x-1,y-1,3,3,color);
    box(x,y,1,1,'#fffdd6');
  }
  function planet(x,y,a){
    glow(x,y,2*a,'#ee80ff44');
    const bands=['#ffdfb8','#ffb3be','#ff94b3','#f37eb7','#da68bf','#bd5abc','#a257b9','#8b4fb4','#6d419e','#5b358e'];
    for(let j=-a;j<=a;j++){
      const edge=r(Math.sqrt(a*a-j*j));
      for(let i=-edge;i<=edge;i++){
        let u=i/a, v=j/a, z=Math.sqrt(Math.max(0,1-u*u-v*v));
        let t=v*.9+u*.38-z*.14;
        let band=3.7+t*3.6+.42*sin(t*31)+.21*sin(t*70)+.4*rand();
        let shade=Math.max(0, .6-.54*z+.8*u+.42*v);
        let k=Math.min(9,Math.max(0,Math.floor(band+4*shade)));
        if(z<.28 && u+v<-.15) k=Math.max(0,k-2);
        box(x+i,y+j,1,1,bands[k]);
      }
    }
    for(let j=-a;j<=a;j++)for(let i=-a*2;i<=a*2;i++){
      const u=i*.926-j*.377, v=i*.377+j*.926;
      if(v<0 && i*i+j*j<(a+.4)*(a+.4))continue;
      const d=Math.hypot(u,v*5)/a;
      let color=d>1.18&&d<1.34?'#ef8cd9':d>=1.34&&d<1.59?'#ffd3cd':d>1.65&&d<1.71?'#ffb1dc':null;
      if(color)box(x+i,y+j,1,1,v<0?'#ad67cd':color);
    }
  }
  function sky(){
    gradient(0,H*.81,['#0d0b30','#191043','#311963','#582985','#a84ea1','#fa828f','#ffd397']);
    glow(W*.54,H*.82,H*.4,'#ff926777');
    stars=[];
    for(let i=0;i<W*H/310;i++){
      let x=r(rand()*W), y=r(rand()**1.18*H*.66);
      let c=pick(['#cfa5ff','#ffd6c3','#a399fc','#fff5f8','#ffa5e5']);
      ctx.globalAlpha=.25+rand()*.7;
      box(x,y,1,1,c);
      if(rand()<.08) stars.push([x,y,rand()*6,rand()<.22?2:1,c]);
    }
    ctx.globalAlpha=1;
    let portrait=W/H<1.21;
    planet(r(W*(portrait?.775:.875)),r(H*(portrait?.18:.25)),r(Math.min(H*.078,W*(portrait?.084:.039))));
    for(let [x,y,k] of [[.135,.225,3],[.256,.13,2],[.693,.155,2],[.09,.427,2],[.67,.49,1],[.921,.369,2],[.355,.211,1]]){
      glow(W*x,H*y,10,'#ef89fc50');spark(W*x,H*y,k,'#ffe1ac');
    }
    for(let [x,y,d] of [[.213,.272,34],[.6,.13,19],[.789,.443,23]]){
      for(let i=0;i<d;i++){
        ctx.globalAlpha=(1-i/d)**2;
        box(W*x+i,H*y-i*.42,1,1,'#ffbcea');
      }
      ctx.globalAlpha=1;
      box(W*x,H*y,2,1,'#fff6e6');
    }
  }
  // Each cloud has a rough scalloped skyline, lit from the horizon.
  function cloud(cx,base,w,h,palette) {
    const puffs=[];
    for(let i=0;i<25;i++){
      let p=(rand()-.5)*1.9;
      puffs.push([p,rand()*.23+.135,(1-p*p)*(.25+rand()*.78),rand()]);
    }
    let noise=0;
    for(let x=Math.max(0,r(cx-w));x<Math.min(W,cx+w);x++){
      let u=(x-cx)/w, top=0,mid=0;
      for(let [p,a,b,d] of puffs){
        let t=1-((u-p)/a)**2;
        if(t>0) {let f=Math.sqrt(t)*b;top=Math.max(top,f); mid=Math.max(mid,f*(.4+.55*d));}
      }
      noise=noise*.75+rand()-.5;
      let y=r(base-top*h*.91+noise),z=r(base-mid*h*.9+noise*.45);
      if(y>=base)continue;
      box(x,y,1,base-y,palette[0]);
      box(x,y+1,1,base-y-1,palette[1]);
      if(z<base-2) box(x,Math.max(y+2,z),1,base-Math.max(y+2,z),palette[2]);
      if(z<base-6)box(x,z+5,1,base-z-5,palette[3]);
    }
    for(let i=0;i<22;i++)box(cx+(rand()-.55)*w*2,base-rand()*5,rand()*w*.4+1,1,pick(palette.slice(1)));
  }
  function clouds(){
    const high=['#ff9db6','#e573ae','#b353a6','#93459e'], low=['#ffcd97','#ff9a97','#f17fa0','#d75b99'];
    for(let s of [0,1]){
      let side=s? -1:1;
      cloud(W*s,H*(s?.62:.59),W*.27,H*.19,high);
      cloud(W*s+side*.19*W,H*.64,W*.16,H*.07,high);
      cloud(W*s,H*.705,W*.4,H*.15,low);
      cloud(W*s+side*.32*W,H*.746,W*.18,H*.055,low);
      cloud(W*s,H*.74,W*.23,H*.106,high);
    }
    for(let i=0;i<65;i++){
      const x=rand()*W,y=H*(.58+rand()*.17);
      if(abs(x/W-.5)>.185)box(x,y,rand()*W*.05+2,1,pick(['#ff9da3aa','#ffb19488','#ed89ad77']));
    }
  }
  function pine(x,y,h,c,lit){
    let w=h*(.12+rand()*.11);
    box(x-Math.floor(h/50),y-h,Math.floor(h/50)*2+1,h,c);
    for(let i=2;i<h*.93;i++){
      const span=i/h*w*(.65+.19*sin(i*32/h)+.32*rand());
      let l=span*(.7+rand()*.46);
      box(x-l,y-h+i,l+span+1,1,c);
      if(lit && rand()<.34)box(x-l,y-h+i,1+rand()*2,1,lit);
    }
  }
  function land(){
    let horizon=r(H*.805);
    gradient(horizon,H,['#ffb491','#ec7b9f','#9552a9','#533c92','#32296b']);
    for(let i=0;i<W*1.6;i++){
      let d=rand(), x=rand()*W;
      box(x,horizon+d*(H-horizon),rand()*11+1,1,pick(['#852f8938','#ffc09c4d','#fc95bd55']));
      if(rand()<.46)box(W*.535+(rand()-.5)*W*(.08+d*.32),horizon+d*(H-horizon),rand()*12+1,1,'#ffd8a282');
    }
    const layers=[
      ['#d06496','#f88498',.01,.13,0],
      ['#924592','#c25c98',.02,.16,0],
      ['#58358b','#854299',.053,.19,4],
      ['#342367','#492c80',.12,.235,11],
      ['#211747','#342462',.22,.33,24]
    ];
    layers.forEach(([c,b,depth,height,tree],j)=>{
      let jitter=0,prev=0;
      for(let x=0;x<W;x++){
        let t=x/W,d=abs(t-.535)*2;
        let end=horizon+H*(j*.004+d*depth-.005+sin(t*13+j)*.005);
        let ridges=abs(sin(t*17+j*2))*.42+abs(sin(t*43+j*4))*.19+sin(t*91+j)*.06;
        jitter=jitter*.88+rand()*1.55-.76;
        let y=r(H*(.78+j*.036-height*d*(.55+ridges)+.012*sin(t*32+j))+jitter*.62);
        if(y<end){
          box(x,y,1,Math.ceil(end-y),c);
          if(prev>y && j<3)box(x,y,1,Math.min(end-y,rand()*6),b);
          if(tree && rand()<.46)pine(x,y+2,tree*(.23+rand())*d,c);
        }
        prev=y;
      }
    });
    for(let i=0;i<14;i++){
      let t=rand()*.195;
      pine(W*(1-t),H*1.025,H*(.33-t)*(.49+rand()*.55),'#140e37','#3b2464');
    }
    for(let i=0;i<8;i++)pine(W*rand()*.12,H*.92,rand()*H*.23+32,'#191141');
  }
  function cliff(){
    let edge=rx+12*scale;
    for(let x=0;x<edge+1;x++){
      let y=ry+Math.min(0,(x-edge*.73)*.097)+sin(x/12)*.8;
      box(x,y,1,H-y,'#100c2a');
      box(x,y,1,rand()*6+3,'#4e2873');
      box(x,y,1,rand()*2+2,'#a54b9a');
      box(x,y,1,1,'#f484a6');
      if(x<rx-9*scale){
        let h=rand()**3*8;
        box(x,y-h,1,h+1,pick(['#28164f','#432768','#733475']));
        if(rand()<.17)box(x,y-h,2,1,pick(['#ff7f8c','#fdab8b','#ed66b0']));
      }
    }
    for(let i=0;i<23;i++){
      let x=rand()*edge, a=rand()*12+3;
      box(x,ry+8,a,rand()*21+4,'#241546');
      box(x,ry+5,a,rand()*11+5,'#321c54');
      box(x,ry+6,a*.65,rand()*7+2,'#482467');
    }
    for(let i=0;i<60;i++){
      let x=rand()*edge,y=ry+11+rand()*(H-ry);
      box(x,y,rand()*7+1,rand()*8+1,'#110d2bc0');
    }
    for(let side of [0,1]){
      let sign=side?-1:1;
      for(let x=0;x<W*.37;x++){
        let bottom=H-((1-x/(W*.37))**2)*H*(side?.113:.04);
        let y=bottom-rand()**3*9;
        box(side*W+sign*x,y,1,H-y,'#0b0924');
        if(rand()<.13)box(side*W+sign*x,y,2,2,pick(['#914182','#512572','#412055']));
      }
    }
    lights=Array.from({length:45},()=>[rand()*W,H*(.72+rand()*.28),rand()*6]);
  }
  function robot(t){
    ctx.save();ctx.translate(rx,ry);ctx.scale(scale,scale);
    const out='#130e32',white='#fff4db', blue='#8584c9', light='#d5cdef',deep='#504b92';
    function rect(x,y,w,h,c,b=1){
      box(x+b,y,w-b*2,h,c);box(x,y+b,w,h-2*b,c);
    }
    // Boots and legs
    for(let i=0;i<2;i++){
      const off=i*8;
      rect(4+off,-4,9,12,out);
      box(6+off,-2,5,6,blue);box(7+off,-2,4,3,white);
      rect(5+off,3,11,7,out,2);rect(6+off,4,9,4,light);
      box(8+off,4,6,2,white);box(7+off,7,7,1,deep);
    }
    rect(-10,-17,21,18,out,3);rect(-8,-16,17,15,blue,2);
    rect(-3,-15,12,13,light,2);box(3,-12,6,7,white);
    box(4,-10,4,3,deep);box(5,-10,2,2,'#6effff');
    rect(-12,-13,10,13,out,2);rect(-10,-12,7,10,blue,2);
    box(-9,-10,5,3,white);box(-8,-5,5,2,deep);
    for(let i=0;i<33;i++){
      let y=-16+sin(i*.22+t*2)*i*.098+i*.115;
      box(-8-i,y,1,6-i/11,out);box(-8-i,y+1,1,4-i/11,'#ea416f');
      box(-8-i,y+1,1,1,'#ff9067');
    }
    rect(-11,-18,22,6,out);rect(-10,-17,20,4,'#e73765');box(-6,-16,16,2,'#ff835a');
    ctx.translate(0,r(sin(t*2)*.7));
    box(-2,-48,3,12,out);box(-1,-47,1,11,blue);
    disk(-1,-48,3,3,out);disk(-1,-48,2,2,'#ff906d');box(-2,-49,3,2,'#fff0a6');glow(-1,-48,7,'#ffac5e88');
    rect(-16,-41,34,26,out,5);rect(-14,-39,30,22,blue,4);
    rect(-11,-39,27,20,light,3);rect(-9,-39,25,17,white,3);
    box(-11,-36,6,1,'#ffffff');box(-9,-38,15,1,'#ffffff');
    rect(-7,-36,24,18,deep,4);rect(-6,-35,23,16,out,3);
    rect(-4,-34,19,13,'#191842',2);box(-3,-33,9,1,'#353065');
    rect(-18,-33,8,12,out,2);rect(-16,-32,5,9,blue);box(-15,-31,4,5,light);
    box(-14,-29,2,4,deep);
    for(let x of [0,10]){
      let blink=t%4.7>4.52;
      glow(x+1,-27,5,'#58f7ff44');
      rect(x,blink?-26:-30,3,blink?2:7,'#53ffff');if(!blink)box(x+1,-29,1,4,'#ddffff');
    }
    ctx.restore();
  }
  function resize(){
    H=window.innerWidth/innerHeight<.8?400:360;
    W=r(H*innerWidth/innerHeight);
    canvas.width=layer.width=W;canvas.height=layer.height=H;
    ctx=layer.getContext('2d');seed=229;
    scale=1;
    rx=r(W*(W<320?.255:.205));ry=r(H*.867);
    sky();clouds();land();cliff();draw(0);
  }
  function draw(ms){
    const t=ms/1000;
    ctx=screen;screen.drawImage(layer,0,0);
    for(let [x,y,k,s,c] of stars){
      ctx.globalAlpha=.5+.5*sin(t*1.4+k);spark(x,y,s,c);
    }
    ctx.globalAlpha=1;
    let m=t%11;
    if(m<1.5 && m>0){
      for(let i=0;i<30;i++){
        ctx.globalAlpha=sin(Math.PI*m/1.5)*(1-i/30);
        box(W*.48-m*83+i, H*.03+m*35-.42*i,1,1,'#ffe7b3');
      }
    }
    ctx.globalAlpha=1;robot(t);
    for(let [x,y,f] of lights){
      let a=x+3*sin(t+f),b=y+2*cos(t+f);
      ctx.globalAlpha=.55+.45*sin(t*1.6+f);
      glow(a,b,5,'#ff9f4166');box(a,b,1,1,'#ffea91');
    }
    ctx.globalAlpha=1;
  }
  function tick(t){
    if(t-last>62){ draw(t); last=t; }
    frame=requestAnimationFrame(tick);
  }
  window.addEventListener('resize',resize);resize();
  return {motion(on){
    freeze=!on;cancelAnimationFrame(frame);
    if(!freeze)frame=requestAnimationFrame(tick);else draw(0);
  }};
})();
