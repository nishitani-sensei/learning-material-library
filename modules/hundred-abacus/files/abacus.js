'use strict';
(() => {
  const { $,make,setting }=UI;
  const rods=$('#rods'),scale=$('#scale'),answer=$('#a-answer');
  const colors=['#f44b3c','#f56898','#ff8a20','#ffc419','#9fce25','#2db96d','#24c5d9','#3486ed','#8051d6','#b784ec'];
  const history=[],rows=[];
  let counts=Array(10).fill(0), active=null, gap=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const five=$('#a-five');
  const mode=setting('#a-mode','display',show);
  function setFive(value){
    five.setAttribute('aria-checked',String(value));
    rods.classList.toggle('fives',value);
  }
  setFive(UI.load('five',['false','true'])==='true');
  five.onclick=()=>{
    const next=!rods.classList.contains('fives');
    setFive(next);
    UI.save('five',String(next));
  };
  const total=()=>counts.reduce((a,b)=>a+b,0);
  function show(){
    const n=total(),tens=Math.floor(n/10),ones=n%10;
    const kind=mode.value;
    scale.hidden=kind==='beads';
    $('.a-tip').hidden=kind!=='number'||n!==0;
    answer.dataset.kind=kind;
    const text=s=>make('span','',s),big=s=>make('b','',s);
    const line=(...parts)=>{const el=make('div');el.append(...parts);return el;};
    if(kind==='number')answer.replaceChildren(text('いまの かず'),big(n));
    if(kind==='groups')answer.replaceChildren(text('10ずつに 分けると'),line('10が ',big(tens),' こ'),line('1が ',big(ones),' こ'));
    if(kind==='formula')answer.replaceChildren(text('式に すると'),line(tens*10,' ＋ ',ones),line('＝ ',big(n)));
    if(kind==='place'){
      const chart=make('div','small-grid');
      [...String(n).padStart(3,'0')].forEach((d,i)=>chart.append(line(text(['百','十','一'][i]+'の位'),big(d))));
      answer.replaceChildren(chart);
    }
    if(kind==='beads')answer.replaceChildren();
    $('#a-undo').disabled=!history.length;
    $('#a-clear').disabled=n===0;
    $('#a-pack').disabled=counts.every((v,r)=>v===packed(n,r));
  }
  function packed(n,r){return Math.min(10,Math.max(0,n-10*r));}
  // 0 は左端の組、1 は右端の組。全ての玉に同じ補間率を使い、途中でも順序を保つ。
  function paint(row,positions){
    row.positions=positions;
    row.beads.forEach((b,i)=>{b.style.transform='translateX('+(gap*positions[i])+'px)';});
  }
  function settle(r,duration){
    const row=rows[r],from=row.positions;
    cancelAnimationFrame(row.animation);
    const to=row.beads.map((b,i)=>{
      b.setAttribute('aria-pressed',String(i<counts[r]));
      return i<counts[r]?0:1;
    });
    if(!duration||reduced.matches||!from||to.every((v,i)=>v===from[i]))return paint(row,to);
    const start=performance.now();
    function draw(now){
      const t=Math.min(1,Math.max(0,(now-start)/duration));
      paint(row,to.map((v,i)=>v+(from[i]-v)*(1-t)**3));
      if(t<1)row.animation=requestAnimationFrame(draw);
    }
    row.animation=requestAnimationFrame(draw);
  }
  function change(next,duration=142,record=true){
    if(active) end(null,true);
    if(counts.every((v,i)=>next[i]===v))return;
    if(record){history.push(counts);if(history.length>160)history.shift();}
    const prev=counts;
    counts=next;
    counts.forEach((n,r)=>{if(n!==prev[r])settle(r,duration);});
    show();
  }
  function tap(r,i){
    const next=counts.slice();
    next[r]=i<counts[r]?i:i+1;
    change(next);
  }
  function start(e,r,i){
    if(active||e.button!==0)return;
    e.preventDefault();
    const node=e.currentTarget;
    node.setPointerCapture(e.pointerId);
    settle(r,0);
    active={id:e.pointerId,x:e.clientX,y:e.clientY,r,i,node,sign:i<counts[r]?1:-1,drag:false};
    node.classList.add('held');
  }
  function move(e){
    if(!active||e.pointerId!==active.id)return;
    const {x,r,i,sign}=active;
    const dx=e.clientX-x;
    if(Math.abs(dx)>6)active.drag=true;
    if(!active.drag)return;
    const progress=Math.min(1,Math.max(0,dx*sign/gap));
    const n=counts[r];
    paint(rows[r],rows[r].beads.map((b,j)=>{
      if(sign>0 && j>=i && j<n)return progress;
      if(sign<0 && j>=n && j<=i)return 1-progress;
      return j<n?0:1;
    }));
  }
  function end(e,cancel=false){
    if(!active||(e&&e.pointerId!==active.id))return;
    if(e&&!cancel)move(e);
    const {x,y,r,i,node,sign,drag}=active;
    active=null;
    node.classList.remove('held');
    const ok=!cancel && (drag?(e.clientX-x)*sign>=Math.min(18,gap*.22):Math.abs(e.clientY-y)<18);
    if(ok)tap(r,i);
    else settle(r,cancel?0:105);
  }
  for(let r=0;r<10;r++){
    scale.append(make('span','',r+1));
    const rail=make('div','rail');
    rail.style.setProperty('--paint',colors[r]);
    const beads=[];
    for(let i=0;i<10;i++){
      const b=make('button','bead');
      b.style.left='calc(var(--unit) * '+i+')';
      b.setAttribute('aria-label',(r+1)+'だんめ、'+(i+1)+'こめ');
      b.onpointerdown=e=>start(e,r,i);
      b.onpointermove=move;
      b.onpointerup=e=>end(e);
      b.onpointercancel=b.onlostpointercapture=e=>end(e,true);
      b.onclick=e=>{if(e.detail===0&&!e.pointerType&&!active)tap(r,i);};
      beads.push(b);
      rail.append(b);
    }
    rows.push({beads});
    rods.append(rail);
  }
  rods.oncontextmenu=e=>e.preventDefault();
  $('#a-undo').onclick=()=>{if(history.length)change(history.pop(),175,false);};
  $('#a-clear').onclick=()=>change(Array(10).fill(0),200);
  $('#a-pack').onclick=()=>change(counts.map((v,r)=>packed(total(),r)),310);
  function size(){
    const {width,height}=rods.getBoundingClientRect();
    if(!width)return;
    end(null,true);
    const unit=Math.min(width*.079,Math.max(width*.054,height*.112));
    gap=width-unit*10;
    $('#frame').style.setProperty('--unit',unit+'px');
    rows.forEach((row,r)=>settle(r,0));
  }
  new ResizeObserver(size).observe(rods);
  UI.onShow.abacus=size;
  UI.onHide.abacus=()=>end(null,true);
  show();
})();
