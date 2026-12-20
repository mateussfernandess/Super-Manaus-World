let kind='intro',storyTime=0
function cut(k,i=0){if(k==='ending'&&i===2)Sfx.play('phone');mode='story';kind=k;story=i;storyTime=clock;Sfx.say('!'+Story.pages(k)[i])}
function map(id){
 Sfx.clear();mode='map';panel='';expire=0;track(-1);from=sel;sel=id;travel=from===sel?1:0;persist()
}
function switchMode(act){
 if(!act)return
 Sfx.unlock()
 if(act==='sound'){save.mute=!save.mute;Sfx.mute(save.mute);persist();return}
 if(act==='fullscreen'){
 try{let r=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();r?.catch(()=>info('Use F11 para ampliar'))}catch{info('Use F11 para ampliar')}return}
 if(act==='pause'){if(mode==='play'||mode==='pause'){mode=mode==='play'?'pause':'play';keys.clear();hands.clear();persist()}return}
 if(act==='swap'){reserve();return}
 Sfx.play('click')
 let [action,arg]=act.split(':'),i=+arg
 switch(action){
 case 'home': Sfx.clear();mode='home';expire=0;panel='';track(-2);persist();break
 case 'play':if(save.story)map(save.sel);else cut('intro');break
 case 'map':map(sel);break
 case 'help':case 'shop':case 'diary':case 'reset':panel=action;expire=0;page=sel;if(action==='shop')Sfx.say('shop');break
 case 'source':window.open(JOURNAL[page].url,'_blank','noopener,noreferrer');break
 case 'prev':case 'next':page=(page+(action==='next'?1:11))%12;break
 case 'back':panel=panel==='reset'?'help':'';expire=0;break
 case 'erase':save=fresh();sel=from=0;Sfx.mute(false);switchMode('home');break
 case 'buy':{
 let [k,title,cost]=goods[i],own=save.owned.includes(+k)
 if(!own&&cost>save.coins){info('Faltam '+(cost-save.coins)+' tucumãs.');break}
 if(k==='heal')save.lives++
 else if(k in powers){if(save.reserve){info('Use a reserva antes de comprar outro poder.');break}save.reserve=k}
 else{save.outfit=+k;if(!own)save.owned.push(+k)}
 if(!own)save.coins-=cost;persist();Sfx.play('shop');info(title+' • pronto!');break}
 case 'select': if(i===sel&&travel===1)switchMode('go');else map(i);break
 case 'go':if(!save.unlocked[sel]){info(sel>=10?'Encontre a chave e a saída secreta.':'Termine a fase anterior para abrir o caminho.');return}
 case 'restart': LocalFX.reset();start(sel);break
 case 'continue':case 'skip':
 if(mode==='story'){
 if(action!=='skip'&&story+1<Story.pages(kind).length){cut(kind,story+1);break}
 if(kind==='intro'){save.story=true;map(0)}
 else if(kind==='showdown'){Sfx.clear();mode='play';p.safe=2}
 else map(9)
 }else if(mode==='pause')switchMode('pause')
 else if(mode==='lost')switchMode('restart')
 else if(mode==='win'){if(L.id===9)cut('ending');else map(save.sel)}
 break}
}
function press(k){
 Sfx.unlock()
 if(k==='KeyM')return switchMode('sound')
 if(k==='KeyF')return switchMode('fullscreen')
 if(k==='Escape'||k==='KeyP'){
 if(panel)return switchMode('back')
 if(mode==='map')return switchMode('home')
 if(mode==='story')return switchMode('skip')
 return switchMode('pause')}
 let yes=k==='Enter'||k==='Space',axis=k==='ArrowLeft'||k==='KeyA'?-1:k==='ArrowRight'||k==='KeyD'?1:0
 if(panel){if(axis&&panel==='diary')switchMode(axis<0?'prev':'next');if(yes)switchMode('back');return}
 if(mode==='play'){
 if(['Space','KeyW','ArrowUp'].includes(k))jump()
 if(k==='KeyQ')reserve();return}
 if(yes)return switchMode(mode==='home'?'play':mode==='map'?'go':'continue')
 if(mode==='map'){
 if(axis)map((sel+axis+12)%12)
 if(k==='KeyL')switchMode('shop')
 if(k==='KeyI')switchMode('diary')
 }
 if(k==='KeyH'&&['map','home'].includes(mode))switchMode('help')
}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(['Space','Enter','ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault()
 if(e.repeat)return
 keys.add(e.code);press(e.code)
})
window.addEventListener('keyup',e=>keys.delete(e.code))
function hitAt(e){
 let r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*1280/r.width,y=(e.clientY-r.top)*720/r.height
 return hits.slice().reverse().find(a=>x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h)?.action||''
}
canvas.onpointerdown=e=>{
 e.preventDefault();Sfx.unlock();canvas.setPointerCapture(e.pointerId)
 if(e.pointerType==='touch')touch=true
 let act=hitAt(e)
 if(act.startsWith('hold:')){let key=act.slice(5);hands.set(e.pointerId,key);press(key)}
 else if(act)switchMode(act)
 else if(mode==='play')jump()
}
canvas.onpointermove=e=>{
 let act=hitAt(e)
 if(hands.has(e.pointerId)&&act.startsWith('hold:Arrow'))hands.set(e.pointerId,act.slice(5))
 hover=act;canvas.style.cursor=hover?'pointer':'default'
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{hands.delete(e.pointerId);if(touch)hover=''}
canvas.oncontextmenu=e=>e.preventDefault()
window.addEventListener('blur',()=>{hands.clear();keys.clear();pad.clear();if(mode==='play')switchMode('pause')})
window.addEventListener('pagehide',persist)
function gamepad(){
 let gp=navigator.getGamepads?.()?.[0];if(!gp){pad.clear();return}
 let old=new Set(pad);pad.clear()
 const bind=(yes,k)=>{if(yes){pad.add(k);if(!old.has(k))press(k)}}
 const on=i=>gp.buttons[i]?.pressed
 bind(on(14)||gp.axes[0]<-.38,'ArrowLeft');bind(on(15)||gp.axes[0]>.38,'ArrowRight')
 bind(on(12)||gp.axes[1]<-.45,'ArrowUp');bind(on(13)||gp.axes[1]>.45,'ArrowDown')
 bind(on(0),'Space');bind(on(2),'KeyX');bind(on(3),'KeyQ');bind(on(1)||on(9),'Escape');bind(on(5),'ShiftLeft')
}
function fit(){let k=clamp(window.innerWidth*min(1.5,devicePixelRatio)/1280,1,1.5);canvas.width=Math.round(1280*k);canvas.height=Math.round(720*k)}
window.addEventListener('resize',fit);fit()
Sfx.mute(save.mute);track(-2)
let last=0,acc=0
function loop(now){
 let dt=clamp((now-last)/1000,0,.08);last=now;clock+=dt;gamepad()
 travel=min(1,travel+dt*1.15)
 if(mode!=='pause')Sfx.tick(clock)
 if(mode==='play'){
 acc+=dt
 while(acc>=1/120&&mode==='play'){
 let d=1/120;acc-=d;t+=d;let before=boss
 step(d)
 if(!boss&&mode==='play')LocalFX.step(d,t,L,p)
 if(!before&&boss&&L.id===9)cut('showdown')
 }
 particles=particles.filter(q=>{q.x+=q.v*dt;q.y+=q.dy*dt;q.dy+=870*dt;q.ttl-=dt;return q.ttl>0})
 }else acc=0
 render();requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
