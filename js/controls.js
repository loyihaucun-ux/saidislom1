(function(){
'use strict';
const G=window.G,I=G.input,$=id=>document.getElementById(id);
const keyMap={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r'};
let lastSpace=0;
const playing=()=>G.state==='playing';
G.resetInput=function(){for(const k in I)I[k]=0;document.querySelectorAll('.tb.on').forEach(b=>b.classList.remove('on'));const kn=$('knob');if(kn)kn.style.transform='';};
document.addEventListener('keydown',e=>{
 const k=e.code;
 if((G.state==='playing'||G.state==='inventory')&&k==='KeyE'){e.preventDefault();if(!e.repeat)G.toggleInventory();return;}
 if(G.state==='inventory'&&k==='Escape'){G.closeInventory();return;}
 if(!playing())return;
 if(keyMap[k]){I[keyMap[k]]=1;e.preventDefault();}
 else if(k==='Space'){e.preventDefault();if(!e.repeat){const t=performance.now();if(G.mode==='creative'&&t-lastSpace<300)G.toggleFly();lastSpace=t;}I.jump=1;}
 else if(k==='ShiftLeft'||k==='ShiftRight')I.shift=1;
 else if(k==='KeyF'&&!e.repeat)G.toggleFly();
 else if(/^Digit[1-9]$/.test(k))G.inv.select(+k[5]-1);
});
document.addEventListener('keyup',e=>{
 const k=e.code;
 if(keyMap[k])I[keyMap[k]]=0;
 else if(k==='Space')I.jump=0;
 else if(k==='ShiftLeft'||k==='ShiftRight')I.shift=0;
});
window.addEventListener('blur',G.resetInput);
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('mousedown',e=>{
 if(e.target!==G.canvas||!playing())return;
 if(!G.locked&&!G.isTouch){G.lock();return;}
 if(e.button===0)I.mine=1;else if(e.button===2)G.player.place();
});
document.addEventListener('mouseup',e=>{if(e.button===0&&!G.isTouch)I.mine=0;});
document.addEventListener('mousemove',e=>{
 if(!G.locked||!playing())return;
 const mx=Math.max(-250,Math.min(250,e.movementX||0)),my=Math.max(-250,Math.min(250,e.movementY||0));
 G.player.yaw-=mx*0.0022;G.player.pitch=Math.max(-1.55,Math.min(1.55,G.player.pitch-my*0.0022));
});
document.addEventListener('wheel',e=>{if(playing()&&e.deltaY!==0)G.inv.select(G.inv.sel+(e.deltaY>0?1:-1));},{passive:true});

G.initTouch=function(){
 const joy=$('joy'),knob=$('knob'),pad=$('lookpad');
 let jid=null,lid=null,lx=0,ly=0,cx=0,cy=0;
 const find=(list,id)=>{for(const t of list)if(t.identifier===id)return t;return null;};
 function moveJoy(t){
  const R=joy.clientWidth/2;let dx=t.clientX-cx,dy=t.clientY-cy;const l=Math.hypot(dx,dy);
  if(l>R){dx*=R/l;dy*=R/l;}
  knob.style.transform='translate('+dx+'px,'+dy+'px)';
  const nx=dx/R,ny=-dy/R;I.joyX=Math.hypot(nx,ny)<0.15?0:nx;I.joyY=Math.hypot(nx,ny)<0.15?0:ny;
 }
 function endJoy(){jid=null;I.joyX=0;I.joyY=0;knob.style.transform='';}
 joy.addEventListener('touchstart',e=>{e.preventDefault();if(jid!==null)return;const t=e.changedTouches[0];jid=t.identifier;const r=joy.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;moveJoy(t);},{passive:false});
 joy.addEventListener('touchmove',e=>{e.preventDefault();const t=find(e.changedTouches,jid);if(t)moveJoy(t);},{passive:false});
 joy.addEventListener('touchend',e=>{if(find(e.changedTouches,jid))endJoy();});
 joy.addEventListener('touchcancel',endJoy);
 pad.addEventListener('touchstart',e=>{e.preventDefault();if(lid!==null)return;const t=e.changedTouches[0];lid=t.identifier;lx=t.clientX;ly=t.clientY;},{passive:false});
 pad.addEventListener('touchmove',e=>{e.preventDefault();const t=find(e.changedTouches,lid);if(!t||!playing())return;
  G.player.yaw-=(t.clientX-lx)*0.006;G.player.pitch=Math.max(-1.55,Math.min(1.55,G.player.pitch-(t.clientY-ly)*0.006));lx=t.clientX;ly=t.clientY;},{passive:false});
 const endLook=e=>{if(find(e.changedTouches,lid))lid=null;};
 pad.addEventListener('touchend',endLook);pad.addEventListener('touchcancel',endLook);
 function hold(id,key){
  const b=$(id),on=e=>{e.preventDefault();I[key]=1;b.classList.add('on');},off=e=>{e.preventDefault();I[key]=0;b.classList.remove('on');};
  b.addEventListener('touchstart',on,{passive:false});b.addEventListener('touchend',off,{passive:false});b.addEventListener('touchcancel',off,{passive:false});
  b.addEventListener('mousedown',on);b.addEventListener('mouseup',off);b.addEventListener('mouseleave',off);
 }
 function tap(id,fn){
  const b=$(id);let t0=0;
  b.addEventListener('touchstart',e=>{e.preventDefault();t0=Date.now();fn();},{passive:false});
  b.addEventListener('click',()=>{if(Date.now()-t0>600)fn();});
 }
 hold('tJump','jump');hold('tMine','mine');hold('tDown','down');
 tap('tPlace',()=>{if(playing())G.player.place();});
 tap('tFly',()=>{if(playing())G.toggleFly();});
 tap('tInv',()=>{if(playing()||G.state==='inventory')G.toggleInventory();});
 tap('tMenu',()=>{if(playing())G.openPause();});
 tap('tRun',()=>{I.run=I.run?0:1;$('tRun').classList.toggle('on',!!I.run);});
};
})();
