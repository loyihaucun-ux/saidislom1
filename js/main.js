(function(){
'use strict';
const G=window.G,$=id=>document.getElementById(id);
G.state='title';G.mode='survival';G.spawn={x:8.5,y:40,z:8.5};G.locked=false;G.target=null;
G.isTouch=window.matchMedia('(pointer: coarse)').matches;
G.renderDist=G.isTouch?3:4;
let renderer,scene,camera,hl,glOK=false,helpFrom='title',last=performance.now(),fpsT=0,fpsN=0,fps=0,toastT;
const screens=['title','pause','help','inventory','loading'];
const show=id=>screens.forEach(s=>$(s).classList.toggle('hidden',s!==id));
const hideAll=()=>screens.forEach(s=>$(s).classList.add('hidden'));

G.toast=function(m){const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),2200);};
G.setMineBar=function(p){const w=$('mineWrap');if(p>0){w.style.display='block';$('mineBar').style.width=Math.min(100,p*100)+'%';}else w.style.display='none';};
G.updateHearts=function(){
 const h=$('hearts');if(!h.children.length)for(let i=0;i<10;i++){const s=document.createElement('span');s.textContent='♥';h.appendChild(s);}
 for(let i=0;i<10;i++){const v=G.player.hp-i*2;h.children[i].className=v>=2?'full':(v===1?'half':'');}
};
function setFog(){const d=G.renderDist*16;scene.fog=new THREE.Fog(0x87ceeb,d*0.5,d*0.95);G.world.renderDist=G.renderDist;G.world.lcx=1e9;}
function fail(msg){$('errmsg').textContent=msg;}

function initGL(){
 if(typeof THREE==='undefined'){fail('three.js could not be loaded. Keep js/lib/three.min.js next to the game files.');return;}
 try{renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});}
 catch(e){fail('WebGL is not available in this browser.');return;}
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,G.isTouch?1.5:2));
 renderer.setSize(innerWidth,innerHeight);
 $('app').appendChild(renderer.domElement);G.canvas=renderer.domElement;G.renderer=renderer;
 scene=new THREE.Scene();scene.background=new THREE.Color(0x87ceeb);
 camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,0.1,400);camera.rotation.order='YXZ';G.camera=camera;
 const tex=new THREE.CanvasTexture(G.atlas||G.buildAtlas());tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;
 G.world.scene=scene;G.world.mat=new THREE.MeshBasicMaterial({map:tex,vertexColors:true,alphaTest:0.5});
 hl=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.004,1.004,1.004)),new THREE.LineBasicMaterial({color:0x000000}));hl.visible=false;scene.add(hl);
 setFog();glOK=true;
 window.addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();});
}

G.lock=function(){
 if(G.isTouch||!G.canvas)return;
 try{const p=G.canvas.requestPointerLock();if(p&&p.catch)p.catch(()=>{});}catch(e){}
};
document.addEventListener('pointerlockchange',()=>{
 G.locked=document.pointerLockElement===G.canvas;
 if(!G.locked&&G.state==='playing'&&!G.isTouch)G.openPause();
});
document.addEventListener('pointerlockerror',()=>G.toast('Click the game screen to capture the mouse'));

