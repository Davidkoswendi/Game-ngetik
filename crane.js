/* crane.js: pilihan skin crane (mesin pembuat menara) di Profil.
   Terpisah dari skin menara: disimpan di me.cs, dikirim ke pemain lain lewat push({cs}), dipasang sebagai data-cs di .tw (script.js).
   Pratinjau: (1) crane muncul di belakang menara pada kartu profil (#pfTw), (2) 6 kartu pilihan dengan mini menara.
   Gaya visual ada di crane.css. */
(function () {
  const KEY = "mnCs";
  const SK = [
    { n: "Crane Klasik", d: "Kuning standar" },
    { n: "Derek Istana", d: "Emas dan benteng" },
    { n: "Tiang Kuil Kuno", d: "Batu dan rune" },
    { n: "Tiang Dewa", d: "Marmer bercahaya" },
    { n: "Derek Laut", d: "Kuningan dan karang" },
    { n: "Menara Es", d: "Kristal beku" }
  ];
  let cur = 0;
  const get = () => { try { return (+localStorage.getItem(KEY) || 0) % 6 } catch (e) { return 0 } };
  const save = v => { try { localStorage.setItem(KEY, v) } catch (e) {} };
  const mine = () => {
    try {
      const col = typeof COL !== "undefined" ? COL[(me.av | 0) % 6] : "#ff7a30";
      return { c: col || "#ff7a30", sk: ((me.ts | 0) % 6 + 6) % 6 };
    } catch (e) { return { c: "#ff7a30", sk: 0 } }
  };
  const CR = '<div class="mast"></div><div class="bs"></div><div class="jib"></div><div class="hook"><div class="rope" style="height:%Hpx"></div></div>';

  /* kartu: crane + mini menara (pakai warna dan skin menara milikmu supaya terlihat serasi) */
  const prev = (i, m) => '<span class="cpv"><div class="tw" data-cs="' + i + '" data-sk="' + m.sk + '" style="--c:' + m.c + '">' +
    CR.replace("%H", "8") +
    '<div class="stack"><div class="fl"><s></s><s></s><s></s></div><div class="fl"><s></s><s></s><s></s></div><div class="fl"><s></s><s></s><s></s></div><div class="rw"><i class="roof"></i></div></div></div></span>';

  function apply(v) {
    try { if (typeof push === "function") push({ cs: v }); else if (typeof me !== "undefined") me.cs = v } catch (e) {}
  }
  function pvCrane() {
    const pv = document.getElementById("pfTw");
    if (!pv) return;
    let c = pv.querySelector(":scope>.pfcr");
    if (!c) {
      c = document.createElement("div");
      c.className = "pfcr";
      c.innerHTML = CR.replace("%H", "6");
      pv.insertBefore(c, pv.firstChild);
    }
    if (c.dataset.cs !== String(cur)) c.dataset.cs = cur;
  }
  function cards() {
    const box = document.getElementById("pfCs");
    if (!box) return;
    const m = mine();
    box.innerHTML = SK.map((s, i) => '<button type="button" data-cs="' + i + '" aria-label="' + s.n + '" aria-pressed="' + (i === cur) + '" class="' + (i === cur ? "on" : "") + '">' + prev(i, m) + "<b>" + s.n + "</b><small>" + s.d + "</small></button>").join("");
  }
  function init() {
    const box = document.getElementById("pfCs"), pv = document.getElementById("pfTw");
    if (!box) return;
    cur = get(); apply(cur); cards(); pvCrane();
    /* akun.js menggambar ulang menara di #pfTw: pasang kembali crane kalau terhapus */
    if (pv && window.MutationObserver) new MutationObserver(() => { if (!pv.querySelector(":scope>.pfcr")) pvCrane() }).observe(pv, { childList: true });
    box.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      cur = +b.dataset.cs; save(cur); apply(cur); pvCrane();
      box.querySelectorAll("button").forEach(x => { const on = +x.dataset.cs === cur; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on) });
    });
    /* warna / skin menara bisa berubah dari bagian lain di profil: segarkan pratinjau kartu */
    const pp = document.getElementById("pProf"), bp = document.getElementById("bProf");
    const re = () => setTimeout(() => { cards(); pvCrane() }, 80);
    if (pp) pp.addEventListener("click", e => { if (!e.target.closest("#pfCs")) re() });
    if (bp) bp.addEventListener("click", re);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();