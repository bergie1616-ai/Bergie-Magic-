
/* Bergie Magic v2.5 - Music Premium */
(() => {
  "use strict";

  if (window.BergieMagicV25) return;
  window.BergieMagicV25 = true;

  const SR = 22050;
  const cache = new Map();

  const presets = {
    birthday: {
      bpm: 112, style: "pop",
      chords: [[60,4],[65,4],[67,4],[60,4]]
    },
    christmas: {
      bpm: 92, style: "bells",
      chords: [[60,4],[65,4],[62,3],[67,4]]
    },
    romance: {
      bpm: 76, style: "piano",
      chords: [[60,4],[57,3],[65,4],[67,4]]
    },
    fiesta: {
      bpm: 120, style: "latin",
      chords: [[57,3],[65,4],[60,4],[67,4]]
    },
    magic: {
      bpm: 88, style: "bells",
      chords: [[60,4],[64,3],[65,4],[67,4]]
    },
    relax: {
      bpm: 64, style: "soft",
      chords: [[60,4],[57,3],[65,4],[67,4]]
    },
    dance: {
      bpm: 128, style: "dance",
      chords: [[57,3],[65,4],[60,4],[67,4]]
    },
    disco: {
      bpm: 116, style: "disco",
      chords: [[57,3],[62,3],[67,4],[60,4]]
    }
  };

  function compose(key, seconds) {
    const p = presets[key];
    const beat = 60 / p.bpm;
    const bar = beat * 4;
    const length = Math.ceil(seconds * SR);
    const mix = new Float32Array(length);

    function note(midi, time, duration, volume, type) {
      const freq = 440 * Math.pow(2, (midi - 69) / 12);
      const offset = Math.floor(time * SR);
      const count = Math.floor(duration * SR);

      for (let i = 0; i < count; i++) {
        const pos = offset + i;
        if (pos >= length) break;

        const t = i / SR;
        const phase = 2 * Math.PI * freq * t;

        let wave = Math.sin(phase);

        if (type === "bass") {
          wave =
            Math.sin(phase) * 0.78 +
            Math.sin(phase * 2) * 0.16 +
            Math.sin(phase * 3) * 0.06;
        }

        if (type === "piano") {
          wave =
            Math.sin(phase) * 0.7 +
            Math.sin(phase * 2) * 0.2 +
            Math.sin(phase * 3) * 0.1;
        }

        if (type === "bell") {
          wave =
            Math.sin(phase) * 0.75 +
            Math.sin(phase * 2.01) * 0.17 +
            Math.sin(phase * 3.02) * 0.08;
        }

        if (type === "synth") {
          wave =
            Math.sin(phase) * 0.55 +
            Math.sin(phase * 2) * 0.24 +
            Math.sin(phase * 3) * 0.13 +
            Math.sin(phase * 4) * 0.08;
        }

        if (type === "guitar") {
          wave =
            Math.sin(phase) * 0.6 +
            Math.sin(phase * 2) * 0.25 +
            Math.sin(phase * 3) * 0.15;
        }

        const attack = type === "soft" ? 0.12 : 0.008;

        const envelope =
          Math.min(1, t / attack) *
          Math.min(1, (duration - t) / 0.045) *
          Math.exp(
            -t * (
              type === "guitar" ? 9 :
              type === "bell" ? 2.8 : 1.4
            )
          );

        mix[pos] += wave * envelope * volume;
      }
    }

    function drum(time, kind, volume) {
      const duration =
        kind === "kick" ? 0.30 :
        kind === "snare" ? 0.17 :
        kind === "openhat" ? 0.19 : 0.055;

      const offset = Math.floor(time * SR);
      const count = Math.floor(duration * SR);

      let previous = 0;

      for (let i = 0; i < count; i++) {
        const pos = offset + i;
        if (pos >= length) break;

        const t = i / SR;
        const noise = Math.random() * 2 - 1;

        let value;

        if (kind === "kick") {
          value = Math.sin(
            2 * Math.PI *
            (48 * t + 3 * (1 - Math.exp(-45 * t)))
          ) * Math.exp(-14 * t);
        } else if (kind === "snare") {
          value = (
            noise * 0.72 +
            Math.sin(2 * Math.PI * 180 * t) * 0.28
          ) * Math.exp(-24 * t);
        } else {
          value = (noise - previous) *
            Math.exp(
              -(kind === "openhat" ? 18 : 75) * t
            ) * 0.5;
        }

        previous = noise;
        mix[pos] += value * volume;
      }
    }

    const bars = Math.ceil(seconds / bar);

    for (let m = 0; m < bars; m++) {
      const start = m * bar;

      const [root, third] =
        p.chords[m % p.chords.length];

      const chord = [
        root,
        root + third,
        root + 7
      ];

      const phrase = Math.floor(m / 4) % 4;

      const rhythmic = [
        "pop", "latin", "dance", "disco"
      ].includes(p.style);

      // Accords de fond.
      chord.forEach(n => {
        note(
          n + 12,
          start,
          bar * 0.96,
          rhythmic ? 0.032 : 0.065,
          "soft"
        );
      });

      // Mélodies basées sur les accords.
      const patterns = [
        [0,1,2,1],
        [2,1,0,2],
        [1,2,1,0],
        [2,1,0,0]
      ];

      const pattern = patterns[phrase];

      for (let b = 0; b < 4; b++) {
        const t = start + b * beat;
        const melody = chord[pattern[b]] + 12;

        if (p.style === "disco") {

          // Disco : quatre temps, basse funky.
          drum(t, "kick", 0.30);

          if (b === 1 || b === 3) {
            drum(t, "snare", 0.17);
          }

          drum(t + beat * 0.5, "openhat", 0.09);
          drum(t + beat * 0.25, "hat", 0.035);

          note(root - 12, t, beat * 0.36, 0.23, "bass");

          note(
            b % 2 === 0 ? root : root - 5,
            t + beat * 0.5,
            beat * 0.30,
            0.17,
            "bass"
          );

          chord.forEach(n => {
            note(
              n + 12,
              t + beat * 0.5,
              beat * 0.22,
              0.055,
              "guitar"
            );
          });

          if (b !== 3 || m % 2 === 0) {
            note(
              melody + 12,
              t + beat * 0.25,
              beat * 0.55,
              0.09,
              "synth"
            );
          }

        } else if (p.style === "dance") {

          // Dance : grosse caisse et basse pulsée.
          drum(t, "kick", 0.34);

          if (b === 1 || b === 3) {
            drum(t, "snare", 0.14);
          }

          drum(t + beat * 0.5, "openhat", 0.10);

          note(
            root - 12,
            t + beat * 0.5,
            beat * 0.43,
            0.25,
            "bass"
          );

          note(
            melody,
            t,
            beat * 0.38,
            0.11,
            "synth"
          );

          note(
            melody + 12,
            t + beat * 0.5,
            beat * 0.35,
            0.07,
            "synth"
          );

        } else if (p.style === "latin") {

          // Fiesta : rythme syncopé.
          if (b === 0 || b === 2) {
            drum(t, "kick", 0.23);
          }

          drum(t + beat * 0.5, "hat", 0.08);
          drum(t + beat * 0.75, "snare", 0.07);

          note(
            root - 12,
            t + beat * 0.25,
            beat * 0.55,
            0.18,
            "bass"
          );

          note(
            melody,
            t + beat * 0.25,
            beat * 0.45,
            0.13,
            "guitar"
          );

        } else if (p.style === "pop") {

          drum(t, "kick", b % 2 === 0 ? 0.22 : 0.09);

          if (b === 1 || b === 3) {
            drum(t, "snare", 0.11);
          }

          drum(t + beat * 0.5, "hat", 0.05);

          note(root - 12, t, beat * 0.8, 0.14, "bass");
          note(melody, t, beat * 0.8, 0.16, "piano");

        } else {

          // Styles doux : arpèges et mélodies.
          const instrument =
            p.style === "bells" ? "bell" : "piano";

          note(
            chord[b % 3],
            t,
            beat * 1.3,
            0.085,
            "piano"
          );

          if (b === 0 || b === 2) {
            note(
              melody + (p.style === "bells" ? 12 : 0),
              t,
              beat * 1.65,
              0.13,
              instrument
            );
          }

          if (p.style !== "soft") {
            note(
              chord[(b + 1) % 3] + 12,
              t + beat * 0.5,
              beat * 0.75,
              0.055,
              instrument
            );
          }
        }
      }
    }

    // Normalisation et fondus.
    let peak = 0;

    for (let i = 0; i < length; i++) {
      peak = Math.max(peak, Math.abs(mix[i]));
    }

    const gain = 0.86 / Math.max(0.4, peak);

    const buffer = new ArrayBuffer(44 + length * 2);
    const view = new DataView(buffer);

    function write(offset, text) {
      for (let i = 0; i < text.length; i++) {
        view.setUint8(offset + i, text.charCodeAt(i));
      }
    }

    write(0, "RIFF");
    view.setUint32(4, 36 + length * 2, true);
    write(8, "WAVE");
    write(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, SR, true);
    view.setUint32(28, SR * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    write(36, "data");
    view.setUint32(40, length * 2, true);

    for (let i = 0; i < length; i++) {
      const fade = Math.min(
        1,
        i / (SR * 0.08),
        (length - i) / (SR * 0.8)
      );

      const value = Math.max(
        -1,
        Math.min(1, mix[i] * gain * fade)
      );

      view.setInt16(
        44 + i * 2,
        value * 32767,
        true
      );
    }

    return new File(
      [buffer],
      "Bergie-Premium-" + key + ".wav",
      { type: "audio/wav" }
    );
  }

  function start() {
    const $ = id => document.getElementById(id);

    const oldSelect = $("bm24-music");
    const input = $("v16Music");
    const status = $("bm24-status");

    if (!oldSelect || !input || !status) return;

    // Arrêter l'ancien lecteur.
    $("bm24-stop")?.click();

    // Remplacer les commandes musicales v2.4.
    function replace(id) {
      const old = $(id);
      const fresh = old.cloneNode(true);
      old.replaceWith(fresh);
      return fresh;
    }

    const select = replace("bm24-music");
    const listen = replace("bm24-listen");
    const stop = replace("bm24-stop");

    const player = new Audio();

    let file = null;
    let url = null;
    let internal = false;

    function stopAudio() {
      player.pause();
      player.removeAttribute("src");
      player.load();

      if (url) {
        URL.revokeObjectURL(url);
        url = null;
      }
    }

    function prepare() {
      stopAudio();

      const key = select.value;

      if (!key || !presets[key]) {
        file = null;
        input.value = "";
        input.dispatchEvent(new Event("change", {
          bubbles: true
        }));
        status.textContent = "Choisis une musique.";
        return;
      }

      try {
        const duration = Math.max(
          30,
          Number($("videoDuration")?.value || 10) + 2
        );

        const cacheKey = key + "-" + duration;

        if (!cache.has(cacheKey)) {
          if (cache.size >= 8) cache.clear();

          cache.set(
            cacheKey,
            compose(key, duration)
          );
        }

        file = cache.get(cacheKey);

        const transfer = new DataTransfer();
        transfer.items.add(file);

        internal = true;

        try {
          input.files = transfer.files;

          input.dispatchEvent(new Event("change", {
            bubbles: true
          }));
        } finally {
          internal = false;
        }

        status.textContent =
          "🎶 " +
          select.options[select.selectedIndex].text +
          " — Music Premium";

      } catch (error) {
        status.textContent =
          "Erreur musicale : " + error.message;
      }
    }

    select.addEventListener("change", prepare);

    $("videoDuration")?.addEventListener(
      "change",
      () => {
        if (select.value) prepare();
      }
    );

    listen.onclick = async () => {
      if (!file) {
        status.textContent = "Choisis une ambiance.";
        return;
      }

      stopAudio();

      url = URL.createObjectURL(file);
      player.src = url;
      player.volume = Number(
        $("v16Volume")?.value ?? 55
      ) / 100;

      try {
        await player.play();
        status.textContent = "🎶 Music Premium en cours…";
      } catch (error) {
        status.textContent = "Lecture impossible.";
      }
    };

    stop.onclick = () => {
      stopAudio();
      status.textContent = "Écoute arrêtée.";
    };

    player.onended = () => {
      stopAudio();
      status.textContent = "Écoute terminée.";
    };

    input.addEventListener("change", () => {
      if (!internal) {
        stopAudio();
        select.value = "";
        file = null;
        status.textContent = "Musique personnelle.";
      }
    });

    $("v16Volume")?.addEventListener("input", () => {
      player.volume =
        Number($("v16Volume").value) / 100;
    });

    ["previewVideo", "recordVideo"].forEach(id => {
      $(id)?.addEventListener("click", stopAudio, true);
    });

    document.querySelectorAll("[data-tab]").forEach(tab => {
      tab.addEventListener("click", stopAudio);
    });

    window.addEventListener("pagehide", stopAudio);

    const heading = select.closest("label")
      ?.parentElement?.querySelector("strong");

    if (heading) {
      heading.textContent = "🎵 Bergie Music Premium";
    }

    status.textContent =
      "8 compositions musicales améliorées.";

    document.title = "Bergie Magic v2.5";

    const footer = document.querySelector("footer");

    if (footer) {
      footer.innerHTML = footer.innerHTML.replace(
        /Bergie Magic v2\.4/g,
        "Bergie Magic v2.5"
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
