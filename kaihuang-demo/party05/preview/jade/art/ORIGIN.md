# 黑水玄宫 · 试玩美术来源

## 宫殿、断墙与青灯

[ruins.webp](./ruins.webp) 包含宫殿、横墙、纵墙、漆玉方柱和青灯五件独立素材。使用内置 ImageGen，双图参考生成，开启透明背景（`transparent_background=true`）。原图为 1536 × 1024 透明 PNG，用 Sharp 按原尺寸转成 WebP，`quality=96`、`alphaQuality=100`、`effort=6`。

参考图按输入顺序为黑水玄宫设计讨论稿中的「漆玉石庭 · 退回墙后」试拉示意图（视角与配色），以及 05 第二章青岚泽的[万蛇谷场景](../../../art/snake.webp)（线条、材质与细节尺度）。

### 原始提示词

```text
Create a large TRANSPARENT PNG GAME ASSET SPRITE SHEET for an original Chinese mythology water palace ruins, 黑水玄宫, set in classical Chinese fantasy. High-definition hand-painted detailed 2D game graphics. Each prop entirely isolated with generous clear transparent space all the way around it. WIDE 3:2 image. Reference image 1 shows gameplay projection and palette only. Reference 2 shows the polished fine outlined, detailed hand-painted Chinese RPG environmental art style we need to match, with sharply shaded bevels and crisp graphic definition. Do not draw the images themselves. No symbols, no text, no creatures, no players, no UI, no diagram, no ground, no floor tiles outside each object. All objects have ORTHOGRAPHIC fixed 45° downward tilted camera, directly aligned on X and Y axes with horizontal fronts and vertical sides, no diagonal or rotated isometric views. Beautiful refined blue-black glazed ceramic roof tiles, weathered pale grey-green jade stonework, deep lacquered teal pillars and delicate ornate antique gold bronze fittings, gold beast-head finials, small areas of moss and water stains, high contrast teal glow of lamp glass. Warm daylight lighting from upper left, tidy delineated edges for small gameplay scale, all props opaque with solid pixels, transparent gaps around props, no large shadow or glow outside silhouette. No background, not a whole scene.

Lay out exactly FIVE separate game objects in two rows with no panels, no borders or lettering. NO CROPPED OUTLINES, entire individual props visible. At least 5% blank space between objects, clear side and edge margins.
TOP ROW, in the top 46%: One large symmetrical front-facing broad temple hall facing downward. Compact royal water-palace gatehouse, ornamented ancient Chinese sweeping blue-black tiled roof with gold upward curving eaves, bronze ridge beasts, ornately carved dark teal columns, black and red carved wooden doors with warm light behind lattices underneath the large roof, hanging gold paper lanterns on either side and a low moss-edged stone foundation. The crown, roof tips, eaves, base and all details fully visible.
BOTTOM ROW, from 55% height to 95% height: FOUR distinctly separated modular props.
1. At bottom left a WIDE STRAIGHT HORIZONTAL low wall segment extending left to right, parallel to the image bottom edge, flat-ended rectangular mossy celadon stone wall capped by a neat short row of dark blue roof tiles, bronze trims, no corner, no attachment, no end posts. Width approximately 31% of image.
2. At bottom center-left, a strictly straight VERTICAL north-south wall segment of the same design running from bottom to top, thin and TALL like the wall in the middle of reference image 1. Camera sees the top of a long thin tiled wall as a straight vertical slim elongated blue-black strip with subtly gold edges, front end face of jade stone blocks. Its dimension is tall in the picture because it runs away from us directly north into the screen, NOT because it is a tall pillar. No L shape.
3. At bottom center-right, one freestanding short square dark teal jade stone gate pillar with gilded carved dragon faces and a square gold-edged stone cap, broad heavy base, tiny moss growths.
4. At bottom far right, a smaller freestanding antique bronze Chinese lantern beacon with a small curved dark teal roof and very luminous turquoise glowing glass, standing on its square stone pedestal with gold filigree.
Each distinct asset has ample transparent space around it. Only cutout objects. No shadows spread out on ground. Maximum resolution.
```

## 漆玉铺地

[floor.webp](./floor.webp) 用内置 ImageGen 生成，原尺寸 1536 × 1024。用 @napi-rs/canvas 转 WebP 质量 93。烘图在铺地之上添加分区石带、浅水边界、纹章、落叶和光影。

```text
Use case: stylized-concept. Asset type: tileable floor texture for a top-down Chinese fantasy ARPG. One beautiful horizontal 3:2 texture sheet, FULL BLEED all the way to all four edges, showing ONLY a continuous flat weathered palace courtyard floor in strict orthographic plan view straight down. 2D digitally handpainted highly detailed illustrated game background with crisp silhouettes, thin dark occlusion lines on joints, tiny chipping, subtle bevel highlights, hairline cracks and fine stone strata. Cool celadon-slate grey varied rectangular flagstones in a staggered bond. Long edges horizontal, no isometric diagonals. Around 14 paving stones ACROSS and 19 ROWS over image. A few worn engraved corners, broken bronze inlaid lines on a scattered few paving slabs. Small wisps of muted moss in some joints and isolated tiny burnt-orange maple leaves on 3% of surface, very understated. Dense micro material detail, restrained value range, medium luminosity, soft cool diffuse even lighting, even tiles all the way to edges. No directional light, no specular, no glare, no vignette, no walls, no characters, no writing, no water, no interface, no borders or frame, no focal point, no emblem, no giant designs, no perspective, no soft blur, no photograph.
```

## 枫松、残石、白芦、莲花与双龙纹

[garden.webp](./garden.webp) 用内置 ImageGen 开启透明背景生成，原尺寸 1536 × 1024。用 @napi-rs/canvas 转 WebP 质量 97。游戏中裁取各物件，按实际脚点放置。水纹与边缘植被另取自本项目已有的青岚泽素材。

```text
Use case: stylized-concept. One transparent PNG environmental game asset sheet, 3:2 landscape format. Original 2D classical Chinese fantasy action RPG, intricate high-definition hand-painted sprite art, precise fine dark contours, striking clean detailed shading, celadon blue-green jade, mossy stones, autumn vermilion accents. Same orthographic 50 degree downward looking camera in every sprite. Each object is isolated on real transparency, completely separate with generous transparent gaps and margins on all sides. No cut off parts, no background, no ground tiles, no labels or writing, no shadow outside. Exactly SIX distinct original elements laid out in a spacious THREE column by TWO row grid, one object centered within each cell. TOP LEFT one gorgeous old gnarled Chinese red maple tree with a graceful twisting dark trunk and an open spreading canopy of orange vermilion and red autumn leaves; TOP CENTER one similarly sized crooked dark jade pine tree with layered cloud-shaped boughs growing from two rocks; TOP RIGHT a low cluster of timeworn blue-grey ruined palace flagstone rubble: broken rectangular carved stone fragments of differing sizes with little moss and tiny fern sprouts. BOTTOM LEFT a detailed small clump of wild teal-green rushes, ornamental grass, feathery white flower tips between grey pebbles; BOTTOM CENTER one pond lily pad patch with a single pale peach water lotus blossom, rounded lily leaves, no pond or water, only the floating leaves; BOTTOM RIGHT a weathered antique circular bronze and jade floor inlay medallion, designed in the form of two interlocking curled mythical dragons in bas relief with archaic fine meander motifs in an aged bronze round border. Show the entire medallion from above, no floor around it, actual carved jade-and-bronze surface filling the circle, not a coin or a UI icon. Make the first row take 54 percent of the canvas height. Each cutout sprite needs a generous transparent margin. No people, no animals, no lettering, no grid lines.
```
