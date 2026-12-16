'use strict';
const Problems=((m)=>{
  const levels=['100までの かず','10000までの数','1億までの数','億・兆をふくむ数','小数をふくむ数'];
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const rand=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));
  function shuffle(input){
    const a=input.slice();
    for(let i=a.length-1;i>0;i--){const j=rand(0,i);[a[i],a[j]]=[a[j],a[i]];}
    return a;
  }
  function times(n,p){
    if(p>=0)return String(n)+'0'.repeat(p);
    const digits=String(n).padStart(1-p,'0');
    return m.clean(digits.slice(0,p)+'.'+digits.slice(p));
  }
  function collection(level,type,p){
    const limit=[0,100,10000,100000000][level];
    const max=level<4?Math.min(limit/10**p,level===1?100:999):999;
    let count=rand(level===1||max<12?3:12,max);
    if(p<0&&count%10===0)count--;
    const n=times(count,p);
    const u=m.unit(p);
    return {level,type,p,n,u,count:String(count),answer:type==='A'?n:String(count)};
  }
  function digit(level,type){
    let n='',p;
    if(level===5){
      const f=rand(1,3);
      n=rand(0,99)+'.'+rand(1,9)+Array.from({length:f-1},()=>rand(1,9)).join('');
      p=-rand(1,f);
    }else{
      const [minLen,maxLen]=[null,[2,2],[3,4],[5,8],[9,16]][level];
      const digits=rand(minLen,maxLen);
      const lo=level===4?8:level===3?3:0;
      p=rand(lo,digits-1);
      for(let k=digits-1;k>=0;k--)n+=rand(k===p||k===digits-1?1:0,9);
      if(level===1&&Math.random()<.08){n='100';p=2;}
    }
    const d=m.at(n,p),size=m.unit(p,d);
    const offset=rand(0,3);
    const options=level===5?[-3,-2,-1,0]:level===1?[0,1,2]:
      Array.from({length:4},(_,i)=>Math.min(Math.max(p-offset,0),[0,0,1,5,12][level])+i);
    return {level,type,p,n,d,size,choices:shuffle(options),answer:type==='B'?String(p):size};
  }
  function round(level){
    const units=shuffle([[],[0,1],[1,2,3],[1,2,3,4,5],[8,9,10,12,13],[-1,-2,-3]][level]);
    const questions=[collection(level,'A',units[0]),collection(level,'A',units[1])];
    for(const type of ['B','B',pick(['C','D'])]){
      let q;
      do { q=type==='C'?collection(level,type,pick(units)):digit(level,type); }
      while(questions.some(v=>v.type===q.type&&v.n===q.n&&v.p===q.p));
      questions.push(q);
    }
    return shuffle(questions);
  }
  function correct(q,s){
    if(q.type==='B')return String(s)===q.answer;
    if(!/^(\d+|\d*\.\d+)$/.test(s))return false;
    try{return m.clean(m.parse(s))===q.answer;}catch{return false;}
  }
  return {levels,times,round,correct};
})(typeof module!=='undefined'?require('./core.js'):MathBoard);
if(typeof module!=='undefined')module.exports=Problems;
