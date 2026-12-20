const Spr=(()=>{
  const ink='#20233b', cream='#fff5de', TAU=Math.PI*2;
  const cached=new Map();
  const sin=Math.sin, cos=Math.cos;
  function paint(c,fill,stroke,width){
    if(fill){ c.fillStyle=fill; c.fill(); }
    if(stroke){ c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
  }
  function shape(c,d,fill,stroke=ink,width=2.5){
    let p=cached.get(d);
    if(!p){p=new Path2D(d);cached.set(d,p);}
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
  }
  function oval(c,x,y,rx,ry,fill,stroke=ink,width=2){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);paint(c,fill,stroke,width);
  }
  function grad(c,y1,y2,top,bottom){
    const g=c.createLinearGradient(0,y1,0,y2);
    g.addColorStop(0,top);g.addColorStop(1,bottom);return g;
  }
  function withPose(c,x,y,sx,sy,angle,fn){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);fn();c.restore();
  }
  function eye(c,x,y,s=1,blink=false,look=1){
    if(blink){withPose(c,x,y,s,s,0,()=>shape(c,'M-5 1Q0 5 5 1',null,ink,2));return;}
    oval(c,x,y,5.4*s,7*s,cream,ink,1.5*s);
    oval(c,x+look*1.4*s,y+1*s,2.8*s,4.1*s,ink,null);
    oval(c,x+look*1.6*s,y-.7*s,1.1*s,1.4*s,'#fff',null);
  }
  function smile(c,x,y,s=1){
    withPose(c,x,y,s,s,0,()=>shape(c,'M-5 0Q0 5 5-1',null,ink,1.6));
  }
  function shine(c,x,y,s,color=cream){
    withPose(c,x,y,s,s,0,()=>shape(c,'M0-10Q1-1 9 0Q1 1 0 10Q-1 1-9 0Q-1-1 0-10Z',color,null));
  }
  function star(c,x,y,s,fill='#3badff',stroke=cream){
    withPose(c,x,y,s,s,0,()=>shape(c,'M0-22 6-8 22-7 10 3 14 20 0 11-14 20-10 3-22-7-6-8Z',fill,stroke,2.6));
  }
  function heart(c,x,y,s,fill='#ff4a63',stroke=cream){
    withPose(c,x,y,s,s,0,()=>shape(c,'M0 19C-7 13-24 2-24-9-24-23-7-25 0-13 7-25 24-23 24-9 24 2 7 13 0 19Z',fill,stroke,2.6));
  }
  const floaters=new Set(['vulture','fish','mosquito','wasp','bat','toucan','piranha','puffer','eel','ray','candiru','arapaima','jelly','shrimp','shark','ghost']);
  const creatures={
    crab(c,t,b){
      for(const side of [-1,1])withPose(c,0,0,side,1,0,()=>{
        for(let j=0;j<3;j++)withPose(c,11+j*4,10,1,1,sin(t*13+j+side)*.28,()=>shape(c,'M0 0Q8-1 13 10L10 12Q4 5 0 7Z','#e65d46'));
        withPose(c,18,1,1,1,sin(t*8+side)*.18,()=>{
          shape(c,'M-3 7Q8 7 11-9',null,ink,7);
          shape(c,'M-3 7Q8 7 11-9',null,'#f68a52',4);
          shape(c,'M4-10Q-1-19 7-24L10-16 16-23Q23-16 18-10 12-4 4-10Z','#ff8252');
          shape(c,'M7-21Q3-18 5-15',null,'#ffc47b',1.5);
        });
        shape(c,'M9-4 11-16',null,ink,5);
        eye(c,side===1?11:11,-17,.83,b,side);
      });
      oval(c,0,6,22,14,grad(c,-7,20,'#ff9961','#d64645'));
      shape(c,'M-15 3Q-5-3 8-2',null,'#ffd18b',2);
      oval(c,12,10,4,2,'#ffb178',null);smile(c,1,9,1.15);
    },
    cat(c,t,b){
      withPose(c,-17,7,1,1,sin(t*10)*.32,()=>shape(c,'M0 3Q-12 2-14-5T-10-13',null,'#835043',8));
      for(const [i,x] of [[0,-14],[1,2],[2,13]])withPose(c,x,11,1,1,sin(t*12+i*2)*.43,()=>oval(c,0,6,5,9,'#c97b53'));
      oval(c,-4,5,24,13,grad(c,-9,20,'#ffca83','#ba6348'));
      shape(c,'M-13-6-10 0M-19-4-17 1M-25-1-24 2',null,'#884c44',2);
      shape(c,'M2-12 4-25Q11-25 15-18L22-17 28-24Q32-16 29-9 34-3 32 4 28 16 15 13 1 13 0 0Z','#ed9b62');
      shape(c,'M5-15 6-21 11-17M24-16 28-20 28-13','#f48093',null);
      oval(c,24,5,8,5,cream,null);eye(c,13,-4,.8,b);eye(c,25,-4,.7,b);
      oval(c,25,3,3,2,ink,null);smile(c,25,7,.68);
      shape(c,'M7 6 0 5M8 9 0 12M30 5 36 3M30 8 36 10',null,'#6d4150',1.1);
    },
    cart(c,t){
      for(const x of [-17,20])withPose(c,x,17,1,1,t*9,()=>{
        oval(c,0,0,8,8,'#343e53');oval(c,0,0,4.1,4.1,'#b1bbc0',null);
        shape(c,'M-4 0H4M0-4V4',null,'#576277',1.5);
      });
      shape(c,'M-31-12H28L21 13H-22Z',grad(c,-12,14,'#55cbbc','#237e91'));
      shape(c,'M-34-14-30-14-22 13H22M-20 5H23M-25-4H25',null,ink,2.4);
      shape(c,'M-15-10-10 10M-2-11V10M10-10 7 10M21-10 16 10',null,'#86e2cd',1.2);
      oval(c,-16,-14,10,8,'#ff9937');oval(c,-2,-16,10,10,'#ffd456');oval(c,16,-13,11,8,'#ef7451');
      shape(c,'M-8-23Q-5-32 7-26L2-22Z','#78bf55');
      eye(c,13,-12,.58);eye(c,23,-12,.55);
      oval(c,27,-6,2.6,1.4,'#ffbd83',null);smile(c,20,-6,.6);
    },
    monkey(c,t,b){
      withPose(c,-16,8,1,1,sin(t*8)*.28,()=>{
        shape(c,'M0 3C-24 9-26-18-15-18-9-18-7-10-12-9',null,ink,7);
        shape(c,'M0 3C-24 9-26-18-15-18-9-18-7-10-12-9',null,'#9c593e',4);
      });
      oval(c,1,8,17,15,grad(c,-10,23,'#ce9162','#845139'));
      for(const [i,x] of [[0,-9],[1,12]])withPose(c,x,12,1,1,sin(t*14+i*3)*.34,()=>oval(c,1,7,7,5,'#e4ab78'));
      oval(c,22,-8,9,8,'#c08056');oval(c,22,-8,5,4,'#efb688',null);
      oval(c,-11,-8,9,8,'#c08056');oval(c,-11,-8,5,4,'#efb688',null);
      oval(c,5,-8,17,17,'#b46c49');
      shape(c,'M-7-7Q-7-18 2-15L7-12Q14-19 19-10Q22-5 18-1 24 10 9 12-6 13-8 5-10 0-7-7Z','#f1bc86',null);
      shape(c,'M0-23 7-28 8-24 14-24 11-20','#cc895a',ink,1.4);
      eye(c,3,-6,.78,b);eye(c,14,-6,.78,b);
      oval(c,16,4,4,2,'#f18d84',null);oval(c,10,0,2,1.4,ink,null);smile(c,10,5,.8);
    },
    snake(c,t,b){
      withPose(c,-10,8,1,1,sin(t*9)*.18,()=>shape(c,'M7 0C-9-1-22 7-21-4Q-16-20-22-17-30-14-28-2-29 15-8 16Z','#72b75d'));
      oval(c,-2,13,23,10,'#6cb55c');oval(c,2,13,19,7,'#9cce68',null);
      shape(c,'M-7 11Q15 10 12-6L5-10Q2-24 21-24 35-23 34-13 33-6 26-5 27 14 10 20Z',grad(c,-23,17,'#94de67','#4d9e69'));
      shape(c,'M16-6Q20 8 8 14L-5 17 9 19Q26 14 26-5Z','#d9e38b',null);
      shape(c,'M31-9 39-8 42-11M38-8 42-6',null,'#ef6f8b',1.8);
      shape(c,'M-13 10-8 15-4 10M9 8 13 4M14 2 17-2',null,'#438357',2);
      eye(c,24,-14,.92,b);smile(c,28,-8,.67);
    },
    frog(c,t,b){
      for(const [i,x] of [[0,-17],[1,16]])withPose(c,x,12,1,1,sin(t*9+i)*.25,()=>oval(c,0,4,11,7,'#49a75f'));
      oval(c,-1,8,23,16,grad(c,-12,19,'#87d960','#4aa57f'));
      oval(c,5,13,16,9,'#e7d88b',null);
      oval(c,-10,-12,10,11,'#83d86c');oval(c,11,-13,11,12,'#83d86c');
      eye(c,-9,-13,1.25,b);eye(c,12,-13,1.25,b);
      shape(c,'M-21-3Q-10-7 0-5Q15-8 23-3 30 14 4 15-25 15-23 2Z',grad(c,-7,15,'#9ddd70','#62be63'));
      oval(c,-14,5,5,2.5,'#dfae82',null);oval(c,16,5,5,2.5,'#dfae82',null);
      smile(c,2,3,1.5);oval(c,-2,-2,1.1,1.1,'#4b824f',null);oval(c,5,-2,1.1,1.1,'#4b824f',null);
    },
    turtle(c,t,b){
      for(const [i,x] of [[0,-18],[1,6],[2,21]])withPose(c,x,12,1,1,sin(t*8+i*2)*.32,()=>oval(c,0,4,6,6,'#79a871'));
      shape(c,'M-20 10-32 5-28 14Z','#84b078');
      oval(c,23,0,13,12,'#8fb981');oval(c,14,8,8,9,'#93ad6c',null);
      eye(c,27,-3,.9,b);smile(c,30,5,.65);
      shape(c,'M-30 8Q-29-22-8-23Q17-22 22 7L14 14H-21Z',grad(c,-24,15,'#e2b76e','#9c6951'));
      shape(c,'M-28 4Q-10 10 20 5M-21-14-12-8-16 5M-12-8-3-14 7-9 9 7M-3-14-2-22M7-9 15-13',null,'#70493c',2);
      shape(c,'M-26 8Q-4 14 18 8',null,'#f8d88b',2.4);
    },
    spider(c,t,b){
      for(const side of [-1,1])for(let j=0;j<4;j++)withPose(c,side*7,2,side,1,j*.38+sin(t*12+j+side)*.16,()=>{
        shape(c,'M4 5 17-12 27-1 26 9',null,ink,4.3);
        shape(c,'M4 5 17-12 27-1 26 9',null,'#ae6ea1',1.6);
      });
      oval(c,-7,0,16,17,grad(c,-17,18,'#bf75ad','#533d80'));
      oval(c,9,3,15,12,'#845590');
      shape(c,'M-16-7Q-14-12-8-12',null,'#e5a9c7',2.6);
      eye(c,7,1,.88,b);eye(c,18,0,.87,b);oval(c,19,7,3,1.5,'#e59ca7',null);
      smile(c,13,8,.75);
    },
    armadillo(c,t,b){
      shape(c,'M-20 10Q-30 9-36 15-22 18-15 14Z','#b58b8d');
      for(const [i,x] of [[0,-17],[1,2],[2,18]])withPose(c,x,13,1,1,sin(t*12+i*2)*.5,()=>oval(c,0,4,6,6,'#b08482'));
      shape(c,'M13 0Q11-19 17-21 24-18 23-10L27-10 30-16Q35-10 29-4L35 6Q40 13 28 15L11 12Z','#d3a0a1');
      shape(c,'M17-16 20-11',null,'#f4bec0',2);
      eye(c,24,0,.77,b);oval(c,35,8,3,2.5,ink,null);
      shape(c,'M-29 12C-31-8-19-22-4-22Q18-23 22 8L17 15Q-4 20-29 12Z',grad(c,-23,19,'#b88791','#765c79'));
      shape(c,'M-17-17Q-6-4-14 14M-7-22Q4-8-4 16M3-21Q14-8 7 15M12-15Q21-5 16 12',null,'#593e60',2);
      shape(c,'M-24 1Q-19-12-12-14',null,'#e9b6ac',2);
    },
    lizard(c,t,b){
      withPose(c,-15,6,1,1,sin(t*8)*.29,()=>shape(c,'M4 6Q-18 14-24 2-28-7-19-11-21 0 0-3Z','#65ceab'));
      for(const [i,x] of [[0,-14],[1,8],[2,21]])withPose(c,x,9,1,1,sin(t*12+i*2)*.5,()=>shape(c,'M-5-6 3-3 0 5 7 10 4 12-4 9-7 3Z','#35977e'));
      oval(c,-5,4,22,11,grad(c,-9,16,'#7dd7a1','#36a389'));
      shape(c,'M8-5Q7-20 23-19 32-18 33-7 40-4 36 2 31 9 15 10 5 6 8-5Z','#72cc89');
      for(const [x,y] of [[-18,1],[-12,-4],[-4,0],[3,-3],[15,-10]])oval(c,x,y,2,1.6,'#2c9c78',null);
      eye(c,25,-8,1.03,b);smile(c,30,0,.8);
    },
    ant(c,t,b){
      for(let j=0;j<5;j++)withPose(c,j*6-13,8,1,1,sin(t*14+j*1.4)*.55,()=>shape(c,'M0-5 4 4 2 11',null,'#653b50',3));
      oval(c,-19,4,15,12,grad(c,-8,17,'#b86b65','#713e52'));
      oval(c,-1,1,7,9,'#b6756b');
      for(let j=0;j<2;j++)withPose(c,15+j*6,-8,1,1,sin(t*8+j)*.22,()=>{
        shape(c,'M0 0Q8-19 13-13',null,'#6a3e53',2.3);
        oval(c,13,-13,2.6,2.6,'#de9984',ink,1.2);
      });
      oval(c,16,0,14,13,'#c88a75');
      shape(c,'M-28 1Q-24-4-18-4',null,'#e4a483',2);
      eye(c,13,-3,.93,b);eye(c,23,-2,.75,b);smile(c,22,5,.8);
    },
    beetle(c,t,b){
      for(let j=0;j<5;j++)withPose(c,j*6-13,10,1,1,sin(t*12+j*2)*.48,()=>shape(c,'M0-5 4 3 2 9',null,ink,3));
      shape(c,'M20-10Q20-20 27-23L26-15 32-17 29-10Z','#5f725d');
      oval(c,19,0,14,13,'#6f9269');
      oval(c,-8,0,22,17,grad(c,-17,17,'#70cc85','#267c76'));
      shape(c,'M-27-3Q-11 0 11-6M-5-15Q6-6 5 13',null,'#235960',2);
      shape(c,'M-22-8Q-16-13-9-12',null,'#b5e4a0',2);
      for(const [x,y] of [[-20,3],[-9,7],[0,3],[-14,-5]])oval(c,x,y,2.5,1.8,'#437a65',null);
      eye(c,23,-3,1,b);smile(c,27,5,.7);
    }
  };
  function wing(c,x,y,t,fill,vein){
    withPose(c,x,y,1,Math.max(.18,.75+.35*sin(t*31)),sin(t*24)*.38,()=>{
      shape(c,'M0 3C-30-4-39-27-24-27-13-28-2-14 0 3Z',fill,vein,1.7);
      shape(c,'M-28-22Q-16-18-4-3M-26-11-13-12',null,vein,1);
    });
  }
  function bird(c,t,b,toucan){
    withPose(c,-12,4,1,1,sin(t*7)*.17,()=>{
      shape(c,'M-5-2Q-24-3-34 7L-30 11-23 10-27 16-21 17-5 10Z',toucan?'#262e4c':'#5f5678');
    });
    oval(c,-4,3,24,15,grad(c,-12,17,toucan?'#3b4964':'#797089',toucan?'#20263c':'#493f5e'));
    for(const [x,y] of [[-7,13],[1,15]])withPose(c,x,y,1,1,sin(t*10)*.25,()=>shape(c,'M0 0-1 6 4 6M-1 6-5 7',null,toucan?'#52799b':'#c48b75',2));
    withPose(c,-9,1,1,1,sin(t*12)*.56,()=>{
      shape(c,'M8-4Q-12-15-31-23L-33-18-24-11-31-13-31-7-22 0-25 1-20 6Q-1 19 8-4Z',toucan?'#3e5472':'#857b96');
      shape(c,'M-27-17Q-10-8-4-1M-24-9Q-12-3-9 0',null,toucan?'#667f9d':'#a99bb1',1.5);
    });
    if(toucan){
      oval(c,14,-6,13,15,'#33354b');
      shape(c,'M10-7Q17-14 25-9 28 5 21 12 9 13 5 5Z','#fff1c2',null);
      shape(c,'M20-12Q29-24 44-17 49-14 47-6 35-1 19-3Z',grad(c,-22,-3,'#ffd44e','#f38d3d'));
      shape(c,'M40-19Q50-17 47-6L40-4Q45-12 40-19Z','#452a58',null);
      shape(c,'M22-6Q30-6 44-10',null,'#b95443',1.3);
      eye(c,16,-9,1,b);
    }else{
      shape(c,'M4 3Q6-13 15-10 23-5 28-1L26 7 21 4 21 10 16 6 13 10 11 6 8 8Z','#e7d6c8');
      oval(c,18,-10,12,10,grad(c,-20,0,'#f9b398','#d57f86'));
      shape(c,'M26-14Q35-16 38-9 35-3 30-2L30-7 24-7Z','#f3ba59');
      oval(c,13,-5,3.1,2,'#ec8c92',null);
      eye(c,21,-12,.86,b);
    }
  }
  function insect(c,t,b,wasp){
    for(let j=0;j<3;j++)withPose(c,j*6-10,7,1,1,sin(t*17+j)*.43,()=>{
      shape(c,wasp?'M0-3 3 7 6 8':'M-3-5 2 5-7 12-4 18',null,wasp?'#674f57':'#666390',2);
    });
    wing(c,-2,-2,t+.12,'#accde2c0','#788fac');
    if(wasp){
      shape(c,'M-20 3-34 10-24-1Z','#784858');
      oval(c,-11,3,15,11,grad(c,-10,14,'#ffe285','#f29c49'));
      shape(c,'M-22-4Q-16 2-20 11M-12-8Q-6 2-11 13',null,'#553b58',4);
    }else{
      shape(c,'M-4-1Q-20-2-23-12-29-7-22 7-16 12 0 9Z','#807ca3');
      shape(c,'M-19 0-23 3M-12 2-16 9',null,'#a9a1c5',1.5);
    }
    oval(c,1,3,9,9,wasp?'#a66e60':'#8c80a7');
    wing(c,2,0,t,wasp?'#e0f5ebd0':'#d3eaffef','#8faaca');
    oval(c,14,0,12,10,wasp?'#ffd466':'#a095c0');
    for(let j=0;j<2;j++)withPose(c,12+j*6,-7,1,1,sin(t*8+j)*.18,()=>shape(c,'M0 0Q1-9 7-10',null,'#665678',1.7));
    if(!wasp)shape(c,'M21 5Q29 5 36 1Q31 9 22 8Z','#e1afd0',ink,1.4);
    eye(c,13,-1,1.05,b);eye(c,22,-1,.82,b);
    oval(c,17,5,3,1.4,'#eb9ca2',null);smile(c,19,5,.6);
  }
  function bat(c,t,b){
    for(const side of [-1,1])withPose(c,side*7,3,side,1,sin(t*14)*.53,()=>{
      shape(c,'M-3 3Q8-13 28-16L34-9Q23-9 24 4 14 0 13 13 6 7 1 14Z',grad(c,-14,13,'#866fae','#594477'));
      shape(c,'M29-13Q13-6 5 6M24 2Q15-1 5 6',null,'#ac87b8',1.3);
    });
    oval(c,2,8,12,12,'#6f527e');
    shape(c,'M-10-5-12-23Q-5-23 0-14L9-14Q15-23 20-22L18-5Q20 9 7 13-8 13-10-5Z','#a4779d');
    shape(c,'M-9-16-4-11-8-8M16-17 13-12 16-9','#e797b2',null);
    eye(c,1,-4,.99,b);eye(c,12,-4,.97,b);
    oval(c,9,3,3,2,'#f9a6ae',null);
    shape(c,'M3 7Q8 11 14 6M4 8 5 12 7 9M11 8 13 11 14 7',cream,ink,1.05);
  }
  const fishPalettes={
    fish:['#ffce76','#f17c58','#fff0a2','#b85865'],
    piranha:['#8fd1ca','#43969d','#ffd3a9','#d76964'],
    candiru:['#b5a5eb','#7e70bc','#e9cef5','#b099dd'],
    arapaima:['#94c98e','#577d72','#f6dfac','#ce7470'],
    shark:['#a2c9da','#5b86af','#e9edf0','#5687ae']
  };
  function fish(c,t,b,type){
    const [top,base,belly,fin]=fishPalettes[type];
    const large=type==='shark'||type==='arapaima', piranha=type==='piranha';
    const squish=type==='candiru'?.57:large?.86:1;
    withPose(c,0,0,1,squish,0,()=>{
      withPose(c,-18,0,Math.max(.54,.78+.24*sin(t*10)),1,sin(t*10)*.24,()=>{
        shape(c,'M3-1Q-7-14-18-15L-16-5-12 0-17 6-18 15Q-5 12 3 2Z',fin);
        shape(c,'M-15-10-3 0-15 10',null,top,1.8);
      });
      if(type==='shark')shape(c,'M-9-9Q-6-29 13-31L10-23 14-11Z',fin);
      else shape(c,'M-11-9Q-10-19-3-21L6-17 15-14 15-10Z',fin);
      shape(c,large?'M-24 0Q-14-20 15-17 27-15 35-7 39-2 34 6 21 16-1 14-17 12-24 0Z':'M-23 0Q-15-15 6-18 23-18 30-7 35 2 27 10 19 17 3 16-16 14-23 0Z',grad(c,-16,15,top,base));
      shape(c,large?'M-15 6Q10 9 32-4L35-3Q37 7 21 12-1 19-15 6Z':'M-13 7Q4 9 11 4Q19 0 29 0 31 7 23 12 9 18-8 11Z',belly,null);
      withPose(c,2,6,1,1,sin(t*10+.6)*.29,()=>shape(c,'M7-2Q-7-7-12 5L-4 8Q4 7 7-2Z',fin,ink,1.7));
      if(type==='arapaima'){
        for(const [x,y] of [[-17,-2],[-12,2],[-11,-5],[-5,-2],[-4,2],[1,-7],[1,-2],[6,-4]])oval(c,x,y,2.5,1.5,fin,null);
      }else if(type==='fish'){
        shape(c,'M-13-5Q-8-1-13 3M-6-9Q1-3-6 5',null,'#efa46a',1.8);
      }
      if(large)shape(c,'M1-7Q-1-2 1 1M6-8Q4-3 6 0M11-8Q9-3 11 0',null,fin,1.5);
      eye(c,large?24:19,-6,piranha?1.24:.94,b);
      if(piranha||type==='shark'){
        withPose(c,0,0,1,1.07+.16*sin(t*9),0,()=>{
          shape(c,'M17 4Q24 2 34-2 34 9 25 11 19 10 17 4Z','#6d4151',ink,1.2);
          shape(c,'M20 4 22 8 25 3 27 7 29 2 31 5 33-1Z',cream,null);
        });
      }else{smile(c,27,3,.85);oval(c,22,1,3.8,1.6,fin,null);}
      oval(c,large?31:27,-5,1.1,1,ink,null);
    });
  }
  function puffer(c,t,b){
    const f=1+.07*sin(t*6);
    withPose(c,0,0,f,f,0,()=>{
      withPose(c,-20,1,1,1,sin(t*10)*.21,()=>shape(c,'M3 0Q-6-10-13-8L-9 0-13 9Q-4 11 3 0Z','#b58291'));
      for(let j=0;j<10;j++)withPose(c,0,0,1,1,j*TAU/10,()=>shape(c,'M-5-16 0-26 6-16Z','#dc9971',ink,1.6));
      oval(c,0,0,24,19,grad(c,-20,19,'#e5bd83','#aa7487'));
      oval(c,4,7,17,11,'#ffdfac',null);
      for(const [x,y] of [[-15,-8],[-11,-13],[-5,-9],[-3,-15],[-1,-5],[7,-12],[-16,-1]]) oval(c,x,y,1.9,1.3,'#ae7187',null);
      withPose(c,-6,5,1,1,sin(t*15)*.26,()=>shape(c,'M0-4Q-8-6-11 2-6 6 0 2Z','#d4a087',ink,1.4));
      eye(c,9,-5,.94,b);eye(c,20,-3,.72,b);
      oval(c,22,5,5,3,'#df8d86',ink,1.3);oval(c,23,5,1.7,1.05,'#75435a',null);
    });
  }
  function eel(c,t,b){
    c.beginPath();c.moveTo(-31,6+sin(t*9)*5);
    c.bezierCurveTo(-23,-24+sin(t*9)*8,-11,24+cos(t*9)*7,6,7);
    c.bezierCurveTo(16,-5,24,-14,32,-5);
    c.strokeStyle=ink;c.lineWidth=15;c.stroke();
    c.strokeStyle=grad(c,-17,15,'#c8be75','#65745a');c.lineWidth=11;c.stroke();
    for(let j=0;j<3;j++)oval(c,j*5+5,5-j*3,2,1.2,'#e5d28d',null);
    oval(c,24,-5,13,10,'#ada770');
    shape(c,'M18 0Q28 5 36-1 34 8 25 7Z','#e4d394',null);
    eye(c,29,-8,.84,b);smile(c,32,-1,.6);
  }
  function ray(c,t,b){
    withPose(c,-12,5,1,1,sin(t*7)*.27,()=>{
      shape(c,'M7 0Q-18 5-23 17',null,ink,5);
      shape(c,'M7 0Q-18 5-23 17',null,'#8f7bb2',2.8);
    });
    withPose(c,0,2,1,.81+.25*sin(t*11),0,()=>{
      shape(c,'M-33-13Q-16-17-2-6 11-20 30-13 32-7 26-2 14 1 9 13 6 22-5 16-18 11-20 2-30-1-33-13Z',grad(c,-20,17,'#b8a7dc','#6c6fa6'));
      shape(c,'M-22-4Q-11 2 1 8 13 6 24-2Q14 6 9 14 6 20-5 16-16 12-22-4Z','#b6c6dd',null);
      for(const [x,y] of [[-25,-9],[-17,-9],[-12,-6],[16,-8],[24,-8],[20,-4]])oval(c,x,y,2,1.3,'#e0b5da',null);
    });
    oval(c,4,3,16,11,'#a8a0cd',null);
    eye(c,-3,1,.98,b);eye(c,13,0,.99,b);smile(c,7,6,.7);
  }
  function jelly(c,t,b){
    for(let j=0;j<6;j++)withPose(c,j*6-16,7,1,.92+.13*sin(t*7+j),sin(t*7+j)*.31,()=>{
      shape(c,'M0-4Q-5 5 1 12T-1 20',null,j%2?'#9b70b5':'#c681be',3.3);
      oval(c,-1,20,1.9,1.8,'#f1b4d6',null);
    });
    withPose(c,1,-3,1+.07*sin(t*7),1-.11*sin(t*7),0,()=>{
      shape(c,'M-27 6Q-23-22 0-23Q24-24 28 5Q27 12 20 9 14 15 7 11 1 15-6 11-14 15-20 10-26 12-27 6Z',grad(c,-23,14,'#f9b7ce','#a47cce'));
      shape(c,'M-17-9Q-10-19 1-18',null,'#fff0de',2.7);
      for(const [x,y] of [[-19,4],[-10,6],[-3,6],[9,7],[18,4]])oval(c,x,y,2.3,1.2,'#fbd4db',null);
      eye(c,0,-1,.9,b);eye(c,15,-2,.87,b);smile(c,9,3,.66);
    });
  }
  function shrimp(c,t,b){
    withPose(c,-16,13,1,1,sin(t*15)*.22,()=>shape(c,'M-2-4Q-11-4-17 1L-12 8-5 6-1 11Q5 7 5 2Z','#ed9c95'));
    shape(c,'M-16 13Q-28 7-23-6-17-24 7-21 26-20 31-9Q32 4 16 6 6 2 4-4-9-7-7 2-5 6 1 7-3 18-16 13Z',grad(c,-22,16,'#fcb9a1','#d78190'));
    shape(c,'M1-20Q0-11 6-6M-8-18Q-8-12-4-8M-16-14Q-14-9-7-6M-21-6Q-17-2-9-2M-23 2Q-18 7-9 4M-20 9Q-15 12-6 9',null,'#ac627d',1.8);
    for(let j=0;j<4;j++)withPose(c,j*5+1,1,1,1,sin(t*16+j)*.46,()=>shape(c,'M0-2Q3 5 0 11',null,'#aa647e',1.9));
    withPose(c,24,-10,1,1,sin(t*12)*.12,()=>shape(c,'M0 0Q1-20 20-17M1 1Q13-10 22-9',null,'#d38c9f',1.6));
    eye(c,21,-10,1.04,b);oval(c,24,-2,2.8,1.7,'#f3a3a3',null);smile(c,26,-2,.63);
  }
  function ghost(c,t,b){
    withPose(c,0,0,1,1+.11*sin(t*8),0,()=>{
      shape(c,'M-25 8Q-22 3-20-8Q-17-24 0-25 19-27 25-11 31 3 22 19L16 13 10 23 1 17-9 23-13 17-24 19Z',grad(c,-26,23,'#e0e5ff','#a0a0d6'),'#64619c',2.5);
      shape(c,'M-15-12Q-9-21-2-20',null,'#fff8f4',2.8);
      withPose(c,16,5,1,1,sin(t*12)*.34,()=>shape(c,'M0 0Q9-3 13 0 15 4 7 6',null,'#766ea9',2));
      eye(c,1,-4,1.08,b);eye(c,14,-4,.93,b);
      oval(c,-5,4,4,2,'#d1a6ce',null);oval(c,20,4,4,2,'#d1a6ce',null);
      oval(c,9,7,3.1,3.7,'#7563a7',null);
    });
  }
  function enemy(c,type,x,y,t,face){
    const f=face<0?-1:1;
    const active=t+(Number.isFinite(x)?x*.006:0);
    const fly=floaters.has(type);
    const blink=(active+.6)%4.7<.11;
    c.save();
    c.lineJoin='round';c.lineCap='round';
    if(!fly)oval(c,x,y+21,23,4.7,'#0f1f3440',null);
    withPose(c,x,y+(fly?2.5*sin(active*5):1.4*sin(active*13)),f,1,fly?.045*sin(active*5):.025*sin(active*12),()=>{
      if(creatures[type])creatures[type](c,active,blink);
      else if(fishPalettes[type])fish(c,active,blink,type);
      else if(type==='vulture'||type==='toucan')bird(c,active,blink,type==='toucan');
      else if(type==='wasp'||type==='mosquito')insect(c,active,blink,type==='wasp');
      else if(type==='bat')bat(c,active,blink);
      else if(type==='puffer')puffer(c,active,blink);
      else if(type==='eel')eel(c,active,blink);
      else if(type==='ray')ray(c,active,blink);
      else if(type==='jelly')jelly(c,active,blink);
      else if(type==='shrimp')withPose(c,0,0,.91,.94,0,()=>shrimp(c,active,blink));
      else if(type==='ghost')ghost(c,active,blink);
    });
    c.restore();
  }
  const colors={
    star:['#163382','#5ac9ff'],heart:['#952b48','#ff8290'],warana:['#386541','#ace47a'],
    pepper:['#972848','#ffad61'],boto:['#813e84','#ff9ad7'],shell:['#207b80','#85efd0'],
    macaw:['#3d4191','#9cbeff'],lily:['#964666','#fca5cf'],electric:['#7a632f','#fff17e'],
    duo:['#573c8c','#cfb7ff']
  };
  function ox(c,x,y,size,side,t){
    const light=side===1;
    const base=light?'#fff4dc':'#2a304c';
    const shade=light?'#d9afba':'#161b34';
    const ribbon=light?'#ef4262':'#288cdd';
    const line=light?'#692e47':'#101d3e';
    const s=size/112;
    withPose(c,x,y,s,s,sin(t*5+side)*.08,()=>{
      c.lineJoin='round';c.lineCap='round';
      for(const f of [-1,1])withPose(c,0,0,f,1,0,()=>{
        withPose(c,0,0,1,1,sin(t*8+f)*.09,()=>{
          shape(c,'M28 9 49 36 37 33 30 49 22 18Z',ribbon,line,2.8);
          shape(c,'M27 15 36 34',null,light?'#ffa3a5':'#8ed9f7',2.5);
          shape(c,'M22-8Q41-20 52-4 40 12 23 8Z',base,line,2.8);
          shape(c,'M26-5Q39-11 46-4 39 4 27 4Z',light?'#eca3ac':'#677dba',null);
        });
        shape(c,'M22-20Q46-24 46-48 61-23 31-8Z',grad(c,-50,-8,'#ffffcf','#e7a44e'),line,2.9);
        shape(c,'M37-22Q46-29 48-38',null,'#fffad3',2.8);
      });
      shape(c,'M-32-15Q-29-34 0-35 29-34 32-15L27 17Q20 41 0 42-20 41-27 17Z',grad(c,-35,40,base,shade),line,3.6);
      shape(c,'M-23-12Q-17-21-11-12M11-12Q17-21 23-12',null,light?'#9d5261':'#8399cb',3);
      const blink=(t+side)%4.6<.12;
      eye(c,-14,0,1.6,blink,1);eye(c,14,0,1.6,blink,-1);
      if(light)heart(c,0,-21,.49,'#fa3558','#fff8e5');
      else star(c,0,-22,.52,'#358dff','#c3eaff');
      oval(c,-22,10,5,3,light?'#f78696':'#5d77ac',null);
      oval(c,22,10,5,3,light?'#f78696':'#5d77ac',null);
      oval(c,0,23,22,13,light?'#f598a0':'#677eac',line,2.6);
      oval(c,-9,21,3.2,2.5,line,null);oval(c,9,21,3.2,2.5,line,null);
      smile(c,0,25,1.15);
      oval(c,0,38,5,4.6,'#f6be57',line,1.8);
    });
  }
  function icon(c,kind,t){
    if(kind==='star'){
      star(c,0,0,1,'#4dadff','#e6f9ff');shine(c,-5,-4,.56,'#c4faff');
    }else if(kind==='heart'){
      heart(c,0,2,.95,'#ff4a68','#fff0df');shape(c,'M-16-7Q-14-14-8-12',null,'#ffb5bf',2.6);
    }else if(kind==='warana'){
      shape(c,'M0-6Q-27-4-24-24Q-4-25 0-6 2-26 24-23 25-7 0-6Z','#80cc65',ink,2);
      for(const [x,y] of [[-11,6],[0,2],[11,6]]){
        oval(c,x,y,10.5,13,grad(c,y-13,y+13,'#ff8165','#d9455b'),ink,1.7);
        oval(c,x,y+2,6,7.5,'#fff1cc',null);oval(c,x,y+1,4.1,5.5,ink,null);oval(c,x+1,y-1,1.5,1.8,'#fff',null);
      }
    }else if(kind==='pepper'){
      shape(c,'M5-13Q7-25 17-23L15-18Q9-18 9-12Z','#81d080',ink,2);
      shape(c,'M10-15Q24-12 17 0 8 21-21 19-8 13-6 4-4-15 10-15Z',grad(c,-15,20,'#ff9c50','#e63b58'));
      shape(c,'M9-10Q15-9 13-4',null,'#ffdf96',2.5);
      shape(c,'M-14 9Q-18 4-15 1M-20 3-23 0',null,'#ffb360',2.1);
    }else if(kind==='boto'){
      shape(c,'M-23 5-17-3-25-9-24-14Q-15-16-10-7Q-2-20 8-15 16-15 18-5L25-2Q28 2 24 4L14 4Q8 17-9 12L-3 7Q-12 11-17 6-21 14-25 11Z',grad(c,-18,15,'#ffd6e3','#f598c8'));
      shape(c,'M5-15 7-21 13-17 12-13', '#ec8fca',ink,1.7);
      shape(c,'M-1 6Q5 10 11 5',null,'#fff0e7',2);
      eye(c,12,-5,.69);smile(c,17,1,.65);
    }else if(kind==='shell'){
      shape(c,'M0 19Q-9 18-11 11-20 9-20 0-26-7-20-13-21-22-12-23-5-26 0-21 6-28 13-23 22-23 21-14 29-7 20 0 19 9 11 11 8 17 0 19Z',grad(c,-25,18,'#ecd7dc','#8fbdc6'));
      shape(c,'M0 13-14-13M0 13-6-19M0 13 5-19M0 13 15-14M0 13 20-7M0 13-20-7',null,'#5a87a7',1.6);
      oval(c,0,9,5,4,'#fff9de',null);
    }else if(kind==='macaw'){
      shape(c,'M-14 12Q-14-11 16-24 23-24 24-18 20-4-4 11L-17 22Z',grad(c,-23,18,'#ff9173','#ea4d62'));
      shape(c,'M14-21Q10-10 2-5L-8 5-10 14Q14 0 22-14 26-22 20-24Z','#4c99e4',null);
      shape(c,'M-19 21 15-16M-6 8 4 6M1-1 13-3M7-11 18-13',null,'#fff1cc',1.8);
      shape(c,'M-9 2-9-6M-3-5-3-13',null,'#ffcf80',1.2);
    }else if(kind==='lily'){
      shape(c,'M20-4Q12-16-8-13-28-10-24 7-20 21 0 19 23 17 24 6L5 3Z','#5dbb81');
      shape(c,'M-20 7Q-7 14 10 13',null,'#abdf85',2);
      shape(c,'M0 10Q-17 6-18-7-9-7-7-1Q-15-12-6-20L0-11Q4-21 10-17L9-3Q18-12 21-6 17 7 0 10Z',grad(c,-19,10,'#ffdcdf','#f591bf'));
      oval(c,1,0,5,4,'#ffe487',null);
    }else if(kind==='electric'){
      shape(c,'M1-24 17-24 7-7 22-7-6 22-4 3-19 3Z',grad(c,-24,23,'#fff49a','#ffb349'),ink,2.6);
      shape(c,'M8-19-4-5 5-5',null,'#fffce0',2);
    }else if(kind==='duo'){
      ox(c,-11,1,31,0,t);ox(c,11,0,31,1,t+.3);
      shine(c,1,15,.45,'#fff5da');
    }
  }
  function item(c,kind,x,y,t,size=42){
    const palette=colors[kind];
    const hover=kind==='air'?sin(t*3.1+y*.04)*3:sin(t*5+x*.011+y*.01)*2.3;
    withPose(c,x,y+hover,size/56,size/56,0,()=>{
      c.lineJoin='round';c.lineCap='round';
      if(palette){
        oval(c,0,0,27,27,palette[1]+'35',null);
        oval(c,0,0,23,23,grad(c,-23,23,palette[0],ink),'#fff2cf',2.1);
        withPose(c,0,0,.71,.71,0,()=>icon(c,kind,t));
        for(let j=0;j<2;j++)shine(c,22*cos(t*2+j*Math.PI),22*sin(t*2+j*Math.PI),.41,palette[1]);
      }else if(kind==='fruit'||kind==='coin'||kind==='medallion'){
        oval(c,0,1,18,19,grad(c,-18,20,'#ffe278','#f27833'),'#8b453c',2.2);
        shape(c,'M-13 9Q-9 18 2 17 12 15 16 6',null,'#db6932',2);
        shape(c,'M-4-15Q-3-24 8-24 6-17-4-15Z','#70c764','#516244',1.6);
        oval(c,-7,-5,4,6,'#fff0a4',null);
        oval(c,8,7,1.8,1.4,'#e56c39',null);oval(c,4,11,1,1,'#e56c39',null);
      }else if(kind==='flag'){
        shape(c,'M-18-19H17V17L0 9-18 17Z','#3578cf','#fff2d0',2.7);
        shape(c,'M0-18H16V15L0 8Z','#de4965',null);
        shape(c,'M-23-21H22M-19-21V-16M18-21V-16',null,'#764f6d',2.9);
        oval(c,-22,-21,2.6,2.6,'#ffc75d','#8d5767',1);oval(c,22,-21,2.6,2.6,'#ffc75d','#8d5767',1);
        shape(c,'M-6-8Q-15-9-14-15-11-12-6-12Q0-16 6-12 11-12 14-15 15-9 6-8L5 0Q0 6-5 0Z',cream,null);
        oval(c,-2.3,-4,1,1.2,ink,null);oval(c,2.3,-4,1,1.2,ink,null);
      }else if(kind==='air'){
        oval(c,0,0,20,20,grad(c,-21,21,'#d8fdffba','#6cd8fb50'),'#e4ffff',2.4);
        shape(c,'M-14-5Q-13-13-7-15M12 8Q11 14 7 15',null,'#fffaff',2.7);
        oval(c,0,2,8,8,'#a9f2fb60','#aef4ff',1.5);
        oval(c,18,-17,4,4,'#c7f7ff8a','#e4ffff',1.4);
      }else if(kind==='heal'){
        oval(c,0,0,22,22,grad(c,-20,20,'#f8ad9e','#e35870'),'#fff3d8',2.5);
        heart(c,0,1,.72,'#fbefde',null);
        shape(c,'M0-10V5M-7-3H7',null,'#e66d79',3.3);
      }else if(kind==='key'){
        withPose(c,0,0,1,1,.47+sin(t*4)*.12,()=>{
          shape(c,'M-4-2A11 11 0 1 1 6-2L6 7H11V13H6V19L1 23-4 21Z',grad(c,-22,23,'#ffef93','#ed9d5e'),'#965349',2.4);
          oval(c,1,-12,4.2,4.2,'#7f606b','#fff0b3',1.6);
        });
      }else if(kind==='relic'||kind==='secret'){
        oval(c,0,0,24,24,kind==='relic'?'#ffd17c54':'#d7a7ff6b',null);
        if(kind==='relic'){
          shape(c,'M-15-16 3-22 17-14 16 14 0 22-17 11Z',grad(c,-20,22,'#d79468','#984e62'),'#5d3555',2.7);
          shape(c,'M-13-12 2-17 12-10 10 9 0 17-12 9Z',null,'#f5c78c',1.8);
          shape(c,'M-7-4Q-4-11 0-4 4-11 7-4L4 2 6 8 0 6-5 9-4 2Z','#ffe2a1',null);
          oval(c,0,0,1.8,2,'#a25868',null);
        }else{
          shape(c,'M0-23 15-12 19 5 0 23-19 5-15-12Z','#aa7bdc','#fff0f9',2.4);
          shape(c,'M0-22 15-12 0-6-15-12Z','#edd2ff',null);
          shape(c,'M0-6 15-12 19 5 0 22Z','#795bb9',null);
          shape(c,'M-15-11 0-5 0 21M15-11 0-5',null,'#eac4fd',1.4);
          shine(c,13,-8,.6,'#fff8ef');
        }
      }
    });
  }
  function aura(c,kind,x,y,t,face){
    const palette=colors[kind];
    if(!palette)return;
    const f=face<0?-1:1;
    const glow=palette[1];
    withPose(c,x,y,f,1,0,()=>{
      c.lineJoin='round';c.lineCap='round';
      const bob=2*sin(t*7);
      const ring=c.createRadialGradient(0,0,4,0,0,40);
      ring.addColorStop(0,glow+'00');ring.addColorStop(.72,glow+'28');ring.addColorStop(1,glow+'00');
      withPose(c,0,-3,1,.22,0,()=>{
        oval(c,0,0,40,40,ring,null);
        oval(c,0,0,29+2*sin(t*9),29+2*sin(t*9),null,glow+'92',2.9);
      });
      for(let j=0;j<5;j++){
        const a=t*3+j*TAU/5;
        const radius=34+4*sin(t*4+j);
        const h=(t*19+j*21)%96;
        shine(c,cos(a)*radius,-h,.29+.15*sin(a+j),j%2?glow:cream);
      }
      if(kind==='star'||kind==='heart'||kind==='duo'){
        const white=kind==='heart';
        const both=kind==='duo';
        const cap=white?'#f0445c':'#378aff';
        const edge=white?'#762d48':'#222e60';
        withPose(c,0,-86+bob*.45,1,1,0,()=>{
          shape(c,'M-22 9Q-26-11-9-15 12-20 22-4L24 2Q3-3-22 9Z',grad(c,-15,9,cap,edge),edge,1.4);
          shape(c,'M-20 8Q-5-1 21 1 30 2 27 7Q17 7 10 6Z',both?'#846be6':cap,edge,1.2);
          if(both){
            shape(c,'M0-16Q15-16 22-4L24 2Q13-3 0 0Z','#ef5274',edge,1.2);
            star(c,-8,-6,.24,'#78c6ff','#e4efff');
            heart(c,8,-7,.24,'#ffd0dc','#fff0e8');
          }else if(white)heart(c,0,-6,.29,'#ffdadc',edge);
          else star(c,0,-6,.3,glow,'#e4efff');
        });
        if(both){
          ox(c,-38,-58+bob,43,0,t);ox(c,39,-59-bob,43,1,t+.17);
          shape(c,'M-26-31Q0-18 26-31',null,'#fff4d988',1.4);
          for(let j=0;j<5;j++){
            const pos=j*10-20;
            withPose(c,pos,-26-.006*pos*pos,1,1,pos*.016,()=>shape(c,'M-3-2H3L0 5Z',j%2?'#fa647f':'#4c9dff',cream,.8));
          }
        }else ox(c,white?-37:41,-57+bob,45,white?1:0,t);
      }else if(kind==='warana'){
        for(let j=0;j<3;j++)withPose(c,-26-j*5,-23-j*12+bob,1,1,sin(t*9+j)*.29,()=>{
          shape(c,'M-8 0Q0-7 8 0 1 6-8 0Z','#86de79','#497b56',1);
          shape(c,'M-5 0H5',null,'#dbf495',1);
        });
        withPose(c,17,-91,.47,.47,.14,()=>icon(c,'warana',t));
        shape(c,'M-15-40Q0-36 15-40L13-33Q0-28-13-33Z','#81ce60','#436a48',1.3);
      }else if(kind==='pepper'){
        for(let j=0;j<3;j++)withPose(c,-29-j*4,-12-j*8+3*sin(t*9+j),.55,.55,sin(t*6+j)*.2,()=>{
          shape(c,'M5 7Q-16 8-18-4-13 0-12-4-7-12-9-17 4-11 4-5 8-3 9-9 17 2 5 7Z',grad(c,-17,8,'#ffc26b','#ec4851'),'#f58c61',1.5);
          shape(c,'M4 6Q-5 7-6 1L-4-4Q-2 1 0 0L2-4Q8 2 4 6Z','#fff0a2',null);
        });
        withPose(c,33,-48+bob,.56,.56,.1,()=>icon(c,'pepper',t));
        shape(c,'M-16-42Q-2-37 16-42L14-35Q0-31-14-35Z','#ffb052','#912e49',1.3);
      }else if(kind==='boto'){
        for(let j=0;j<4;j++){
          const r=3+j*.8;
          oval(c,-29-j*4,-27-j*15+4*sin(t*6+j),r,r,'#ffaed456','#ffd8f0',1.4);
        }
        withPose(c,31,-46+bob,.76,.76,.05*sin(t*7),()=>icon(c,'boto',t));
        shape(c,'M-17-48Q-34-55-40-44-41-35-20-31L-15-37Z','#f99dc8','#a75986',1.6);
        shape(c,'M-33-44Q-27-45-20-42',null,'#ffd8e1',1.6);
      }else if(kind==='shell'){
        for(const side of [-1,1])withPose(c,side*20,-47,side,1,0,()=>{
          shape(c,'M0-23Q24-18 24 4 22 27 1 30L-1 21Q16 11 14-6 12-14 0-17Z',grad(c,-24,30,'#b7f4e1','#4babac'),'#346b7b',1.6);
          shape(c,'M8-15 12-18M14-7 21-8M15 3 24 2M13 13 20 15M7 22 13 25',null,'#e1f7d7',1.3);
        });
        withPose(c,27,-50,.68,.68,.05,()=>icon(c,'shell',t));
      }else if(kind==='macaw'){
        for(const side of [-1,1])withPose(c,side*18,-56,side,1,sin(t*14)*.18,()=>{
          shape(c,'M0-1Q7-14 28-19L27-14 22-9 29-11 27-4 21 1 25 0Q21 10 6 18L0 9Z','#ed6a74','#7c496f',1.8);
          shape(c,'M5 12Q17 1 29-11L27-4 21 1 25 0Q21 10 6 18Z','#5598e5','#545e93',1.2);
          shape(c,'M6 8 20-10M11 12 20 4',null,'#ffd894',1.2);
        });
        withPose(c,-2,-90,.6,.6,-.48,()=>icon(c,'macaw',t));
      }else if(kind==='lily'){
        withPose(c,0,-9,1.17,.58,0,()=>icon(c,'lily',t));
        withPose(c,20,-89+bob*.45,.52,.52,.18,()=>icon(c,'lily',t));
        for(let j=0;j<3;j++)withPose(c,-28-j*5,-20-j*14+4*sin(t*6+j),1,1,t*2+j,()=>{
          shape(c,'M0-5Q7-4 5 0L0 5Q-4 3-4 0Z','#f6a8ce','#fff0df',1);
        });
      }else if(kind==='electric'){
        for(const side of [-1,1])withPose(c,side*(26+2*sin(t*13)),-48,side,1,sin(t*13+side)*.08,()=>{
          shape(c,'M0-27 11-16 5-13 17-2 5 1 15 12 6 16 9 24',null,'#a37046',4);
          shape(c,'M0-27 11-16 5-13 17-2 5 1 15 12 6 16 9 24',null,'#ffef7f',2.6);
        });
        withPose(c,2,-89+bob*.45,.52,.52,.13,()=>icon(c,'electric',t));
      }
    });
  }
  return {enemy,item,aura,ox};
})();

