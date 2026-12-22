
/* Bergie Magic v2.9 - Music Collection */
(() => {
  "use strict";

  function start() {
    const $ = id => document.getElementById(id);

    const panel = $("bm28-fusion");
    const input = $("v16Music");
    const genre = $("bm28-genre");
    const select = $("bm28-track");

    if (!panel || !input || !genre || !select) return;
    if (panel.dataset.collection29) return;

    panel.dataset.collection29 = "true";

    const categories = [
      ["🪩 Disco", "disco instrumental music"],
      ["🎧 Dance", "dance electronic music"],
      ["🎸 Rock", "rock instrumental music"],
      ["🎤 Pop", "pop instrumental music"],
      ["❤️ Romance", "romantic instrumental music"],
      ["💃 Latino", "latin instrumental music"],
      ["🎉 Fiesta", "party instrumental music"],
      ["🌴 Reggae", "reggae instrumental music"],
      ["🎹 Piano", "piano music"],
      ["🎄 Noël", "christmas instrumental music"],
      ["🎩 Magie", "magical fantasy music"],
      ["🎬 Cinéma", "cinematic instrumental music"],
      ["🎂 Anniversaire", "happy birthday instrumental"]
    ];

    const catalog = new Map();
    const files = new Map();

    const audio = new Audio();

    let activeTrack = null;
    let internal = false;
    let generation = 0;
    let audioUrl = null;

    const status = $("bm28-status");

    const oldGenreChange = genre.onchange;
    const oldSelectChange = select.onchange;

    const oldPlay = $("bm28-play").onclick;
    const oldUse = $("bm28-use").onclick;
    const oldStop = $("bm28-stop").onclick;
    const oldCredit = $("bm28-credit").onclick;

    const originalOptions =
      Array.from(select.options).map(o => o.cloneNode(true));

    const heading = panel.querySelector("h3");

    if (heading) {
      heading.textContent = "🎧 Bergie Music Collection";
    }

    const description = panel.querySelector("p");

    if (description) {
      description.textContent =
        "13 ambiances musicales • Collection en ligne";
    }

    const info = document.createElement("p");

    info.id = "bm29-info";
    info.style.fontSize = "12px";
    info.style.opacity = "0.85";

    status.after(info);

    const style = document.createElement("style");

    style.textContent = `
      #bm29-info {
        line-height: 1.5;
        overflow-wrap: anywhere;
      }

      #bm29-info a {
        color: #edc77d;
      }

      #bm28-fusion select {
        min-height: 46px;
      }
    `;

    document.head.appendChild(style);

    genre.replaceChildren();

    const all = document.createElement("option");

    all.value = "";
    all.textContent = "⭐ Collection originale";

    genre.appendChild(all);

    categories.forEach(([name], index) => {
      const option = document.createElement("option");

      option.value = "collection-" + index;
      option.textContent = name;

      genre.appendChild(option);
    });

    function isCollection() {
      return genre.value.startsWith("collection-");
    }

    function currentTrack() {
      return catalog.get(select.value) || null;
    }

    function stop() {
      audio.pause();

      audio.removeAttribute("src");
      audio.load();

      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
        audioUrl = null;
      }
    }

    function clean(value) {
      const doc = new DOMParser().parseFromString(
        String(value || ""),
        "text/html"
      );

      return doc.body.textContent.trim();
    }

    function getMetadata(metadata, key) {
      return clean(metadata?.[key]?.value);
    }

    function showCredits(track) {
      info.replaceChildren();

      if (!track) return;

      const text = document.createElement("span");

      text.textContent =
        track.artist + " • " + track.license + " • ";

      const source = document.createElement("a");

      source.href = track.source;
      source.target = "_blank";
      source.rel = "noopener";
      source.textContent = "Source musicale";

      info.append(text, source);
    }

    async function searchMusic(query) {
      const params = new URLSearchParams({
        action: "query",
        generator: "search",
        gsrsearch: query + " filetype:audio",
        gsrnamespace: "6",
        gsrlimit: "40",
        prop: "imageinfo",
        iiprop: "url|mime|size|extmetadata",
        format: "json",
        formatversion: "2",
        origin: "*"
      });

      const response = await fetch(
        "https://commons.wikimedia.org/w/api.php?" +
        params.toString()
      );

      if (!response.ok) {
        throw new Error("Catalogue indisponible");
      }

      const data = await response.json();

      const results = [];

      for (const page of data.query?.pages || []) {
        const item = page.imageinfo?.[0];

        if (!item) continue;

        if (![
          "audio/mpeg",
          "audio/ogg",
          "application/ogg",
          "audio/wav",
          "audio/x-wav"
        ].includes(item.mime)) continue;

        if (item.size > 25000000) continue;

        const metadata = item.extmetadata || {};

        const license = getMetadata(
          metadata, "LicenseShortName"
        );

        const licenseUrl = getMetadata(
          metadata, "LicenseUrl"
        );

        // Exclure les licences NC, ND et SA.
        const allowed =
          /^CC BY (2\.0|2\.5|3\.0|4\.0)$/i.test(license) ||
          /^CC0(?: 1\.0)?$/i.test(license);

        if (!allowed) continue;

        const artist = getMetadata(
          metadata, "Artist"
        );

        if (!artist || !licenseUrl) continue;

        if (!/^https?:\/\/creativecommons\.org\//i
            .test(licenseUrl)) continue;

        const title = page.title
          .replace(/^File:/i, "")
          .replace(/\.[^.]+$/, "")
          .replace(/_/g, " ");

        results.push({
          id: "bm29-" + page.pageid,
          title,
          artist,
          license,
          licenseUrl,
          url: item.url,
          mime: item.mime,
          source: item.descriptionurl
        });

        if (results.length >= 5) break;
      }

      return results;
    }

    const categoryCache = new Map();

    async function loadCategory() {
      const id = ++generation;

      stop();
      oldStop?.call($("bm28-stop"));

      info.replaceChildren();

      if (!isCollection()) {
        oldGenreChange?.call(genre);

        if (select.options.length === 0) {
          select.replaceChildren(
            ...originalOptions.map(o => o.cloneNode(true))
          );
        }

        return;
      }

      const index = Number(
        genre.value.replace("collection-", "")
      );

      const category = categories[index];

      if (!category) return;

      select.replaceChildren();

      const placeholder = document.createElement("option");

      placeholder.value = "";
      placeholder.textContent = "Chargement…";

      select.appendChild(placeholder);

      status.textContent =
        "🌐 Recherche des musiques " + category[0];

      try {
        let tracks = categoryCache.get(index);

        if (!tracks) {
          tracks = await searchMusic(category[1]);
          categoryCache.set(index, tracks);
        }

        if (id !== generation) return;

        select.replaceChildren();

        const first = document.createElement("option");

        first.value = "";
        first.textContent = "Choisir un morceau";

        select.appendChild(first);

        tracks.forEach(track => {
          catalog.set(track.id, track);

          const option = document.createElement("option");

          option.value = track.id;
          option.textContent = "♫ " + track.title;

          select.appendChild(option);
        });

        status.textContent = tracks.length
          ? "✅ " + tracks.length + " morceaux disponibles."
          : "Aucun morceau compatible trouvé.";

      } catch (error) {
        if (id !== generation) return;

        placeholder.textContent = "Catalogue indisponible";

        status.textContent =
          "⚠️ Impossible de charger cette catégorie.";
      }
    }

    genre.onchange = loadCategory;

    select.onchange = function () {
      generation++;
      stop();

      if (!isCollection()) {
        oldSelectChange?.call(select);
        return;
      }

      const track = currentTrack();

      showCredits(track);

      status.textContent = track
        ? "🎵 " + track.title
        : "Choisis une musique.";
    };

    async function getFile(track) {
      if (files.has(track.id)) {
        return files.get(track.id);
      }

      const response = await fetch(track.url, {
        mode: "cors"
      });

      if (!response.ok) {
        throw new Error("Audio indisponible");
      }

      const blob = await response.blob();

      if (!blob.size ||
          blob.type.includes("text/html")) {
        throw new Error("Fichier audio invalide");
      }

      const extension =
        track.mime.includes("ogg") ? ".ogg" :
        track.mime.includes("wav") ? ".wav" :
        ".mp3";

      const file = new File(
        [blob],
        track.title + extension,
        { type: track.mime }
      );

      files.set(track.id, file);

      if (files.size > 5) {
        files.delete(files.keys().next().value);
      }

      return file;
    }

    $("bm28-play").onclick = async function () {
      if (!isCollection()) {
        stop();
        return oldPlay?.call(this);
      }

      const track = currentTrack();

      if (!track) {
        status.textContent = "Choisis un morceau.";
        return;
      }

      const id = ++generation;

      stop();
      oldStop?.call($("bm28-stop"));

      audio.src = track.url;

      audio.volume =
        Number($("bm28-volume")?.value ?? 55) / 100;

      try {
        await audio.play();

        if (id !== generation) return;

        status.textContent =
          "🎶 Écoute : " + track.title;

      } catch (error) {
        if (id !== generation) return;

        status.textContent =
          "⚠️ Lecture indisponible.";
      }
    };

    $("bm28-stop").onclick = function () {
      generation++;
      stop();
      oldStop?.call(this);

      status.textContent = "Écoute arrêtée.";
    };

    $("bm28-use").onclick = async function () {
      if (!isCollection()) {
        stop();
        return oldUse?.call(this);
      }

      const track = currentTrack();

      if (!track) {
        status.textContent = "Choisis un morceau.";
        return;
      }

      const id = ++generation;

      stop();
      oldStop?.call($("bm28-stop"));

      status.textContent =
        "⏳ Préparation automatique de la musique…";

      try {
        const file = await getFile(track);

        if (id !== generation) return;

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

        showCredits(track);

        status.textContent =
          "✅ " + track.title +
          " — prête pour ta vidéo !";

      } catch (error) {
        if (id !== generation) return;

        status.textContent =
          "⚠️ Ce morceau ne peut pas être intégré. " +
          "Essaie une autre musique.";
      }
    };

    input.addEventListener("change", () => {
      if (!internal) {
        generation++;
        activeTrack = null;
        stop();
      }
    });

    $("bm28-volume")?.addEventListener("input", () => {
      audio.volume =
        Number($("bm28-volume").value) / 100;
    });

    $("bm28-credit").onclick = async function () {
      const track = activeTrack || currentTrack();

      if (!track) {
        return oldCredit?.call(this);
      }

      const text = [
        "Musique : " + track.title,
        "Artiste : " + track.artist,
        "Source : " + track.source,
        "Licence : " + track.license,
        track.licenseUrl,
        "Extrait adapté à la durée de la vidéo."
      ].join("\n");

      try {
        await navigator.clipboard.writeText(text);

        status.textContent =
          "✅ Crédits musicaux copiés !";

      } catch (error) {
        status.textContent =
          "Impossible de copier les crédits.";
      }
    };

    if (typeof drawVideo === "function") {
      const previousDraw = drawVideo;

      drawVideo = function (...args) {
        const result = previousDraw.apply(this, args);

        if (!activeTrack ||
            typeof vc === "undefined") return result;

        const ctx = vc.getContext("2d");

        if (!ctx) return result;

        const w = vc.width;
        const h = vc.height;
        const s = Math.max(11, Math.round(w * 0.021));

        const lines = [
          activeTrack.title,
          activeTrack.artist,
          activeTrack.license + " • Wikimedia Commons",
          activeTrack.licenseUrl,
          "Extrait adapté à la durée de la vidéo"
        ];

        ctx.save();

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;

        ctx.fillStyle = "rgba(0,0,0,0.78)";
        ctx.fillRect(0, h - s * 5.6, w, s * 5.6);

        ctx.fillStyle = "#ffffff";
        ctx.font = s + "px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        lines.forEach((line, i) => {
          ctx.fillText(
            line,
            w / 2,
            h - s * (4.9 - i),
            w - 12
          );
        });

        ctx.restore();

        return result;
      };
    }

    document.addEventListener("click", event => {
      if (event.target.closest(
        "#previewVideo, #recordVideo, " +
        "#bm28-import, [data-tab]"
      )) {
        generation++;
        stop();
      }
    }, true);

    window.addEventListener("pagehide", stop);

    document.title = "Bergie Magic v2.9";

    const footer = document.querySelector("footer");

    if (footer) {
      footer.innerHTML = footer.innerHTML.replace(
        /Bergie Magic v2\.[45678]/g,
        "Bergie Magic v2.9"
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
