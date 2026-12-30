# eco31-artlite · 拍卖行装备图标

基于 224fb524，仅新增 market-art.js。总控在 gear-market.js 引入，注入一次纯 CSS 字符串 khMarketArtCSS，插入 khMarketPieceArt(id,size) 后调用 paintIcons(root)。沿用物品画布、品质色与双倍分辨率，框纹不占内边距，不接管触控。

语法、原 cvs 与 QCOL 的 36、52、64 像素各六档输出通过，另验无效编号与无附加文字。独立树未接线，构建、回归和实景截图由总控整合后验证。仅本地。
