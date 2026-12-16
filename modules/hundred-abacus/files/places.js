'use strict';
const Places=(()=>{
  const {$,make,button}=UI;
  const {at,unit,edit,label,place,parse,shift,grouped}=MathBoard;
  const board=$('.columns'),note=$('#p-note'),info=$('#p-info');
  const history=[];
  const range=UI.setting('#p-range','range',()=>{resetRange();draw();});
  let value='0',active=null,left,right,editing=false;
  function limits(){
    const r=range.value;
    return r==='all'?[15,-3]:r==='decimal'?[2,-3]:[Number(r),0];
  }
  function fit(){
    const [n,f='']=value.split('.');
    left=Math.max(left,n.length-1);
    if(f)right=-3;
  }
  function resetRange(){
    [left,right]=limits();
    fit();
    active=null;
    editing=false;
  }
  function describe(){
    info.replaceChildren();
    if(active===null){
      const hint=make('p','tap-guide','マスを おして、数字を 入れよう。');
      const hint2=make('span','', 'その数字が 表す 大きさも わかるよ。');
      info.append(hint,hint2);
      return;
    }
    const d=at(value,active);
    const band=make('div','place-label');
    band.append(make('b','',place(active)));
    if(active<0)band.append(make('small','', '小数第'+(-active)+'位'));
    info.append(band);
    if(!d){info.append(make('p','','ここに 入れる 数字を えらぼう。'));return;}
    const words=make('p');
    words.append(make('strong','',d),' が 表す 大きさは ',make('strong','',unit(active,d)));
    info.append(words,make('p','unit',unit(active)+' が '+d+'こ分'));
  }
  function highlight(){
    for(const cell of board.children)cell.setAttribute('aria-pressed',String(+cell.dataset.p===active));
    describe();
    keys.hidden=!editing;
  }
  function select(p){
    if(editing&&active===p){editing=false;}
    else {active=p;editing=true;}
    note.textContent='';
    highlight();
  }
  const keys=make('div','digit-strip');
  keys.hidden=true;
  function setDigit(d){
    if(active===null)return;
    const p=active;
    const next=edit(value,p,d);
    keep();
    value=next;
    editing=false;
    draw();
  }
  for(let i=0;i<=9;i++)keys.append(button(i,'key',()=>setDigit(i)));
  keys.append(button('とじる','paper',()=>{editing=false;highlight();}));
  $('#p-board').after(keys);
  document.addEventListener('keydown',e=>{
    if(document.body.dataset.screen!=='places'||UI.dialog.open||!editing||e.ctrlKey||e.altKey||e.metaKey)return;
    if(/^\d$/.test(e.key)){e.preventDefault();setDigit(e.key);}
    if(e.key==='Escape'){editing=false;highlight();}
  });
  function draw(message='',motion){
    const [l,r]=limits();
    note.textContent=message||((left>l||right<r)?'数に あわせて 見せる位を ひろげたよ。':'');
    $('#p-undo').disabled=!history.length;
    $('#p-clear').disabled=value==='0'&&!editing&&left===l&&right===r&&active===null;
    const big=$('#p-number');
    big.textContent=value;
    big.style.setProperty('--chars',Math.max(7,value.length));
    $('#p-name').textContent=value.split('.')[0].length>4?grouped(value):'';
    board.replaceChildren();
    const length=left-right+1;
    board.style.setProperty('--cols',length);
    board.classList.toggle('many',length>10);
    for(let p=left;p>=right;p--){
      const d=at(value,p);
      const cell=button('','cell group'+(p<0?'d':Math.floor(p/4)),()=>select(p));
      cell.dataset.p=p;
      if(p!==left&&p%4===3)cell.classList.add('break');
      if(p===0&&right<0)cell.classList.add('point');
      const name=make('span','place-name');
      if(p<0){
        name.append(make('span','num','1'),make('span','den','1'+'0'.repeat(-p)));
      }else name.textContent=label(p);
      const number=make('b','digit',d);
      cell.setAttribute('aria-label',place(p)+'、'+(d||'空らん'));
      cell.append(name,number);
      board.append(cell);
    }
    highlight();
    if(motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const {before,steps}=motion;
      for(const cell of board.children){
        const p=Number(cell.dataset.p), digit=cell.lastElementChild;
        if(!digit.textContent||!digit.animate)continue;
        const prior=board.querySelector('[data-p="'+(p-steps)+'"]');
        if(prior&&at(before,p-steps)===digit.textContent){
          const dx=prior.getBoundingClientRect().left-cell.getBoundingClientRect().left;
          digit.animate([{transform:'translateX('+dx+'px)'},{transform:'translateX(0)'}],{duration:490,easing:'ease-in-out'});
        }else digit.animate([{opacity:0},{opacity:0,offset:.65},{opacity:1}],{duration:510});
      }
    }
  }
  function keep(){
    history.push({value,left,right,active,range:range.value});
    if(history.length>150)history.shift();
  }
  function accept(next){
    keep();
    value=next;
    resetRange();
    draw();
  }
  function slide(steps){
    const before=value;
    let next;
    try{next=shift(value,steps);}catch(e){
      note.textContent=e.message+' 数は そのままです。';
      return;
    }
    keep();
    editing=false;
    value=next;
    fit();
    if(active!==null)active=at(next,active+steps)?active+steps:null;
    const op=steps>0?'×':'÷';
    const description=before+' '+op+' '+10**Math.abs(steps)+' ＝ '+next;
    draw(description+'　'+(steps>0?'左':'右')+'に '+Math.abs(steps)+'けた 移動',{before,steps});
  }
  $('#p-clear').onclick=()=>accept('0');
  $('#p-undo').onclick=()=>{
    if(!history.length)return;
    const prev=history.pop();
    ({value,left,right,active}=prev);
    range.value=prev.range;
    UI.save('range',prev.range);
    editing=false;
    draw();
  };
  document.querySelectorAll('[data-shift]').forEach(b=>b.onclick=()=>slide(+b.dataset.shift));
  function input(initial=''){
    const title=make('label','', '数字か 漢数字を 入れよう。');
    title.htmlFor='manual';
    const field=make('input');
    field.id='manual';
    field.type='text';field.maxLength=160;field.autocomplete='off';
    field.spellcheck=false;
    field.placeholder='れい　30502、三万五千、12.345';
    field.value=initial;
    const error=make('p','error');
    error.setAttribute('role','alert');
    function submit(){
      let next;
      try{next=parse(field.value);}catch(e){error.textContent=e.message;return;}
      accept(next);
      UI.close();
    }
    field.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'){e.preventDefault();submit();}};
    UI.open('数を入れる',[title,field,error,button('位取り板に うつす','green',submit)]);
    field.focus();
  }
  $('#p-input').onclick=()=>input();
  document.addEventListener('click',e=>{
    if(editing&&e.target.closest('#places')&&!e.target.closest('button,select,.picker')){
      editing=false;highlight();
    }
  });
  resetRange();
  draw();
  return {accept,input};
})();
