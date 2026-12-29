/* 山海行 · 画稿及动作。坐标原点在足下，面向右方。各分组共享私有画稿表。 */
const khBeastArt = (() => {
'use strict';
const khRigBank = Object.create(null);
const sheets = Object.create(null);
khRigBank.images = khRigBank.legacyImages = sheets;

/* @include art/beasts/main/wolf.js */
/* @include art/beasts/main/bifang.js */
/* @include art/beasts/main/rig.js */
/* @include art/beasts/folk/rig.js */
/* @include art/beasts/land/rig.js */
/* @include art/beasts/tide/rig.js */
/* @include art/beasts/early/rig.js */
/* @include art/beasts/middle/rig.js */
/* @include art/beasts/night/rig.js */
/* @include art/beasts/sky.js */
/* @include art/beasts/wild/rig.js */
/* @include art/beasts/court/rig.js */
/* @include art/beasts/humans/rig.js */

// 图片只在模块初始化时解码一次。无 Image 的宿主仍可使用纯矢量画稿。
const sources = {
  "bifang": "data:image/webp;base64,@@base64(art/beasts/bifang.webp)@@",
  "boar": "data:image/webp;base64,@@base64(art/beasts/boar.webp)@@",
  "fuzhu": "data:image/webp;base64,@@base64(art/beasts/fuzhu.webp)@@",
  "greymane": "data:image/webp;base64,@@base64(art/beasts/greymane.webp)@@",
  "nt_dragon": "data:image/webp;base64,@@base64(art/beasts/nt_dragon.webp)@@",
  "tusk": "data:image/webp;base64,@@base64(art/beasts/tusk.webp)@@",
  "wolf": "data:image/webp;base64,@@base64(art/beasts/wolf.webp)@@",
  "xuangui": "data:image/webp;base64,@@base64(art/beasts/xuangui.webp)@@"
};
const has = (obj,key) => Object.prototype.hasOwnProperty.call(obj,key);
const loading = Object.keys(sources).map(id => new Promise(resolve => {
  if(typeof Image !== 'function') return resolve(false);
  const image = new Image();
  image.onload = () => { sheets[id] = image; resolve(true); };
  image.onerror = () => resolve(false);
  image.src = sources[id];
}));
const loaded = Promise.all(loading).then(status => status.every(Boolean));

function ready(v) {
  const group = v && khRigBank[v.team];
  return !!(group && group.meta && has(group.meta,v.id) &&
            (!has(sources,v.id) || sheets[v.id]));
}
function draw(c,v,a,p,gain=1,parts) {
  if(!ready(v)) return false;
  c.save();
  try {
    khRigBank[v.team].draw(c,v.id,a,Math.max(0,Math.min(1,p)),gain,parts);
  } finally {
    c.restore();
  }
  return true;
}
return {draw, ready, loaded};
})();
