/* Il Tocco della Rosa — script del sito. Non serve modificarlo:
   i contenuti si cambiano in config.js e dati.js. */
(function () {
  var S = window.SITO || {};

  /* modalità manutenzione: tutte le pagine portano a manutenzione.html, e viceversa quando è spenta */
  var inManutenzione = /manutenzione\.html$/.test(location.pathname);
  if (S.manutenzione && !inManutenzione) { location.replace("manutenzione.html"); return; }
  if (!S.manutenzione && inManutenzione) { location.replace("index.html"); return; }
  var ICONA_ROSA = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M24 30c-7 0-11-5-11-11 4 0 7 1 9 3 0-5 1-9 2-12 1 3 2 7 2 12 2-2 5-3 9-3 0 6-4 11-11 11Z"/><path d="M24 30v12M24 38c-3-3-6-4-9-4M24 36c2-2 5-3 8-3"/></svg>';

  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function waLink(testo) { return S.whatsapp ? "https://wa.me/" + S.whatsapp + (testo ? "?text=" + encodeURIComponent(testo) : "") : ""; }
  function segnaposto(t) { return '<span class="segnaposto">' + esc(t) + "</span>"; }

  /* menu da telefono */
  var btn = document.querySelector(".menu-btn"), nav = document.querySelector("nav.principale");
  if (btn && nav) btn.addEventListener("click", function () {
    var aperto = nav.classList.toggle("aperto");
    btn.setAttribute("aria-expanded", aperto ? "true" : "false");
  });

  /* recapiti presi da config.js */
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    var l = waLink(a.getAttribute("data-wa"));
    if (l) { a.href = l; a.target = "_blank"; a.rel = "noopener"; }
    else if (a.classList.contains("wa-fisso")) a.hidden = true;
    else a.href = "contatti.html";
  });
  document.querySelectorAll("[data-wa-numero]").forEach(function (el) {
    el.innerHTML = S.whatsappVisibile ? esc(S.whatsappVisibile) : segnaposto("Numero WhatsApp da inserire");
  });
  document.querySelectorAll("[data-email]").forEach(function (el) {
    el.innerHTML = S.email ? '<a href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a>" : segnaposto("Email da inserire");
  });
  document.querySelectorAll("[data-zona]").forEach(function (el) {
    el.innerHTML = S.zona ? esc(S.zona) : segnaposto("Zona da inserire");
  });
  document.querySelectorAll("[data-instagram]").forEach(function (el) {
    if (!S.instagram) return;
    var a = el.querySelector("a");
    a.href = "https://www.instagram.com/" + encodeURIComponent(S.instagram) + "/";
    a.textContent = "@" + S.instagram;
    el.hidden = false;
  });
  // Natale: cumuli di neve sugli oggetti della sola home (la home è l'unica pagina con la sezione "apertura")
  if (S.neve && document.querySelector(".apertura")) document.documentElement.classList.add("neve-on");
  document.querySelectorAll("[data-banner-cani]").forEach(function (el) {
    var F = S.bannerFoto || [];
    if (F.length >= 3) { bannerAnimato(el, F); return; }
    el.innerHTML = S.bannerCani
      ? '<img src="foto/' + esc(S.bannerCani) + '" alt="I chihuahua dell\'allevamento Il Tocco della Rosa">'
      : '<div class="foto-vuota"><div>' + ICONA_ROSA + "Foto panoramica dei nostri cani in arrivo</div></div>";
  });
  document.querySelectorAll("[data-copertina]").forEach(function (el) {
    if (S.copertina) el.innerHTML = '<div class="petalo"><img src="foto/' + esc(S.copertina) + '" alt="Tre chihuahua dell\'allevamento Il Tocco della Rosa"></div>';
  });
  document.querySelectorAll("[data-anno]").forEach(function (el) { el.textContent = new Date().getFullYear(); });


  /* animazioni: alone e petali che seguono il mouse, schede che si inclinano, sezioni che entrano */
  var movimento = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var giri = []; // carosello delle schede con più foto (vedi giraFoto)
  var mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var ap = document.querySelector("main > section:first-child");
  if (ap && movimento) {
    ap.classList.add("con-petali");
    var alone = document.createElement("div"); alone.className = "alone"; ap.prepend(alone);
    var petali = document.createElement("div"); petali.className = "petali"; petali.setAttribute("aria-hidden", "true");
    var quanti = mouse ? 18 : 9;
    for (var i = 0; i < quanti; i++) {
      var p = document.createElement("span");
      p.appendChild(document.createElement("i"));
      p.style.left = (Math.random() * 100) + "%";
      p.style.setProperty("--s", (10 + Math.random() * 16) + "px");
      p.style.setProperty("--d", (12 + Math.random() * 12) + "s");
      p.style.animationDelay = (-Math.random() * 24) + "s";
      p.dataset.k = (0.3 + Math.random()).toFixed(2);
      petali.appendChild(p);
    }
    ap.prepend(petali);
    var altezza = function () { petali.style.setProperty("--h", (ap.offsetHeight + 40) + "px"); };
    altezza(); window.addEventListener("resize", altezza);
    if (mouse) ap.addEventListener("pointermove", function (e) {
      var r = ap.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      ap.style.setProperty("--mx", x + "px"); ap.style.setProperty("--my", y + "px");
      var dx = (x / r.width - .5) * 60, dy = (y / r.height - .5) * 60;
      petali.querySelectorAll("span").forEach(function (s) {
        s.style.setProperty("--px", (-dx * s.dataset.k) + "px"); s.style.setProperty("--py", (-dy * s.dataset.k) + "px");
      });
    });
  }
  function inclina(el) {
    el.classList.add("inclina");
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      var rx = ((e.clientY - r.top) / r.height - .5) * -7, ry = ((e.clientX - r.left) / r.width - .5) * 7;
      el.style.transform = "perspective(800px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateY(-4px)";
    });
    el.addEventListener("pointerleave", function () { el.style.transform = ""; });
  }
  function animaSchede() {
    if (movimento && mouse) document.querySelectorAll(".cane:not(.inclina), .apertura .petalo:not(.inclina), .riquadro:not(.inclina), form.modulo:not(.inclina)").forEach(function (el) {
      if (el.matches("form.modulo")) return; inclina(el);
    });
  }
  window.animaSchede = animaSchede;
  if (movimento && "IntersectionObserver" in window) {
    var oss = new IntersectionObserver(function (voci) {
      voci.forEach(function (v) { if (v.isIntersecting) { v.target.classList.add("vista"); oss.unobserve(v.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".sezione .intestazione, .punto, .tempo li, .duo > *, .persona").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) return; /* ciò che si vede già all'apertura resta fermo */
      el.classList.add("entra"); oss.observe(el);
    });
  }


  /* cambiando pagina si riparte sempre dall'alto (salvo link a un punto preciso con #) */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (!location.hash) { window.scrollTo(0, 0); window.addEventListener("load", function () { window.scrollTo(0, 0); }); }

  /* dissolvenza in uscita quando si va su un'altra pagina del sito */
  if (movimento) {
    document.addEventListener("click", function (e) {
      var a = e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target === "_blank" || a.hasAttribute("download")) return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
      if (url.pathname === location.pathname && url.hash) return;
      e.preventDefault();
      document.documentElement.classList.add("in-uscita");
      setTimeout(function () { location.href = url.href; }, 180);
    });
    window.addEventListener("pageshow", function (e) { if (e.persisted) document.documentElement.classList.remove("in-uscita"); });
  }

  /* scheda di un cane o cucciolo */
  function foto(file, alt) {
    // più foto (lista): carosello a dissolvenza, come nella galleria
    if (Array.isArray(file) && file.length > 1) return '<div class="petalo giostra">' + file.map(function (f, i) { return '<img class="giro' + (i ? "" : " on") + '" src="foto/' + esc(f) + '" alt="' + esc(alt) + '" loading="lazy">'; }).join("") + "</div>";
    if (Array.isArray(file)) file = file[0];
    if (file) return '<div class="petalo"><img src="foto/' + esc(file) + '" alt="' + esc(alt) + '" loading="lazy"></div>';
    return '<div class="petalo foto-vuota"><div>' + ICONA_ROSA + "Foto in arrivo</div></div>";
  }
  // video di un cucciolo: tutta l'inquadratura visibile (nessun ritaglio), stessa misura delle foto
  function videoCucciolo(c) {
    return '<div class="petalo video-cucciolo"><video src="foto/' + esc(c.video) + '" controls muted playsinline preload="metadata" aria-label="Video di ' + esc(c.nome) + '"></video></div>';
  }
  // (v40) foto e video insieme: le foto girano come sempre, il video è l'ultimo della giostra
  function fotoEVideo(c) {
    var ff = Array.isArray(c.foto) ? c.foto : (c.foto ? [c.foto] : []);
    if (!c.video) return foto(c.foto, c.nome);
    if (!ff.length) return videoCucciolo(c);
    return '<div class="petalo giostra con-video">' + ff.map(function (f, i) { return '<img class="giro' + (i ? "" : " on") + '" src="foto/' + esc(f) + '" alt="' + esc(c.nome) + '" loading="lazy">'; }).join("") +
      '<video class="giro" src="foto/' + esc(c.video) + '" controls muted playsinline preload="metadata" aria-label="Video di ' + esc(c.nome) + '"></video></div>';
  }
  function scheda(c, cucciolo) {
    var pelo = c.pelo === "PC" ? "Pelo corto" : c.pelo === "PL" ? "Pelo lungo" : "";
    var sesso = c.sesso === "F" ? (cucciolo ? "Femmina" : "Fattrice") : (cucciolo ? "Maschio" : "Stallone");
    var righe = "";
    if (c.colore) righe += "<dt>Colore</dt><dd>" + esc(c.colore) + "</dd>";
    if (c.nascita) righe += "<dt>" + (cucciolo ? "Nato il" : "Nascita") + "</dt><dd>" + esc(c.nascita) + "</dd>";
    if (c.madre || c.padre) righe += "<dt>Genitori</dt><dd>" + esc(c.madre) + " × " + esc(c.padre) + "</dd>";
    if (c.origine) righe += "<dt>Origine</dt><dd>" + esc(c.origine) + "</dd>";
    if (c.test && c.test.length) righe += "<dt>Test sanitari</dt><dd>" + c.test.map(function (t) { return esc(t.nome) + ": <strong>" + esc(t.esito) + "</strong>"; }).join("<br>") + "</dd>";
    if (c.dna) righe += "<dt>DNA</dt><dd>Depositato ENCI</dd>";
    if (c.titoli && c.titoli.length) righe += "<dt>Titoli</dt><dd>" + c.titoli.map(esc).join("<br>") + "</dd>";
    var stato = c.stato ? '<span class="etichetta ' + (c.stato === "Disponibile" ? "ok" : c.stato === "Prenotato" ? "pr" : c.stato === "Non disponibile" ? "nd" : "") + '">' + esc(c.stato) + "</span>" : "";
    return '<article class="cane">' + fotoEVideo(c) +(c.credito ? '<p class="credito">' + esc(c.credito) + "</p>" : "") + (c.didascalia ? '<p class="credito">' + esc(c.didascalia) + "</p>" : "") +
      '<div class="corpo"><div class="etichette">' + (c.sesso ? '<span class="etichetta ' + (c.sesso === "F" ? "f" : "m") + '">' + sesso + "</span>" : "") +
      (pelo ? '<span class="etichetta">' + pelo + "</span>" : "") + stato + "</div>" +
      "<h3>" + esc(c.pedigree || c.nome || "Cucciolo") + "</h3>" + (c.pedigree ? '<p class="detto">' + (c.sesso === "F" ? "detta " : "detto ") + esc(c.nome) + "</p>" : "") + "<dl>" + righe + "</dl>" +
      (c.nota ? '<p class="nota">' + esc(c.nota) + "</p>" : "") +
      (cucciolo && c.stato === "Disponibile" ? '<a class="btn wa" data-wa href="' + (waLink("Ciao, vorrei informazioni sul cucciolo " + (c.nome || "") + " (" + c.madre + " × " + c.padre + ")") || "contatti.html") + '" target="_blank" rel="noopener">Chiedi informazioni</a>' : "") +
      "</div></article>";
  }


  /* banner animato: sfondo sfocato che si dissolve, cartoline che si alternano, petali */
  function bannerAnimato(el, F) {
    var src = function (f) { return "foto/banner/" + esc(f); };
    var bg = F.map(function (f, i) { return '<div class="bn-bg' + (i === 0 ? " on" : "") + '" style="background-image:url(' + src(f) + ')"></div>'; }).join("");
    // la foto "fissa" (config bannerCentro) resta sempre al centro, le altre scorrono ai lati
    var fissa = S.bannerCentro && F.indexOf(S.bannerCentro) >= 0 ? S.bannerCentro : null;
    var giro = fissa ? F.filter(function (f) { return f !== fissa; }) : F;
    var fotoCarta = function (k, i) {
      if (fissa && k === 3) return fissa;
      var pos = fissa && k > 3 ? k - 1 : k;
      return giro[(i + pos) % giro.length];
    };
    var carte = [0, 1, 2, 3, 4, 5, 6].map(function (k) {
      return '<figure class="bn-carta bn-c' + k + '"><img src="' + src(fotoCarta(k, 0)) + '" alt=""><img src="' + src(fotoCarta(k, 0)) + '" alt="" class="bn-next"></figure>';
    }).join("");
    var petali = "";
    if (S.neve) {
      // fiocchi di neve (Natale): meno fiocchi sul telefono
      var nFiocchi = window.innerWidth < 640 ? 22 : 42;
      for (var q = 0; q < nFiocchi; q++) {
        var misura = (3.5 + Math.random() * 6).toFixed(1);
        petali += '<i style="left:' + (Math.random() * 100).toFixed(1) + "%;width:" + misura + "px;height:" + misura + "px;opacity:" + (0.55 + Math.random() * 0.4).toFixed(2) + ";animation-delay:-" + (Math.random() * 10).toFixed(1) + "s;animation-duration:" + (6 + Math.random() * 6).toFixed(1) + 's"></i>';
      }
    } else {
      for (var p = 0; p < 14; p++) petali += '<i style="left:' + Math.round(Math.random() * 100) + "%;animation-delay:" + (Math.random() * 9).toFixed(1) + "s;animation-duration:" + (7 + Math.random() * 6).toFixed(1) + 's"></i>';
    }
    if (S.neve) el.classList.add("bn-neve");
    el.classList.add("bn");
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", "Foto dei Chihuahua dell'allevamento Il Tocco della Rosa");
    el.innerHTML = bg + '<div class="bn-velo"></div><div class="bn-carte">' + carte + '</div><div class="bn-petali" aria-hidden="true">' + petali + "</div>";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var i = 0, sfondi = el.querySelectorAll(".bn-bg"), cards = el.querySelectorAll(".bn-carta");
    setInterval(function () {
      i = (i + 1) % F.length;
      sfondi.forEach(function (b, j) { b.classList.toggle("on", j === i); });
      cards.forEach(function (c, k) {
        if (fissa && k === 3) return;
        setTimeout(function () {
          var a = c.querySelector("img:not(.bn-next)"), n = c.querySelector(".bn-next");
          n.src = src(fotoCarta(k, i));
          c.classList.add("cambia");
          setTimeout(function () { a.src = n.src; c.classList.remove("cambia"); }, 1200);
        }, k * 250);
      });
    }, 5200);
  }

  /* pagina I nostri cani */
  var gCani = document.getElementById("griglia-cani");
  if (gCani) {
    var filtro = "tutti";
    var disegna = function () {
      var lista = (window.CANI || []).filter(function (c) {
        if (c.veterano) return false; // i veterani stanno solo nella loro sezione
        return filtro === "tutti" || filtro === c.sesso || filtro === c.pelo;
      });
      gCani.innerHTML = lista.map(function (c) { return scheda(c, false); }).join("") || '<p class="muted">Nessun cane per questo filtro.</p>';
      animaSchede();
      giraFoto();
    };
    document.querySelectorAll(".filtri button").forEach(function (b) {
      b.addEventListener("click", function () {
        filtro = b.getAttribute("data-filtro");
        document.querySelectorAll(".filtri button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        disegna();
      });
    });
    disegna();
  }
  var gVet = document.getElementById("griglia-veterani");
  if (gVet) {
    gVet.innerHTML = (window.CANI || []).filter(function (c) { return c.veterano; }).map(function (c) { return scheda(c, false); }).join("");
    animaSchede();
  }

  /* schede con più foto: cambio a dissolvenza ogni 3 secondi (fermo se è attivo "riduci movimento") */
  // (v31) usata anche in "I nostri cani": a ogni nuovo disegno delle schede (filtri) i giri vecchi si fermano e ripartono sulle schede nuove (la lista "giri" è dichiarata in alto, vicino a "movimento")
  // (v40) un tocco sulla foto passa alla successiva (serve anche con "riduci movimento", dove la giostra è ferma)
  function avantiGiostra(g, daSola) {
    var gi = g.querySelectorAll(".giro"); if (gi.length < 2) return;
    var n = 0; gi.forEach(function (e, i) { if (e.classList.contains("on")) n = i; });
    // sul video la giostra automatica aspetta che finisca (o che il visitatore lo fermi)
    if (daSola && gi[n].tagName === "VIDEO" && !gi[n].paused && !gi[n].ended) return;
    if (gi[n].tagName === "VIDEO") { try { gi[n].pause(); } catch (e) {} }
    gi[n].classList.remove("on"); n = (n + 1) % gi.length; gi[n].classList.add("on");
    if (gi[n].tagName === "VIDEO" && daSola) { try { gi[n].currentTime = 0; var pr = gi[n].play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} }
  }
  function giraFoto() {
    giri.forEach(clearInterval); giri = [];
    document.querySelectorAll(".giostra").forEach(function (g) {
      if (g.querySelectorAll(".giro").length < 2) return;
      if (!g.dataset.tocco) { g.dataset.tocco = "1"; g.style.cursor = "pointer";
        g.addEventListener("click", function (e) { if (e.target.tagName !== "VIDEO") avantiGiostra(g, false); }); }
      if (movimento) giri.push(setInterval(function () { avantiGiostra(g, true); }, 3000));
    });
  }

  /* pagina Cuccioli */
  var gCuc = document.getElementById("griglia-cuccioli");
  if (gCuc) {
    var cuc = window.CUCCIOLI || [];
    if (cuc.length) {
      gCuc.innerHTML = cuc.map(function (c) { return scheda(c, true); }).join("");
      giraFoto();
    } else gCuc.hidden = true;
    // il box "lista d'attesa" si vede solo se nessun cucciolo è disponibile
    var boxAttesa = document.getElementById("nessun-cucciolo");
    if (boxAttesa) boxAttesa.hidden = cuc.some(function (c) { return c.stato === "Disponibile"; });
  }

  /* galleria */
  var gal = document.getElementById("galleria");
  if (gal) {
    var foto_ = window.GALLERIA || [];
    var sezioni = ["Nati da noi", "Vita in allevamento", "Le famiglie dei nostri cuccioli", "Esposizioni"];
    var voce = function (f, i) {
      if (f.tiktok) return '<figure class="video"><div class="video-tt video-tt-chiuso" data-tiktok="' + esc(f.tiktok) + '" data-titolo="' + esc(f.testo || "Video TikTok") + '"><div class="video-tt-box"><p class="video-tt-t">Video di TikTok</p><button type="button" class="btn video-tt-btn">Guarda il video</button><p class="video-tt-n">Il video parte da TikTok solo se lo scegli tu: TikTok può usare cookie e vedere il tuo indirizzo IP.</p></div></div>' +
        (f.testo ? "<figcaption>" + esc(f.testo) + "</figcaption>" : "") + "</figure>";
      return '<figure><button type="button" data-i="' + i + '" aria-label="Ingrandisci: ' + esc(f.testo) + '"><div class="petalo"><img src="foto/' + esc(f.file) + '" alt="' + esc(f.testo) + '" loading="lazy"></div></button>' +
          (f.testo ? "<figcaption>" + esc(f.testo) + "</figcaption>" : "") + "</figure>";
    };
    // foto con lo stesso "evento": una sola scheda con la copertina, un clic apre tutte le foto dell'evento
    var schede = function (elenco) {
      var visti = {}, h = "";
      elenco.forEach(function (x) {
        if (!x.f.evento) { h += voce(x.f, x.i); return; }
        if (visti[x.f.evento]) return; visti[x.f.evento] = 1;
        var gruppo = elenco.filter(function (y) { return y.f.evento === x.f.evento; });
        var cop = gruppo.filter(function (y) { return y.f.copertina; })[0] || gruppo[0];
        var ids = gruppo.map(function (y) { return y.i; }).join(",");
        var conta = gruppo.length + (gruppo.length > 1 ? " foto" : " foto");
        h += '<figure><button type="button" data-ev="' + ids + '" data-i="' + cop.i + '" aria-label="Apri ' + esc(x.f.evento) + '"><div class="petalo' + (cop.f.diploma ? " doc" : "") + '"><img src="foto/' + esc(cop.f.file) + '" alt="' + esc(x.f.evento) + '" loading="lazy"></div></button>' +
          "<figcaption>" + esc(x.f.evento) + (x.f.data ? "<br><small>" + esc(x.f.data) + " · " + conta + "</small>" : "<br><small>" + conta + "</small>") + "</figcaption></figure>";
      });
      return h;
    };
    var parametri = new URLSearchParams(location.search);
    var qs = parametri.get("sezione"), qcane = parametri.get("cane"), html = "";
    if (qcane && !qs) {
      // pagina di un cane (cane.html?cane=Gino): nome da pedigree, titoli e tutte le sue foto
      var nomeCane = qcane;
      var datiCane = (window.CANI || []).filter(function (d) { return d.nome === nomeCane; })[0];
      var espCane = (window.ESPOSITORI || {})[nomeCane] || {};
      var titoloCane = datiCane && datiCane.pedigree ? datiCane.pedigree : espCane.nome || nomeCane;
      var titoliCane = datiCane && datiCane.titoli ? datiCane.titoli : espCane.titoli || [];
      var h1c = document.querySelector(".intestazione h1"), tc = document.getElementById("cane-titoli");
      if (h1c) h1c.textContent = titoloCane;
      var td = window.TOPDOG, conTopdog = td && td.cane === nomeCane && tc;
      if (tc) tc.textContent = (conTopdog ? titoliCane.filter(function (t) { return t.indexOf("Top Dog") < 0; }) : titoliCane).join(" · ");
      if (conTopdog) {
        var boxTd = document.createElement("div"); boxTd.className = "topdog-box";
        boxTd.innerHTML = (td.logo ? '<img src="' + esc(td.logo) + '" alt="" width="64" height="70" onerror="this.remove()">' : "") + "<p><strong>" + esc(td.titolo).replace(/Gino-PL/g, '<span class="nb">Gino-PL</span>') + "</strong><br>" + esc(td.dettaglio).replace(/(Lind Rose-PL|Kotaro-PL Dogydotchi)/g, '<span class="nb">$1</span>') + "</p>";
        tc.parentNode.insertBefore(boxTd, tc);
      }
      document.title = titoloCane + " · Il Tocco della Rosa";
      var fotoCane = foto_.map(function (f, i) { return f.cane === nomeCane && f.file ? { f: f, i: i } : null; }).filter(Boolean);
      if (!fotoCane.length) html = '<figure><div class="petalo foto-vuota"><div>' + ICONA_ROSA + "Foto in arrivo</div></div></figure>";
      else {
        var idsCane = fotoCane.map(function (x) { return x.i; }).join(",");
        html = fotoCane.map(function (x) {
          return '<figure><button type="button" data-ev="' + idsCane + '" data-i="' + x.i + '" aria-label="Ingrandisci: ' + esc(x.f.testo) + '"><div class="petalo"><img src="foto/' + esc(x.f.file) + '" alt="' + esc(x.f.testo) + '" loading="lazy"></div></button></figure>';
        }).join("");
      }
    } else if (qs && sezioni.indexOf(qs) >= 0) {
      // pagina di una sezione: tutti i video e le foto di quell'argomento
      var h1 = document.querySelector(".intestazione h1"), ld = document.querySelector(".intestazione .lead");
      var titoloSezione = qs === "Esposizioni" ? "Esposizioni - i nostri campioni" : qs;
      if (h1) h1.textContent = titoloSezione;
      if (ld) ld.innerHTML = '<a href="galleria.html">← Tutta la galleria</a>';
      document.title = titoloSezione + " · Il Tocco della Rosa";
      var qui = foto_.map(function (f, i) { return f.sezione === qs ? { f: f, i: i } : null; }).filter(Boolean);
      var cani_ = []; qui.forEach(function (x) { if (x.f.cane && cani_.indexOf(x.f.cane) < 0) cani_.push(x.f.cane); });
      var qc = new URLSearchParams(location.search).get("cane");
      if (qs === "Esposizioni" && qui.some(function (x) { return x.f.cane; })) {
        var elencoCani = (window.ESPOSITORI_ORDINE || []).slice(); qui.forEach(function (x) { if (x.f.cane && elencoCani.indexOf(x.f.cane) < 0) elencoCani.push(x.f.cane); });
        var datiDi = function (n) { return (window.CANI || []).filter(function (d) { return d.nome === n; })[0]; };
        var titoliDi = function (n) { var c = datiDi(n), e = (window.ESPOSITORI || {})[n]; return c && c.titoli ? c.titoli : (e && e.titoli) || []; };
        var nomeDi = function (n) { var c = datiDi(n), e = (window.ESPOSITORI || {})[n]; return c && c.pedigree ? c.pedigree : (e && e.nome) || n; };
        // una scheda per cane: foto di copertina, poi nome da pedigree e titoli (come prima). Un clic apre la pagina del cane con tutte le sue foto
        html = elencoCani.map(function (n) {
          var mie = qui.filter(function (x) { return x.f.cane === n; });
          var copC = (window.COPERTINE_CANE || {})[n] || (mie[0] && mie[0].f.file);
          var tt = titoliDi(n);
          var info = "<figcaption><strong>" + esc(nomeDi(n)) + "</strong>" + (tt.length ? "<br><small>" + tt.map(esc).join(" · ") + "</small>" : "") + "</figcaption>";
          if (!copC) return '<figure>' + info + '<div class="petalo foto-vuota"><div>' + ICONA_ROSA + "Foto in arrivo</div></div></figure>";
          return '<figure class="cartella">' + info + '<a href="cane.html?cane=' + encodeURIComponent(n) + '"><div class="album"><span class="foglio f1"></span><span class="foglio f2"></span><div class="copertina-sez"><img src="foto/' + esc(copC) + '" alt="" loading="lazy"></div>' + (window.TOPDOG && window.TOPDOG.cane === n ? '<span class="pill-topdog">★ Top Dog ' + esc(window.TOPDOG.anno) + "</span>" : "") + '<span class="titolo-sez">' + esc(n) + '</span><span class="conta">Apri la scheda · ' + mie.length + " foto</span></div></a></figure>";
        }).join("");
        var senza = qui.filter(function (x) { return !x.f.cane; });
        if (senza.length) html += senza.map(function (x) { return voce(x.f, x.i); }).join("");
      } else if (!qui.length) html = '<figure><div class="petalo foto-vuota"><div>' + ICONA_ROSA + "Foto in arrivo</div></div></figure>";
      else if (!cani_.length) html = qui.map(function (x) { return voce(x.f, x.i); }).join("");
      else {
        // sezione catalogata per cane: un blocco con titoli per ciascuno, poi le foto senza cane
        var blocco = function (nome, titoli, elenco) {
          return '<div class="gruppo-cane"><h2>' + esc(nome) + "</h2>" + (titoli ? '<p class="titoli-cane">' + esc(titoli) + "</p>" : "") +
            '<div class="griglia-cane">' + schede(elenco) + "</div></div>";
        };
        cani_.forEach(function (n) {
          var c = (window.CANI || []).filter(function (d) { return d.nome === n; })[0];
          var tt = c && c.titoli ? c.titoli : (window.ESPOSITORI || {})[n];
          html += blocco(c && c.pedigree ? c.pedigree : n, tt ? tt.join(" · ") : "", qui.filter(function (x) { return x.f.cane === n; }));
        });
        var altre = qui.filter(function (x) { return !x.f.cane; });
        if (altre.length) html += blocco("Altre foto", "", altre);
      }
    } else {
      // galleria: foto senza sezione, poi una casella per ogni sezione
      html = foto_.map(function (f, i) { return f.sezione ? "" : voce(f, i); }).join("");
      sezioni.forEach(function (t) {
        var dentro = foto_.filter(function (f) { return f.sezione === t; });
        if (!dentro.length) { html += '<figure><div class="petalo foto-vuota"><div>' + ICONA_ROSA + "Foto in arrivo</div></div><figcaption>" + t + "</figcaption></figure>"; return; }
        var nv = dentro.filter(function (f) { return f.tiktok; }).length, nf = dentro.length - nv;
        var conta = [nv ? nv + (nv > 1 ? " video" : " video") : "", nf ? nf + (nf > 1 ? " foto" : " foto") : ""].filter(Boolean).join(" · ");
        var prima = dentro.filter(function (f) { return f.file; })[0];
        var cop = (window.COPERTINE_GALLERIA || {})[t] || (prima && prima.file);
        // carosello veloce delle foto della sezione (senza diplomi) al posto della copertina fissa
        var giro = t === "Esposizioni" ? dentro.filter(function (f) { return f.file && !f.diploma; }) : [];
        var fondo = cop ? '<img' + (/originale/.test(cop) ? ' class="intera"' : '') + ' src="foto/' + esc(cop) + '" alt="" loading="lazy">' : '<span class="disegno">' + ICONA_ROSA + "</span>";
        if (giro.length > 1) fondo = giro.map(function (f, n) { return '<img class="giro' + (n ? "" : " on") + '" src="foto/' + esc(f.file) + '" alt="" loading="lazy">'; }).join("");
        html += '<figure class="cartella"><a href="galleria.html?sezione=' + encodeURIComponent(t) + '"><div class="album"><span class="foglio f1"></span><span class="foglio f2"></span><div class="copertina-sez">' + fondo +
          (nv ? '<span class="play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>' : "") +
          '<span class="titolo-sez">' + t + '</span><span class="conta">Apri la galleria · ' + conta + "</span></div></div></a></figure>";
      });
    }
    gal.innerHTML = html;
    gal.querySelectorAll(".copertina-sez").forEach(function (cs) {
      var gi = cs.querySelectorAll("img.giro"); if (gi.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      var n = 0; setInterval(function () { gi[n].classList.remove("on"); n = (n + 1) % gi.length; gi[n].classList.add("on"); }, 900);
    });
    // il video di TikTok si carica solo quando il visitatore preme "Guarda il video" (privacy: prima TikTok non viene contattato)
    gal.addEventListener("click", function (e) {
      var bt = e.target.closest(".video-tt-btn"); if (!bt) return;
      var box = bt.closest(".video-tt"); if (!box || !box.getAttribute("data-tiktok")) return;
      var fr = document.createElement("iframe");
      fr.src = "https://www.tiktok.com/player/v1/" + encodeURIComponent(box.getAttribute("data-tiktok")) + "?rel=0";
      fr.title = box.getAttribute("data-titolo") || "Video TikTok";
      fr.setAttribute("allow", "fullscreen; encrypted-media; picture-in-picture");
      box.classList.remove("video-tt-chiuso"); box.textContent = ""; box.appendChild(fr);
    });
    gal.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-i]"); if (!b) return;
        var lista = (b.getAttribute("data-ev") || b.getAttribute("data-i")).split(",").map(Number), pos = 0;
        pos = Math.max(0, lista.indexOf(+b.getAttribute("data-i")));
        var box = document.createElement("div");
        box.className = "lightbox"; box.setAttribute("role", "dialog");
        var disegna = function () {
          var f = foto_[lista[pos]];
          box.setAttribute("aria-label", f.testo || "Foto");
          box.innerHTML = '<button type="button" data-az="x">Chiudi</button><figure style="margin:0"><img src="foto/' + esc(f.file) + '" alt="' + esc(f.testo) + '"><p>' + esc(f.testo) + (lista.length > 1 ? " · " + (pos + 1) + "/" + lista.length : "") + "</p></figure>" +
            (lista.length > 1 ? '<div class="sfoglia"><button type="button" data-az="p">‹ Precedente</button><button type="button" data-az="n">Successiva ›</button></div>' : "");
        };
        var chiudi = function () { box.remove(); document.removeEventListener("keydown", tasto); b.focus(); };
        var vai = function (d) { pos = (pos + d + lista.length) % lista.length; disegna(); };
        var tasto = function (ev) { if (ev.key === "Escape") chiudi(); else if (lista.length > 1 && ev.key === "ArrowRight") vai(1); else if (lista.length > 1 && ev.key === "ArrowLeft") vai(-1); };
        box.addEventListener("click", function (ev) {
          var az = ev.target.getAttribute && ev.target.getAttribute("data-az");
          if (ev.target === box || az === "x") chiudi(); else if (az === "n") vai(1); else if (az === "p") vai(-1);
        });
        document.addEventListener("keydown", tasto);
        disegna(); document.body.appendChild(box); box.querySelector("button").focus();
      });
  }

  /* modulo contatti */
  var form = document.getElementById("modulo-contatti");
  if (form) {
    var esito = document.getElementById("esito");
    var mostra = function (tipo, testo) { esito.className = "esito " + tipo; esito.textContent = testo; esito.hidden = false; esito.setAttribute("tabindex", "-1"); setTimeout(function () { try { esito.scrollIntoView({ behavior: "smooth", block: "center" }); esito.focus({ preventScroll: true }); } catch (x) { esito.scrollIntoView(); } }, 80); };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var d = new FormData(form);
      if (d.get("botcheck")) return;
      var riepilogo = "Nome: " + d.get("nome") + "\nTelefono: " + (d.get("telefono") || "-") + "\nEmail: " + d.get("email") + "\nCittà: " + (d.get("citta") || "-") +
        "\nInteresse: " + (d.get("interesse") || "-") + "\nPelo preferito: " + (d.get("pelo") || "indifferente") + "\n\n" + d.get("messaggio");
      if (!S.web3formsKey) {
        var l = waLink("Ciao, vi scrivo dal sito.\n\n" + riepilogo);
        if (l) { window.open(l, "_blank", "noopener"); mostra("ok", "Ti abbiamo aperto WhatsApp con il messaggio già scritto: premi Invia per mandarcelo."); }
        else mostra("errore", "Il modulo non è ancora attivo. Nel frattempo scrivici su WhatsApp o su Facebook.");
        return;
      }
      /* copia delle richieste nello Sheet "Richieste" (Google Apps Script); l'email Web3Forms resta attiva */
      if (S.sheetUrl) {
        try {
          var r = new URLSearchParams();
          ["nome", "telefono", "email", "citta", "interesse", "pelo", "messaggio"].forEach(function (k) { r.append(k, d.get(k) || ""); });
          fetch(S.sheetUrl, { method: "POST", body: r, mode: "no-cors", keepalive: true }).catch(function () {});
        } catch (x) {}
      }
      d.append("access_key", S.web3formsKey);
      d.append("subject", "Nuovo messaggio dal sito – " + d.get("nome"));
      d.append("from_name", "Sito Il Tocco della Rosa");
      var invia = form.querySelector("button[type=submit]");
      invia.disabled = true; invia.textContent = "Invio in corso…";
      fetch("https://api.web3forms.com/submit", { method: "POST", body: d })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j.success) { form.reset(); mostra("ok", "Grazie! Abbiamo ricevuto il tuo messaggio e ti risponderemo al più presto."); }
          else throw new Error(j.message);
        })
        .catch(function () { mostra("errore", "L'invio non è riuscito. Riprova tra poco oppure scrivici su WhatsApp."); })
        .then(function () { invia.disabled = false; invia.textContent = "Invia il messaggio"; });
    });
  }
  animaSchede();

  // contatti.html?modulo: mostra solo il modulo, a tutta pagina
  if (/[?&]modulo\b/.test(location.search) && document.getElementById("modulo-contatti")) {
    document.body.classList.add("solo-modulo");
    var h = document.querySelector(".intestazione h1"); if (h) h.textContent = "Lista d'attesa";
  }

  // riquadro foto a rotazione automatica (pagina Genetica)
  document.querySelectorAll("[data-rotazione]").forEach(function (box) {
    var figure = box.querySelectorAll("figure"), punti = box.querySelectorAll(".punti-rot button"), corrente = 0, timer = null;
    function mostra(n) {
      corrente = (n + figure.length) % figure.length;
      figure.forEach(function (f, i) { f.classList.toggle("attiva", i === corrente); });
      punti.forEach(function (p, i) { p.classList.toggle("attivo", i === corrente); });
    }
    function avvia() { if (!timer && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(function () { mostra(corrente + 1); }, 5000); }
    function ferma() { clearInterval(timer); timer = null; }
    punti.forEach(function (p, i) { p.addEventListener("click", function () { mostra(i); }); });
    box.addEventListener("mouseenter", ferma); box.addEventListener("mouseleave", avvia);
    avvia();
  });
})();
