
/* Bergie Magic v2.6 - Studio Music */
(() => {
  "use strict";

  if (window.BergieMagicV26) return;
  window.BergieMagicV26 = true;

  const tracks = {
    disco: {
      title: "Stringed Disco",
      artist: "Kevin MacLeod",
      category: "Disco rétro",
      file: "Stringed Disco.mp3",
      bpm: 118,
      license: "CC BY 3.0",
      source: "https://incompetech.com/",
      licenseUrl:
        "https://creativecommons.org/licenses/by/3.0/"
    }
  };

  function start() {
    const $ = id => document.getElementById(id);

    const input = $("v16Music");

    if (!input) return;

    const style = document.createElement("style");

    style.textContent = `
      .bm26-studio {
        padding: 16px;
        margin: 14px 0;
        border: 1px solid #c49a52;
        border-radius: 16px;
        background: linear-gradient(
          135deg,
          #292033,
          #181722
        );
        color: #f5e8d0;
      }

      .bm26-studio h3 {
        color: #edc77d;
        margin: 0 0 8px;
      }

      .bm26-studio p {
        font-size: 13px;
        line-height: 1.5;
      }

      .bm26-studio a {
        color: #edc77d;
      }

      .bm26-actions {
        display: flex;
        gap: 8px;
        margin-top: 12px;
      }

      .bm26-actions button {
        flex: 1;
      }

      #bm26-credits {
        font-size: 11px;
        opacity: 0.85;
        overflow-wrap: anywhere;
      }
    `;

    document.head.appendChild(style);

    const panel = document.createElement("section");

    panel.className = "bm26-studio";

    panel.innerHTML = `
      <h3>🎧 Bergie Studio Music</h3>

      <p>
        De véritables musiques instrumentales
        pour tes créations.
      </p>

      <label>
        Choisir un morceau
        <select id="bm26-track">
          <option value="">
            Choisir une musique
          </option>
        </select>
      </label>

      <div class="bm26-actions">
        <button type="button" id="bm26-play">
          ▶ Écouter
        </button>

        <button type="button" id="bm26-stop">
          ■ Arrêter
        </button>
      </div>

      <p id="bm26-status" aria-live="polite">
        🪩 Collection Studio Music
      </p>

      <div id="bm26-credits"></div>

      <button type="button"
              id="bm26-copy"
              style="width:100%;margin-top:10px"
              hidden>
        📋 Copier les crédits musicaux
      </button>
    `;

    const target =
      $("bm24-music")?.closest("label")?.parentElement
      || input.closest(".v16-tools")
      || input.parentElement;

    target.before(panel);

    const select = $("bm26-track");
    const status = $("bm26-status");
    const credits = $("bm26-credits");
    const copy = $("bm26-copy");

    const audio = new Audio();
    const cache = new Map();

    let activeTrack = null;
    let selectedFile = null;
    let audioUrl = null;
    let internal = false;
    let requestId = 0;

    Object.entries(tracks).forEach(([key, track]) => {
      const option = document.createElement("option");

      option.value = key;
      option.textContent =
        "🪩 " + track.title +
        " — " + track.category;

      select.appendChild(option);
    });

    function stopAudio() {
      audio.pause();

      audio.removeAttribute("src");
      audio.load();

      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
        audioUrl = null;
      }
    }

    function attribution(track) {
      return (
        'Musique : "' + track.title + '" — ' +
        track.artist + "\n" +
        track.source + "\n" +
        "Licence : " + track.license + "\n" +
        track.licenseUrl + "\n" +
        "Extrait adapté à la durée de la vidéo."
      );
    }

    function showCredits(track) {
      credits.replaceChildren();

      copy.hidden = !track;

      if (!track) return;

      const name = document.createElement("p");

      name.textContent =
        track.title + " — " +
        track.artist + " • " +
        track.bpm + " BPM";

      const source = document.createElement("a");

      source.href = track.source;
      source.target = "_blank";
      source.rel = "noopener";
      source.textContent = "Compositeur";

      const license = document.createElement("a");

      license.href = track.licenseUrl;
      license.target = "_blank";
      license.rel = "noopener";
      license.textContent = track.license;

      credits.append(
        name,
        source,
        document.createTextNode(" • "),
        license
      );
    }

    async function prepare() {
      const id = ++requestId;

      stopAudio();

      $("bm24-stop")?.click();

      const track = tracks[select.value];

      activeTrack = null;
      selectedFile = null;

      showCredits(null);

      if (!track) {
        input.value = "";

        internal = true;

        try {
          input.dispatchEvent(new Event("change", {
            bubbles: true
          }));
        } finally {
          internal = false;
        }

        status.textContent = "Choisis une musique.";
        return;
      }

      status.textContent =
        "⏳ Chargement de " + track.title + "…";

      $("bm26-play").disabled = true;

      try {
        if (!cache.has(track.file)) {
          const url = new URL(
            encodeURIComponent(track.file),
            document.baseURI
          );

          const response = await fetch(url);

          if (!response.ok) {
            throw new Error(
              "MP3 introuvable : " + response.status
            );
          }

          const blob = await response.blob();

          if (!blob.size) {
            throw new Error("Fichier audio vide");
          }

          cache.set(
            track.file,
            new File(
              [blob],
              track.file,
              { type: "audio/mpeg" }
            )
          );
        }

        if (id !== requestId) return;

        selectedFile = cache.get(track.file);

        const transfer = new DataTransfer();

        transfer.items.add(selectedFile);

        internal = true;

        try {
          input.files = transfer.files;

          input.dispatchEvent(new Event("change", {
            bubbles: true
          }));
        } finally {
          internal = false;
        }

        activeTrack = track;

        showCredits(track);

        status.textContent =
          "✅ " + track.title +
          " — prête pour ta vidéo !";

      } catch (error) {
        if (id !== requestId) return;

        status.textContent =
          "Impossible de charger la musique : " +
          error.message;

      } finally {
        if (id === requestId) {
          $("bm26-play").disabled = false;
        }
      }
    }

    select.addEventListener("change", prepare);

    $("bm26-play").onclick = async () => {
      if (!selectedFile) {
        status.textContent =
          "Choisis d'abord un morceau.";
        return;
      }

      stopAudio();

      $("bm24-stop")?.click();

      audioUrl = URL.createObjectURL(selectedFile);

      audio.src = audioUrl;

      audio.volume =
        Number($("v16Volume")?.value ?? 55) / 100;

      try {
        await audio.play();

        status.textContent =
          "🎶 " + activeTrack.title +
          " — lecture en cours…";

      } catch (error) {
        status.textContent =
          "Impossible de lire la musique.";
      }
    };

    $("bm26-stop").onclick = () => {
      stopAudio();

      status.textContent = "Écoute arrêtée.";
    };

    audio.onended = () => {
      stopAudio();

      status.textContent = "Écoute terminée.";
    };

    $("v16Volume")?.addEventListener("input", () => {
      audio.volume =
        Number($("v16Volume").value) / 100;
    });

    input.addEventListener("change", () => {
      if (!internal) {
        requestId++;
        stopAudio();

        select.value = "";
        activeTrack = null;
        selectedFile = null;

        showCredits(null);

        $("bm26-play").disabled = false;

        status.textContent =
          "Choisis une musique Studio.";
      }
    });

    copy.onclick = async () => {
      if (!activeTrack) return;

      try {
        await navigator.clipboard.writeText(
          attribution(activeTrack)
        );

        status.textContent =
          "✅ Crédits musicaux copiés !";

      } catch (error) {
        status.textContent =
          "Impossible de copier les crédits.";
      }
    };

    // Attribution visible dans les vidéos.
    if (typeof drawVideo === "function") {
      const originalDraw = drawVideo;

      drawVideo = function (...args) {
        const result = originalDraw.apply(this, args);

        if (activeTrack && typeof vc !== "undefined") {
          const ctx = vc.getContext("2d");

          if (ctx) {
            const w = vc.width;
            const h = vc.height;
            const size = Math.max(
              10,
              Math.round(w * 0.021)
            );

            ctx.save();

            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.globalAlpha = 1;

            ctx.fillStyle = "rgba(0,0,0,0.72)";
            ctx.fillRect(0, h - size * 3.5, w, size * 3.5);

            ctx.fillStyle = "#ffffff";
            ctx.font = size + "px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            ctx.fillText(
              activeTrack.title + " — " +
              activeTrack.artist,
              w / 2,
              h - size * 2.6,
              w - 12
            );

            ctx.fillText(
              "incompetech.com • CC BY 3.0",
              w / 2,
              h - size * 1.5,
              w - 12
            );

            ctx.fillText(
              "creativecommons.org/licenses/by/3.0/",
              w / 2,
              h - size * 0.5,
              w - 12
            );

            ctx.restore();
          }
        }

        return result;
      };
    }

    ["previewVideo", "recordVideo"].forEach(id => {
      $(id)?.addEventListener("click", stopAudio, true);
    });

    document.querySelectorAll("[data-tab]").forEach(tab => {
      tab.addEventListener("click", stopAudio);
    });

    window.addEventListener("pagehide", stopAudio);

    document.title = "Bergie Magic v2.6";

    const footer = document.querySelector("footer");

    if (footer) {
      footer.innerHTML = footer.innerHTML.replace(
        /Bergie Magic v2\.5/g,
        "Bergie Magic v2.6"
      );
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, {
      once: true
    });
  } else {
    start();
  }
})();
