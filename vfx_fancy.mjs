// 00GameDevs 特效庫（https://00gamedevs.com/ ，網站標示可免費商用與修改）橋接：Three.js
// 以全解析度 960x540 繪製、開啟抗鋸齒，讓特效保有 3D 立體感（不再像素化），再疊到遊戲畫面上。
import * as THREE from 'three';
import plasmaBolt from './effect-plasma-bolt.js';
import smokePuff from './effect-smoke-puff.js';
import energyBurst from './effect-energy-burst.js';
import fireExplosion from './effect-fire-explosion.js';
import shockwave from './effect-shockwave.js';
import revivalBloom from './effect-revival-bloom.js';
import astralGate from './effect-astral-gate.js';
import arcaneMissile from './effect-arcane-missile.js';
import comicInk from './effect-comic-ink-arcs.js';
import thunderStrike from './effect-thunder-strike.js';
import dustDevil from './effect-dust-devil.js';
import goldenRain from './effect-golden-chain-rain.js';
import starbladeExp from './effect-starblade-explosion.js';
import healingField from './effect-healing-field.js';
import meteorStrike from './effect-meteor-strike.js';
import sacredRelic from './effect-sacred-relic-descent.js';

const W = 480, H = 270, U = 16; // 遊戲世界座標：1 單位 = 16 像素
// 名稱 -> [工廠, 預設參數, 觸發方式, 最長秒數, 傾斜角]
const LIB = {
  power:   [arcaneMissile, { size: 0.55, color: '#ffe36a' }, 'follow', 4, 0],
  bolt:    [plasmaBolt, { size: 0.45, color: '#7fe6ff' }, 'follow', 3, 0],
  hitStar: [starbladeExp, { size: 0.5 }, 'once', 2, 0],
  burst:   [energyBurst, { size: 0.4, color: '#ffe36a' }, 'stop', 0.18, 0],
  hitRed:  [energyBurst, { size: 0.35, color: '#ff4d7a', quantity: 8 }, 'stop', 0.15, 0],
  puff:    [smokePuff, { size: 0.5 }, 'stop', 0.25, 0],
  explode: [fireExplosion, { size: 0.7 }, 'stop', 0.3, 0],
  shock:   [shockwave, { size: 0.8 }, 'stop', 0.35, 1.1],
  heal:    [revivalBloom, { size: 0.5 }, 'stop', 0.6, 0.6],
  healfield:[healingField, { size: 0.7 }, 'stop', 1.2, 1.1],
  gate:    [astralGate, { size: 0.9 }, 'stop', 1.6, 0.9],
  ink:     [comicInk, { size: 0.7 }, 'once', 1.2, 0],
  thunder: [thunderStrike, { size: 0.6, color: '#c98aff' }, 'stop', 0.6, 0],
  dust:    [dustDevil, { size: 0.45 }, 'stop', 0.35, 0],
  gold:    [goldenRain, { size: 0.9 }, 'stop', 1.6, 0.5],
  meteor:  [meteorStrike, { size: 0.55 }, 'once', 3, 0.3],
  relic:   [sacredRelic, { size: 0.9 }, 'stop', 1.9, 0.3], // 小紅豆補血：聖光降臨
};
const SMALL = new Set(['burst', 'hitRed', 'puff', 'dust', 'hitStar', 'ink']);
const BACK = new Set(['healfield', 'venom', 'gate', 'hole', 'shock', 'gold']);

