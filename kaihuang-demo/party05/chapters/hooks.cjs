'use strict';
// Keep the title screen, slot selection, cloud save, backup and account key of 05.
module.exports=({before,after,once})=>{
  after('function khWriteDisk(retry=false){','Journey.sync();');
  after('function toTitle() {','Journey.leave();');
  after('function enterCity(after) {','Journey.leave();');
  after('function qOnKill(ch, mob) {','if(ch===CH&&(G?.pine||G?.ql||G?.qlFerry))return [];');
  once("if (!addChar(ch)) return; sfx('quest'); SEL = SAVE.cur; enterCity()", "if (!addChar(ch)) return; sfx('quest'); SEL = SAVE.cur; Journey.south()");
  once("function leaveCity() { const open = zonesOpen(CH); if (open.length < 2) return enterField(null, open[0]); showZonePick() }","function leaveCity() { return showZonePick() }");
  after("function gateLabel(ch) {","if(ch.lv<10)return '南境 · '+Journey.southName(ch);if(ch.lv<20)return '南境 / 青岚泽';");
  once('先从这里出城<br>找头上有「！」的队长','出城前往南境<br>点任务文字寻路');
  // 城内事务完成后回到街上，关闭地图只恢复当前场景。
  after("function uiShow(id) {","if(id==='city'&&CH)return Journey.arrive();");
  after("SCREEN=id||'play'",";Capital.refresh();");
  after("function showZonePick() {","if(CH)return WorldAtlas.open();");
};
