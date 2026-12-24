// Silk & Sand — The Crescent Roads (rewritten edition)
// World data: one big desert, nine named places, a five-leg courier chain.
(function () {
  'use strict';

  var WORLD_W = 4200;
  var WORLD_H = 3000;

  // The caravan road snakes west -> east through every landmark.
  var ROAD = [
    [240, 1560], [520, 1480], [820, 1540], [1120, 1400], [1420, 1460],
    [1700, 1280], [1980, 1180], [2260, 1240], [2540, 1080], [2820, 1140],
    [3100, 980], [3380, 1020], [3660, 880], [3940, 820]
  ];

  var LANDMARKS = [
    { id: 'yumen',   name: '玉门驿站', en: 'Yumen Relay Station', x: 520,  y: 1420, kind: 'relay',   tint: '#b5542c' },
    { id: 'market',  name: '藏红花市场', en: 'Saffron Market',    x: 980,  y: 1660, kind: 'market',  tint: '#c73e54' },
    { id: 'lake',    name: '月牙湖',   en: 'Crescent Lake',       x: 1560, y: 1180, kind: 'lake',    tint: '#2e7f9e' },
    { id: 'beacon',  name: '狼烟烽火台', en: 'Wolf-Smoke Beacon', x: 2120, y: 1020, kind: 'beacon',  tint: '#8a5a33' },
    { id: 'loulan',  name: '楼兰遗址', en: 'Ruins of Loulan',     x: 2620, y: 1320, kind: 'ruins',   tint: '#a8895a' },
    { id: 'salt',    name: '白盐滩',   en: 'White Salt Flat',     x: 2980, y: 760,  kind: 'salt',    tint: '#e8e2d4' },
    { id: 'oasis',   name: '杏子绿洲', en: 'Apricot Oasis',       x: 3320, y: 1260, kind: 'oasis',   tint: '#5d8a4a' },
    { id: 'canyon',  name: '红峡谷',   en: 'Red Canyon',          x: 3640, y: 640,  kind: 'canyon',  tint: '#a63d2a' },
    { id: 'tower',   name: '九风塔',   en: 'Nine-Wind Tower',     x: 3920, y: 980,  kind: 'tower',   tint: '#7a4a6e' }
  ];

  // Five legs of one journey: letter -> water -> beacon fire -> lost bell -> hang the bell.
  var QUESTS = [
    { title: '驿站的急信', goal: 'market', text: '驿丞托你把一封火漆信送到藏红花市场的香料商手里。',
      done: '香料商拆信后脸色一变：「烽火台三日未点烟，怕是出事了。」' },
    { title: '月牙湖取水', goal: 'lake', text: '先去月牙湖灌满水囊，烽火台守军断水多日。',
      done: '水囊灌满，湖面映着月牙形的倒影，清凉透骨。' },
    { title: '点燃烽火', goal: 'beacon', text: '把水送上狼烟烽火台，帮守军点起狼烟。',
      done: '狼烟冲天而起，守将说：「楼兰故地有驼铃声，失铃或在那里。」' },
    { title: '寻楼兰失铃', goal: 'loulan', text: '去楼兰遗址寻找失落的青铜驼铃。',
      done: '断柱之下，青铜驼铃半埋黄沙，轻轻一晃，声传十里。' },
    { title: '铃挂九风塔', goal: 'tower', text: '把驼铃挂上九风塔顶，让风替商队引路。',
      done: '铃声随九风飘向大漠，商队循声而来——丝路重新通了！' }
  ];

  var NPCS = [
    { name: '驿丞老周', x: 600,  y: 1500, hue: '#7a4a2b', line: '驿站的马都累倒了，信只能靠你了，年轻人。' },
    { name: '香料商阿依', x: 1040, y: 1600, hue: '#c73e54', line: '藏红花、胡椒、肉桂——闻闻这香气，值千金！' },
    { name: '卖瓜老汉', x: 900,  y: 1760, hue: '#5d8a4a', line: '哈密瓜甜过蜜，先尝后买，不甜不要钱。' },
    { name: '湖畔渔女', x: 1480, y: 1300, hue: '#2e7f9e', line: '月牙湖的水千年不干，老人们说湖底睡着月亮。' },
    { name: '守台校尉', x: 2190, y: 1100, hue: '#5a4632', line: '狼烟一起，千里之外的戍边军就能看见。' },
    { name: '老驼工', x: 2380, y: 1180, hue: '#8a6a3a', line: '骆驼认路比人强，沙暴里跟着它走准没错。' },
    { name: '掘宝人', x: 2700, y: 1400, hue: '#a8895a', line: '楼兰的宝贝都埋在沙下，就看你有没有缘分。' },
    { name: '盐工小满', x: 2920, y: 840,  hue: '#d8d2c4', line: '白盐滩的盐比雪还白，一车能换三匹丝绸。' },
    { name: '杏园阿婆', x: 3260, y: 1340, hue: '#d98a4a', line: '杏子熟了，随便吃，吃饱了再赶路。' },
    { name: '峡谷猎手', x: 3560, y: 720,  hue: '#a63d2a', line: '红峡谷的岩羊跑得比风快，我追了它三年。' },
    { name: '守塔僧人', x: 3840, y: 1060, hue: '#7a4a6e', line: '九风塔上挂过九十九只铃，只差最后一只。' },
    { name: '流浪乐师', x: 1760, y: 1420, hue: '#3a6e7a', line: '听我弹一曲《阳关三叠》，再走也不迟。' },
    { name: '茶摊掌柜', x: 1300, y: 1560, hue: '#6e5a3a', line: '大碗茶解渴，歇歇脚，听听商队的消息。' },
    { name: '小信使', x: 700,  y: 1360, hue: '#b5542c', line: '我长大了也要像你一样，骑着骆驼送信！' }
  ];

  // Scattered silk bundles: optional collectibles, +15 coins each.
  var SILK_SPOTS = [
    [760, 1240], [1180, 1820], [1620, 1620], [1900, 920], [2320, 1420],
    [2560, 980], [2860, 1180], [3120, 560], [3440, 980], [3560, 1420],
    [3800, 760], [4020, 1240]
  ];

  // Deterministic scatter so every visit sees the same desert.
  function mulberry(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var rng = mulberry(20261224);
  var dunes = [], rocks = [], shrubs = [], bones = [];
  var i;
  for (i = 0; i < 260; i++) dunes.push({ x: rng() * WORLD_W, y: rng() * WORLD_H, r: 90 + rng() * 260, a: rng() * Math.PI });
  for (i = 0; i < 150; i++) rocks.push({ x: rng() * WORLD_W, y: rng() * WORLD_H, s: 6 + rng() * 22, r: rng() * Math.PI });
  for (i = 0; i < 220; i++) shrubs.push({ x: rng() * WORLD_W, y: rng() * WORLD_H, s: 8 + rng() * 16 });
  for (i = 0; i < 26; i++) bones.push({ x: rng() * WORLD_W, y: rng() * WORLD_H, r: rng() * Math.PI * 2 });

  function landmarkById(id) {
    for (var j = 0; j < LANDMARKS.length; j++) if (LANDMARKS[j].id === id) return LANDMARKS[j];
    return null;
  }

  window.WORLD = {
    W: WORLD_W, H: WORLD_H, ROAD: ROAD, LANDMARKS: LANDMARKS,
    QUESTS: QUESTS, NPCS: NPCS, SILK_SPOTS: SILK_SPOTS,
    dunes: dunes, rocks: rocks, shrubs: shrubs, bones: bones,
    landmarkById: landmarkById
  };
})();
