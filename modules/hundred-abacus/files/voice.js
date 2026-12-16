'use strict';
(()=>{
  const {$,make,button,open,close}=UI;
  const manual=()=>button('数字で 入れる','paper',()=>Places.input());
  function failure(reason){
    const message=make('p','error',reason);
    message.setAttribute('role','alert');
    open('音声入力',[message,button('もういちど','green',intro),manual()]);
  }
  function intro(){
    const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!Speech){
      open('音声入力',[make('p','','このブラウザーでは 音声入力が つかえません。数字か 漢数字で 入れよう。'),manual()]);
      return;
    }
    const notice=make('p','','学校の きまりを 先生と たしかめてね。数だけを 話そう。名前は 言わないでね。');
    const privacy=make('p','','音声は、ブラウザーの外部サービスで処理される場合があります。この教材は音声を保存しません。');
    const start=button('マイクを つかう','green',()=>listen(Speech));
    start.prepend(UI.icon('mic'));
    open('音声入力',[notice,privacy,start,manual()]);
  }
  function listen(Speech){
    let recognition,finished=false;
    function stop(){
      finished=true;
      if(!recognition)return;
      recognition.onresult=recognition.onerror=recognition.onend=recognition.onnomatch=null;
      try{recognition.abort();}catch{}
    }
    const msg=make('p','','数を 話してね。');
    msg.setAttribute('role','status');
    open('きいているよ',[msg,button('やめる','paper',close)],stop);
    const fail=why=>{if(!finished)failure(why);};
    const again='うまく 聞き取れなかったよ。もういちど ゆっくり 話そう。';
    try{
      recognition=new Speech();
      recognition.lang='ja-JP';
      recognition.continuous=false;
      recognition.interimResults=false;
      recognition.maxAlternatives=1;
      recognition.onresult=e=>{
        if(finished)return;
        const original=e.results?.[0]?.[0]?.transcript?.trim();
        if(!original){fail(again);return;}
        const words=make('p','','聞き取ったことば　'+original);
        let n;
        try{n=MathBoard.parse(original);}catch(error){
          open('数を たしかめよう',[words,make('p','error',error.message),button('もういちど','green',intro),manual()]);
          return;
        }
        const preview=make('p','', 'この数で いいかな？');
        preview.append(make('strong','recognized',n));
        open('数を たしかめよう',[words,preview,
          button('位取り板に うつす','green',()=>{Places.accept(n);close();}),
          button('もういちど','paper',intro),manual()]);
      };
      recognition.onerror=e=>{
        const reason={
          'not-allowed':'マイクの利用が 許可されていません。数字で 入れよう。',
          'service-not-allowed':'ここでは 音声入力が 許可されていません。',
          'network':'音声入力のサービスに つながりませんでした。',
          'audio-capture':'マイクが つかえません。数字で 入れよう。',
          'language-not-supported':'この端末では 日本語の 音声入力が つかえません。'
        }[e.error]||again;
        fail(reason);
      };
      recognition.onend=recognition.onnomatch=()=>fail(again);
      recognition.start();
    }catch{fail('マイクが つかえません。数字で 入れよう。');}
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&$('#modal-title').textContent==='きいているよ')close();
  });
  $('#p-voice').onclick=intro;
})();
