'use strict';
// 数は符号なしの十進文字列。整数部は16桁、小数部は3桁まで。
const MathBoard=(()=>{
  const names=['一','十','百','千','一万','十万','百万','千万','一億','十億','百億','千億','一兆','十兆','百兆','千兆'];
  const label=p=>p<0?'1/1'+'0'.repeat(-p):names[p];
  const place=p=>label(p)+'の位';
  function unit(p,d=1){
    if(!Number(d))return '0';
    return p>=0?String(d)+'0'.repeat(p):'0.'+'0'.repeat(-p-1)+d;
  }
  function at(s,p){
    const [n,f='']=s.split('.');
    return (p<0?f[-1-p]:n[n.length-1-p])??'';
  }
  function valid(n,f=''){
    n=n.replace(/^0+(?=\d)/,'');
    if(n.length>16)throw Error('千兆の位を こえます。整数は 16けたまでです。');
    if(f.length>3)throw Error('小数は 1/1000 の位までです。');
    return n+(f?'.'+f:'');
  }
  function clean(s){
    return s.includes('.')?s.replace(/0+$/,'').replace(/\.$/,''):s;
  }
  function shift(s,steps){
    const [n,f='']=s.split('.');
    const all='00'+n+f+'00';
    const pos=n.length+2+steps;
    return valid(all.slice(0,pos),all.slice(pos).replace(/0+$/,''));
  }
  function edit(s,p,d){
    const [n,f='']=s.split('.');
    const a=[...n.padStart(p+1,'0')],b=[...f.padEnd(-p,'0')];
    if(p>=0)a[a.length-p-1]=String(d);
    else b[-p-1]=String(d);
    return valid(a.join(''),b.join(''));
  }
  function grouped(s){
    const [n,f]=s.split('.');
    const digits=n.padStart(16,'0');
    const result=['兆','億','万',''].map((key,i)=>{
      const block=Number(digits.slice(i*4,i*4+4));
      if(i===3&&f)return block+'.'+f;
      return block?block+key:'';
    }).filter(Boolean);
    return result.join(' ')||'0';
  }
  const readings={
    'れい':'0','ぜろ':'0','まる':'0','いち':'1','いっ':'1','に':'2','さん':'3',
    'よん':'4','よ':'4','し':'4','ご':'5','ろく':'6','ろっ':'6','なな':'7','しち':'7',
    'はち':'8','はっ':'8','きゅう':'9','く':'9','じゅう':'十','じゅっ':'十',
    'ひゃく':'百','びゃく':'百','ぴゃく':'百','せん':'千','ぜん':'千','まん':'万',
    'おく':'億','ちょう':'兆','てん':'.'
  };
  const kana=new RegExp(Object.keys(readings).sort((a,b)=>b.length-a.length).join('|'),'g');
  const invalid=()=>{throw Error('数の 書きかたを たしかめよう。れい　30502、三万五千、12.345');};
  function section(text,limit){
    if(/^\d+$/.test(text))return BigInt(text);
    let value=0n,prev=limit,buffer='';
    for(const token of text){
      if(/\d/.test(token)){buffer+=token;continue;}
      const power={'千':1000,'百':100,'十':10}[token];
      if(!power||power>=prev||buffer==='0')invalid();
      const part=BigInt(buffer||1)*BigInt(power);
      if(part>=BigInt(prev))invalid();
      value+=part;
      buffer='';
      prev=power;
    }
    if(BigInt(buffer)>=BigInt(prev))invalid();
    return value+BigInt(buffer);
  }
  function integer(str){
    if(/^\d+$/.test(str))return str;
    let sum=0n,last=16,chunk='';
    for(const token of str){
      const pow={'兆':12,'億':8,'万':4}[token];
      if(!pow){chunk+=token;continue;}
      if(pow>=last||!chunk)invalid();
      const scale=10**(last-pow);
      const part=section(chunk,scale);
      if(!part||part>=BigInt(scale)){
        if(last===16&&part>=BigInt(scale))throw Error('千兆の位を こえます。');
        invalid();
      }
      sum+=part*10n**BigInt(pow);
      last=pow;
      chunk='';
    }
    if(chunk){
      const v=section(chunk,10**last);
      if(last!==16&&v>=10n**BigInt(last))invalid();
      sum+=v;
    }
    return String(sum);
  }
  function parse(text){
    if(typeof text!=='string'||text.length>160)invalid();
    let s=text.normalize('NFKC').trim().replace(/。$/,'').replace(/\s/g,'')
      .replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))
      .replace(kana,k=>readings[k]).replace(/[点・]/g,'.')
      .replace(/[零〇一二三四五六七八九]/g,k=>String(Math.max(0,'〇一二三四五六七八九'.indexOf(k))));
    if(s.includes(',')){
      if(!/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s))invalid();
      s=s.replaceAll(',','');
    }
    if(s.startsWith('.'))s='0'+s;
    if(!/^[0-9十百千万億兆]+(\.\d+)?$/.test(s))invalid();
    const [n,f]=s.split('.');
    return valid(integer(n),f);
  }
  return {parse,shift,clean,unit,at,place,label,edit,grouped};
})();
if(typeof module!=='undefined')module.exports=MathBoard;