G.openPause=function(){
 if(G.state!=='playing')return;
 G.state='paused';G.resetInput();if(document.pointerLockElement)document.exitPointerLock();
 G.save.save(true);refreshPause();show('pause');
};
G.resume=function(){hideAll();G.state='playing';G.lock();};
G.openInventory=function(){
 if(G.state!=='playing')return;
 G.state='inventory';G.resetInput();if(document.pointerLockElement)document.exitPointerLock();
 show('inventory');G.renderInventory();
};
G.closeInventory=function(){
 if(G.state!=='inventory')return;
 if(G.inv.cursor){G.inv.add(G.inv.cursor.id,G.inv.cursor.n);G.inv.cursor=null;}
 $('cursorItem').classList.add('hidden');hideAll();G.state='playing';G.lock();
 setTimeout(()=>{if(!G.isTouch&&!G.locked&&G.state==='playing')G.toast('Click the game screen to capture the mouse');},500);
};
G.toggleInventory=()=>G.state==='inventory'?G.closeInventory():G.openInventory();
G.toggleFly=function(){
 if(G.mode!=='creative'){G.toast('Flying is only available in Creative mode');return;}
 const P=G.player;P.flying=!P.flying;P.vel.y=0;G.toast(P.flying?'Flying ON':'Flying OFF');
};
G.setMode=function(m){
 G.mode=m;document.body.classList.toggle('creative',m==='creative');
 const P=G.player;if(m==='survival'){P.flying=false;P.hp=20;}
 G.updateHearts();G.inv.changed();refreshPause();G.toast('Mode: '+(m==='creative'?'Creative':'Survival'));
};
function refreshPause(){
 $('btnMode').textContent='Mode: '+(G.mode==='creative'?'Creative':'Survival')+' (tap to switch)';
 $('btnDist').textContent='Render Distance: '+G.renderDist;
}
function findSpawn(){
 const W=G.world;
 for(let r=0;r<46;r++){
  const x=8+r,z=8,h=W.height(x,z);
  if(W.getBlock(x,h,z)>0&&W.getBlock(x,h+1,z)===0&&W.getBlock(x,h+2,z)===0&&W.getBlock(x,h+3,z)===0)return{x:x+0.5,y:h+1.0001,z:z+0.5};
 }
 const h=W.height(8,8);return{x:8.5,y:h+1.0001,z:8.5};
}
G.startWorld=function(o){
 if(!glOK){fail('Cannot start: 3D graphics are not available.');return;}
 G.state='loading';G.resetInput();if(document.pointerLockElement)document.exitPointerLock();
 document.body.classList.remove('ingame');show('loading');
 setTimeout(()=>{
  try{begin(o);}
  catch(err){console.error(err);G.state='title';show('title');fail('Could not start the world: '+err.message);}
 },40);
};
function begin(o){
 const W=G.world,P=G.player,pp=o.player;
 G.mode=o.mode==='creative'?'creative':'survival';
 document.body.classList.toggle('creative',G.mode==='creative');
 W.reset(o.seed||((Math.random()*1e6|0)+1),o.mods||{});
 setFog();G.inv.reset();
 if(o.inv){G.inv.slots=o.inv.slice(0,36);while(G.inv.slots.length<36)G.inv.slots.push(null);G.inv.sel=o.sel||0;}
 else if(G.mode==='creative')[1,2,3,4,7,9,10,6,8].forEach((id,i)=>{G.inv.slots[i]={id,n:64};});
 W.preload(pp?pp.x:8,pp?pp.z:8,2);
 G.spawn=o.spawn||findSpawn();
 if(pp){P.pos.set(pp.x,pp.y,pp.z);P.yaw=pp.yaw||0;P.pitch=pp.pitch||0;P.hp=pp.hp||20;P.flying=!!pp.flying&&G.mode==='creative';}
 else{P.pos.set(G.spawn.x,G.spawn.y,G.spawn.z);P.yaw=0;P.pitch=0;P.hp=20;P.flying=false;}
 P.vel.set(0,0,0);P.peak=P.pos.y;P.onGround=false;P.mineT=0;P.mineKey='';
 G.updateHearts();G.inv.select(G.inv.sel);G.inv.changed();
 hideAll();document.body.classList.add('ingame');G.state='playing';G.lock();
 G.toast(o.player?'Game loaded':(G.mode==='creative'?'Creative mode — double-tap Space to fly':'Survival mode — punch a tree!'));
}
function quitToTitle(){
 G.save.save(true);G.resetInput();G.state='title';document.body.classList.remove('ingame');
 $('btnContinue').style.display=G.save.has()?'':'none';show('title');
}

function frame(now){
 requestAnimationFrame(frame);
 const dt=Math.min(0.05,Math.max(0,(now-last)/1000));last=now;
 fpsT+=dt;fpsN++;if(fpsT>=0.5){fps=Math.round(fpsN/fpsT);fpsT=0;fpsN=0;}
 if(!glOK||G.state==='title'||G.state==='loading')return;
 const P=G.player;
 if(G.state==='playing')P.update(dt);
 camera.position.set(P.pos.x,P.pos.y+1.62,P.pos.z);camera.rotation.set(P.pitch,P.yaw,0);
 if(G.state==='playing')P.updateMining(dt);else G.target=null;
 G.world.update(P.pos.x,P.pos.z);
 const t=G.target;
 if(t&&G.state==='playing'){hl.visible=true;hl.position.set(t.x+0.5,t.y+0.5,t.z+0.5);}else hl.visible=false;
 renderer.render(scene,camera);
 $('info').textContent=fps+' FPS · '+(G.mode==='creative'?'Creative':'Survival')+' · '+P.pos.x.toFixed(1)+', '+P.pos.y.toFixed(1)+', '+P.pos.z.toFixed(1);
}

// ---- wire up every button ----
$('btnNewSurv').onclick=()=>G.startWorld({mode:'survival'});
$('btnNewCre').onclick=()=>G.startWorld({mode:'creative'});
$('btnContinue').onclick=()=>{if(!G.save.load())$('btnContinue').style.display='none';};
$('btnHelp').onclick=()=>{helpFrom='title';show('help');};
$('btnHelp2').onclick=()=>{helpFrom='pause';show('help');};
$('btnHelpBack').onclick=()=>show(helpFrom);
$('btnResume').onclick=()=>G.resume();
$('btnSave').onclick=()=>G.save.save(false);
$('btnLoad').onclick=()=>{if(!G.save.has()){G.toast('No saved game found');return;}G.save.load();};
$('btnMode').onclick=()=>G.setMode(G.mode==='creative'?'survival':'creative');
$('btnDist').onclick=()=>{const v=[2,3,4,5,6];G.renderDist=v[(v.indexOf(G.renderDist)+1)%v.length];setFog();refreshPause();};
$('btnQuit').onclick=quitToTitle;
document.addEventListener('keydown',e=>{if(e.code==='Escape'&&G.state==='paused'){G.resume();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.state==='playing')G.openPause();});
window.addEventListener('pagehide',()=>{if(G.state==='playing'||G.state==='paused'||G.state==='inventory')G.save.save(true);});
setInterval(()=>{if(G.state==='playing')G.save.save(true);},30000);

document.body.classList.toggle('touch',G.isTouch);
window.addEventListener('touchstart',()=>{if(!G.isTouch){G.isTouch=true;document.body.classList.add('touch');}},{once:true,passive:true});
$('btnContinue').style.display=G.save.has()?'':'none';
G.initInventoryUI();G.initTouch();initGL();
requestAnimationFrame(frame);
})();
