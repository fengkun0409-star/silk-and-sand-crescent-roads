// Silk & Sand — canvas renderer. Everything is drawn with paths; no images.
(function () {
  'use strict';
  var W = window.WORLD;

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  // dayT: 0 = dawn, 0.5 = noon, 1 = midnight. Returns palette stops.
  function palette(dayT) {
    var stops = [
      { t: 0.00, sand: '#e8c39a', sandHi: '#f4d8ae', shade: 'rgba(120,70,90,0.18)', sky: '#f2b183' },
      { t: 0.25, sand: '#efcf9e', sandHi: '#f9e3b8', shade: 'rgba(150,100,50,0.10)', sky: '#bfe0ea' },
      { t: 0.50, sand: '#f2d6a4', sandHi: '#fceabd', shade: 'rgba(150,100,50,0.08)', sky: '#a8d8ea' },
      { t: 0.72, sand: '#e9bd8c', sandHi: '#f6d3a0', shade: 'rgba(140,70,60,0.20)', sky: '#f0a56e' },
      { t: 0.85, sand: '#c99a76', sandHi: '#dcb08a', shade: 'rgba(60,40,90,0.34)', sky: '#7a5a8e' },
      { t: 1.00, sand: '#8e7a72', sandHi: '#a08a7c', shade: 'rgba(20,24,60,0.48)', sky: '#2c3454' }
    ];
    for (var i = 0; i < stops.length - 1; i++) {
      var a = stops[i], b = stops[i + 1];
      if (dayT >= a.t && dayT <= b.t) {
        var f = (dayT - a.t) / (b.t - a.t);
        return {
          sand: mix(a.sand, b.sand, f), sandHi: mix(a.sandHi, b.sandHi, f),
          shade: a.shade, sky: mix(a.sky, b.sky, f),
          dusk: clamp((dayT - 0.68) / 0.2, 0, 1)
        };
      }
    }
    var last = stops[stops.length - 1];
    return { sand: last.sand, sandHi: last.sandHi, shade: last.shade, sky: last.sky, dusk: 1 };
  }

  function hexRgb(h) {
    return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  }
  function mix(h1, h2, f) {
    var a = hexRgb(h1), b = hexRgb(h2);
    return 'rgb(' + Math.round(lerp(a[0], b[0], f)) + ',' + Math.round(lerp(a[1], b[1], f)) + ',' + Math.round(lerp(a[2], b[2], f)) + ')';
  }

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function ellipse(ctx, x, y, rx, ry, rot) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
  }

  // ---- terrain ------------------------------------------------------------
  function drawTerrain(ctx, cam, vw, vh, pal, time) {
    ctx.fillStyle = pal.sand;
    ctx.fillRect(0, 0, vw, vh);

    // broad tonal patches
    var i, d;
    for (i = 0; i < W.dunes.length; i++) {
      d = W.dunes[i];
      var x = d.x - cam.x, y = d.y - cam.y;
      if (x < -d.r * 1.6 || y < -d.r || x > vw + d.r * 1.6 || y > vh + d.r) continue;
      ellipse(ctx, x, y, d.r * 1.5, d.r * 0.55, d.a);
      ctx.fillStyle = i % 2 ? pal.sandHi : 'rgba(190,140,90,0.16)';
      ctx.globalAlpha = 0.5;
      ctx.fill();
      ctx.globalAlpha = 1;
      // dune crest line
      ctx.beginPath();
      ctx.ellipse(x, y, d.r * 1.1, d.r * 0.34, d.a, Math.PI * 1.05, Math.PI * 1.95);
      ctx.strokeStyle = 'rgba(170,120,70,0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    drawRoad(ctx, cam);
    drawSaltFlat(ctx, cam, pal);
    drawCanyonFloor(ctx, cam);
    drawLake(ctx, cam, pal, time);

    for (i = 0; i < W.rocks.length; i++) {
      d = W.rocks[i];
      var rx = d.x - cam.x, ry = d.y - cam.y;
      if (rx < -40 || ry < -40 || rx > vw + 40 || ry > vh + 40) continue;
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(d.r);
      ctx.fillStyle = '#9a7d63';
      ctx.beginPath();
      ctx.moveTo(-d.s, d.s * 0.5);
      ctx.lineTo(-d.s * 0.4, -d.s * 0.7);
      ctx.lineTo(d.s * 0.6, -d.s * 0.4);
      ctx.lineTo(d.s, d.s * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,240,210,0.35)';
      ctx.beginPath();
      ctx.moveTo(-d.s * 0.4, -d.s * 0.7);
      ctx.lineTo(d.s * 0.6, -d.s * 0.4);
      ctx.lineTo(d.s * 0.2, 0);
      ctx.lineTo(-d.s * 0.5, -d.s * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    for (i = 0; i < W.shrubs.length; i++) {
      d = W.shrubs[i];
      var sx = d.x - cam.x, sy = d.y - cam.y;
      if (sx < -30 || sy < -30 || sx > vw + 30 || sy > vh + 30) continue;
      ctx.strokeStyle = 'rgba(110,120,70,0.8)';
      ctx.lineWidth = 2;
      for (var b = -2; b <= 2; b++) {
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx + b * d.s * 0.4, sy - d.s * 0.7, sx + b * d.s * 0.55, sy - d.s);
        ctx.stroke();
      }
    }

    for (i = 0; i < W.bones.length; i++) {
      d = W.bones[i];
      var bx = d.x - cam.x, by = d.y - cam.y;
      if (bx < -60 || by < -60 || bx > vw + 60 || by > vh + 60) continue;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(d.r);
      ctx.strokeStyle = 'rgba(245,238,220,0.9)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.stroke();
      for (var rib = -2; rib <= 2; rib++) {
        ctx.beginPath();
        ctx.arc(rib * 13, 0, 16, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(rib * 13, 0, 16, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawRoad(ctx, cam) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    var pass, i;
    for (pass = 0; pass < 2; pass++) {
      ctx.beginPath();
      for (i = 0; i < W.ROAD.length; i++) {
        var x = W.ROAD[i][0] - cam.x, y = W.ROAD[i][1] - cam.y;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = pass === 0 ? 'rgba(176,132,84,0.55)' : 'rgba(214,178,126,0.8)';
      ctx.lineWidth = pass === 0 ? 34 : 22;
      ctx.stroke();
    }
    // dashed centre line of trodden earth
    ctx.beginPath();
    for (i = 0; i < W.ROAD.length; i++) {
      var dx = W.ROAD[i][0] - cam.x, dy = W.ROAD[i][1] - cam.y;
      if (i === 0) ctx.moveTo(dx, dy); else ctx.lineTo(dx, dy);
    }
    ctx.setLineDash([4, 26]);
    ctx.strokeStyle = 'rgba(140,100,60,0.5)';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawSaltFlat(ctx, cam, pal) {
    var lm = W.landmarkById('salt');
    var x = lm.x - cam.x, y = lm.y - cam.y;
    ellipse(ctx, x, y, 300, 190, 0.2);
    ctx.fillStyle = '#f4efe2';
    ctx.fill();
    ellipse(ctx, x, y, 260, 158, 0.2);
    ctx.fillStyle = '#fbf8ef';
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,190,170,0.6)';
    ctx.lineWidth = 1.5;
    for (var i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.ellipse(x, y, 60 + Math.abs(i) * 55, 36 + Math.abs(i) * 34, 0.2, 0, Math.PI * 2);
      ctx.stroke();
    }
    // salt mounds
    var mounds = [[-140, 40], [-40, -70], [90, 60], [170, -30], [30, 110]];
    for (var m = 0; m < mounds.length; m++) {
      var mx = x + mounds[m][0], my = y + mounds[m][1];
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(mx - 34, my + 14);
      ctx.quadraticCurveTo(mx, my - 34, mx + 34, my + 14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(190,180,160,0.5)';
      ctx.beginPath();
      ctx.moveTo(mx, my - 30);
      ctx.quadraticCurveTo(mx + 18, my - 4, mx + 34, my + 14);
      ctx.lineTo(mx, my + 14);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawCanyonFloor(ctx, cam) {
    var lm = W.landmarkById('canyon');
    var x = lm.x - cam.x, y = lm.y - cam.y;
    ellipse(ctx, x, y + 60, 340, 210, -0.3);
    ctx.fillStyle = 'rgba(166,80,55,0.35)';
    ctx.fill();
    ellipse(ctx, x, y + 60, 280, 165, -0.3);
    ctx.fillStyle = 'rgba(190,100,66,0.35)';
    ctx.fill();
  }

  // A true crescent: outer disc minus an offset inner disc.
  function crescentPath(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI * 0.62, Math.PI * 1.78, false);
    ctx.arc(x + r * 0.52, y - r * 0.18, r * 0.82, Math.PI * 1.72, Math.PI * 0.68, true);
    ctx.closePath();
  }

  function drawLake(ctx, cam, pal, time) {
    var lm = W.landmarkById('lake');
    var x = lm.x - cam.x, y = lm.y - cam.y;
    // wet-sand shore
    crescentPath(ctx, x, y, 215);
    ctx.fillStyle = '#d9b183';
    ctx.fill();
    // water
    crescentPath(ctx, x, y, 196);
    var g = ctx.createLinearGradient(x - 160, y - 160, x + 120, y + 180);
    g.addColorStop(0, '#7fc4d8');
    g.addColorStop(0.55, '#3f96b4');
    g.addColorStop(1, '#2e7f9e');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    crescentPath(ctx, x, y, 196);
    ctx.clip();
    // moving ripple arcs
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    for (var i = 0; i < 7; i++) {
      var ph = (time * 0.0004 + i / 7) % 1;
      ctx.globalAlpha = 0.5 * (1 - ph);
      ctx.beginPath();
      ctx.arc(x - 40, y + 10, 30 + ph * 150, Math.PI * 0.7, Math.PI * 1.6);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // sparkles
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (var s = 0; s < 26; s++) {
      var ang = s * 2.39996, rad = 30 + (s * 53) % 140;
      var px = x - 30 + Math.cos(ang) * rad * 0.9;
      var py = y + Math.sin(ang) * rad;
      var tw = 0.5 + 0.5 * Math.sin(time * 0.004 + s * 1.7);
      ctx.globalAlpha = 0.25 + tw * 0.6;
      ctx.fillRect(px - 3, py - 1, 6, 2);
      ctx.fillRect(px - 1, py - 3, 2, 6);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    // reeds along the inner shore
    ctx.strokeStyle = '#5d8a4a';
    ctx.lineWidth = 3;
    for (var rIdx = 0; rIdx < 22; rIdx++) {
      var ra = Math.PI * (0.72 + rIdx * 0.045);
      var rx2 = x + Math.cos(ra) * 205, ry2 = y + Math.sin(ra) * 205;
      ctx.beginPath();
      ctx.moveTo(rx2, ry2);
      ctx.quadraticCurveTo(rx2 + 3, ry2 - 16, rx2 + Math.sin(time * 0.002 + rIdx) * 5, ry2 - 28);
      ctx.stroke();
    }
    // wooden jetty + little sail boat
    ctx.fillStyle = '#8a6a44';
    ctx.fillRect(x - 196, y + 66, 92, 12);
    for (var p = 0; p < 4; p++) ctx.fillRect(x - 190 + p * 26, y + 78, 6, 14);
    var bob = Math.sin(time * 0.002) * 3;
    ctx.fillStyle = '#7a4a2b';
    ctx.beginPath();
    ctx.moveTo(x - 88, y + 96 + bob);
    ctx.lineTo(x - 30, y + 96 + bob);
    ctx.lineTo(x - 40, y + 112 + bob);
    ctx.lineTo(x - 78, y + 112 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 59, y + 96 + bob); ctx.lineTo(x - 59, y + 44 + bob); ctx.stroke();
    ctx.fillStyle = '#f6ecd8';
    ctx.beginPath();
    ctx.moveTo(x - 59, y + 46 + bob);
    ctx.lineTo(x - 59, y + 92 + bob);
    ctx.lineTo(x - 32, y + 92 + bob);
    ctx.closePath();
    ctx.fill();
  }

  // ---- buildings ----------------------------------------------------------
  function shadow(ctx, x, y, rx, ry) {
    ellipse(ctx, x, y, rx, ry, 0);
    ctx.fillStyle = 'rgba(120,80,50,0.28)';
    ctx.fill();
  }

  function roofTiles(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - w / 2 - 10, y);
    ctx.quadraticCurveTo(x, y - h - 8, x + w / 2 + 10, y);
    ctx.lineTo(x + w / 2 - 6, y + 10);
    ctx.quadraticCurveTo(x, y - h + 12, x - w / 2 + 6, y + 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1.5;
    for (var i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * w / 7, y - h + 6 + Math.abs(i) * 3);
      ctx.lineTo(x + i * w / 6.2, y + 6);
      ctx.stroke();
    }
    // ridge ornaments
    ctx.fillStyle = color;
    ellipse(ctx, x - w / 2 - 8, y - 4, 7, 5, -0.5); ctx.fill();
    ellipse(ctx, x + w / 2 + 8, y - 4, 7, 5, 0.5); ctx.fill();
  }

  function litWindow(ctx, x, y, w, h, dusk) {
    ctx.fillStyle = dusk > 0.35 ? '#ffd98a' : '#4a3a2e';
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.strokeStyle = 'rgba(70,45,30,0.9)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - w / 2, y - h / 2, w, h);
    ctx.beginPath();
    ctx.moveTo(x, y - h / 2); ctx.lineTo(x, y + h / 2);
    ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y);
    ctx.stroke();
    if (dusk > 0.35) {
      var g = ctx.createRadialGradient(x, y, 2, x, y, 42);
      g.addColorStop(0, 'rgba(255,200,110,' + (0.4 * dusk) + ')');
      g.addColorStop(1, 'rgba(255,200,110,0)');
      ctx.fillStyle = g;
      ellipse(ctx, x, y, 42, 42, 0);
      ctx.fill();
    }
  }

  function lantern(ctx, x, y, dusk, time, seed) {
    var sway = Math.sin(time * 0.0022 + seed) * 2.5;
    ctx.strokeStyle = 'rgba(60,40,30,0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x + sway, y); ctx.stroke();
    if (dusk > 0.25) {
      var g = ctx.createRadialGradient(x + sway, y + 8, 2, x + sway, y + 8, 46);
      g.addColorStop(0, 'rgba(255,180,90,' + (0.55 * dusk) + ')');
      g.addColorStop(1, 'rgba(255,180,90,0)');
      ctx.fillStyle = g;
      ellipse(ctx, x + sway, y + 8, 46, 46, 0);
      ctx.fill();
    }
    ctx.fillStyle = '#d8452e';
    ellipse(ctx, x + sway, y + 8, 8, 10, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(140,40,25,0.7)';
    ctx.lineWidth = 1;
    for (var i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(x + sway, y + 8, Math.abs(i) * 4 + 2.5, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#8a6a2a';
    ctx.fillRect(x + sway - 4, y - 3, 8, 3);
    ctx.fillRect(x + sway - 4, y + 17, 8, 3);
    ctx.strokeStyle = '#c73e54';
    ctx.beginPath(); ctx.moveTo(x + sway, y + 20); ctx.lineTo(x + sway, y + 28); ctx.stroke();
  }

  function flag(ctx, x, y, color, time, seed) {
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 52); ctx.stroke();
    var wave = Math.sin(time * 0.006 + seed) * 4;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - 52);
    ctx.quadraticCurveTo(x + 20, y - 50 + wave, x + 38, y - 44 + wave);
    ctx.quadraticCurveTo(x + 20, y - 38 + wave, x, y - 34);
    ctx.closePath();
    ctx.fill();
  }

  function drawRelay(ctx, x, y, pal, time) {
    shadow(ctx, x, y + 58, 150, 30);
    // courtyard wall
    ctx.fillStyle = '#c9a06e';
    ctx.fillRect(x - 138, y + 6, 276, 52);
    ctx.fillStyle = '#b98f5c';
    for (var i = 0; i < 12; i++) ctx.fillRect(x - 138 + i * 24, y - 2, 14, 10);
    // gate arch
    ctx.fillStyle = '#6e4a2e';
    ctx.beginPath();
    ctx.moveTo(x - 30, y + 58);
    ctx.lineTo(x - 30, y + 24);
    ctx.arc(x, y + 24, 30, Math.PI, 0);
    ctx.lineTo(x + 30, y + 58);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a5f3a';
    ctx.fillRect(x - 30, y + 24, 26, 34);
    ctx.fillRect(x + 4, y + 24, 26, 34);
    // main hall
    ctx.fillStyle = '#e6d3ae';
    ctx.fillRect(x - 92, y - 58, 184, 72);
    ctx.strokeStyle = 'rgba(140,105,70,0.5)';
    ctx.lineWidth = 1;
    for (var r = 0; r < 4; r++) {
      ctx.beginPath(); ctx.moveTo(x - 92, y - 40 + r * 16); ctx.lineTo(x + 92, y - 40 + r * 16); ctx.stroke();
    }
    roofTiles(ctx, x, y - 56, 210, 44, '#9e4a30');
    // corner towers
    [-128, 128].forEach(function (dx) {
      ctx.fillStyle = '#dcc096';
      ctx.fillRect(x + dx - 22, y - 66, 44, 84);
      ctx.fillStyle = '#7a4a2e';
      ctx.beginPath();
      ctx.moveTo(x + dx - 30, y - 64);
      ctx.lineTo(x + dx, y - 104);
      ctx.lineTo(x + dx + 30, y - 64);
      ctx.closePath();
      ctx.fill();
      litWindow(ctx, x + dx, y - 34, 16, 22, pal.dusk);
    });
    litWindow(ctx, x - 56, y - 24, 24, 30, pal.dusk);
    litWindow(ctx, x + 56, y - 24, 24, 30, pal.dusk);
    // sign board
    ctx.fillStyle = '#5a3a22';
    rr(ctx, x - 44, y - 96, 88, 26, 4); ctx.fill();
    ctx.fillStyle = '#f2d492';
    ctx.font = 'bold 17px "Noto Sans CJK SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('玉门驿站', x, y - 77);
    lantern(ctx, x - 44, y + 6, pal.dusk, time, 1);
    lantern(ctx, x + 44, y + 6, pal.dusk, time, 2.4);
    flag(ctx, x, y - 96, '#c73e54', time, 0.5);
    // cargo bundles
    [[-108, 66], [-84, 72], [96, 68]].forEach(function (o) {
      ctx.fillStyle = '#a8845c';
      rr(ctx, x + o[0] - 16, y + o[1] - 12, 32, 24, 6); ctx.fill();
      ctx.strokeStyle = '#7a5c38';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + o[0] - 16, y + o[1]); ctx.lineTo(x + o[0] + 16, y + o[1]); ctx.stroke();
    });
  }

  function drawMarket(ctx, x, y, pal, time) {
    shadow(ctx, x, y + 70, 170, 34);
    var stalls = [
      { dx: -120, dy: 6, c: '#c73e54' }, { dx: -40, dy: -26, c: '#2e7f9e' },
      { dx: 44, dy: -18, c: '#d98a2e' }, { dx: 122, dy: 10, c: '#5d8a4a' },
      { dx: -78, dy: 48, c: '#7a4a6e' }, { dx: 6, dy: 40, c: '#b5542c' },
      { dx: 88, dy: 54, c: '#3a6e7a' }
    ];
    stalls.forEach(function (s, idx) {
      var sx = x + s.dx, sy = y + s.dy;
      // counter
      ctx.fillStyle = '#8a6a44';
      ctx.fillRect(sx - 34, sy + 12, 68, 26);
      // spice cones on the counter
      var spice = ['#d8452e', '#e8a13a', '#8a5a9e'];
      for (var k = 0; k < 3; k++) {
        ctx.fillStyle = spice[(idx + k) % 3];
        ctx.beginPath();
        ctx.moveTo(sx - 24 + k * 24, sy + 14);
        ctx.lineTo(sx - 13 + k * 24, sy - 4);
        ctx.lineTo(sx - 2 + k * 24, sy + 14);
        ctx.closePath();
        ctx.fill();
      }
      // posts + striped awning with scalloped edge
      ctx.strokeStyle = '#6e4a2e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sx - 36, sy + 38); ctx.lineTo(sx - 36, sy - 26);
      ctx.moveTo(sx + 36, sy + 38); ctx.lineTo(sx + 36, sy - 26);
      ctx.stroke();
      for (var stripe = 0; stripe < 6; stripe++) {
        ctx.fillStyle = stripe % 2 ? '#f6ecd8' : s.c;
        var ax = sx - 44 + stripe * 14.7;
        ctx.beginPath();
        ctx.moveTo(ax, sy - 26);
        ctx.lineTo(ax + 14.7, sy - 26);
        ctx.lineTo(ax + 18, sy - 44);
        ctx.lineTo(ax + 3.7, sy - 44);
        ctx.closePath();
        ctx.fill();
        ellipse(ctx, ax + 7.3, sy - 25, 7.3, 5, 0);
        ctx.fill();
      }
    });
    // bunting between poles
    ctx.strokeStyle = 'rgba(90,70,50,0.7)';
    ctx.lineWidth = 1.5;
    var buntCols = ['#c73e54', '#e8a13a', '#2e7f9e', '#5d8a4a', '#7a4a6e'];
    for (var seg = 0; seg < 3; seg++) {
      var x0 = x - 150 + seg * 100, x1 = x0 + 100;
      ctx.beginPath();
      ctx.moveTo(x0, y - 78);
      ctx.quadraticCurveTo((x0 + x1) / 2, y - 52, x1, y - 78);
      ctx.stroke();
      for (var f = 1; f < 6; f++) {
        var t = f / 6;
        var fx = lerp(x0, x1, t);
        var fy = lerp(y - 78, y - 78, t) + Math.sin(t * Math.PI) * 15;
        ctx.fillStyle = buntCols[(seg * 5 + f) % 5];
        ctx.beginPath();
        ctx.moveTo(fx - 6, fy);
        ctx.lineTo(fx + 6, fy);
        ctx.lineTo(fx, fy + 13);
        ctx.closePath();
        ctx.fill();
      }
    }
    // carpet rolls
    [[-152, 62, '#c73e54'], [150, 66, '#2e7f9e']].forEach(function (o) {
      ctx.fillStyle = o[2];
      rr(ctx, x + o[0] - 10, y + o[1] - 30, 20, 42, 9); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ellipse(ctx, x + o[0], y + o[1] - 30, 10, 5, 0); ctx.fill();
    });
    lantern(ctx, x - 150, y - 60, pal.dusk, time, 3.1);
    lantern(ctx, x + 150, y - 60, pal.dusk, time, 4.7);
  }

  function drawBeacon(ctx, x, y, pal, time, lit) {
    shadow(ctx, x, y + 64, 110, 26);
    // tapered stone tower, three tiers
    var tiers = [
      { w: 150, h: 52, c: '#b08a5e' }, { w: 118, h: 46, c: '#ba9568' }, { w: 88, h: 42, c: '#c4a172' }
    ];
    var ty = y + 64;
    tiers.forEach(function (tier) {
      ty -= tier.h;
      ctx.fillStyle = tier.c;
      ctx.beginPath();
      ctx.moveTo(x - tier.w / 2, ty + tier.h);
      ctx.lineTo(x - tier.w / 2 + 10, ty);
      ctx.lineTo(x + tier.w / 2 - 10, ty);
      ctx.lineTo(x + tier.w / 2, ty + tier.h);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(110,80,50,0.45)';
      ctx.lineWidth = 1.5;
      for (var row = 1; row < 4; row++) {
        ctx.beginPath();
        ctx.moveTo(x - tier.w / 2 + row * 2.5, ty + row * tier.h / 4);
        ctx.lineTo(x + tier.w / 2 - row * 2.5, ty + row * tier.h / 4);
        ctx.stroke();
      }
      for (var col = -2; col <= 2; col++) {
        ctx.beginPath();
        ctx.moveTo(x + col * tier.w / 5, ty + 4);
        ctx.lineTo(x + col * tier.w / 5, ty + tier.h - 4);
        ctx.stroke();
      }
    });
    // door + window
    ctx.fillStyle = '#4a3423';
    ctx.beginPath();
    ctx.moveTo(x - 15, y + 64);
    ctx.lineTo(x - 15, y + 34);
    ctx.arc(x, y + 34, 15, Math.PI, 0);
    ctx.lineTo(x + 15, y + 64);
    ctx.closePath();
    ctx.fill();
    litWindow(ctx, x, y - 6, 18, 24, pal.dusk);
    // banner
    ctx.fillStyle = '#8a2e2e';
    rr(ctx, x + 34, y - 66, 26, 62, 3); ctx.fill();
    ctx.fillStyle = '#f2d492';
    ctx.font = 'bold 16px "Noto Sans CJK SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('烽', x + 47, y - 40);
    ctx.fillText('火', x + 47, y - 18);
    // fire basket on top
    var fy = ty - 6;
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 30, fy); ctx.lineTo(x + 30, fy);
    ctx.moveTo(x - 24, fy + 16); ctx.lineTo(x + 24, fy + 16);
    ctx.moveTo(x - 30, fy); ctx.lineTo(x - 24, fy + 16);
    ctx.moveTo(x + 30, fy); ctx.lineTo(x + 24, fy + 16);
    ctx.stroke();
    if (lit) {
      // flames
      for (var fl = 0; fl < 5; fl++) {
        var fx2 = x - 22 + fl * 11;
        var fh = 34 + Math.sin(time * 0.012 + fl * 1.9) * 10;
        var grad = ctx.createLinearGradient(fx2, fy, fx2, fy - fh);
        grad.addColorStop(0, 'rgba(255,120,40,0.95)');
        grad.addColorStop(0.6, 'rgba(255,180,60,0.85)');
        grad.addColorStop(1, 'rgba(255,230,150,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(fx2 - 9, fy);
        ctx.quadraticCurveTo(fx2 - 4, fy - fh * 0.6, fx2 + Math.sin(time * 0.01 + fl) * 4, fy - fh);
        ctx.quadraticCurveTo(fx2 + 5, fy - fh * 0.55, fx2 + 9, fy);
        ctx.closePath();
        ctx.fill();
      }
      // smoke column drifting east
      for (var sm = 0; sm < 9; sm++) {
        var sp = ((time * 0.00012) + sm / 9) % 1;
        var sx2 = x + sp * sp * 190 + Math.sin(sp * 9 + sm) * 12;
        var sy2 = fy - 30 - sp * 240;
        ctx.globalAlpha = 0.34 * (1 - sp);
        ctx.fillStyle = '#6e625e';
        ellipse(ctx, sx2, sy2, 16 + sp * 44, 13 + sp * 32, 0);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // embers
      ctx.fillStyle = '#ffb84d';
      for (var e = 0; e < 14; e++) {
        var ep = ((time * 0.0006) + e / 14) % 1;
        ctx.globalAlpha = 1 - ep;
        ctx.fillRect(x - 24 + (e * 37) % 48 + ep * 30, fy - ep * 90, 3, 3);
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = '#4a3a2e';
      ellipse(ctx, x, fy - 2, 26, 8, 0);
      ctx.fill();
    }
    flag(ctx, x - 52, y - 40, '#8a2e2e', time, 1.8);
  }

  function drawRuins(ctx, x, y, pal, time, bellFound) {
    shadow(ctx, x, y + 56, 160, 30);
    // broken platform
    ctx.fillStyle = '#c2a678';
    ctx.beginPath();
    ctx.moveTo(x - 150, y + 52);
    ctx.lineTo(x - 128, y + 18);
    ctx.lineTo(x + 120, y + 18);
    ctx.lineTo(x + 152, y + 52);
    ctx.closePath();
    ctx.fill();
    // standing columns, some snapped
    var cols = [
      { dx: -118, h: 96 }, { dx: -74, h: 138 }, { dx: -30, h: 64 },
      { dx: 16, h: 148 }, { dx: 60, h: 88 }, { dx: 104, h: 122 }
    ];
    cols.forEach(function (c) {
      var cx = x + c.dx;
      ctx.fillStyle = '#d8c096';
      ctx.fillRect(cx - 11, y + 20 - c.h, 22, c.h);
      ctx.fillStyle = 'rgba(150,118,80,0.55)';
      ctx.fillRect(cx + 4, y + 20 - c.h, 7, c.h);
      ctx.strokeStyle = 'rgba(140,110,75,0.6)';
      ctx.lineWidth = 1.5;
      for (var flute = -1; flute <= 1; flute++) {
        ctx.beginPath();
        ctx.moveTo(cx + flute * 6, y + 16 - c.h);
        ctx.lineTo(cx + flute * 6, y + 18);
        ctx.stroke();
      }
      // capital or jagged break
      if (c.h > 110) {
        ctx.fillStyle = '#cbb086';
        ctx.fillRect(cx - 16, y + 8 - c.h, 32, 13);
      } else {
        ctx.fillStyle = '#e2cda4';
        ctx.beginPath();
        ctx.moveTo(cx - 11, y + 20 - c.h);
        ctx.lineTo(cx - 4, y + 8 - c.h);
        ctx.lineTo(cx + 3, y + 18 - c.h);
        ctx.lineTo(cx + 11, y + 10 - c.h);
        ctx.lineTo(cx + 11, y + 20 - c.h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#bfa678';
      ctx.fillRect(cx - 15, y + 16, 30, 8);
    });
    // fallen column drums
    [[-56, 44], [38, 50], [86, 40]].forEach(function (o) {
      ctx.fillStyle = '#d0b88e';
      ellipse(ctx, x + o[0], y + o[1], 20, 12, 0.2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(140,110,75,0.7)';
      ctx.beginPath();
      ctx.ellipse(x + o[0], y + o[1], 12, 7, 0.2, 0, Math.PI * 2);
      ctx.stroke();
    });
    // half-buried bronze bell, glinting until collected
    if (!bellFound) {
      var bx = x + 2, by = y + 34;
      var glint = 0.5 + 0.5 * Math.sin(time * 0.005);
      var g = ctx.createRadialGradient(bx, by - 8, 2, bx, by - 8, 52);
      g.addColorStop(0, 'rgba(255,220,130,' + (0.35 + glint * 0.4) + ')');
      g.addColorStop(1, 'rgba(255,220,130,0)');
      ctx.fillStyle = g;
      ellipse(ctx, bx, by - 8, 52, 52, 0);
      ctx.fill();
      ctx.fillStyle = '#8a6a35';
      ctx.beginPath();
      ctx.moveTo(bx - 17, by + 12);
      ctx.quadraticCurveTo(bx - 15, by - 16, bx, by - 20);
      ctx.quadraticCurveTo(bx + 15, by - 16, bx + 17, by + 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#a8843f';
      ctx.fillRect(bx - 19, by + 10, 38, 6);
      ctx.strokeStyle = '#6e5426';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(bx, by - 24, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,240,190,' + (0.4 + glint * 0.6) + ')';
      ctx.fillRect(bx - 8, by - 14, 4, 18);
    }
  }

  function drawOasis(ctx, x, y, pal, time) {
    shadow(ctx, x, y + 60, 150, 30);
    // pond
    ellipse(ctx, x + 30, y + 44, 92, 34, 0);
    ctx.fillStyle = '#4a9ab4';
    ctx.fill();
    ellipse(ctx, x + 18, y + 38, 56, 18, 0);
    ctx.fillStyle = 'rgba(190,230,240,0.7)';
    ctx.fill();
    // apricot trees
    var trees = [[-110, 10, 1.1], [-58, -26, 1.3], [4, -40, 1.15], [66, -18, 1.25], [116, 16, 1.0], [-84, 44, 0.9], [128, 52, 0.85]];
    trees.forEach(function (t, idx) {
      var tx = x + t[0], ty = y + t[1], s = t[2];
      ctx.strokeStyle = '#6e4a2e';
      ctx.lineWidth = 7 * s;
      ctx.beginPath();
      ctx.moveTo(tx, ty + 34 * s);
      ctx.quadraticCurveTo(tx + 4, ty + 8 * s, tx, ty - 14 * s);
      ctx.stroke();
      ctx.lineWidth = 4 * s;
      ctx.beginPath();
      ctx.moveTo(tx, ty - 6 * s); ctx.lineTo(tx - 20 * s, ty - 26 * s);
      ctx.moveTo(tx, ty - 10 * s); ctx.lineTo(tx + 22 * s, ty - 30 * s);
      ctx.stroke();
      var sway = Math.sin(time * 0.0016 + idx * 1.3) * 2;
      var blobs = [[0, -38, 34], [-26, -24, 24], [26, -26, 25], [0, -18, 27]];
      blobs.forEach(function (b, bi) {
        ctx.fillStyle = bi % 2 ? '#6d9a52' : '#7fae5e';
        ellipse(ctx, tx + (b[0] + sway) * s, ty + b[1] * s, b[2] * s, b[2] * 0.82 * s, 0);
        ctx.fill();
      });
      // apricots
      ctx.fillStyle = '#f0a13e';
      for (var a = 0; a < 9; a++) {
        var ang = a * 2.4 + idx;
        ellipse(ctx, tx + Math.cos(ang) * 26 * s + sway, ty - 28 * s + Math.sin(ang) * 16 * s, 4.2, 4.2, 0);
        ctx.fill();
      }
    });
    // small hut
    ctx.fillStyle = '#e6d3ae';
    ctx.fillRect(x - 34, y + 6, 62, 42);
    roofTiles(ctx, x - 3, y + 8, 76, 26, '#7a5a35');
    litWindow(ctx, x - 3, y + 28, 18, 22, pal.dusk);
    lantern(ctx, x + 44, y + 16, pal.dusk, time, 5.9);
  }

  function drawCanyon(ctx, x, y, pal, time) {
    // layered red rock walls with an arch
    var walls = [
      { dx: -150, w: 150, h: 210, c: '#a63d2a' },
      { dx: 130, w: 170, h: 240, c: '#b04a30' },
      { dx: -30, w: 130, h: 150, c: '#bc5a3a' }
    ];
    walls.forEach(function (wl) {
      var wx = x + wl.dx;
      shadow(ctx, wx, y + 66, wl.w * 0.62, 24);
      ctx.fillStyle = wl.c;
      ctx.beginPath();
      ctx.moveTo(wx - wl.w / 2, y + 64);
      ctx.lineTo(wx - wl.w / 2 + 16, y + 64 - wl.h);
      ctx.lineTo(wx - wl.w / 4, y + 50 - wl.h);
      ctx.lineTo(wx + wl.w / 5, y + 64 - wl.h - 8);
      ctx.lineTo(wx + wl.w / 2 - 10, y + 40 - wl.h);
      ctx.lineTo(wx + wl.w / 2, y + 64);
      ctx.closePath();
      ctx.fill();
      // strata bands
      ctx.strokeStyle = 'rgba(255,205,160,0.35)';
      ctx.lineWidth = 5;
      for (var band = 1; band < 5; band++) {
        var by = y + 64 - band * wl.h / 5;
        ctx.beginPath();
        ctx.moveTo(wx - wl.w / 2 + 12, by);
        ctx.quadraticCurveTo(wx, by - 8, wx + wl.w / 2 - 10, by - 4);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(90,35,25,0.4)';
      ctx.lineWidth = 2;
      for (var crack = 0; crack < 3; crack++) {
        ctx.beginPath();
        ctx.moveTo(wx - wl.w / 3 + crack * wl.w / 3, y + 64 - wl.h + 20);
        ctx.lineTo(wx - wl.w / 3 + crack * wl.w / 3 + 8, y + 30);
        ctx.stroke();
      }
    });
    // natural arch between the walls
    ctx.strokeStyle = '#a63d2a';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.arc(x - 8, y - 66, 74, Math.PI * 1.02, Math.PI * 1.98);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,205,160,0.4)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x - 8, y - 66, 86, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    // a goat silhouette on the arch
    var gx = x - 8 + Math.sin(time * 0.0004) * 30;
    var gy = y - 66 - Math.sqrt(Math.max(0, 74 * 74 - Math.pow(gx - (x - 8), 2))) - 16;
    ctx.fillStyle = '#4a3428';
    ellipse(ctx, gx, gy, 13, 7, 0); ctx.fill();
    ellipse(ctx, gx + 13, gy - 6, 5, 4.5, 0); ctx.fill();
    ctx.strokeStyle = '#4a3428';
    ctx.lineWidth = 3;
    [[-8, 10], [-3, 11], [6, 11], [10, 10]].forEach(function (leg) {
      ctx.beginPath(); ctx.moveTo(gx + leg[0], gy + 5); ctx.lineTo(gx + leg[0], gy + 5 + leg[1]); ctx.stroke();
    });
    ctx.beginPath();
    ctx.arc(gx + 11, gy - 12, 6, Math.PI * 0.9, Math.PI * 1.7);
    ctx.stroke();
  }

  function drawTower(ctx, x, y, pal, time, bellHung) {
    shadow(ctx, x, y + 66, 120, 26);
    // stone steps
    for (var s = 0; s < 3; s++) {
      ctx.fillStyle = ['#b8a888', '#c4b494', '#d0c0a0'][s];
      ctx.fillRect(x - 78 + s * 14, y + 52 - s * 12, 156 - s * 28, 13);
    }
    // five storeys, each narrower, red pillars, tiled eaves, lanterns
    var storeys = 5;
    var baseY = y + 40;
    for (var i = 0; i < storeys; i++) {
      var w = 138 - i * 17;
      var h = 40;
      var topY = baseY - (i + 1) * h;
      ctx.fillStyle = i % 2 ? '#efe0c2' : '#f4e8cc';
      ctx.fillRect(x - w / 2, topY + 12, w, h - 8);
      // red pillars
      ctx.fillStyle = '#a63a2e';
      [-0.5, -0.18, 0.18, 0.5].forEach(function (f) {
        ctx.fillRect(x + f * w - 4, topY + 12, 8, h - 8);
      });
      litWindow(ctx, x, topY + 30, 22, 24, pal.dusk);
      roofTiles(ctx, x, topY + 14, w + 34, 26, i === storeys - 1 ? '#5e4a7a' : '#6e5570');
      lantern(ctx, x - w / 2 - 8, topY + 22, pal.dusk, time, i * 1.7);
      lantern(ctx, x + w / 2 + 8, topY + 22, pal.dusk, time, i * 2.3 + 1);
    }
    var peakY = baseY - storeys * 40 - 22;
    // finial rings
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, peakY + 6); ctx.lineTo(x, peakY - 30); ctx.stroke();
    for (var ring = 0; ring < 3; ring++) {
      ctx.beginPath();
      ctx.ellipse(x, peakY - 8 - ring * 9, 9 - ring * 2, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#c9a23a';
    ellipse(ctx, x, peakY - 36, 5, 7, 0);
    ctx.fill();
    if (bellHung) {
      var sway = Math.sin(time * 0.0018) * 0.16;
      ctx.save();
      ctx.translate(x + 52, baseY - 4 * 40 + 16);
      ctx.rotate(sway);
      ctx.strokeStyle = '#6e5426';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 12); ctx.stroke();
      ctx.fillStyle = '#a8843f';
      ctx.beginPath();
      ctx.moveTo(-14, 34);
      ctx.quadraticCurveTo(-12, 12, 0, 10);
      ctx.quadraticCurveTo(12, 12, 14, 34);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c9a23a';
      ctx.fillRect(-16, 32, 32, 6);
      ctx.restore();
      // sound rings
      for (var sr = 0; sr < 3; sr++) {
        var sp = ((time * 0.00035) + sr / 3) % 1;
        ctx.globalAlpha = 0.4 * (1 - sp);
        ctx.strokeStyle = '#ffe2a0';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(x + 52, baseY - 4 * 40 + 38, 18 + sp * 90, -0.6, 0.9);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    flag(ctx, x - 96, y + 40, '#7a4a6e', time, 2.9);
    flag(ctx, x + 96, y + 40, '#c73e54', time, 4.1);
  }

  function drawLandmark(ctx, lm, cam, pal, time, state) {
    var x = lm.x - cam.x, y = lm.y - cam.y;
    if (x < -340 || y < -380 || x > cam.vw + 340 || y > cam.vh + 340) return;
    switch (lm.kind) {
      case 'relay': drawRelay(ctx, x, y, pal, time); break;
      case 'market': drawMarket(ctx, x, y, pal, time); break;
      case 'beacon': drawBeacon(ctx, x, y, pal, time, state.beaconLit); break;
      case 'ruins': drawRuins(ctx, x, y, pal, time, state.bellFound); break;
      case 'oasis': drawOasis(ctx, x, y, pal, time); break;
      case 'canyon': drawCanyon(ctx, x, y, pal, time); break;
      case 'tower': drawTower(ctx, x, y, pal, time, state.bellHung); break;
      case 'salt': drawSaltCart(ctx, x, y, pal, time); break;
      case 'lake': break; // lake itself is terrain
    }
    drawNamePlate(ctx, lm, x, y, state);
  }

  function drawSaltCart(ctx, x, y, pal, time) {
    shadow(ctx, x + 60, y + 66, 80, 18);
    ctx.fillStyle = '#8a6a44';
    rr(ctx, x + 6, y + 22, 108, 30, 4); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 24);
    ctx.quadraticCurveTo(x + 60, y - 22, x + 106, y + 24);
    ctx.closePath();
    ctx.fill();
    [[30, 62], [92, 62]].forEach(function (o) {
      ctx.strokeStyle = '#6e4a2e';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(x + o[0], y + o[1], 17, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 3;
      for (var sp = 0; sp < 4; sp++) {
        var a = sp * Math.PI / 4;
        ctx.beginPath();
        ctx.moveTo(x + o[0] - Math.cos(a) * 16, y + o[1] - Math.sin(a) * 16);
        ctx.lineTo(x + o[0] + Math.cos(a) * 16, y + o[1] + Math.sin(a) * 16);
        ctx.stroke();
      }
    });
    ctx.strokeStyle = '#6e4a2e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 40); ctx.lineTo(x - 44, y + 58);
    ctx.moveTo(x + 8, y + 50); ctx.lineTo(x - 44, y + 66);
    ctx.stroke();
  }

  function drawNamePlate(ctx, lm, x, y, state) {
    var discovered = state.discovered[lm.id];
    ctx.font = 'bold 19px "Noto Sans CJK SC", sans-serif';
    var label = discovered ? lm.name : '？？？';
    var w = ctx.measureText(label).width + 34;
    var py = y + 92;
    ctx.fillStyle = 'rgba(46,32,24,0.82)';
    rr(ctx, x - w / 2, py, w, 32, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(242,212,146,0.85)';
    ctx.lineWidth = 1.5;
    rr(ctx, x - w / 2, py, w, 32, 16);
    ctx.stroke();
    // red ribbon tails
    ctx.fillStyle = '#c73e54';
    ctx.beginPath();
    ctx.moveTo(x - w / 2 - 2, py + 6); ctx.lineTo(x - w / 2 - 18, py + 2); ctx.lineTo(x - w / 2 - 14, py + 16);
    ctx.lineTo(x - w / 2 - 18, py + 30); ctx.lineTo(x - w / 2 - 2, py + 26);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + w / 2 + 2, py + 6); ctx.lineTo(x + w / 2 + 18, py + 2); ctx.lineTo(x + w / 2 + 14, py + 16);
    ctx.lineTo(x + w / 2 + 18, py + 30); ctx.lineTo(x + w / 2 + 2, py + 26);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f6e7c8';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, py + 22);
  }

  // ---- characters ---------------------------------------------------------
  function drawCamel(ctx, x, y, dir, walkPhase, scale) {
    var s = scale || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * s, s);
    shadow(ctx, 0, 6, 52, 13);
    var legSwing = Math.sin(walkPhase) * 13;
    var bob = Math.abs(Math.sin(walkPhase)) * 3;
    ctx.translate(0, -bob);
    // far legs
    ctx.strokeStyle = '#a87c50';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    [[-30, -legSwing], [30, legSwing]].forEach(function (leg) {
      ctx.beginPath();
      ctx.moveTo(leg[0], -34);
      ctx.lineTo(leg[0] + leg[1] * 0.5, -16);
      ctx.lineTo(leg[0] + leg[1], 2);
      ctx.stroke();
    });
    // tail
    ctx.strokeStyle = '#b98a5a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-50, -58);
    ctx.quadraticCurveTo(-62, -40, -58 + Math.sin(walkPhase * 0.7) * 4, -18);
    ctx.stroke();
    ctx.fillStyle = '#6e4a2e';
    ellipse(ctx, -58 + Math.sin(walkPhase * 0.7) * 4, -14, 5, 9, 0.3);
    ctx.fill();
    // body
    ctx.fillStyle = '#c79a68';
    ellipse(ctx, 0, -52, 54, 27, 0);
    ctx.fill();
    ctx.fillStyle = '#d4ab7c';
    ellipse(ctx, -4, -60, 46, 20, 0);
    ctx.fill();
    // two humps peeking around the saddle
    ctx.fillStyle = '#c79a68';
    ellipse(ctx, -26, -80, 17, 15, 0); ctx.fill();
    ellipse(ctx, 24, -80, 17, 15, 0); ctx.fill();
    ctx.fillStyle = '#a87c50';
    ellipse(ctx, -26, -90, 10, 7, 0); ctx.fill();
    ellipse(ctx, 24, -90, 10, 7, 0); ctx.fill();
    // saddle blanket + seat
    ctx.fillStyle = '#b03a48';
    rr(ctx, -30, -84, 58, 34, 7); ctx.fill();
    ctx.fillStyle = '#e8a13a';
    ctx.fillRect(-30, -58, 58, 5);
    ctx.fillStyle = '#f6ecd8';
    for (var dia = 0; dia < 4; dia++) {
      ctx.save();
      ctx.translate(-20 + dia * 14, -70);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-4, -4, 8, 8);
      ctx.restore();
    }
    ctx.fillStyle = '#7a4a2e';
    rr(ctx, -18, -92, 36, 12, 5); ctx.fill();
    // near legs with knees and hooves
    ctx.strokeStyle = '#c79a68';
    ctx.lineWidth = 9;
    [[-34, legSwing], [34, -legSwing]].forEach(function (leg) {
      ctx.beginPath();
      ctx.moveTo(leg[0], -34);
      ctx.lineTo(leg[0] + leg[1] * 0.45, -15);
      ctx.lineTo(leg[0] + leg[1], 3);
      ctx.stroke();
      ctx.fillStyle = '#6e4a2e';
      ellipse(ctx, leg[0] + leg[1] + 3, 5, 7, 4, 0);
      ctx.fill();
    });
    // S-curved neck
    ctx.strokeStyle = '#c79a68';
    ctx.lineWidth = 19;
    ctx.beginPath();
    ctx.moveTo(44, -58);
    ctx.quadraticCurveTo(66, -74, 62, -100);
    ctx.quadraticCurveTo(60, -116, 74, -122);
    ctx.stroke();
    ctx.strokeStyle = '#a87c50';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(50, -66);
    ctx.quadraticCurveTo(70, -82, 66, -104);
    ctx.stroke();
    // head: long muzzle, nostril, mouth, lashed eye, ears, forelock
    ctx.save();
    ctx.translate(80, -124);
    ctx.rotate(0.18);
    ctx.fillStyle = '#d4ab7c';
    ellipse(ctx, 0, 0, 17, 12, 0); ctx.fill();
    ellipse(ctx, 17, 4, 14, 8.5, 0.15); ctx.fill();
    ctx.fillStyle = '#b98a5a';
    ellipse(ctx, 26, 1, 4.5, 3, 0.4); ctx.fill(); // nostril
    ctx.strokeStyle = '#7a5636';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, 10);
    ctx.quadraticCurveTo(24, 12, 30, 8);
    ctx.stroke();
    // eye with lashes
    ctx.fillStyle = '#3a2a1c';
    ellipse(ctx, 2, -4, 3.6, 4.4, 0); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ellipse(ctx, 3.2, -5.6, 1.3, 1.6, 0); ctx.fill();
    ctx.strokeStyle = '#3a2a1c';
    ctx.lineWidth = 1.6;
    for (var lash = 0; lash < 3; lash++) {
      ctx.beginPath();
      ctx.moveTo(-1 + lash * 3, -8);
      ctx.lineTo(-3 + lash * 3.4, -12);
      ctx.stroke();
    }
    // ears
    ctx.fillStyle = '#c79a68';
    ellipse(ctx, -11, -11, 5, 8, -0.5); ctx.fill();
    ellipse(ctx, -3, -13, 5, 8, -0.15); ctx.fill();
    ctx.fillStyle = '#e8c4a8';
    ellipse(ctx, -11, -11, 2.4, 4.6, -0.5); ctx.fill();
    // forelock tuft
    ctx.strokeStyle = '#8a6238';
    ctx.lineWidth = 3;
    for (var tuft = -1; tuft <= 1; tuft++) {
      ctx.beginPath();
      ctx.moveTo(4 + tuft * 4, -11);
      ctx.quadraticCurveTo(6 + tuft * 5, -19, 10 + tuft * 6, -20);
      ctx.stroke();
    }
    ctx.restore();
    // red halter + tassel + bell
    ctx.strokeStyle = '#c73e54';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(66, -108);
    ctx.quadraticCurveTo(84, -104, 100, -112);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(72, -118);
    ctx.lineTo(76, -100);
    ctx.stroke();
    ctx.fillStyle = '#e8a13a';
    for (var tas = 0; tas < 4; tas++) ctx.fillRect(70 + tas * 3.4, -100, 2.2, 9);
    var bellSwing = Math.sin(walkPhase * 1.4) * 3;
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(62, -96); ctx.lineTo(62 + bellSwing, -86); ctx.stroke();
    ctx.fillStyle = '#d8a83a';
    ellipse(ctx, 62 + bellSwing, -81, 6, 7, 0); ctx.fill();
    ctx.fillStyle = '#8a6a2a';
    ctx.fillRect(56 + bellSwing, -77, 12, 3);
    ctx.restore();
  }

  function drawPerson(ctx, x, y, hue, walkPhase, isPlayer, dir) {
    var bob = Math.abs(Math.sin(walkPhase)) * 2.5;
    shadow(ctx, x, y + 4, 17, 6);
    ctx.save();
    ctx.translate(x, y - bob);
    // legs
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    var swing = Math.sin(walkPhase) * 8;
    ctx.beginPath();
    ctx.moveTo(0, -20); ctx.lineTo(swing, -2);
    ctx.moveTo(0, -20); ctx.lineTo(-swing, -2);
    ctx.stroke();
    // robe
    ctx.fillStyle = hue;
    ctx.beginPath();
    ctx.moveTo(-11, -16);
    ctx.quadraticCurveTo(-13, -42, -8, -50);
    ctx.lineTo(8, -50);
    ctx.quadraticCurveTo(13, -42, 11, -16);
    ctx.quadraticCurveTo(0, -11, -11, -16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(-11, -34, 22, 4);
    // sash
    ctx.fillStyle = '#e8a13a';
    ctx.fillRect(-10, -28, 20, 4);
    // arms
    ctx.strokeStyle = hue;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-8, -46); ctx.lineTo(-14, -28 + swing * 0.5);
    ctx.moveTo(8, -46); ctx.lineTo(14, -28 - swing * 0.5);
    ctx.stroke();
    // head + hat / headscarf
    ctx.fillStyle = '#eebd94';
    ellipse(ctx, 0, -59, 9, 10, 0);
    ctx.fill();
    ctx.fillStyle = '#3a2a1c';
    ellipse(ctx, (dir || 1) * 3.4, -60, 1.5, 1.9, 0); ctx.fill();
    if (isPlayer) {
      ctx.fillStyle = '#d8b96a';
      ellipse(ctx, 0, -67, 15, 4.5, 0); ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -67, 9, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#b03a48';
      ctx.fillRect(-9, -69, 18, 3.4);
    } else {
      ctx.fillStyle = hue;
      ctx.beginPath();
      ctx.arc(0, -60, 10.5, Math.PI * 0.95, Math.PI * 2.05);
      ctx.quadraticCurveTo(11, -48, 7, -46);
      ctx.lineTo(-7, -46);
      ctx.quadraticCurveTo(-11, -48, -10.5, -60);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSilkBundle(ctx, x, y, time, seed) {
    var bob = Math.sin(time * 0.003 + seed * 2.1) * 4;
    var g = ctx.createRadialGradient(x, y - 14 + bob, 2, x, y - 14 + bob, 40);
    g.addColorStop(0, 'rgba(255,226,160,0.55)');
    g.addColorStop(1, 'rgba(255,226,160,0)');
    ctx.fillStyle = g;
    ellipse(ctx, x, y - 14 + bob, 40, 40, 0);
    ctx.fill();
    shadow(ctx, x, y + 6, 20, 7);
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(-0.12);
    var cols = ['#c73e54', '#2e7f9e', '#e8a13a'];
    for (var i = 0; i < 3; i++) {
      ctx.fillStyle = cols[i];
      rr(ctx, -22 + i * 4, -26 + i * 9, 44 - i * 7, 11, 5);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillRect(-22 + i * 4, -24 + i * 9, 44 - i * 7, 3);
    }
    ctx.restore();
  }

  // ---- sky / atmosphere ---------------------------------------------------
  function drawAtmosphere(ctx, vw, vh, pal, dayT, time, camY) {
    // warm sun glow by day, amber-to-violet wash at dusk
    if (pal.dusk < 0.9) {
      var sunX = vw * (0.15 + dayT * 0.75);
      var sunY = vh * (0.34 - Math.sin(Math.min(dayT / 0.85, 1) * Math.PI) * 0.22);
      var g = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, vw * 0.55);
      var warm = pal.dusk > 0.3 ? '255,150,80' : '255,226,160';
      g.addColorStop(0, 'rgba(' + warm + ',' + (0.34 * (1 - pal.dusk * 0.6)) + ')');
      g.addColorStop(1, 'rgba(' + warm + ',0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, vw, vh);
    }
    if (pal.dusk > 0.05) {
      var vg = ctx.createLinearGradient(0, 0, 0, vh);
      vg.addColorStop(0, 'rgba(58,42,96,' + (0.34 * pal.dusk) + ')');
      vg.addColorStop(0.55, 'rgba(120,60,90,' + (0.16 * pal.dusk) + ')');
      vg.addColorStop(1, 'rgba(30,26,64,' + (0.3 * pal.dusk) + ')');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, vw, vh);
      // stars fade in
      if (pal.dusk > 0.45) {
        ctx.fillStyle = '#ffffff';
        for (var i = 0; i < 90; i++) {
          var sx = (i * 173.3) % vw;
          var sy = (i * 97.7) % (vh * 0.62);
          var tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.0016 + i * 2.3));
          ctx.globalAlpha = (pal.dusk - 0.45) * 1.6 * tw;
          ctx.fillRect(sx, sy, 2.2, 2.2);
        }
        ctx.globalAlpha = 1;
        // crescent moon rising
        var mx = vw * 0.82, my = vh * (0.42 - pal.dusk * 0.24);
        ctx.fillStyle = '#f6ecd0';
        ctx.beginPath(); ctx.arc(mx, my, 26, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(46,40,84,0.92)';
        ctx.beginPath(); ctx.arc(mx + 13, my - 6, 22, 0, Math.PI * 2); ctx.fill();
      }
    }
    // distant snow mountains along the north edge of the world
    drawMountains(ctx, vw, pal, camY || 0);
  }

  function drawMountains(ctx, vw, pal, camY) {
    if (camY > 170) return;
    var layers = [
      { base: 118 - camY, amp: 74, c: 'rgba(122,110,140,0.5)', snow: 'rgba(255,255,255,0.75)', seed: 0 },
      { base: 92 - camY, amp: 54, c: 'rgba(150,124,128,0.55)', snow: 'rgba(255,255,255,0.85)', seed: 40 }
    ];
    layers.forEach(function (layer) {
      ctx.fillStyle = layer.c;
      ctx.beginPath();
      ctx.moveTo(0, layer.base);
      var peaks = [];
      for (var x = 0; x <= vw; x += 90) {
        var h = layer.base - (Math.sin((x + layer.seed) * 0.011) * 0.5 + 0.5) * layer.amp - ((x * 7 + layer.seed) % 23);
        peaks.push([x, h]);
        ctx.lineTo(x, h);
      }
      ctx.lineTo(vw, layer.base);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = layer.snow;
      peaks.forEach(function (p) {
        if (p[1] > layer.base - layer.amp * 0.72) return;
        ctx.beginPath();
        ctx.moveTo(p[0] - 15, p[1] + 17);
        ctx.lineTo(p[0], p[1]);
        ctx.lineTo(p[0] + 15, p[1] + 17);
        ctx.lineTo(p[0] + 6, p[1] + 12);
        ctx.lineTo(p[0], p[1] + 18);
        ctx.lineTo(p[0] - 6, p[1] + 12);
        ctx.closePath();
        ctx.fill();
      });
    });
  }

  // ---- HUD ----------------------------------------------------------------
  function panel(ctx, x, y, w, h) {
    var g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, 'rgba(58,40,28,0.88)');
    g.addColorStop(1, 'rgba(40,28,20,0.88)');
    ctx.fillStyle = g;
    rr(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(242,212,146,0.9)';
    ctx.lineWidth = 2;
    rr(ctx, x, y, w, h, 12);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(242,212,146,0.35)';
    ctx.lineWidth = 1;
    rr(ctx, x + 4, y + 4, w - 8, h - 8, 9);
    ctx.stroke();
  }

  function coinIcon(ctx, x, y) {
    ctx.fillStyle = '#e8b83a';
    ellipse(ctx, x, y, 10, 10, 0); ctx.fill();
    ctx.strokeStyle = '#a87c1e';
    ctx.lineWidth = 2;
    ellipse(ctx, x, y, 10, 10, 0); ctx.stroke();
    ctx.strokeRect(x - 3.4, y - 3.4, 6.8, 6.8);
  }
  function dropIcon(ctx, x, y) {
    ctx.fillStyle = '#4aa8c8';
    ctx.beginPath();
    ctx.moveTo(x, y - 11);
    ctx.quadraticCurveTo(x + 8, y + 1, x + 6, y + 6);
    ctx.quadraticCurveTo(x, y + 12, x - 6, y + 6);
    ctx.quadraticCurveTo(x - 8, y + 1, x, y - 11);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ellipse(ctx, x - 2.5, y + 3, 2, 3.4, 0.3); ctx.fill();
  }
  function bellIcon(ctx, x, y) {
    ctx.fillStyle = '#c9a23a';
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 8);
    ctx.quadraticCurveTo(x - 7, y - 6, x, y - 8);
    ctx.quadraticCurveTo(x + 7, y - 6, x + 8, y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x - 9.5, y + 7, 19, 3.4);
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y - 11, 3.6, 0, Math.PI * 2); ctx.stroke();
  }
  function silkIcon(ctx, x, y) {
    var cols = ['#c73e54', '#2e7f9e', '#e8a13a'];
    for (var i = 0; i < 3; i++) {
      ctx.fillStyle = cols[i];
      rr(ctx, x - 12 + i * 2, y - 8 + i * 6, 24 - i * 4, 6.4, 3);
      ctx.fill();
    }
  }

  function drawHUD(ctx, vw, vh, state) {
    // top-left: quest card with five progress diamonds
    panel(ctx, 18, 18, 348, 104);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f2d492';
    ctx.font = 'bold 15px "Noto Sans CJK SC", sans-serif';
    ctx.fillText('丝路信使 · 任务 ' + Math.min(state.questIdx + 1, 5) + ' / 5', 36, 44);
    for (var i = 0; i < 5; i++) {
      var dx = 268 + i * 19, dy = 38;
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = i < state.questIdx ? '#e8b83a' : (i === state.questIdx ? '#c73e54' : 'rgba(246,231,200,0.3)');
      ctx.fillRect(-6, -6, 12, 12);
      ctx.strokeStyle = 'rgba(242,212,146,0.8)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-6, -6, 12, 12);
      ctx.restore();
    }
    ctx.fillStyle = '#f6e7c8';
    ctx.font = 'bold 21px "Noto Sans CJK SC", sans-serif';
    var quest = W.QUESTS[state.questIdx];
    ctx.fillText(state.finished ? '丝路已通 · 自由漫游' : quest.title, 36, 74);
    ctx.font = '15px "Noto Sans CJK SC", sans-serif';
    ctx.fillStyle = 'rgba(246,231,200,0.85)';
    var hint = state.finished ? '九风塔铃声正为商队引路' : ('前往：' + W.landmarkById(quest.goal).name);
    ctx.fillText(hint, 36, 99);
    if (!state.finished && state.questDist != null) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#f2d492';
      ctx.font = 'bold 16px "Noto Sans CJK SC", sans-serif';
      ctx.fillText(Math.round(state.questDist) + ' 步', 348, 99);
      ctx.textAlign = 'left';
    }

    // top-right: inventory strip
    panel(ctx, vw - 332, 18, 314, 56);
    var items = [
      { icon: coinIcon, val: state.coins },
      { icon: dropIcon, val: state.water },
      { icon: bellIcon, val: state.bellFound && !state.bellHung ? 1 : 0 },
      { icon: silkIcon, val: state.silk + '/12' }
    ];
    items.forEach(function (item, idx) {
      var ix = vw - 332 + 28 + idx * 74;
      item.icon(ctx, ix, 46);
      ctx.fillStyle = '#f6e7c8';
      ctx.font = 'bold 18px "Noto Sans CJK SC", sans-serif';
      ctx.fillText(String(item.val), ix + 16, 53);
    });

    // bottom-left: controls
    panel(ctx, 18, vh - 64, 430, 46);
    ctx.fillStyle = 'rgba(246,231,200,0.92)';
    ctx.font = '15px "Noto Sans CJK SC", sans-serif';
    ctx.fillText('WASD / 方向键 移动 · E 骑乘骆驼 · M 地图 · 空格 对话', 36, vh - 35);

    // discovery counter
    var found = Object.keys(state.discovered).length;
    panel(ctx, vw - 196, vh - 64, 178, 46);
    ctx.fillStyle = '#f6e7c8';
    ctx.font = 'bold 16px "Noto Sans CJK SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('地标 ' + found + ' / 9', vw - 107, vh - 35);
    ctx.textAlign = 'left';

    if (state.toast && state.toast.until > state.now) {
      ctx.font = 'bold 20px "Noto Sans CJK SC", sans-serif';
      var tw = ctx.measureText(state.toast.text).width + 56;
      panel(ctx, (vw - tw) / 2, 96, tw, 52);
      ctx.fillStyle = '#ffe9b8';
      ctx.textAlign = 'center';
      ctx.fillText(state.toast.text, vw / 2, 130);
      ctx.textAlign = 'left';
    }
  }

  function drawMinimap(ctx, vw, state) {
    var mw = 218, mh = 156;
    var mx = vw - mw - 18, my = 88;
    panel(ctx, mx - 6, my - 6, mw + 12, mh + 12);
    ctx.save();
    rr(ctx, mx, my, mw, mh, 8);
    ctx.clip();
    ctx.fillStyle = '#e9cf9f';
    ctx.fillRect(mx, my, mw, mh);
    var sx = mw / W.W, sy = mh / W.H;
    // road
    ctx.strokeStyle = 'rgba(160,116,72,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    W.ROAD.forEach(function (p, i) {
      var px = mx + p[0] * sx, py = my + p[1] * sy;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.stroke();
    // crescent lake blob
    var lake = W.landmarkById('lake');
    crescentPath(ctx, mx + lake.x * sx, my + lake.y * sy, 13);
    ctx.fillStyle = '#3f96b4';
    ctx.fill();
    W.LANDMARKS.forEach(function (lm) {
      var px = mx + lm.x * sx, py = my + lm.y * sy;
      ctx.fillStyle = state.discovered[lm.id] ? lm.tint : 'rgba(120,100,80,0.6)';
      ellipse(ctx, px, py, 4.6, 4.6, 0);
      ctx.fill();
      ctx.strokeStyle = 'rgba(70,50,35,0.8)';
      ctx.lineWidth = 1;
      ellipse(ctx, px, py, 4.6, 4.6, 0);
      ctx.stroke();
    });
    // quest target pulsing ring
    if (!state.finished) {
      var goal = W.landmarkById(W.QUESTS[state.questIdx].goal);
      var gx = mx + goal.x * sx, gy = my + goal.y * sy;
      var pulse = 8 + Math.sin(state.now * 0.006) * 3;
      ctx.strokeStyle = '#c73e54';
      ctx.lineWidth = 2.4;
      ellipse(ctx, gx, gy, pulse, pulse, 0);
      ctx.stroke();
    }
    // player arrow
    var px2 = mx + state.player.x * sx, py2 = my + state.player.y * sy;
    ctx.save();
    ctx.translate(px2, py2);
    ctx.rotate(state.player.angle);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#8a2e2e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(8, 0); ctx.lineTo(-6, -5); ctx.lineTo(-3, 0); ctx.lineTo(-6, 5);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function drawFullMap(ctx, vw, vh, state) {
    ctx.fillStyle = 'rgba(30,22,18,0.72)';
    ctx.fillRect(0, 0, vw, vh);
    var mw = Math.min(vw - 120, 1060), mh = mw * W.H / W.W;
    if (mh > vh - 196) { mh = vh - 196; mw = mh * W.W / W.H; }
    var mx = (vw - mw) / 2, my = (vh - mh) / 2 + 16;
    // parchment
    var g = ctx.createRadialGradient(vw / 2, vh / 2, 80, vw / 2, vh / 2, mw * 0.72);
    g.addColorStop(0, '#f4e3bc');
    g.addColorStop(0.8, '#ecd6a8');
    g.addColorStop(1, '#dfc08c');
    ctx.fillStyle = g;
    rr(ctx, mx - 18, my - 18, mw + 36, mh + 36, 14);
    ctx.fill();
    ctx.strokeStyle = '#8a6a3e';
    ctx.lineWidth = 3;
    rr(ctx, mx - 18, my - 18, mw + 36, mh + 36, 14);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(138,106,62,0.55)';
    ctx.lineWidth = 1.2;
    rr(ctx, mx - 9, my - 9, mw + 18, mh + 18, 10);
    ctx.stroke();

    ctx.save();
    rr(ctx, mx, my, mw, mh, 8);
    ctx.clip();
    var sx = mw / W.W, sy = mh / W.H;
    // dune shading blobs
    W.dunes.forEach(function (d, i) {
      if (i % 3) return;
      ellipse(ctx, mx + d.x * sx, my + d.y * sy, d.r * sx * 1.4, d.r * sy * 0.55, d.a);
      ctx.fillStyle = 'rgba(205,170,115,0.18)';
      ctx.fill();
    });
    // salt + canyon washes
    var salt = W.landmarkById('salt');
    ellipse(ctx, mx + salt.x * sx, my + salt.y * sy, 300 * sx, 190 * sy, 0.2);
    ctx.fillStyle = 'rgba(255,252,244,0.85)';
    ctx.fill();
    var canyon = W.landmarkById('canyon');
    ellipse(ctx, mx + canyon.x * sx, my + canyon.y * sy, 320 * sx, 200 * sy, -0.3);
    ctx.fillStyle = 'rgba(190,100,66,0.4)';
    ctx.fill();
    // road
    ctx.strokeStyle = '#a87448';
    ctx.lineWidth = 4;
    ctx.setLineDash([9, 7]);
    ctx.beginPath();
    W.ROAD.forEach(function (p, i) {
      var px = mx + p[0] * sx, py = my + p[1] * sy;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.setLineDash([]);
    // crescent lake
    var lake = W.landmarkById('lake');
    crescentPath(ctx, mx + lake.x * sx, my + lake.y * sy, 196 * sx);
    ctx.fillStyle = '#3f96b4';
    ctx.fill();
    // landmarks with names
    ctx.textAlign = 'center';
    W.LANDMARKS.forEach(function (lm) {
      var px = mx + lm.x * sx, py = my + lm.y * sy;
      var known = state.discovered[lm.id];
      ctx.fillStyle = known ? lm.tint : 'rgba(140,120,95,0.75)';
      ellipse(ctx, px, py, 9, 9, 0);
      ctx.fill();
      ctx.strokeStyle = '#5a4632';
      ctx.lineWidth = 2;
      ellipse(ctx, px, py, 9, 9, 0);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ellipse(ctx, px - 3, py - 3, 3, 3, 0);
      ctx.fill();
      ctx.font = 'bold 17px "Noto Sans CJK SC", sans-serif';
      var label = known ? lm.name : '？？？';
      var tw = ctx.measureText(label).width + 18;
      ctx.fillStyle = 'rgba(250,240,214,0.92)';
      rr(ctx, px - tw / 2, py + 13, tw, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#5a3a22';
      ctx.fillText(label, px, py + 31);
    });
    // quest ring + player
    if (!state.finished) {
      var goal = W.landmarkById(W.QUESTS[state.questIdx].goal);
      ctx.strokeStyle = '#c73e54';
      ctx.lineWidth = 3;
      ellipse(ctx, mx + goal.x * sx, my + goal.y * sy, 20 + Math.sin(state.now * 0.006) * 4, 20 + Math.sin(state.now * 0.006) * 4, 0);
      ctx.stroke();
    }
    var px2 = mx + state.player.x * sx, py2 = my + state.player.y * sy;
    ctx.save();
    ctx.translate(px2, py2);
    ctx.rotate(state.player.angle);
    ctx.fillStyle = '#c73e54';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, 0); ctx.lineTo(-10, -8); ctx.lineTo(-5, 0); ctx.lineTo(-10, 8);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.restore();

    ctx.fillStyle = '#5a3a22';
    ctx.font = 'bold 30px "Noto Sans CJK SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('丝 路 舆 图', vw / 2, my - 34);
    ctx.font = '15px "Noto Sans CJK SC", sans-serif';
    ctx.fillStyle = 'rgba(90,58,34,0.85)';
    ctx.fillText('按 M 或 Esc 返回大漠', vw / 2, my + mh + 44);
    ctx.textAlign = 'left';
  }

  function drawDialogue(ctx, vw, vh, state) {
    if (!state.dialogue) return;
    var w = Math.min(760, vw - 80), h = 118;
    var x = (vw - w) / 2, y = vh - h - 84;
    panel(ctx, x, y, w, h);
    ctx.fillStyle = '#f2d492';
    ctx.font = 'bold 19px "Noto Sans CJK SC", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(state.dialogue.name, x + 28, y + 38);
    ctx.fillStyle = '#f6e7c8';
    ctx.font = '18px "Noto Sans CJK SC", sans-serif';
    wrapText(ctx, state.dialogue.text, x + 28, y + 70, w - 56, 26);
    ctx.fillStyle = 'rgba(242,212,146,0.8)';
    ctx.font = '14px "Noto Sans CJK SC", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('空格 继续 ▸', x + w - 24, y + h - 16);
    ctx.textAlign = 'left';
  }

  function wrapText(ctx, text, x, y, maxW, lineH) {
    var line = '';
    var cy = y;
    for (var i = 0; i < text.length; i++) {
      var test = line + text[i];
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, cy);
        line = text[i];
        cy += lineH;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, cy);
    return cy;
  }

  function drawStart(ctx, vw, vh, state, time) {
    // title block over the live desert
    var cx = vw / 2;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(40,26,18,0.35)';
    ctx.fillRect(0, 0, vw, vh);
    ctx.font = 'bold 84px "Noto Sans CJK SC", serif';
    ctx.fillStyle = 'rgba(90,50,25,0.55)';
    ctx.fillText('丝路信使', cx + 4, vh * 0.30 + 5);
    var g = ctx.createLinearGradient(0, vh * 0.30 - 80, 0, vh * 0.30 + 12);
    g.addColorStop(0, '#fff3d0');
    g.addColorStop(0.55, '#f2d492');
    g.addColorStop(1, '#d8a84e');
    ctx.fillStyle = g;
    ctx.fillText('丝路信使', cx, vh * 0.30);
    ctx.font = '600 30px Georgia, serif';
    ctx.fillStyle = '#f6e7c8';
    ctx.fillText('S I L K   &   S A N D', cx, vh * 0.30 + 48);
    ctx.font = '19px "Noto Sans CJK SC", sans-serif';
    ctx.fillStyle = 'rgba(246,231,200,0.95)';
    ctx.fillText('骑一匹骆驼，送一封信，点一座烽火，挂一只驼铃。', cx, vh * 0.30 + 92);
    ctx.fillText('九处地标 · 五段旅程 · 一片会呼吸的大漠', cx, vh * 0.30 + 124);
    // blinking prompt
    if (Math.sin(time * 0.004) > -0.25) {
      panel(ctx, cx - 190, vh * 0.30 + 156, 380, 56);
      ctx.fillStyle = '#ffe9b8';
      ctx.font = 'bold 22px "Noto Sans CJK SC", sans-serif';
      ctx.fillText('按 空格 开始送信', cx, vh * 0.30 + 192);
    }
    ctx.font = '15px "Noto Sans CJK SC", sans-serif';
    ctx.fillStyle = 'rgba(246,231,200,0.8)';
    ctx.fillText('WASD 移动 · E 骑乘 · M 地图 · 空格 对话', cx, vh - 42);
    ctx.textAlign = 'left';
  }

  function drawEnding(ctx, vw, vh, state, time) {
    ctx.fillStyle = 'rgba(30,22,34,0.45)';
    ctx.fillRect(0, 0, vw, vh);
    var cx = vw / 2;
    ctx.textAlign = 'center';
    ctx.font = 'bold 62px "Noto Sans CJK SC", serif';
    ctx.fillStyle = '#ffe9b8';
    ctx.fillText('铃声传遍大漠', cx, vh * 0.34);
    ctx.font = '20px "Noto Sans CJK SC", sans-serif';
    ctx.fillStyle = '#f6e7c8';
    ctx.fillText('九风塔上的驼铃随风而鸣，商队循声穿越黄沙。', cx, vh * 0.34 + 52);
    var found = Object.keys(state.discovered).length;
    ctx.fillText('地标 ' + found + ' / 9 · 丝绸包 ' + state.silk + ' / 12 · 金币 ' + state.coins, cx, vh * 0.34 + 92);
    if (Math.sin(time * 0.004) > -0.25) {
      panel(ctx, cx - 210, vh * 0.34 + 124, 420, 56);
      ctx.fillStyle = '#ffe9b8';
      ctx.font = 'bold 21px "Noto Sans CJK SC", sans-serif';
      ctx.fillText('空格 继续漫游 · R 重新开始', cx, vh * 0.34 + 160);
    }
    ctx.textAlign = 'left';
  }

  window.Render = {
    palette: palette,
    drawTerrain: drawTerrain,
    drawLandmark: drawLandmark,
    drawCamel: drawCamel,
    drawPerson: drawPerson,
    drawSilkBundle: drawSilkBundle,
    drawAtmosphere: drawAtmosphere,
    drawHUD: drawHUD,
    drawMinimap: drawMinimap,
    drawFullMap: drawFullMap,
    drawDialogue: drawDialogue,
    drawStart: drawStart,
    drawEnding: drawEnding,
    crescentPath: crescentPath,
    clamp: clamp
  };
})();
