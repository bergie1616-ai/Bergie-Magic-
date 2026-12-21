
/* Bergie Magic v2.0 — Sauvegarde automatique */
(() => {
  "use strict";

  const DB_NAME = "BergieMagicCreations";
  const STORE = "creations";

  function saveToGallery(blob, name) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, {
            keyPath: "id",
            autoIncrement: true
          });
        }
      };

      request.onerror = () => reject(request.error);

      request.onsuccess = () => {
        const db = request.result;
        const transaction =
          db.transaction(STORE, "readwrite");

        transaction.objectStore(STORE).add({
          name,
          blob,
          created: Date.now()
        });

        transaction.oncomplete = () => {
          db.close();
          resolve();
        };

        transaction.onerror = () => {
          db.close();
          reject(transaction.error);
        };
      };
    });
  }

  function canvasToBlob(canvas) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => {
        if (blob) resolve(blob);
        else reject(new Error("Export impossible"));
      }, "image/png");
    });
  }

  function attachSave(buttonId, canvasProvider, name) {
    const button = document.getElementById(buttonId);
    if (!button) return;

    button.addEventListener("click", async () => {
      try {
        const canvas = canvasProvider();
        if (!canvas) return;

        const blob = await canvasToBlob(canvas);
        await saveToGallery(blob, name);

        console.info(
          "Bergie Magic : création ajoutée à la galerie."
        );
      } catch (error) {
        console.warn(
          "Bergie Magic : sauvegarde automatique impossible.",
          error
        );
      }
    });
  }

  function initialize() {
    if (window.BergieMagicV20) return;
    window.BergieMagicV20 = true;

    // Sauvegarde lors du téléchargement des photos.
    attachSave(
      "savePhoto",
      () => document.getElementById("photoCanvas"),
      "bergie-magic-photo.png"
    );

    // Sauvegarde des cartes au format image.
    // Le rendu est créé par app.js.
    const saveCard = document.getElementById("saveCard");

    if (saveCard) {
      saveCard.addEventListener("click", async () => {
        try {
          if (typeof renderCardCanvas !== "function")
            return;

          const canvas = renderCardCanvas();
          const blob = await canvasToBlob(canvas);

          await saveToGallery(
            blob,
            "bergie-magic-carte.png"
          );
        } catch (error) {
          console.warn(
            "Sauvegarde de la carte impossible.",
            error
          );
        }
      });
    }

    document.title = "Bergie Magic v2.0";

    const footer = document.querySelector("footer");
    if (footer) {
      footer.textContent = footer.textContent.replace(
        /Bergie Magic v1\.\d+/,
        "Bergie Magic v2.0"
      );
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded", initialize, { once: true }
    );
  } else {
    initialize();
  }
})();
