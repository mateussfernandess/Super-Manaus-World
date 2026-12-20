const Story=(()=>{
 const script={
  intro:[
   ['NOITE EM PARINTINS','Boiunawser roubou os artefatos de Parintins!','Sem a estrela e o coração, o Amazonas virou um caos.'],
   ['SUPER MANAUS','Até o preço do X-Caboquinho subiu?!','Já chega! Vou trazer os artefatos de volta!']
  ],
  showdown:[
   ['BOIUNAWSER','Finalmente chegou...','pequeno guardião de Manaus.'],
   ['SUPER MANAUS','Pequeno é o teu salário, sua minhoca!']
  ],
  ending:[
   ['PARINTINS EM FESTA','Boiunawser foi derrotada! A estrela e o coração','voltaram para os bois. A festa pode continuar!'],
   ['SUPER MANAUS','Agora sim! Um X-Caboquinho bem quentinho','e cinco minutinhos de sossego…'],
   ['CHAMADA RECEBIDA','Maninho… deu problema lá em Presidente Figueiredo.'],
   ['SUPER MANAUS','Mas é muita falta de sossego nessa vida!']
  ]
 }
 function pages(kind){return script[kind].map(line=>line.slice(1).join(' '))}
 function draw(c,kind,index,t){
  const {sin,cos,PI,min,max}=Math,D='#072c42',C='#fff9d7',Y='#ffda47',R='#ee343b'
  const page=script[kind][index],n=index+({intro:0,showdown:2,ending:4})[kind],pop=1-Math.exp(-t*8)
  c.save();c.lineCap=c.lineJoin='round'
  function at(x,y,k=1,r=0){c.save();c.translate(x,y);c.rotate(r);c.scale(k,k)}
  function end(){c.restore()}
  function paint(p,f,b,l){if(f){c.fillStyle=f;c.fill(p)}if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke(p)}}
  function path(d,f,b,l=4){paint(new Path2D(d),f,b,l)}
  function oval(x,y,w,h,f,b,l=4){let p=new Path2D();p.ellipse(x,y,w,h,0,0,7);paint(p,f,b,l)}
  function box(x,y,w,h,f,r=0,b,l=4){let p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,f,b,l)}
  function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,h);colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g}
  function label(str,x,y,n,f=C,b,l=4,width=1200){
   c.font='1000 '+n+'px "Arial Black", Arial, sans-serif';c.textBaseline='middle';c.textAlign='center'
   if(b){c.strokeStyle=b;c.lineWidth=l;c.strokeText(str,x,y,width)}
   c.fillStyle=f;c.fillText(str,x,y,width)
  }
  function title(str,x,y,n,w,angle=-.045){
   at(x,y,.94+.06*pop,angle)
   label(str,0,10,n,D,D,13,w);label(str,0,6,n,R,'#ac3b21',8,w)
   label(str,0,0,n,grad(-n*.39,n*.4,'#fff9a6','#ffdb33','#ffa719'),D,8,w);end()
  }
  function shine(x,y,k=1){
   at(x,y,k*(.8+.2*cos(4*t+x)),.23)
   path('M0 -22L5 -5L21 0L5 5L0 22L-5 5L-21 0L-5 -5Z',C);end()
  }
  function radiance(x,y,k){
   at(x,y,k,t*.09)
   for(let i=0;i<16;i++){at(0,0,1,i*PI/8);path('M0 0L-103 -880H66Z',grad(-880,0,'#fff7bf00','#fff7bf55'));end()}
   end()
  }
  function snake(x,y,k){
   let b=Boss.create('boiunawser')
   b.x=825+sin(t*2.3)*12;b.y=343+cos(2*t)*9
   if(n===2&&t<3.5){b.mode='fireTell';b.tell=.52+.45*cos(14*t)}
   at(x+100*(1-pop),y,k);c.translate(-825,-343);Boss.draw(c,b,t);end()
  }
  function hero(x,y,k,wave=false){
   oval(x,y-2,102*k,13*k,'#10253d66')
   Art.hero(c,x,y,k,1,false,false,wave,t+.2)
  }
  function boards(y){
   box(-20,y,1320,740-y,'#7d3e3d',0,D,6)
   for(let j=0;j<6;j++){
    let x=j*260-146
    box(x,y+2,257,31,'#db8a45',8,D,4)
    box(x+5,y+4,247,7,'#ffca6f',4)
    for(let i of [0,1])oval(x+18+218*i,y+20,4,4,D)
   }
  }
  function storm(){
   box(0,0,1280,720,grad(0,540,'#17163172','#16172924'))
   for(let j=0;j<3;j++){
    at(240+j*430,0,.9,.22-j*.22)
    c.globalAlpha=.3+.25*sin(2*t+j)
    path('M0 -60L-65 104L-21 91L-92 239L14 61L-20 70L50 -60Z','#fef0b1');end()
   }
   for(let i=1;i<=68;i++){
    let h=(i*139-87*t)%650
    at((i*151+36*sin(t+i))%1280,h<0?h+650:h,.6+i%4*.25,t+i)
    oval(0,0,3,6,i%3?'#ff955d99':'#ffdf9e');end()
   }
  }
  function stolen(){
   Scene.back(c,8,52*pop,t,false);storm()
   snake(839,254,1.24)
   for(let i=0;i<2;i++){
    let x=184+i*233
    oval(x,491,96,13,'#10153166')
    Spr.ox(c,x,397+sin(5*t+i)*6,208,i,t)
    let u=.17+.76*(1-Math.exp(-t*2.9)),X=x+u*(380-i*94),H=302-u*(164-i*108)+12*cos(4*t+i)
    for(let j=0;j<16;j++){
     let v=(j/16+t*.43)%1
     oval(x+(X-x)*v,328+(H-328)*v-68*sin(v*PI),3+4*v,3+4*v,i?'#ff92b9':'#80eaff')
    }
    radiance(X,H,.39)
    Spr.item(c,i?'heart':'star',X,H,t,123)
    shine(X-58,H-28,.76);shine(X+50,H+47,.6)
   }
   title('O ROUBO',230,91,69,387)
  }
  function duel(){
   Scene.back(c,9,n===2?430:100,t,false);storm()
   if(n===2){
    radiance(804,293,1.26)
    snake(804,298,1.46);boards(497);hero(257,490,.87)
   }else{
    snake(980,304,1.02)
    radiance(339,308,1.35)
    hero(324,657,1.77+.07*pop,true)
    for(let j=0;j<3;j++){
     at(555,213,1,-.95+j*.54)
     path('M11 -62L-3 -15L-11 -66Z',Y,D,3);end()
    }
   }
  }
  function snack(x,y,k){
   at(x,y,k)
   oval(0,-4,124,21,'#eee4c8',D,4)
   oval(0,-8,96,12,'#bba890')
   box(-89,-37,178,30,'#df802b',15,'#7f3c29')
   path('M-85 -54Q-99 -45 -87 -30Q-67 -16 -34 -28Q2 -15 28 -28Q66 -18 90 -35L84 -51Z','#f8ce49','#a25a25',3)
   box(-95,-59,193,23,'#ff9227',11,'#a14320',3)
   path('M-83 -67H83L93 -43L51 -45L26 -25L0 -42L-41 -48L-70 -33Z','#fff6a7','#b66d28',3)
   path('M-89 -64Q-88 -103 -38 -108Q35 -117 74 -89Q98 -66 83 -58Q-18 -45 -86 -56Z',grad(-104,-51,'#ffd771','#e58a2e'),'#85382f',4)
   for(let i=-2;i<3;i++){at(i*26,-91+Math.abs(i)*4,1,-.55);oval(0,0,4,2,C);end()}
   for(let i=-1;i<=1;i++){
    at(i*35,-108+7*sin(i+t*3),.86,sin(i+t*3)*.14)
    path('M-6 0Q8 -9 1 -21Q-8 -33 5 -46',null,'#fffce4bb',5);end()
   }
   end()
  }
  function phone(x,y,k){
   at(x,y+4*sin(t*29),k,-.16+.06*sin(t*42))
   box(-52,-92,104,184,'#384464',17,D,6)
   box(-44,-81,88,157,grad(-70,70,'#128a8d','#0f5267'),11,D,3)
   box(-16,-85,32,9,D,4)
   oval(0,-37,13,13,C);path('M-23 -4Q0 -36 23 -4Z',C)
   label('MANINHO',0,12,12,C,null,0,77)
   oval(0,48,18,18,'#2fd879')
   path('M-11 41L-5 37L-1 43L-5 46L1 52L5 48L11 52L7 58Q-7 58 -11 41Z',C)
   for(let d of [-1,1]){
    c.save();c.scale(d,1)
    for(let j=0;j<2;j++){
     at(15*j+6*sin(t*12),-23,1)
     path('M66 -27Q87 0 66 27',null,D,11)
     path('M66 -27Q87 0 66 27',null,Y,6);end()
    }end()
   }
   end()
  }
  function cafe(){
   Scene.back(c,n===1?1:0,280+62*pop,t,false)
   if(n!==5){
    for(let j=0;j<16;j++){
     box(j*85-35,-54,86,132+7*sin(j*PI/3),j%2?R:C,33,D,4)
    }
   }
   if(n===1){
    hero(305,535,1.38)
    boards(459);snack(819,445,1.44)
    at(827,176,1,-.03)
    path('M-164 -44V-122M164 -44V-122',null,'#52332b',10)
    box(-252,-65,504,146,'#b4623e',12,D,6)
    box(-240,-54,480,123,'#155653',9,'#ffbd65',5)
    label('X-CABOQUINHO',0,-16,42)
    label('PREÇO EM ALTA',-40,33,28,Y)
    at(127,36+sin(t*4)*3)
    path('M-21 1L0 -22L21 1H10V16H-10V1Z',R,C,3);end();end()
    title('?!',484,157+5*sin(t*5),85,106,.09)
   }else if(n===5){
    hero(296,536,1.32,true)
    boards(471);snack(808,455,1.37)
    at(815,177,1,-.027)
    box(-356,-72,712,150,D,32,C,5)
    label('CRIAÇÃO',0,-31,23,Y)
    label('Mateus Fernandes Leitão',0,20,44,C,null,0,645)
    end();shine(468,132);shine(1162,206)
   }else{
    hero(302,599,1.64)
    boards(476);snack(614,461,1.1)
    radiance(944,320,.98)
    phone(944,332,1.43)
    title('TRIIM!',850,146,68,339,-.08)
   }
  }
  function celebration(){
   Scene.back(c,8,170+56*pop,t,false)
   radiance(640,296,1.14)
   for(let j=0;j<85;j++){
    at((j*197+50*sin(j+t*2))%1320,(j*133+t*90)%565-22,1,j+t*(1+j%4))
    box(-5,-9,10,17,[R,Y,'#36d6ff',C,'#64ea76'][j%5],2);end()
   }
   boards(494);hero(640,492,1.1,true)
   for(let j=0;j<2;j++){
    let x=j?995:285
    oval(x,485,115,13,'#0c334575')
    Spr.ox(c,x,350+12*sin(5*t+j),272,j,t)
    Spr.item(c,j?'heart':'star',x+(j?-1:1)*123*(1-pop),165+6*cos(3*t+j)+51*(1-pop),t,88)
    shine(x-71,172);shine(x+75,151,.74)
   }
   title('VITÓRIA!',640,86,97,580,-.035)
  }
  function falls(){
   Scene.back(c,5,1020+pop*80,t,false)
   path('M-30 286L94 134L200 173L277 108L492 177L618 151L790 214L937 157L1025 114L1250 178L1310 68V547H-30Z','#334e4d')
   for(let i=0;i<24;i++){
    let x=i*56,y=158+cos(i*.71)*55
    box(x-6,y,62,384,i%2?'#6c4d42':'#925942',16,'#483d39',4)
    box(x+2,y+4,17,271,'#b47852',8)
   }
   for(let j=0;j<3;j++){
    let x=[572,856,1103][j],h=[184,118,163][j],w=[147,247,155][j]
    at(x,h)
    let H=484-h
    box(-w/2,-3,w,H+10,grad(0,H,'#b2f9ea','#48cee0','#1893b8'),23)
    for(let i=0;i<16;i++){
     let X=-w*.46+i*w*.061
     box(X,0,w*.054,H,i%3?'#b7fff75c':'#ffffffa1',8)
     box(X,(t*260+i*107)%(H-56),5,46,'#f8ffffac',4)
    }
    end()
   }
   box(0,461,1280,259,grad(461,720,'#37dcce','#0c8998'))
   for(let j=0;j<3;j++){
    let x=[572,856,1103][j]
    for(let i=-6;i<=6;i++)oval(x+i*18,460+10*sin(i+t*4),35,22+10*cos(i+t*5),'#c2fff8')
    for(let i=0;i<18;i++)oval(x+117*sin(i*9),469-51*((t*1.1+i*.43)%1),3,6,'#edfffacc')
   }
   box(0,0,1280,527,grad(0,527,'#052d40a6','#06433d8f','#07344011'))
   for(let j=0;j<2;j++){
    at(j?1300:0,470,1)
    for(let i=0;i<10;i++){
     at(0,0,1,(j?-1:1)*i*.19)
     path('M0 0Q-73 -106 18 -221Q80 -122 0 0Z',i%2?'#149150':'#0a6348',D,5)
     path('M0 0L18 -215Q45 -124 0 0Z','#51b340');end()
    }
    end()
   }
   path('M0 485Q45 439 93 490Q130 454 193 488Q255 470 338 488L429 491L487 559H0Z','#504344',D,4)
   path('M0 482Q57 437 95 479Q149 437 201 482H388Q421 459 448 491Q445 510 411 509L0 510Z','#81c542',D,4)
   hero(270,495,1.39)
   at(837,139,1,-.04)
   box(-157,-29,314,58,R,27,D,5);label('CAPÍTULO 2',0,1,33);end()
   title('O MISTÉRIO DAS',834,227,64,657)
   title('CACHOEIRAS',841,320,88,733)
   shine(543,146);shine(1192,214);shine(1094,385)
   label('CONTINUA…',844,415,29,C,D,6)
  }
  function dialogue(){
   box(33,544,1214,161,'#052235bb',32)
   box(33,537,1214,161,D,32,C,5)
   let w=max(252,page[0].length*16+50)
   box(70,509,w,52,n===2?'#49deaa':Y,26,D,4)
   label(page[0],70+w/2,537,23,D,null,0,w-31)
   for(let i=0;i<script[kind].length;i++)oval(875+i*16,555,5,5,index===i?Y:'#5c8693')
   for(let j=1;j<page.length;j++){
    let line=page[j]
    c.font='1000 31px "Arial Black", Arial, sans-serif'
    let width=min(855,c.measureText(line).width)
    label(line,74+width/2,page.length===2?621:599+45*(j-1),31,C,null,0,855)
   }
  }
  ;[stolen,cafe,duel,duel,celebration,cafe,cafe,falls][n]()
  dialogue()
  c.restore()
 }
 return {draw,pages}
})();
