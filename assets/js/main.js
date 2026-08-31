/* ============================================================
   HOME PIZZA — LOGIKA

   1. Pomoćne funkcije
   2. Kontakt podaci u HTML
   3. Navigacija
   4. Početna: točak, izdvojeno, sastojci
   5. Strana menija: kategorije i pretraga
   6. Pokret na skrol
   7. Dubina na skrol
   8. Glatki skrol
   9. Uvod heroa
  10. Kako nastaje
  11. Brojači
   ============================================================ */

(function () {
  "use strict";

  /* ---------- 1. POMOĆNE ---------- */
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const cena = (n) => n.toLocaleString("sr-RS");

  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])
    );

  /** Uklanja kvačice: "cevapi" nalazi "ćevapi" */
  function normL(s) {
    return String(s)
      .toLowerCase()
      .replace(/[čć]/g, "c")
      .replace(/š/g, "s")
      .replace(/ž/g, "z")
      .replace(/đ/g, "d");
  }
  const norm = (s) => normL(s).replace(/dj/g, "d");

  /** Pretvara naziv jela u oznaku za adresu: "Home Wings" → "home-wings" */
  const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  /** Boji pronađeni deo unutar naziva */
  function istakni(tekst, pojam) {
    const t = normL(tekst);
    const p = normL(pojam);
    const i = p ? t.indexOf(p) : -1;
    if (i < 0) return esc(tekst);
    return (
      esc(tekst.slice(0, i)) +
      `<mark class="pogodak">${esc(tekst.slice(i, i + p.length))}</mark>` +
      esc(tekst.slice(i + p.length))
    );
  }

  /** Tačka na kružnici; 0° = desno, ugao raste u smeru kazaljke */
  function tacka(cx, cy, r, ugao) {
    const a = (ugao * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  }

  /** Pronalazi artikal u MENI po kategoriji i nazivu */
  function nadji(idKat, naziv) {
    const kat = MENI.find((k) => k.id === idKat);
    if (!kat) return null;
    const st = kat.stavke.find((s) => s.naziv === naziv);
    return st ? { stavka: st, kat } : null;
  }

  /** Slika artikla ili placeholder blok */
  function slikaHTML(stavka, oznaka) {
    return stavka.slika
      ? `<img src="${esc(stavka.slika)}" alt="${esc(stavka.naziv)}" loading="lazy">`
      : `<div class="plh" data-label="${esc(oznaka)}"></div>`;
  }

  /* ---------- 2. KONTAKT ----------
     Sve vrednosti dolaze iz objekta KONTAKT u podaci.js.
     HTML nosi samo data- atribute. */
  function kontakt() {
    if (typeof KONTAKT === "undefined") return;

    const upisi = (sel, v) => $$(sel).forEach((el) => { el.textContent = v; });
    const veza  = (sel, v) => $$(sel).forEach((el) => { el.setAttribute("href", v); });

    veza("[data-tel-link]", KONTAKT.telefonLink);
    upisi("[data-tel-tekst]", KONTAKT.telefon);

    veza("[data-mob-link]", KONTAKT.mobilniLink);
    upisi("[data-mob-tekst]", KONTAKT.mobilni);

    upisi("[data-mejl]", KONTAKT.mejl);
    upisi("[data-adresa]", KONTAKT.adresa);
    upisi("[data-grad]", KONTAKT.grad);

    veza("[data-ig-link]", KONTAKT.instagramLink);
    upisi("[data-ig-tekst]", KONTAKT.instagram);

    veza("[data-fb-link]", KONTAKT.facebookLink);
    upisi("[data-fb-tekst]", KONTAKT.facebook);

    upisi("[data-radno-pun]", KONTAKT.radniDani + " " + KONTAKT.radnoVreme);

    const g = $("#godina");
    if (g) g.textContent = new Date().getFullYear();
  }

  /* ---------- 2b. ŽIVO RADNO VREME ----------
     Natpis koji zna koliko je sati. Umesto "svaki dan 13—01" piše da li je
     kuhinja otvorena sada i, ako jeste, kad bi porudžbina stigla na vrata.

     Ovo je jedini deo sajta koji se menja bez ijedne akcije korisnika, i
     zato nosi neproporcionalno mnogo: strana odmah deluje kao da je neko
     iza nje, a ne kao odštampana brošura.                                */

  /** Dvocifreno, sa vodećom nulom: 9 → "09" */
  const dvocifreno = (n) => String(n).padStart(2, "0");

  /**
     Da li je kuhinja otvorena u datom trenutku.
     Radno vreme prelazi ponoć (13:00—01:00), pa je sat zatvaranja manji od
     sata otvaranja — tada važi "posle otvaranja ILI pre zatvaranja",
     umesto uobičajenog "između".
   */
  function otvorenoSada(sad) {
    const h = sad.getHours();
    const o = KONTAKT.otvaraSe, z = KONTAKT.zatvaraSe;
    return z < o ? (h >= o || h < z) : (h >= o && h < z);
  }

  /**
   * Koliko minuta ima od "sada" do prvog narednog pogađanja datog sata.
   * Sat zatvaranja je posle ponoći, pa razlika ume da pređe u sutrašnji dan —
   * ostatak pri deljenju sa 24h to rešava bez računanja datuma.
   */
  function minutaDo(sad, cilj) {
    const sada = sad.getHours() * 60 + sad.getMinutes();
    const doCilja = cilj * 60;
    return ((doCilja - sada) % 1440 + 1440) % 1440;
  }

  /** 195 -> "3h 15min", 60 -> "1h", 45 -> "45min" */
  function trajanje(min) {
    const h = Math.floor(min / 60), m = min % 60;
    if (!h) return m + "min";
    return m ? h + "h " + m + "min" : h + "h";
  }

  function zivoRadnoVreme() {
    if (typeof KONTAKT === "undefined" || KONTAKT.otvaraSe == null) return;
    const polja = $$("[data-radno-zivo]");
    if (!polja.length) return;

    /* Koliko unapred odbrojavanje ima smisla. Kad do otvaranja ima devet
       sati, "za 9h 12min" ne govori ništa korisno — sat otvaranja je tada
       jasniji podatak. Blizu otvaranja je obrnuto. */
    const PRAG_ODBROJAVANJA = 180;

    function osvezi() {
      const sad = new Date();
      const otvoreno = otvorenoSada(sad);
      let tekst;

      if (otvoreno) {
        // dok se radi, uvek stoji koliko još — to je podatak zbog kog se i gleda
        tekst = "Otvoreno · još " + trajanje(minutaDo(sad, KONTAKT.zatvaraSe));
      } else {
        const doOtvaranja = minutaDo(sad, KONTAKT.otvaraSe);
        tekst = doOtvaranja <= PRAG_ODBROJAVANJA
          ? "Zatvoreno · otvaramo za " + trajanje(doOtvaranja)
          : "Zatvoreno · otvaramo u " + dvocifreno(KONTAKT.otvaraSe) + ":00";
      }

      polja.forEach((el) => {
        el.textContent = tekst;
        el.classList.toggle("zivo--otvoreno", otvoreno);
        el.classList.toggle("zivo--zatvoreno", !otvoreno);
      });
    }

    osvezi();
    // minut je najsitniji korak koji natpis prikazuje, pa gušće nema smisla
    setInterval(osvezi, 60000);
  }

  /* ---------- 2c. MAPA U FUTERU ----------
     Mapa se ne učitava sa stranom nego tek kad futer uđe u kadar.

     Razlog je cena: <iframe> sa mapom povlači svoje skripte i pločice i
     najteži je pojedinačni deo strane — a stoji na dnu, koje veliki deo
     posetilaca nikad ne otvori. Ovako ga plaćaju samo oni koji dođu do njega.

     Koristi se OpenStreetMap, ne Google: bez ključa, bez kolačića i bez
     pitanja o pristanku, uz isti posao za ovu namenu.                    */
  function mapaUFuteru() {
    if (typeof KONTAKT === "undefined" || KONTAKT.gpsSirina == null) return;

    const okvir = $("[data-mapa]");
    const veza = $("[data-mapa-veza]");
    const sirina = KONTAKT.gpsSirina, duzina = KONTAKT.gpsDuzina;

    // veza radi odmah — ona ništa ne košta
    if (veza) {
      veza.href = "https://www.openstreetmap.org/?mlat=" + sirina +
                  "&mlon=" + duzina + "#map=17/" + sirina + "/" + duzina;
      veza.setAttribute("aria-label",
        "Otvori lokaciju " + (KONTAKT.adresa || "") + " u mapama, u novoj kartici");
    }

    if (!okvir) return;

    let ubacena = false;
    function ubaci() {
      if (ubacena) return;
      ubacena = true;

      // uzak isečak oko tačke; veći bbox bi dao pregled grada umesto ulice
      const o = 0.006;
      const bbox = [duzina - o, sirina - o / 2, duzina + o, sirina + o / 2].join(",");

      const okno = document.createElement("iframe");
      okno.src = "https://www.openstreetmap.org/export/embed.html?bbox=" +
                 bbox + "&layer=mapnik&marker=" + sirina + "," + duzina;
      okno.loading = "lazy";
      okno.title = "Mapa: " + (KONTAKT.adresa || "") + ", " + (KONTAKT.grad || "");
      okno.setAttribute("aria-label", okno.title);
      okno.addEventListener("load", () => okvir.classList.add("mapa--spremna"));
      okvir.appendChild(okno);
    }

    /* Kad ScrollTrigger-a nema (ili je futer već na ekranu), mapa se ubacuje
       odmah — bolje je učitati je nego je nikad ne prikazati. */
    if (typeof ScrollTrigger === "undefined") { ubaci(); return; }

    ScrollTrigger.create({
      trigger: okvir,
      start: "top bottom+=200",   // malo pre nego što uđe, da stigne da se iscrta
      once: true,
      onEnter: ubaci,
    });
  }

  /* ---------- 3. NAVIGACIJA ----------
     Sva sidra na strani idu kroz jednu funkciju. Razlog: ScrollSmoother
     pomera sadržaj transformom, pa nativni skok na #hash računa pogrešnu
     visinu — što je strana bliže dnu, to je promašaj veći, a na samom dnu
     link deluje kao da uopšte ne radi. Zato se klik presreće i skrol se
     traži od smoothera, koji jedini zna gde je šta stvarno.              */

  /** Živi primerak ScrollSmoother-a; postavlja ga glatkoSkrol(). */
  let glatki = null;

  /** Trenutni položaj skrola — iz smoothera kad ga ima, inače iz prozora */
  const gdeSmo = () => (glatki ? glatki.scrollTop() : window.scrollY);

  /**
   * Poziva `sta` na svaku promenu položaja skrola.
   *
   * Uz ScrollSmoother window "scroll" nije pouzdan izvor: smoother pomera
   * sadržaj transformom i sam vodi svoj tik, pa programski skrol (klik na
   * sidro, povratak na vrh) ume da se dogodi bez ijednog scroll događaja.
   * ScrollTrigger osmatra isti tik kao i smoother, pa hvata baš sve.
   */
  function pratiSkrol(sta) {
    sta();
    if (typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.create({ start: 0, end: "max", onUpdate: sta, onRefresh: sta });
    }
    // rezerva kad ScrollTrigger-a nema, i za promenu veličine prozora
    window.addEventListener("scroll", sta, { passive: true });
    window.addEventListener("resize", sta);
  }

  /** Koliko piksela iznad cilja ostaviti da fiksni header ne pokrije naslov */
  function odmakHedera() {
    const h = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue("--header-h"), 10
    ) || 76;
    return h + 14;
  }

  /* Dok skrol vodi kod — povratak na vrh, klik na logo, skok na sidro —
     zakucana sekcija ne prati korake.

     Ranije je ovde stajala provera koja je u takvim slučajevima pravila
     trenutan skok umesto glatkog, da sekcija ne bi premotala svoje korake.
     To je rešavalo premotavanje, ali je povratak sa dna činilo grubim: umesto
     mekog klizanja strana bi zatreperila u mestu i promenila korak.

     Sada je obrnuto: skrol je uvek gladak, a sekcija se za to vreme prosto
     ne osvrće. Kad se skrol smiri, korak se uskladi sa novim položajem. */
  let vodiKod = false;
  let vodiTajmer = 0;

  /** Najavljuje programski skrol i sam ga zaključuje kad se strana smiri */
  function najaviSkok() {
    vodiKod = true;
    clearInterval(vodiTajmer);

    let prethodna = null;
    let tikova = 0;
    vodiTajmer = setInterval(() => {
      const y = gdeSmo();
      const stao = prethodna !== null && Math.abs(y - prethodna) < 1;

      // gornja granica postoji da zastavica ne ostane visiti ako se skrol
      // iz nekog razloga nikad ne umiri
      if (stao || ++tikova > 40) {
        clearInterval(vodiTajmer);
        vodiKod = false;
        if (typeof ScrollTrigger !== "undefined") ScrollTrigger.update();
        return;
      }
      prethodna = y;
    }, 80);
  }

  /**
   * Skroluje do elementa, bez obzira da li glatki skrol postoji.
   * @param {Element} el    cilj
   * @param {boolean} odmah preskoči animaciju (npr. otvaranje sa #hash u adresi)
   */
  function skrolujDo(el, odmah) {
    if (!el) return false;

    najaviSkok();

    if (glatki) {
      // treći argument je isti zapis kao ScrollTrigger start:
      // "vrh cilja poravnaj na toliko piksela od vrha ekrana"
      glatki.scrollTo(el, !odmah, "top " + odmakHedera() + "px");
      return true;
    }

    const y = el.getBoundingClientRect().top + window.scrollY - odmakHedera();
    window.scrollTo({ top: Math.max(0, y), behavior: odmah ? "auto" : "smooth" });
    return true;
  }

  /** Vraća element za #hash, ili null ako ga na ovoj strani nema */
  function ciljHesa(hes) {
    const id = String(hes || "").replace(/^#/, "");
    if (!id) return null;
    try { return document.getElementById(decodeURIComponent(id)); }
    catch (e) { return document.getElementById(id); }
  }

  /** Da li veza vodi na ovu istu stranu (pa je u pitanju sidro, ne odlazak) */
  function istaStrana(a) {
    // "/putanja/index.html" i "/putanja/" su ista strana
    const kraj = new RegExp("/(index\\.html)?$");
    const ovde = location.pathname.replace(kraj, "/");
    const tamo = a.pathname.replace(kraj, "/");
    return a.host === location.host && ovde === tamo;
  }

  function navigacija() {
    /* podloga headera se pojavljuje čim skrol krene, ne pre toga.
       Sa glatkim skrolom window.scrollY kasni za sadržajem, pa se stanje
       čita iz ScrollTrigger-a kad ga ima. */
    const header = $(".header");
    if (header) {
      pratiSkrol(() => header.classList.toggle("spusten", gdeSmo() > 4));
    }

    /* --- sva sidra, gde god bila: nav, futer, dugmad u sadržaju ---
       Presreće se samo tamo gde glatki skrol pomera sadržaj transformom,
       jer tamo nativni skok promašuje. Strana menija nema smoother, a ima
       hashchange koji otvara kategoriju — nju ne diramo. */
    document.addEventListener("click", (e) => {
      if (!glatki) return;

      const a = e.target.closest && e.target.closest("a[href]");
      if (!a) return;
      if (a.target === "_blank" || a.hasAttribute("download")) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

      const href = a.getAttribute("href");
      if (!href || href === "#" || href.startsWith("tel:") || href.startsWith("mailto:")) return;
      /* Veza na stranu na kojoj već jesmo, bez sidra — to je logo.

         Pregledač takvu vezu tumači kao osvežavanje: strana se učitava
         ispočetka, na trenutak pobeli i sve animacije krenu iz početka. Za
         klik na logo to je pogrešan odgovor — od njega se očekuje povratak
         na vrh, ne ponovno učitavanje. Zato se ovde skroluje. */
      if (!href.includes("#")) {
        if (!istaStrana(a)) return;      // vodi negde drugde — pusti browser

        e.preventDefault();
        zatvoriMob();

        najaviSkok();
        if (glatki) glatki.scrollTo(0, true);
        else window.scrollTo({ top: 0, behavior: "smooth" });

        if (location.hash) history.pushState(null, "", location.pathname + location.search);
        return;
      }
      if (!istaStrana(a)) return;          // vodi na drugu stranu — pusti browser

      const cilj = ciljHesa(a.hash);
      if (!cilj) return;                   // te sekcije ovde nema — pusti browser

      e.preventDefault();
      zatvoriMob();
      skrolujDo(cilj, false);
      // adresa se menja bez skoka: pushState ne okida nativni skrol
      if (location.hash !== a.hash) history.pushState(null, "", a.hash);
    });

    /* --- korak nazad u istoriji vraća na prethodnu sekciju --- */
    window.addEventListener("popstate", () => {
      if (!glatki) return;
      const cilj = ciljHesa(location.hash);
      if (cilj) skrolujDo(cilj, false);
    });

    /* --- burger --- */
    const burger = $("#burger");
    const nav = $("#navMob");
    if (!burger || !nav) return;

    burger.addEventListener("click", () => {
      const otvoren = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(otvoren));
    });

    // klik van menija i Escape ga zatvaraju — inače ume da ostane otvoren
    document.addEventListener("click", (e) => {
      if (!nav.classList.contains("open")) return;
      if (nav.contains(e.target) || burger.contains(e.target)) return;
      zatvoriMob();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") zatvoriMob();
    });

    $$("a", nav).forEach((a) => a.addEventListener("click", zatvoriMob));
  }

  /** Zatvara mobilnu navigaciju; bezbedno je pozvati i kad je već zatvorena */
  function zatvoriMob() {
    const nav = $("#navMob");
    const burger = $("#burger");
    if (nav) nav.classList.remove("open");
    if (burger) burger.setAttribute("aria-expanded", "false");
  }

  /* ---------- 3b. SIDRO IZ ADRESE ----------
     Dolazak sa meni.html na index.html#dostava. Skrol mora da sačeka da
     ScrollTrigger izmeri zakucanu sekciju "Kako nastaje" — dok se ona ne
     izmeri, sve ispod nje stoji na pogrešnoj visini.                     */
  function sidroIzAdrese() {
    if (!glatki) return;
    if (!location.hash) return;
    const cilj = ciljHesa(location.hash);
    if (!cilj) return;

    const skoci = () => skrolujDo(cilj, true);

    if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
    skoci();
    // slike menjaju visine i posle prvog merenja
    requestAnimationFrame(skoci);
    window.addEventListener("load", () => {
      if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
      skoci();
    });
  }

  /* ---------- 3b1. GDE SMO NA STRANI ----------
     Podvlači stavku u navigaciji koja odgovara sekciji na ekranu.

     Ceo sadržaj je na jednoj dugačkoj strani, pa posetilac lako izgubi
     osećaj gde je. Navigacija koja samo vodi negde to ne rešava; ova i
     odgovara na pitanje gde se trenutno nalazi.                          */
  function gdeSmoNaStrani() {
    if (typeof ScrollTrigger === "undefined") return;

    const veze = $$(".nav a[href^='#']").filter((a) => a.getAttribute("href") !== "#");
    if (!veze.length) return;

    const parovi = veze
      .map((a) => ({ veza: a, sek: ciljHesa(a.getAttribute("href")) }))
      .filter((x) => x.sek);
    if (!parovi.length) return;

    let tekuca = null;
    const oznaci = (veza) => {
      if (veza === tekuca) return;
      tekuca = veza;
      parovi.forEach((x) => x.veza.classList.toggle("tekuca", x.veza === veza));
    };

    /* Aktivna sekcija se traži merenjem, ne zasebnim okidačem po sekciji.

       Prvo sam svakoj sekciji dao svoj ScrollTrigger sa onToggle. Ne valja:
       u prelazu su dva okidača kratko aktivna istovremeno, pa oznaka zavisi
       od toga koji se poslednji javio — a to nije uvek onaj koji je na
       ekranu. Merilo je zato jedna zamišljena linija na 45% visine ekrana i
       pitanje koja je sekcija u tom trenutku preseca. Uvek je tačno jedna. */
    const osvezi = () => {
      const linija = window.innerHeight * .45;
      let izabrana = null;

      parovi.forEach(({ veza, sek }) => {
        const r = sek.getBoundingClientRect();
        if (r.top <= linija && r.bottom > linija) izabrana = veza;
      });

      // na vrhu strane nijedna sekcija ne preseca liniju, pa oznake nema —
      // hero ne treba da se lažno predstavlja kao neka od stavki
      oznaci(izabrana);
    };

    pratiSkrol(osvezi);
  }

  /* ---------- 3b2. OSVEŽAVANJE ----------
     Osvežavanje vraća na vrh strane, kako se od sajta i očekuje.

     Pregledač inače sam pokušava da vrati poslednji položaj, ali uz glatki
     skrol to ne radi kako treba — sadržaj se pomera transformom, pa
     pregledač vraća pogrešnu meru i strana se zatekne negde na sredini.
     Zato mu se to prepušta ručno: vraćanje se isključi i ide se na vrh.

     Izuzetak je sidro u adresi (index.html#dostava) — tada cilj određuje
     ono, a ne ovo; time se bavi sidroIzAdrese().                        */
  function osvezavanjeNaVrh() {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (location.hash) return;

    const naVrh = () => {
      if (glatki) glatki.scrollTo(0, false);
      else window.scrollTo(0, 0);
    };
    naVrh();
    // slike i fontovi stižu posle prvog crtanja i umeju da pomere položaj
    window.addEventListener("load", naVrh);
  }

  /* ---------- 3c. NA VRH ----------
     Sekcija "Kako nastaje" je zakucana kroz nekoliko ekrana skrola. Ko je
     jednom prošao kroz svih šest koraka nema razloga da ih premotava
     unazad da bi se vratio na početak — skrolujDo() skače pravo na vrh,
     kroz zakucanu sekciju, bez odvrtanja koraka.

     Dugme se pojavljuje tek kad iza korisnika ima šta da se preskoči.   */
  function dugmeNaVrh() {
    const dugme = $("#naVrh");
    if (!dugme) return;

    // prag: nešto ispod prvog ekrana, da se ne pali dok se hero još čita
    const prag = () => window.innerHeight * 0.9;

    /* Pri dnu se dugme sklanja. Fiksno stoji u donjem desnom uglu, gde u
       futeru pokriva mapu i njene kontrole, a i skrol je tu ionako pri
       kraju — dugme više nema šta da skrati. */
    const futer = $(".futer");
    const proveri = () => {
      const dovoljno = gdeSmo() > prag();
      const nadFuterom = futer &&
        futer.getBoundingClientRect().top < window.innerHeight - 60;
      dugme.classList.toggle("vidi-se", dovoljno && !nadFuterom);
    };

    dugme.addEventListener("click", () => {
      najaviSkok();
      if (glatki) glatki.scrollTo(0, true);
      else window.scrollTo({ top: 0, behavior: "smooth" });
      // adresa se čisti, da osvežavanje strane ne vrati na staru sekciju
      if (location.hash) history.pushState(null, "", location.pathname + location.search);
    });

    pratiSkrol(proveri);
  }

  /* ---------- 4b. TOČAK ---------- */
  function tocak() {
    const drzac = $("#tocakKrug");
    const tonEl   = $("#tocakTon");
    const pozDrzac = $("#tocakPozSlojevi");
    if (!drzac || typeof TOCAK === "undefined") return;

    /* geometrija u viewBox-u 400×400; vidi se gornja polovina */
    const CX = 200, CY = 200;
    const R = 150;        // poluprečnik pice
    const R_LAB = 179;    // poluprečnik na kom stoje nazivi
    const POCETAK = 180;  // levi kraj vidljivog polukruga
    const KORAK = 180 / TOCAK.length;

    /* Koliko se slika uveća unutar kruga.
       Starije fotografije imaju traku pozadine oko pice, pa ih uvećanje
       gura van kruga. Slika snimljena tako da kora dodiruje sve četiri
       ivice kadra ne treba uvećanje — takvoj pici upiši `zum: 1` u
       podaci.js i biće prikazana bez sečenja. */
    const ZUM = 1.22;

    /* Sve četiri slike stoje u dokumentu od početka, a na klik se menja samo
       to koja je vidljiva. Ranije je postojala jedna <image> kojoj se menjao
       href — ali te fotografije su PNG-ovi od oko 1,5 MB, pa je pregledač na
       svaku promenu morao ponovo da ih dekodira i na ekranu je još koji
       trenutak stajala prethodna pica. To je bilo ono kašnjenje pre promene.
       Unapred dekodirane, zamenjuju se u istom kadru. */

    /** Veličina i gornji levi ugao slike za dato uvećanje */
    function geometrija(zum) {
      const strana = R * 2 * (zum || ZUM);
      return { s: strana, p: CX - strana / 2 };
    }

    let parcad = "", labele = "";

    TOCAK.forEach((pica, i) => {
      const a1 = POCETAK + i * KORAK;
      const a2 = a1 + KORAK;
      const sredina = a1 + KORAK / 2;

      const [x1, y1] = tacka(CX, CY, R, a1);
      const [x2, y2] = tacka(CX, CY, R, a2);
      parcad += `<path class="tocak-parce" data-i="${i}" role="button" tabindex="0"
        aria-label="Prikaži picu ${esc(pica.naziv)}"
        d="M ${CX} ${CY} L ${x1.toFixed(2)} ${y1.toFixed(2)}
           A ${R} ${R} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z"></path>`;

      const [px1, py1] = tacka(CX, CY, R_LAB, sredina - 21);
      const [px2, py2] = tacka(CX, CY, R_LAB, sredina + 21);
      labele += `
        <path id="tocakLuk${i}" fill="none"
              d="M ${px1.toFixed(2)} ${py1.toFixed(2)}
                 A ${R_LAB} ${R_LAB} 0 0 1 ${px2.toFixed(2)} ${py2.toFixed(2)}"></path>
        <text class="tocak-labela" data-i="${i}">
          <textPath href="#tocakLuk${i}" startOffset="50%" text-anchor="middle">${esc(pica.naziv)}</textPath>
        </text>`;
    });

    /* Svaka pica nosi svoje uvećanje i svoj rez, pa se geometrija računa
       jednom, pri iscrtavanju, umesto pri svakom kliku. */
    const slikeSvg = TOCAK.map((pica, i) => {
      const g = geometrija(pica.zum);
      const rez = pica.providna ? "" : ` clip-path="url(#tocakClip)"`;
      return `<image class="tocak-slika" data-i="${i}"
                x="${g.p.toFixed(1)}" y="${g.p.toFixed(1)}"
                width="${g.s.toFixed(1)}" height="${g.s.toFixed(1)}"
                preserveAspectRatio="xMidYMid meet"
                href="${esc(pica.slika || "")}"${rez}></image>`;
    }).join("");

    drzac.innerHTML = `
      <svg viewBox="0 0 400 400" role="group" aria-label="Izbor najprodavanijih pica">
        <defs>
          <clipPath id="tocakClip"><circle cx="${CX}" cy="${CY}" r="${R}"></circle></clipPath>
        </defs>

        <!-- Sve slike stoje ovde; vidljiva je uvek tačno jedna. Grupa se
             okreće, a zamena slike je trenutna. -->
        <g class="tocak-okret" id="tocakOkret">
          ${slikeSvg}
        </g>

        ${parcad}
        <g>${labele}</g>
      </svg>`;

    const slikeEl = $$(".tocak-slika", drzac);
    const okretEl = $("#tocakOkret");
    let aktivna = -1;
    let ugao = 0;          // nakupljeni ugao okretanja pice

    /* Po jedan sloj pozadine za svaku picu, svi odjednom u dokumentu. */
    if (pozDrzac) {
      pozDrzac.innerHTML = TOCAK.map((pica) =>
        pica.pozadina
          ? `<img class="tocak__poz-sloj" alt="" src="${esc(pica.pozadina)}">`
          : `<span class="tocak__poz-sloj"></span>`
      ).join("");
    }
    const pozSlojevi = pozDrzac ? $$(".tocak__poz-sloj", pozDrzac) : [];

    /* decode() tera pregledač da sliku razloži odmah, dok niko ne gleda.
       Bez toga se prvi prikaz svake slike plaća tek pri kliku. */
    TOCAK.forEach((pica) => {
      [pica.slika, pica.pozadina].forEach((izvor) => {
        if (!izvor) return;
        const im = new Image();
        im.src = izvor;
        if (im.decode) im.decode().catch(() => {});
      });
    });

    /** Pretapanje pozadine — menja se samo koji sloj je vidljiv, ne i izvor.

        Ranije je jedan <img> dobijao novi href na svaki klik. Pozadine su
        JPEG-ovi od 5-6 MB, pa je pregledač morao da ih dekodira usred klika i
        nit je stajala — to se videlo kao trzaj i na točku, iako sa samom
        picom nije imalo veze. Sada su svi slojevi u dokumentu i dekodirani
        unapred, a prelaz je čista promena providnosti. */
    function pretopi(i) {
      pozSlojevi.forEach((el, j) => el.classList.toggle("vidljiva", j === i));
    }

    /** Pali sliku izabrane pice i gasi ostale — bez prelaza, u istom kadru */
    function postaviSliku(i) {
      slikeEl.forEach((el, j) => el.classList.toggle("tekuca", j === i));
    }

    function prikazi(i) {
      if (i === aktivna) return;

      const prethodna = aktivna;
      aktivna = i;

      const pica = TOCAK[i];

      // ton se menja odmah — CSS ga sam pretapa
      if (tonEl && pica.ton) tonEl.style.backgroundColor = pica.ton;

      // pozadina sme da se pretapa — nema siluetu koja bi virila
      pretopi(i);

      $$(".tocak-parce", drzac).forEach((p) => p.classList.toggle("aktivno", +p.dataset.i === i));
      $$(".tocak-labela", drzac).forEach((l) => l.classList.toggle("aktivna", +l.dataset.i === i));

      // slika se menja odmah, u istom kadru — prethodne nema ni traga
      postaviSliku(i);

      // Pica se okrene za jedan korak (90° kod četiri pice) u smeru koji je
      // kraći do izabrane. Bez ovoga skok sa prve na poslednju picu vrti
      // točak za 270° unazad umesto za 90° napred.
      if (okretEl && prethodna >= 0) {
        const n = TOCAK.length;
        const korak = 360 / n;
        let razlika = i - prethodna;
        if (razlika >  n / 2) razlika -= n;
        if (razlika < -n / 2) razlika += n;
        ugao += korak * razlika;

        if (typeof gsap !== "undefined") {
          gsap.to(okretEl, {
            rotation: ugao,
            // svgOrigin, ne transformOrigin: fiksne koordinate centra kruga u
            // viewBox-u. transformOrigin bi se računao iz bounding box-a grupe,
            // a on se menja sa svakom slikom — odatle klizanje umesto vrtnje.
            svgOrigin: CX + " " + CY,
            duration: .85,
            // power3.out, ne inOut: inOut prvih par desetina milisekundi
            // jedva pomeri točak, pa klik deluje kao da je zakasnio. out
            // kreće punom brzinom odmah i smiruje se na kraju.
            ease: "power3.out",
            overwrite: true,
          });
        } else {
          okretEl.style.transform = `rotate(${ugao}deg)`;
        }
      }
    }

    const labeleEl = $$(".tocak-labela", drzac);

    $$(".tocak-parce", drzac).forEach((p) => {
      const idx = +p.dataset.i;
      p.addEventListener("click", () => prikazi(idx));
      p.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); prikazi(idx); }
      });
      // parčad su nevidljiva, pa se odziv prikazuje na nazivu iznad njih
      p.addEventListener("mouseenter", () => labeleEl[idx] && labeleEl[idx].classList.add("pod-misem"));
      p.addEventListener("mouseleave", () => labeleEl[idx] && labeleEl[idx].classList.remove("pod-misem"));
      p.addEventListener("focus", () => labeleEl[idx] && labeleEl[idx].classList.add("pod-misem"));
      p.addEventListener("blur", () => labeleEl[idx] && labeleEl[idx].classList.remove("pod-misem"));
    });

    labeleEl.forEach((l) =>
      l.addEventListener("click", () => prikazi(+l.dataset.i))
    );

    // origin se zaključava pre prve vrtnje, da prvi klik nema skok
    if (okretEl && typeof gsap !== "undefined") {
      gsap.set(okretEl, { svgOrigin: CX + " " + CY, rotation: 0 });
    }

    prikazi(0);
  }

  /* ---------- 4c. IZ OSTALE PONUDE ----------
     Gomila nakrivljenih fotografija sa spiskom imena pored nje.
     Prelazak preko imena izvlači tu fotografiju napred i uspravlja je;
     prelazak preko fotografije pali odgovarajuće ime. Oba su linkovi,
     pa na dodir radi i bez hovera. */
  function izdvojeno() {
    const lista = $("#ponudaLista");
    const gomila = $("#ponudaGomila");
    if (!lista || !gomila || typeof IZDVOJENO === "undefined") return;

    const stavke = IZDVOJENO
      .map((ref) => nadji(ref.kategorija, ref.naziv))
      .filter(Boolean);

    const veza = (s, k) => `meni.html?jelo=${slug(s.naziv)}#${k.id}`;

    lista.innerHTML = stavke.map(({ stavka, kat }, i) => `
      <a class="ponuda__red" data-anim="levo" data-i="${i}" href="${veza(stavka, kat)}">
        <span class="ponuda__slicica" aria-hidden="true">${slikaHTML(stavka, "")}</span>
        <span class="ponuda__broj">${String(i + 1).padStart(2, "0")}</span>
        <span class="ponuda__ime">${esc(stavka.naziv)}</span>
        <span class="ponuda__strelica" aria-hidden="true">→</span>
      </a>`).join("");

    gomila.innerHTML = stavke.map(({ stavka, kat }, i) => `
      <a class="gomila__slika" data-i="${i}" href="${veza(stavka, kat)}"
         aria-label="${esc(stavka.naziv)}" tabindex="-1">
        ${slikaHTML(stavka, "Foto")}
      </a>`).join("");

    const redovi = $$(".ponuda__red", lista);
    const slike = $$(".gomila__slika", gomila);

    /* Sloj po sloj, a ne skok. Ranije je izvučena fotografija dobijala
       fiksan z-index, pa je pri sledećem prelazu istog trena padala pod
       gomilu i nastavljala da se vraća ispod ostalih — to je bio trzaj.
       Sada svaka izvučena dobija broj veći od svih pre nje, pa se vraća
       preko gomile, do kraja i mirno. */
    let vrh = 10;

    function izvuci(i) {
      if (i === izvucena) return;
      izvucena = i;

      redovi.forEach((r) => r.classList.toggle("aktivna", +r.dataset.i === i));
      slike.forEach((s) => {
        const je = +s.dataset.i === i;
        if (je) s.style.zIndex = String(++vrh);
        s.classList.toggle("napred", je);
      });
    }

    let izvucena = -1;
    let cekanje = 0;

    /* Prelazak preko spiska ne sme da okine svaku fotografiju usput.
       Kratka pauza znači: menja se tek ono ime na kom se miš zadržao. */
    function najavi(i) {
      clearTimeout(cekanje);
      cekanje = setTimeout(() => izvuci(i), 90);
    }

    // odziv ide samo preko spiska imena — fotografije se same menjaju,
    // da korisnik ne bi imao dva različita mesta koja rade istu stvar
    redovi.forEach((el) => {
      const i = +el.dataset.i;
      el.addEventListener("mouseenter", () => najavi(i));
      el.addEventListener("focus", () => izvuci(i));       // tastatura ide odmah
      el.addEventListener("mouseleave", () => clearTimeout(cekanje));
    });

    /* Na dodir prelaska mišem nema, pa bi fotografija ostala na prvoj i ceo
       spisak bi ćutao — a on je jedino što ovu sekciju objašnjava. Tamo je
       vodi skrol: napred izlazi ono ime koje je najbliže sredini ekrana.
       Merenje po sredini, a ne po ulasku u kadar, jer su redovi niski i u
       kadru ih je uvek nekoliko. */
    /* Samo dok se gomila zaista vidi. Na telefonu je sakrivena — tamo svaki
       red nosi svoju sličicu, pa nema šta da prati. */
    if (window.matchMedia("(hover: none)").matches &&
        getComputedStyle(gomila).display !== "none") {
      pratiSkrol(() => {
        const sredina = window.innerHeight / 2;
        let blizi = -1, najmanje = Infinity;
        redovi.forEach((el) => {
          const k = el.getBoundingClientRect();
          if (k.bottom < 0 || k.top > window.innerHeight) return;
          const d = Math.abs(k.top + k.height / 2 - sredina);
          if (d < najmanje) { najmanje = d; blizi = +el.dataset.i; }
        });
        if (blizi >= 0) izvuci(blizi);
      });
    }

    izvuci(0);
  }

  /* ---------- 4d. SASTOJCI ---------- */
  function sastojci() {
    const grid = $("#sastojciGrid");
    if (!grid || typeof SASTOJCI === "undefined") return;

    grid.innerHTML = SASTOJCI.map(
      (s, i) => `
        <article class="sastojak" data-anim="gore">
          <span class="sastojak__broj">${String(i + 1).padStart(2, "0")}</span>
          <h3 class="sastojak__ime">${esc(s.naziv)}</h3>
          <span class="sastojak__slika">
            ${s.slika
              ? `<img src="${esc(s.slika)}" alt="${esc(s.naziv)}" loading="lazy"
                      class="${s.providna ? "bez-pozadine" : ""}">`
              : `<span class="plh" data-label="Foto"></span>`}
          </span>
          <p class="sastojak__tekst">${esc(s.tekst)}</p>
        </article>`
    ).join("");
  }

  /* ---------- 5. STRANA MENIJA ---------- */
  function meni() {
    const sadrzaj = $("#meniSadrzaj");
    if (!sadrzaj || typeof MENI === "undefined") return;

    const cipovi      = $("#cipovi");
    const cipoviRed   = $("#cipoviRed");
    const strelicaL   = $("#cipLevo");
    const strelicaD   = $("#cipDesno");
    const polje       = $("#pretraga");
    const dugmeX      = $("#pretragaX");
    const rezultat    = $("#rezultat");
    const prazno      = $("#prazno");
    const praznoTekst = $("#praznoTekst");
    const praznoReset = $("#praznoReset");
    const traka       = $(".traka-filter");

    if (cipovi) {
      cipovi.innerHTML = MENI.map(
        (k) => `<button type="button" class="cip" data-kat="${k.id}">
                  ${esc(k.naziv)}<sup>${k.stavke.length}</sup>
                </button>`
      ).join("");
    }

    sadrzaj.innerHTML = MENI.map((kat) => {
      const kolone = kat.kolone.length ? kat.kolone : ["Cena"];
      const n = kolone.length;
      // pice imaju tri kolone cena pa idu u jednu kolonu; ostalo u dve
      const uDve = n === 1;

      const zaglavlje = n > 1
        ? `<div class="kolone">
             <span>Naziv i sastojci</span>
             ${kolone.map((c) => `<span>${esc(c)}</span>`).join("")}
           </div>`
        : "";

      const redovi = kat.stavke.map((s) => {
        const tag = s.tag ? `<span class="stavka__tag">${esc(s.tag)}</span>` : "";
        const celije = Array.from({ length: n }, (_, i) => {
          const c = s.cene[i];
          /* Naziv kolone putuje uz samu cenu. Na širokom ekranu se ne vidi —
             tamo ga nosi zaglavlje iznad spiska. Na telefonu zaglavlja nema
             (kolone se tamo ne poklapaju sa cenama), pa ga CSS ispisuje nad
             brojem: bez toga stoje tri gola broja i ne zna se koji je koja
             veličina. */
          const oznaka = ` data-kolona="${esc(kolone[i])}"`;
          return c === null || c === undefined
            ? `<div class="stavka__cena prazna"${oznaka}>—</div>`
            : `<div class="stavka__cena"${oznaka}>${cena(c)}</div>`;
        }).join("");

        return `
          <div class="stavka" data-jelo="${slug(s.naziv)}"
               data-trazi="${esc(norm(s.naziv + " " + s.opis))}">
            <div>
              <div class="stavka__ime"><span class="ime" data-ime="${esc(s.naziv)}">${esc(s.naziv)}</span>${tag}</div>
              ${s.opis ? `<div class="stavka__opis">${esc(s.opis)}</div>` : ""}
            </div>
            ${celije}
          </div>`;
      }).join("");

      return `
        <section class="kat" id="${kat.id}" style="--n:${n}" hidden>
          <div class="kat__vrh">
            <div>
              <h2 class="naslov naslov--m">${esc(kat.naziv)}</h2>
              ${kat.opis ? `<p>${esc(kat.opis)}</p>` : ""}
            </div>
            <span class="kat__brojac" data-brojac="${kat.id}"></span>
          </div>
          ${zaglavlje}
          <div class="stavke ${uDve ? "" : "stavke--jedna"}">${redovi}</div>
        </section>`;
    }).join("");

    /* --- stanje --- */
    let aktivna = MENI[0].id;
    let upit = "";
    let suzeno = null;

    const izHesa = location.hash.replace("#", "");
    if (MENI.some((k) => k.id === izHesa)) aktivna = izHesa;

    function osveziSad() {
      const pojam = upit.trim();
      const q = norm(pojam);
      const trazi = q.length >= 2;
      const pogoci = {};
      let ukupno = 0;

      MENI.forEach((kat) => {
        const sek = document.getElementById(kat.id);
        if (!sek) return;

        let pogodaka = 0;
        $$("[data-trazi]", sek).forEach((el) => {
          const ok = !trazi || el.dataset.trazi.includes(q);
          el.hidden = !ok;
          if (ok) pogodaka++;

          const ime = $(".ime", el);
          if (ime) {
            ime.innerHTML = trazi && ok ? istakni(ime.dataset.ime, pojam) : esc(ime.dataset.ime);
          }
        });

        pogoci[kat.id] = pogodaka;
        ukupno += pogodaka;

        sek.hidden = trazi
          ? pogodaka === 0 || (suzeno !== null && suzeno !== kat.id)
          : kat.id !== aktivna;

        const brojac = $(`[data-brojac="${kat.id}"]`, sek);
        if (brojac) brojac.textContent = pogodaka + (pogodaka === 1 ? " stavka" : " stavki");
      });

      $$(".cip", cipovi).forEach((c) => {
        const id = c.dataset.kat;
        const kat = MENI.find((k) => k.id === id);
        const sup = $("sup", c);
        const n = pogoci[id] || 0;

        if (trazi) {
          c.classList.toggle("ima", n > 0);
          c.classList.toggle("nema", n === 0);
          c.classList.toggle("aktivan", suzeno === id && n > 0);
          if (sup) sup.textContent = n;
        } else {
          c.classList.remove("ima", "nema");
          c.classList.toggle("aktivan", id === aktivna);
          if (sup) sup.textContent = kat ? kat.stavke.length : "";
        }
      });

      // brojevi pogodaka izlaze tek u pretrazi; u miru stoje sama imena
      if (cipovi) {
        cipovi.classList.toggle("trazi", trazi);
        dovediUVid($(".cip.aktivan", cipovi));
        osveziIvice();
      }

      const okvir = $(".pretraga");
      if (okvir) okvir.classList.toggle("aktivna", pojam.length > 0);

      if (rezultat) {
        rezultat.hidden = !trazi || ukupno === 0;
        if (!rezultat.hidden) {
          const uKat = Object.values(pogoci).filter((n) => n > 0).length;
          rezultat.innerHTML =
            `Pronađeno <b>${ukupno}</b> ${ukupno === 1 ? "jelo" : "jela"} za „${esc(pojam)}"` +
            (suzeno === null && uKat > 1
              ? ` u <b>${uKat}</b> kategorije — klikni kategoriju da suziš izbor`
              : "");
        }
      }

      if (prazno) {
        const nista = trazi && ukupno === 0;
        prazno.hidden = !nista;
        if (nista && praznoTekst) {
          praznoTekst.textContent = `Ništa ne odgovara pojmu „${pojam}". Probaj drugu reč ili izaberi kategoriju.`;
        }
      }

      if (dugmeX) dugmeX.hidden = upit.length === 0;
    }

    /* Flip pamti gde je svaka stavka bila, pusti nas da promenimo šta je
       skriveno, pa je odatle prevede na novo mesto. Bez toga spisak pri
       pretrazi poskakuje — stavke nestanu, a one ispod skoče uvis.

       Meri se samo ono što je trenutno iscrtano; kad Flipa nema ili je
       traženo manje pokreta, prikaz se menja odmah, bez prelaza. */
    const imaFlip = () =>
      typeof Flip !== "undefined" && typeof gsap !== "undefined" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function osvezi(sPrelazom) {
      if (!sPrelazom || !imaFlip()) { osveziSad(); return; }

      const stanje = Flip.getState($$(".kat, .stavka", sadrzaj));
      osveziSad();

      // bez absolute: on tokom prelaza vadi stavke iz toka u position:absolute,
      // a kucanje u pretragu prekida prelaz na svakih par desetina milisekundi.
      // Jedan prekid u pogrešnom trenutku ostavio bi ceo spisak razbacan.
      Flip.from(stanje, {
        duration: .42,
        ease: "power2.out",
        nested: true,
        overwrite: true,
        onEnter: (el) =>
          gsap.fromTo(el, { opacity: 0, scale: .96 },
                          { opacity: 1, scale: 1, duration: .3, overwrite: true }),
        onLeave: (el) =>
          gsap.to(el, { opacity: 0, scale: .96, duration: .2, overwrite: true }),
      });
    }


    /* Kategorije stoje u jednom redu koji se skroluje vodoravno.
       Fade maska se pali samo na onoj strani na kojoj još ima čipova. */
    const FADE = 28;   // ista vrednost kao scroll-padding-inline na .cipovi

    /** Stvarna visina trake ide u CSS, da sidra #kategorija ne padnu pod nju. */
    function meriTraku() {
      if (!traka) return;
      document.documentElement.style.setProperty("--traka-h", traka.offsetHeight + "px");
    }

    function osveziIvice() {
      meriTraku();
      if (!cipovi) return;
      const kraj = cipovi.scrollWidth - cipovi.clientWidth;
      const levo = cipovi.scrollLeft > 4;
      const desno = cipovi.scrollLeft < kraj - 4;

      if (cipoviRed) {
        cipoviRed.classList.toggle("ima-levo", levo);
        cipoviRed.classList.toggle("ima-desno", desno);
      }
      if (strelicaL) strelicaL.disabled = !levo;
      if (strelicaD) strelicaD.disabled = !desno;
    }

    /** Pomera red kategorija za skoro celu širinu; prijanjanje poravna kraj. */
    function pomeriCipove(smer) {
      if (!cipovi) return;
      const korak = Math.max(160, cipovi.clientWidth * 0.72);
      cipovi.scrollBy({ left: smer * korak, behavior: "smooth" });
    }

    /** Dovlači čip u vidno polje trake, bez pomeranja same strane. */
    function dovediUVid(cip) {
      if (!cipovi || !cip) return;
      const red = cipovi.getBoundingClientRect();
      const c = cip.getBoundingClientRect();
      if (c.left >= red.left + FADE && c.right <= red.right - FADE) return;
      // poravnanje na početak reda — tu je i tačka prijanjanja, pa skrol ne odskače
      cipovi.scrollLeft += c.left - red.left - FADE;
    }

    function naVrh() {
      if (!traka) return;
      const odmak =
        (parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h"), 10) || 76) + 6;
      const cilj = traka.getBoundingClientRect().top + window.scrollY - odmak;
      if (window.scrollY > cilj) window.scrollTo({ top: cilj, behavior: "smooth" });
    }

    function obrisiPretragu(fokus) {
      if (polje) { polje.value = ""; if (fokus) polje.focus(); }
      upit = "";
      suzeno = null;
      osvezi(true);
    }

    /** Skida oznaku sa jela — čim korisnik nešto sam uradi */
    function skiniOznaku() {
      $$(".stavka.oznacena").forEach((el) => el.classList.remove("oznacena"));
    }

    /**
     * Označava jelo na koje se došlo sa početne strane.
     * Adresa je oblika meni.html?jelo=home-wings#piletina
     */
    function oznaciIzAdrese() {
      const param = new URLSearchParams(location.search).get("jelo");
      if (!param) return;

      const jelo = $(`.stavka[data-jelo="${param}"]`);
      if (!jelo) return;

      // kategorija tog jela mora biti otvorena
      const sekcija = jelo.closest(".kat");
      if (sekcija && sekcija.id !== aktivna) {
        aktivna = sekcija.id;
        osvezi();
      }

      jelo.classList.add("oznacena");

      const odmak =
        (parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h"), 10) || 76) +
        (traka ? traka.offsetHeight : 0) + 24;
      window.scrollTo({
        top: jelo.getBoundingClientRect().top + window.scrollY - odmak,
        behavior: "smooth"
      });
    }

    $$(".cip", cipovi).forEach((c) =>
      c.addEventListener("click", () => {
        const id = c.dataset.kat;
        skiniOznaku();
        if (norm(upit.trim()).length >= 2) {
          suzeno = suzeno === id ? null : id;
        } else {
          aktivna = id;
          suzeno = null;
          history.replaceState(null, "", "#" + aktivna);
        }
        osvezi(true);
        naVrh();
      })
    );

    if (polje) {
      polje.addEventListener("input", () => {
        upit = polje.value;
        suzeno = null;
        skiniOznaku();
        osvezi(true);
      });
      polje.addEventListener("keydown", (e) => {
        if (e.key === "Escape") obrisiPretragu(false);
      });
    }

    if (cipovi) {
      cipovi.addEventListener("scroll", osveziIvice, { passive: true });
      window.addEventListener("resize", osveziIvice);
    }
    if (strelicaL) strelicaL.addEventListener("click", () => pomeriCipove(-1));
    if (strelicaD) strelicaD.addEventListener("click", () => pomeriCipove(1));

    if (dugmeX) dugmeX.addEventListener("click", () => obrisiPretragu(true));
    if (praznoReset) praznoReset.addEventListener("click", () => { obrisiPretragu(false); naVrh(); });

    window.addEventListener("hashchange", () => {
      const id = location.hash.replace("#", "");
      if (!MENI.some((k) => k.id === id)) return;
      aktivna = id;
      skiniOznaku();
      obrisiPretragu(false);
      naVrh();
    });

    meriTraku();
    osvezi();
    oznaciIzAdrese();
  }

  /* ---------- 6. POKRET NA SKROL ----------
     Elementi sa data-anim miruju (CSS ih drži na opacity 0) dok ih
     ScrollTrigger ne uvede. Kontejner sa data-anim-grupa uvodi svoju decu
     kaskadno, po redu.

     Na kraju svakog uvoda briše se transform. To nije kozmetika: dok god na
     elementu stoji bilo kakav transform, on pravi stacking context koji
     izoluje mix-blend-mode, pa bela JPEG pozadina ispod pice i sastojaka
     prestaje da se stapa sa podlogom.                                    */
  const KASKADA = 0.09;   // sekunde između članova grupe

  const POMAK = {
    gore:   { y: 26 },
    naslov: { y: 39 },
    levo:   { x: -36 },
    desno:  { x: 36 },
    blago:  { scale: .965 },
  };

  function pokret() {
    const meta = $$("[data-anim]");
    if (!meta.length) return;

    const mirno = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (mirno || typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
      // bez biblioteke ili uz "smanji pokret" sve stoji u završnom stanju
      meta.forEach((el) => el.classList.add("vidljiv"));
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    /** Uvodi jedan element ili kaskadu njih; okida se kad grupa uđe u kadar. */
    function uvedi(cilj, okidac) {
      const prvi = Array.isArray(cilj) ? cilj[0] : cilj;
      const od = POMAK[prvi.dataset.anim] || POMAK.gore;

      gsap.set(cilj, { opacity: 0, ...od });
      cilj = Array.isArray(cilj) ? cilj : [cilj];
      cilj.forEach((el) => el.classList.add("vidljiv"));

      gsap.to(cilj, {
        opacity: 1,
        x: 0, y: 0, scale: 1,
        duration: .72,
        ease: "power2.out",
        stagger: KASKADA,
        clearProps: "transform",
        scrollTrigger: { trigger: okidac, start: "top 88%", once: true },
      });
    }

    const uGrupi = new Set();

    $$("[data-anim-grupa]").forEach((grupa) => {
      const clanovi = $$("[data-anim]", grupa)
        .filter((el) => el.closest("[data-anim-grupa]") === grupa);
      if (!clanovi.length) return;
      clanovi.forEach((el) => uGrupi.add(el));

      // članovi grupe dele pomak prvog, da kaskada ide u jednom pravcu
      uvedi(clanovi, grupa);
    });

    meta.filter((el) => !uGrupi.has(el)).forEach((el) => uvedi(el, el));
  }

  /* ---------- 7. DUBINA NA SKROL ----------
     Slojevi se kreću različitim brzinama dok strana ide — dovoljno da se
     oseti dubina, premalo da se primeti kao efekat. Sve je scrub, dakle
     vezano za položaj skrola, a ne za vreme.

     Bira se samo ono što nema svoj transform i nije predak elementa sa
     mix-blend-mode: transform na pretku izoluje blend i bela JPEG pozadina
     ispod pice i sastojaka bi opet iskočila.                             */
  function dubina() {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const meko = { scrub: .6, invalidateOnRefresh: true };

    /** Sloj klizi kroz svoju sekciju sporije od strane. */
    function sloj(sel, odKud, doKud, okidacSel) {
      const el = $(sel);
      if (!el) return;
      gsap.fromTo(el,
        { yPercent: odKud },
        {
          yPercent: doKud,
          ease: "none",
          scrollTrigger: {
            trigger: okidacSel ? $(okidacSel) : el.parentElement,
            start: "top bottom",
            end: "bottom top",
            ...meko,
          },
        });
    }

    // hero: fotografija iza teksta zaostaje za stranom
    sloj(".hero__pozadina img", -7, 7, ".hero");
    // točak: pozadinska slika pice diše u suprotnom smeru od sadržaja
    sloj(".tocak__pozadina", -5, 5, ".tocak");

    // sam točak ulazi jedva primetnim zumom, umesto da samo doklizi
    const krug = $(".tocak__krug");
    if (krug) {
      gsap.fromTo(krug,
        { scale: .94 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: krug, start: "top bottom", end: "top 40%", ...meko },
        });
    }

    // bordo traka: sadržaj klizi u stranu dok traka prolazi kroz kadar
    const trakaIn = $(".traka__in");
    if (trakaIn) {
      gsap.fromTo(trakaIn,
        { x: -26 },
        {
          x: 26,
          ease: "none",
          scrollTrigger: { trigger: ".traka", start: "top bottom", end: "bottom top", ...meko },
        });
    }

    // slike stižu posle prvog računanja položaja, pa se mere ponovo
    window.addEventListener("load", () => ScrollTrigger.refresh());
  }

  /* ---------- 8. GLATKI SKROL ----------
     Samo početna: strana menija ima lepljivu traku i pretragu, pa tamo
     ostaje nativni skrol. Na dodiru se ne uključuje — telefoni već imaju
     svoj inercijski skrol i dupliranje se oseti kao kašnjenje.          */
  function glatkoSkrol() {
    if (typeof ScrollSmoother === "undefined" || !$("#glatko-okvir")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger, ScrollSmoother);
    glatki = ScrollSmoother.create({
      wrapper: "#glatko-okvir",
      content: "#glatko-sadrzaj",
      smooth: .9,
      smoothTouch: 0,
      effects: true,     // otvara data-speed i data-lag u HTML-u
    });

    // dok glatki skrol radi, CSS scroll-behavior samo smeta — dva sistema
    // bi se otimala oko iste pozicije
    document.documentElement.style.scrollBehavior = "auto";
  }

  /* ---------- 9. UVOD HEROA ----------
     Naslov izranja red po red iza maske, a sastojci sleću oko pice. Ide
     jednom, na učitavanju, i traje ispod dve sekunde — ovo je sajt sa kog
     neko treba da naruči, ne uvodna špica.                              */
  function uvodHero() {
    const hero = $(".hero");
    if (!hero || typeof gsap === "undefined") return;

    const naslov = $("h1", hero);
    const zrna = $$(".hero__sastojak", hero);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(zrna, { opacity: 1 });
      return;
    }

    /* Odakle svaki sastojak dolazi i koliko se okrene dok sleće.

       Redosled prati redosled u HTML-u, a svaki ulazi spolja sa one strane
       na kojoj i završava — sastojak koji sleće uz gornju ivicu dolazi
       odozgo, onaj uz desnu zdesna. Da dolaze nasumično, pokret bi izgledao
       kao da se slike sudaraju umesto da se slažu oko pice. */
    const IZVAN = [
      { x: -120, y: -100, r: -34 },   // bosiljak — gore levo
      { x:   20, y: -145, r:  40 },   // kulen — vrh
      { x:  150, y:  -80, r:  28 },   // čeri — gore desno
      { x:  165, y:   60, r:  32 },   // pečurka — desno dole
      { x:  -40, y:  140, r: -26 },   // kačkavalj — dole
    ];

    let redovi = null;
    if (typeof SplitText !== "undefined" && naslov) {
      gsap.registerPlugin(SplitText);
      /* Bez mask: "lines". Ta opcija svakom redu pravi omotač sa skrivenim
         preklopom, pa red izranja iza svoje osnovne linije — lep efekat, ali
         omotač je visok tačno koliko i red, a kvačice na Ć i Č izlaze iznad
         te mere i bivaju odsečene. Na "VRUĆE" se videla samo gornja trećina
         kvačice. Red zato ulazi pomerajem i providnošću, bez sečenja. */
      redovi = SplitText.create(naslov, { type: "lines" });
    }

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    tl.from(".hero .nad", { opacity: 0, y: 14, duration: .55 }, 0);

    if (redovi && redovi.lines.length) {
      tl.from(redovi.lines, { yPercent: 60, opacity: 0, duration: .9, stagger: .08 }, .1);
    } else {
      tl.from(naslov, { opacity: 0, y: 30, duration: .8 }, .1);
    }

    tl.from(".hero__pod",    { opacity: 0, y: 18, duration: .7 }, "-=.5")
      .from(".hero__akcije", { opacity: 0, y: 18, duration: .7 }, "-=.45");

    if (zrna.length) {
      // fromTo, ne from: from čita polazno stanje već pri sastavljanju
      // tajmlajna, pa bi sastojci krenuli od CSS opacity 0 i tu i ostali
      tl.fromTo(zrna,
        {
          opacity: 0,
          scale: .55,
          x: (i) => IZVAN[i % IZVAN.length].x,
          y: (i) => IZVAN[i % IZVAN.length].y,
          rotation: (i) => IZVAN[i % IZVAN.length].r,
        },
        {
          opacity: 1,
          scale: 1,
          x: 0,
          y: 0,
          rotation: 0,
          duration: 1.05,
          ease: "back.out(1.15)",
          stagger: .075,
        }, .35);
    }
  }

  /* ---------- 10. KAKO NASTAJE ----------
     Šest koraka, zakucana sekcija, skrol kao pripovedač.

     Ključna odluka: skrol određuje SAMO koji je korak na redu. Ne određuje
     koliko je pojedini prelaz odmakao.

     Ranije je ovde stajao scrub, koji vezuje napredak animacije za položaj
     skrola. To zvuči tačno, ali se u praksi raspada: pri brzom skrolu se
     nekoliko pretapanja preklopi jedno preko drugog, slike ostavljaju
     tragove i sledeća krene pre nego što se prethodna ugasila. A pošto je
     animacija vezana za položaj, povratak je nužno premotavanje — koje sam
     onda krpio zamrzavanjem, pa je sekcija na povratku "stajala na šestom
     koraku i vrtela u mestu".

     Sada je odgovornost podeljena: ScrollTrigger javlja indeks koraka,
     a prelaz je običan tween sa fiksnim trajanjem koji sam sebe prekida
     (overwrite). Posledice su sve dobre:

       - prelaz uvek traje isto, ma koliko divlje skrol išao
       - dva sloja se nikad ne preklapaju, jer novi tween ubija stari
       - unazad radi isto tako čisto, pa zamrzavanje više nije potrebno
       - nema scrub tweena koji zaostaje za skrolom

     Ispod 900px zakucavanje se preskače — na uskom ekranu pojede celu visinu
     i sekcija postane zamka. Tamo CSS drži sve korake otvorene.          */
  function pecenje() {
    const sek = $(".pecenje");
    if (!sek || typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

    const slojevi = $$(".pecenje__sloj", sek);
    const koraci  = $$(".pecenje__korak", sek);
    const tok     = $(".pecenje__traka-tok", sek);
    const brojac  = $(".pecenje__tekuci", sek);
    if (!slojevi.length || slojevi.length !== koraci.length) return;

    const n = slojevi.length;
    const usko  = window.matchMedia("(max-width: 900px)").matches;
    const mirno = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Zakucavanje ostaje samo na širokom ekranu.

       Probano je i na telefonu: u emulaciji je radilo, na pravom uređaju se
       sekcija pretvorila u veliku praznu površinu kroz koju skrol ne prolazi.
       Uzrok je gotovo sigurno position:fixed koji ScrollTrigger koristi za
       zakucavanje — unutar ScrollSmoother-ovog transformisanog omotača on se
       veže za taj omotač umesto za ekran, pa blok odleti van kadra.
       Emulacija to ne pokazuje jer ne ide pravim dodirnim putem. */
    if (mirno) {
      gsap.set(slojevi, { opacity: 0 });
      gsap.set(slojevi[n - 1], { opacity: 1 });
      if (tok) gsap.set(tok, { width: "100%" });
      /* Brojač je ostajao na "01" iz HTML-a dok je slika bila poslednja.
         Traka i brojač se ovde ionako ne vide (CSS ih gasi ispod 900px),
         ali neka stoje tačno — da se ne bi razišli ako se to promeni. */
      if (brojac) brojac.textContent = String(n).padStart(2, "0");
      koraci.forEach((k) => k.classList.add("tekuci"));
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    /* Prelaz nije pretapanje nego smena: stara slika se skupi i ode, pa
       tek onda nova naraste. Preklapanja gotovo da nema.

       Pretapanje je ovde bilo pogrešno iz razloga koji se vidi tek na
       ekranu: slike koraka su različitih oblika — kriška kačkavalja, kobasica,
       kutija — pa se u sredini prelaza obe siluete vide jedna kroz drugu i
       to izgleda kao duh, ne kao prelaz. Kod fotografija koje se množe sa
       podlogom je još izraženije. Smena tog problema nema, a kratak prazan
       trenutak između dve slike se čita kao ritam, ne kao greška. */
    const ODLAZAK = .26;     // koliko stara slika ima da nestane
    const KASNJENJE = .1;    // kada nova kreće — dok stara još izlazi
    const DOLAZAK = .34;     // koliko nova ima da se postavi
    const POMAK = 26;        // koliko se slike mimoilaze po visini

    gsap.set(slojevi, { opacity: 0, y: 0 });
    gsap.set(slojevi[0], { opacity: 1 });
    if (tok) gsap.set(tok, { width: (100 / n) + "%" });

    let tekuci = 0;
    koraci[0].classList.add("tekuci");

    /* Prelaz vodi jedan timeline, i to je bitno.

       Prvo sam odlazak i dolazak zakazivao kao dva odvojena tweena, novi sa
       delay-om. Pri naglom skrolu se to raspalo: overwrite ubija tween koji
       trenutno radi, ali ne i onaj koji tek čeka svoj delay — pa su se
       zakazani dolasci nagomilali i upalili slojeve koji su odavno trebali
       da budu ugašeni. Izmereno: četiri slike vidljive odjednom.

       Timeline se, za razliku od toga, ubija u celini — zajedno sa svime
       što u njemu tek treba da krene.

       Slike se uz to mimoilaze po visini: stara odlazi naviše, nova dolazi
       odozdo. Bez toga se u sredini prelaza dve različite siluete vide jedna
       kroz drugu i to izgleda kao duh; a ako se prelaz razmakne da se ne
       preklapaju, krug ostane prazan. Pomeraj rešava oboje — slike se
       preklapaju u vremenu, ali ne i na istom mestu. */
    let prelaz = null;

    /** Prebacuje prikaz na korak i; bezbedno je zvati koliko god puta */
    function prikazi(i) {
      if (i === tekuci) return;
      const prethodni = tekuci;
      tekuci = i;

      koraci.forEach((k, j) => k.classList.toggle("tekuci", j === i));
      if (brojac) brojac.textContent = String(i + 1).padStart(2, "0");

      if (prelaz) prelaz.kill();

      // sve osim para koji učestvuje u smeni gasi se bez pitanja
      slojevi.forEach((sloj, j) => {
        if (j !== i && j !== prethodni) gsap.set(sloj, { opacity: 0, y: 0 });
      });

      prelaz = gsap.timeline();
      prelaz
        .to(slojevi[prethodni], {
          opacity: 0, y: -POMAK,
          duration: ODLAZAK, ease: "power2.in",
        }, 0)
        .fromTo(slojevi[i],
          { opacity: 0, y: POMAK },
          { opacity: 1, y: 0, duration: DOLAZAK, ease: "power3.out" },
          KASNJENJE);

      if (tok) {
        prelaz.to(tok, {
          width: ((i + 1) / n * 100).toFixed(2) + "%",
          duration: ODLAZAK + DOLAZAK, ease: "power2.out",
        }, 0);
      }
    }

    ScrollTrigger.create({
      trigger: sek,
      start: "top top",

      /* Koliko skrola traje sekcija. Ovo je jedina poluga za njen tempo:
         veće = koraci se smenjuju ređe, ali se i povratak nagore duže
         prolazi; manje = oboje kraće. 55% po koraku ≈ 3,3 ekrana. */
      /* Na telefonu opseg diktira sama sekcija: visoka je 260svh, blok se
         lepi na vrh i koraci se smenjuju dok ona prolazi. */
      end: usko ? "bottom bottom" : "+=" + n * 55 + "%",

      /* Na telefonu blok drži CSS (position: sticky), ne skripta.

         ScrollTrigger zakucava tako što elementu da position:fixed i sam mu
         računa mesto. Kad se na Androidu pri skrolu sakrije adresna traka,
         visina ekrana se promeni usred kretanja, ta računica zastari i blok
         odleti van kadra — izmereno na 1513→2209 dok je ekran 0→886.
         ScrollTrigger.config({ignoreMobileResize:true}) ne pomaže; probano.

         Sticky računa pregledač na svaki kadar, pa ga promena visine ne može
         zateći sa starom merom. ScrollTrigger tu ništa ne pomera — samo javlja
         koji je korak na redu, što mu je i bila uloga. */
      pin: usko ? false : ".pecenje__pin",
      pinSpacing: !usko,
      anticipatePin: 1,
      invalidateOnRefresh: true,

      /* Bez scrub-a. ScrollTrigger ovde nije pogon animacije nego samo
         izvor jednog broja — koji je korak na redu. */
      onUpdate: (self) => {
        // dok kod vodi skrol, slike ne treba da proleću — vidi najaviSkok()
        if (vodiKod) return;
        /* Dve podele, jer se krajevi različito ponašaju.

           floor(p·n) daje svakom koraku jednaku šestinu — pa i poslednjem,
           koji tako ostane na ekranu celu poslednju šestinu puta. Na desktopu
           je to finale i tako i treba. Na telefonu je taj rep izmeren na
           240–360px skrola u kom se ništa ne menja i deluje zaglavljeno.

           round(p·(n−1)) vezuje prvi korak za sam početak a poslednji za sam
           kraj: rep se prepolovi i poslednji korak dođe tik pred otkačinjanje. */
        const i = usko
          ? Math.min(n - 1, Math.round(self.progress * (n - 1)))
          : Math.min(n - 1, Math.floor(self.progress * n));
        prikazi(i);
      },
    });
  }

  /* ---------- 10b. ČESTA PITANJA ----------
     <details> nema nikakvu nativnu animaciju: sadržaj se pojavi i nestane
     u jednom kadru. Zato se klik presreće i visina omotača se animira
     ručno, a atribut "open" se pomera na kraj zatvaranja i na početak
     otvaranja — tako sadržaj ostaje u DOM-u dok traje prelaz.

     Bez JS-a ili uz "smanji pokret" ponašanje ostaje nativno: pitanje se
     i dalje otvara, samo bez prelaza.                                    */
  function pitanja() {
    const spisak = $$(".pitanje");
    if (!spisak.length) return;
    if (typeof gsap === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const OTVARANJE  = .62;
    const ZATVARANJE = .48;

    spisak.forEach((det) => {
      const sazetak = $("summary", det);
      const telo = $(".pitanje__telo", det);
      if (!sazetak || !telo) return;

      let anim = null;

      sazetak.addEventListener("click", (e) => {
        e.preventDefault();
        if (anim) anim.kill();

        if (det.open) {
          anim = gsap.to(telo, {
            height: 0,
            opacity: 0,
            duration: ZATVARANJE,
            ease: "power2.inOut",
            onComplete: () => {
              det.open = false;
              gsap.set(telo, { clearProps: "height,opacity" });
              anim = null;
              if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
            },
          });
        } else {
          det.open = true;
          anim = gsap.fromTo(telo,
            { height: 0, opacity: 0 },
            {
              height: "auto",
              opacity: 1,
              duration: OTVARANJE,
              ease: "power2.out",
              onComplete: () => {
                gsap.set(telo, { clearProps: "height,opacity" });
                anim = null;
                if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
              },
            });
        }
      });
    });
  }

  /* ---------- 11. BROJAČI ----------
     Broj se penje kad njegova pločica uđe u kadar, jednom. Nula je ovde
     podatak, a ne polazna vrednost — dostava zaista košta nula dinara — pa
     se i ona odbroji do svog cilja i tu stane.                            */
  function brojaci() {
    const polja = $$("[data-broji]");
    if (!polja.length || typeof gsap === "undefined") return;

    const mirno = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ispisi = (el, v) =>
      (el.textContent = Math.round(v) + (el.dataset.sufiks || ""));

    if (mirno || typeof ScrollTrigger === "undefined") {
      polja.forEach((el) => ispisi(el, +el.dataset.broji));
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    polja.forEach((el) => {
      const cilj = +el.dataset.broji;
      if (cilj === 0) { ispisi(el, 0); return; }

      const stanje = { v: 0 };
      gsap.to(stanje, {
        v: cilj,
        duration: 1.3,
        ease: "power2.out",
        onUpdate: () => ispisi(el, stanje.v),
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });
  }

  /* ---------- START ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    kontakt();
    zivoRadnoVreme();
    mapaUFuteru();
    navigacija();
    tocak();
    izdvojeno();
    sastojci();
    meni();
    glatkoSkrol();
    uvodHero();
    pokret();   // poslednji: hvata i ono što su gornje funkcije iscrtale
    pecenje();
    pitanja();
    dugmeNaVrh();
    brojaci();
    dubina();

    // poslednje: sve visine su sada poznate, pa #hash iz adrese pogađa cilj
    gdeSmoNaStrani();
    sidroIzAdrese();
    osvezavanjeNaVrh();
  });
})();
