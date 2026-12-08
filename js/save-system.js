(function(){
'use strict';
const G=window.G,KEY='voxelcraft.save.v1',S=G.save={};
S.has=function(){try{return !!localStorage.getItem(KEY);}catch(e){return false;}};
S.read=function(){try{const t=localStorage.getItem(KEY);return t?JSON.parse(t):null;}catch(e){return null;}};
S.save=function(silent){
 if(G.state==='title'||G.state==='loading')return false;
 try{
  const P=G.player;
  const slots=G.inv.slots.slice();
  if(G.inv.cursor){const c=G.inv.cursor;const i=slots.findIndex(s=>!s);if(i>=0)slots[i]=c;}
  localStorage.setItem(KEY,JSON.stringify({v:1,seed:G.world.seed,mode:G.mode,mods:G.world.mods,
   player:{x:P.pos.x,y:P.pos.y,z:P.pos.z,yaw:P.yaw,pitch:P.pitch,hp:P.hp,flying:P.flying},
   inv:slots,sel:G.inv.sel,spawn:G.spawn,time:Date.now()}));
  if(!silent)G.toast('Game saved');return true;
 }catch(e){if(!silent)G.toast('Save failed (storage full or blocked)');return false;}
};
S.load=function(){
 const d=S.read();
 if(!d||!d.v){G.toast('No saved game found');return false;}
 G.startWorld(d);return true;
};
S.erase=function(){try{localStorage.removeItem(KEY);}catch(e){}};
})();
