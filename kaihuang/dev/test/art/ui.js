// 界面小图标样板：每个三种大小（16 / 22 / 40 像素）+ 灰着画的一个；最后一行是战斗界面的「菜单」「换目标」按钮
const ks = ICO.uiList().filter(k => k.slice(0, 2) !== 'h_'), W = 1180, H = 560, c = ART_CV(W, H, '#1e1b18');
c.font = '12px sans-serif'; c.textAlign = 'center';
ks.forEach((k, i) => { const x = 60 + (i % 10) * 110, y = 70 + Math.floor(i / 10) * 140;
  c.fillStyle = '#2a2622'; c.fillRect(x - 50, y - 52, 100, 128);
  drawUiIcon(c, k, x - 26, y - 20, 16 / 30); drawUiIcon(c, k, x + 4, y - 20, 22 / 30); drawUiIcon(c, k, x + 28, y - 20, 18 / 30, '#8a8272');
  drawUiIcon(c, k, x, y + 30, 40 / 30); c.fillStyle = '#d8cfbd'; c.fillText(k, x, y + 70) });
const y = 500; c.fillStyle = '#d8cfbd'; c.textAlign = 'left'; c.fillText('战斗界面：', 20, y + 4);
for (const [x, ic, r, s] of [[150, 'menu', 22, .62], [230, 'target', 19, .55]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = 'rgba(20,18,16,.84)'; c.fill(); c.strokeStyle = '#5a5246'; c.lineWidth = 1.4; c.stroke(); drawIcon(c, ic, x, ic === 'target' ? y - 2.5 : y, s, '#d0c6b0') }
c.fillText('（下面是药水：默认红、传资源颜色就是那种颜色）', 300, y + 4); drawUiIcon(c, 'pot', 640, y, 22 / 30, '#4a90e0'); drawUiIcon(c, 'pot', 680, y, 22 / 30, '#e0b040');
return ks.length;
