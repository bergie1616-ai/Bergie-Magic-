
/* Bergie Magic v2.1 - Galerie photos, cartes et vidéos */
(() => {
  "use strict";

  if (window.BergieMagicV21) return;
  window.BergieMagicV21 = true;

  const DB_NAME = "BergieMagicCreations";
  const STORE = "creations";
  const $ = id => document.getElementById(id);

  function openDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);

      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) {
          req.result.createObjectStore(STORE, {
            keyPath: "id",
            autoIncrement: true
          });
        }
      };

      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function databaseAction(mode, action) {
    const db = await openDB();

    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = action(tx.objectStore(STORE));
      let result;

      request.onsuccess = () => {
        result = request.result;
      };

      tx.oncomplete = () => {
        db.close();
        resolve(result);
      };

      tx.onerror = () => {
        const error = tx.error;
        db.close();
        reject(error);
      };

      tx.onabort = () => {
        const error = tx.error;
        db.close();
        reject(error);
      };
    });
  }

  function addCreation(blob, name) {
    return databaseAction("readwrite", store =>
      store.add({
        name,
        blob,
        created: Date.now()
      })
    );
  }

  function isVideo(item) {
    return item.blob?.type?.startsWith("video/") ||
      /\.(webm|mp4|mov)$/i.test(item.name || "");
  }

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  async function share(item) {
    const name = item.name ||
      (isVideo(item) ? "video.webm" : "creation.png");

    const file = new File([item.blob], name, {
      type: item.blob.type ||
        (isVideo(item) ? "video/webm" : "image/png")
    });

    if (navigator.share &&
        navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: "Création Bergie Magic"
        });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }

    download(item.blob, name);
  }

  // Conserver le téléchargement existant et
  // enregistrer les vidéos exportées dans la galerie.
  if (typeof downloadBlob === "function") {
    const originalDownload = downloadBlob;
    let previousBlob = null;

    downloadBlob = function(blob, name) {
      originalDownload(blob, name);

      if (!(blob instanceof Blob)) return;
      if (!blob.type.startsWith("video/") &&
          !/\.(webm|mp4)$/i.test(name || "")) return;

      if (previousBlob === blob) return;
      previousBlob = blob;

      addCreation(blob, name || "bergie-magic-video.webm")
        .then(() => {
          const status = $("videoStatus");
          if (status &&
              (status.textContent.includes("Vidéo créée") || status.textContent.includes("Video created"))) {
            status.textContent =
              "Vidéo créée et ajoutée à Mes créations !";
          }
        })
        .catch(error => {
          console.warn("Sauvegarde vidéo impossible", error);
          alert(
            "Vidéo téléchargée, mais impossible de " +
            "l'ajouter à Mes créations. " +
            "Vérifie l'espace disponible."
          );
        });
    };
  }

  function start() {
    const oldButton = $("bm19-open");
    if (!oldButton) return;

    const css = document.createElement("style");
    css.textContent = `
      .bm21-dialog {
        width:min(94vw,650px);
        max-height:88vh;
        overflow:auto;
        box-sizing:border-box;
        border:1px solid #d9ad55;
        border-radius:18px;
        padding:18px;
        background:#171520;
        color:white;
        font:15px system-ui;
      }
      .bm21-dialog::backdrop {
        background:rgba(0,0,0,.8);
      }
      .bm21-dialog h2 {color:#f5d88d}
      .bm21-grid {
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:12px;
        margin:15px 0;
      }
      .bm21-card {
        min-width:0;
        padding:9px;
        background:#292535;
        border:1px solid #68543a;
        border-radius:12px;
      }
      .bm21-card img,
      .bm21-card video {
        display:block;
        width:100%;
        height:135px;
        object-fit:contain;
        border-radius:8px;
        background:#111;
      }
      .bm21-card p {
        font-size:12px;
        overflow-wrap:anywhere;
      }
      .bm21-dialog button {
        padding:10px;
        margin:4px;
        border:1px solid #d9ad55;
        border-radius:9px;
        background:#292535;
        color:#f5d88d;
        font:600 14px system-ui;
        cursor:pointer;
      }
      .bm21-card button {
        display:block;
        width:100%;
        margin:6px 0;
      }
      .bm21-preview {
        display:block;
        max-width:100%;
        max-height:65vh;
        margin:12px auto;
      }
    `;
    document.head.append(css);

    const dialog = document.createElement("dialog");
    dialog.className = "bm21-dialog";

    const heading = document.createElement("h2");
    heading.textContent = "🖼️ Mes créations";

    const info = document.createElement("p");
    info.textContent =
      "Tes photos, cartes et vidéos enregistrées sur cet appareil.";

    const addButton = document.createElement("button");
    addButton.textContent = "➕ Ajouter une création";

    const closeButton = document.createElement("button");
    closeButton.textContent = "Fermer";
    closeButton.onclick = () => dialog.close();

    const grid = document.createElement("div");
    grid.className = "bm21-grid";

    const picker = document.createElement("input");
    picker.type = "file";
    picker.accept = "image/*,video/*";
    picker.multiple = true;
    picker.hidden = true;

    addButton.onclick = () => picker.click();

    dialog.append(
      heading, info, addButton, closeButton, grid
    );
    document.body.append(dialog, picker);

    const galleryUrls = [];

    function clearGallery() {
      galleryUrls.forEach(url => URL.revokeObjectURL(url));
      galleryUrls.length = 0;
      grid.replaceChildren();
    }

    function makeMedia(item, preview = false) {
      const url = URL.createObjectURL(item.blob);
      const media = document.createElement(
        isVideo(item) ? "video" : "img"
      );

      media.src = url;

      if (isVideo(item)) {
        media.controls = true;
        media.preload = "metadata";
        media.playsInline = true;
      } else {
        media.alt = item.name || "Création";
      }

      if (preview) {
        media.className = "bm21-preview";
      } else {
        galleryUrls.push(url);
      }

      return { media, url };
    }

    function viewCreation(item) {
      const preview = document.createElement("dialog");
      preview.className = "bm21-dialog";

      const { media, url } = makeMedia(item, true);

      const close = document.createElement("button");
      close.textContent = "Fermer";
      close.onclick = () => preview.close();

      preview.append(media, close);
      document.body.append(preview);

      preview.addEventListener("close", () => {
        if (media.pause) media.pause();
        URL.revokeObjectURL(url);
        preview.remove();
      }, { once: true });

      preview.showModal();
    }

    async function renderGallery() {
      clearGallery();

      const items = await databaseAction(
        "readonly", store => store.getAll()
      );

      items.sort((a, b) => b.id - a.id);

      if (!items.length) {
        const empty = document.createElement("p");
        empty.textContent = "Aucune création enregistrée.";
        grid.append(empty);
        return;
      }

      for (const item of items) {
        const card = document.createElement("div");
        card.className = "bm21-card";

        const { media } = makeMedia(item);

        const name = document.createElement("p");
        name.textContent =
          (isVideo(item) ? "🎬 " : "🖼️ ") +
          (item.name || "Ma création");

        const view = document.createElement("button");
        view.textContent = isVideo(item)
          ? "▶️ Regarder"
          : "👀 Voir";

        view.onclick = () => viewCreation(item);

        const shareButton = document.createElement("button");
        shareButton.textContent = "📤 Partager";

        shareButton.onclick = async () => {
          try {
            await share(item);
          } catch (error) {
            alert("Partage impossible sur cet appareil.");
          }
        };

        const remove = document.createElement("button");
        remove.textContent = "🗑️ Supprimer";

        remove.onclick = async () => {
          if (!confirm("Supprimer cette création ?")) return;

          try {
            await databaseAction(
              "readwrite",
              store => store.delete(item.id)
            );
            await renderGallery();
          } catch (error) {
            alert("Impossible de supprimer cette création.");
          }
        };

        card.append(
          media, name, view, shareButton, remove
        );
        grid.append(card);
      }
    }

    picker.addEventListener("change", async () => {
      try {
        for (const file of picker.files) {
          if (!file.type.startsWith("image/") &&
              !file.type.startsWith("video/")) continue;

          await addCreation(file, file.name);
        }
        await renderGallery();
      } catch (error) {
        alert(
          "Impossible d'ajouter la création. " +
          "Vérifie l'espace disponible."
        );
      }
      picker.value = "";
    });

    dialog.addEventListener("close", clearGallery);

    // Ouvrir notre galerie v2.1 à la place de
    // l'ancienne galerie, sans effacer ses données.
    oldButton.addEventListener("click", async event => {
      event.preventDefault();
      event.stopImmediatePropagation();

      try {
        await renderGallery();
        dialog.showModal();
      } catch (error) {
        alert("Impossible d'ouvrir Mes créations.");
      }
    }, true);

    document.title = "Bergie Magic v2.1";

    const footer = document.querySelector("footer");
    if (footer) {
      footer.innerHTML = footer.innerHTML.replace(
        /Bergie Magic v(?:1\.\d+|2\.0)/,
        "Bergie Magic v2.1"
      );
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded", start, { once: true }
    );
  } else {
    start();
  }
})();
