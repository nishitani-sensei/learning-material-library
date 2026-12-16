'use strict';
(() => {
  const {$,make,button,icon}=UI;
  const {place,at,label,unit}=MathBoard;
  const root=$('#q-body'),progress=$('#progress');
  let level=Number(UI.load('level',['1','2','3','4','5']));
  let questions,index,first,misses,typed,solved=false;
  const q=()=>questions[index];
  const easy=()=>level===1;
  const name=p=>easy()?label(p)+'のくらい':place(p);
  const readable=s=>s.length>8?MathBoard.grouped(s):s;
  const letter=(s,cls)=>make('span',cls,s);
  function start(l){
    level=l;
    UI.save('level',String(l));
    first=[];
    questions=Problems.round(l);
    index=0;
    UI.go('quiz');
    render();
  }
  UI.onShow.levels=()=>{
    const list=$('#level-list');
    list.replaceChildren();
    Problems.levels.forEach((s,i)=>{
      const b=button('','level',()=>start(i+1));
      b.append(letter('Lv.'+(i+1)),letter(s),icon('next'));
      if(i+1===level)b.setAttribute('aria-current','true');
      list.append(b);
    });
  };
  function track(){
    $('#q-level').textContent='Lv.'+level;
    progress.replaceChildren();
    for(let i=0;i<5;i++){
      const done=i<first.length;
      progress.append(letter(done?'✓':i+1,done?'done':i===index?'current':''));
    }
    progress.setAttribute('aria-label',first.length+'もん できたよ。ぜんぶで 5もん');
  }
  function number(n,p){
    const el=make('div','q-number');
    el.style.setProperty('--len',Math.max(5,n.length));
    const pos=n.split('.')[0].length-1-p+(p<0?1:0);
    [...n].forEach((c,i)=>el.append(make(i===pos?'mark':'span','',c)));
    if(p!==undefined)el.setAttribute('aria-label',n+' の 左から数字を '+(pos+1-(p<0?1:0))+'こ 数えたところの '+at(n,p));
    return el;
  }
  function statement(){
    const {type,n,p,u,count,d}=q();
    const text=make('div','statement');
    const line=(...parts)=>{const row=make('p');row.append(...parts);text.append(row);};
    const big=s=>make('b','',s);
    const ask=easy()?'あつめた かずは？':'集めた 数は？';
    if(type==='A'){
      line(big(readable(u)),' を');
      line(big(count),' こ');
      line(ask);
    }else if(type==='C'){
      text.append(number(n));
      line('は ',big(readable(u)),' を なんこ');
      line(ask);
    }else{
      text.append(number(n,p));
      line('わくの ',big(d),type==='B'?' は':' が');
      line(type==='B'?(easy()?'なんの くらい？':'何の位？'):(easy()?'あらわす おおきさは？':'表す 大きさは？'));
    }
    return text;
  }
  function hint1(){
    const {type,p,u}=q();
    if(type==='A')return readable(u)+' が 1こで '+readable(u)+'、2こで '+readable(unit(p,2))+'。ひとつずつ ふやしてみよう。';
    if(type==='C')return readable(u)+' が 2こで '+readable(unit(p,2))+'。'+readable(u)+' ずつに わけてみよう。';
    if(type==='D')return 'わくの すうじは、'+name(p)+'に あるよ。'+readable(unit(p))+' が いくつぶんかな？';
    if(p<0)return '小数点の右から、1/10、1/100、1/1000 の順に見よう。';
    return easy()?'みぎから 一のくらい、十のくらい…と かぞえよう。':'右から 一、十、百、千の順だよ。4けたずつ くぎってみよう。';
  }
  function diagram(){
    const {type,n,p,count,u}=q();
    const group=type==='A'||type==='C';
    const holder=make('div','hint-visual');
    if(group&&easy()){
      holder.append(make('p','',p===0?'1が 10こで 10だよ。10ずつ まとめてみよう。':'1だんに 10こ。10、20、30… と かぞえよう。'));
      const rack=make('div','dot-rack');
      for(let r=0;r<(p===0?1:Number(count));r++){
        const dots=make('div','ten-dots');
        for(let j=0;j<10;j++)dots.append(make('i'));
        rack.append(dots);
      }
      holder.append(rack);
      return holder;
    }
    const dir=type==='C'?-p:p;
    const src=type==='A'?count:n;
    const low=group?Math.min(0,p):Math.min(0,-(src.split('.')[1]?.length||0));
    const top=group?Math.max(n.split('.')[0].length,count.length)-1:src.split('.')[0].length-1;
    let message;
    if(group)message=(dir>0?'← ひだりへ ':'みぎへ ')+Math.abs(dir)+'けた うごかそう'+(dir<0?' →':'');
    else message='わくの 上を 見てみよう。';
    holder.append(make('p','',message));
    const grid=make('div','mini');
    grid.style.setProperty('--count',top-low+1);
    for(let i=top;i>=low;i--){
      const col=make('div',(!group&&i===p?'target ':'')+(i===0&&low<0?'dot':''));
      col.append(letter(label(i)),make('b','',at(src,i)));
      if(group){
        const target=at(type==='A'?n:count,i);
        col.append(make('b','unknown',target?'?':''));
      }
      grid.append(col);
    }
    holder.append(grid);
    return holder;
  }
  function retry(){
    misses++;
    const hints=$('#hints');
    hints.replaceChildren(make('strong','','ヒント '+Math.min(misses,2)));
    if(misses===1)hints.append(make('p','',hint1()));
    else hints.append(diagram());
    hints.hidden=false;
    if(q().type!=='B'){typed='';display();}
  }
  function reason(){
    const {type,n,count,u,p,d,size}=q();
    if(type==='A'||type==='C')return readable(u)+' が '+count+'こで '+n+' になるよ。';
    const intro=type==='B'?d+' は '+name(p)+'。':'';
    return intro+readable(unit(p))+' が '+d+'こぶんで '+size+' だね。';
  }
  function stamp(gold=false){
    const img=$(gold?'#gold-stamp':'#red-stamp').cloneNode();
    img.removeAttribute('id');
    img.className='stamp'+(gold?' gold':'');
    img.alt=gold?'金の花丸':'花丸';
    return img;
  }
  function check(s){
    if(solved)return;
    if(!Problems.correct(q(),s)){retry();return;}
    solved=true;
    first.push(misses===0);
    track();
    const details=make('div','feedback');
    const next=button(index===4?'けっかを 見る':'つぎへ','green next',()=>{
      if(index===4)result();
      else {index++;render();}
    });
    next.append(icon('next'));
    details.append(stamp(),make('h3','','せいかい！'),make('p','',reason()),next);
    details.setAttribute('role','status');
    root.replaceChildren(details);
    window.scrollTo(0,0);
  }
  function result(){
    index=5;
    track();
    const score=first.filter(Boolean).length;
    const panel=make('div','feedback result');
    panel.append(stamp(score===5),make('h3','','5もん ぜんぶ できたね！'));
    const stars=make('div','stars','★★★★★');
    panel.append(stars,make('p','','1かいで せいかい　'+score+' / 5もん'));
    const actions=make('div','again');
    actions.append(button('もういちど','green',()=>start(level)),button('レベルを かえる','paper',()=>UI.go('levels')),button('ホーム','paper',()=>UI.go('home')));
    panel.append(actions);
    root.replaceChildren(panel);
  }
  function decimal(){return q().answer.includes('.');}
  function display(){
    const el=$('#entry');
    el.textContent=typed||'?';
    el.style.setProperty('--len',Math.max(6,typed.length));
    $('#submit').disabled=!typed||typed.endsWith('.');
    $('#erase').disabled=!typed;
  }
  function type(key){
    if(key==='Backspace')typed=typed.slice(0,-1);
    else if(key==='Delete')typed='';
    else if(key==='Enter'){
      if(!$('#submit').disabled)check(typed);
      return;
    }else if(key==='.'&&decimal()&&!typed.includes('.'))typed=(typed||'0')+'.';
    else if(/^\d$/.test(key)&&typed.length<20)typed+=key;
    display();
  }
  function pad(){
    const grid=make('div','keypad');
    const entry=make('output');entry.id='entry';entry.setAttribute('aria-label','こたえ');
    grid.append(entry);
    for(const key of '789456123.0⌫'){
      const b=button(key,'key',()=>type(key==='⌫'?'Backspace':key));
      if(key==='⌫'){b.replaceChildren(icon('del'));b.setAttribute('aria-label','1もじ けす');}
      if(key==='.')b.disabled=!decimal();
      grid.append(b);
    }
    const submit=button('こたえる','green',()=>type('Enter'));submit.id='submit';
    const erase=button('ぜんぶ けす','paper',()=>type('Delete'));erase.id='erase';
    grid.append(erase,submit);
    return grid;
  }
  function render(){
    misses=0;typed='';solved=false;
    track();
    const box=make('div','question sheet');
    const left=make('div','task');
    const hints=make('div','hints');
    hints.id='hints';hints.hidden=true;hints.setAttribute('role','status');
    left.append(statement(),hints);
    box.append(left);
    if(q().type==='B'){
      const choices=make('div','choices');
      for(const p of q().choices)choices.append(button(name(p),'choice',()=>check(p)));
      box.append(choices);
    }else box.append(pad());
    root.replaceChildren(box);
    if(q().type!=='B')display();
    window.scrollTo(0,0);
  }
  document.addEventListener('keydown',e=>{
    if(document.body.dataset.screen!=='quiz'||UI.dialog.open||solved||q().type==='B'||e.ctrlKey||e.altKey||e.metaKey)return;
    if(!/^(\d|\.|Backspace|Delete|Enter)$/.test(e.key))return;
    if(e.key==='Enter'&&e.target.matches('button:focus-visible')&&!e.target.closest('.keypad'))return;
    e.preventDefault();
    if(!e.repeat||e.key==='Backspace')type(e.key);
  });
})();
