
/* Bergie Magic v2.8 - Music Fusion */
(() => {
  "use strict";

  function start() {
    if (document.getElementById("bm28-fusion")) return;

    const $ = id => document.getElementById(id);

    const input = $("v16Music");
    const premium = $("bm24-music");
    const studio = $("bm26-track");
    const online = $("bm27-track");

    if (!input || !premium || !studio || !online) return;

    const personal = input.closest(".v16-tools");
    const localPanel = document.querySelector(".bm26-studio");
    const onlinePanel = $("bm27-online");

    const style = document.createElement("style");

    style.textContent = `
      #bm28-fusion {
        padding: 16px;
        margin: 14px 0;
        border: 1px solid #c49a52;
        border-radius: 18px;
        background: linear-gradient(
          135deg, #30243d, #15151f
        );
        color: #f5e8d0;
      }

      #bm28-fusion h3 {
        color: #edc77d;
        margin: 0 0 12px;
      }

      #bm28-fusion select,
      #bm28-fusion input[type="range"] {
        width: 100%;
        margin: 8px 0;
      }

      #bm28-fusion button {
        min-height: 44px;
        border-radius: 12px;
      }

      .bm28-row {
        display: flex;
        gap: 8px;
        margin: 10px 0;
      }

      .bm28-row button {
        flex: 1;
      }

      #bm28-use {
        width: 100%;
        background: #b38c46;
        color: #151515;
        font-weight: bold;
      }

      #bm28-import,
      #bm28-credit {
        width: 100%;
        margin-top: 10px;
      }

      #bm28-status {
        font-size: 13px;
        line-height: 1.5;
        overflow-wrap: anywhere;
      }

      .bm28-hidden {
        display: none !important;
      }
    `;

    document.head.appendChild(style);

    const panel = document.createElement("section");
    panel.id = "bm28-fusion";

    panel.innerHTML = `
      <h3>🎧 Bergie Music</h3>

      <p>Ta bibliothèque musicale unifiée.</p>

      <label>Ambiance musicale</label>

      <select id="bm28-genre">
        <option value="">Toutes les musiques</option>
      </select>

      <label>Choisir un morceau</label>

      <select id="bm28-track"></select>

      <div class="bm28-row">
        <button type="button" id="bm28-play">
          ▶ Écouter
        </button>

        <button type="button" id="bm28-stop">
          ■ Arrêter
        </button>
      </div>

      <label>
        🔊 Volume :
        <span id="bm28-volume-label">55 %</span>
      </label>

      <input type="range"
             id="bm28-volume"
             min="0"
             max="100"
             value="55">

      <button type="button" id="bm28-use">
        ＋ Utiliser dans ma vidéo
      </button>

      <p id="bm28-status" aria-live="polite">
        Choisis ta musique.
      </p>

      <button type="button" id="bm28-import">
        📂 Importer ma musique personnelle
      </button>

      <button type="button" id="bm28-credit">
        📋 Copier les crédits musicaux
      </button>
    `;

    const anchor = onlinePanel || localPanel || personal;

    if (!anchor) return;

    anchor.before(panel);

    const genre = $("bm28-genre");
    const select = $("bm28-track");
    const status = $("bm28-status");
    const volume = $("bm28-volume");
    const originalVolume = $("v16Volume");

    const tracks = [];

    let chosen = null;
    let applied = null;
    let operation = 0;
    let pending = false;

    function category(text) {
      const t = text.toLowerCase();

      if (/disco/.test(t)) return "🪩 Disco";
      if (/funk/.test(t)) return "🎸 Funk";
      if (/latino|fiesta|cabello/.test(t)) return "💃 Latino";
      if (/dance|electro/.test(t)) return "🎧 Dance";
      if (/noël|noel|christmas/.test(t)) return "🎄 Noël";
      if (/romance|romant|love/.test(t)) return "❤️ Romance";
      if (/relax|calme/.test(t)) return "🧘 Relaxation";
      if (/magic|magie/.test(t)) return "🎩 Magie";
      if (/birthday|anniversaire|fête/.test(t)) return "🎉 Fête";
      if (/rock/.test(t)) return "🎸 Rock";

      return "🎵 Autres";
    }

    function collect(element, source) {
      Array.from(element.options).forEach(option => {
        if (!option.value || option.disabled) return;

        tracks.push({
          id: String(tracks.length),
          source,
          value: option.value,
          title: option.textContent.trim(),
          genre: category(
            option.textContent + " " + option.value
          )
        });
      });
    }

    collect(premium, "premium");
    collect(studio, "studio");
    collect(online, "online");

    const groups = [...new Set(
      tracks.map(track => track.genre)
    )];

    groups.forEach(group => {
      const option = document.createElement("option");
      option.value = group;
      option.textContent = group;
      genre.appendChild(option);
    });

    function stopAll() {
      $("bm24-stop")?.click();
      $("bm26-stop")?.click();
      $("bm27-stop")?.click();
    }

    function populate() {
      operation++;
      pending = false;
      stopAll();

      chosen = null;
      select.replaceChildren();

      const first = document.createElement("option");
      first.value = "";
      first.textContent = "Choisir un morceau";
      select.appendChild(first);

      tracks.forEach(track => {
        if (genre.value &&
            track.genre !== genre.value) return;

        const option = document.createElement("option");

        option.value = track.id;

        option.textContent =
          track.title +
          (track.source === "premium"
            ? " • Premium"
            : " • Studio");

        select.appendChild(option);
      });

      status.textContent = "Choisis ta musique.";
    }

    function change(element, value) {
      element.value = value;

      element.dispatchEvent(new Event("change", {
        bubbles: true
      }));
    }

    function waitForFile(oldFile, id, track) {
      return new Promise(resolve => {
        const startTime = Date.now();

        function check() {
          if (id !== operation) {
            resolve(false);
            return;
          }

          const file = input.files?.[0];

          if (file && file !== oldFile && file.size > 0) {
            resolve(true);
            return;
          }

          const message = track.source === "online"
            ? $("bm27-status")?.textContent || ""
            : $("bm26-status")?.textContent || "";

          if (
            /serveur bloque|impossible de charger/i
              .test(message)
            || Date.now() - startTime > 20000
          ) {
            resolve(false);
            return;
          }

          setTimeout(check, 150);
        }

        check();
      });
    }

    async function prepare(track) {
      const id = ++operation;

      pending = true;
      stopAll();

      const oldFile = input.files?.[0];

      status.textContent = "⏳ Préparation de la musique…";

      if (track.source === "premium") {
        change(premium, track.value);
      }

      if (track.source === "studio") {
        change(studio, track.value);
      }

      if (track.source === "online") {
        change(online, track.value);
        $("bm27-use")?.click();
      }

      const ok = await waitForFile(
        oldFile, id, track
      );

      if (id !== operation) return false;

      pending = false;

      if (ok) {
        applied = track;

        status.textContent =
          "✅ " + track.title +
          " — prête pour ta vidéo !";

        return true;
      }

      status.textContent =
        track.source === "online"
          ? "⚠️ Musique en ligne non chargée. " +
            "Le serveur peut bloquer son intégration."
          : "⚠️ Impossible de préparer ce morceau.";

      return false;
    }

    genre.onchange = populate;

    select.onchange = () => {
      operation++;
      pending = false;
      stopAll();

      chosen = select.value === ""
        ? null
        : tracks.find(t => t.id === select.value);

      status.textContent = chosen
        ? "🎵 " + chosen.title
        : "Choisis ta musique.";
    };

    $("bm28-play").onclick = async () => {
      if (!chosen) {
        status.textContent = "Choisis un morceau.";
        return;
      }

      const track = chosen;

      if (track.source === "online") {
        operation++;
        pending = false;
        stopAll();

        change(online, track.value);
        $("bm27-play")?.click();

        status.textContent =
          "🎶 Écoute en ligne : " + track.title;

        return;
      }

      if (applied !== track) {
        const ok = await prepare(track);
        if (!ok) return;
      }

      if (track.source === "premium") {
        $("bm24-listen")?.click();
      }

      if (track.source === "studio") {
        $("bm26-play")?.click();
      }

      status.textContent =
        "🎶 Écoute : " + track.title;
    };

    $("bm28-stop").onclick = () => {
      operation++;
      pending = false;
      stopAll();

      status.textContent = "Écoute arrêtée.";
    };

    $("bm28-use").onclick = async () => {
      if (!chosen) {
        status.textContent = "Choisis un morceau.";
        return;
      }

      if (applied === chosen && input.files?.length) {
        stopAll();

        status.textContent =
          "✅ Musique prête pour ta vidéo !";

        return;
      }

      await prepare(chosen);
    };

    $("bm28-import").onclick = () => {
      operation++;
      pending = false;
      stopAll();
      input.click();
    };

    input.addEventListener("change", () => {
      if (!pending) {
        applied = null;

        if (input.files?.length) {
          status.textContent =
            "🎵 Musique : " + input.files[0].name;
        }
      }
    });

    if (originalVolume) {
      volume.value = originalVolume.value;
    }

    function updateVolume() {
      $("bm28-volume-label").textContent =
        volume.value + " %";

      if (originalVolume) {
        originalVolume.value = volume.value;

        originalVolume.dispatchEvent(
          new Event("input", { bubbles: true })
        );
      }
    }

    volume.oninput = updateVolume;

    $("bm28-credit").onclick = () => {
      const track = applied || chosen;

      if (!track) {
        status.textContent = "Choisis une musique.";
        return;
      }

      if (track.source === "studio") {
        $("bm26-copy")?.click();
      } else if (track.source === "online") {
        $("bm27-copy")?.click();
      } else {
        status.textContent =
          "Musique générée par Bergie Music Premium.";
      }
    };

    document.addEventListener("click", event => {
      if (event.target.closest(
        "#previewVideo, #recordVideo, [data-tab]"
      )) {
        stopAll();
      }
    }, true);

    // Masquer les anciennes interfaces sans
    // supprimer leurs moteurs musicaux.

    [localPanel, onlinePanel, personal]
      .filter(Boolean)
      .forEach(element => {
        element.classList.add("bm28-hidden");
      });

    [
      "bm24-music",
      "bm24-listen",
      "bm24-stop",
      "bm24-status"
    ].forEach(id => {
      $(id)?.classList.add("bm28-hidden");
    });

    const premiumLabel = premium.closest("label");

    if (premiumLabel) {
      premiumLabel.classList.add("bm28-hidden");
    }

    populate();
    updateVolume();

    document.title = "Bergie Magic v2.8";

    const footer = document.querySelector("footer");

    if (footer) {
      footer.innerHTML = footer.innerHTML.replace(
        /Bergie Magic v2\.[4567]/g,
        "Bergie Magic v2.8"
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
