/* skinfx.js: efek percikan khusus tiap skin menara, muncul setiap ada lantai yang mendarat.
   Dipanggil dari landed() di script.js dan dari kartu skin di Profil (akun.js). Gaya visual ada di skin.css (.sfx). */
(function () {
  const MQ = !!(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches);
  const R = (a, b) => a + Math.random() * (b - a), S = () => Math.random() < .5 ? -1 : 1;
  const GOLD = "#ffd45c", Z = 1.35; /* pengali ukuran dan jarak sebar */

  /* lintasan melengkung (lempar + gravitasi), dipecah jadi titik-titik supaya geraknya mulus */
  function arc(vx, vy, g, rot, s0, s1, hold, wob) {
    const kf = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      kf.push({
        transform: "translate(" + ((vx * u + (wob ? Math.sin(u * Math.PI * 2.4) * wob : 0)) * Z) + "px," + ((vy * u + g * u * u) * Z) + "px) rotate(" + rot * u + "deg) scale(" + (s0 + (s1 - s0) * u) + ")",
        opacity: u < hold ? 1 : Math.max(0, 1 - (u - hold) / (1 - hold)), offset: u
      });
    }
    return kf;
  }

  window.skinFx = function (t, f, mine) {
    try {
      if (!t || !t.el || !f || !f.isConnected) return;
      const P = typeof ST !== "undefined" ? ST : {};
      if (P.vl && !mine) return;
      if ((t._sf || 0) > 90) return;
      const sk = (+t.el.dataset.sk || 0) % 6;
      const K = (P.vl ? .25 : P.lite ? .5 : P.hq ? 1.8 : P.mq ? 1 : 1.3) * (mine ? 1 : .55) * (MQ ? .4 : 1);
      const N = n => Math.max(1, Math.round(n * K));
      const r = f.getBoundingClientRect(), b = t.el.getBoundingClientRect();
      const z = (b.width / (t.el.offsetWidth || b.width)) || 1; /* koreksi saat kamera zoom out */
      const L = (r.left - b.left) / z, T = (r.top - b.top) / z, W = r.width / z, H = Math.max(8, r.height / z), CX = L + W / 2, MY = T + H / 2;
      let c = ""; try { c = getComputedStyle(t.el).getPropertyValue("--c").trim() } catch (e) {}
      c = c || "#ffb347";

      const E = (cls, x, y, w, h, col, txt) => {
        h = (h || w) * Z; w *= Z;
        const e = document.createElement("i"), s = e.style;
        e.className = "sfx " + cls;
        s.left = (x - w / 2) + "px"; s.top = (y - h / 2) + "px"; s.width = w + "px"; s.height = h + "px";
        if (col) s.setProperty("--k", col);
        t.el.appendChild(e); t._sf = (t._sf || 0) + 1;
        return e;
      };
      const A = (e, kf, dur, delay, ease) => {
        const a = e.animate(kf, { duration: dur, delay: delay || 0, easing: ease || "ease-out", fill: "both" });
        a.onfinish = () => { e.remove(); t._sf-- };
        return a;
      };
      const ring = (col, sc, dur, delay, ww, hh) => A(E("ring", CX, T + 2, ww || W * .7, hh || H * .5, col),
        [{ transform: "scale(.3)", opacity: .95 }, { transform: "scale(" + sc + ")", opacity: 0 }], dur, delay);
      const glow = (col, dur, delay) => A(E("glow", CX, T + 2, W * 1.2, 11, col),
        [{ transform: "scaleX(.2)", opacity: 1 }, { transform: "scaleX(1.15)", opacity: 0 }], dur || 520, delay);
      const puff = (x, col, dx, dur, w) => A(E("puff", x, T + H - 2, w || R(18, 26), (w || 22) * .75, col),
        [{ transform: "translate(0,0) scale(.4)", opacity: .85 }, { transform: "translate(" + dx + "px,-6px) scale(1.7)", opacity: 0 }], dur || 650);
      const twinkle = (x, y, sz, col, dur, delay, ch) => A(E("star", x, y, sz, sz, col, ch || "✦"),
        [{ transform: "scale(0) rotate(0deg)", opacity: 0 }, { transform: "scale(1.2) rotate(45deg)", opacity: 1, offset: .4 }, { transform: "scale(0) rotate(90deg)", opacity: 0 }], dur, delay);

      /* kilatan di lantai yang baru mendarat */
      if (!P.lite) { try { f.animate([{ filter: "brightness(1.7) saturate(1.2)" }, { filter: "none" }], { duration: 520, easing: "ease-out" }) } catch (e) {} }

      if (sk === 0) {
        /* Klasik: kepulan debu dan percikan warna menara */
        puff(L + 4, "rgba(255,255,255,.75)", -R(14, 22)); puff(L + W - 4, "rgba(255,255,255,.75)", R(14, 22));
        for (let i = 0; i < N(9); i++) A(E("dot", L + R(0, W), T + 2, R(5, 8), 0, c), arc(S() * R(8, 36), -R(26, 56), 110, 0, 1, .3, .55), R(600, 850), 0, "linear");
        glow("#fff", 420);
      } else if (sk === 1) {
        /* Istana Kerajaan: cincin emas, air mancur percikan, kilau bintang, kelopak mawar */
        ring(GOLD, 2.4, 700, 0); ring("#fff3b0", 1.8, 560, 90);
        for (let i = 0; i < N(14); i++) { const sd = i % 2 ? 1 : -1; A(E("dot", sd > 0 ? L + W - 3 : L + 3, T + H * .4, R(4, 8), 0, GOLD), arc(sd * R(6, 34), -R(50, 92), 120, 0, 1, .25, .6), R(800, 1150), R(0, 90), "linear") }
        for (let i = 0; i < N(5); i++) twinkle(L + R(.1, .9) * W, T + R(0, H), R(9, 14), "#fff6c0", R(450, 650), R(0, 260));
        for (let i = 0; i < N(5); i++) { const w = R(6, 9); A(E("feather", CX + R(-W / 3, W / 3), T + 2, w, w * .65, "#e8506a"), arc(R(-34, 34), -R(18, 44), 60, R(-300, 300), 1, .8, .45, 10), R(1300, 1700), R(0, 120), "linear") }
        glow("#ffe9a0", 500);
      } else if (sk === 2) {
        /* Kuil Kuno: serpihan batu, debu, rune hijau naik, cahaya hijau menyapu lantai */
        for (let i = 0; i < N(7); i++) { const w = R(3, 6); A(E("chunk", CX + R(-W / 2, W / 2), T + 2, w, w), arc(S() * R(10, 36), -R(20, 50), 130, S() * R(100, 300), 1, .9, .6), R(700, 900), 0, "linear") }
        puff(L + 4, "rgba(190,185,160,.8)", -R(12, 20), 700); puff(L + W - 4, "rgba(190,185,160,.8)", R(12, 20), 700);
        [.25, .5, .75].forEach((x, i) => { if (i >= N(3)) return; const rise = R(30, 46);
          A(E("rune", L + W * x, MY, R(8, 11), 0, "#5ef2c2"), [{ transform: "translateY(0) rotate(45deg) scale(.5)", opacity: 0 }, { transform: "translateY(-12px) rotate(90deg) scale(1)", opacity: 1, offset: .3 }, { transform: "translateY(-" + rise + "px) rotate(135deg) scale(.7)", opacity: 0 }], R(800, 1000), i * 70) });
        glow("#4dffc0", 560);
      } else if (sk === 3) {
        /* Menara Dewa: sinar cahaya dari langit, cincin halo emas, bulu putih melayang, bintang berkilau */
        A(E("beam", CX, T - 62, W * .8, 130), [{ transform: "scaleX(.4)", opacity: 0 }, { transform: "scaleX(1)", opacity: .95, offset: .28 }, { transform: "scaleX(.7)", opacity: 0 }], 760);
        ring(GOLD, 2.4, 760, 0); ring("#fff6c0", 2, 700, 140);
        for (let i = 0; i < N(7); i++) A(E("feather", CX + R(-W / 2, W / 2), T + R(0, H), R(8, 12), R(3.5, 5), "#cfe3ff"), arc(R(-36, 36), -R(20, 46), 50, R(-220, 220), 1, .7, .5, R(6, 12)), R(1500, 1900), R(0, 150), "linear");
        const cs = ["#fff3b0", "#ffffff", "#bfe0ff"];
        for (let i = 0; i < N(8); i++) A(E("star", CX + R(-W / 2, W / 2), T + R(0, H), R(7, 12), 0, cs[i % 3], "✦"), arc(R(-40, 40), -R(24, 58), 45, R(-90, 90), 1, .2, .55), R(800, 1000), R(0, 120), "linear");
        glow("#fff0a8", 600);
      } else if (sk === 4) {
        /* Kuil Bawah Laut: riak air, percikan tetes air, gelembung naik berliku */
        ring("#7ff7ff", 2.1, 800, 0, W * .8, H * .4); ring("#b8fbff", 1.6, 700, 130, W * .8, H * .4);
        for (let i = 0; i < N(10); i++) { const w = R(3, 5); A(E("drop", CX + R(-W / 2, W / 2), T + 2, w, w * 1.3, "#8feaff"), arc(R(-34, 34), -R(46, 86), 150, 0, 1, .8, .6), R(700, 950), 0, "linear") }
        for (let i = 0; i < N(8); i++) A(E("bub", L + R(.05, .95) * W, MY + R(-H / 3, H / 3), R(5, 11)), arc(R(-6, 6), -R(34, 72), 0, 0, .6, 1.1, .55, R(4, 8)), R(1100, 1500), R(0, 200), "linear");
        glow("#6af5ff", 560); glow("#ff9aef", 520, 120);
      } else if (sk === 5) {
        /* Kuil Es: cincin es, pecahan kristal beterbangan, kepulan salju, kilau butir es */
        ring("#bff0ff", 2.3, 600, 0); ring("#ffffff", 1.7, 520, 80);
        for (let i = 0; i < N(9); i++) { const w = R(5, 10); A(E("shard", CX + R(-W / 2, W / 2), T + R(0, H * .5), w, w * R(1, 1.5), "#a8e4ff"), arc(S() * R(14, 48), -R(30, 72), 140, S() * R(120, 520), 1, .5, .65), R(750, 950), 0, "linear") }
        for (let i = 0; i < N(4); i++) A(E("puff", CX + R(-W / 2, W / 2), T, R(14, 22), R(10, 16), "rgba(255,255,255,.85)"), [{ transform: "translate(0,0) scale(.4)", opacity: .85 }, { transform: "translate(" + R(-14, 14) + "px,-14px) scale(1.8)", opacity: 0 }], 900);
        for (let i = 0; i < N(5); i++) A(E("star", CX + R(-W / 2, W / 2), T + R(0, H), R(8, 13), 0, i % 2 ? "#d9f6ff" : "#c8b8ff", i % 2 ? "✧" : "✦"), arc(R(-24, 24), -R(30, 62), -8, 180, .7, 1.1, .5, 8), R(1300, 1700), R(0, 150), "linear");
        glow("#bfeaff", 560);
      }
    } catch (e) {}
  };
})();