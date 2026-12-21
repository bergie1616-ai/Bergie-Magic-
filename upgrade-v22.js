
/* Bergie Magic v2.2 - Correction du son de l'aperçu */
(() => {
  "use strict";

  if (window.BergieMagicV22) return;
  window.BergieMagicV22 = true;

  function start() {
    const $ = id => document.getElementById(id);

    const musicInput = $("v16Music");
    const volumeInput = $("v16Volume");
    const originalPreview = $("previewVideo");
    const recordButton = $("recordVideo");
    const status = $("videoStatus");

    if (!musicInput || !originalPreview) {
      console.warn("Bergie Magic v2.2 : commandes absentes.");
      return;
    }

    // Lecteur audio indépendant pour l'aperçu.
    // Il ne modifie pas la piste audio d'exportation.
    const audio = new Audio();
    audio.preload = "auto";

    let musicUrl = null;
    let playing = false;
    let previewToken = 0;

    const preview = originalPreview.cloneNode(true);
    originalPreview.replaceWith(preview);

    function updateVolume() {
      audio.volume = Math.max(
        0,
        Math.min(1, Number(volumeInput?.value ?? 55) / 100)
      );
    }

    updateVolume();

    if (volumeInput) {
      volumeInput.addEventListener("input", updateVolume);
    }

    function stopAudio() {
      audio.pause();

      try {
        audio.currentTime = 0;
      } catch (error) {
        // Certains fichiers ne permettent pas le repositionnement.
      }
    }

    function stopEverything() {
      previewToken++;
      playing = false;

      if (typeof stopPreview === "function") {
        stopPreview();
      }

      stopAudio();
      preview.textContent = "▶ Aperçu";
    }

    // Charger le MP3 sélectionné dans le lecteur d'aperçu.
    musicInput.addEventListener("change", () => {
      stopEverything();

      if (musicUrl) {
        URL.revokeObjectURL(musicUrl);
        musicUrl = null;
      }

      const file = musicInput.files?.[0];

      if (file) {
        musicUrl = URL.createObjectURL(file);
        audio.src = musicUrl;
        audio.load();
      } else {
        audio.removeAttribute("src");
        audio.load();
      }
    });

    // Nouvelle commande d'aperçu avec musique.
    preview.addEventListener("click", async () => {
      if (playing) {
        stopEverything();

        if (status) {
          status.textContent = "Aperçu arrêté.";
        }
        return;
      }

      stopEverything();

      const token = ++previewToken;
      playing = true;
      preview.textContent = "■ Arrêter";

      if (status) {
        status.textContent = "Aperçu en cours…";
      }

      if (musicUrl) {
        updateVolume();

        try {
          audio.currentTime = 0;
          await audio.play();
        } catch (error) {
          if (status) {
            status.textContent =
              "Impossible de lire le MP3 pendant l'aperçu.";
          }
        }
      }

      if (token !== previewToken) return;

      try {
        if (typeof animateFor !== "function") {
          throw new Error("Animation indisponible");
        }

        const duration = Number(
          $("videoDuration")?.value || 5
        ) * 1000;

        const completed = await animateFor(duration);

        if (token !== previewToken) return;

        playing = false;
        stopAudio();
        preview.textContent = "▶ Aperçu";

        if (status) {
          status.textContent = completed
            ? "Aperçu terminé."
            : "Aperçu arrêté.";
        }
      } catch (error) {
        if (token !== previewToken) return;

        stopEverything();

        if (status) {
          status.textContent =
            "Impossible de démarrer l'aperçu.";
        }
      }
    });

    // Arrêter le son avant un enregistrement.
    if (recordButton) {
      recordButton.addEventListener(
        "click",
        () => stopEverything(),
        true
      );
    }

    // Arrêter le son en changeant d'onglet.
    document.querySelectorAll("[data-tab]").forEach(tab => {
      tab.addEventListener("click", stopEverything);
    });

    // Nettoyage en quittant la page.
    window.addEventListener("pagehide", () => {
      stopEverything();

      if (musicUrl) {
        URL.revokeObjectURL(musicUrl);
        musicUrl = null;
      }
    });

    document.title = "Bergie Magic v2.2";

    const footer = document.querySelector("footer");

    if (footer) {
      footer.innerHTML = footer.innerHTML.replace(
        /Bergie Magic v(?:1\.\d+|2\.[01])/,
        "Bergie Magic v2.2"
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
