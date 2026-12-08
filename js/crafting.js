(function(){
'use strict';
const G=window.G;
// out:[id,count]  inp:[[id,count],...]
G.recipes=[
 {out:[7,4],inp:[[4,1]]},
 {out:[100,4],inp:[[7,2]]},
 {out:[101,1],inp:[[7,3],[100,2]]},
 {out:[102,1],inp:[[8,3],[100,2]]},
 {out:[9,2],inp:[[6,4]]},
 {out:[10,4],inp:[[8,4]]}
];
G.canCraft=r=>r.inp.every(p=>G.inv.count(p[0])>=p[1]);
G.craft=function(r){
 if(!G.canCraft(r)){G.toast('Not enough materials');return false;}
 const snap=JSON.stringify(G.inv.slots);
 r.inp.forEach(p=>G.inv.remove(p[0],p[1]));
 const left=G.inv.add(r.out[0],r.out[1]);
 if(left>0){G.inv.slots=JSON.parse(snap);G.inv.changed();G.toast('Inventory full');return false;}
 G.toast('Crafted '+G.itemName(r.out[0])+' ×'+r.out[1]);return true;
};
G.renderCrafting=function(){
 const el=document.getElementById('craftList');el.textContent='';
 G.recipes.forEach(r=>{
  const ok=G.canCraft(r),row=document.createElement('div');row.className='recipe'+(ok?'':' dim');
  const im=new Image();im.src=G.icon(r.out[0]);row.appendChild(im);
  const tx=document.createElement('div');tx.className='rtxt';
  const b1=document.createElement('b'),s1=document.createElement('small');
  b1.textContent=G.itemName(r.out[0])+' ×'+r.out[1];
  s1.textContent=r.inp.map(p=>G.itemName(p[0])+' '+G.inv.count(p[0])+'/'+p[1]).join(' + ');
  tx.appendChild(b1);tx.appendChild(s1);row.appendChild(tx);
  const b=document.createElement('button');b.textContent='Craft';b.onclick=()=>G.craft(r);row.appendChild(b);
  el.appendChild(row);
 });
};
})();
