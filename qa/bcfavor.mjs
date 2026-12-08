// 女神バカラ：気に入る返事をしたのにご機嫌が動かない時に、理由が出るか（12/08 ユーザー指摘）。node qa/bcfavor.mjs  出力 qa/out/bcfavor/
import fs from 'node:fs';
import { openSession, sleep } from './lib/session.mjs';
const O = 'qa/out/bcfavor'; fs.mkdirSync(O, { recursive: true });
const ALL = ['rico_tutorial', 'polka', 'selina', 'grano', 'velvet'];
const { page, close } = await openSession({ width: 844, height: 390, mobile: true, speed: 1 });
const ev = (js) => page.eval(`(() => { ${js}; return true; })()`);
const val = (js) => page.eval(js).catch(() => null);
const until = async (js, ms) => { for (let t = 0; t < ms; t += 300) { if (await val(js)) return true; await sleep(300); } return false; };
const Q = 'BaccaratUI._qa', R = [];
try {
  await until('typeof startBattle === "function" && !!window.BaccaratUI', 30000);
  await ev(`save = defaultSave(); save.introPlayed = true; save.clearedStages = ${JSON.stringify(ALL)}; save.firstClearRewardClaimed = [...save.clearedStages]; save.readIntroSeen = true; save.coins = 2400; save.homeStageSeen = 5; save.loginBonus = { lastDate: mpTodayKey(), streak: 1 }; save.endingUnlocked = true; save.allstarUnlocked = true; save.allstar = { unlockSeen: true }; save.baccarat = { demoSeen: true, godSeen: true, orSeen: true, betraySeen: true, qn: 0, sqMode: 'auto' }; save.sfxOn = false; save.bgmOn = false; save.voiceOn = false; saveProgress()`);
  await ev(`state = defaultState(); state.screen = 'lobby'; render()`);
  await sleep(5000);
  await ev('BaccaratUI.open()'); await until(`!!document.querySelector('.bc-host')`, 15000); await sleep(900);
  if (await until(`${Q}.picking()`, 6000)) { await ev(`${Q}.pick('ocho')`); await sleep(700); }
  const read = async (tag) => { const r = JSON.parse(await val(`JSON.stringify({favor: ${Q}.S().A.favor, note: (document.querySelector('.bc-fnote:not([hidden])')||{}).textContent||'', hint: (document.querySelector('.bc-ask-hint')||{}).textContent||''})`)); r.tag = tag; R.push(r); return r; };
  // 外れ：前に上がった直後（確率 35%）で、くじを外れに固定
  await ev(`${Q}.S().A.talkAt = ${Q}.S().A.hands; ${Q}.talk(0)`); await sleep(300); await read('外れの回の問い'); await page.screenshot(`${O}/k_ask.png`);
  await ev(`window.__rnd = Math.random; Math.random = () => .99; ${Q}.answer(0); Math.random = window.__rnd`); await sleep(450); await page.screenshot(`${O}/k_wobble.png`);
  await sleep(700); await read('外れ'); await page.screenshot(`${O}/k_miss.png`);
  await sleep(3500);
  // 当たり：くじを当たりに固定
  await ev(`${Q}.talk(1)`); await sleep(300);
  await ev(`window.__rnd = Math.random; Math.random = () => 0; ${Q}.answer(0); Math.random = window.__rnd`); await sleep(1300); await read('当たり'); await page.screenshot(`${O}/k_win.png`);
} finally { await close(); }
fs.writeFileSync(`${O}/result.json`, JSON.stringify(R, null, 1));
for (const r of R) console.log(r.tag, '| ご機嫌', r.favor, '| 案内', r.hint, '| 知らせ', r.note);
