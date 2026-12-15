#!/usr/bin/env python3
"""拼成一个 index.html：python3 build.py → out/index.html（发布时把它放到 kaihuang/index.html）"""
import os
ROOT = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(ROOT, 'src'); OUT = os.path.join(ROOT, 'out')
order = ['00_util', '10_data', '11_items', '12_mobs', '13_talents', '14_dg2', '14_zone2', '14_dg3', '14_zone3', '15_raid', '16_anim', '14_dg4', '14_dg5', '14_zone4', '20_sim', '21_raidmap', '21_skill', '22_arena', '23_mech4', '23_mech5', '23_mech6', '23_raid2', '24_cost', '24_bottal', '23_bg', '25_char', '26_social', '28_dy', '29_fig', '29b_wear', '30_art', '31_scene', '32_city', '33_icon', '34_stage', '34c_liubo', '35_audio', '36_raidmap', '40_render', '41_anim', '45_mech4', '45_mech5', '45_mech6', '46_raid2', '50_hud', '60_ui', '65_arena', '66_bg', '66_social', '67_party', '70_main', '75_zone2', '75_zone3', '75_zone4']
order.insert(order.index('20_sim') + 1, '21_tal2')      # 天赋第二层以后的内核（庚）：要在 20_sim 后面、22_arena 前面
order.insert(order.index('50_hud'), '42_tal2fx')      # 天赋第二层以后的画面和天赋页（庚）：要在 40_render 后面
order.insert(order.index('41_anim') + 1, '41b_anim2')      # 首领精英的专属动作·续（甲）：要紧跟在 41_anim 后面（往它的动作表里加、包它的 anTick）
order.insert(order.index('20_sim'), '15_tianqing')      # 第二个团本「天倾墟」的数据和大地图（寅）：要在 15_raid（RAID_MAP、DROP3）和几个小副本后面
order.insert(order.index('25_char'), '23_mech7')      # 首领的机制（七）：天倾墟的内核（寅）
order.insert(order.index('45_mech6') + 1, '45_mech7')      # 首领的机制（七）的画面（寅）
order.insert(order.index('70_main'), '68_cloud')      # 云存档（寅）：要在 60_ui（buildMenu、popup）、25_char（saveGame）后面，70_main（boot 里调 csInit）前面
order.insert(order.index('60_ui') + 1, '61_skpage')      # 技能页：轮盘和会的技能、点选拖拽换格子（庚）：要在 60_ui（buildMenu、cvs、paintIcons）后面
order.insert(order.index('25_char'), '24_led')      # 伤害统计按来源记账（寅）：内核那一层，包 doSkill、ev 这些，要在 20_sim、21_tal2、23_* 后面，25_char 前面
order.insert(order.index('67_party') + 1, '52_meter')      # 伤害统计点名字看详细（寅）：包 drawMeter、missMeterTap、afterStage
order.insert(order.index('60_ui') + 1, '61_city')      # 主城排版（丁三）：buildCity 最后叫 cityLay，paintCity 叫 cityView / cityHero
order.insert(order.index('50_hud') + 1, '52_status')      # 状态栏（乙）：首领 / 目标血条下面、主角血条上面；要在 50_hud（HUD、txt、rr）、33_icon（drawSkillTile）后面
js = '\n'.join(open(os.path.join(SRC, f + '.js'), encoding='utf8').read() for f in order)
html = open(os.path.join(SRC, 'index.tpl.html'), encoding='utf8').read().replace('/*__SCRIPT__*/', js)
os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf8').write(html)
print('index.html', len(html.encode('utf8')) // 1024, 'KB')
