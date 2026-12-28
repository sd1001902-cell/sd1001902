/* 开荒 05 · 离线缓存。build.cjs 从 src/sw.js.in 生成 sw.js，版本号和音乐清单按这次构建填进去，别直接改 sw.js。
   网页：先问 ver.txt（12 个字的版本号，最多等 1.5 秒）。没变就直接用本机那份，不花流量；变了才下整页，下完整、核对过才用，8 秒下不完先用旧的、后台接着下。
   音乐：按文件内容的指纹存，缓存里有就直接用；换了音乐（指纹变了）才重新下载。页面打开一会儿后，后台把还没存的音乐一首一首存下来。
   新版：网页开头 <meta name="kh-ver"> 写着版本，和这里的 V 是同一个。装新的 sw.js 时先取网页核对版本，对不上（服务器还没全换完）就这次不装，下次再来。
   缓存里那份网页的版本记在 pageVer，页面看到「缓存里已是新版、自己还是旧的」，就在首页亮「换上新版」（手机加到主屏幕后一直不关，也能换）。
   别的页面（atlas.html）、云存档和换机这些跨站请求一概不经手。 */
const V = '17f59acb6627', AUDIO = {"arena.mp3":"a0fd885ea5a9","badger.mp3":"4bcb8094bbc0","bg.mp3":"ac009f47ba21","bifang.mp3":"bcdb55567d13","daxie.mp3":"53a8fc250574","foley.mp3":"8dfc29abfb9c","golem.mp3":"67882ddab48a","gudiao.mp3":"02c379a3058f","jiuweihu.mp3":"a5ea19e3519f","jiuying.mp3":"99c61fe7c7b0","kui.mp3":"123ccd8f63e8","kun.mp3":"66e271cf5db4","liubo.mp3":"3e544008b00b","marsh.mp3":"8366ce282c24","qinpi.mp3":"fbc370015f96","ruins.mp3":"ad6b2818e9b3","seal.mp3":"c3b707f793b4","star.mp3":"6b33cac7cc9a","t_fei.mp3":"43f449e13267","t_hundun.mp3":"580b816d1474","t_lei.mp3":"f43cb09c6d6a","t_qiongqi.mp3":"609335e6daa2","t_taotie.mp3":"86e400ef7e56","t_taotie_chant.mp3":"5c531496fe85","t_taotie_surge.mp3":"06a0e1bfc17f","t_taowu.mp3":"acfacd8169d9","t_tuo.mp3":"cd3057691ec8","t_yong.mp3":"f7529e866f0a","tg_dashe.mp3":"c2438b1239a0","tg_jiufeng.mp3":"1d921fbbb6ee","tg_longchi.mp3":"61d1d1806cd8","tiangui.mp3":"bc7824aa1dbf","tianqing.mp3":"b92c1c0f90fc","title.mp3":"235e12c70100","tq_chen.mp3":"d5821ff29ef6","tq_chiyou.mp3":"e34ca09a2b6a","tq_ge.mp3":"7dbd82016113","tq_gonggong.mp3":"d46766ee4efc","tq_gonggong_chant.mp3":"5c9b6f0f408d","tq_gonggong_surge.mp3":"a31916471d04","tq_kunpeng.mp3":"f4507905293d","tq_xiangliu.mp3":"ff46dcadeec1","tq_xiqu.mp3":"701ea01e3a2f","tq_zhurong.mp3":"48240a1c5471","tusk.mp3":"88a1e291b7b8","wastes.mp3":"9bf7020a10c2","xiong.mp3":"450a4f5bf413","xuangong.mp3":"3ff6e8b50d4c","yayu.mp3":"25b333576072","youdu.mp3":"d84bf84c224a","youshan.mp3":"15b4758f872c","zhuolu.mp3":"0dc71cfac2cb"};
const PAGE = 'kh05-page', MUSIC = 'kh05-audio';
const BASE = new URL('./', self.location).href, INDEX = BASE + 'index.html';
const MAPS='kh05-maps', PLATES = new Set(["maps/d11a78aed14966fbcad3.webp","maps/e70a335692b5fb532f3e.webp","maps/dafca62484ee5942744f.webp","maps/98300869213fd14dfa8d.webp","maps/251041b9b2ed70727d8a.webp","maps/f6f6da99981c5252f385.webp","maps/aa50fd1c2682ddf24d6b.webp","maps/adc7586572244a290e7f.webp","maps/5735171a476ce5dab399.webp","maps/9544e8eaf0cdc3184553.webp","maps/7cace8ce6a0e06bdbdce.webp","maps/cf0ae05af62e8b9077dc.webp","maps/11aa6a486fb626336955.webp","maps/a2831c1345b818e988d1.webp","maps/c7066c46af4a3302c7ac.webp","maps/9ea20900c397e1496fb4.webp","maps/715f25350289f9941033.webp","maps/c0cc513b1e90fdb2379a.webp","maps/b2a13cd8b3a1c26102b6.webp","maps/de497abc63f00c632f19.webp","maps/ab718b0382f6f2921f6a.webp","maps/65140718d13db4788e3c.webp","maps/027aba4fb467780c04e9.webp","maps/5fbe9cb958ef241350e2.webp","maps/11207815290958fb4d7e.webp","maps/112e3c31064a6aee1391.webp","maps/897f8115e40cd5197aa1.webp","maps/c17caf823438d920dbd9.webp","maps/fd85b1d40fa4c762d500.webp","maps/a790ea8828548333dce0.webp","maps/893dee695ef5ce1807ff.webp","maps/a099494ccc2468d4a9d7.webp","maps/0d5e9d767db0a4edfc2e.webp","maps/a693d82cd4b6393e498d.webp","maps/4ab6bbfe65640a7ac7ce.webp","maps/6688903476e93750e4ff.webp","maps/0500764feb3114fdfc3d.webp","maps/08ab45b3acbdfcb592a6.webp","maps/f9e200c4cc24b591546c.webp","maps/6bf801ce83944884412b.webp","maps/0db6aff11e5e357813bb.webp","maps/f9557ff5a76cc454d156.webp","maps/230d1c84a570e61b4165.webp","maps/9cbf1149a3a6f53028d1.webp","maps/fc69d2e9a58fff1ace29.webp","maps/358e618f927066f27d33.webp","maps/db37d080b841fe57b588.webp","maps/7b7e6287b26095b8ea74.webp","maps/cc343e5d002bb40920b5.webp","maps/aa5dd8e084abf759e47a.webp","maps/c415dbce72aeb83f91fd.webp","maps/4c2324f0a45d21ec1302.webp","maps/b8ace3153c8742f870e3.webp","maps/ef6c4175a91bedb091fa.webp","maps/14bd41cd64fd7da5d663.webp","maps/2b6660ce676f369fd0a6.webp","maps/be131871327ee5fa537a.webp","maps/3b55466083ea94f6933a.webp","maps/9caf6c89e289e0ab127c.webp","maps/29d98633a333cea915e0.webp","maps/a7b9f52ec8aace99a01f.webp","maps/ef308528d8ba6c3f41d8.webp","maps/547c5998c1d1475f9c65.webp","maps/94611c4fdd8051905bef.webp","maps/0cd2ff8e209c99150886.webp","maps/275718244a1661d82d2e.webp","maps/f56bb96d1d2102cb00a7.webp","maps/1207b3bffade36ebba26.webp","maps/5b50550221d53cdddaea.webp","maps/8603562c6db6e1fdcbaa.webp","maps/f85696ae84f5733bc72b.webp","maps/5a313be3e920bd040a65.webp","maps/d4912da4a2b645cb1c3d.webp","maps/2a0f52ad75255b3e8af2.webp","maps/50da9adfda2248d73fc4.webp","maps/bca5a8a03e938a631c06.webp","maps/9c4111cbea490b0194f9.webp","maps/096991de68cf7164e0f5.webp","maps/8a88da7ebdad620c4f61.webp","maps/dcec162ab5b83a32ce6c.webp","maps/c27fb804e05c3a6efa14.webp","maps/31c9ecd491f1a098b8b5.webp","maps/a9cb1e9c04c4e875c551.webp","maps/e61b44748d51c5b3eb0c.webp","maps/d7a8a6d29d1f3c312453.webp","maps/5fe73be93a398c44c23c.webp","maps/06f1ffc5b73495019611.webp","maps/1827a2c2a4f00e30f5fa.webp","maps/62726cebcddbce0a7f51.webp","maps/94daa2f85729f5553552.webp","maps/bea08f43b1fe69a5d078.webp","maps/464ecb1ad61a103938a4.webp","maps/4bb43d8b1579aa60295c.webp","maps/3838282610319bb3a8d8.webp","maps/99cfb67ee1cfcb35fe6a.webp","maps/dd0e815e16ad914c231b.webp","maps/ac7b1a25b0c9e1a9958e.webp","maps/0167a5c0ef8d29db38f9.webp","maps/b266f5183ecfaaf334d8.webp","maps/7c7ab4c0b37f5d94d32f.webp","maps/338f42c26da2ee4ea264.webp","maps/e106831a002b70d38a46.webp","maps/4e7cfdad91bf7d8cc53b.webp","maps/436ac21c193a9ddc4117.webp","maps/918ca4c9589480f405f8.webp","maps/f1ae26c68c80255d7d9a.webp","maps/d9ef1e0eca16c15bc9aa.webp","maps/3747d4a5370cc6c065ca.webp","maps/373895e15d6ca32e1b6c.webp","maps/9bcd2fd3c5fb40e2f532.webp","maps/6294a03a0b113b21a7f8.webp","maps/028fb4b3cf1a2d94d475.webp","maps/9f62b4e5574af430c2d0.webp","maps/b17bd932ce19e9addcee.webp","maps/eda31883e620020e0447.webp","maps/c62d7ef468f54295716f.webp","maps/9e90dec69ef49567af88.webp","maps/426917c8dcbf1809d5b2.webp","maps/bfcf31122ac365cf937b.webp","maps/1e905abcc18f12ea3b31.webp","maps/19fa15465fce72cc3a99.webp","maps/1931dd1d23b8b166c4d5.webp","maps/c6b9a57fe2c66ce901a6.webp","maps/1ebf3776eba292ba5f46.webp","maps/fc98ba96a9aa02312f3c.webp","maps/ab9581dc1c6374d33459.webp","maps/a7af78a06cca7a81f578.webp","maps/e92237ea9af432ec851e.webp","maps/555f4e0b558ac10c7653.webp","maps/470e116760efb76b2782.webp","maps/86120be086e2c5b4bfbb.webp","maps/cb8d8a929745165117f2.webp","maps/ef0a434c48c01c980a4c.webp","maps/e38269a6fb8af9949e4a.webp","maps/70a82e0b9fbcda7c038b.webp","maps/8c757c2ce11e971c5a9a.webp","maps/0db98529d00ab54cfda6.webp","maps/d41e6803931ec99eb57f.webp","maps/5fbe074283484c0b3a1c.webp","maps/ed21148ca5bfa9ab8c3b.webp","maps/4782e463ce17e8d4eeb3.webp","maps/c8af16e06967afe7a7da.webp","maps/4657404f16e5d4c98794.webp","maps/b345a2c0966b54c47d1b.webp","maps/021e7028253f59f3794a.webp","maps/2e76f3cc34cf351278ce.webp","maps/2f12203719d1bde4d530.webp","maps/54abdd3186d0c5383310.webp","maps/b198d1e9f2abc4aa7dd2.webp","maps/020602d784f5ed59a0e6.webp","maps/93d28ffd670504efb544.webp","maps/1a6113567157ad49fb4a.webp","maps/b4bea9bace8ea60ef225.webp","maps/588766f665fa38119f6c.webp","maps/7e120c493c60b5e722d3.webp","maps/fd3be4625bb487b92ebc.webp","maps/f6bd59fbdf0537b2d45d.webp","maps/11db104db16f76fe931e.webp","maps/54cd7a964e1510386372.webp","maps/6c044798391939d53d30.webp","maps/481350e1df235116ccf8.webp","maps/3b86baf5b9a04fbec970.webp","maps/56914ce8d6bb5d05f5b0.webp","maps/3688c43f6bc63141e5ae.webp","maps/5466fab756905120563a.webp","maps/787bbb82fe24eedfaa62.webp","maps/e0837b6499a72c565d7a.webp","maps/e9b01d04442fb4f1b28f.webp","maps/9b5fa864e4faa15088c5.webp","maps/5319f28e56cfc4d03569.webp","maps/c06af19d628ee75f775c.webp","maps/8c58736efbca251ad11c.webp","maps/dc8bdea8af99cf6c4598.webp","maps/f1cd1d0b4d3feab9801f.webp","maps/7ca0ceb3c864ea3824ce.webp","maps/11b47601f3cfd57e014e.webp","maps/74733c6046506531d65f.webp","maps/9d74c60c1641ae764d5a.webp","maps/7ba762153750187d51ed.webp","maps/c6d87dadf3f28552ebc0.webp","maps/d27ef41a90ba99c68226.webp","maps/ffed99dcd11df48b3880.webp","maps/1b7c8c17f049b83eb86d.webp","maps/3c2ca0afae85ac1efec1.webp","maps/1c0b87cda6da2e8ad6aa.webp","maps/ce788809e736dc1a9ef1.webp","maps/c361858ff6ee8dba9848.webp","maps/6afc241e83df589a74c8.webp","maps/8d1e9550b4b4f11360af.webp","maps/1e511eed2710436cfefe.webp","maps/4722baeaabb7a98d7026.webp","maps/813d3cbaebe85e5c0f46.webp","maps/6846b327209501c9d1c7.webp","maps/a2bcc9f4bdf211fae5dd.webp","maps/d94af4c4301e1af831e2.webp","maps/c3ca48d0d5161b7f16f5.webp","maps/bf5a4bcc7747eb934401.webp","maps/d809a19a403f57698392.webp","maps/761b503ae8e94c6574c8.webp","maps/95ace785b003359745e7.webp","maps/08a5e0d5a00d42efdd1c.webp","maps/91ae55b2686e1f6227ee.webp","maps/c1ed74e8c68db9f7edef.webp","maps/5c2cd5a073cd285242c8.webp","maps/e27fb6ced61654368899.webp","maps/768d8510c4feaf2774c2.webp","maps/fd9f474f3f4fdd313c89.webp","maps/5197dc02a99868c13bb4.webp","maps/ea50fa7b5851ced284f7.webp","maps/7f97976f6a7b49e6ad17.webp","maps/ee347d772dfa2a677832.webp","maps/a00042d068859bb9b926.webp","maps/4de5404b5384a7f3a80f.webp","maps/4e3c3df31cbdea52faca.webp","maps/876e3972014c7a4d40a5.webp","maps/ef0efc79174a71d2ecb6.webp","maps/30518c7d014b37393c5f.webp","art/altar.webp","art/bamboo.webp","art/bay.webp","art/bell.webp","art/bell/flat.webp","art/bell/p0-0.webp","art/bell/p0-1.webp","art/bell/p0-2.webp","art/bell/p0-3.webp","art/bell/p1-0.webp","art/bell/p1-1.webp","art/bell/p1-2.webp","art/bell/p1-3.webp","art/bell/p2-0.webp","art/bell/p2-1.webp","art/bell/p2-2.webp","art/bell/p2-3.webp","art/bell/p3-0.webp","art/bell/p3-1.webp","art/bell/p3-2.webp","art/bell/p3-3.webp","art/bell/p4-0.webp","art/bell/p4-1.webp","art/bell/p4-2.webp","art/bell/p4-3.webp","art/bell/p5-0.webp","art/bell/p5-1.webp","art/bell/p5-2.webp","art/bell/p5-3.webp","art/bridge.webp","art/deep/0.webp","art/deep/1.webp","art/deep/3.webp","art/deep/4.webp","art/deep/5.webp","art/deer.webp","art/east.webp","art/fog.webp","art/gate.webp","art/land/0-0.webp","art/land/0-1.webp","art/land/0-2.webp","art/land/0-3.webp","art/land/0-4.webp","art/land/0-5.webp","art/land/0-6.webp","art/land/0-7.webp","art/land/0-8.webp","art/land/0-9.webp","art/land/1-0.webp","art/land/1-1.webp","art/land/1-2.webp","art/land/1-3.webp","art/land/1-4.webp","art/land/1-5.webp","art/land/1-6.webp","art/land/1-7.webp","art/land/1-8.webp","art/land/1-9.webp","art/land/10-0.webp","art/land/10-1.webp","art/land/10-2.webp","art/land/10-3.webp","art/land/10-4.webp","art/land/10-5.webp","art/land/10-6.webp","art/land/10-7.webp","art/land/10-8.webp","art/land/10-9.webp","art/land/11-0.webp","art/land/11-1.webp","art/land/11-2.webp","art/land/11-3.webp","art/land/11-4.webp","art/land/11-5.webp","art/land/11-6.webp","art/land/11-7.webp","art/land/11-8.webp","art/land/11-9.webp","art/land/2-0.webp","art/land/2-1.webp","art/land/2-2.webp","art/land/2-3.webp","art/land/2-4.webp","art/land/2-5.webp","art/land/2-6.webp","art/land/2-7.webp","art/land/2-8.webp","art/land/2-9.webp","art/land/3-0.webp","art/land/3-1.webp","art/land/3-2.webp","art/land/3-3.webp","art/land/3-4.webp","art/land/3-5.webp","art/land/3-6.webp","art/land/3-7.webp","art/land/3-8.webp","art/land/3-9.webp","art/land/4-0.webp","art/land/4-1.webp","art/land/4-2.webp","art/land/4-3.webp","art/land/4-4.webp","art/land/4-5.webp","art/land/4-6.webp","art/land/4-7.webp","art/land/4-8.webp","art/land/4-9.webp","art/land/5-0.webp","art/land/5-1.webp","art/land/5-2.webp","art/land/5-3.webp","art/land/5-4.webp","art/land/5-5.webp","art/land/5-6.webp","art/land/5-7.webp","art/land/5-8.webp","art/land/5-9.webp","art/land/6-0.webp","art/land/6-1.webp","art/land/6-2.webp","art/land/6-3.webp","art/land/6-4.webp","art/land/6-5.webp","art/land/6-6.webp","art/land/6-7.webp","art/land/6-8.webp","art/land/6-9.webp","art/land/7-0.webp","art/land/7-1.webp","art/land/7-2.webp","art/land/7-3.webp","art/land/7-4.webp","art/land/7-5.webp","art/land/7-6.webp","art/land/7-7.webp","art/land/7-8.webp","art/land/7-9.webp","art/land/8-0.webp","art/land/8-1.webp","art/land/8-2.webp","art/land/8-3.webp","art/land/8-4.webp","art/land/8-5.webp","art/land/8-6.webp","art/land/8-7.webp","art/land/8-8.webp","art/land/8-9.webp","art/land/9-0.webp","art/land/9-1.webp","art/land/9-2.webp","art/land/9-3.webp","art/land/9-4.webp","art/land/9-5.webp","art/land/9-6.webp","art/land/9-7.webp","art/land/9-8.webp","art/land/9-9.webp","art/land/flat.webp","art/land/grove.webp","art/land/sub.webp","art/map.webp","art/pass.webp","art/peach.webp","art/peach/flat.webp","art/peach/p0-0.webp","art/peach/p0-1.webp","art/peach/p0-2.webp","art/peach/p0-3.webp","art/peach/p1-0.webp","art/peach/p1-1.webp","art/peach/p1-2.webp","art/peach/p1-3.webp","art/peach/p2-0.webp","art/peach/p2-1.webp","art/peach/p2-2.webp","art/peach/p2-3.webp","art/peach/p3-0.webp","art/peach/p3-1.webp","art/peach/p3-2.webp","art/peach/p3-3.webp","art/peach/p4-0.webp","art/peach/p4-1.webp","art/peach/p4-2.webp","art/peach/p4-3.webp","art/peach/p5-0.webp","art/peach/p5-1.webp","art/peach/p5-2.webp","art/peach/p5-3.webp","art/pine.webp","art/pine/ashen.webp","art/pine/bell-bell.webp","art/pine/bell-house.webp","art/pine/bell-prop.webp","art/pine/bell-tree.webp","art/pine/bell.webp","art/pine/eastern.webp","art/pine/flat.webp","art/pine/house.webp","art/pine/p0-0.webp","art/pine/p0-1.webp","art/pine/p0-2.webp","art/pine/p0-3.webp","art/pine/p1-0.webp","art/pine/p1-1.webp","art/pine/p1-2.webp","art/pine/p1-3.webp","art/pine/p2-0.webp","art/pine/p2-1.webp","art/pine/p2-2.webp","art/pine/p2-3.webp","art/pine/p3-0.webp","art/pine/p3-1.webp","art/pine/p3-2.webp","art/pine/p3-3.webp","art/pine/p4-0.webp","art/pine/p4-1.webp","art/pine/p4-2.webp","art/pine/p4-3.webp","art/pine/p5-0.webp","art/pine/p5-1.webp","art/pine/p5-2.webp","art/pine/p5-3.webp","art/pine/peach.webp","art/pine/prop.webp","art/pine/sun-peach.webp","art/pine/sun-prop.webp","art/pine/sun-sun.webp","art/pine/sun-tree.webp","art/pine/sun.webp","art/pine/tree.webp","art/pine/waste-prop.webp","art/pine/waste-tree.webp","art/pine/waste-waste.webp","art/pine/waste.webp","art/pine/western.webp","art/pool.webp","art/reed.webp","art/ridge/g01-189b06a1626b.webp","art/ridge/g02-32644827a63f.webp","art/ridge/g03-6e5dfe0ae00e.webp","art/ridge/g04-0957af9d50d2.webp","art/ridge/g05-03156929bbbd.webp","art/ridge/g06-760d52905b93.webp","art/ridge/g07-fcb89a8f1bb8.webp","art/ridge/g08-2850806cf6d5.webp","art/ridge/g09-64d768a581c3.webp","art/ridge/g10-f7e6a1242908.webp","art/ridge/g11-54871996129e.webp","art/ridge/g12-ec6ccea0f86a.webp","art/ridge/g13-44d63be089a9.webp","art/ridge/g14-3f0602acbc3a.webp","art/ridge/g15-ab47faba4e0e.webp","art/ridge/g16-6639edc8f476.webp","art/ridge/g17-34bfc2d6d822.webp","art/ridge/g18-6ba84f0be4cc.webp","art/ridge/glider-f9050f3c96f2.webp","art/ridge/grove-c441b69d4d13.webp","art/ridge/herotiger-c970eb58af8b.webp","art/ridge/heroxiqu-db814b3453ad.webp","art/ridge/herozhuyan-86b930e08065.webp","art/ridge/s01-972bac462dd3.webp","art/ridge/s02-4e6367680ae4.webp","art/ridge/s03-8a7e5b408961.webp","art/ridge/s04-60878d199666.webp","art/ridge/s05-4eedcfe7f2e2.webp","art/ridge/s06-4cdf242a0a02.webp","art/ridge/s07-73af1fc855e3.webp","art/ridge/s08-4343003a9f66.webp","art/ridge/s09-37944fd27db6.webp","art/ridge/s10-abd5bd4b2926.webp","art/ridge/s11-c3818d9b07ec.webp","art/ridge/s12-742c65ac10bd.webp","art/ridge/s13-b3aa58ff094b.webp","art/ridge/s14-aaf6ec35ed45.webp","art/ridge/s15-f4a9e6d1c950.webp","art/ridge/s16-085503cb2cfa.webp","art/ridge/s17-6f430e299d30.webp","art/ridge/s18-853164c96e3c.webp","art/ridge/surveyg-fc41a157ed2a.webp","art/ridge/surveys-c243e001f6f6.webp","art/seal.webp","art/shoal.webp","art/snake.webp","art/star.webp","art/sub.webp","art/sun.webp","art/sun/flat.webp","art/sun/p0-0.webp","art/sun/p0-1.webp","art/sun/p0-2.webp","art/sun/p0-3.webp","art/sun/p1-0.webp","art/sun/p1-1.webp","art/sun/p1-2.webp","art/sun/p1-3.webp","art/sun/p2-0.webp","art/sun/p2-1.webp","art/sun/p2-2.webp","art/sun/p2-3.webp","art/sun/p3-0.webp","art/sun/p3-1.webp","art/sun/p3-2.webp","art/sun/p3-3.webp","art/sun/p4-0.webp","art/sun/p4-1.webp","art/sun/p4-2.webp","art/sun/p4-3.webp","art/sun/p5-0.webp","art/sun/p5-1.webp","art/sun/p5-2.webp","art/sun/p5-3.webp","art/village.webp","art/waste.webp","art/waste/flat.webp","art/waste/p0-0.webp","art/waste/p0-1.webp","art/waste/p0-2.webp","art/waste/p0-3.webp","art/waste/p0-4.webp","art/waste/p0-5.webp","art/waste/p1-0.webp","art/waste/p1-1.webp","art/waste/p1-2.webp","art/waste/p1-3.webp","art/waste/p1-4.webp","art/waste/p1-5.webp","art/waste/p2-0.webp","art/waste/p2-1.webp","art/waste/p2-2.webp","art/waste/p2-3.webp","art/waste/p2-4.webp","art/waste/p2-5.webp","art/waste/p3-0.webp","art/waste/p3-1.webp","art/waste/p3-2.webp","art/waste/p3-3.webp","art/waste/p3-4.webp","art/waste/p3-5.webp","art/waste/p4-0.webp","art/waste/p4-1.webp","art/waste/p4-2.webp","art/waste/p4-3.webp","art/waste/p4-4.webp","art/waste/p4-5.webp","art/waste/p5-0.webp","art/waste/p5-1.webp","art/waste/p5-2.webp","art/waste/p5-3.webp","art/waste/p5-4.webp","art/waste/p5-5.webp","art/waste/p6-0.webp","art/waste/p6-1.webp","art/waste/p6-2.webp","art/waste/p6-3.webp","art/waste/p6-4.webp","art/waste/p6-5.webp","art/waste/p7-0.webp","art/waste/p7-1.webp","art/waste/p7-2.webp","art/waste/p7-3.webp","art/waste/p7-4.webp","art/waste/p7-5.webp","art/waste/p8-0.webp","art/waste/p8-1.webp","art/waste/p8-2.webp","art/waste/p8-3.webp","art/waste/p8-4.webp","art/waste/p8-5.webp","art/world.webp"].map(n=>BASE+n));
const ICON=BASE+'apple-touch-icon.png?v=eeb515c1';      // 换了图标网址就变，不会一直拿到缓存里的旧图
PLATES.add(ICON);
// 章节场景只缓存真正到访过的图块。不同版本的请求独立命中，旧缓存下次激活时回收。
const isPlate = href => PLATES.has(href) ||
  (href.startsWith(BASE+'art/')&&/[?]v=[0-9]+$/.test(href)&&PLATES.has(href.split('?')[0]));
