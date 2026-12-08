(function(){
'use strict';
const G=window.G,CS=16,H=64;
G.CS=CS;G.H=H;
const W=G.world={chunks:new Map(),mods:{},seed:1,renderDist:4,scene:null,mat:null,needed:[],lcx:1e9,lcz:1e9};
const key=(cx,cz)=>(cx+32768)*65536+(cz+32768);
function hash(x,z,s){let h=(Math.imul(x,374761393)+Math.imul(z,668265263)+Math.imul(s,1442695041))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296;}
function vn(x,z,s){const ix=Math.floor(x),iz=Math.floor(z),fx=x-ix,fz=z-iz,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);
 const a=hash(ix,iz,s),b=hash(ix+1,iz,s),c=hash(ix,iz+1,s),d=hash(ix+1,iz+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
W.height=function(x,z){const s=W.seed;const n=vn(x/70,z/70,s)*.55+vn(x/26,z/26,s+7)*.3+vn(x/10,z/10,s+13)*.15;return Math.floor(12+n*34);};

function gen(cx,cz){
 const d=new Uint8Array(CS*CS*H),bx=cx*CS,bz=cz*CS;
 for(let lz=0;lz<CS;lz++)for(let lx=0;lx<CS;lx++){
  const h=W.height(bx+lx,bz+lz),sandy=h<=22;
  for(let y=0;y<=h;y++){let id;if(y===0)id=11;else if(y<h-3)id=3;else if(y<h)id=sandy?6:2;else id=sandy?6:1;d[lx+(lz<<4)+(y<<8)]=id;}
 }
 for(let tz=bz-2;tz<bz+CS+2;tz++)for(let tx=bx-2;tx<bx+CS+2;tx++){
  if(hash(tx,tz,W.seed+99)>=0.012)continue;
  const h=W.height(tx,tz);if(h<=22)continue;
  const th=4+((hash(tx,tz,W.seed+5)*3)|0);
  const put=(x,y,z,id,air)=>{const lx=x-bx,lz=z-bz;if(lx<0||lz<0||lx>=CS||lz>=CS||y>=H)return;const i=lx+(lz<<4)+(y<<8);if(!air||d[i]===0)d[i]=id;};
  for(let dy=th-2;dy<=th+1;dy++){const r=dy>=th?1:2;for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){if(Math.abs(dx)===r&&Math.abs(dz)===r&&(r===2||dy===th+1))continue;put(tx+dx,h+dy,tz+dz,5,true);}}
  for(let dy=1;dy<=th;dy++)put(tx,h+dy,tz,4,false);
 }
 const m=W.mods[cx+','+cz];
 if(m)for(const k in m){const p=k.split(',');d[(+p[0])+((+p[2])<<4)+((+p[1])<<8)]=m[k];}
 return d;
}

W.ensure=function(cx,cz){
 const k=key(cx,cz);if(W.chunks.has(k))return;
 W.chunks.set(k,{cx,cz,data:gen(cx,cz),mesh:null,dirty:true});
 [[1,0],[-1,0],[0,1],[0,-1]].forEach(o=>{const n=W.chunks.get(key(cx+o[0],cz+o[1]));if(n)n.dirty=true;});
};
// returns block id, 0 = air, -1 = chunk not loaded (treated as solid)
W.getBlock=function(x,y,z){
 if(y<0)return 11;if(y>=H)return 0;
 const c=W.chunks.get(key(x>>4,z>>4));if(!c)return -1;
 return c.data[(x&15)+((z&15)<<4)+(y<<8)];
};
const DIRS=[
 {n:[1,0,0],v:[[1,0,1],[1,0,0],[1,1,0],[1,1,1]],s:.8},
 {n:[-1,0,0],v:[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],s:.8},
 {n:[0,1,0],v:[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],s:1},
 {n:[0,-1,0],v:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],s:.5},
 {n:[0,0,1],v:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],s:.65},
 {n:[0,0,-1],v:[[1,0,0],[0,0,0],[0,1,0],[1,1,0]],s:.65}];
