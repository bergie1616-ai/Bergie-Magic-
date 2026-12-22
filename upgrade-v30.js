
/* Bergie Magic v3.0 - Music Fix */
(() => {
  "use strict";

  function start() {
    if (window.BergieMagicV30) return;

    const $ = id => document.getElementById(id);

    const input = $("v16Music");
    const volume = $("v16Volume");
    const oldPreview = $("previewVideo");
    const status = $("videoStatus");

    const genre = $("bm28-genre");
    const select = $("bm28-track");
    const musicStatus = $("bm28-status");

    if (!input || !oldPreview || !genre || !select) return;

    window.BergieMagicV30 = true;

    const preview = oldPreview.cloneNode(true);
    oldPreview.replaceWith(preview);

    const audio = new Audio();

    audio.preload = "auto";

    let previewUrl = null;
    let playing = false;
    let runId = 0;

    function updateVolume() {
      audio.volume = Math.max(
        0,
        Math.min(
          1,
          Number(volume?.value ?? 55) / 100
        )
      );
    }

    function stopPreviewAudio() {
      runId++;
      playing = false;

      audio.pause();
      audio.removeAttribute("src");
      audio.load();

      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        previewUrl = null;
      }

      if (typeof stopPreview === "function") {
        stopPreview();
      }

      preview.textContent = "▶ Aperçu";
    }

    volume?.addEventListener("input", updateVolume);

    preview.onclick = async () => {
      if (playing) {
        stopPreviewAudio();

        if (status) {
          status.textContent = "Aperçu arrêté.";
        }

        return;
      }

      stopPreviewAudio();

      const id = ++runId;

      playing = true;
      preview.textContent = "■ Arrêter";

      const file = input.files?.[0];

      let audioError = false;

      if (file && file.size > 0) {
        try {
          previewUrl = URL.createObjectURL(file);

          audio.src = previewUrl;
          audio.loop = true;

          updateVolume();

          await audio.play();

          if (id !== runId) return;

          if (status) {
            status.textContent =
              "🎵 Aperçu avec musique : " + file.name;
          }

        } catch (error) {
          audioError = true;

          if (status) {
            status.textContent =
              "Erreur audio : " + error.message;
          }
        }
      } else {
        if (status) {
          status.textContent =
            "Aperçu sans musique sélectionnée.";
        }
      }

      if (id !== runId) return;

      try {
        const duration = Math.max(
          1,
          Number($("videoDuration")?.value || 5)
        ) * 1000;

        await animateFor(duration);

        if (id !== runId) return;

        stopPreviewAudio();

        if (status && !audioError) {
          status.textContent = "Aperçu terminé.";
        }

      } catch (error) {
        stopPreviewAudio();

        if (status) {
          status.textContent =
            "Erreur aperçu : " + error.message;
        }
      }
    };

    input.addEventListener(
      "change",
      stopPreviewAudio
    );

    document.addEventListener("click", event => {
      if (event.target.closest(
        "#recordVideo, [data-tab]"
      )) {
        stopPreviewAudio();
      }
    }, true);

    // Collection anniversaire.
    // Mélodie traditionnelle générée localement.
    // Aucun téléchargement ni serveur externe.

    const birthdayTracks = [
      {
        id: "classic",
        name: "🎂 Joyeux anniversaire classique",
        bpm: 105,
        tone: "piano"
      },
      {
        id: "party",
        name: "🎉 Anniversaire festif",
        bpm: 135,
        tone: "party"
      },
      {
        id: "funny",
        name: "🥳 Anniversaire humoristique",
        bpm: 120,
        tone: "funny"
      },
      {
        id: "kids",
        name: "🎈 Anniversaire enfants",
        bpm: 115,
        tone: "bell"
      },
      {
        id: "elegant",
        name: "🥂 Anniversaire élégant",
        bpm: 85,
        tone: "soft"
      }
    ];

    const oldGenre = genre.onchange;
    const oldSelect = select.onchange;
    const oldPlay = $("bm28-play").onclick;
    const oldStop = $("bm28-stop").onclick;
    const oldUse = $("bm28-use").onclick;
    const oldCredit = $("bm28-credit").onclick;

    const birthdayAudio = new Audio();
    const birthdayCache = new Map();

    let birthdayUrl = null;
    let birthdayActive = false;
    let internal = false;

    function isBirthday() {
      return genre.value === "collection-12";
    }

    function getBirthday() {
      return birthdayTracks.find(
        track => select.value === "bm30-" + track.id
      );
    }

    function stopBirthday() {
      birthdayAudio.pause();
      birthdayAudio.removeAttribute("src");
      birthdayAudio.load();

      if (birthdayUrl) {
        URL.revokeObjectURL(birthdayUrl);
        birthdayUrl = null;
      }
    }

    function makeBirthday(track) {
      if (birthdayCache.has(track.id)) {
        return birthdayCache.get(track.id);
      }

      const sampleRate = 44100;
      const beat = 60 / track.bpm;

      const notes = [
        [60,0.75],[60,0.25],[62,1],
        [60,1],[65,1],[64,2],

        [60,0.75],[60,0.25],[62,1],
        [60,1],[67,1],[65,2],

        [60,0.75],[60,0.25],[72,1],
        [69,1],[65,1],[64,1],[62,2],

        [70,0.75],[70,0.25],[69,1],
        [65,1],[67,1],[65,3]
      ];

      const beats = notes.reduce(
        (sum, note) => sum + note[1], 0
      );

      const duration = beats * beat + 1;

      const length = Math.ceil(
        duration * sampleRate
      );

      const samples = new Float32Array(length);

      const frequency = midi =>
        440 * Math.pow(2, (midi - 69) / 12);

      function addNote(midi, start, time, gain) {
        const f = frequency(midi);

        const count = Math.floor(
          time * sampleRate
        );

        const offset = Math.floor(
          start * sampleRate
        );

        for (let i = 0; i < count; i++) {
          const p = offset + i;

          if (p >= length) break;

          const t = i / sampleRate;

          const envelope =
            Math.min(1, t / 0.015) *
            Math.min(1, (time - t) / 0.09) *
            Math.exp(-t * 2.5);

          const phase = 2 * Math.PI * f * t;

          let sound = Math.sin(phase);

          if (track.tone === "piano") {
            sound += 0.35 * Math.sin(phase * 2);
            sound += 0.15 * Math.sin(phase * 3);
          }

          if (track.tone === "bell") {
            sound += 0.3 * Math.sin(phase * 2.01);
            sound += 0.2 * Math.sin(phase * 4);
          }

          if (track.tone === "party") {
            sound += 0.3 * Math.sin(phase * 2);
            sound += 0.2 * Math.sin(phase * 3);
          }

          if (track.tone === "funny") {
            sound = Math.sin(
              phase + 0.8 * Math.sin(12 * t)
            );
          }

          if (track.tone === "soft") {
            sound += 0.12 * Math.sin(phase * 2);
          }

          samples[p] +=
            sound * envelope * gain;
        }
      }

      let cursor = 0;

      notes.forEach(([note, count]) => {
        addNote(
          note,
          cursor,
          count * beat * 0.95,
          0.42
        );

        cursor += count * beat;
      });

      // Accompagnement harmonique.
      const chords = [
        [53,57,60],
        [48,52,55],
        [48,52,55],
        [53,57,60],
        [53,57,60],
        [58,62,65],
        [53,57,60],
        [48,52,55],
        [53,57,60]
      ];

      for (let b = 0; b < beats; b += 3) {
        const chord = chords[
          Math.min(
            chords.length - 1,
            Math.floor(b / 3)
          )
        ];

        chord.forEach(note => {
          addNote(
            note,
            b * beat,
            beat * 2.7,
            0.07
          );
        });
      }

      // Encodage WAV compatible Android.
      const buffer = new ArrayBuffer(
        44 + length * 2
      );

      const view = new DataView(buffer);

      function write(offset, value) {
        for (let i = 0; i < value.length; i++) {
          view.setUint8(
            offset + i,
            value.charCodeAt(i)
          );
        }
      }

      write(0, "RIFF");
      view.setUint32(4, 36 + length * 2, true);
      write(8, "WAVE");
      write(12, "fmt ");
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate * 2, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true);
      write(36, "data");
      view.setUint32(40, length * 2, true);

      for (let i = 0; i < length; i++) {
        const sample = Math.max(
          -1,
          Math.min(1, samples[i])
        );

        view.setInt16(
          44 + i * 2,
          sample * 32767,
          true
        );
      }

      const file = new File(
        [buffer],
        "Bergie-Anniversaire-" +
        track.id + ".wav",
        { type: "audio/wav" }
      );

      birthdayCache.set(track.id, file);

      return file;
    }

    genre.onchange = function () {
      stopBirthday();

      if (!isBirthday()) {
        return oldGenre?.call(this);
      }

      oldStop?.call($("bm28-stop"));

      select.replaceChildren();

      const first = document.createElement("option");

      first.value = "";
      first.textContent = "Choisir un anniversaire";

      select.appendChild(first);

      birthdayTracks.forEach(track => {
        const option = document.createElement("option");

        option.value = "bm30-" + track.id;
        option.textContent = track.name;

        select.appendChild(option);
      });

      $("bm29-info")?.replaceChildren();

      musicStatus.textContent =
        "🎂 5 musiques anniversaire disponibles.";
    };

    select.onchange = function () {
      stopBirthday();

      if (!isBirthday()) {
        return oldSelect?.call(this);
      }

      const track = getBirthday();

      musicStatus.textContent = track
        ? track.name
        : "Choisis une musique.";
    };

    $("bm28-play").onclick = async function () {
      if (!isBirthday()) {
        stopBirthday();
        return oldPlay?.call(this);
      }

      const track = getBirthday();

      if (!track) {
        musicStatus.textContent =
          "Choisis une musique anniversaire.";
        return;
      }

      stopBirthday();
      oldStop?.call($("bm28-stop"));

      try {
        const file = makeBirthday(track);

        birthdayUrl = URL.createObjectURL(file);

        birthdayAudio.src = birthdayUrl;

        birthdayAudio.volume =
          Number(volume?.value ?? 55) / 100;

        await birthdayAudio.play();

        musicStatus.textContent =
          "🎶 " + track.name;

      } catch (error) {
        musicStatus.textContent =
          "Erreur audio : " + error.message;
      }
    };

    $("bm28-stop").onclick = function () {
      stopBirthday();
      oldStop?.call(this);
    };

    $("bm28-use").onclick = function () {
      if (!isBirthday()) {
        stopBirthday();
        return oldUse?.call(this);
      }

      const track = getBirthday();

      if (!track) {
        musicStatus.textContent =
          "Choisis une musique anniversaire.";
        return;
      }

      stopBirthday();
      oldStop?.call($("bm28-stop"));

      try {
        const file = makeBirthday(track);

        const transfer = new DataTransfer();

        transfer.items.add(file);

        internal = true;

        try {
          input.files = transfer.files;

          input.dispatchEvent(new Event("change", {
            bubbles: true
          }));

          birthdayActive = true;

        } finally {
          internal = false;
        }

        musicStatus.textContent =
          "✅ " + track.name +
          " — prête pour ta vidéo !";

      } catch (error) {
        musicStatus.textContent =
          "Erreur : " + error.message;
      }
    };

    $("bm28-credit").onclick = async function () {
      if (!birthdayActive) {
        return oldCredit?.call(this);
      }

      try {
        await navigator.clipboard.writeText(
          "Joyeux anniversaire — mélodie traditionnelle. " +
          "Arrangement généré par Bergie Magic."
        );

        musicStatus.textContent =
          "✅ Crédits copiés.";

      } catch (error) {
        musicStatus.textContent =
          "Arrangement Bergie Magic.";
      }
    };

    input.addEventListener("change", () => {
      if (!internal) {
        birthdayActive = false;
        stopBirthday();
      }
    });

    volume?.addEventListener("input", () => {
      birthdayAudio.volume =
        Number(volume.value) / 100;
    });

    document.addEventListener("click", event => {
      if (event.target.closest(
        "#previewVideo, #recordVideo, [data-tab]"
      )) {
        stopBirthday();
      }
    }, true);

    window.addEventListener("pagehide", () => {
      stopBirthday();
      stopPreviewAudio();
    });

    document.title = "Bergie Magic v3.0";

    const footer = document.querySelector("footer");

    if (footer) {
      footer.innerHTML = footer.innerHTML.replace(
        /Bergie Magic v2\.\d+/g,
        "Bergie Magic v3.0"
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
