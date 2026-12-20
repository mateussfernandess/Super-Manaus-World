// Chapter controller. Coordinates are in 1280 x 720 logical pixels.
const canvas=document.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false})
const {sin,cos,max,min,abs,hypot,sign,PI}=Math, clamp=(n,l,h)=>min(h,max(l,n)), storeKey='manaus.c1.v1'
const powers={star:'Estrela • ímã e investida',heart:'Garantido • resgate',warana:'Waraná • salto triplo',pepper:'Pimenta • tiro duplo',boto:'Boto • fôlego infinito',shell:'Tracajá • defesa',macaw:'Arara • segure o salto',lily:'Vitória-régia • andar na água',electric:'Poraquê • descarga',duo:'Dois bois • rajada tripla'}
const fresh=()=>({done:Array(12).fill(false),unlocked:[true,...Array(11).fill(false)],flags:Array(12).fill(0),relics:Array(12).fill(false),best:Array(12).fill(0),found:[],keys:0,coins:0,lives:3,sel:0,reserve:'',outfit:0,owned:[0],mute:false,story:false,bonus:0})
let save=fresh(),local=true
try{Object.assign(save,JSON.parse(localStorage.getItem(storeKey)||'{}'))}catch{local=false}
function persist(){try{localStorage.setItem(storeKey,JSON.stringify(save))}catch{local=false}}
const keys=new Set(),hands=new Map(),pad=new Set(),down=(...names)=>names.some(k=>keys.has(k)||pad.has(k)||[...hands.values()].includes(k))
let t=0,clock=0,cam=0,L,p,mode='home',sel=save.sel,from=sel,travel=1,touch=matchMedia('(pointer:coarse)').matches,hover='',hits=[],panel='',page=0,story=0
let streams=[],boss,items,plats,mobs,shots,particles=[],earned,flags,respawn,lastSafe,checkpoint,wet,finishTime,shake=0,toast='',expire=0,idle=0
function info(s,d=2.4){toast=s;expire=clock+d}
function track(n){Sfx.track(n)}
function start(id){
 L=LEVELS[id];sel=id;save.sel=id;mode='play';t=cam=checkpoint=earned=flags=idle=0;panel='';boss=null;wet=L.water
 p={boost:0,x:105,y:wet?390:590,dy:0,v:0,ground:!wet,jumps:0,face:1,hp:4,safe:1.4,power:'',timer:0,shield:false,air:14,grace:.1,buf:0,cd:0,kick:0,block:0,platform:null}
 shots=[];particles=[];respawn=lastSafe={x:p.x,y:p.y};plats=L.platforms.map(a=>({...a,x0:a.x,y0:a.y}))
 items=L.items.filter(a=>a.kind!=='air'||L.water).map(a=>({...a}))
 // Separate clustered rewards and make the upper paths readable.
 let menu=0
 for(let a of items)if(a.kind!=='fruit'){
 if(a.kind==='heal')a.food=['X-Caboquinho','açaí','tacacá','X-Caboquinho'][menu++%4]
 for(let b of items)if(b!==a&&b.kind==='fruit'&&hypot(b.x-a.x,b.y-a.y)<52)b.hidden=true
 if(a.kind in powers||a.kind==='key')for(let b of items)if(['heal','flag','air'].includes(b.kind)&&hypot(b.x-a.x,b.y-a.y)<65)a.x-=85
 }
 mobs=L.enemies.map(a=>({...a,ox:a.x,oy:a.y,face:-1,cd:1.5}))
 streams=wet?items.filter(a=>a.kind==='air'&&a.x>1200&&a.x<L.width-1500).filter((a,i)=>i%2===0).map(a=>({x:a.x,y:a.y})):[]
 if(id===3){for(let [x,y,type] of [[1980,440,'puffer'],[4100,300,'arapaima'],[7340,490,'eel']])mobs.push({x,y,type,ox:x,oy:y,face:-1,range:115,speed:44,cd:1})}
 info(wet?'Atravesse os anéis dourados para escapar da correnteza.':L.hint,4);track(id);Sfx.say(wet?'water':'start');persist()
}
function jump(){if(mode==='play'&&!wet)p.buf=.155}
function sparkle(x,y,color='#ffcd35',n=13){
 for(let i=0;i<n;i++)particles.push({x,y,color,v:(Math.random()-.5)*440,dy:-Math.random()*335,ttl:.35+Math.random()*.55})
}
function equip(k,swap=true){
 if(!k)return
 if(k==='heart'){p.shield=true;p.hp=min(4,p.hp+1)}
 else{if(swap&&p.power&&p.power!==k&&p.power!=='star'&&!save.reserve)save.reserve=p.power
 p.power=k;p.timer=k==='star'?8:0;p.block=0}
 info(powers[k]);Sfx.play('power');Sfx.say(k);sparkle(p.x,p.y-60,'#8affee',24)
}
function reserve(){if(!save.reserve||mode!=='play')return;let k=save.reserve;save.reserve='';equip(k);persist()}
function collect(a){
 let k=a.kind;a.got=true;sparkle(a.x,a.y,k==='air'?'#6deaff':'#ffdf52',k==='fruit'?4:16)
 if(k in powers){equip(k);return}
 if(k==='fruit'){save.coins++;earned++;Sfx.play('coin');if(++save.bonus>=100){save.bonus-=100;save.lives++;info('100 tucumãs • vida extra!');Sfx.play('heal')}return}
 if(k==='heal'){
 if(a.food==='açaí'){p.boost=6;info('Açaí • velocidade por 6 segundos');Sfx.say('!Segura que o pai tá motorizado!')}
 else{p.hp=a.food==='tacacá'?4:min(4,p.hp+1);info(a.food==='tacacá'?'Tacacá • energia total':'X-Caboquinho • um coração')}
 Sfx.play('heal');return}
 if(k==='air'){p.air=14;Sfx.play('air');return}
 if(k==='secret'){let id=L.id===2?10:11
 if(!save.unlocked[id]&&!save.keys){info('Busque a chave na fase anterior');a.got=false;return}
 if(!save.unlocked[id]){save.keys--;save.unlocked[id]=true}
 info('Rota aberta • '+LEVELS[id].name,4);Sfx.say('secret')}
 if(k==='key'){if(!save.found.includes(L.id)){save.keys++;save.found.push(L.id)}info('Chave dourada • procure o portal na próxima fase!')}
 if(k==='relic'){save.relics[L.id]=true;info('Muiraquitã • nova página no diário');Sfx.say('secret')}
 if(k==='flag'){flags++;save.flags[L.id]=max(save.flags[L.id],flags);info('Estandarte '+flags+'/3');if(flags===3){save.coins+=30;p.hp=4;info('Trio completo • 30 tucumãs e energia total')}}
 Sfx.play(k==='flag'?'flag':'secret');persist()
}
function relocate(a){
 Object.assign(p,{x:a.x,y:a.y,v:0,dy:0,jumps:0,air:14,safe:2.4,platform:null,ground:!wet,grace:.12})
 cam=clamp(p.x-388,0,L.width-1280);shots=[]
}
function hurt(fall=false){
 if(mode!=='play'||(!fall&&(p.safe>0||p.power==='star')))return
 if(p.shield){p.shield=false;if(fall)relocate(lastSafe);p.safe=2;info('Garantido salvou!');Sfx.play('heal');return}
 if(!fall&&p.power==='shell'&&p.block<=0){p.block=4;p.safe=1.7;Sfx.play('stomp');return}
 p.hp--;shake=.25;p.safe=1.8;Sfx.play(fall?'splash':'hurt');Sfx.say(fall?'fall':'hurt')
 if(p.hp<=0){
 if(save.lives>1){save.lives--;p.hp=4;relocate(respawn);info('Vida extra • de volta à ação!');persist()}
 else{save.lives=3;mode='lost';Sfx.play('lose');Sfx.say('lose');persist()}return}
 if(fall)relocate(lastSafe)
 else if(!wet){p.dy=-345;p.v=-p.face*195;p.ground=false}
}
function finish(){
 if(mode!=='play')return
 finishTime=t;mode='win';let id=L.id;save.done[id]=true;save.best[id]=min(save.best[id]||Infinity,t)
 if(id<9)save.unlocked[id+1]=true
 save.sel=id<9?id+1:id;persist();track(16);Sfx.play('win');Sfx.say(id===9?'final':'win')
}
function attack(){
 if(p.cd>0)return
 let k=p.power,boost=k==='duo'||k==='pepper'||k==='electric'
 p.cd=boost?.255:.405;p.kick=.18;Sfx.play('attack')
 let target=boss?{x:boss.x+cam,y:boss.y}:mobs.filter(a=>!a.dead&&abs(a.x-p.x)<630&&(a.x-p.x)*p.face>=-20&&abs(a.y-p.y)<210).sort((a,b)=>abs(a.x-p.x)-abs(b.x-p.x))[0]
 let dir=boss?sign(target.x-p.x)||1:p.face,angle=target?Math.atan2(target.y-p.y+46,abs(target.x-p.x)):0
 for(let offset of k==='duo'?[-.22,0,.22]:k==='pepper'?[-.11,.11]:[0]){
 let r=offset+angle;shots.push({x:p.x+dir*25,y:p.y-46,v:cos(r)*dir*760,dy:sin(r)*760,kind:k,ttl:boss?.715:boost?1.05:.66})}
}
function enterArena(){
 cam=L.width-1280;boss=Boss.create(L.boss);p.hp=4;p.air=14;shots=[];p.safe=2.2
 wet=L.boss==='baiacu';p.y=wet?390:585;p.x=cam+112;p.v=p.dy=0;respawn=lastSafe={x:p.x,y:p.y}
 if(L.id===9)p.power='duo'
 track(12+[1,4,7,9].indexOf(L.id));Sfx.play('boss');Sfx.say(({1:'fish',4:'jacare',7:'baiacu',9:'boss'})[L.id])
 info('Segure X para atacar quando a guarda abrir',3)
}
function enemies(dt){
 for(let a of mobs){
 if(a.dead||abs(a.ox-p.x)>1050)continue
 let k=a.type,fly=/^(vulture|fish|mosquito|wasp|bat|toucan|ghost)$/.test(k)||wet
 let u=t*a.speed/a.range+a.ox*.1,dx=p.x-a.x,dy=p.y-48-a.y
 if(wet&&/piranha|candiru|shark/.test(k)&&hypot(dx,dy)<320&&abs(a.ox-p.x)<460){
 let v=(k==='candiru'?260:133)*dt/max(hypot(dx,dy),1);a.x+=dx*v;a.y+=dy*v;a.face=sign(dx)||1
 }else{
 let nx=a.ox+sin(u*(k==='cart'?2.8:1))*a.range
 a.face=sign(nx-a.x)||1;a.x+=(nx-a.x)*min(1,dt*12)
 a.y=a.oy+(fly?sin(u*2)*46:-26)-(k==='frog'||k==='monkey'?max(0,sin(t*3))*86:0)
 }
 let r=k==='puffer'&&sin(t*3)>.1?58:k==='eel'&&sin(t*3)>.6?87:37
 a.rangeHit=r
 if(hypot(p.x-a.x,p.y-45-a.y)<r+19){
 if(p.power==='star'||(p.power==='shell'&&abs(p.v)>270)||(!wet&&p.dy>=0&&p.y<a.y+12)){
 a.dead=true;Sfx.play('stomp');sparkle(a.x,a.y);if(!wet&&p.power!=='star'){p.dy=-540;p.jumps=1}
 }else hurt()}
 }
}
function projectiles(dt){
 let hit=false
 for(let s of shots){s.x+=dt*s.v;s.y+=dt*s.dy;s.ttl-=dt
 if(boss){if(hypot(s.x-cam-boss.x,s.y-boss.y)<boss.r+12){s.ttl=0;hit=true}}
 else for(let a of mobs)if(!a.dead&&hypot(s.x-a.x,s.y-a.y)<(s.kind==='electric'?110:44)){
 a.dead=true;sparkle(a.x,a.y);Sfx.play('stomp');if(Math.random()<.16)Sfx.say('kill');if(s.kind!=='electric'){s.ttl=0;break}
 }}
 shots=shots.filter(s=>s.ttl>0)
 if(!boss)return
 for(let ev of Boss.step(boss,dt,t,{...p,x:p.x-cam},hit)){
 if(ev==='hurt')hurt()
 if(ev==='hit'){Sfx.play('hit');sparkle(boss.x+cam,boss.y,'#fff694',15)}
 if(ev==='phase'){Sfx.play('phase');if(L.id===9)p.hp=min(4,p.hp+1);p.safe=2;wet=boss.water||L.id===7;p.dy=0;p.y=min(550,p.y);if(L.id===9&&boss.phase===3)equip('duo',false)}
 if(ev==='bounce')p.dy=-455
 if(ev==='win')finish()
 }
}
function step(dt){
 let dx=+down('ArrowRight','KeyD')-down('ArrowLeft','KeyA'),dy=+down('ArrowDown','KeyS')-down('ArrowUp','KeyW'),hold=down('Space','KeyW','ArrowUp')
 p.safe=max(0,p.safe-dt);p.kick-=dt;p.block-=dt;p.cd-=dt;shake=max(0,shake-dt)
 if(p.power==='star'&&(p.timer-=dt)<=0)p.power=''
 if(dx)p.face=dx
 idle=dx||hold||dy||down('KeyX')?0:idle+dt;if(idle>15){idle=0;Sfx.say('idle')}
 if(down('KeyX','KeyJ'))attack()
 p.boost=max(0,p.boost-dt);let speed=p.boost>0?440:down('ShiftLeft','ShiftRight')?455:365
 if(wet){speed=p.power==='boto'?430:323;if(down('Space')&&!dy)dy=-1;speed/=max(1,hypot(dx,dy))}
 p.v+=(dx*speed-p.v)*min(1,dt*(wet?6:p.platform?.kind==='ice'?4:16))
 p.x=clamp(p.x+p.v*dt,boss?cam+28:25,L.width-30)
 for(let a of plats)if(a.move||a.kind==='drum'){
 let key=a.move||'y',prev=a[key];a[key]=a[key+'0']+(a.amp||12)*sin(t*(a.speed||6.28)+(a.phase||0))
 if(p.platform===a)p[key]+=a[key]-prev}
 if(wet){
 p.ground=false;p.platform=null;p.dy+=(dy*speed-p.dy)*min(1,dt*8);p.y=clamp(p.y+dt*p.dy,160,boss?570:657)
 if(!boss&&p.power!=='boto'){p.air-=dt;if(p.air<3&&p.air+dt>=3)Sfx.say('air');if(p.air<=0){p.air=8;hurt()}}
 }else{
 p.grace-=dt;p.buf-=dt
 if(p.buf>0&&(p.grace>0||p.jumps<(p.power==='warana'||p.power==='duo'?3:2))){
 p.jumps=p.grace>0?1:p.jumps+1;p.dy=p.jumps===1?-755:-680;p.buf=p.grace=0;p.ground=false
 Sfx.play(p.jumps===1?'jump':'double');if(p.jumps>1)sparkle(p.x,p.y,'#fff6be',6)}
 let prev=p.y;p.dy+=1850*dt;if(!hold&&p.dy<-250)p.dy+=dt*800
 if(hold&&p.power==='macaw')p.dy=min(p.dy,95)
 p.y+=p.dy*dt;if(p.y<111){p.y=111;p.dy=max(0,p.dy)}
 p.ground=false;p.platform=null
 let land=null
 for(let a of plats)if(p.x>a.x-16&&p.x<a.x+a.w+16&&prev<=a.y+2&&p.y>=a.y&&p.dy>=0&&(!land||a.y<land.y))land=a
 if(!land&&p.power==='lily'&&p.y>=628&&p.dy>0)land={x:0,y:628,w:L.width,kind:'water'}
 if(land){p.y=land.y;p.dy=p.jumps=0;p.grace=.115;p.ground=true;p.platform=land
 if(land.kind!=='water'&&!land.move&&p.x>land.x+40&&p.x<land.x+land.w-40)lastSafe={x:p.x,y:p.y}}
 if(!p.ground&&p.grace<=0&&!p.jumps)p.jumps=1
 if(p.y>775){hurt(true);return}
 }
 if(!boss){
 if(wet){
  for(let g of streams)if(!g.crossed&&abs(g.x-p.x)<40){
   if(abs(g.y-p.y+45)<94){g.crossed=true;save.coins+=5;earned+=5;sparkle(g.x,g.y,'#73ffdb',23);Sfx.play('coin')}
   else if(abs(g.x-p.x)<19&&!g.miss){g.miss=true;hurt()}
  }
 }
 cam=clamp(cam+(p.x-378-cam)*dt*7,0,L.width-1280)
 let dest=wet?{x:p.x,y:p.y}:lastSafe
 if(dest.x>checkpoint+2450&&dest.x<L.width-1500){checkpoint=dest.x;respawn=dest;info('Parada pro tacacá • ponto de retorno');Sfx.play('checkpoint');persist()}
 for(let a of items)if(!a.hidden&&!a.got&&abs(a.x-p.x)<220){
 let r=hypot(p.x-a.x,p.y-46-a.y)
 if(p.power==='star'&&a.kind==='fruit'&&r<210){a.x+=(p.x-a.x)*dt*14;a.y+=(p.y-45-a.y)*dt*14}
 if(r<(a.kind==='fruit'?50:a.kind==='air'?74:66))collect(a)}
 enemies(dt)
 if(mode!=='play')return
 if(L.boss&&p.x>L.width-1220)enterArena()
 else if(!L.boss&&p.x>=L.width-140&&p.y<660)finish()
 }
 projectiles(dt)
}