const served = new Map();      // 每个页面这次是联网拿的（net）还是缓存里的（cache），存档页的「离线」一栏显示
const audioKey = name => BASE + 'audio/' + name + '?v=' + AUDIO[name];
let pageVer = null;            // 缓存里那份网页的版本；null 是还没看过
async function verOf(r) {      // 只读网页开头一小段，找 <meta name="kh-ver">
  const rd = r.body.getReader(), dec = new TextDecoder(); let t = '';
  try { while (t.length < 4096) { const { value, done } = await rd.read(); if (done) break; t += dec.decode(value, { stream: true }) } }
  finally { rd.cancel().catch(() => null) }
  return (/<meta name="kh-ver" content="([0-9a-f]{12})">/.exec(t) || [])[1] || '';
}
async function putPage(c, r) { const v = await verOf(r.clone()); await c.put(INDEX, r); pageVer = v }

self.addEventListener('install', e => {

  e.waitUntil((async () => {
    try{
      const images=await caches.open(MAPS);
      if(!(await images.match(ICON))){
        const image=await fetch(ICON);
        if(image.ok&&/^image\/png/i.test(image.headers.get('content-type')||''))await images.put(ICON,image);
      }
    }catch{}
    const have = await (await caches.open(PAGE)).match(INDEX);
    if (have && await verOf(have) === V) { pageVer = V; return self.skipWaiting() }      // 刚才打开时已经存好这一版，不再下第二遍
    await fresh(await caches.open(PAGE),V);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (/^kh05-/.test(k) && ![PAGE,MUSIC,MAPS].includes(k)) await caches.delete(k);
  const maps=await caches.open(MAPS);
  for(const r of await maps.keys())if(!isPlate(r.url))await maps.delete(r);
  const c = await caches.open(MUSIC), want = new Set(Object.keys(AUDIO).map(audioKey));
  for (const r of await c.keys()) if (!want.has(r.url)) await c.delete(r);      // 换掉的音乐、删掉的音乐不留着占地方
  await self.clients.claim();
})()));

const isPage = url => url.href.split(/[?#]/)[0] === BASE || url.href.split(/[?#]/)[0] === INDEX;
const VER = BASE + 'ver.txt', ASK = 1500, FULL = 8000, later = ms => new Promise(ok => setTimeout(ok, ms));
async function fresh(c,expected,before) {      // 取新版：整页下完、开头有版本号、结尾完整，才存进缓存、才拿来用
  const r = await fetch(INDEX, { cache: 'no-store' });
  if (!r.ok || r.status !== 200) throw Error('网页 ' + r.status);
  const buf = await r.arrayBuffer(), txt = x => new TextDecoder().decode(x);      // 断在半路，这里就会抛错
  const v = (/<meta name="kh-ver" content="([0-9a-f]{12})">/.exec(txt(buf.slice(0, 4096))) || [])[1];
  if (!v || !txt(buf.slice(-64)).includes('</html>')) throw Error('网页没下完整');
  if(v!==expected)throw Error('页面和预期不是同一版，稍后再试');
  const make = () => new Response(buf, { headers: { 'content-type': 'text/html; charset=utf-8' } });
  // 慢请求返回时不许覆盖另一个页面刚存的新版本。
  const current=await c.match(INDEX);
  if (!current || !before || await verOf(current)===before) {
    await c.put(INDEX,make());pageVer=v;
  }
  return make();
}
async function page(e, url) {
  const c = await caches.open(PAGE), test = url.searchParams.has('kh-offline-test'), hit = await c.match(INDEX);
  const mark = how => { if (e.resultingClientId) served.set(e.resultingClientId, how) };
  if (test) return hit ? (mark('cache'), hit) : new Response('还没有离线缓存', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  if (!hit) { mark('net'); return fetch(e.request) }                    // 第一次打开：照常边下边显示
  const have = pageVer = await verOf(hit.clone());
  const now = await Promise.race([fetch(VER, { cache: 'no-store' }).then(r => r.ok ? r.text() : '').catch(() => ''), later(ASK).then(() => '')]);
  if (!/^[0-9a-f]{12}\s*$/.test(now) || now.trim() === have) { mark('cache'); return hit }      // 没变、没网、太慢：用本机那份，不花流量
  const up = fresh(c,now.trim(),have), r = await Promise.race([up.catch(() => null), later(FULL)]);
  if (r) { mark('net'); return r }
  e.waitUntil(up.catch(() => null)); mark('cache'); return hit;         // 新版太大网太慢：先用旧的，后台下完，首页亮「换上新版」
}
async function music(e, name) {
  const c = await caches.open(MUSIC), key = audioKey(name), hit = await c.match(key);
  if (hit) return hit;
  const r = await fetch(BASE + 'audio/' + name);
  if (r.ok && r.status === 200) e.waitUntil(c.put(key, r.clone()));
  return r;
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== self.location.origin) return;
  if(isPlate(url.href)){
    e.respondWith((async()=>{
      const c=await caches.open(MAPS),hit=await c.match(url.href);
      if(hit)return hit;
      const r=await fetch(url.href);
      if(r.status===200&&/^image\/(?:webp|png)/i.test(r.headers.get('content-type')||'')){
        e.waitUntil(c.put(url.href,r.clone()).catch(()=>{}));
      }
      return r;
    })());return;
  }
  if (isPage(url)) return e.respondWith(page(e, url));
  const m = url.href.startsWith(BASE + 'audio/') && !req.headers.has('range') && /\/audio\/([a-z0-9_]+\.mp3)$/.exec(url.pathname);
  if (m && AUDIO[m[1]]) e.respondWith(music(e, m[1]));
});

async function status(id) {
  const p = await (await caches.open(PAGE)).match(INDEX), have = new Set((await (await caches.open(MUSIC)).keys()).map(r => r.url));
  const names = Object.keys(AUDIO);
  if (pageVer === null) pageVer = p ? await verOf(p) : '';
  return { k: 'kh-offline', v: V, pv: p ? pageVer : '', page: !!p, music: names.filter(n => have.has(audioKey(n))).length, total: names.length, served: served.get(id) || '', warming: !!warming };
}
let warming = null;
function warm() {
  return warming || (warming = (async () => {
    const c = await caches.open(MUSIC);
    for (const n of Object.keys(AUDIO)) {
      const k = audioKey(n); if (await c.match(k)) continue;
      try { const r = await fetch(BASE + 'audio/' + n); if (r.ok && r.status === 200) await c.put(k, r) } catch { break }      // 断网了就停，下次联网再接着存
    }
  })().finally(() => { warming = null }));
}
self.addEventListener('message', e => {
  const d = e.data || {}, src = e.source;
  if (d.k === 'status') e.waitUntil(status(src && src.id).then(s => src && src.postMessage(s)));
  if (d.k === 'warm') e.waitUntil(warm().then(() => status(src && src.id)).then(s => src && src.postMessage(s)));
});
