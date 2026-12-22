
/* Bergie Magic v3.1 - Unified Audio Engine */
(() => {
  "use strict";

  function start() {
    if (window.BergieMagicV31) return;

    const $ = id => document.getElementById(id);

    const input = $("v16Music");
    const canvas = $("videoCanvas");
    const preview = $("previewVideo");
    const record = $("recordVideo");
    const status = $("videoStatus");

    if (!input || !canvas || !preview || !record) {
      return;
    }

    window.BergieMagicV31 = true;

    let context = null;
    let selectedFile = input.files?.[0] || null;

    let decodedFile = null;
    let decodedBuffer = null;

    let source = null;
    let gain = null;

    let previewing = false;
    let recording = false;
    let generation = 0;

    const AudioEngine =
      window.AudioContext ||
      window.webkitAudioContext;

    // Diagnostic visible sous la collection musicale.

    const info = document.createElement("p");

    info.id = "bm31-audio-info";
    info.style.fontSize = "13px";
    info.style.color = "#edc77d";
    info.style.overflowWrap = "anywhere";

    info.textContent =
      "🔊 Moteur audio Bergie v3.1 prêt.";

    $("bm28-status")?.after(info);

    function getVolume() {
      const value = Number(
        $("bm28-volume")?.value ??
        $("v16Volume")?.value ??
        55
      );

      return Math.max(
        0,
        Math.min(1, value / 100)
      );
    }

    function updateVolume() {
      if (gain && context) {
        gain.gain.setValueAtTime(
          getVolume(),
          context.currentTime
        );
      }
    }

    $("bm28-volume")?.addEventListener(
      "input", updateVolume
    );

    $("v16Volume")?.addEventListener(
      "input", updateVolume
    );

    function stopSound() {
      if (source) {
        try {
          source.stop();
        } catch (_) {}

        try {
          source.disconnect();
        } catch (_) {}

        source = null;
      }

      if (gain) {
        try {
          gain.disconnect();
        } catch (_) {}

        gain = null;
      }
    }

    function stopAnimation() {
      if (typeof stopPreview === "function") {
        stopPreview();
      }
    }

    function stopAll() {
      generation++;
      previewing = false;

      stopSound();
      stopAnimation();

      preview.textContent = "▶ Aperçu";
    }

    function stopListening() {
      $("bm28-stop")?.click();
    }

    // Conserver une copie indépendante du fichier.
    // Capture avant les anciens modules.

    document.addEventListener("change", event => {
      if (event.target !== input) return;

      if (!recording) {
        stopAll();
      }

      selectedFile = input.files?.[0] || null;

      decodedFile = null;
      decodedBuffer = null;

      if (selectedFile) {
        info.textContent =
          "🎵 Audio sélectionné : " +
          selectedFile.name +
          " • " +
          Math.round(selectedFile.size / 1024) +
          " Ko";
      } else {
        info.textContent =
          "Aucune musique sélectionnée.";
      }

    }, true);

    async function activateContext() {
      if (!AudioEngine) {
        throw new Error(
          "Web Audio indisponible."
        );
      }

      if (!context || context.state === "closed") {
        context = new AudioEngine();
      }

      if (context.state !== "running") {
        await context.resume();
      }

      if (context.state !== "running") {
        throw new Error(
          "Le navigateur bloque le son."
        );
      }

      return context;
    }

    function getFile() {
      return input.files?.[0] || selectedFile;
    }

    async function decode(file) {
      if (!file || !file.size) {
        throw new Error(
          "Aucun fichier audio reçu."
        );
      }

      if (
        decodedFile === file &&
        decodedBuffer
      ) {
        return decodedBuffer;
      }

      const data = await file.arrayBuffer();

      const buffer =
        await context.decodeAudioData(data);

      if (!buffer || !buffer.length) {
        throw new Error(
          "Fichier audio vide."
        );
      }

      decodedFile = file;
      decodedBuffer = buffer;

      info.textContent =
        "✅ Audio décodé : " +
        buffer.duration.toFixed(1) +
        " secondes • " +
        buffer.numberOfChannels +
        " canal(aux)";

      return buffer;
    }

    function createSound(buffer, destination) {
      stopSound();

      source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      gain = context.createGain();
      gain.gain.value = getVolume();

      source.connect(gain);
      gain.connect(destination);

      return source;
    }

    function getDuration() {
      return Math.max(
        1,
        Number($("videoDuration")?.value || 5)
      ) * 1000;
    }

    // Nouveau moteur d'aperçu.

    async function playPreview() {
      if (recording) return;

      if (previewing) {
        stopAll();

        status.textContent =
          "Aperçu arrêté.";

        return;
      }

      stopAll();

      const file = getFile();

      stopListening();

      const token = ++generation;

      previewing = true;

      preview.textContent = "■ Arrêter";

      try {
        if (file) {
          await activateContext();

          const buffer = await decode(file);

          if (token !== generation) return;

          const player = createSound(
            buffer,
            context.destination
          );

          player.start(0);

          status.textContent =
            "🎵 Aperçu avec musique — volume " +
            Math.round(getVolume() * 100) +
            " %";

        } else {
          status.textContent =
            "Aperçu sans musique.";
        }

        const completed = await animateFor(
          getDuration()
        );

        if (token !== generation) return;

        stopAll();

        status.textContent = completed
          ? "✅ Aperçu terminé."
          : "Aperçu arrêté.";

      } catch (error) {
        if (token !== generation) return;

        stopAll();

        status.textContent =
          "⚠️ Erreur audio : " + error.message;

        info.textContent =
          "⚠️ " + error.message;
      }
    }

    // Nouveau moteur d'enregistrement.
    // Mélange vidéo et audio décodé.

    async function recordVideo() {
      if (recording) return;

      const file = getFile();

      if (!file) return;

      stopAll();
      stopListening();

      recording = true;

      record.disabled = true;
      preview.disabled = true;

      let canvasStream = null;
      let mixedStream = null;
      let destination = null;
      let recorder = null;

      try {
        status.textContent =
          "⏳ Préparation de la musique…";

        if (
          !canvas.captureStream ||
          !window.MediaRecorder
        ) {
          throw new Error(
            "Enregistrement non compatible."
          );
        }

        await activateContext();

        const buffer = await decode(file);

        destination =
          context.createMediaStreamDestination();

        const player = createSound(
          buffer,
          destination
        );

        canvasStream = canvas.captureStream(30);

        mixedStream = new MediaStream([
          ...canvasStream.getVideoTracks(),
          ...destination.stream.getAudioTracks()
        ]);

        if (!mixedStream.getAudioTracks().length) {
          throw new Error(
            "Piste audio absente."
          );
        }

        const formats = [
          "video/webm;codecs=vp8,opus",
          "video/webm;codecs=vp9,opus",
          "video/webm"
        ];

        const mime = formats.find(
          format =>
            MediaRecorder.isTypeSupported(format)
        );

        if (!mime) {
          throw new Error(
            "Format vidéo audio non compatible."
          );
        }

        recorder = new MediaRecorder(
          mixedStream,
          {
            mimeType: mime,
            videoBitsPerSecond: 4000000,
            audioBitsPerSecond: 128000
          }
        );

        const chunks = [];

        const finished = new Promise(
          (resolve, reject) => {
            recorder.ondataavailable = event => {
              if (event.data.size > 0) {
                chunks.push(event.data);
              }
            };

            recorder.onstop = resolve;

            recorder.onerror = event => {
              reject(
                event.error ||
                new Error("Erreur enregistrement.")
              );
            };
          }
        );

        finished.catch(() => {});

        recorder.start(250);

        player.start(0);

        status.textContent =
          "🎬 Création de la vidéo avec musique…";

        info.textContent =
          "🔊 Piste audio intégrée • Volume " +
          Math.round(getVolume() * 100) +
          " %";

        const completed = await animateFor(
          getDuration()
        );

        if (!completed) {
          throw new Error(
            "Enregistrement interrompu."
          );
        }

        if (recorder.state !== "inactive") {
          recorder.stop();
        }

        await finished;

        stopSound();

        const blob = new Blob(
          chunks,
          { type: recorder.mimeType || mime }
        );

        if (!blob.size) {
          throw new Error(
            "Vidéo vide."
          );
        }

        lastVideoBlob = blob;

        if ($("shareVideo")) {
          $("shareVideo").disabled = false;
        }

        downloadBlob(
          blob,
          "bergie-magic-video-musique.webm"
        );

        status.textContent =
          "✅ Vidéo avec piste audio enregistrée !";

      } catch (error) {
        status.textContent =
          "⚠️ Erreur : " + error.message;

        info.textContent =
          "⚠️ " + error.message;

      } finally {
        stopSound();
        stopAnimation();

        if (
          recorder &&
          recorder.state !== "inactive"
        ) {
          try {
            recorder.stop();
          } catch (_) {}
        }

        mixedStream?.getTracks().forEach(
          track => track.stop()
        );

        canvasStream?.getTracks().forEach(
          track => track.stop()
        );

        destination?.stream.getTracks().forEach(
          track => track.stop()
        );

        recording = false;

        record.disabled = false;
        preview.disabled = false;

        preview.textContent = "▶ Aperçu";
      }
    }

    // Intercepter les commandes avant
    // les anciens moteurs audio.

    window.addEventListener("click", event => {
      const target = event.target;

      if (!(target instanceof Element)) return;

      if (target.closest("#previewVideo")) {
        event.preventDefault();
        event.stopImmediatePropagation();

        playPreview();

        return;
      }

      if (target.closest("#recordVideo")) {
        if (!getFile()) {
          stopAll();
          return;
        }

        event.preventDefault();
        event.stopImmediatePropagation();

        recordVideo();

        return;
      }

      if (target.closest("[data-tab]")) {
        if (!recording) {
          stopAll();
        }
      }

    }, true);

    window.addEventListener("pagehide", () => {
      stopAll();

      if (context) {
        context.close().catch(() => {});
      }
    });

    document.title = "Bergie Magic v3.1";

    const footer = document.querySelector("footer");

    if (footer) {
      footer.innerHTML = footer.innerHTML.replace(
        /Bergie Magic v(?:2\.\d+|3\.0)/g,
        "Bergie Magic v3.1"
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
