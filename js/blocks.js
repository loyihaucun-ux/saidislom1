(function(){
'use strict';
const G=window.G=window.G||{};
G.NT=16;
// tiles: [top, bottom, side] indices into the generated texture atlas
G.BLOCKS={
 1:{name:'Grass',tiles:[0,2,1],hard:0.6,drop:2},
 2:{name:'Dirt',tiles:[2,2,2],hard:0.5},
 3:{name:'Stone',tiles:[3,3,3],hard:1.5,pick:true,drop:8},
 4:{name:'Log',tiles:[5,5,4],hard:1.0},
 5:{name:'Leaves',tiles:[6,6,6],hard:0.2},
 6:{name:'Sand',tiles:[7,7,7],hard:0.5},
 7:{name:'Planks',tiles:[8,8,8],hard:0.8},
 8:{name:'Cobblestone',tiles:[9,9,9],hard:2.0,pick:true},
 9:{name:'Glass',tiles:[10,10,10],hard:0.3},
 10:{name:'Bricks',tiles:[11,11,11],hard:2.0,pick:true},
 11:{name:'Bedrock',tiles:[12,12,12],hard:Infinity}
};
G.TRANSP={5:true,9:true};
G.ITEMS={100:{name:'Stick'},101:{name:'Wooden Pickaxe',power:3},102:{name:'Stone Pickaxe',power:5}};
G.CREATIVE_IDS=[1,2,3,4,5,6,7,8,9,10];
G.itemName=id=>(G.BLOCKS[id]||G.ITEMS[id]||{name:'?'}).name;
G.placeable=id=>!!G.BLOCKS[id]&&id!==11;

function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

G.buildAtlas=function(){
 const c=document.createElement('canvas');c.width=16*G.NT;c.height=16;
 const x=c.getContext('2d'),r=rng(77);
 const cl=v=>Math.max(0,Math.min(255,v))|0;
 function paint(t,fn){for(let j=0;j<16;j++)for(let i=0;i<16;i++){const p=fn(i,j);if(!p)continue;const v=1+(r()-0.5)*(p[3]||0);x.fillStyle='rgb('+cl(p[0]*v)+','+cl(p[1]*v)+','+cl(p[2]*v)+')';x.fillRect(t*16+i,j,1,1);}}
 paint(0,()=>[92,152,54,.28]);
 paint(1,(i,j)=>j<3+((i*5+(i>>1))%2)?[92,152,54,.28]:[134,96,67,.25]);
 paint(2,()=>[134,96,67,.25]);
 paint(3,()=>[125,125,125,.22]);
 paint(4,(i)=>(i%4===0)?[78,58,34,.15]:[104,80,50,.18]);
 paint(5,(i,j)=>{const d=Math.max(Math.abs(i-7.5),Math.abs(j-7.5));return d>6.5?[78,58,34,.15]:(Math.floor(d)%2?[150,115,68,.12]:[176,140,84,.12]);});
 paint(6,()=>r()<.2?null:[56,128,44,.45]);
 paint(7,()=>[219,206,148,.1]);
 paint(8,(i,j)=>(j%4===3)?[120,86,46,.1]:[170,128,76,.1]);
 const cell=[];for(let k=0;k<16;k++)cell.push(.7+r()*.5);
 paint(9,(i,j)=>{const s=cell[(i>>2)+((j>>2)<<2)];return[118*s,118*s,118*s,.25];});
 paint(10,(i,j)=>{if(i===0||j===0||i===15||j===15)return[190,225,235,.05];if(i===j&&i>2&&i<7)return[255,255,255,0];return null;});
 paint(11,(i,j)=>{const row=j>>2;const m=(j%4===3)||(((i+(row%2)*4)%8)===7);return m?[185,185,175,.1]:[150,58,44,.18];});
 paint(12,()=>[58,58,58,.6]);
 G.atlas=c;return c;
};

G.iconCache={};
G.icon=function(id){
 if(G.iconCache[id])return G.iconCache[id];
 if(!G.atlas)G.buildAtlas();
 const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
 const px=(i,j,col)=>{x.fillStyle=col;x.fillRect(i,j,1,1);};
 const b=G.BLOCKS[id];
 if(b){x.drawImage(G.atlas,b.tiles[2]*16,0,16,16,0,0,16,16);
   x.fillStyle='rgba(255,255,255,.18)';x.fillRect(0,0,16,1);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,15,16,1);}
 else{
  for(let i=0;i<10;i++){px(3+i,12-i,'#6e4f27');px(4+i,12-i,'#a0773c');}
  if(id!==100){const head=id===101?'#c9994f':'#9a9a9a',dark=id===101?'#8a6630':'#6a6a6a';
   [[3,6],[4,5],[5,4],[6,3],[7,3],[8,3],[9,3],[10,4],[11,5],[12,6],[12,7]].forEach(p=>{px(p[0],p[1],head);px(p[0],p[1]+1,dark);});}
 }
 return G.iconCache[id]=c.toDataURL();
};
})();