W.mesh=function(c){
 const d=c.data,bx=c.cx*CS,bz=c.cz*CS,pos=[],uv=[],col=[],idx=[],NT=G.NT,e=0.0005;let vc=0;
 const nb=(x,y,z)=>{if(y<0)return 1;if(y>=H)return 0;if(x>=0&&x<CS&&z>=0&&z<CS)return d[x+(z<<4)+(y<<8)];return W.getBlock(bx+x,y,bz+z);};
 for(let y=0;y<H;y++)for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){
  const id=d[x+(z<<4)+(y<<8)];if(!id)continue;const B=G.BLOCKS[id];
  for(let f=0;f<6;f++){
   const D=DIRS[f],n=nb(x+D.n[0],y+D.n[1],z+D.n[2]);
   if(n===-1)continue;
   if(n!==0&&!(G.TRANSP[n]&&n!==id))continue;
   const t=f===2?B.tiles[0]:f===3?B.tiles[1]:B.tiles[2],u0=t/NT+e,u1=(t+1)/NT-e;
   for(let k=0;k<4;k++){const v=D.v[k];pos.push(bx+x+v[0],y+v[1],bz+z+v[2]);uv.push((k===0||k===3)?u0:u1,k<2?0:1);col.push(D.s,D.s,D.s);}
   idx.push(vc,vc+1,vc+2,vc,vc+2,vc+3);vc+=4;
  }
 }
 if(c.mesh){W.scene.remove(c.mesh);c.mesh.geometry.dispose();c.mesh=null;}
 c.dirty=false;if(!vc)return;
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 g.setIndex(idx);g.computeBoundingSphere();
 c.mesh=new THREE.Mesh(g,W.mat);W.scene.add(c.mesh);
};
W.setBlock=function(x,y,z,id){
 if(y<0||y>=H)return false;
 const cx=x>>4,cz=z>>4,c=W.chunks.get(key(cx,cz));if(!c)return false;
 const lx=x&15,lz=z&15;c.data[lx+(lz<<4)+(y<<8)]=id;
 const mk=cx+','+cz;(W.mods[mk]=W.mods[mk]||{})[lx+','+y+','+lz]=id;
 W.mesh(c);
 const o=[];if(lx===0)o.push([-1,0]);if(lx===15)o.push([1,0]);if(lz===0)o.push([0,-1]);if(lz===15)o.push([0,1]);
 o.forEach(q=>{const n=W.chunks.get(key(cx+q[0],cz+q[1]));if(n)W.mesh(n);});
 return true;
};
W.dispose=function(c){if(c.mesh){W.scene.remove(c.mesh);c.mesh.geometry.dispose();c.mesh=null;}};
W.reset=function(seed,mods){for(const c of W.chunks.values())W.dispose(c);W.chunks.clear();W.seed=seed;W.mods=mods||{};W.lcx=1e9;W.lcz=1e9;W.needed=[];};
W.preload=function(px,pz,r){
 const pcx=Math.floor(px/CS),pcz=Math.floor(pz/CS);
 for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++)W.ensure(pcx+dx,pcz+dz);
 for(const c of W.chunks.values())if(c.dirty)W.mesh(c);
 W.lcx=1e9;
};
W.update=function(px,pz){
 const pcx=Math.floor(px/CS),pcz=Math.floor(pz/CS),R=W.renderDist;
 if(pcx!==W.lcx||pcz!==W.lcz){
  W.lcx=pcx;W.lcz=pcz;
  const L=[];for(let dx=-R;dx<=R;dx++)for(let dz=-R;dz<=R;dz++)L.push([pcx+dx,pcz+dz,dx*dx+dz*dz]);
  L.sort((a,b)=>a[2]-b[2]);W.needed=L;
  for(const [k,c] of W.chunks){if(Math.abs(c.cx-pcx)>R+1||Math.abs(c.cz-pcz)>R+1){W.dispose(c);W.chunks.delete(k);}}
 }
 let g=0;for(const n of W.needed){if(!W.chunks.has(key(n[0],n[1]))){W.ensure(n[0],n[1]);if(++g>=1)break;}}
 let m=0;for(const n of W.needed){const c=W.chunks.get(key(n[0],n[1]));if(c&&c.dirty){W.mesh(c);if(++m>=2)break;}}
};
// voxel ray traversal (Amanatides & Woo). Returns {x,y,z,id,n:[nx,ny,nz]} or null
W.raycast=function(o,d,max){
 let x=Math.floor(o.x),y=Math.floor(o.y),z=Math.floor(o.z);
 const sx=d.x>0?1:-1,sy=d.y>0?1:-1,sz=d.z>0?1:-1;
 const dx=d.x===0?Infinity:Math.abs(1/d.x),dy=d.y===0?Infinity:Math.abs(1/d.y),dz=d.z===0?Infinity:Math.abs(1/d.z);
 let tx=d.x===0?Infinity:(d.x>0?x+1-o.x:o.x-x)*dx,ty=d.y===0?Infinity:(d.y>0?y+1-o.y:o.y-y)*dy,tz=d.z===0?Infinity:(d.z>0?z+1-o.z:o.z-z)*dz;
 let n=[0,0,0];
 for(let i=0;i<200;i++){
  if(y<0)return null;
  const b=W.getBlock(x,y,z);
  if(b===-1)return null;
  if(b>0)return{x,y,z,id:b,n};
  if(tx<ty&&tx<tz){if(tx>max)return null;x+=sx;tx+=dx;n=[-sx,0,0];}
  else if(ty<tz){if(ty>max)return null;y+=sy;ty+=dy;n=[0,-sy,0];}
  else{if(tz>max)return null;z+=sz;tz+=dz;n=[0,0,-sz];}
 }
 return null;
};
})();
