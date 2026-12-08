(function(){
'use strict';
const G=window.G,MAX=64,$=id=>document.getElementById(id);
const I=G.inv={slots:new Array(36).fill(null),sel:0,cursor:null};
const hot=[],all=[];let nameT;
I.reset=function(){I.slots=new Array(36).fill(null);I.sel=0;I.cursor=null;};
I.add=function(id,n){
 for(let i=0;i<36&&n>0;i++){const s=I.slots[i];if(s&&s.id===id&&s.n<MAX){const a=Math.min(MAX-s.n,n);s.n+=a;n-=a;}}
 for(let i=0;i<36&&n>0;i++){if(!I.slots[i]){const a=Math.min(MAX,n);I.slots[i]={id,n:a};n-=a;}}
 I.changed();return n;
};
I.count=id=>I.slots.reduce((a,s)=>a+(s&&s.id===id?s.n:0),0);
I.remove=function(id,n){
 if(I.count(id)<n)return false;
 for(let i=35;i>=0&&n>0;i--){const s=I.slots[i];if(s&&s.id===id){const a=Math.min(s.n,n);s.n-=a;n-=a;if(s.n<=0)I.slots[i]=null;}}
 I.changed();return true;
};
I.consumeSel=function(){
 if(G.mode!=='survival')return;
 const s=I.slots[I.sel];if(!s)return;s.n--;if(s.n<=0)I.slots[I.sel]=null;I.changed();
};
I.select=function(i){
 I.sel=((i%9)+9)%9;renderHotbar();if(G.state==='inventory')G.renderInventory();
 const s=I.slots[I.sel],el=$('itemName');el.textContent=s?G.itemName(s.id):'';el.classList.add('show');
 clearTimeout(nameT);nameT=setTimeout(()=>el.classList.remove('show'),1500);
};
I.changed=function(){renderHotbar();if(G.state==='inventory')G.renderInventory();};
function fill(el,s){
 el.textContent='';el.title='';if(!s)return;
 const im=new Image();im.src=G.icon(s.id);im.draggable=false;el.appendChild(im);
 if(s.n>1){const c=document.createElement('span');c.className='count';c.textContent=s.n;el.appendChild(c);}
 el.title=G.itemName(s.id);
}
function renderHotbar(){for(let i=0;i<9;i++){fill(hot[i],I.slots[i]);hot[i].classList.toggle('sel',i===I.sel);}}
function mk(parent,fn,i){const d=document.createElement('div');d.className='slot';d.onclick=e=>fn(i,e);parent.appendChild(d);return d;}
function moveCursorEl(e){const c=$('cursorItem');c.style.left=e.clientX+'px';c.style.top=e.clientY+'px';}
function slotClick(i,e){
 if(e&&e.clientX!==undefined)moveCursorEl(e);
 const s=I.slots[i],c=I.cursor;
 if(!c){if(s){I.cursor=s;I.slots[i]=null;}}
 else if(!s){I.slots[i]=c;I.cursor=null;}
 else if(s.id===c.id){const a=Math.min(MAX-s.n,c.n);s.n+=a;c.n-=a;if(c.n<=0)I.cursor=null;}
 else{I.slots[i]=c;I.cursor=s;}
 I.changed();
}
G.initInventoryUI=function(){
 for(let i=0;i<9;i++)hot.push(mk($('hotbar'),i2=>I.select(i2),i));
 for(let i=0;i<9;i++)all[i]=mk($('invHot'),slotClick,i);
 for(let i=9;i<36;i++)all[i]=mk($('invGrid'),slotClick,i);
 G.CREATIVE_IDS.forEach(id=>{
  const d=document.createElement('div');d.className='slot';fill(d,{id,n:1});
  d.onclick=()=>{I.slots[I.sel]={id,n:64};I.changed();G.toast(G.itemName(id)+' → hotbar slot '+(I.sel+1));};
  $('palette').appendChild(d);
 });
 $('trash').onclick=()=>{if(I.cursor){I.cursor=null;I.changed();G.toast('Item deleted');}else G.toast('Pick up an item first, then tap the bin');};
 $('btnInvClose').onclick=()=>G.closeInventory();
 document.addEventListener('pointermove',moveCursorEl);
 renderHotbar();
};
G.renderInventory=function(){
 for(let i=0;i<36;i++){fill(all[i],I.slots[i]);if(i<9)all[i].classList.toggle('sel',i===I.sel);}
 const cre=G.mode==='creative';
 $('craftList').style.display=cre?'none':'';
 $('palette').style.display=cre?'':'none';
 $('rightTitle').textContent=cre?'Creative Blocks (tap to put in selected hotbar slot)':'Crafting';
 if(!cre&&G.renderCrafting)G.renderCrafting();
 const c=$('cursorItem');
 if(I.cursor){c.classList.remove('hidden');fill(c,I.cursor);}else c.classList.add('hidden');
};
})();