// 效能：特效畫布用一半解析度（480x270）畫、再放大顯示，關掉抗鋸齒。
// 特效大多是柔和的光，看不太出差別，但顯示卡要填的像素只剩 1/4（學校的內建顯示卡才跑得順）。
const RS = 1;
const canvas = document.createElement('canvas'); canvas.width = W * RS; canvas.height = H * RS;
canvas.id = 'vfxLayer'; canvas.style.cssText = 'position:absolute;left:0;top:0;width:960px;height:540px;pointer-events:none';
{ const cv = document.getElementById('cv'); if (cv) cv.insertAdjacentElement('afterend', canvas); }
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W * RS, H * RS, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(0x000000, 0);
  renderer.debug.checkShaderErrors = false; // 正式版不用檢查著色器寫錯沒，這個檢查會讓每個特效停下來等（暖機 19 秒裡佔 13 秒）
} catch (e) { console.warn('WebGL 無法使用，改用內建特效', e); }
const scene = new THREE.Scene();
const cam = new THREE.OrthographicCamera(-W / U / 2, W / U / 2, H / U / 2, -H / U / 2, 0.1, 200);
cam.position.set(W / U / 2, -H / U / 2, 60); cam.lookAt(W / U / 2, -H / U / 2, 0);
const live = [];
// 常用特效做完不丟掉，重設後再用：每次重建一個爆炸要算上萬個頂點，慢的平板會頓一下
const POOLED = { explode: 1, ink: 1, shock: 1, puff: 1, burst: 1, hitRed: 1, hitStar: 1, thunder: 3, heal: 3, healfield: 3, gold: 3, power: 3, bolt: 3 }; // 數字＝載入時先多備幾份（閃電、補血一次要用三個）
const POOL = {}, DEF = {}; // DEF：每種特效原本的設定（顏色等），再用之前先還原，不會殘留上一次的顏色
function take(name, e, opts) {
  const fx = POOL[name] && POOL[name].pop();
  if (fx) { try { fx.setOptions({ ...DEF[name], ...e[1], ...(opts || {}) }); fx.reset(); fx.group.scale.setScalar(1); fx.group.rotation.set(0, 0, 0); fx.group.visible = true; return fx; } catch (er) { try { fx.dispose(); } catch (e2) {} } }
  return e[0]({ ...e[1], ...(opts || {}) });
}
function give(name, fx) {
  scene.remove(fx.group);
  const p = POOL[name] || (POOL[name] = []);
  if (POOLED[name] && DEF[name] && fx.setOptions && fx.reset && p.length < 4) { p.push(fx); return; }
  try { fx.dispose(); } catch (e) {}
}
const KEEP = []; // 預熱用的特效副本（保留著色器快取，不 dispose）
function place(it) {
  let x, y;
  if (it.follow) { x = it.follow.x; y = it.follow.y - (it.follow.z || 0) - (it.followLift || 0); } // 跟隨的物件在繪製時已經換成畫面座標
  else if (window.PROJ && window.MODE_BATTLE) { const p = window.PROJ(it.wx, it.wy); x = p.x; y = p.y; } // 3D 攝影機旋轉
  else { x = it.wx; y = it.wy; }
  it.fx.group.position.set(x / U, -y / U, 0);
}
if (renderer) window.VFX = {
  ready: true,
  spawn(name, x, y, o = {}) {
    const e = LIB[name]; if (!e) return null;
    // 同時太多特效就略過，避免卡頓：小的打擊火花畫面忙的時候先省掉，同一種特效也有上限
    if (!o.force) {
      if (live.length >= 16) return null;
      if (SMALL.has(name) && live.length >= 9) return null;
      let same = 0; for (const it of live) if (it.name === name) same++;
      if (same >= (SMALL.has(name) ? 3 : 4)) return null;
    }
    let fx; try { fx = take(name, e, o.opts); } catch (err) { console.warn(name, err); return null; }
    fx.group.rotation.x = o.tilt != null ? o.tilt : e[4];
    if (o.flip) fx.group.rotation.y = Math.PI;
    if (o.scale) fx.group.scale.setScalar(o.scale);
    scene.add(fx.group);
    const it = { name, fx, wx: x, wy: y, mode: e[2], life: o.life != null ? o.life : e[3], age: 0, follow: o.follow || null, followLift: o.lift || 0, stopped: false, back: o.back };
    if (fx.setDirection) fx.setDirection(new THREE.Vector3(o.dir || 1, 0, 0), 0);
    if (o.to && fx.setEndpoints) fx.setEndpoints(new THREE.Vector3(0, 0, 0), new THREE.Vector3((o.to.x - x) / U, -(o.to.y - y) / U, 0));
    if (e[2] === 'hit') { try { fx.hit ? fx.hit() : fx.stop(); } catch (er) {} it.stopped = true; }
    live.push(it); return it;
  },
  hit(it) { if (it && !it.stopped) { it.stopped = true; it.follow = null; try { it.fx.hit ? it.fx.hit() : it.fx.stop(); } catch (e) {} } },
  stop(it) { if (it && !it.stopped) { it.stopped = true; it.follow = null; try { it.fx.stop && it.fx.stop(); } catch (e) {} } },
  update(dt) {
    for (let i = live.length - 1; i >= 0; i--) {
      const it = live[i]; it.age += dt;
      if (it.follow && it.follow.dead) this.stop(it);
      if (!it.stopped && it.mode !== 'once' && it.mode !== 'follow' && it.age >= it.life) this.stop(it);
      if (it.mode === 'follow' && !it.stopped && it.age >= it.life) this.stop(it);
      try { it.fx.update(dt); } catch (e) { it.fx.finished = true; }
      if (it.fx.finished || it.age > it.life + 5) { give(it.name, it.fx); live.splice(i, 1); }
    }
  },
  // 特效畫布直接疊在遊戲畫面上（不再每一幀複製到遊戲畫布，避免顯示卡等待造成卡頓）
  draw(ctx, layer = 'front') {
    if (layer === 'back') return;
    for (const it of live) { it.fx.group.visible = true; place(it); }
    if (!live.length) { if (!this._blank) { renderer.clear(); this._blank = true; } return; }
    this._blank = false; renderer.render(scene, cam);
  },
  blank() { if (!this._blank) { try { renderer.clear(); } catch (e) {} this._blank = true; } },
  // 預熱：遊戲載入時先把每種特效建立、畫一次，讓顯示卡先編譯好，第一次出招就不會卡一下
  // 每種特效在看不見的特效畫布上實際播放一小段（含爆開），讓顯示卡把所有著色器都編譯好
  prewarm(done) {
    const kinds = Object.keys(LIB).length, names = [...Object.keys(LIB), ...Object.entries(POOLED).flatMap(([k, n]) => Array(n).fill(k))]; const first = {}; let i = 0; // 常用的多準備幾份，可直接拿來用
    const one = () => {
      if (i >= names.length) { this.warm = true; done && done(); return; }
      const name = names[i++];
      try {
        const fx = first[name] || LIB[name][0]({ ...LIB[name][1] }); delete first[name]; if (!DEF[name] && fx.settings) DEF[name] = { ...fx.settings }; fx.group.position.set(W / U / 2, -H / U / 2, 0); scene.add(fx.group);
        if (fx.setDirection) fx.setDirection(new THREE.Vector3(1, 0, 0), 0);
        for (let k = 0; k < (i > kinds ? 5 : 14); k++) { try { fx.update(0.05); } catch (e) {} if (k === 6) { try { fx.hit ? fx.hit() : fx.stop && fx.stop(); } catch (e) {} } if (k % 3 === 0) renderer.render(scene, cam); }
        // 重要：不要 dispose！Three.js 會在最後一個材質釋放時把編譯好的著色器丟掉，
        // 下次出招就要重新編譯（每次 20~50ms，偶爾半秒）→ 這就是戰鬥卡頓的主因。
        // 留一份看不見的副本在記憶體，著色器就會一直留在快取裡。
        if (i > kinds) give(name, fx); else { scene.remove(fx.group); KEEP.push(fx); }
      } catch (e) {}
      setTimeout(one, 8);
    };
    // 先把每種特效各做一個，請顯示卡同時編譯全部著色器（一個一個編要好幾倍時間）
    const all = new THREE.Group(), kindsLeft = Object.keys(LIB); let went = false;
    const go = () => { if (went) return; went = true; for (const n in first) first[n].group.removeFromParent(); one(); };
    const make = () => {
      const n = kindsLeft.shift();
      if (n) { try { first[n] = LIB[n][0]({ ...LIB[n][1] }); all.add(first[n].group); } catch (e) {} setTimeout(make, 4); return; }
      try { renderer.compileAsync(all, cam, scene).then(go, go); setTimeout(go, 6000); } catch (e) { go(); }
    };
    make();
  },
  clear() { for (const it of live) give(it.name, it.fx); live.length = 0; },
  get pool() { return Object.fromEntries(Object.entries(POOL).map(([k, v]) => [k, v.length])); },
  get count() { return live.length; },
};
if (window.VFX) setTimeout(() => { try { window.VFX.prewarm(); } catch (e) {} }, 300);
