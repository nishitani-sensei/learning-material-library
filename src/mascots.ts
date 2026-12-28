import './mascots.css';
import {escapeHtml as e} from './lib.ts';
import fWelcome from './mascots/fumikan-welcome.webp';
import fSearch from './mascots/fumikan-search.webp';
import fRead from './mascots/fumikan-read.webp';
import fCheer from './mascots/fumikan-cheer.webp';
import oWelcome from './mascots/ohafuku-welcome.webp';
import oGuide from './mascots/ohafuku-guide.webp';
import oThink from './mascots/ohafuku-think.webp';
import oIdea from './mascots/ohafuku-idea.webp';

const names = {ohafuku:'おはふく大福くん', fumikan:'ふみかん'};
type Character = keyof typeof names;
type Line = {speaker:Character; image:string; text:string};

const hints:Line[] = [
  {speaker:'ohafuku', image:oWelcome, text:'ようこそ！ すきな教科をえらんでね。'},
  {speaker:'fumikan', image:fSearch, text:'「九九」みたいに、短いことばでさがそう！'},
  {speaker:'ohafuku', image:oIdea, text:'またつかいたい教材は、♡をおしてね。'},
  {speaker:'fumikan', image:fRead, text:'「使い方」を見ると、やり方がわかるよ。'},
  {speaker:'ohafuku', image:oGuide, text:'「本だなの更新」の教材名をおしてみてね。'},
  {speaker:'fumikan', image:fCheer, text:'「最近つかった教材」から、もう一度挑戦！'},
];
let hintIndex = 0;

function speech({speaker,text}:Line) {
  return `<strong class="speaker ${speaker}">${names[speaker]}</strong><span>${e(text)}</span>`;
}
function portrait(who:Character, line:Line) {
  if (line.speaker === who) return line.image;
  return who === 'ohafuku' ? oWelcome : fWelcome;
}

export function welcome(bookcase:string) {
  const line = hints[hintIndex];
  return `<div class="welcome-scene">
    <img class="bookcase" src="${bookcase}" alt="" width="420" height="280">
    ${(['ohafuku','fumikan'] as const).map(who=>`
      <button type="button" data-action="hint" data-speaker="${who}" aria-label="${names[who]}のヒントを見る" aria-controls="welcome-line">
        <img src="${portrait(who,line)}" width="480" height="480" alt="">
      </button>`).join('')}
  </div>
  <div class="welcome-bubble" data-talking="${line.speaker}">
    <p id="welcome-line" aria-live="polite" aria-atomic="true">${speech(line)}</p>
    <button type="button" data-action="hint" aria-controls="welcome-line">つぎのヒント<span aria-hidden="true">›</span></button>
  </div>`;
}

// 吹き出しだけを更新し、検索中の文字やキーボードの位置を保つ。
export function nextHint(who?:string) {
  const message = document.querySelector<HTMLElement>('#welcome-line');
  if (!message) return;
  for (let step=1; step<=hints.length; step++) {
    const index = (hintIndex + step) % hints.length;
    if (!who || hints[index].speaker === who) {
      hintIndex = index;
      break;
    }
  }
  const line = hints[hintIndex];
  message.parentElement!.dataset.talking = line.speaker;
  message.innerHTML = speech(line);
  for (const button of document.querySelectorAll<HTMLButtonElement>('.welcome-scene button')) {
    const image = button.querySelector('img')!;
    const src = portrait(button.dataset.speaker as Character,line);
    if (image.getAttribute('src') !== src) image.src = src;
  }
}

function note(line:Line) {
  return `<div class="mascot-note"><img src="${line.image}" width="480" height="480" alt="">
    <p>${speech(line)}</p></div>`;
}

type Shelf = 'favorites'|'recent'|'all';
export function listHint(shelf:Shelf, {grade,query}:{grade:string;query:string}, count:number) {
  if (!count) return note({speaker:'ohafuku', image:oThink, text:query.trim() ? 'もっと短いことばでさがしてみよう。' : '「条件をクリア」をおしてみよう。'});
  if (shelf === 'favorites') return note({speaker:'ohafuku', image:oIdea, text:'♡をもう一度おすと、ここから外せるよ。'});
  if (shelf === 'recent') return note({speaker:'fumikan', image:fCheer, text:'さいごにひらいた教材が、一番上だよ！'});
  return grade
    ? note({speaker:'ohafuku', image:oGuide, text:'「学年共通」の教材もいっしょにならぶよ。'})
    : note({speaker:'fumikan', image:fSearch, text:'学年をえらぶと、さがしやすくなるよ！'});
}

export function emptyList(shelf:Shelf, hasItems:boolean) {
  if (hasItems || shelf === 'all') return `<div class="empty-results guided-empty">
    <h2>あてはまる教材が見つかりません</h2>
    <button class="button-primary" data-nav="${shelf}">${shelf==='all'?'すべての教材を見る':'この本だなをすべて見る'}</button></div>`;
  const title = shelf === 'favorites' ? 'まだお気に入りの教材はありません' : 'まだつかった教材はありません';
  const line:Line = shelf === 'favorites'
    ? {speaker:'ohafuku', image:oIdea, text:'すきな教材の右上にある♡をおしてね。ここからすぐにひらけるよ。'}
    : {speaker:'fumikan', image:fRead, text:'教材をひらくと、ここにならぶよ。まずは一つ、えらんでみよう！'};
  return `<div class="empty-results guided-empty"><h2>${title}</h2>${note(line)}
    <button class="button-primary" data-nav="all">すべての教材を見る</button></div>`;
}

export function tour() {
  const steps = [
    {title:'さがす', speaker:'fumikan', image:fSearch, text:'すきな教科をえらぼう！「分数」のように、学びたいことばを入れてもさがせるよ。'},
    {title:'ひらく', speaker:'ohafuku', image:oGuide, text:'「ひらく」で教材がはじまるよ。先にやり方を読みたいときは「使い方」をおしてね。'},
    {title:'またつかう', speaker:'fumikan', image:fCheer, text:'♡をおして「お気に入り」に入れよう！「最近つかった教材」からもひらけるよ。'},
  ] as const;
  return `<div class="guide-grid mascot-tour">${steps.map((s,i)=>`<section class="guide-card">
    <h2><span>0${i+1}</span>${s.title}</h2>${note(s)}
  </section>`).join('')}</div>
  <button class="button-primary tour-start" data-nav="all">教材をさがす <span aria-hidden="true">→</span></button>`;
}
