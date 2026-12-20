const LocalFX = (() => {
  const TAU=Math.PI*2;
  const clampTo=(v,a,b)=>Math.max(a,Math.min(v,b));
  const mod=(v,n)=>((v%n)+n)%n;
  let state;
  function reset(){
    state={level:-1,prevX:0,prevY:0,ground:false,platform:null,velocity:0,rain:0,rainSeen:false,
      cart:null,vine:null,vineHint:false,cartHint:false,waves:[],drumCooldown:0};
  }
  function startLevel(L,p){
    reset();state.level=L.id;state.prevX=p.x;state.prevY=p.y;state.velocity=p.v;state.ground=p.ground;state.platform=p.platform;
    if(L.id===1){let start=Math.round(L.width*.30),end=Math.round(L.width*.55);
      state.cart={start,end,x:start,y:451,speed:0,rolling:false,kind:'ride',w:114};}
  }
  function cartHeight(a){return 451-55*clampTo((a.x-a.start)/(a.end-a.start),0,1);}
  function updateCart(dt,p){
    const a=state.cart,oldX=a.x,oldY=a.y;
    if(!state.cartHint&&p.x>a.start-270&&p.x<a.start+67){info('Pule no carrinho para atravessar a feira!',2.6);state.cartHint=true;}
    const wasRiding=state.platform===a&&Math.abs(p.x-oldX)<72&&Math.abs(state.prevY-oldY)<5;
    if(wasRiding&&p.dy>=0)a.rolling=true;
    if(a.rolling){a.speed=Math.min(205,a.speed+dt*130);a.x=Math.min(a.end,a.x+dt*a.speed);a.y=cartHeight(a);if(a.x>=a.end){a.speed=0;a.rolling=false;}}
    const within=Math.abs(p.x-a.x)<a.w/2+8;
    const landing=within&&p.dy>=0&&state.prevY<=oldY+3&&p.y>=a.y-1;
    if(landing){
      if(wasRiding)p.x+=a.x-oldX;
      p.y=a.y;p.dy=0;p.ground=true;p.jumps=0;p.grace=.115;p.platform=a;
      if(!wasRiding){a.rolling=a.x<a.end;Sfx.play('click');sparkle(p.x,p.y+3,'#f7c879',4);}
    }
    if(p.x<a.start-420&&a.x>a.start+80){a.x=a.start;a.y=451;a.speed=0;a.rolling=false;}
  }
  const vineBase=i=>565+i*485;
  const vineLen=i=>274+mod(i*37,145);
  const vineTilt=(i,t)=>Math.sin(t*.9+i*1.72)*.22;
  function vinePoint(i,t,u){
    const bend=vineTilt(i,t),len=vineLen(i);
    return {x:vineBase(i)+Math.sin(bend)*len*u*u+Math.sin(u*Math.PI)*9,y:35+len*u};
  }
  function updateVines(dt,t,p,L){
    state.vine=null;
    const n=Math.round((p.x-565)/485);
    if(n<0||vineBase(n)>L.width-330)return;
    if(!state.vineHint&&p.x>vineBase(0)-295){info('Segure ↑ perto do cipó para subir',3);state.vineHint=true;}
    if(p.ground||!down('ArrowUp','KeyW','Space'))return;
    const u=(p.y-53-35)/vineLen(n);if(u<.14||u>1.08)return;
    const v=vinePoint(n,t,Math.min(1,u)),distance=v.x-p.x;
    if(Math.abs(distance)>46)return;
    state.vine=n;
    p.x+=distance*Math.min(1,dt*3.6);
    // The main step applies gravity first. Reverse its contribution and ease toward climbing speed.
    if(p.dy>=-100)p.dy=Math.max(-100,Math.min(p.dy-1850*dt,100)-dt*520);
  }
  const current=x=>Math.sin(x/525+.35)*.72+Math.sin(x/1130+.78)*.28;
  function addWave(kind,p,t){
    state.waves.push({kind,x:p.x,y:p.y,t});
    if(state.waves.length>12)state.waves.shift();
  }
  function step(dt,t,L,p){
    if(!L||!p||dt<=0)return;
    if(!state||state.level!==L.id)startLevel(L,p);
    const teleported=Math.abs(p.x-state.prevX)>180||Math.abs(p.y-state.prevY)>230;
    if(teleported){state.ground=p.ground;state.platform=p.platform;state.velocity=p.v;state.prevY=p.y;}
    const progress=p.x/L.width;
    if(L.id===0){
      const wet=progress>=.55&&progress<=.80;
      state.rain=clampTo(state.rain+(wet?1:-1)*dt*.95,0,1);
      if(wet&&!state.rainSeen){info('Toró! A madeira ficou escorregadia.',3);state.rainSeen=true;}
      const dir=+down('ArrowRight','KeyD')-down('ArrowLeft','KeyA');
      if(wet&&p.ground&&(!dir||Math.sign(state.velocity)!==dir))p.v+=(state.velocity-p.v)*state.rain*.70;
    }
    if(L.id===1)updateCart(dt,p);
    if(L.id===2&&p.y>404){let strength=current(p.x)*clampTo((p.y-404)/170,0,1);p.x=clampTo(p.x+strength*dt*37,25,L.width-30);}
    if(L.id===5)updateVines(dt,t,p,L);
    if(L.id===6&&state.ground&&state.platform?.kind==='leaf'&&!p.ground&&p.jumps===1&&p.dy< -570){
      p.dy-=94;addWave('leaf',{x:p.x,y:state.prevY},t);sparkle(p.x,state.prevY,'#adebc6',8);
    }
    if(L.id===8){
      state.drumCooldown=Math.max(0,state.drumCooldown-dt);
      if(!state.ground&&p.ground&&p.platform?.kind==='drum'&&state.drumCooldown<=0){
        state.drumCooldown=.22;addWave('drum',p,t);sparkle(p.x,p.y-6,'#ffd681',9);Sfx.play('stomp');
      }
    }
    state.waves=state.waves.filter(a=>t-a.t<.85);
    state.prevX=p.x;state.prevY=p.y;state.ground=p.ground;state.platform=p.platform;state.velocity=p.v;
  }
  function line(c,pts,fg,width){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.strokeStyle=fg;c.lineWidth=width;c.stroke();}
  function ellipse(c,x,y,w,h,fill,stroke,width,rot=0){c.beginPath();c.ellipse(x,y,w,h,rot,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
  function box(c,x,y,w,h,rad,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,rad);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}}
  function rain(c,cam,t){
    if(state.rain<.01)return;
    c.globalAlpha=state.rain;c.fillStyle='#547e982b';c.fillRect(0,0,1280,720);
    for(let j=0;j<2;j++){c.beginPath();
      for(let i=0;i<(j?52:83);i++){let x=mod(i*173-t*(105+40*j)-cam*(.15+j*.1),1354)-30,y=mod(i*127+t*(560+j*240),754)-25;c.moveTo(x,y);c.lineTo(x-3-j*2,y+12+j*7);}
      c.strokeStyle=j?'#c5e5e981':'#bad6dc59';c.lineWidth=j?1.8:1.1;c.stroke();}
  }
  function cart(c,a,cam,t){
    if(cam>a.end+110||cam+1280<a.start-95)return;
    const left=Math.max(cam-20,a.start-61),right=Math.min(cam+1300,a.end+61);
    const height=x=>451-55*clampTo((x-a.start)/(a.end-a.start),0,1)+39;
    for(let x=Math.ceil(left/83)*83;x<right;x+=83){const yy=height(x);line(c,[x-cam,yy+1,x-cam-6,yy+15], '#6e6962',4);}
    line(c,[left-cam,height(left),right-cam,height(right)],'#536368',5);line(c,[left-cam,height(left)-2,right-cam,height(right)-2],'#c2ab81',2);
    let x=a.x-cam;if(x< -85||x>1365)return;c.save();c.translate(x,a.y);
    for(let wx of [-37,37]){ellipse(c,wx,30,10,10,'#4e5557','#373e46',2);ellipse(c,wx,30,5,5,'#ddb371','#624e43',2);
      for(let j=0;j<3;j++){let rot=(a.x-a.start)/10+j*TAU/3;line(c,[wx,30,wx+Math.cos(rot)*7,30+Math.sin(rot)*7],'#a98e70',1.7);}}
    box(c,-53,4,106,22,5,'#c08350','#674b40');box(c,-58,-1,116,9,4,'#e6b779','#6d4e42');
    line(c,[-46,12,46,12],'#9f6747',2);box(c,-18,11,36,11,2,'#f4d796');c.fillStyle='#785547';c.textAlign='center';c.font='bold 8px Arial';c.fillText('FEIRA',0,19);
    for(let j of [-1,1]){line(c,[j*47,2,j*47,-14,j*52,-17],'#654f43',3);ellipse(c,j*52,-17,3,3,'#ffc98d');}c.restore();
  }
  function currents(c,cam,t){
    for(let i=Math.floor((cam-150)/165);i<Math.ceil((cam+1300)/165);i++){
      const base=i*165,dir=Math.sign(current(base))||1;
      for(let j=0;j<2;j++){const q=mod(t*.50+i*.23+j*.47,1),x=base-cam+dir*(q-.5)*88,y=543+mod(i*35+j*91,101);c.globalAlpha=Math.sin(q*Math.PI)*.5;
        line(c,[x-dir*24,y+2,x-dir*9,y-1,x+dir*7,y], '#fff2c5',2);line(c,[x+dir*3,y-3,x+dir*9,y,x+dir*3,y+4],'#fff2c5',1.8);}}
  }
  function vines(c,cam,t,L){
    for(let i=Math.max(0,Math.floor((cam-690)/485));vineBase(i)<cam+1410&&vineBase(i)<L.width-330;i++){
      const hold=i===state.vine;c.beginPath();let first=vinePoint(i,t,0);c.moveTo(first.x-cam,-10);
      for(let j=0;j<=14;j++){let a=vinePoint(i,t,j/14);c.lineTo(a.x-cam,a.y);}
      c.strokeStyle='#315c49';c.lineWidth=hold?9:7;c.stroke();c.strokeStyle=hold?'#daed7c':'#9cad63';c.lineWidth=3;c.stroke();
      for(let j=2;j<=12;j+=2){let u=j/14,pt=vinePoint(i,t,u),dir=j%4?-1:1;ellipse(c,pt.x-cam+dir*5,pt.y-3,8,3.5,hold?'#cae782':'#7da65d','#527e51',1,dir*-.45);}
      let end=vinePoint(i,t,1);ellipse(c,end.x-cam,end.y,4,5,'#bd9b5e','#6c6e47',1.5);
    }
  }
  function waves(c,t,cam){
    state.waves.forEach(a=>{let q=clampTo((t-a.t)/.85,0,1),x=a.x-cam,y=a.y;
      c.globalAlpha=(1-q)*.95;const bright=a.kind==='leaf'?'#c4ffdf':'#ffe18a';
      ellipse(c,x,y,10+q*81,3+q*11,null,bright,2.5);
      for(let j=0;j<7;j++){let ang=-Math.PI*(.13+j*.125),rr=(a.kind==='leaf'?46:60)*q,xx=x+Math.cos(ang)*rr,yy=y+Math.sin(ang)*rr+q*q*15;
        if(a.kind==='drum'){line(c,[xx-1,yy+3,xx+1,yy-4,xx+4,yy-3],j%2?'#ffe198':'#acdeec',2);ellipse(c,xx-2,yy+3,2.5,1.8,bright);}
        else ellipse(c,xx,yy,2+q,2,bright);}
    });
  }
  function draw(c,t,L,p,cam){
    if(!L||!p)return;if(!state||state.level!==L.id)startLevel(L,p);
    c.save();c.lineCap='round';c.lineJoin='round';
    if(L.id===0)rain(c,cam,t);if(L.id===1)cart(c,state.cart,cam,t);if(L.id===2)currents(c,cam,t);
    if(L.id===5)vines(c,cam,t,L);if(L.id===6||L.id===8)waves(c,t,cam);c.restore();
  }
  return {step,draw,reset};
})();
