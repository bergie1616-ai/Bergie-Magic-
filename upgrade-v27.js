
/* Bergie Magic v2.7 - Studio Music Online */
(() => {
  "use strict";

  function start() {
    if (document.getElementById("bm27-online")) return;

    const $ = id => document.getElementById(id);
    const input = $("v16Music");

    if (!input) return;

    const tracks = [
      {
        title: "Disco con Tutti",
        genre: "Disco",
        icon: "🪩",
        bpm: 115,
        isrc: "USUAN1200091"
      },
      {
        title: "Funkorama",
        genre: "Funk",
        icon: "🎸",
        bpm: 101,
        isrc: "USUAN1100474"
      },
      {
        title: "Electro Cabello",
        genre: "Dance Latino",
        icon: "💃",
        bpm: 117,
        isrc: "USUAN1400048"
      }
    ];

    const base =
      "https://incompetech.com/music/" +
      "royalty-free/mp3-royaltyfree/";

    const license =
      "https://creativecommons.org/licenses/by/4.0/";

    const audio = new Audio();
    const cache = new Map();

    let activeTrack = null;
    let selected = null;
    let internal = false;
    let token = 0;
    let objectUrl = null;

    const style = document.createElement("style");

    style.textContent = `
      #bm27-online {
        margin: 14px 0;
        padding: 16px;
        border: 1px solid #c49a52;
        border-radius: 18px;
        background: linear-gradient(
          135deg, #30243d, #15151f
        );
        color: #f5e8d0;
      }

      #bm27-online h3 {
        color: #edc77d;
        margin: 0 0 10px;
      }

      #bm27-online button {
        min-height: 44px;
        border-radius: 12px;
      }

      #bm27-online select {
        width: 100%;
        margin: 8px 0;
      }

      .bm27-row {
        display: flex;
        gap: 8px;
        margin: 10px 0;
      }

      .bm27-row button {
        flex: 1;
      }

      #bm27-status,
      #bm27-credit {
        font-size: 12px;
        overflow-wrap: anywhere;
      }

      #bm27-online a {
        color: #edc77d;
      }

      #bm27-use {
        width: 100%;
        background: #b38c46;
        color: #151515;
        font-weight: bold;
      }
    `;

    document.head.appendChild(style);

    const panel = document.createElement("section");

    panel.id = "bm27-online";

    panel.innerHTML = `
      <h3>🎧 Studio Music Online</h3>

      <p>De vraies musiques pour tes vidéos.</p>

      <label>Ambiance musicale</label>

      <select id="bm27-genre">
        <option value="">Toutes les catégories</option>
        <option value="Disco">🪩 Disco</option>
        <option value="Funk">🎸 Funk</option>
        <option value="Dance Latino">💃 Dance Latino</option>
      </select>

      <label>Choisir un morceau</label>

      <select id="bm27-track"></select>

      <div class="bm27-row">
        <button type="button" id="bm27-play">
          ▶ Écouter
        </button>

        <button type="button" id="bm27-stop">
          ■ Arrêter
        </button>
      </div>

      <button type="button" id="bm27-use">
        ＋ Utiliser dans ma vidéo
      </button>

      <p id="bm27-status" aria-live="polite">
        🌐 Collection musicale en ligne
      </p>

      <div id="bm27-credit"></div>

      <button type="button"
              id="bm27-copy"
              style="width:100%">
        📋 Copier les crédits
      </button>
    `;

    const target =
      document.querySelector(".bm26-studio") ||
      input.closest(".v16-tools") ||
      input.parentElement;

    target.before(panel);

    const genre = $("bm27-genre");
    const select = $("bm27-track");
    const status = $("bm27-status");
    const credit = $("bm27-credit");

    function stop() {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
        objectUrl = null;
      }
    }

    function fillTracks() {
      stop();
      token++;

      select.replaceChildren();

      const first = document.createElement("option");
      first.value = "";
      first.textContent = "Choisir une musique";
      select.appendChild(first);

      tracks.forEach((track, index) => {
        if (genre.value &&
            track.genre !== genre.value) return;

        const option = document.createElement("option");

        option.value = String(index);

        option.textContent =
          track.icon + " " +
          track.title + " • " +
          track.bpm + " BPM";

        select.appendChild(option);
      });

      selected = null;
      credit.replaceChildren();
      status.textContent = "Choisis un morceau.";
    }

    function source(track) {
      return "https://incompetech.com/music/" +
        "royalty-free/index.html?isrc=" +
        track.isrc;
    }

    function attribution(track) {
      return (
        'Musique : "' + track.title + '"\n' +
        "Kevin MacLeod (incompetech.com)\n" +
        source(track) + "\n" +
        "Licence CC BY 4.0\n" +
        license + "\n" +
        "Extrait adapté à la durée de la vidéo."
      );
    }

    function showCredits(track) {
      credit.replaceChildren();

      const name = document.createElement("p");

      name.textContent =
        track.title + " — Kevin MacLeod";

      const link = document.createElement("a");

      link.href = source(track);
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "Source officielle";

      const lic = document.createElement("a");

      lic.href = license;
      lic.target = "_blank";
      lic.rel = "noopener";
      lic.textContent = "CC BY 4.0";

      credit.append(
        name,
        link,
        document.createTextNode(" • "),
        lic
      );
    }

    function getUrl(track) {
      return base +
        encodeURIComponent(track.title) +
        ".mp3";
    }

    async function getFile(track) {
      if (cache.has(track.title)) {
        return cache.get(track.title);
      }

      const response = await fetch(
        getUrl(track),
        { mode: "cors" }
      );

      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }

      const blob = await response.blob();

      if (!blob.size ||
          blob.type.includes("text/html")) {
        throw new Error("Audio indisponible");
      }

      const file = new File(
        [blob],
        track.title + ".mp3",
        { type: "audio/mpeg" }
      );

      cache.set(track.title, file);

      return file;
    }

    genre.onchange = fillTracks;

    select.onchange = () => {
      stop();
      token++;

      selected = select.value === ""
        ? null
        : tracks[Number(select.value)];

      credit.replaceChildren();

      if (selected) {
        showCredits(selected);
        status.textContent =
          "🎵 " + selected.title;
      } else {
        status.textContent = "Choisis un morceau.";
      }
    };

    $("bm27-play").onclick = async () => {
      if (!selected) {
        status.textContent =
          "Choisis d'abord une musique.";
        return;
      }

      const track = selected;
      const id = ++token;

      stop();

      $("bm26-stop")?.click();
      $("bm24-stop")?.click();

      audio.volume =
        Number($("v16Volume")?.value ?? 55) / 100;

      audio.src = getUrl(track);

      try {
        await audio.play();

        if (id !== token) return;

        status.textContent =
          "🎶 Lecture : " + track.title;

      } catch (error) {
        if (id !== token) return;

        status.textContent =
          "⚠️ Lecture en ligne indisponible.";
      }
    };

    $("bm27-stop").onclick = () => {
      token++;
      stop();
      status.textContent = "Écoute arrêtée.";
    };

    $("bm27-use").onclick = async () => {
      if (!selected) {
        status.textContent =
          "Choisis d'abord une musique.";
        return;
      }

      const track = selected;
      const id = ++token;

      stop();

      $("bm26-stop")?.click();
      $("bm24-stop")?.click();

      status.textContent =
        "⏳ Chargement automatique…";

      try {
        const file = await getFile(track);

        if (id !== token) return;

        const transfer = new DataTransfer();

        transfer.items.add(file);

        internal = true;

        try {
          input.files = transfer.files;

          input.dispatchEvent(new Event("change", {
            bubbles: true
          }));

          activeTrack = track;

        } finally {
          internal = false;
        }

        status.textContent =
          "✅ " + track.title +
          " — prête pour ta vidéo !";

      } catch (error) {
        if (id !== token) return;

        status.textContent =
          "⚠️ Le serveur bloque le chargement " +
          "ou le morceau est indisponible.";
      }
    };

    input.addEventListener("change", () => {
      if (!internal) {
        token++;
        activeTrack = null;
        stop();
      }
    });

    $("v16Volume")?.addEventListener("input", () => {
      audio.volume =
        Number($("v16Volume").value) / 100;
    });

    $("bm27-copy").onclick = async () => {
      const track = activeTrack || selected;

      if (!track) return;

      try {
        await navigator.clipboard.writeText(
          attribution(track)
        );

        status.textContent =
          "✅ Crédits copiés !";

      } catch (error) {
        status.textContent =
          "Impossible de copier les crédits.";
      }
    };

    document.addEventListener("click", event => {
      if (event.target.closest(
        "#previewVideo, #recordVideo, [data-tab], " +
        "#bm26-play, #bm24-listen"
      )) {
        token++;
        stop();
      }
    }, true);

    if (typeof drawVideo === "function") {
      const previousDraw = drawVideo;

      drawVideo = function (...args) {
        const result = previousDraw.apply(this, args);

        if (activeTrack &&
            typeof vc !== "undefined") {

          const ctx = vc.getContext("2d");

          if (!ctx) return result;

          const w = vc.width;
          const h = vc.height;

          const s = Math.max(
            10,
            Math.round(w * 0.021)
          );

          ctx.save();

          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.globalAlpha = 1;

          ctx.fillStyle = "rgba(0,0,0,0.75)";

          ctx.fillRect(
            0, h - s * 4.5, w, s * 4.5
          );

          ctx.fillStyle = "#ffffff";
          ctx.font = s + "px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";

          const lines = [
            activeTrack.title + " — Kevin MacLeod",
            "incompetech.com • " + activeTrack.isrc,
            "creativecommons.org/licenses/by/4.0/",
            "Extrait adapté à la durée de la vidéo"
          ];

          lines.forEach((line, i) => {
            ctx.fillText(
              line,
              w / 2,
              h - s * (3.8 - i),
              w - 12
            );
          });

          ctx.restore();
        }

        return result;
      };
    }

    window.addEventListener("pagehide", stop);

    fillTracks();

    document.title = "Bergie Magic v2.7";

    const footer = document.querySelector("footer");

    if (footer) {
      footer.innerHTML = footer.innerHTML.replace(
        /Bergie Magic v2\.[456]/g,
        "Bergie Magic v2.7"
      );
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      start,
      { once: true }
    );
  } else {
    start();
  }
})();
