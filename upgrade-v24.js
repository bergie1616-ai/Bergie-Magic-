
/* Bergie Magic v2.4 - Bibliothèque musicale originale */
(() => {
  "use strict";

  if (window.BergieMagicV24) return;
  window.BergieMagicV24 = true;

  const styles = {
    birthday: {
      name: "🎂 Anniversaire",
      bpm: 116,
      wave: "triangle",
      chords: [60, 65, 67, 60],
      notes: [72, 76, 79, 76, 74, 77, 81, 79],
      beat: true
    },
    christmas: {
      name: "🎄 Noël",
      bpm: 96,
      wave: "sine",
      chords: [60, 65, 57, 67],
      notes: [84, 79, 76, 79, 81, 77, 74, 79],
      bells: true
    },
    romance: {
      name: "❤️ Romance",
      bpm: 72,
      wave: "sine",
      chords: [60, 57, 65, 67],
      notes: [72, 76, 79, 83, 81, 79, 76, 74]
    },
    fiesta: {
      name: "🎉 Fiesta latino",
      bpm: 124,
      wave: "triangle",
      chords: [57, 65, 60, 67],
      notes: [69, 72, 76, 74, 72, 77, 76, 71],
      beat: true,
      latin: true
    },
    magic: {
      name: "✨ Féerie",
      bpm: 90,
      wave: "sine",
      chords: [60, 64, 65, 67],
      notes: [84, 88, 91, 88, 86, 89, 93, 91],
      bells: true
    },
    relax: {
      name: "🌙 Relaxation",
      bpm: 60,
      wave: "sine",
      chords: [60, 57, 65, 67],
      notes: [72, 79, 76, 79, 77, 81, 74, 79]
    },
    dance: {
      name: "🎧 Dance électro",
      bpm: 132,
      wave: "sawtooth",
      chords: [57, 65, 60, 67],
      notes: [69, 76, 81, 76, 77, 84, 79, 76],
      beat: true,
      dance: true
    },
    disco: {
      name: "🪩 Disco années 70-80",
      bpm: 118,
      wave: "triangle",
      chords: [57, 62, 65, 67],
      notes: [69, 72, 76, 79, 77, 74, 71, 76],
      beat: true,
      disco: true
    }
  };

  const cache = new Map();
  const sampleRate = 22050;

  function frequency(note) {
    return 440 * Math.pow(2, (note - 69) / 12);
  }

  function createWav(key, seconds) {
    const s = styles[key];
    const beat = 60 / s.bpm;
    const length = Math.ceil(seconds * sampleRate);
    const samples = new Float32Array(length);

    function tone(note, start, duration, volume, wave) {
      const f = frequency(note);
      const offset = Math.floor(start * sampleRate);
      const count = Math.floor(duration * sampleRate);

      for (let i = 0; i < count; i++) {
        const pos = offset + i;
        if (pos >= length) break;

        const t = i / sampleRate;
        const phase = 2 * Math.PI * f * t;

        let value = Math.sin(phase);

        if (wave === "triangle") {
          value = 2 / Math.PI *
            Math.asin(Math.sin(phase));
        }

        if (wave === "sawtooth") {
          value =
            Math.sin(phase) * 0.65 +
            Math.sin(phase * 2) * 0.22 +
            Math.sin(phase * 3) * 0.13;
        }

        const envelope =
          Math.min(1, t / 0.015) *
          Math.max(0, 1 - t / duration);

        samples[pos] += value * envelope * volume;
      }
    }

    function drum(start, kind, volume) {
      const duration = kind === "kick" ? 0.24 : 0.10;
      const offset = Math.floor(start * sampleRate);
      const count = Math.floor(duration * sampleRate);

      for (let i = 0; i < count; i++) {
        const pos = offset + i;
        if (pos >= length) break;

        const t = i / sampleRate;
        let value;

        if (kind === "kick") {
          value = Math.sin(
            2 * Math.PI *
            (48 * t + 3 * (1 - Math.exp(-30 * t)))
          ) * Math.exp(-18 * t);
        } else {
          value = (Math.random() * 2 - 1) *
            Math.exp(-45 * t);
        }

        samples[pos] += value * volume;
      }
    }

    const totalBeats = Math.ceil(seconds / beat);

    for (let b = 0; b < totalBeats; b++) {
      const time = b * beat;
      const root = s.chords[
        Math.floor(b / 4) % s.chords.length
      ];

      const melody = s.notes[b % s.notes.length];

      // Mélodie principale.
      tone(melody, time, beat * 0.85, 0.16, s.wave);

      // Accompagnement harmonique.
      if (b % 4 === 0) {
        const minor = [57, 62, 64].includes(root);

        [0, minor ? 3 : 4, 7].forEach(interval => {
          tone(
            root + interval,
            time,
            beat * 3.8,
            0.055,
            "sine"
          );
        });
      }

      // Basse musicale.
      if (s.beat) {
        tone(root - 12, time, beat * 0.7, 0.20, "triangle");

        drum(time, "kick", 0.28);

        if (b % 2 === 1) {
          drum(time, "snare", 0.13);
        }

        drum(time + beat / 2, "hat", 0.08);
      } else {
        tone(root - 12, time, beat * 0.9, 0.08, "sine");
      }

      // Clochettes féeriques.
      if (s.bells) {
        tone(melody + 12, time, beat * 0.6, 0.07, "sine");
      }

      // Percussions latino.
      if (s.latin) {
        drum(time + beat * 0.75, "hat", 0.12);
        tone(root + 7, time + beat / 2, beat * 0.4, 0.10, "triangle");
      }

      // Rythme électro.
      if (s.dance) {
        tone(root - 12, time + beat / 2, beat * 0.4, 0.22, "sawtooth");
        tone(melody + 12, time + beat / 2, beat * 0.3, 0.08, "triangle");
      }

      // Basse funky et accords disco.
      if (s.disco) {
        tone(root, time + beat / 2, beat * 0.35, 0.18, "triangle");
        tone(root - 5, time + beat * 0.75, beat * 0.2, 0.12, "triangle");

        [0, 4, 7, 10].forEach(interval => {
          tone(
            root + interval + 12,
            time + beat / 2,
            beat * 0.25,
            0.045,
            "triangle"
          );
        });
      }
    }

    // Conversion en fichier audio WAV.
    const buffer = new ArrayBuffer(44 + length * 2);
    const view = new DataView(buffer);

    function writeText(offset, value) {
      for (let i = 0; i < value.length; i++) {
        view.setUint8(offset + i, value.charCodeAt(i));
      }
    }

    writeText(0, "RIFF");
    view.setUint32(4, 36 + length * 2, true);
    writeText(8, "WAVE");
    writeText(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeText(36, "data");
    view.setUint32(40, length * 2, true);

    for (let i = 0; i < length; i++) {
      const fade = Math.min(
        1,
        i / (sampleRate * 0.04),
        (length - i) / (sampleRate * 0.25)
      );

      const value = Math.max(
        -1,
        Math.min(1, samples[i] * fade)
      );

      view.setInt16(44 + i * 2, value * 32767, true);
    }

    return new File(
      [buffer],
      "Bergie-Magic-" + key + ".wav",
      { type: "audio/wav" }
    );
  }

  function start() {
    const $ = id => document.getElementById(id);
    const musicInput = $("v16Music");

    if (!musicInput) return;

    const panel = document.createElement("div");

    panel.style.cssText = `
      padding: 16px;
      margin: 14px 0;
      border: 1px solid #b38a45;
      border-radius: 14px;
    `;

    panel.innerHTML = `
      <strong>🎵 Bibliothèque musicale Bergie</strong>

      <label>
        Choisir une ambiance
        <select id="bm24-music">
          <option value="">Choisir une musique</option>
        </select>
      </label>

      <button type="button" id="bm24-listen">
        ▶ Écouter
      </button>

      <button type="button" id="bm24-stop">
        ■ Arrêter
      </button>

      <p id="bm24-status" aria-live="polite">
        8 musiques originales gratuites.
      </p>
    `;

    const target = musicInput.closest(".v16-tools")
      || musicInput.parentElement;

    target.before(panel);

    const select = $("bm24-music");
    const status = $("bm24-status");
    const player = new Audio();

    let selectedFile = null;
    let listenUrl = null;
    let internalChange = false;

    Object.entries(styles).forEach(([key, style]) => {
      const option = document.createElement("option");
      option.value = key;
      option.textContent = style.name;
      select.appendChild(option);
    });

    function stopListening() {
      player.pause();
      player.removeAttribute("src");
      player.load();

      if (listenUrl) {
        URL.revokeObjectURL(listenUrl);
        listenUrl = null;
      }
    }

    function loadMusic() {
      stopListening();

      const key = select.value;

      if (!key) {
        selectedFile = null;
        musicInput.value = "";
        musicInput.dispatchEvent(new Event("change", {
          bubbles: true
        }));
        status.textContent = "Aucune musique intégrée.";
        return;
      }

      try {
        status.textContent = "Préparation de la musique…";

        const seconds = Math.max(
          30,
          Number($("videoDuration")?.value || 10) + 2
        );

        const cacheKey = key + "-" + seconds;

        if (!cache.has(cacheKey)) {
          cache.set(cacheKey, createWav(key, seconds));
        }

        selectedFile = cache.get(cacheKey);

        // Utiliser le système audio existant.
        const transfer = new DataTransfer();
        transfer.items.add(selectedFile);

        internalChange = true;

        try {
          musicInput.files = transfer.files;

          musicInput.dispatchEvent(new Event("change", {
            bubbles: true
          }));
        } finally {
          internalChange = false;
        }

        status.textContent =
          styles[key].name + " — prête pour ta vidéo !";

      } catch (error) {
        status.textContent =
          "Impossible de préparer la musique : " +
          error.message;
      }
    }

    select.addEventListener("change", loadMusic);

    $("videoDuration")?.addEventListener("change", () => {
      if (select.value) loadMusic();
    });

    $("bm24-listen").onclick = async () => {
      if (!selectedFile) {
        status.textContent =
          "Choisis d'abord une ambiance musicale.";
        return;
      }

      stopListening();

      listenUrl = URL.createObjectURL(selectedFile);
      player.src = listenUrl;
      player.volume = Number(
        $("v16Volume")?.value ?? 55
      ) / 100;

      try {
        await player.play();
        status.textContent = "🎶 Écoute en cours…";
      } catch (error) {
        status.textContent = "Lecture audio impossible.";
      }
    };

    $("bm24-stop").onclick = () => {
      stopListening();
      status.textContent = "Écoute arrêtée.";
    };

    $("v16Volume")?.addEventListener("input", () => {
      player.volume = Number($("v16Volume").value) / 100;
    });

    musicInput.addEventListener("change", () => {
      if (!internalChange) {
        stopListening();
        select.value = "";
        selectedFile = null;
        status.textContent = "Musique personnelle.";
      }
    });

    ["previewVideo", "recordVideo"].forEach(id => {
      $(id)?.addEventListener("click", stopListening, true);
    });

    document.querySelectorAll("[data-tab]").forEach(tab => {
      tab.addEventListener("click", stopListening);
    });

    window.addEventListener("pagehide", stopListening);

    document.title = "Bergie Magic v2.4";

    const footer = document.querySelector("footer");

    if (footer) {
      footer.innerHTML = footer.innerHTML.replace(
        /Bergie Magic v2\.3/g,
        "Bergie Magic v2.4"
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
