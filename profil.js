/* profil.js: Profil sebagai halaman penuh (bukan pop-up).
   - 3 tab: Akun, Menara, Crane. Tab terakhir yang dibuka diingat.
   - Tombol Kembali, tombol Esc, dan tombol "back" HP/browser menutup halaman.
   - Kartu identitas (pratinjau menara + crane) selalu terlihat dan menampilkan pilihan yang sedang dipakai.
   Dimuat paling akhir: menimpa window.openProfile dari script.js. ID elemen tetap sama, jadi akun.js dan crane.js tidak perlu diubah. */
(function () {
  const g = id => document.getElementById(id);
  const pg = g("pProf");
  if (!pg) return;
  const TK = "mnPgTab", TABS = ["akun", "menara", "crane"];
  let open = false, lastFocus = null, svT = 0;

  const getTab = () => { try { const t = sessionStorage.getItem(TK); if (TABS.includes(t)) return t } catch (e) {} return "menara" };

  function tab(p, focus) {
    if (!TABS.includes(p)) p = "menara";
    try { sessionStorage.setItem(TK, p) } catch (e) {}
    g("pgTabs").querySelectorAll("button").forEach(b => {
      const on = b.dataset.p === p;
      b.classList.toggle("on", on); b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    g("pgTabs").style.setProperty("--i", TABS.indexOf(p));
    pg.querySelectorAll(".pgp").forEach(x => x.classList.toggle("on", x.dataset.p === p));
    const m = pg.querySelector(".pgm"); if (m && m.scrollTop > 0) m.scrollTop = 0;
    if (window.innerWidth < 700) { const t = g("pgTabs"); if (t.getBoundingClientRect().top < 0) t.scrollIntoView({ block: "start" }) }
  }

  /* label "sedang dipakai" di kartu identitas */
  function now() {
    const sk = pg.querySelector("#pfSk .skc.on b"), cs = pg.querySelector("#pfCs button.on b");
    if (!g("pgNow")) return;
    g("pgNow").innerHTML =
      '<span><small>Menara</small><b>' + (sk ? sk.textContent : "Klasik") + '</b></span>' +
      '<span><small>Crane</small><b>' + (cs ? cs.textContent : "Crane Klasik") + '</b></span>';
  }
  function saved() {
    const s = g("pgSv"); if (!s) return; s.textContent = "✓ Tersimpan"; s.classList.add("ok");
    clearTimeout(svT); svT = setTimeout(() => { s.textContent = "Tersimpan otomatis"; s.classList.remove("ok") }, 1600);
  }
  function pop() {
    const t = g("pfTw"); if (!t || !t.animate) return;
    try { t.animate([{ transform: "scale(.94)" }, { transform: "scale(1.04)" }, { transform: "scale(1)" }], { duration: 380, easing: "cubic-bezier(.2,1.4,.4,1)" }) } catch (e) {}
  }

  function show() {
    if (open) { return }
    open = true; lastFocus = document.activeElement;
    pg.classList.remove("hide"); pg.classList.remove("out");
    document.body.classList.add("pgon");
    tab(getTab());
    setTimeout(now, 120);
    try { if (!history.state || history.state.tt !== "prof") history.pushState({ tt: "prof" }, "", "#profil") } catch (e) {}
    setTimeout(() => { const b = g("pgBack"); if (b) b.focus({ preventScroll: true }) }, 60);
  }
  function hide(fromPop) {
    if (!open) return;
    open = false;
    if (!fromPop) { try { if (history.state && history.state.tt === "prof") { history.back(); } } catch (e) {} }
    pg.classList.add("out");
    setTimeout(() => { if (!open) { pg.classList.add("hide"); pg.classList.remove("out") } }, 220);
    document.body.classList.remove("pgon");
    try { if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }) } catch (e) {}
    try { SFX.choose() } catch (e) {}
  }

  window.openProfile = show;
  window.closeProfile = () => hide(false);

  /* kalau halaman dimuat ulang saat di #profil, bersihkan alamatnya */
  try { if (location.hash === "#profil") history.replaceState(null, "", location.pathname + location.search) } catch (e) {}
  addEventListener("popstate", () => { if (open) hide(true) });
  addEventListener("keydown", e => {
    if (!open) return;
    if (e.key === "Escape") { const m = g("mdl"); if (m && !m.classList.contains("hide")) return; e.preventDefault(); hide(false) }
  });

  g("pgBack").onclick = () => hide(false);
  g("pgTabs").onclick = e => { const b = e.target.closest("button"); if (b) { tab(b.dataset.p); try { SFX.choose() } catch (x) {} } };
  /* panah kiri/kanan untuk pindah tab (aksesibilitas) */
  g("pgTabs").onkeydown = e => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const i = TABS.indexOf(getTab()), n = (i + (e.key === "ArrowRight" ? 1 : 2)) % 3;
    e.preventDefault(); tab(TABS[n], true);
  };
  pg.addEventListener("click", e => {
    const nx = e.target.closest(".pgnext");
    if (nx) { if (nx.dataset.go === "close") hide(false); else tab(nx.dataset.go); return }
    if (e.target.closest("#pfSk .skc, #pfCs button, #pfSw button")) { setTimeout(() => { now(); saved(); pop() }, 100) }
  });
  g("pfNmB").addEventListener("click", () => setTimeout(() => { if (g("pfMsg").classList.contains("ok")) saved() }, 50));
})();