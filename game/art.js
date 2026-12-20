const Art=(()=>{let c;const {sin,cos,abs,min,max,PI}=Math,ink='#291e29',deep='#06354a',cream='#fffadd',skin='#dc834a',red='#ed3030';

function at(x,y,s=1,r=0,v=s){c.save();c.translate(x,y);c.rotate(r);c.scale(s,v)}
function end(){c.restore()}
function paint(f,b,l){if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke()}}
function oval(x,y,w,h,f,b,l=3){c.beginPath();c.ellipse(x,y,w,h,0,0,7);paint(f,b,l)}
function box(x,y,w,h,f,r=0,b,l=3){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,b,l)}
function path(d,f,b,l=3){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke(p)}}
function grad(y,h,...a){let g=c.createLinearGradient(0,y,0,h);a.forEach((k,i)=>g.addColorStop(i/(a.length-1),k));return g}
function label(t,x,y,n,f=cream,b,l=4){c.font='1000 '+n+'px "Arial Black",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';if(b){c.strokeStyle=b;c.lineWidth=l;c.strokeText(t,x,y)}c.fillStyle=f;c.fillText(t,x,y)}
let time;
const movement=new WeakMap();
function bull(x,y,s){at(x,y,s);path('M-8 -4Q-20 -4 -18 -16Q-16 -9 -7 -10Q0 -15 7 -10Q16 -9 18 -16Q20 -4 8 -4L6 5Q0 14 -6 5Z',null,cream,2);oval(0,4,6,3,null,cream,1.5);for(let i of [-1,1])oval(i*4,-4,1.6,2,cream);path('M-13 5Q0 25 13 5',null,cream,2);end()}
function landing(air,swim){
 const past=movement.get(c);
 let start=past?.landed??-Infinity;
 if(!past||time<past.time||time-past.time>.25||swim)start=-Infinity;
 else if(past.air&&!air)start=time;
 movement.set(c,{time,air:air&&!swim,landed:start});
 return max(0,1-(time-start)/.17);
}
function hero(x,y,s,face,walk,air,home=false,action){
const {swim,crouch,firing,dy=0,hurt,win,idle=0}=action??{};
const impact=action?landing(air,swim):0;
const resting=!swim&&!air&&!hurt&&!crouch&&!win;
const wave=resting&&idle>3.7&&idle<4.9;
const curious=resting&&idle>8.1&&idle<9.6;
const rise=air&&dy<-45, drift=air&&!rise;
const flutter=sin(time*18), stroke=sin(time*11);
const tilt=action?(hurt?-.15:win?.035*sin(time*7):swim?.055*stroke:firing?.14:air?max(-.12,min(.13,-dy*.00019)):walk?.07:curious?-.055:0):0;
const stretch=action&&air&&!hurt?min(1,abs(dy)/700)*.045:0;
at(x,y,s*face*(1+.095*impact-.36*stretch),tilt*face,s*(1-.105*impact+stretch));
let swing=walk?sin(time*17):0
for(let i of [-1,1]){
let kick=air?i*-.72:i*swing*.69;
if(action){
 if(swim)kick=i*.22+i*flutter*.43;
 else if(crouch)kick=i*.35;
 else if(win)kick=i*(.2+.2*sin(time*10));
 else if(hurt)kick=i*.79;
 else if(rise)kick=i===1?-.95:.42;
 else if(drift)kick=i===1?-.12:.66;
}
at(i*24,-65+(rise&&i===1&&action?-13:0),1,kick)
box(-23,-10,46,56,'#284564',14,ink,5);box(-21,19,42,14,'#477292',5,ink,3)
path('M-21 35L13 35Q39 35 38 54L-22 54Z',red,ink,5);box(-24,52,64,11,cream,5,ink,4)
path('M7 38l-5 7M17 39l-4 6',null,cream,4);end()}
const bounce=action&&win?-abs(sin(time*10))*9:swim?stroke*3:air?-4:walk?-abs(swing)*6:sin(time*3)*2;
at(0,bounce)
for(let i of [-1,1]){
let arm=air?-1.9:home&&i===1?-2.42+.18*sin(time*6):-.26+i*swing*.68;
if(action){
 if(hurt)arm=-1.84-i*.2;
 else if(win)arm=-2.25+.25*sin(time*11+i);
 else if(firing)arm=i===1?(swim?-2.43:-1.52):.34;
 else if(swim)arm=-1.68+i*stroke*1.08;
 else if(crouch)arm=i===1?-.61:.27;
 else if(rise)arm=i===1?-2.48:-1.19;
 else if(drift)arm=-1.51+i*.23;
 else if(wave&&i===1)arm=-2.37+.28*sin(time*17);
 else if(curious&&i===1)arm=-2.06;
}
at(i*50+(firing&&i===1&&!hurt?9:0),-134,i,i*arm,1)
box(-16,2,33,64,skin,16,ink,5)
box(-21,-10,42,40,red,10,ink,5)
if((home||wave)&&i===1&&!firing){path('M-15 53L-23 66Q-24 74 -14 69L-14 83Q-10 92 -6 83L-4 90Q2 96 5 86Q11 93 14 82Q20 84 18 74L15 52',skin,ink,4)}
else{oval(0,61,19,18,skin,ink,4);path('M-16 58Q-2 48 0 61',null,'#863729',3)}end()}
path('M-42 -145Q-66 -93 -59 -63Q-54 -45 0 -46Q54 -45 59 -63Q65 -96 42 -145Z',grad(-125,-48,'#ff4932','#ea2529','#aa1325'),ink,5);bull(6,-90,1.36)
at(0,-210,1,home?.05:curious?-.1:action&&air?-.06:hurt?-.08:0)
oval(-6,0,79,72,'#33222a',ink,5)
for(let i of [-1,1]){oval(i*68,13,19,23,skin,ink,5);oval(i*69,15,9,12,'#ac4932')}
path('M-66 -22Q-71 1 -66 14C-85 98 92 99 70 12L65 -31Z',grad(-30,73,'#b15938','#f8ad65','#dc7c44','#aa462d'),ink,5)
for(let i of [-1,1]){
at(i*29+6,3,i,0,1)
oval(14,24,15,7,'#dc683e');
if(hurt)path('M-8-3 2 3-8 10M2 3 10 0',null,ink,4.7);
else if((time+(action?1.37:0))%4<.12||wave&&i===1||win)path(win?'M-12 5Q0-8 12 5':'M-12 5q12 5 24 0',null,ink,4);
else{
 const look=curious?i*1.7:drift&&action?i*.9:0;
 const pupilY=drift&&action?5:3;
 oval(0,2,12,14,cream);oval(i*3+look,pupilY,8,11,ink);oval(i*3+look-2,pupilY-5,3,4,'white');
}
path(hurt?'M-12-18Q-1-16 11-25':firing?'M-12-17Q-2-17 13-13':'M-12 -15Q0 -23 15 -14',null,ink,7);end()}
if(hurt){
 path('M-14 46Q8 35 30 44L28 53Q9 48-10 53Z',cream,ink,3.8);
 path('M-3 43 0 51M10 42V50M22 43 21 50',null,'#7a4442',1.7);
}else if(swim||action&&drift&&!firing){
 oval(12,48,swim?9.5:12,swim?8:11,'#472936',ink,2.8);
 oval(12,52,swim?5:7,2.4,'#ff7869');
}else{
 path('M-19 39Q8 77 37 37Q10 45 -19 39Z',ink,ink,3);path('M-9 49Q8 45 24 49Q7 63 -9 49','#ff7062')
}
path('M6 26C-17 15 -19 39 -36 29Q-24 49 6 37Q35 48 47 28C31 39 26 15 6 26',ink)
oval(7,22,16,11,'#ee9354','#a4432b',2);oval(2,18,7,3,'#ffc07b')
path('M-76 -10Q-86 -91 -6 -93Q62 -94 72 -32Q-8 -57 -76 -10',grad(-92,-18,'#ff6750','#ef292a','#ba1327'),ink,6)
path('M-63 -44Q-55 -72 -27 -80',null,'#ff9372',5);bull(8,-66,1.12)
path('M-72 -14Q-38 -58 62 -41Q90 -38 88 -21Q85 -12 65 -18Q-1 -37 -72 -14','#b91426',ink,5)
path('M-58 -24Q2 -52 76 -33',null,'#ff5341',5)
end();end();end()}
return {hero(ctx,x,y,s,face,walk,air,home,t,action){c=ctx;time=t;hero(x,y,s,face,walk,air,home,action)}}})();
