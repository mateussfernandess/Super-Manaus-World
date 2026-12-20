const Atlas=(()=>{
 const {PI,sin,cos,abs,min,max}=Math,D='#062e44',C='#fff8d6',Y='#ffcf34',B='#125875',G='#096654'
 const glyphs={
 S:'M78 7L75 29Q46 21 32 26Q25 31 37 34L60 40Q83 46 81 68Q80 107 3 96L3 70Q52 81 50 70Q52 66 39 63L21 58Q1 53 2 31Q2 -10 78 7Z',
 U:'M2 0H32V59Q32 72 43 72Q54 72 54 59V0H84V61Q84 100 43 100Q2 100 2 62Z',
 P:'M2 0H47Q85 0 85 36Q85 73 33 71V99H2ZM33 24V47H42Q55 47 55 35Q55 24 42 24Z',
 E:'M2 1H80V26H33V38H72V61H33V74H81V99H2Z',
 R:'M2 0H47Q84 0 84 32Q84 52 67 60L88 99H53L36 66H33V99H2ZM33 24V44H43Q54 44 54 34Q54 24 41 24Z',
 M:'M0 99L4 0H36L51 38L67 0H99L104 99H75L73 49L59 84H44L30 49L28 99Z',
 A:'M-1 99L24 0H66L94 99H62L58 83H33L29 99ZM37 60H54L45 23Z',
 N:'M2 99V1H32L58 48V0H86V99H57L31 53V99Z',
 W:'M0 0H31L37 52L49 8H69L81 52L88 0H118L98 99H67L59 63L49 99H18Z',
 O:'M1 49Q1 0 46 0Q91 0 91 49Q91 100 46 100Q1 100 1 49ZM32 50Q32 74 46 74Q60 74 60 50Q60 26 46 26Q32 26 32 50Z',
 L:'M1 0H33V71H74V99H1Z',
 D:'M2 0H41Q91 0 91 49Q91 99 41 99H2ZM33 26V73H39Q59 73 59 50Q59 26 39 26Z'
 }
 const nodes=[[119,434],[269,295],[425,411],[592,507],[769,398],[932,494],[1106,357],[932,227],[719,192],[477,203],[291,518],[1145,191]]
 const names=['Orla','Feira','Encontro','Igarapé','Pântano','Floresta','Vitórias-Régias','Cidade','Parintins','Covil','Tucumãs','Cristais']
 const curves=[[135,317],[379,273],[554,396],[707,531],[871,368],[1074,507],[1097,223],[854,139],[566,122],[410,532],[1216,274]]
 const paths=new Map()
 function draw(c,mode,s,t){
  const hits=[],v=s.save
  c.save(); c.lineJoin=c.lineCap='round'
  const a=(x,y,k=1,r=0,h=k)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(k,h)},z=()=>c.restore()
  function fill(p,f,b,l){if(f){c.fillStyle=f;c.fill(p,'evenodd')}if(b){c.lineWidth=l;c.strokeStyle=b;c.stroke(p)}}
  function path(d,f,b,l=3){let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p)}fill(p,f,b,l)}
  function box(x,y,w,h,f,r=0,b,l=3){let p=new Path2D();p.roundRect(x,y,w,h,r); fill(p,f,b,l)}
  function o(x,y,w,h,f,b,l=3){let p=new Path2D();p.ellipse(x,y,w,h,0,0,7);fill(p,f,b,l)}
  function grad(y,h,...cols){let g=c.createLinearGradient(0,y,0,h);cols.forEach((f,i)=>g.addColorStop(i/(cols.length-1),f));return g}
  function text(str,x,y,n,f=C,b,l=3,limit=1200){
   c.textAlign='center';c.textBaseline='middle';c.font='1000 '+n+'px "Arial Black", "Arial Rounded MT Bold", Arial,sans-serif'
   if(b){c.strokeStyle=b;c.lineWidth=l;c.strokeText(str,x,y,limit)}
   c.fillStyle=f;c.fillText(str,x,y,limit)
  }
  function hit(action,x,y,w,h){hits.push({action,x:x-w/2,y:y-h/2,w,h});return s.hover===action}
  function buttons(list){
   const icons={sound:'M-16 -6H-10L-2 -13V13L-10 6H-16Z',fullscreen:'M-14 -5V-13H-6M6 -13H14V-5M14 5V13H6M-6 13H-14V5',home:'M-15 -1L0 -14L15 -1H11V12H4V2H-4V12H-11V-1Z',diary:'M-15 -12Q-6 -14 0 -10Q6 -14 15 -12V11Q6 9 0 13Q-6 9 -15 11ZM0 -10V12',shop:'M-16 -2L-12 -12H12L16 -2Q11 5 6 -2Q0 5 -6 -2Q-11 5 -16 -2M-12 2V13H12V2M-4 12V6H4V12'}
   for(let [id,x,y] of list){
    let hot=hit(id,x,y,62,62);a(x,y,hot?1.07:1)
    o(0,4,27,27,D);o(0,0,27,27,hot?B:D,hot?Y:C,3)
    if(id==='help')text('?',0,1,31)
    else path(icons[id],['home','sound'].includes(id)?C:null,C,3)
    if(id==='sound')path(s.mute?'M5 -5L15 5M5 5L15 -5':'M5 -6Q11 0 5 6M10 -11Q22 0 10 11',null,C,3)
    z()
   }
  }
  function button(id,x,y,w,h,label,primary=true,locked=false){
   let hot=hit(id,x,y,w,h+6),r=h/2
   a(x,y-(hot?3:0),hot?1.025:1)
   box(-w/2,-r+7,w,h,primary?'#bc441b':'#022439',r,D,5)
   box(-w/2,-r,w,h,primary?grad(-r,r,hot?'#fffbc2':'#fff582',Y,'#ffa519'):hot?B:D,r,primary?D:C,primary?5:3)
   let fg=primary?D:C
   if(primary&&!locked){
    c.save();c.translate(-w*.34,0);path('M-9 -14L13 0L-9 14Z',D,D,2);z()
    box(-w*.35,-r+4,w*.70,4,'#ffffff77',2)
   }
   text(label,primary&&!locked?w*.056:0,1,h*.45,fg,null,0,w*(primary&&!locked?.68:.84));z()
  }
  function star(x,y,k,f=C,r=0){a(x,y,k,r);path('M0 -15L4 -4L15 0L4 4L0 15L-4 4L-15 0L-4 -4Z',f);z()}
  function logo(word,widths,x,y,k,angle,gold){
   a(x,y,k,angle)
   let w=widths.reduce((u,v)=>u+v+7,-7)
   for(let [dy,f,b,l] of [[14,D,D,22],[7,'#c3312f','#c3312f',13],[2,'#fc6330','#fc6330',10],[0,D,D,10],[0,1,null,0]]){
    let left=-w/2
    for(let i=0;i<word.length;i++){
     let width=widths[i],tilt=[-.06,.018,-.025,.042,-.016,.055][i],j=i-(word.length-1)/2
     a(left+width/2,dy+j*j*.94+(i%2?1:-1),1,tilt);c.translate(-width/2,-50)
     let d=glyphs[word[i]]
     if(f===1){
      path(d,gold?'#ec861c':'#80dbf4')
      c.save();c.clip(paths.get(d),'evenodd');c.translate(0,-6)
      path(d,gold?grad(0,96,'#fffb97','#ffdf28','#ffad18'):grad(0,98,'#fffff5','#fffadd','#ffefbc'))
      c.translate(0,6);path('M-2 -2H130V26L-2 45Z','#ffffff26')
      path(d,null,'#ffffff99',6);z()
     }else path(d,f,b,l)
     z();left+=width+7
    }
   }
   z()
  }
  function plant(x,y,k=1,r=0){
   a(x,y,k,r)
   for(let i=-3;i<=3;i++){
    a(0,0,1-abs(i)*.07,i*.46)
    path('M0 4Q-43 -42 -7 -96Q30 -65 0 4',i%2?'#078465':'#12ae65',D,3)
    path('M0 0Q-12 -48 -7 -94Q-36 -33 0 0',i%2?'#4cc659':'#a2db42');z()
   }
   z()
  }
  function palm(x,y,k,r){
   a(x,y,k,r);path('M-25 10Q-15 -123 6 -203L14 -203Q4 -95 16 10Z','#925138',D,4)
   for(let j=0;j<8;j++)box(-13+j*2,-j*22,23-j,6,'#663736',3)
   for(let i=-4;i<=4;i++){
    a(10,-190,1+(i%2)*.09,i*.6+.046*sin(t*2+i))
    path('M0 0C-22 -57 -4 -127 91 -166L68 -124L61 -134L52 -94L45 -109L36 -66L29 -83L20 -42L14 -55Z',i%2?'#11915d':'#096754',D,3)
    path('M0 0Q-13 -100 90 -165Q-2 -90 0 0',i%2?'#c0e838':'#53cc4a');z()
   }
   for(let i=-1;i<=1;i++)o(12+i*16,-190+abs(i)*11,12,15,'#ffad29',D,3);z()
  }
  function opera(x,y,k){
   a(x,y,k);box(-94,-119,188,119,'#f39678',3,D,4)
   box(-53,-155,106,43,'#ffe8ac',0,D)
   o(0,-157,48,49,'#209296',D,4)
   c.save();let p=new Path2D();p.ellipse(0,-157,47,48,0,0,7);c.clip(p)
   for(let j=-3;j<4;j++)for(let i=-3;i<=3;i++){a(i*25+j%2*12,-167+j*16);path('M-12 0L0 -16L12 0L0 16Z',j%2?Y:'#1565b6',C,2);z()}z()
   box(-3,-221,6,16,Y);o(0,-221,7,7,Y)
   for(let j of [-155,-121,-81,-42,-6])box(j===-155?-55:-99,j,j===-155?110:198,8,C,2)
   for(let i=-4;i<=4;i++)for(let j=0;j<3;j++)box(i*20-7,-110+j*39,14,27,'#884455',7,C)
   box(-42,-78,84,78,'#b64a51');for(let i=-2;i<=2;i++)box(i*20-5,-75,10,75,C)
   path('M-53 -75L0 -109L53 -75Z','#f88164',C,7);o(0,-88,5,5,C);z()
  }
  function river(y){
   box(0,y,1280,721-y,grad(y,720,'#77f2d1','#1ccbd2','#1097bd','#076ca1'))
   for(let i=0;i<150;i++)box((i*183+sin(1.85*t+i)*12)%1410-80,y+8+(i*47)%(720-y),14+i%8*9,i%3+3,i%3?'#e4fff863':'#017baa40',4)
  }
  function boat(x,y,k){
   a(x,y+sin(t*3)*3,k,sin(2*t)*.03)
   o(0,4,91,6,'#fff8bf88')
   box(-50,-52,98,38,C);box(-62,-57,121,9,'#f53c36',4,D)
   for(let i=-3;i<=3;i++)box(i*13-5,-44,10,19,B,2)
   path('M-84 -22H90L69 -1H-67Z',D,D)
   path('M-78 -16H84L78 -10H-73Z','#f73735')
   path('M-30 -57V-81L-3 -73L-30 -65','#fd5c40',D)
   z()
  }
  function flower(x,y,k){
   a(x,y,k)
   for(let i=0;i<5;i++){a(0,0,1,i*PI*2/5);o(0,-11,10,13,'#ff5242',D,2);z()}
   o(0,0,7,7,Y);z()
  }
  function home(){
   box(0,0,1280,720,grad(0,480,'#139de9','#5bdcff','#fffab6'))
   a(941,205,1)
   for(let j=0;j<17;j++){a(0,0,1,j*2*PI/17+t*.021);path('M0 0L-84 -695H77Z','#fffbd522');z()}
   o(0,0,165,165,'#fffac13f');o(0,0,135,135,'#fff9ac');z()
   for(let i=0;i<5;i++){
    a((i*347+t*7+227)%1800-240,78+i%3*73,.85+(i%2)*.25)
    path('M-133 8Q-145 -19 -92 -16Q-75 -50 -49 -36C-35 -91 44 -90 53 -37Q95 -51 106 -16Q152 -20 148 8Z','#fffbe5')
    box(-95,17,103,7,'#fffcde',5);z()
   }
   for(let i=0;i<3;i++){a(721+i*56,180+sin(i*7+t)*25,.75+i%2*.28);path('M-13 -3Q-5 -5 0 4Q4 -5 13 -3',null,D,3);z()}
   for(let j=0;j<2;j++)for(let i=-1;i<19;i++)o(i*84,462,108,125+sin(i*.89+j)*41-j*45,j?'#2ba891':'#69cfb3')
   opera(725,460,.84)
   for(let i=0;i<45;i++){o(i*31,459,36,28+14*cos(i*3),'#108164');o(i*31,468,39,20,G)}
   river(464);boat(684+sin(t*.28)*21,538,.76)
   palm(25,611,1.95,.085);palm(1276,595,1.98,-.16)
   plant(835,599,1.07);plant(1209,612,1.72)
   path('M750 604H1332V732H778Z','#803943',D,5)
   for(let j=0;j<3;j++)for(let i=0;i<10;i++){a(804+59*i+j%2*29,634+29*j);path('M-28 0L0 -27L28 0L0 27Z',(i+j)%2?'#ac5138':'#a64537');z()}
   box(736,581,608,38,'#309a49',19,D,5)
   box(738,577,610,28,'#8ada31',15,D,4)
   box(746,579,606,7,'#e1f754',7)
   for(let i=0;i<12;i++){a(770+52*i,598,1);path('M-6 -3L0 3L6 -3',null,'#51b438',4);z()}
   o(982,583,145,16,'#123b4266')
   Art.hero(c,980,585,1.47,1,false,false,true,t)
   plant(31,750,2.38,.2);plant(161,760,1.07)
   plant(1256,726,1.82,-.2);plant(762,744,1.16);flower(1176,672,1.03);flower(117,664,1.31);flower(721,708,.72)
   path('M576 -25Q865 112 1154 -25',null,D,4)
   for(let i=0;i<=10;i++){
    let q=(i+1)/12
    a(576+578*q,-25+274*q*(1-q),1,.45*(1-q*2)+.04*sin(i+t*3))
    path('M-24 0H24L0 51Z',i%2?'#fa2444':'#1169ed',C,2.6)
    path(i%2?'M0 25C-25 12 -7 2 0 13C7 2 25 12 0 25Z':'M0 6L3 13L11 13L5 19L7 26L0 22L-7 26L-5 19L-11 13L-3 13Z',null,C,2);z()
   }
   a(0,sin(t*2.6)*2)
   logo('SUPER',[83,86,86,82,87],384,89,.823,-.08,false)
   logo('MANAUS',[104,94,86,94,86,82],403,201,1.105,-.051,true)
   logo('WORLD',[118,91,87,74,92],416,319,.94,-.044,false)
   for(let [x,y,k] of [[156,108,1],[621,65,.75],[679,308,1.25],[136,341,.84]])star(x,y,k*(1+.18*cos(t*3+x)),C,.2)
   z()
   a(411,434,1,-.024)
   path('M-213 -19H-295L-271 7L-295 32H-210L-185 13M213 -19H295L271 7L295 32H210L185 13','#cc1536',D,4)
   box(-243,-26,486,54,'#e93039',10,D,5);box(-237,-22,474,4,'#ff8060',2)
   text('CAPÍTULO 1',-153,2,22,'#fff38e',null,0,148);star(-63,1,.45)
   text('A FÚRIA DA BOIUNAWSER',86,2,22,C,null,0,267);z()
   let ongoing=v.done.some(Boolean)||v.coins>0
   button('play',411,536+2*sin(t*3),366,83,ongoing?'CONTINUAR':'JOGAR')
   button('help',411,635,275,52,'COMO JOGAR',false)
   buttons([['sound',1168,48],['fullscreen',1235,48]])
  }
  function tree(x,y,k,hue=0){
   a(x,y,k)
   box(-6,-31,12,35,'#b45c35',4,D,3)
   for(let i of [-1,1,0]){
    a(i*13,-28-(i===0?19:0),i===0?1.12:.89)
    o(0,0,19,21,hue?'#137e71':'#138948',D,3)
    o(0,-4,18,16,hue?'#29ba87':'#5cc73c')
    o(-5,-9,9,6,hue?'#89e861':'#bcf134');z()
   }
   z()
  }
  function lily(x,y,k){
   a(x,y,k,sin(t+x)*.12)
   path('M-3 0L21 11C-4 21 -37 11 -35 -2C-32 -20 37 -19 34 0L31 4Z','#7fda34','#04695a',3)
   path('M-29 -5Q-8 -17 21 -9',null,'#dffa79',3)
   for(let i=-1;i<2;i++){a(0,0,1,i*.91);o(0,-9,5,10,i?'#ff88cc':'#ffcedf','#a93b73',1.5);z()}
   o(0,0,6,3,Y);z()
  }
  function landmark(i){
   if(i===0){palm(38,3,.29,.18);opera(-11,1,.37)}
   if(i===1){
    for(let j of [-1,1]){
     a(j*22,-1,.94)
     box(-19,-41,38,40,'#fff5a9',2,D);box(-15,-26,30,16,'#653141')
     for(let u=-1;u<2;u++)o(9*u,-14,5,5,u===0?'#87de27':'#ff8132')
     path('M-23 -30L-15 -51H15L23 -30Z',j===1?'#e84744':'#207dcc',D,3)
     path('M-14 -31L-8 -50H-3L-4 -31ZM14 -31L8 -50H3L4 -31Z',C)
     box(-23,-32,46,5,C,1,D,2);z()
    }
   }
   if(i===2){
    o(0,-4,55,15,'#1990b6')
    path('M-52 -6Q-28 -18 -13 -15Q-18 -3 31 7Q-42 18 -52 -6','#efaa55')
    boat(3,-7,.66)
   }
   if(i===3){
    tree(-34,-1,.71);tree(32,-8,.62,1)
    for(let j=-2;j<3;j++){box(j*13-5,-24,10,21,'#ffbf60',3,D,2)}
    path('M-37 -26Q0 -54 37 -26M-37 -14Q0 -42 37 -14',null,D,4)
    lily(-35,10,.58)
   }
   if(i===4){
    o(0,0,53,18,'#217f8c')
    plant(-38,-3,.44);plant(30,-2,.53)
    path('M-31 -7Q-27 -31 -11 -27L31 -20Q46 -12 39 -4L33 1L-21 1Z','#79c93c',D,3)
    for(let u of [-14,3]){o(u,-23,9,12,'#eefeaf',D);o(u+2,-21,3,6,D)}
    o(31,-13,3,2,D)
    path('M3 -7H36L28 -1L24 -7L19 -2L15 -7',C,D,2)
   }
   if(i===5){tree(-32,-2,.87,1);tree(34,-2,.72,1);tree(2,-3,1.24);plant(-26,7,.33);flower(26,0,.51)}
   if(i===6){
    o(0,0,57,20,'#1382aa')
    lily(-31,-7,.77);lily(31,0,.67);lily(-1,-3,1.11)
   }
   if(i===7){
    for(let j of [-1,1,0]){
     a(j*26,j?-2:0,j?.79:1.17)
     box(-14,-44,28,44,'#6f55b2',4,D)
     path('M-17 -38L0 -65L17 -38Z','#33ebdf',D,3)
     box(-5,-28,10,16,'#ffef9c',4);star(0,-65,.45,Y);z()
    }
   }
   if(i===8){
    for(let j of [-1,1]){
     a(j*24,-18,.88,.13*j)
     path('M-17 -8Q-39 -9 -29 -31Q-28 -19 -9 -22H9Q28 -19 29 -31Q39 -9 17 -8Z','#ffca38',D)
     box(-20,-28,40,47,j<0?D:C,15,D,3)
     o(0,9,16,11,j<0?'#458ce5':'#fd766d',D)
     for(let u of [-1,1]){o(u*6,8,2,3,D);o(u*9,-6,3,4,j<0?C:D)}
     path(j===1?'M0 -10C-19 -21 -4 -26 0 -20C4 -26 19 -21 0 -10Z':'M0 -28L3 -21L11 -21L5 -16L7 -9L0 -13L-7 -9L-5 -16L-11 -21L-3 -21Z',j===1?'#e8223d':'#2ca0ff')
     z()
    }
   }
   if(i===9){
    path('M-53 2L-46 -43L-29 -29L-19 -65L-8 -46L9 -46L26 -72L30 -34L44 -47L54 3Z','#684076',D,4)
    path('M-38 1Q-26 -51 0 -45Q31 -43 40 1Z','#271b42',D,3)
    path('M-25 -28L-5 -20Q-18 -6 -25 -28M25 -28L5 -20Q18 -6 25 -28','#ff5532',Y,2)
    path('M-17 1V-12H17V1M-12 -9L-10 -3L-6 -9M12 -9L10 -3L6 -9',null,C,3)
    for(let j of [-1,1])star(j*53,-40+9*sin(t*3+j),.45,'#ff6cab')
   }
   if(i===10){
    palm(-26,-2,.27,.09);palm(29,1,.20,-.08)
    for(let j of [-1,1,0]){
     a(j*16,j?-10:-26,.94);o(0,0,15,16,'#ff921c',D,3);o(-4,-4,9,8,'#ffda41');o(-7,-7,4,3,C);path('M0 -15Q-1 -28 14 -24Q14 -16 0 -15','#9fe52f',D,2);z()
    }
   }
   if(i===11){
    for(let j of [-1,1,0]){
     a(j*18,-1,j?.86:1.17,.42*j)
     path('M-12 -8V-44L0 -59L13 -42L11 -9L0 0Z',j?'#bb63ff':'#37c3e9',D,3)
     path('M-10 -9V-43L0 -56L0 -16Z',j?'#ffb6fb':'#88fff4')
     path('M-10 -43L0 -56L10 -43L0 -36Z',C);z()
    }
    star(15,-46,.57+.1*sin(t*4))
   }
  }
  function island(i){
   let [x,y]=nodes[i],sel=s.sel===i,open=v.unlocked[i],done=v.done[i],hot=hit('select:'+i,x,y-8,154,135)
   a(x,y,hot?1.07:1)
   o(0,14,81,31,'#00588754')
   o(0,13,88+2*sin(t*2+i),30,null,sel?'#fff894':'#efffee9c',sel?5:2)
   o(0,8,73,29,'#b46b3a',D)
   o(0,3,74,30,'#ffdd74',D)
   o(0,-5,68,26,i===9?'#845586':'#50ad3e',D)
   o(0,-11,66,21,i===9?'#bc76af':'#ace336')
   o(0,-7,51,13,'#0b694154')
   a(sel?20:0,-10,sel?.77:1);landmark(i);z()
   let w=max(95,Math.min(157,56+names[i].length*10))
   box(-w/2,25,w,32,sel||hot?Y:D,16,sel||hot?D:open?'#ffef69':'#aff5ef',2.5)
   let fg=sel||hot?D:C
   text(names[i],16,42,17,fg,null,0,w-45)
   let badge=-w/2+16
   o(badge,41,12,12,done?'#60e092':i>=10?'#e6a3ff':open?Y:'#9edbd9')
   text(i>=10?'?':String(i+1),badge,42,15,D)
   if(!open||done){
    a(sel?57:50,-26,.89)
    o(0,0,16,16,D,done?'#88fa9d':C,2)
    if(done)path('M-8 0L-2 6L8 -7',null,'#91f692',4)
    else{box(-5,-9,10,13,null,5,C,3);box(-8,-3,16,12,C,3);o(0,2,2,3,D)}
    z()
   }
   z()
  }
  function route(i){
   let from=i===10?2:i===11?6:i-1
   let [x,y]=nodes[from],[X,Y1]=nodes[i],[cx,cy]=curves[i-1]
   let p=new Path2D();p.moveTo(x,y);p.quadraticCurveTo(cx,cy,X,Y1)
   c.save()
   let unlocked=v.unlocked[i]
   if(i>=10)c.setLineDash([2,15])
   fill(p,null,'#005c78b3',i>=10?8:11)
   if(i<10)c.setLineDash([4,13])
   fill(p,null,unlocked?Y:i>=10?'#edc1ff':'#e4fff6',i>=10?5:7)
   z()
  }
  function landscape(){
   river(0)
   path('M-15 340Q224 305 372 403T761 618L-20 647Z',grad(360,630,'#ffdd89','#eba65e','#cc6946'))
   for(let i=0;i<63;i++){
    let x=(i*359)%689
    let y=343+sin(t+i)*2+(i*313)%265
    if(x>300+(y-395)*1.36)continue
    box(x,y,17+i%7*8,3,'#fffea766',3)
   }
   let shore='M-20 338Q117 358 134 249Q141 196 264 181Q337 177 352 129C370 91 464 99 523 71Q561 55 606 -30H-30Z'
   let bank='M1287 319C1220 298 1270 454 1175 443C1112 447 1118 526 1056 536C984 549 1004 599 930 642L1340 653Z'
   for(let d of [shore,bank]){
    a(0,d===bank?-12:13);path(d,'#ffe49a','#eeffdb',6);z()
    path(d,'#92d638','#158c5c',5)
    a(0,d===bank?17:-17);path(d,'#4bc646');z()
   }
   for(let j=0;j<13;j++)tree(j*37-15,159-j*8+24*sin(j*.96),1+.31*cos(j),j%2)
   for(let j=0;j<6;j++)tree(j*24-25,290-j*10+22*cos(j),.9+.21*cos(j),j%2)
   for(let j=0;j<7;j++)tree(1080+j*33,596-j*18+17*cos(j),.96+.23*cos(j),j%2)
   palm(1178,566,.54,-.14);plant(1279,596,1.15);flower(1215,560,.94)
   plant(16,338,.82);flower(54,316,.81);palm(155,187,.41,.12)
   for(let [x,y,k] of [[487,547,.55],[878,557,.6],[860,535,.45],[126,262,.64],[1044,112,.62],[409,113,.45],[373,136,.55],[620,287,.6],[1254,359,.68]])lily(x,y,k)
   for(let [x,y] of [[546,360],[821,268],[214,201],[1000,391],[99,533],[1064,202],[656,443],[404,308],[743,534],[548,137]])star(x,y,.53+.27*cos(3*t+x))
   boat(609+27*sin(t*.31),341,.45);boat(767+31*cos(t*.43),553,.38)
   for(let j=0;j<6;j++){
    let x=(j<3?672:877)+sin(t*.69+j*.32)*35
    a(x,(j<3?286:112)+(j%3)*12+cos(t*2+j)*4,cos(t*.69+j*.32)<0?-.62:.62,.1*sin(j+t*4),.62)
    path('M-8 0Q0 -12 15 0Q0 12 -8 0L-17 7V-7Z','#03588249');z()
   }
   for(let j=0;j<3;j++){
    a(957+41*j+sin(t*.55)*45,326-20*(j%2)+sin(t*3+j)*4,.86)
    path('M-13 -3Q-5 -5 0 4Q4 -5 13 -3',null,D,4);z()
   }
  }
  function walker(){
   let i=s.sel,f=s.from,u=s.travel
   let [x,y]=nodes[f],[X,H]=nodes[i]
   let link=(n,m)=>n===10?m===2:n===11?m===6:m===n-1
   let [cx,cy]=link(i,f)?curves[i-1]:link(f,i)?curves[f-1]:[(x+X)*.5,(y+H)*.5-80]
   let mx=(1-u)*(1-u)*x+2*u*(1-u)*cx+u*u*X-23
   let my=(1-u)*(1-u)*y+2*u*(1-u)*cy+u*u*H+13
   let moving=u<1&&i!==f
   o(mx,my,29,7,'#062e445c')
   Art.hero(c,mx,my,.285,moving&&x>X?-1:1,moving,false,!moving,t)
   if(!moving){
    a(mx,my-101+sin(t*4)*3,.88)
    path('M-13 -8H13L0 6Z',Y,D,4);z()
   }
  }
  function map(){
   landscape()
   for(let i=1;i<nodes.length;i++)route(i)
   for(let i=0;i<nodes.length;i++)island(i)
   walker()
   buttons([['home',46,45],['help',1100,45],['sound',1167,45],['fullscreen',1234,45]])
   box(88,17,318,56,D,28,C)
   text('MAPA DA AVENTURA',246,47,25,C,null,0,287)
   box(553,18,502,54,D,27,C)
   let idx=s.sel,level=LEVELS[idx],open=v.unlocked[idx],done=v.done[idx]
   let counters=[['fruit',String(v.coins)],['flag',v.flags.reduce((x,y)=>x+(y||0),0)+'/36'],['relic',v.relics.filter(Boolean).length+'/12'],['key',String(v.keys)]]
   for(let j=0;j<counters.length;j++){
    let [id,n]=counters[j],x=587+128*j
    Spr.item(c,id,x,45,t,34);text(n,x+55,47,22,j===0?Y:C,null,0,73)
   }
   box(-6,598,1292,132,D,0,C,5)
   box(23,616,6,84,level.color||Y,3)
   let number=idx<10?'FASE '+String(idx+1).padStart(2,'0'):'SEGREDO '+(idx-9)
   c.save();c.font='1000 18px "Arial Black",Arial,sans-serif';c.fillStyle=Y;c.textAlign='left';c.textBaseline='middle'
   let status=number+'    •    '+(done?'CONCLUÍDA':open?'DISPONÍVEL':'BLOQUEADA')
   if(!open)status=idx>=10?'CHAVE NA FASE '+(idx===10?'2   •   PORTAL NA 3':'6   •   PORTAL NA 7'):number+'    •    COMPLETE A FASE '+idx
   c.fillText(status,50,636,313)
   c.font='1000 32px "Arial Black",Arial,sans-serif';c.fillStyle=C;c.fillText(level.name,49,676,477);z()
   for(let j=0;j<3;j++){a(393+j*35,635,.73);c.globalAlpha=(v.flags[idx]||0)>j?1:.33;Spr.item(c,'flag',0,0,t,36);z()}
   a(507,635,.78);c.globalAlpha=v.relics[idx]?1:.33;Spr.item(c,'relic',0,0,t,36);z()
   button('shop',636,657,147,55,'LOJA',false)
   button('diary',817,657,181,55,'DIÁRIO',false)
   button('go',1090,657,310,68,open?(done?'REPETIR':'JOGAR'):'BLOQUEADA',open,!open)
  }
  if(mode==='home')home()
  else map()
  c.restore()
  return hits
 }
 return {draw}
})();
