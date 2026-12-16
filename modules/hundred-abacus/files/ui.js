'use strict';
const UI = (() => {
  const $ = sel => document.querySelector(sel);
  const make = (tag, cls, content) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (content !== undefined) node.textContent = content;
    return node;
  };
  const button = (title, cls, action) => {
    const b = make('button',cls,title);
    b.onclick = action;
    return b;
  };
  const shapes = {
    home:'M3 10L12 2L21 10V21H15V14H9V21H3Z',
    undo:'M9 4L3 10L9 16M3 10H14C23 10 23 21 14 21H10',
    reset:'M4 11A8 8 0 1 1 6 18M4 4V11H11',
    help:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9C9 5 16 5 15 9.5C14.8 11 12 11 12 13.5M12 17V17.1',
    down:'M6 9L12 15L18 9',next:'M8 5L15 12L8 19',close:'M5 5L19 19M19 5L5 19',
    pack:'M3 5H21M3 12H21M3 19H21M3 3V21M8 3V7M13 3V7M8 10V14M13 10V14M8 17V21',
    edit:'M4 16L16 4Q19 1 22 6L9 19L3 21ZM14 6L18 10M15 21H21',
    mic:'M9 5A3 3 0 1 1 15 5V11A3 3 0 0 1 9 11ZM5 10V11A7 7 0 0 0 19 11V10M12 18V22M9 22H15',
    book:'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20',
    del:'M2 12L8 4H22V20H8ZM11 9L17 15M17 9L11 15'
  };
  function draw(node) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    const path = document.createElementNS(svg.namespaceURI,'path');
    svg.setAttribute('viewBox','0 0 24 24');
    path.setAttribute('d',shapes[node.dataset.icon]);
    node.setAttribute('aria-hidden','true');
    node.append(svg);
    svg.append(path);
    return node;
  }
  function icon(name) { const i=make('i'); i.dataset.icon=name; return draw(i); }
  const saved = name => 'kyozai:tool:hundred-abacus:'+name+':v1';
  function load(name,choices) {
    try { const v=localStorage.getItem(saved(name)); if(choices.includes(v)) return v; } catch {}
    return choices[0];
  }
  function save(name,v) { try {localStorage.setItem(saved(name),v);} catch {} }
  function setting(selector,name,update) {
    const s=$(selector);
    s.value=load(name,[...s.options].map(o=>o.value));
    s.onchange=()=>{save(name,s.value);update(s.value);};
    return s;
  }
  const dialog=$('#modal'),content=$('#modal-content');
  let cleanup;
  function close() {
    if(cleanup)cleanup();
    cleanup=null;
    dialog.close();
    content.replaceChildren();
  }
  function open(title,children,onClose) {
    if (cleanup)cleanup();
    cleanup=onClose;
    $('#modal-title').textContent=title;
    content.replaceChildren(...children);
    if(!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
  }
  $('.close').onclick=close;
  dialog.oncancel=e=>{e.preventDefault();close();};
  dialog.onclick=e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
  };
  const help={
    abacus:['100玉そろばん','みぎの 玉を おすと、そこまでの 玉が 左に うごくよ。左の 玉を おすと、みぎに もどるよ。','玉に ゆびを おいて、よこに すべらせてみよう。左に あつめた 玉は いくつかな？','「数字」を おすと、かずの 見せかたを かえられるよ。「10のまとまりに」で、上から 10こずつ ならべよう。'],
    places:['位取り板','「数を入れる」で 数字や 漢数字を 入れよう。マスを おすと、そこだけ かえられるよ。','×10では 左へ 1つ、÷10では 右へ 1つ、数字が うごくよ。音声入力は 先生と いっしょに つかおう。'],
    quiz:['数の位クイズ','レベルを えらぶと 5もん はじまるよ。すうじを 入れて「こたえる」を おすか、あう ものを えらぼう。','ヒントを 見ながら、なんどでも ためせるよ。']
  };
  function showHelp(){
    const page=document.body.dataset.screen;
    const parts=page==='home'?Object.values(help):[help[page==='levels'?'quiz':page]];
    open('つかいかた',parts.map(([heading,...lines])=>{
      const block=make('div');
      block.append(make('h4','',heading),...lines.map(line=>make('p','',line)));
      return block;
    }));
  }
  const onShow={},onHide={};
  function go(name){
    const prev=document.body.dataset.screen;
    if(dialog.open)close();
    onHide[prev]?.();
    document.body.dataset.screen=name;
    document.querySelectorAll('.screen').forEach(el=>el.hidden=el.id!==name);
    window.scrollTo(0,0);
    onShow[name]?.();
  }
  function init(){
    document.querySelectorAll('[data-icon]').forEach(draw);
    document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
    document.querySelectorAll('[data-help]').forEach(b=>b.onclick=showHelp);
    const first=location.hash.slice(1);
    go(['abacus','places','levels'].includes(first)?first:'home');
  }
  return { $,make,button,icon,save,load,setting,open,close,dialog,onShow,onHide,go,init };
})();
