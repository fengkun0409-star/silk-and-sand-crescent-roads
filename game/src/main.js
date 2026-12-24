// Silk & Sand — game loop, input, quests, camera, sound.
(function () {
  'use strict';
  var W = window.WORLD;
  var R = window.Render;

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var vw = 1280, vh = 720;

  function resize() {
    vw = canvas.width = window.innerWidth || 1280;
    vh = canvas.height = window.innerHeight || 720;
  }
  window.addEventListener('resize', resize);
  resize();

  var params = new URLSearchParams(window.location.search);
  var shot = params.get('shot');

  var state = {
    mode: 'start', // start | play | map | ending
    now: 0,
    dayT: 0.3,
    questIdx: 0,
    finished: false,
    coins: 30,
    water: 0,
    silk: 0,
    beaconLit: false,
    bellFound: false,
    bellHung: false,
    discovered: {},
    dialogue: null,
    toast: null,
    questDist: null,
    player: { x: 620, y: 1560, angle: 0, dir: 1, walk: 0, moving: false, riding: false },
    camel: { x: 700, y: 1585, dir: -1, walk: 0 },
    silkTaken: {}
  };

  var keys = {};
  var interactQueued = false;

  window.addEventListener('keydown', function (e) {
    var k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].indexOf(k) >= 0) e.preventDefault();
    if (e.repeat) return;
    keys[k] = true;
    if (k === ' ') interactQueued = true;
    if (k === 'e') toggleRide();
    if (k === 'm' || k === 'escape') {
      if (state.mode === 'play') state.mode = 'map';
      else if (state.mode === 'map') state.mode = 'play';
    }
    if (k === 'r' && state.mode === 'ending') resetGame();
  });
  window.addEventListener('keyup', function (e) {
    keys[e.key.toLowerCase()] = false;
  });
  canvas.addEventListener('pointerdown', function () { interactQueued = true; });

  function dist(ax, ay, bx, by) {
    var dx = ax - bx, dy = ay - by;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function toast(text) {
    state.toast = { text: text, until: state.now + 3600 };
  }

  function say(name, text) {
    state.dialogue = { name: name, text: text };
  }

  // ---- tiny WebAudio: camel bell + soft chime, no assets ------------------
  var audioCtx = null;
  function ensureAudio() {
    if (audioCtx || typeof window.AudioContext === 'undefined') return;
    try { audioCtx = new window.AudioContext(); } catch (err) { audioCtx = null; }
  }
  function bellTone(freq, dur, gain) {
    if (!audioCtx) return;
    var t = audioCtx.currentTime;
    [1, 2.76, 5.4].forEach(function (mult, i) {
      var osc = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq * mult;
      g.gain.setValueAtTime(gain / (i + 1), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + dur);
    });
  }
  var lastBellStep = 0;

  function toggleRide() {
    if (state.mode !== 'play') return;
    var p = state.player, c = state.camel;
    if (p.riding) {
      p.riding = false;
      c.x = p.x + 46 * p.dir;
      c.y = p.y + 8;
      c.dir = p.dir;
      toast('你翻身下驼，牵着它慢慢走。');
    } else if (dist(p.x, p.y, c.x, c.y) < 110) {
      p.riding = true;
      ensureAudio();
      bellTone(880, 0.9, 0.12);
      toast('骑上骆驼，速度翻倍！');
    } else {
      toast('骆驼不在身边，靠近它再按 E。');
    }
  }

  function resetGame() {
    state.mode = 'play';
    state.questIdx = 0;
    state.finished = false;
    state.coins = 30;
    state.water = 0;
    state.silk = 0;
    state.beaconLit = false;
    state.bellFound = false;
    state.bellHung = false;
    state.discovered = {};
    state.silkTaken = {};
    state.dialogue = null;
    state.player.x = 620; state.player.y = 1560; state.player.riding = false;
    state.camel.x = 700; state.camel.y = 1585;
    say('驿丞老周', W.QUESTS[0].text);
  }

  function completeQuest() {
    var quest = W.QUESTS[state.questIdx];
    say('旅程', quest.done);
    state.coins += 40;
    bellTone(1174, 1.4, 0.14);
    if (quest.goal === 'lake') state.water = 1;
    if (quest.goal === 'beacon') { state.beaconLit = true; state.water = 0; }
    if (quest.goal === 'loulan') state.bellFound = true;
    if (quest.goal === 'tower') state.bellHung = true;
    state.questIdx += 1;
    if (state.questIdx >= W.QUESTS.length) {
      state.finished = true;
      state.mode = 'ending';
      toast('任务完成 · 金币 +40');
    } else {
      toast('任务完成 · 金币 +40 · 下一站：' + W.landmarkById(W.QUESTS[state.questIdx].goal).name);
    }
  }

  function tryInteract() {
    ensureAudio();
    if (state.mode === 'start') {
      state.mode = 'play';
      say('驿丞老周', W.QUESTS[0].text);
      return;
    }
    if (state.mode === 'ending') {
      state.mode = 'play';
      return;
    }
    if (state.mode !== 'play') return;
    if (state.dialogue) {
      state.dialogue = null;
      return;
    }
    var p = state.player;
    // NPC chat first
    for (var i = 0; i < W.NPCS.length; i++) {
      var npc = W.NPCS[i];
      if (dist(p.x, p.y, npc.x, npc.y) < 86) {
        say(npc.name, npc.line);
        return;
      }
    }
    if (!state.finished) {
      var quest = W.QUESTS[state.questIdx];
      var goal = W.landmarkById(quest.goal);
      if (dist(p.x, p.y, goal.x, goal.y) < 190) {
        completeQuest();
        return;
      }
      say('任务', quest.text + '（目标：' + goal.name + '）');
    }
  }

  function update(dt) {
    state.now += dt * 1000;
    // a full day-night cycle every six minutes of play
    if (state.mode === 'play' || state.mode === 'map') {
      state.dayT = (state.dayT + dt / 360) % 1;
    }
    if (interactQueued) {
      interactQueued = false;
      tryInteract();
    }
    if (state.mode !== 'play') return;

    var p = state.player;
    var mx = 0, my = 0;
    if (keys['a'] || keys['arrowleft']) mx -= 1;
    if (keys['d'] || keys['arrowright']) mx += 1;
    if (keys['w'] || keys['arrowup']) my -= 1;
    if (keys['s'] || keys['arrowdown']) my += 1;
    p.moving = (mx !== 0 || my !== 0);
    if (p.moving) {
      var len = Math.sqrt(mx * mx + my * my);
      var speed = p.riding ? 470 : 235;
      p.x = R.clamp(p.x + (mx / len) * speed * dt, 60, W.W - 60);
      p.y = R.clamp(p.y + (my / len) * speed * dt, 90, W.H - 60);
      p.angle = Math.atan2(my, mx);
      if (mx !== 0) p.dir = mx > 0 ? 1 : -1;
      p.walk += dt * (p.riding ? 11 : 13);
      if (p.riding) {
        var step = Math.floor(p.walk / Math.PI);
        if (step !== lastBellStep) {
          lastBellStep = step;
          bellTone(1568, 0.5, 0.05);
        }
      }
    }

    // idle camel wanders a few steps, then grazes
    var c = state.camel;
    if (!p.riding) {
      var wander = Math.sin(state.now * 0.00016) > 0.55;
      if (wander) {
        c.x += c.dir * 26 * dt;
        c.walk += dt * 6;
        if (c.x < p.x - 260) c.dir = 1;
        if (c.x > p.x + 260) c.dir = -1;
      }
    } else {
      c.x = p.x; c.y = p.y; c.dir = p.dir; c.walk = p.walk;
    }

    // landmark discovery
    W.LANDMARKS.forEach(function (lm) {
      if (!state.discovered[lm.id] && dist(p.x, p.y, lm.x, lm.y) < 300) {
        state.discovered[lm.id] = true;
        toast('发现地标：' + lm.name + '（' + Object.keys(state.discovered).length + ' / 9）');
        bellTone(1046, 0.8, 0.08);
      }
    });

    // silk bundles
    W.SILK_SPOTS.forEach(function (spot, idx) {
      if (!state.silkTaken[idx] && dist(p.x, p.y, spot[0], spot[1]) < 56) {
        state.silkTaken[idx] = true;
        state.silk += 1;
        state.coins += 15;
        toast('拾得丝绸包 · 金币 +15（' + state.silk + ' / 12）');
        bellTone(1318, 0.7, 0.09);
      }
    });

    if (!state.finished) {
      var goal = W.landmarkById(W.QUESTS[state.questIdx].goal);
      state.questDist = dist(p.x, p.y, goal.x, goal.y) / 10;
    } else {
      state.questDist = null;
    }
  }

  function camera() {
    var p = state.player;
    return {
      x: R.clamp(p.x - vw / 2, 0, Math.max(0, W.W - vw)),
      y: R.clamp(p.y - vh / 2, 0, Math.max(0, W.H - vh)),
      vw: vw, vh: vh
    };
  }

  function draw() {
    var pal = R.palette(state.dayT);
    var cam = camera();
    var time = state.now;
    R.drawTerrain(ctx, cam, vw, vh, pal, time);

    // silk bundles under characters
    W.SILK_SPOTS.forEach(function (spot, idx) {
      if (state.silkTaken[idx]) return;
      var x = spot[0] - cam.x, y = spot[1] - cam.y;
      if (x < -70 || y < -70 || x > vw + 70 || y > vh + 70) return;
      R.drawSilkBundle(ctx, x, y, time, idx);
    });

    // y-sorted world objects: landmarks, NPCs, camel, player
    var drawables = [];
    W.LANDMARKS.forEach(function (lm) {
      drawables.push({ y: lm.y + 60, fn: function () { R.drawLandmark(ctx, lm, cam, pal, time, state); } });
    });
    W.NPCS.forEach(function (npc, idx) {
      drawables.push({
        y: npc.y,
        fn: function () {
          var x = npc.x - cam.x, y = npc.y - cam.y;
          if (x < -60 || y < -90 || x > vw + 60 || y > vh + 60) return;
          var idle = Math.sin(time * 0.002 + idx * 1.9) * 0.6;
          R.drawPerson(ctx, x, y, npc.hue, idle, false, idx % 2 ? 1 : -1);
          // name tag + talk prompt when near
          ctx.font = '14px "Noto Sans CJK SC", sans-serif';
          ctx.textAlign = 'center';
          var tw = ctx.measureText(npc.name).width + 16;
          ctx.fillStyle = 'rgba(46,32,24,0.72)';
          ctx.beginPath();
          ctx.roundRect(x - tw / 2, y - 98, tw, 22, 11);
          ctx.fill();
          ctx.fillStyle = '#f6e7c8';
          ctx.fillText(npc.name, x, y - 82);
          if (dist(state.player.x, state.player.y, npc.x, npc.y) < 86 && state.mode === 'play') {
            ctx.fillStyle = '#ffe9b8';
            ctx.font = 'bold 15px "Noto Sans CJK SC", sans-serif';
            ctx.fillText('空格 交谈', x, y - 108);
          }
          ctx.textAlign = 'left';
        }
      });
    });
    var p = state.player, c = state.camel;
    drawables.push({
      y: c.y + 4,
      fn: function () {
        R.drawCamel(ctx, c.x - cam.x, c.y - cam.y, c.dir, p.riding ? p.walk : c.walk, 1);
        if (!p.riding && dist(p.x, p.y, c.x, c.y) < 110 && state.mode === 'play') {
          ctx.fillStyle = '#ffe9b8';
          ctx.font = 'bold 16px "Noto Sans CJK SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('按 E 骑乘', c.x - cam.x, c.y - cam.y - 148);
          ctx.textAlign = 'left';
        }
      }
    });
    drawables.push({
      y: p.y + (p.riding ? 6 : 2),
      fn: function () {
        if (p.riding) {
          R.drawPerson(ctx, p.x - cam.x - 2 * p.dir, p.y - cam.y - 78, '#b5542c', 0, true, p.dir);
        } else {
          R.drawPerson(ctx, p.x - cam.x, p.y - cam.y, '#b5542c', p.moving ? p.walk : 0, true, p.dir);
        }
      }
    });
    drawables.sort(function (a, b) { return a.y - b.y; });
    drawables.forEach(function (d) { d.fn(); });

    R.drawAtmosphere(ctx, vw, vh, pal, state.dayT, time, cam.y);

    if (state.mode === 'start') {
      R.drawStart(ctx, vw, vh, state, time);
      return;
    }
    R.drawHUD(ctx, vw, vh, state);
    R.drawMinimap(ctx, vw, state);
    R.drawDialogue(ctx, vw, vh, state);
    if (state.mode === 'map') R.drawFullMap(ctx, vw, vh, state);
    if (state.mode === 'ending') R.drawEnding(ctx, vw, vh, state, time);
  }

  // Screenshot presets: ?shot=1..4 stages a composed scene, then freezes.
  function stageShot(n) {
    state.now = 43000;
    state.discovered = { yumen: true, market: true, lake: true, beacon: true, tower: true, oasis: true, salt: true, canyon: true, loulan: true };
    if (n === 1) {
      state.mode = 'start';
      state.dayT = 0.34;
      state.player.x = 690; state.player.y = 1710;
      state.camel.x = 535; state.camel.y = 1770; state.camel.dir = 1;
    } else if (n === 2) {
      state.mode = 'play';
      state.dayT = 0.4;
      state.questIdx = 1;
      state.coins = 70;
      state.player.x = 1280; state.player.y = 1240;
      state.player.riding = true; state.player.dir = -1; state.player.angle = Math.PI;
      state.player.walk = 2.2;
      state.silk = 3;
      say('任务', W.QUESTS[1].text);
    } else if (n === 3) {
      state.mode = 'map';
      state.dayT = 0.42;
      state.questIdx = 2;
      state.coins = 110;
      state.water = 1;
      state.silk = 5;
      state.player.x = 1980; state.player.y = 1180;
    } else if (n === 4) {
      state.mode = 'play';
      state.dayT = 0.8;
      state.questIdx = 4;
      state.coins = 190;
      state.silk = 8;
      state.beaconLit = true;
      state.bellFound = true;
      state.player.x = 3660; state.player.y = 1130;
      state.player.riding = true; state.player.dir = 1; state.player.walk = 4.1;
      toast('黄昏将至，九风塔就在前方');
    }
    if (state.player.riding) {
      state.camel.x = state.player.x;
      state.camel.y = state.player.y;
      state.camel.dir = state.player.dir;
    }
    var goal = W.landmarkById(W.QUESTS[Math.min(state.questIdx, 4)].goal);
    state.questDist = dist(state.player.x, state.player.y, goal.x, goal.y) / 10;
  }

  if (shot) {
    vw = canvas.width = 1280;
    vh = canvas.height = 720;
    stageShot(parseInt(shot, 10) || 1);
    draw();
    window.__shotReady = true;
  } else {
    var last = performance.now();
    function frame(t) {
      var dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      update(dt);
      draw();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
})();
