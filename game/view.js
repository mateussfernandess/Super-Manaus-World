const navy='#062e41',cream='#fff7d7',gold='#ffcf34',mint='#7ff4d5'
function box(x,y,w,h,r,f,b,l=3){c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke()}}
function txt(s,x,y,n=24,f=cream,w=1200,align='center',bold=true){
 c.textAlign=align;c.textBaseline='middle';c.fillStyle=f;c.font=(bold?'900 ':'600 ')+n+'px "Arial Black",Arial,sans-serif';c.fillText(s,x,y,w)}
function btn(action,label,x,y,w,h=58,primary=false){
 hits.push({action,x:x-w/2,y:y-h/2,w,h})
 let hot=hover===action
 box(x-w/2,y-h/2+5,w,h,h/2,primary?'#ad5123':'#031d29',navy,3)
 box(x-w/2,y-h/2,w,h,h/2,hot?mint:primary?gold:navy,primary?navy:cream,3)
 txt(label,x,y+1,min(25,h*.46),hot||primary?navy:cream,w-22)
}
function badge(s,x,y,w=320,n=20){box(x-w/2,y-21,w,42,20,navy+'ee',cream,2);txt(s,x,y+1,n,cream,w-26)}
function hero(){
 c.save();c.translate(p.x,p.y)
 if(p.ground){c.fillStyle='#05243266';c.beginPath();c.ellipse(0,0,34,7,0,0,7);c.fill()}
 if(p.safe>0&&p.safe<1.15&&sin(t*30)<0)c.globalAlpha=.5
 if(wet){c.translate(0,-41);c.rotate(p.face*(.42+abs(p.v)*.0016)+sin(t*6)*.07);c.translate(0,43)}
 else{if(p.ground&&down('ArrowDown','KeyS'))c.scale(1.13,.68)
 if(p.kick>0)c.rotate(.07*p.face*sin(PI*p.kick/.18))}
 Art.hero(c,0,0,.32,p.face,abs(p.v)>25||wet,!p.ground&&!wet,false,t,{swim:wet,crouch:down('ArrowDown','KeyS'),firing:p.kick>0,dy:p.dy,hurt:p.safe>0&&p.safe<1,win:mode==='win',idle})
 if(p.power)Spr.aura(c,p.power,0,0,t,p.face)
 if(p.shield)Spr.ox(c,-56*p.face,-72+sin(t*5)*6,50,1,t)
 if(save.outfit===1){txt('★',3*p.face,-88,20,'#92f6ff')}
 if(save.outfit===2){txt('♛',0,-102,38,gold)}
 if((save.outfit===3||p.boost>0)&&abs(p.v)>75)for(let j=0;j<5;j++)txt('✦',-p.face*(37+j*18),-28+sin(t*9+j)*21,23-3*j,j%2?mint:gold)
 c.restore()
}
function snack(a){
 c.save();c.translate(a.x,a.y+sin(t*4)*4)
 c.fillStyle='#fff7d8bb';c.beginPath();c.arc(0,0,29,0,7);c.fill()
 if(a.food==='X-Caboquinho'){
 box(-22,-13,44,17,[14,14,3,3],'#ffb748',navy,2)
 box(-24,1,48,7,4,'#e85d21',navy,2);box(-21,8,42,7,4,'#fff69f',navy,2)
 for(let j=0;j<3;j++)box(-11+j*9,-8,3,2,1,cream)
 }else{
 box(-22,-5,44,22,[3,3,17,17],a.food==='açaí'?'#982486':'#7b4731',navy,3)
 box(-24,-9,48,12,6,a.food==='açaí'?'#642062':gold,navy,2)
 if(a.food==='açaí')for(let j=0;j<3;j++)box(-15+9*j,-15+sin(j*5)*3,12,11,6,'#ab5cc1',navy,2)
 else txt('≈',0,-15,24,'#448036')}
 c.restore()
}
function world(){
 Scene.back(c,L.id,cam,t,wet)
 c.save();c.translate(-cam+(shake?sin(t*120)*shake*18:0),0)
 for(let a of plats)if(a.x-cam<1300&&a.x+a.w>cam-20)Scene.tile(c,a.kind,a.x,a.y,a.w,a.h,t,L.id)
 if(!L.boss){let x=L.width-135;box(x-5,281,10,304,4,'#ffe9af',navy);box(x-168,291,169,60,8,'#ec4241',navy,4);txt('CHEGADA',x-83,322,23);Spr.ox(c,x,269,97,L.id%2,t)}
 if(!boss){
 for(let g of streams)if(!g.crossed&&abs(g.x-cam-640)<710){
 c.save();c.translate(g.x,g.y)
 for(let j=-46;j<46;j++){let y=j*16+(t*76)%16;if(abs(y)>105){c.fillStyle=j%2?'#eb69578c':'#ffc0708c';c.fillRect(sin(j*1.1+t)*6-8,y,18,10)}}
 c.beginPath();c.ellipse(0,0,38,101,0,0,PI*2);c.strokeStyle=gold;c.lineWidth=7;c.stroke();c.restore()
 }
 for(let a of items)if(!a.got&&!a.hidden&&abs(a.x-cam-640)<715){
 let k=a.kind,s=k==='fruit'?33:k==='air'?46:k==='flag'?66:59
 if(k in powers||['relic','key','secret','flag'].includes(k)){
 c.fillStyle='#ffe89166';c.beginPath();c.arc(a.x,a.y,35+sin(4*t)*3,0,7);c.fill()
 for(let i=0;i<3;i++)txt('✦',a.x+cos(t*2+i*2.1)*39,a.y+sin(t*2+i*2.1)*39,16,'#fffba5')}
 if(a.food)snack(a);else Spr.item(c,k,a.x,a.y,t,s)}
 for(let a of mobs)if(!a.dead&&abs(a.x-cam-640)<745){
 if(a.rangeHit>40){c.beginPath();c.arc(a.x,a.y,a.rangeHit+6,0,7);c.fillStyle='#ffe24935';c.fill();c.strokeStyle='#ffed72';c.lineWidth=3;c.stroke()}
 if(a.type==='puffer'&&a.rangeHit>40){c.save();c.translate(a.x,a.y);c.scale(1.82,1.82);Spr.enemy(c,a.type,0,0,t,a.face);c.restore()}
 else Spr.enemy(c,a.type,a.x,a.y,t,a.face)}
 c.save();c.translate(cam,0);LocalFX.draw(c,t,L,p,cam);c.restore()
 }else{c.save();c.translate(cam,0);Boss.draw(c,boss,t);c.restore()}
 for(let a of shots){
 let col=a.kind==='electric'?mint:a.kind==='pepper'?'#ff642b':gold
 box(a.x-(a.v<0?1:29),a.y-5,30,10,5,col+'99');box(a.x-11,a.y-11,22,22,11,col,navy,2);txt('✦',a.x,a.y,17,'white')}
 for(let q of particles){c.save();c.translate(q.x,q.y);c.rotate(q.ttl*12);box(-4,-4,8,10,2,q.color);c.restore()}
 hero();c.restore();Scene.front(c,L.id,cam,t,wet)
 hud()
}
function hud(){
 box(17,15,400,60,30,navy,cream,3)
 for(let i=0;i<4;i++)txt('♥',46+32*i,46,31,i<p.hp?'#ff5353':'#607685')
 txt('×'+save.lives,182,45,20,cream,45);Spr.item(c,'fruit',233,45,t,40);txt(earned,273,46,21,gold,48);Spr.item(c,'flag',327,45,t,36);txt(flags+'/3',373,46,19)
 btn('sound',save.mute?'×':'♫',1165,43,58,55);btn('pause','Ⅱ',1234,43,58,55)
 if(boss){
 box(432,13,685,72,23,navy,cream,3);txt(boss.title+'   •   '+boss.phase+'/3',455,35,20,cream,300,'left');txt(boss.attackName,1090,35,19,boss.vulnerable?mint:gold,322,'right')
 box(455,54,635,15,7,'#213f50');box(455,54,max(0,635*boss.hp/boss.max),15,7,boss.vulnerable?mint:'#fa5150')
 badge(boss.vulnerable?'Guarda aberta! Aproxime e segure X':boss.hint,765,113,590,18)
 }else{
 box(434,15,667,60,30,navy,cream,3);txt((L.id<10?String(L.id+1).padStart(2,'0'):'★')+'   '+L.name,464,46,21,cream,329,'left')
 box(816,40,203,11,6,'#406273');box(816,40,max(9,203*p.x/L.width),11,6,mint);txt(Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,0),1055,46,19,gold)
 }
 if(wet&&!boss){box(24,85,246,36,18,navy);txt('AR',52,103,16);box(82,96,169*clamp(p.air/14,0,1),14,7,p.air<4?'#ff5544':mint)}
 if(p.power){let k=p.power,y=wet&&!boss?152:106;box(23,y-21,312,42,20,navy+'e8');Spr.item(c,k,48,y,t,35);txt(powers[k]+(p.timer>0?' '+Math.ceil(p.timer)+'s':''),75,y+1,17,cream,246,'left')}
 if(save.reserve){let y=174;btn('swap','Q',55,y+42,55,50);Spr.item(c,save.reserve,55,y-1,t,45)}
 if(mode!=='play')return
 if(expire>clock&&!boss)badge(toast,716,110,clamp(toast.length*11+45,275,690),18)
 let caption=Sfx.caption()
 if(caption&&caption.length<72)badge(caption,640,touch?654:679,clamp(caption.length*12+42,190,touch?614:840),19)
 else if(t<8&&!touch&&!boss)badge(wet?'Setas para nadar   •   X para atacar   •   Pegue bolhas de ar':'← →   Andar      Espaço   Pular 2×      X   Atacar      Esc   Pausar',640,680,720,18)
 if(touch){
 const controls=wet?[['ArrowUp','▲',149,482],['ArrowDown','▼',149,646],['ArrowLeft','◀',68,566],['ArrowRight','▶',230,566],['KeyX','X',1172,591]]:[['ArrowLeft','◀',79,646],['ArrowRight','▶',219,646],['KeyX','X',1050,618],['Space','▲',1196,555]]
 c.save();c.globalAlpha=.66
 for(let [id,s,x,y] of controls)btn('hold:'+id,s,x,y,wet?96:113,wet?96:113,down(id)||id==='Space')
 c.restore()}
}
const goods=[['heal','Vida extra',40],['star','Estrela na reserva',65],['heart','Resgate na reserva',50],['macaw','Arara na reserva',80],['pepper','Pimenta na reserva',60],['electric','Poraquê na reserva',95],['0','Boné clássico',0],['1','Estrela no boné',85],['2','Coroa de ouro',150],['3','Rastro de festa',120]]
function dialog(title,sub){
 hits=[];box(0,0,1280,720,0,'#001624ac');box(105,44,1070,634,40,navy,cream,5)
 txt(title,640,110,44,gold,870);txt(sub,640,166,22,cream,958)
 btn('back','×',1113,103,59,58)
}
function panels(){
 if(panel==='help'){
 dialog('Como jogar','Pegue os artefatos de Parintins e vença a Boiunawser.')
 const rows=[['← →   ou   A D','Andar • Shift para correr • ↓ para abaixar'],['Espaço ou ↑','Pular de novo no ar • segure para saltar mais alto'],['No rio','Use as quatro setas. Recupere o ar nas bolhas.'],['X   ou   J','Atacar • chegue perto e espere a guarda do chefe abrir'],['Q   /   Esc   /   M','Trocar poder • pausar • ligar ou desligar o som'],['Controle','Analógico para mover • A pula • X ataca • Y troca • Start pausa']]
 rows.forEach(([k,v],i)=>{txt(k,185,226+i*50,22,mint,213,'left');txt(v,430,226+i*50,21,cream,646,'left',false)})
 txt(local?'Progresso salvo neste navegador • no celular, jogue na horizontal.':'Armazenamento indisponível • progresso válido até fechar a aba.',640,544,19,gold)
 btn('reset','APAGAR PROGRESSO',408,609,311,52);btn('back','ENTENDI',815,609,270,55,true)
 }
 if(panel==='reset'){dialog('Recomeçar do zero?','Você perderá as fases, os itens e os recordes salvos neste navegador.')
 Spr.ox(c,640,365,230,0,clock);btn('back','CANCELAR',430,565,280);btn('erase','APAGAR',861,565,280,58,true)}
 if(panel==='shop'){
 dialog('Loja do Caboco',save.coins+' tucumãs   •   '+save.lives+' vidas   •   Reserva  '+(powers[save.reserve]||'vazia'))
 goods.forEach(([k,title,cost],i)=>{
 let x=377+(i%2)*518,y=236+Math.floor(i/2)*78
 let own=save.owned.includes(+k);let act='buy:'+i
 hits.push({action:act,x:x-238,y:y-31,w:476,h:62})
 box(x-238,y-31,476,62,18,hover===act?'#205a69':'#104455',own?mint:'#316672',2)
 if(i<6)Spr.item(c,k,x-199,y,clock,45);else txt(['●','★','♛','✦'][i-6],x-199,y,29,gold)
 txt(title,x-161,y,21,cream,245,'left');txt(own?save.outfit===+k?'EM USO':'USAR':cost,x+174,y,19,gold,94)})
 txt(expire>clock?toast:'A reserva comporta um poder. Colete 100 tucumãs para ganhar uma vida.',640,621,20,mint,900)
 }
 if(panel==='diary'){
 let j=JOURNAL[page],open=save.relics[page]
 dialog('Diário de viagem','Página '+(page+1)+' de 12   •   '+LEVELS[page].name)
 c.save();box(164,200,952,183,19,navy);c.clip();c.translate(165,125);c.scale(.75,.48);Scene.back(c,page,0,clock,LEVELS[page].water);c.restore()
 txt(open?j.title:'Encontre o muiraquitã nesta fase',640,420,31,gold)
 if(open){j.lines.forEach((s,i)=>txt(s,640,466+i*32,21,cream,880,'center',false));btn('source','VER FONTE ↗',640,609,265,52,true)}
 else Spr.item(c,'relic',640,510,clock,92)
 btn('prev','‹  ANTERIOR',328,609,247,52);btn('next','PRÓXIMA  ›',955,609,247,52)}
}
function result(){
 hits=[];let pause=mode==='pause',win=mode==='win'
 box(0,0,1280,720,0,'#021830a6')
 box(242,98,796,531,42,navy,cream,5)
 if(win)for(let j=0;j<90;j++){let x=j*173%1280;if(x>250&&x<1030)continue;box(x,(j*45+clock*145)%720,10,14,3,[mint,'#ff4e53',gold][j%3])}
 txt(L.name,640,160,27,mint)
 txt(pause?'Pausa pro tacacá':win?L.id===9?'Amazônia em festa!':flags===3?'Festa dos bois!':'Fase concluída!':'Deu banzeiro!',640,233,50,gold,740)
 if(win){Spr.ox(c,187,350+sin(clock*6)*18,219,0,clock);Spr.ox(c,1093,350-sin(clock*6)*18,219,1,clock)}
 txt(earned+' tucumãs     •     '+flags+' / 3 estandartes     •     '+t.toFixed(1)+' s',640,321,23)
 txt(pause?(boss?'Aproxime-se e ataque quando a guarda abrir.':L.hint):win?'Melhor tempo  '+save.best[L.id].toFixed(1)+' s    •    '+(save.relics[L.id]?'Diário desbloqueado':'Muiraquitã por descobrir'):'Seu progresso no mapa está salvo.',640,376,21,mint,690)
 btn('continue',pause?'CONTINUAR':win?L.id===9?'VER FINAL':'AVANÇAR':'TENTAR DE NOVO',640,466,360,74,true)
 btn('map','MAPA',450,561,245,52);btn(win?'restart':pause?'restart':'home',win?'REPETIR':pause?'REINICIAR':'INÍCIO',830,561,245,52)
}
function render(){
 c.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0);c.lineCap=c.lineJoin='round';c.save();hits=[]
 if(mode==='map'||mode==='home'){
 hits=Atlas.draw(c,mode,{sel,from,travel,hover,mute:save.mute,save,touch},clock)
 if(panel)panels();else if(mode==='map'&&expire>clock)badge(toast,640,553,640)
 }else if(mode==='story'){
 Story.draw(c,kind,story,clock-storyTime);btn('skip','PULAR',1181,48,147,51);btn('continue',story+1<Story.pages(kind).length?'AVANÇAR  ›':kind==='showdown'?'LUTAR':'VER MAPA',1100,639,243,61,true)
 }else{world();if(mode!=='play')result()}
 c.restore()
}
