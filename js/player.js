(function(){
'use strict';
const G=window.G,W=G.world,HW=0.3,HGT=1.8,EYE=1.62;
const P=G.player={pos:new THREE.Vector3(),vel:new THREE.Vector3(),yaw:0,pitch:0,onGround:false,flying:false,hp:20,peak:0,regen:0,mineT:0,mineKey:'',cd:0};
G.input={f:0,b:0,l:0,r:0,jump:0,shift:0,run:0,down:0,mine:0,joyX:0,joyY:0};
const _o=new THREE.Vector3(),_d=new THREE.Vector3();
function hit(x,y,z){
 const x0=Math.floor(x-HW+1e-6),x1=Math.floor(x+HW-1e-6),y0=Math.floor(y+1e-6),y1=Math.floor(y+HGT-1e-6),z0=Math.floor(z-HW+1e-6),z1=Math.floor(z+HW-1e-6);
 for(let yy=y0;yy<=y1;yy++)for(let zz=z0;zz<=z1;zz++)for(let xx=x0;xx<=x1;xx++)if(W.getBlock(xx,yy,zz)!==0)return true;
 return false;
}
function moveAxis(a,dl){
 if(!dl)return false;
 const n=Math.ceil(Math.abs(dl)/0.1),sd=dl/n;
 for(let i=0;i<n;i++){
  P.pos[a]+=sd;
  if(hit(P.pos.x,P.pos.y,P.pos.z)){
   if(a==='y'){if(sd<0)P.pos.y=Math.floor(P.pos.y)+1+1e-4;else P.pos.y=Math.floor(P.pos.y+HGT)-HGT-1e-4;}
   else P.pos[a]-=sd;
   P.vel[a]=0;return true;
  }
 }
 return false;
}
P.damage=function(n){
 if(G.mode!=='survival')return;
 P.hp-=n;G.updateHearts();
 if(P.hp<=0){G.toast('You died! Respawning…');P.respawn();}
};
P.respawn=function(){
 const s=G.spawn;W.preload(s.x,s.z,1);
 P.pos.set(s.x,s.y,s.z);P.vel.set(0,0,0);P.hp=20;P.peak=s.y;P.flying=false;P.onGround=false;G.updateHearts();
};
P.update=function(dt){
 const I=G.input,cre=G.mode==='creative';
 let mx=(I.r-I.l)+I.joyX,mz=(I.f-I.b)+I.joyY;
 const len=Math.hypot(mx,mz);if(len>1){mx/=len;mz/=len;}
 const run=(I.shift||I.run)&&!P.flying,down=I.down||(I.shift&&P.flying);
 const speed=P.flying?10.5:(run?6.2:4.3);
 const s=Math.sin(P.yaw),c=Math.cos(P.yaw);
 const tx=(c*mx-s*mz)*speed,tz=(-s*mx-c*mz)*speed;
 const k=Math.min(1,dt*(P.onGround||P.flying?14:5));
 P.vel.x+=(tx-P.vel.x)*k;P.vel.z+=(tz-P.vel.z)*k;
 if(P.flying){const ty=((I.jump?1:0)-(down?1:0))*7.5;P.vel.y+=(ty-P.vel.y)*Math.min(1,dt*10);}
 else{P.vel.y=Math.max(-55,P.vel.y-28*dt);if(I.jump&&P.onGround){P.vel.y=9;P.onGround=false;}}
 moveAxis('x',P.vel.x*dt);moveAxis('z',P.vel.z*dt);
 const vyBefore=P.vel.y;P.onGround=false;
 if(moveAxis('y',P.vel.y*dt)&&vyBefore<0)P.onGround=true;
 if(P.onGround){
  const fall=P.peak-P.pos.y;
  if(fall>3.5&&!P.flying)P.damage(Math.ceil(fall-3.5));
  P.peak=P.pos.y;
  if(P.flying)P.flying=false;
 }else if(P.flying)P.peak=P.pos.y;else P.peak=Math.max(P.peak,P.pos.y);
 if(!cre&&P.hp<20){P.regen+=dt;if(P.regen>=5){P.regen=0;P.hp=Math.min(20,P.hp+1);G.updateHearts();}}
 if(P.pos.y<-30)P.respawn();
};
function power(){const s=G.inv.slots[G.inv.sel];return(s&&G.ITEMS[s.id]&&G.ITEMS[s.id].power)||0;}
function breakTime(id){const B=G.BLOCKS[id];return B.pick?B.hard/(power()||0.35):B.hard;}
function breakBlock(t){
 const B=G.BLOCKS[t.id];if(!B||t.id===11)return;
 W.setBlock(t.x,t.y,t.z,0);
 if(G.mode==='survival'&&(!B.pick||power()>0))G.inv.add(B.drop||t.id,1);
}
P.updateMining=function(dt){
 const I=G.input,cre=G.mode==='creative';
 _o.set(P.pos.x,P.pos.y+EYE,P.pos.z);G.camera.getWorldDirection(_d);
 const t=W.raycast(_o,_d,cre?7:5);G.target=t;
 P.cd-=dt;
 if(I.mine&&t&&t.id!==11){
  if(cre){if(P.cd<=0){breakBlock(t);P.cd=0.2;}}
  else{
   const k=t.x+','+t.y+','+t.z;if(k!==P.mineKey){P.mineKey=k;P.mineT=0;}
   P.mineT+=dt;const need=breakTime(t.id);G.setMineBar(P.mineT/need);
   if(P.mineT>=need){breakBlock(t);P.mineT=0;P.mineKey='';G.setMineBar(0);}
  }
 }else{P.mineT=0;P.mineKey='';G.setMineBar(0);if(!I.mine)P.cd=0;}
};
P.place=function(){
 const t=G.target;if(!t||G.state!=='playing')return;
 const s=G.inv.slots[G.inv.sel];if(!s||!G.placeable(s.id))return;
 const x=t.x+t.n[0],y=t.y+t.n[1],z=t.z+t.n[2];
 if(y<1||y>=G.H||W.getBlock(x,y,z)!==0)return;
 const p=P.pos;
 if(p.x+HW>x&&p.x-HW<x+1&&p.y+HGT>y&&p.y<y+1&&p.z+HW>z&&p.z-HW<z+1)return;
 if(W.setBlock(x,y,z,s.id))G.inv.consumeSel();
};
})();
