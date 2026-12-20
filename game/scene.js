const Scene = (() => {
  const W=1600, H=720, TAU=Math.PI*2, ink='#173849', cream='#fff0b7';
  const paths=new Map();
  const palettes=[
    ['#37aee4','#92e5eb','#fff0b0','#94ced0','#469fa3','#319a94','#75e2d0','#268ba7'],
    ['#48bdd3','#bdece2','#ffe6a6','#a5d1bf','#6ba9a0','#3d9288','#85cfc0','#427f94'],
    ['#44abcf','#9cdddf','#fee7a4','#8bbeb0','#428e89','#277c73','#dfb574','#a56344'],
    ['#62dbd7','#279bb6','#124d79','#248da7','#177b98','#206080','#187694','#163c64'],
    ['#78619d','#ee9d89','#ffd39a','#bf94a0','#8a7991','#655e7b','#de9d8d','#665576'],
    ['#63c7a9','#b8e4a4','#fae5a3','#86c6a5','#4c9d83','#2d7965','#5aa593','#2b6e67'],
    ['#151c4c','#484881','#c094af','#646798','#454e83','#314473','#666d9f','#274569'],
    ['#4dc6c9','#428cb1','#394e88','#5ca4b0','#498396','#426e93','#407b9e','#314674'],
    ['#372b69','#98548b','#ffb088','#a77b9d','#806b96','#5f517b','#946e92','#554778'],
    ['#392340','#81364c','#e38362','#9c5861','#733d58','#512f49','#a34c4a','#532a44'],
    ['#4caee4','#a6edf1','#ffe6aa','#9acfb3','#53ac98','#23866c','#6bdab8','#238b9c'],
    ['#30285a','#545184','#8aa7b3','#6a7097','#4e5884','#3b456b','#5d79aa','#283d69']
  ];
  const color=(c,v)=>{c.fillStyle=v;};
  function rect(c,x,y,w,h,f){color(c,f);c.fillRect(x,y,w,h);}
  function grad(c,y,b,stops){const g=c.createLinearGradient(0,y,0,b);stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g;}
  function paint(c,p,f,s,l){if(f){color(c,f);p?c.fill(p):c.fill();}if(s){c.strokeStyle=s;c.lineWidth=l||2;p?c.stroke(p):c.stroke();}}
  function path(c,d,f,s,l){let p=paths.get(d);if(!p){p=new Path2D(d);if(paths.size<600)paths.set(d,p);}paint(c,p,f,s,l);}
  function shape(c,arr,f,s,l){c.beginPath();c.moveTo(arr[0],arr[1]);for(let i=2;i<arr.length;i+=2)c.lineTo(arr[i],arr[i+1]);if(f)c.closePath();paint(c,null,f,s,l);}
  function oval(c,x,y,rx,ry,f,s,l,rot=0){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);paint(c,null,f,s,l);}
  function box(c,x,y,w,h,r,f,s,l){if(w<=0||h<=0)return;c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));paint(c,null,f,s,l);}
  function place(c,x,y,k,fn,ang=0){c.save();c.translate(x,y);c.scale(k,k);c.rotate(ang);fn();c.restore();}
  function r(i){const a=Math.sin(i*43.72+85.61)*25471.252;return a-Math.floor(a);}
  function label(c,str,x,y,n,fg){c.fillStyle=fg;c.font='bold '+n+'px Georgia,serif';c.textBaseline='middle';c.textAlign='center';c.fillText(str,x,y);}
  function arch(c,x,y,w,h,f,edge){c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+w*.5);c.arc(x+w*.5,y+w*.5,w*.5,Math.PI,TAU);c.lineTo(x+w,y+h);c.closePath();paint(c,null,f,edge,edge?2:0);}
  function fern(c,x,y,k,a,b){place(c,x,y,k,()=>{for(let i=-3;i<=3;i++){c.save();c.rotate(i*.30);path(c,'M0 0 Q-18 -24 -3 -54 Q13 -38 10 -25 L6 -27 L8 -19 L4 -20 Q5 -8 0 0Z',i%2?a:b);path(c,'M0 0Q4 -28 -2 -48',null,b,1.5);c.restore();}});}
  function palm(c,x,y,k,a,b,trunk,fruit=false){place(c,x,y,k,()=>{
    path(c,'M-12 0 Q14 -78 -9 -150 L-2 -154 Q33 -77 8 0Z',trunk);
    for(let i=0;i<8;i++){let q=i/8;shape(c,[1+Math.sin(q*3)*9,-12-i*15,9+Math.sin(q*3)*9,-14-i*15],null,'#ffffff38',2);}
    for(let j=0;j<8;j++){c.save();c.translate(-5,-150);if(j%2)c.scale(-1,1);c.rotate(-.65+Math.floor(j/2)*.48);
      path(c,'M0 0 Q-45 -66 -105 -24 Q-92 -31 -80 -26 L-77 -34 L-74 -27 L-62 -30 L-60 -39 L-56 -28 L-42 -23 L-43 -34 L-36 -20 Q-18 -14 0 0Z',j<4?b:a);
      path(c,'M-2 -1Q-57 -48 -99 -26',null,'#e4f6b245',1.6);c.restore();}
    if(fruit)for(let i=0;i<7;i++)oval(c,-15+i%3*8,-143+Math.floor(i/3)*8,6,8,i%2?'#f7b43e':'#df8030','#815139',1);
  });}
  function theater(c,x,y,k){place(c,x,y,k,()=>{
    const salmon='#de9277',shadow='#775765',trim='#f5d9ae',roof='#4c8588';
    box(c,-144,-96,288,94,2,salmon,shadow,3);
    for(let j=0;j<2;j++)for(let i=-6;i<=6;i++){const xx=i*21-6,yy=-82+41*j;arch(c,xx,yy,13,29,shadow,trim);rect(c,xx+5,yy+7,2,21,'#d8ad91');}
    box(c,-68,-145,136,75,3,salmon,shadow,3);for(let i=-3;i<=3;i++)arch(c,i*17-5,-134,10,35,shadow,trim);
    path(c,'M-54 -147Q-56 -186 -33 -204Q-21 -216 0 -218Q29 -215 44 -190Q56 -167 54 -147Z',roof,shadow,3);
    c.save();c.clip(new Path2D('M-54 -147Q-56 -186 -33 -204Q-21 -216 0 -218Q29 -215 44 -190Q56 -167 54 -147Z'));
    for(let i=-4;i<=4;i++)for(let j=0;j<6;j++){const xx=i*20+(j%2)*10,yy=-219+j*14;shape(c,[xx,yy-10,xx+10,yy,xx,yy+10,xx-10,yy],['#ecbd55','#468c87','#427a9c'][(Math.abs(i)+j)%3],'#efd99d',1.2);}c.restore();
    for(const [x0,y0,w0] of [[-61,-151,122],[-73,-145,146],[-150,-98,300],[-149,-53,298],[-151,-9,302]]){box(c,x0,y0,w0,7,2,trim,shadow,1);}
    box(c,-4,-230,8,15,1,trim,shadow,2);oval(c,0,-233,5,6,'#edbf5c',shadow,1.5);
    for(let i=-2;i<=2;i++){rect(c,i*20-4,-71,8,62,trim);rect(c,i*20+2,-71,3,62,'#c39478');}
    shape(c,[-57,-70,0,-108,57,-70],salmon,trim,6);oval(c,0,-84,7,8,roof,trim,3);
    for(let j=0;j<3;j++)rect(c,-63-j*5,-7+j*3,126+j*10,4,trim);
  });}
  function riverboat(c,x,y,k){place(c,x,y,k,()=>{
    oval(c,0,8,109,7,'#e6eab854');path(c,'M-111 -18 L114 -18 Q101 10 69 12 L-77 12 Q-96 5 -111 -18Z','#395763','#244956',2);
    path(c,'M-104 -13H107L101 -6H-99Z','#d86c50');box(c,-77,-56,157,38,3,'#f1d3a1','#496578',2);
    for(let j=0;j<7;j++){box(c,-67+20*j,-49,13,17,3,'#4d838d');rect(c,-62+20*j,-47,3,13,'#a4cdca');}
    box(c,-88,-63,179,7,3,'#ad5b56');box(c,-47,-83,81,19,2,'#f5ddba','#68817f',2);for(let i=0;i<4;i++)rect(c,-40+i*17,-79,12,10,'#537d88');
    box(c,-54,-88,99,6,2,'#52767c');rect(c,60,-89,3,27,'#5b6969');shape(c,[63,-88,84,-83,63,-77],'#cf6554');
  });}
  function market(c,x,y,k){place(c,x,y,k,()=>{
    for(let i=-3;i<=3;i++){const xx=i*49;box(c,xx-25,-82,50,79,0,'#cd9376','#696c75',2);arch(c,xx-15,-64,30,59,'#658384','#f5d5a2');shape(c,[xx-30,-81,xx,-103,xx+30,-81],'#6c8e85','#507978',2);}
    shape(c,[-81,-84,0,-167,81,-84],'#b7c7a2','#547b73',5);
    shape(c,[-63,-87,0,-149,63,-87],'#e2c096','#688d82',3);oval(c,0,-107,16,16,'#749391','#f4dead',3);
    for(let i=0;i<8;i++){const a=i*TAU/8;shape(c,[0,-107,Math.cos(a)*14,-107+Math.sin(a)*14],null,'#d5cfae',2);}
    for(let i=-3;i<=3;i++){rect(c,i*49-21,-73,4,73,'#799780');shape(c,[i*49-27,-63,i*49+11,-63,i*49+22,-48,i*49-36,-48],i%2?'#de947a':'#e4b16b','#9c8972',1.5);}
  });}
  function bridge(c,x,y,k){place(c,x,y,k,()=>{
    for(let t of [-95,95]){shape(c,[t-7,0,t-2,-160,t+2,-160,t+9,0],'#658f91');for(let j=1;j<9;j++){for(let s of [-1,1])shape(c,[t,-155+j*5,t+j*16*s,-28],null,'#c1cbb8',2);}}
    rect(c,-330,-28,660,9,'#789396');for(let i=-3;i<=3;i++)rect(c,i*90,-21,7,29,'#79999a');
  });}
  function mangrove(c,x,y,k,a,b){place(c,x,y,k,()=>{
    path(c,'M-50 0Q-16 -45 -13 -91Q-14 -124 -52 -161Q-23 -144 -13 -125Q-19 -158 -7 -191Q-8 -140 1 -119Q24 -155 57 -170Q22 -139 10 -105Q5 -62 42 -6Q10 -22 -1 -54Q4 -18 12 2Q-7 -18 -11 -39Q-22 -17 -50 0Z',a);
    for(let i=0;i<15;i++){const xx=(r(i+10)-.5)*145,yy=-162-r(i+23)*34+Math.abs(xx)*.24;oval(c,xx,yy,25+r(i+41)*17,14+r(i+70)*10,i%3?a:b);}
    for(let j=0;j<3;j++){let xx=j*38-38;c.beginPath();c.moveTo(xx,-146);c.bezierCurveTo(xx-16,-100,xx+23,-111,xx+16,-147);paint(c,null,null,a,2);}
  });}
  function crystal(c,x,y,k,colors,lean=0){place(c,x,y,k,()=>{
    path(c,'M-13 0L-16 -64L-6 -91L8 -78L15 -19L10 0Z',colors[0],colors[2],2);
    path(c,'M-6 -90L-5 -63L9 -70L8 -78Z',colors[1]);path(c,'M-16 -64L-5 -63L0 0H-12Z',colors[1]);
    path(c,'M-5 -63L9 -70L14 -19L8 0H0Z',colors[0]);path(c,'M-6 -89L-5 -63L0 -3M-5 -63L8 -69',null,colors[2],1.5);
  },lean);}
  function lily(c,x,y,k,blossom){place(c,x,y,k,()=>{
    path(c,'M0 6L-23 17C-115 19 -108 -22 -14 -24C83 -30 118 7 41 15L0 6Z','#497a75','#91cf9a',3);
    for(let j=0;j<9;j++){let q=j*.62+.4;shape(c,[0,5,Math.cos(q)*77,-4+Math.sin(q)*13],null,'#83af80',1.5);}
    path(c,'M-90 -5Q-86 -20 -53 -20M52 -19Q87 -15 93 -7',null,'#c2e2a1',3);
    if(blossom){for(let i=-3;i<=3;i++)place(c,-15,-12,1,()=>{path(c,'M0 0Q-10 -9 -5 -27Q8 -16 0 0Z',i%2?'#edaab9':'#ffe0ce','#c78dac',1);},i*.41);oval(c,-15,-13,7,4,'#ffe8a1');}
  });}
  function coral(c,x,y,k,a,b){place(c,x,y,k,()=>{
    path(c,'M0 0Q4 -32 0 -85M1 -29Q-24 -34 -26 -62M1 -50Q23 -53 30 -80M-14 -36Q-36 -36 -41 -50M18 -55Q14 -67 17 -73',null,a,9);
    path(c,'M-2 -3Q1 -35 -2 -83M-24 -54L-26 -62M28 -74L30 -80',null,b,3);
  });}
  function palace(c,x,y,k){place(c,x,y,k,()=>{
    const wall='#7199a3',trim='#93c1bf',dark='#416c86';
    for(let i=-2;i<=2;i++){let xx=i*53,yy=-100+(Math.abs(i)%2)*32;
      box(c,xx-22,yy,44,-yy,1,wall,dark,2);for(let j=0;j<2;j++)arch(c,xx-12+j*13,yy+11,10,30,dark,trim);
      pathAtDome(c,xx,yy,27,36,trim,dark);rect(c,xx-2,yy-55,4,23,trim);oval(c,xx,yy-55,4,4,'#b3d5b8');}
    box(c,-51,-54,102,54,2,wall,dark,2);for(let i=-1;i<=1;i++)arch(c,i*28-10,-45,20,43,dark,trim);
    for(let i=-3;i<=3;i++)box(c,-138+i*2,-3-i*2,276-i*4,4,1,trim);
  });}
  function pathAtDome(c,x,y,w,h,a,b){c.beginPath();c.moveTo(x-w,y);c.bezierCurveTo(x-w-4,y-h*.55,x-5,y-h*.67,x,y-h);c.bezierCurveTo(x+6,y-h*.61,x+w+4,y-h*.51,x+w,y);c.closePath();paint(c,null,a,b,2);}
  function stadium(c,x,y,k){place(c,x,y,k,()=>{
    for(let s of [-1,1]){c.save();c.scale(s,1);shape(c,[30,0,30,-70,260,-123,310,-107,309,0],'#715b7c','#594e74',3);
      for(let j=0;j<5;j++)shape(c,[38,-4-j*14,293,-47-j*15],null,j%2?'#c39398':'#a18498',7);
      for(let j=0;j<5;j++)for(let i=0;i<26;i++){const xx=43+i*9.7,yy=-8-j*14-(xx-38)*.17;
        oval(c,xx,yy,3.2,3.7,['#e1bb98','#d78d86','#97adba','#b29baa'][(i*7+j)%4]);}
      shape(c,[26,-69,254,-130,311,-112,311,-120,256,-141,25,-77],s===1?'#da7a78':'#7094b0');
      c.restore();}
    path(c,'M-40 0L-33 -106L-22 -114L-12 -94H12L22 -114L33 -106L40 0Z','#ba9b87','#785c7c',3);
    arch(c,-15,-66,30,69,'#675879','#e2baa2');oval(c,0,-87,11,11,'#d7b170','#f4c988',2);
    for(let i of [-1,1]){rect(c,i*207,-183,3,60,'#a98b98');shape(c,[i*207,-185,i*207+31,-178,i*207,-164],i===1?'#df877a':'#86b0cf');}
  });}
  function serpentGate(c,x,y,k){place(c,x,y,k,()=>{
    path(c,'M-189 0L-156 -42L-144 -97L-122 -80L-103 -166L-75 -204L-58 -183L-17 -223L17 -223L58 -183L75 -204L103 -166L122 -80L144 -97L156 -42L189 0Z','#684153','#4d304d',4);
    path(c,'M-107 0Q-102 -69 -64 -127L-36 -102L0 -119L36 -102L64 -127Q102 -69 107 0Z','#3f304d','#935b60',6);
    for(let side of [-1,1]){c.save();c.scale(side,1);
      path(c,'M17 -161L75 -181L57 -150L23 -143Z','#dc9467','#a76a63',4);
      path(c,'M44 -159L51 -173L50 -155Z','#5b3b50');path(c,'M44 -112L60 -117L55 -81Z','#d3a180');
      path(c,'M105 -159L91 -135L114 -115L110 -92M130 -77L123 -59L144 -36',null,'#ad6a65',4);c.restore();}
    shape(c,[-13,-131,0,-145,13,-131,0,-125],'#ad7669');
  });}
  function scenerySky(c,id,p){
    rect(c,0,0,1280,H,grad(c,0,505,p.slice(0,3)));
    if([3,7].includes(id)){for(let i=0;i<7;i++){let x=70+i*226;shape(c,[x,-4,x+43,-4,x-161,550,x-214,616],'#ddffdb16');}
      for(let i=0;i<26;i++)oval(c,(i*151)%1280,7+(i*37)%43,35+(i%4)*15,2,'#c1f4df55');
    }else if(id===11||id===9){for(let i=0;i<18;i++)oval(c,r(i+5)*1280,120+r(i+27)*230,32+r(i)*86,15+r(i+59)*27,'#d89cb80c');
    }else{const night=id===6||id===8,xx=id===4?936:1025,yy=id===4?283:(night?130:134),rr=night?48:59;
      oval(c,xx,yy,rr+31,rr+31,night?'#fae2c90a':'#fff7ba15');oval(c,xx,yy,rr+13,rr+13,night?'#fae2c915':'#fff4c82c');oval(c,xx,yy,rr,rr,night?'#f9dec1':'#fff2b6');
      if(night){for(let i=0;i<53;i++){let x=r(i+14)*1280,y=22+r(i+76)*261,s=1+r(i+16)*1.7;shape(c,[x,y-s*2,x+s*.5,y-s*.5,x+s*2,y,x+s*.5,y+s*.5,x,y+s*2,x-s*.5,y+s*.5,x-s*2,y,x-s*.5,y-s*.5],'#fff5cc9a');}}
    }
  }
  function mountains(c,base,amp,seed,fill){c.beginPath();c.moveTo(0,H);c.lineTo(0,base);let last=base;
    for(let i=0;i<16;i++){let end=i===15?base:base-(.15+r(seed+i)*.85)*amp;let x=i*100;c.bezierCurveTo(x+32,last,x+56,end,x+100,end);last=end;}
    c.lineTo(W,H);c.closePath();paint(c,null,fill);}
  function far(c,id,p){
    if(![3,7,9,11].includes(id)){
      for(let i=0;i<5;i++){const x=100+i*330,y=108+r(i+id)*132;
        place(c,x,y,.55+r(i+39)*.5,()=>{path(c,'M-96 7 Q-108 -5 -88 -13 Q-79 -31 -55 -23 Q-42 -64 -7 -48 Q18 -67 39 -36 Q67 -41 77 -19 Q110 -20 115 1 Q101 11 78 11 H-91Z',id===6?'#a8a2ca35':id===8||id===4?'#f4c4b065':'#fff7e6ab');});}
    }
    mountains(c,438,id===9||id===11?141:91,id+13,p[3]);mountains(c,465,id===9?153:98,id+51,p[4]);
    if([3,7].includes(id))for(let i=0;i<39;i++){let x=i*42,y=570+r(i+44)*49;place(c,x,y,.8+r(i+81)*.8,()=>{path(c,'M0 0Q-31 -69 -4 -146Q-15 -83 8 -66Q28 -117 20 -147Q54 -79 15 0Z',p[4]);});}
    if(id===5||id===4||id===6){for(let i=0;i<14;i++)mangrove(c,54+i*115,471,.60+r(i+18)*.47,p[4],p[3]);}
    if(id===11||id===9){for(let i=0;i<33;i++){let x=i*50,d=45+r(i+8)*100;shape(c,[x-38,-3,x+40,-3,x+8,d-21,x-1,d],p[4]);}}
  }
  function canopy(c,x,y,k,a,b){place(c,x,y,k,()=>{
    path(c,'M-62 0Q-13 -50 -13 -116L-17 -199L-56 -224L-16 -210L-11 -263L0 -246L8 -216L66 -259L20 -207Q5 -117 15 -64Q21 -33 62 -1L26 -7L1 -27L-10 -3L-11 -21Z',a);
    for(let i=0;i<24;i++){let xx=(r(i+6)-.5)*195, yy=-231-r(i+9)*48+Math.abs(xx)*.27;oval(c,xx,yy,23+r(i)*31,16+r(i+15)*15,i%4?a:b);}
    path(c,'M-62 -230Q-43 -170 -36 -219M27 -220Q59 -121 68 -230',null,b,3);
    fern(c,-2,-152,.36,b,a);
  });}
  function buildings(c,x,y,k){place(c,x,y,k,()=>{
    for(let i=0;i<6;i++){let xx=i*33,yy=-47-r(i+11)*25;
      rect(c,xx,yy,31,-yy,['#d9b990','#c99384','#c7b4a0'][i%3]);
      shape(c,[xx-3,yy,xx+14,yy-15,xx+34,yy],'#917f80');for(let j=0;j<2;j++)arch(c,xx+5+j*12,yy+8,8,20,'#718888','#dbc6a2');
    }});}
  function mid(c,id,p){
    const base=480,under=id===3||id===7;
    if(under){mountains(c,570,66,id,p[5]);if(id===7){palace(c,321,534,.60);palace(c,882,534,1.31);palace(c,1313,517,.75);}
      else {for(let i=0;i<10;i++){let x=66+i*163,y=503+r(i)*53;coral(c,x,y,.62+r(i+34)*.81,i%2?'#407993':'#548e93','#79b3ab');}
        place(c,785,535,1.2,()=>{path(c,'M-120 -29L25 -21L89 -45L68 -6L-76 4Z','#57727b','#406477',3);for(let i=-2;i<=2;i++)shape(c,[i*24,-19+i,i*24+8,-39+i*4],null,'#687f7e',6);
          path(c,'M-12 -24L-27 -125M-72 -72L10 -78',null,'#54707b',6);path(c,'M-24 -119Q-29 -89 -63 -80L-27 -80Z','#88a49d');});}}
    else if(id===9||id===11){
      mountains(c,522,84,id+21,p[5]);
      if(id===9){serpentGate(c,790,525,1.24);for(let i=0;i<9;i++){const x=40+i*182;if(x<560||x>1008)shape(c,[x-40,544,x-25,459,x,403-r(i)*54,x+29,459,x+55,544],i%2?'#694252':'#80505a');}}
      else {for(let i=0;i<16;i++){let x=67+i*96,y=509+18*r(i+2);for(let j=0;j<3;j++){crystal(c,x+j*13,y,.4+r(i*3+j)*1.2,['#6c8fae','#82b6bb','#a0cbce'],(j-1)*.29);}}}
    }else{
      if(id===0){buildings(c,27,457,.93);theater(c,784,457,1.11);buildings(c,1028,460,.86);palm(c,991,466,.65,p[4],p[5],p[5]);}
      if(id===1){buildings(c,133,459,.98);market(c,725,466,1.17);market(c,1331,457,.6);}
      if(id===2){bridge(c,770,471,1.46);palm(c,191,467,.82,p[4],p[5],p[5]);}
      if(id===4||id===5||id===6){for(let i=0;i<7;i++){let xx=90+i*244,y=487;
        if(id===5)canopy(c,xx,y,.68+r(i+25)*.69,i%2?'#377d69':'#428772',p[4]);else mangrove(c,xx,y,.58+r(i+20)*.58,p[5],p[4]);}
        if(id===6)for(let i=0;i<22;i++)oval(c,30+r(i+18)*1540,369+r(i+53)*92,2+r(i)*2,2,'#e8e2989c');}
      if(id===8){stadium(c,729,481,1.2);stadium(c,1425,476,.67);}
      if(id===10){for(let i=0;i<12;i++)palm(c,70+136*i,474,.41+r(i+20)*.7,p[4],p[5],p[5],true);}
      for(let i=0;i<57;i++){let x=(i+.5)*W/57;oval(c,x,472,28+r(i+10)*13,9+r(i+8)*13,p[5]);}
    }
    const y=under?566:(id===9||id===11?522:base);
    rect(c,0,y,W,H-y,grad(c,y,H,[p[6],p[7]]));
    if(id===2){path(c,'M0 482 Q277 486 399 514Q574 549 874 528Q1130 503 1400 509Q1533 509 1600 482L1600 720H0Z','#386e78');
      path(c,'M0 482 Q277 486 399 514Q574 549 874 528Q1130 503 1400 509Q1533 509 1600 482',null,'#e3ca94',3);}
    for(let i=0;i<142;i++){let xx=r(i+17)*W,yy=y+6+r(i+159)*(H-y-7),ww=7+r(i+7)*59;
      box(c,xx,yy,ww,1+r(i+3)*2,2,id===9?'#f69b643f':under?'#93cec32c':'#f3f6d65c');}
    if(id===1){fruitStand(c,406,474,.88,'TUCUMÃ',['#e5c49c','#cb8a79']);fruitStand(c,1008,477,.75,'AÇAÍ',['#d7c8a5','#93aea0']);}
    if(id===2)canoe(c,460,517,.65);
    if(id===4){floodHouse(c,720,504,.82);canoe(c,803,510,.52);}
    if(id===5){for(let i=0;i<7;i++)flower(c,129+i*196,493,.65,'#eeb775');}
    if(id===8){spectacle(c,423,484,.91,-1);spectacle(c,1010,487,.91,1);}
    if(id===9){for(let i=0;i<14;i++){let xx=9+i*118,yy=544+49*r(i+12);
      shape(c,[xx,yy,xx+41,yy-6,xx+53,yy-4,xx+85,yy-11],null,'#d9896c',1.7);}}
    if(id===0)riverboat(c,354,507,.72);
    if(id===1){riverboat(c,1135,506,.65);riverboat(c,291,527,.74);}
    if(id===2)riverboat(c,1193,498,.48);
    if(id===4||id===6||id===10){for(let i=0;i<12;i++){let x=52+131*i; lily(c,x,504+r(i+36)*82,.25+r(i+4)*.47,id===6||i%4===0);}}
  }
  function fruitStand(c,x,y,k,sign,colors){place(c,x,y,k,()=>{
    const [a,b]=colors;
    for(const xx of [-55,48]){rect(c,xx,-79,6,84,'#756856');rect(c,xx+1,-78,2,78,'#c3a17a');}
    for(let i=0;i<8;i++){let xx=-65+i*16;shape(c,[xx+6,-84,xx+22,-84,xx+16,-62,xx,-62],i%2?a:b,'#a27f702e',1);
      box(c,xx,-65,16,11,4,i%2?a:b);}
    rect(c,-59,-21,118,22,'#ac7854');box(c,-63,-25,126,7,2,'#e2b481','#8b715b',1.5);
    for(let j=0;j<4;j++){let xx=-49+j*28;box(c,xx,-35,25,10,3,'#aa7b56','#80705c',1);
      for(let v=0;v<5;v++){let bx=xx+3+(v%3)*7+(v>2?3:0),by=-35-(v>2?4:0);oval(c,bx,by,4.3,3.9,['#c98050','#e7b356','#96a26b','#b58077'][j]);}}
    box(c,-28,-19,56,13,2,'#e9cea2');label(c,sign,0,-12,8,'#735b53');
  });}
  function canoe(c,x,y,k){place(c,x,y,k,()=>{
    path(c,'M-92 -12Q-46 0 87 -15Q69 7 8 9Q-62 12 -92 -12Z','#846859','#544e53',2);
    path(c,'M-84 -8Q-22 5 78 -10',null,'#d5aa74',2);
    oval(c,-5,-12,9,11,'#9d7967');oval(c,-5,-27,5.4,6.4,'#aa876b');oval(c,-5,-31,10,2.6,'#c1a071');
    shape(c,[1,-17,16,-9,33,11],null,'#6e6458',3);oval(c,34,14,3,8,'#997d5e',null,0,-.57);
  });}
  function flower(c,x,y,k,a){place(c,x,y,k,()=>{
    path(c,'M0 0Q7 -22 0 -53',null,'#427b69',3);for(let i=0;i<4;i++)place(c,2,-24-i*7,.85,()=>{
      path(c,'M0 0Q-9 3 -17 -9Q-8 -8 -6 -13Q-2 -8 0 0Z',i%2?a:'#ef9c72','#b27868',1);
    },i%2?1.55:0);});}
  function floodHouse(c,x,y,k){place(c,x,y,k,()=>{
    for(let i of [-43,-14,20,43])shape(c,[i,-14,i+2,10],null,'#636267',4);
    rect(c,-50,-53,97,41,'#b29583');rect(c,17,-45,20,32,'#766775');rect(c,-38,-45,25,19,'#678589');
    for(let i=0;i<5;i++)rect(c,-47+i*18,-52,1,37,'#8b7f79');
    shape(c,[-58,-48,-28,-79,35,-79,60,-48],'#856d76','#736573',2);for(let i=0;i<7;i++)shape(c,[-27+i*10,-76,-48+i*15,-52],null,'#aa8e8b',1.5);
    rect(c,-59,-14,115,5,'#8c796c');shape(c,[34,-9,53,9],null,'#a49680',3);
  });}
  function spectacle(c,x,y,k,flip){place(c,x,y,k,()=>{c.scale(flip,1);
    const light=flip===1,hide=light?'#d1bcb1':'#4c5373',trim=light?'#c67f82':'#809fbe';
    path(c,'M-54 -13Q-50 -57 -12 -65Q10 -84 39 -76L54 -87L52 -69L70 -53L65 -40L42 -41L33 -18L-34 -13Z',hide,'#625a70',2);
    path(c,'M36 -74Q50 -82 42 -99Q59 -87 53 -73L49 -67Z','#d4b899','#77677c',2);
    path(c,'M63 -43Q58 -39 50 -44',null,trim,3);oval(c,48,-60,3,2,'#645369');
    path(c,'M-55 -14Q-59 -37 -66 -42M-56 -14Q-21 -5 32 -18',null,trim,4);
    if(light)path(c,'M-10 -36Q-30 -51 -20 -56Q-14 -61 -9 -52Q-3 -63 3 -55Q10 -49 -10 -36Z',trim);
    else shape(c,[-9,-58,-6,-49,4,-49,-3,-43,0,-33,-9,-39,-17,-33,-15,-43,-23,-49,-13,-49],trim);
    box(c,-62,-11,119,11,3,'#927884');for(let xx of [-38,34])oval(c,xx,1,6,6,'#695d75');
  });}
  function near(c,id,p){
    if(id===3||id===7){for(let i=0;i<14;i++){let x=50+i*116, y=655+r(i)*50,k=.47+r(i+11)*.61;coral(c,x,y,k,i%3?'#466e83':'#847993',i%3?'#7aa9a8':'#d1a4ad');fern(c,x+32,y+3,k*.72,'#478486','#639c93');}}
    if(id===4||id===5){for(let i=0;i<5;i++){let x=105+i*367;if(id===4)mangrove(c,x,558,.65+r(i)*.35,'#545770','#6f657c');else canopy(c,x,563,.85+r(i+17)*.38,'#286b60','#3e8970');}}
    if(id===9||id===11){for(let i=0;i<18;i++){const x=30+i*92,y=655+r(i+2)*56;
      if(id===11){crystal(c,x,y,.55+r(i+9)*1.2,['#658fbd','#8babbc','#9cddd7'],(r(i)-.5)*.67);}
      else shape(c,[x-48,y,x-31,y-24,x+7,y-61,x+29,y-29,x+46,y],i%2?'#623b50':'#753d50','#61364b',3);}}
    if(id===1||id===8){for(let i=0;i<2;i++){let x=i*800; c.beginPath();c.moveTo(x,-7);c.quadraticCurveTo(x+400,179,x+800,-7);paint(c,null,null,id===1?'#567478':'#765879',3);
      for(let j=1;j<26;j++){let q=j/26,xx=x+800*q,yy=-7+372*q*(1-q);if(id===8){oval(c,xx,yy+3,3.4,4.5,j%3?'#f7d988':'#e79da2');}
        else shape(c,[xx-6,yy-1,xx+7,yy+1,xx+2,yy+15],['#e49b67','#96b6a1','#d88875'][j%3]);}}}
    if(id===10){palm(c,160,527,.88,'#569f72','#388b6c','#847c61',true);palm(c,1180,538,1.05,'#569f72','#388b6c','#847c61',true);}
    if(id===6)for(let i=0;i<6;i++)lily(c,121+i*248,612+r(i+47)*42,.51+r(i)*.38,true);
  }
  let active=-1, layers=null;
  function surface(w,h,draw){if(typeof OffscreenCanvas==='undefined')return null;
    const b=new OffscreenCanvas(w,h),g=b.getContext('2d');if(!g)return null;g.lineJoin='round';g.lineCap='round';draw(g);return b;}
  function back(c,id,cam,t,water){
    id=Number.isInteger(id)&&palettes[id]?id:0;const p=palettes[id];
    if(id!==active){active=id;layers=[surface(1280,H,g=>scenerySky(g,id,p)),...([far,mid,near].map(f=>surface(W,H,g=>f(g,id,p))))];}
    c.save();c.lineJoin='round';c.lineCap='round';
    if(layers[0])c.drawImage(layers[0],0,0);else scenerySky(c,id,p);
    [far,mid,near].forEach((fn,i)=>{const offset=((cam*[.085,.185,.32][i])%W+W)%W;
      for(let x=-offset;x<1280;x+=W){if(layers[i+1])c.drawImage(layers[i+1],x,0);else{c.save();c.translate(x,0);c.beginPath();c.rect(0,0,W,H);c.clip();fn(c,id,p);c.restore();}}
    });
    if(id===8)fireworks(c,cam,t);
    if(id===9&&water){rect(c,0,0,1280,H,grad(c,0,H,['#65e6cd38','#2e96b27a','#124c8299']));}
    c.restore();
  }
  function fireworks(c,cam,t){const colors=['#ffe69c','#f6a6a4','#99dbe3'];
    for(let j=0;j<4;j++){let time=(t*.41+j*.347)%1,age=Math.min(1,time*1.4);if(time>.73)continue;
      let xx=(220+j*381-cam*.07)%1540;if(xx<0)xx+=1540;const yy=96+(j%3)*42;
      c.globalAlpha=.76*(1-age);for(let i=0;i<16;i++){const a=i*TAU/16,s=age*(47+j*4),endX=xx+Math.cos(a)*s,endY=yy+Math.sin(a)*s+age*age*17;
        shape(c,[xx+Math.cos(a)*s*.76,yy+Math.sin(a)*s*.76+age*age*13,endX,endY],null,colors[j%3],2.4);oval(c,endX,endY,1.5,1.5,cream);}}c.globalAlpha=1;}
  const tileThemes=[
    ['#714342','#a56343','#c58a56','#37844f','#84ce4e','#d9ec79'],
    ['#825243','#b4774d','#d39659','#42845a','#91c75b','#e3e888'],
    ['#6b5854','#9e795a','#bd9c71','#3f8465','#78b874','#cbe8a3'],
    ['#315771','#4d7887','#70a1a0','#418995','#75c8b7','#c7ebc5'],
    ['#5b4148','#90634e','#b38359','#6e7648','#a5b760','#dfda87'],
    ['#5a483b','#996747','#bb8655','#277f51','#6bc052','#c6e979'],
    ['#40445b','#72677e','#938a92','#357975','#6abb90','#cde9a8'],
    ['#42496a','#6d7493','#979cb1','#497ca4','#7ebdc6','#d2eac9'],
    ['#683e59','#a65f65','#c98373','#467d73','#8bc391','#e5e5a4'],
    ['#442e40','#79505c','#a76a62','#824955','#be7565','#edb47f'],
    ['#81563e','#b7804d','#d9a55e','#398b51','#93cf4c','#e6ed85'],
    ['#38394e','#646482','#9799b5','#566d97','#96b7d4','#d6ecde']
  ];
  const spriteCache=new Map();
  function panel(c,w,h,theme,kind,seed){
    let [edge,base,light,low,top,shine]=theme;
    const board=kind==='box'||kind==='dock'||kind==='log'||kind==='sink';
    if(board){base='#99613e';light='#d09558';edge='#573e35';}
    if(kind==='ice'){base='#6297bb';light='#9cced8';edge='#3b547e';}
    if(h<2||w<2)return;
    box(c,1,3,w-2,h-4,Math.min(13,h*.3),base,edge,4);c.save();c.clip();
    if(kind==='box'){
      for(let i=0;i<w;i+=78){rect(c,i,0,4,h,edge);rect(c,i+5,0,3,h,'#f1bd786a');
        shape(c,[i+6,13,i+69,h-9],null,edge,11);shape(c,[i+6,12,i+69,h-10],null,light,6);
        for(let j=0;j<3;j++)shape(c,[i+11,22+j*21,i+39,20+j*21,i+59,22+j*21],null,'#704839',1.5);}
      box(c,0,h-15,w,14,2,light,edge,2);
      for(let i=12;i<w;i+=62)oval(c,i,h-8,2.4,2.4,edge);
    }else if(kind==='dock'||kind==='sink'||kind==='log'){
      const plank=kind==='log'?24:21;
      for(let y=13;y<h;y+=plank){rect(c,0,y,w,3,edge);rect(c,0,y+3,w,3,'#e2ae715f');
        for(let x=8+(y%3)*13;x<w;x+=95){let yy=y+10;shape(c,[x,yy+2,x+15,yy-1,x+33,yy,x+49,yy-2],null,'#6d493c',2);}}
      if(kind==='log'){oval(c,w-10,h/2,12,Math.max(4,h*.47),'#cb945e',edge,3);oval(c,w-10,h/2,6,Math.max(2,h*.28),null,edge,2);
        for(let x=36;x<w-22;x+=110){pathTimberBand(c,x,h,'#c09261','#80553d');}}
      else for(let x=20;x<w-5;x+=109){rect(c,x,8,14,h-8,'#79513e');rect(c,x+2,8,4,h-8,'#be8c58');oval(c,x+7,20,2.6,2.6,edge);}
    }else if(kind==='roof'){
      for(let y=-8,j=0;y<h;y+=19,j++)for(let x=-29+(j%2)*18;x<w;x+=36){
        box(c,x,y,35,21,8,(j+Math.floor((x+29)/36))%3?'#c06d58':'#d18065','#884f4c',2);
        rect(c,x+5,y+4,19,2,'#f3aa7b');}
    }else if(kind==='ice'){
      for(let x=-12;x<w+20;x+=56){shape(c,[x,0,x+27,0,x-6,h,x-20,h],'#d9f1ea55');shape(c,[x+23,14,x+18,h*.43,x+28,h*.65],null,'#47799a',2);}
    }else{
      for(let y=16,j=0;y<h+18;y+=30,j++)for(let x=-28+(j%2)*25,i=0;x<w+25;x+=50,i++){const v=r(i*11+j*31+seed);
        if(kind==='stone'||kind==='coral'){box(c,x,y,49,29,6,v>.64?light:base,edge,2.8);
          shape(c,[x+5,y+10,x+8,y+5,x+23,y+5],null,'#ffffff37',2.2);}
        else{shape(c,[x+2,y+9,x+21,y+1,x+34,y+8,x+16,y+18],v>.6?light:'#bc805947');if(v>.77)oval(c,x+33,y+21,4,2,'#452e304c');}
      }
    }c.restore();
    if(kind==='grass'||kind==='coral'){
      box(c,0,0,w,Math.min(h,24),9,low,edge,3);
      for(let x=17;x<w-8;x+=29){let q=r(x+seed);oval(c,x,17,10+q*5,5+q*7,low);}
      box(c,0,0,w,Math.min(h,15),8,top);box(c,4,1,w-8,4,2,shine);
      for(let x=17;x<w-13;x+=42)shape(c,[x,11,x+4,14,x+10,8],null,low,2);
    }else{const cap=kind==='ice'?['#bfe4e4','#f3f6cc']:board?['#d0a16b','#f4cf93']:kind==='roof'?['#cc8064','#f7b787']:[light,'#fff2cd90'];
      box(c,0,0,w,12,5,cap[0],edge,2.4);box(c,3,1,w-6,3,2,cap[1]);
      if(kind==='dock'||kind==='sink'||kind==='roof')for(let x=27;x<w-8;x+=37){shape(c,[x,2,x-2,10],null,edge,2);}
    }
  }
  function pathTimberBand(c,x,h,a,b){rect(c,x,6,7,h-10,b);rect(c,x+1,6,4,h-10,a);}
  function tileDraw(c,kind,w,h,t,id,seed){
    const theme=tileThemes[id]||tileThemes[0];
    if(kind==='leaf'){
      const hh=Math.min(h,40);c.save();c.scale(w/180,hh/29);
      path(c,'M1 7Q2 0 17 0H163Q176 0 179 6Q176 18 143 23L114 23L90 13L100 26Q74 34 30 22Q4 18 1 7Z',id===6?'#4a9986':'#5f9d55','#345b55',2.8);
      path(c,'M4 6Q15 0 35 2H159Q171 2 177 7Q152 14 105 14L90 9L96 15Q37 20 4 6Z',id===6?'#93cfaa':'#a7cd74');
      for(let i=0;i<6;i++)shape(c,[87,8,13+i*28,4],null,'#578d70',.9);
      path(c,'M9 5Q29 1 65 3M120 2L157 3',null,'#e4efb1',2);c.restore();
      if(w>175){place(c,w*.76,0,.39,()=>{for(let i=-2;i<=2;i++)place(c,0,0,1,()=>path(c,'M0 0Q-10 -10 -5 -27Q8 -16 0 0Z',i%2?'#f3aec0':'#ffe1cf','#be8d9b',1.2),i*.42);oval(c,0,-2,5,3,'#ffdd81');});}
    }else if(kind==='drum'){
      const hh=Math.min(h,79);box(c,2,4,w-4,hh-6,12,'#bd635d','#653e53',4);for(let x=8;x<w;x+=34){shape(c,[x,9,x+16,hh-5,Math.min(w-5,x+32),9],null,'#f0bd73',3);}
      box(c,0,0,w,13,6,'#f2cf90','#795450',3);box(c,2,hh-10,w-4,8,4,'#dba86f','#795450',2);
    }else if(kind==='spring'){
      const hh=Math.min(h,48);box(c,5,hh-8,w-10,7,3,'#727f8d',ink,2);
      for(let j=0;j<2;j++){let a=w*(.25+j*.5);shape(c,[a-9,hh-9,a+9,hh-16,a-9,hh-22,a+9,hh-29,a-8,10],null,'#354b62',6);shape(c,[a-8,hh-9,a+8,hh-16,a-8,hh-22,a+8,hh-29],null,'#a9c2bd',2);}
      box(c,0,0,w,13,6,'#e77c54','#733e43',3);box(c,5,1,w-10,4,2,'#ffe09b');
    }else if(kind==='cloud'){
      const hh=Math.min(h,39);box(c,1,2,w-2,hh,hh/2,'#cddbd8','#7994a0',3);
      for(let i=12;i<w-5;i+=19)oval(c,i,12,12,10,'#fff4d9');box(c,6,2,w-12,7,3,'#fffbe5');
    }else{panel(c,w,Math.max(12,h),theme,kind,seed);
      if(kind==='grass'&&w>200){fern(c,25,1,.28,theme[3],theme[4]);if(w>360)fern(c,w-30,1,.35,theme[3],theme[4]);}
    }
  }
  let cameraX=0;
  function tile(c,kind,x,y,w,h,t,id){
    if(!Number.isFinite(w)||w<=0||!Number.isFinite(h)||h<=0)return;
    c.save();c.translate(x,y);c.lineJoin='round';c.lineCap='round';
    const seed=Math.floor(Math.abs(x)*.01)%7;
    if(w>1600){
      const left=Math.max(0,Math.floor((cameraX-x-100)/512)*512);
      for(let start=left;start<w&&start<cameraX-x+1420;start+=512){c.save();c.translate(start,0);tileDraw(c,kind,Math.min(w-start,514),Math.min(h,740),t,id,1);c.restore();}
    }else{
      const key=[id,kind,w,h,seed].join('/');let b=spriteCache.get(key);
      if(!b&&w<1500&&h<605&&typeof OffscreenCanvas!=='undefined'){
        if(spriteCache.size>=55)spriteCache.delete(spriteCache.keys().next().value);
        b=surface(Math.ceil(w+8),Math.ceil(h+32),g=>{g.translate(4,28);tileDraw(g,kind,w,h,t,id,seed);});
        if(b)spriteCache.set(key,b);
      }
      if(b)c.drawImage(b,-4,-28);else tileDraw(c,kind,w,h,t,id,seed);
    }c.restore();
  }
  function front(c,id,cam,t,water){
    c.save();c.lineJoin='round';c.lineCap='round';
    if(water||id===3||id===7){for(let i=0;i<34;i++){let xx=((i*221+Math.sin(t*.61+i)*11-cam*.34)%1350+1350)%1350-30,yy=725-((i*117+t*(11+i%4*6))%763),s=2+i%5;
      oval(c,xx,yy,s,s*1.09,'#c2f4e90b','#cefff46a',1.4);oval(c,xx-s*.31,yy-s*.38,s*.21,s*.17,'#fff8d77a');}
      for(let i=0;i<3;i++){let xx=((t*(15+i*2)+i*443-cam*.12)%1530+1530)%1530-135;
        for(let j=0;j<5;j++)place(c,xx+j*13,239+i*83+Math.sin(j+i+t)*5,.38,()=>{path(c,'M-8 0L-16 -6V6Z M-9 0Q0 -10 14 0Q2 9 -9 0Z','#104e6b58');});}
    }else if(id===6||id===5||id===9||id===11){
      for(let i=0;i<29;i++){let q=.5+.5*Math.sin(t*(.7+i%3*.23)+i),xx=((i*173+Math.sin(t*.47+i)*14-cam*.48)%1350+1350)%1350-32,yy=100+(i*157)%546+Math.sin(t+i)*9;
        if(id===9)yy=650-((i*73+t*(12+i%5*3))%545);
        if(id===11){if(q>.77){let s=q*3.2;shape(c,[xx,yy-s*2,xx+s*.4,yy-s*.4,xx+s*1.5,yy,xx+s*.4,yy+s*.4,xx,yy+s*2,xx-s*.4,yy+s*.4,xx-s*1.5,yy,xx-s*.4,yy-s*.4],'#e1f6ffab');}}
        else{c.globalAlpha=.16+q*.52;oval(c,xx,yy,2.4,2.5,id===9?'#ffab6d':'#e8f0a0');if(id===6)oval(c,xx,yy,5,5,'#eaf38e33');}}
    }else if([0,2,4,10].includes(id)){
      for(let i=0;i<5;i++){let x=((186+i*43+t*5-cam*.11)%1590+1590)%1590-80,y=159+Math.sin(i*3)*21+Math.sin(t+i)*2;
        place(c,x,y,.53+((i*3)%5)*.05,()=>{path(c,'M-12 -3Q-6 -5 0 3Q6 -5 12 -3',null,'#476b787a',2.8);});}
    }
    c.restore();
  }
  return {back(c,id,cam,t,water){cameraX=cam;back(c,id,cam,t,water);},tile,front};
})();
