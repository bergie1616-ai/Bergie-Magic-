
/* Bergie Magic v1.9 — Mes créations */
(() => {
  "use strict";

  function start() {
    if (document.getElementById("bm19-open")) return;

    const DB_NAME = "BergieMagicCreations";
    const STORE = "creations";
    let database;

    const css = document.createElement("style");
    css.textContent = `
      .bm19-btn {
        display:block; width:100%; max-width:420px;
        margin:12px auto; padding:14px;
        border:1px solid #d9ad55; border-radius:14px;
        background:#211b2b; color:#f5d88d;
        font:600 16px system-ui; cursor:pointer;
      }
      .bm19-dialog {
        width:min(94vw,600px); max-height:88vh;
        overflow:auto; box-sizing:border-box;
        padding:20px; border:1px solid #d9ad55;
        border-radius:18px; background:#171520;
        color:white; font:15px system-ui;
      }
      .bm19-dialog::backdrop {
        background:rgba(0,0,0,.8);
      }
      .bm19-dialog h2 { color:#f5d88d; }
      .bm19-actions {
        display:flex; flex-wrap:wrap; gap:8px;
        margin:12px 0;
      }
      .bm19-actions button {
        flex:1; min-width:100px; padding:11px;
        border:1px solid #d9ad55; border-radius:10px;
        background:#292535; color:#f5d88d;
        font:600 14px system-ui; cursor:pointer;
      }
      .bm19-grid {
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:12px; margin-top:18px;
      }
      .bm19-item {
        min-width:0; padding:8px;
        border:1px solid #68543a;
        border-radius:12px; background:#292535;
      }
      .bm19-item img {
        width:100%; height:140px;
        object-fit:cover; border-radius:8px;
      }
      .bm19-item p {
        overflow-wrap:anywhere;
        font-size:12px;
      }
      .bm19-item button {
        width:100%; margin-top:6px;
        padding:9px; border:1px solid #d9ad55;
        border-radius:8px; background:#211b2b;
        color:#f5d88d; cursor:pointer;
      }
      .bm19-preview {
        display:block; max-width:100%;
        max-height:60vh; margin:12px auto;
        object-fit:contain;
      }
    `;
    document.head.append(css);

    function openDatabase() {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(STORE)) {
            db.createObjectStore(STORE, {
              keyPath:"id", autoIncrement:true
            });
          }
        };
        request.onsuccess = () => {
          database = request.result;
          resolve(database);
        };
        request.onerror = () => reject(request.error);
      });
    }

    function transact(mode, operation) {
      return new Promise((resolve, reject) => {
        const transaction =
          database.transaction(STORE, mode);
        const request = operation(
          transaction.objectStore(STORE)
        );
        let result;
        request.onsuccess = () => {
          result = request.result;
        };
        transaction.oncomplete = () => resolve(result);
        transaction.onerror = () =>
          reject(transaction.error);
        transaction.onabort = () =>
          reject(transaction.error);
      });
    }

    const openButton = document.createElement("button");
    openButton.id = "bm19-open";
    openButton.className = "bm19-btn";
    openButton.textContent = "🖼️ Mes créations";

    const footer = document.querySelector("footer");
    if (footer) footer.before(openButton);
    else (document.querySelector("main") || document.body)
      .append(openButton);

    const dialog = document.createElement("dialog");
    dialog.className = "bm19-dialog";

    const heading = document.createElement("h2");
    heading.textContent = "🖼️ Mes créations";

    const note = document.createElement("p");
    note.textContent =
      "Retrouvez vos images enregistrées sur cet appareil.";

    const actions = document.createElement("div");
    actions.className = "bm19-actions";

    const addButton = document.createElement("button");
    addButton.textContent = "➕ Ajouter une création";

    const closeButton = document.createElement("button");
    closeButton.textContent = "Fermer";
    closeButton.onclick = () => dialog.close();

    actions.append(addButton, closeButton);

    const gallery = document.createElement("div");
    gallery.className = "bm19-grid";

    const picker = document.createElement("input");
    picker.type = "file";
    picker.accept = "image/*";
    picker.multiple = true;
    picker.hidden = true;

    addButton.onclick = () => picker.click();

    async function renderGallery() {
      gallery.replaceChildren();

      const items = await transact(
        "readonly", store => store.getAll()
      );

      items.sort((a,b) => b.id - a.id);

      if (!items.length) {
        const empty = document.createElement("p");
        empty.textContent =
          "Aucune création enregistrée pour le moment.";
        gallery.append(empty);
        return;
      }

      items.forEach(item => {
        const card = document.createElement("div");
        card.className = "bm19-item";

        const img = document.createElement("img");
        const imageUrl = URL.createObjectURL(item.blob);
        img.src = imageUrl;
        img.alt = item.name || "Création";
        img.onload = () => URL.revokeObjectURL(imageUrl);

        const name = document.createElement("p");
        name.textContent = item.name || "Ma création";

        const view = document.createElement("button");
        view.textContent = "👀 Voir";

        view.onclick = () => {
          const url = URL.createObjectURL(item.blob);
          const preview = document.createElement("dialog");
          preview.className = "bm19-dialog";

          const big = document.createElement("img");
          big.className = "bm19-preview";
          big.src = url;

          const done = document.createElement("button");
          done.className = "bm19-btn";
          done.textContent = "Fermer";
          done.onclick = () => preview.close();

          preview.append(big, done);
          document.body.append(preview);
          preview.addEventListener("close", () => {
            URL.revokeObjectURL(url);
            preview.remove();
          }, {once:true});
          preview.showModal();
        };

        const share = document.createElement("button");
        share.textContent = "📤 Partager";

        share.onclick = async () => {
          const file = new File(
            [item.blob],
            item.name || "creation.png",
            {type:item.blob.type || "image/png"}
          );

          try {
            if (navigator.share &&
                navigator.canShare?.({files:[file]})) {
              await navigator.share({
                files:[file],
                title:"Création Bergie Magic"
              });
            } else {
              const url = URL.createObjectURL(item.blob);
              const link = document.createElement("a");
              link.href = url;
              link.download = file.name;
              link.click();
              setTimeout(() =>
                URL.revokeObjectURL(url), 30000);
            }
          } catch (error) {
            if (error.name !== "AbortError") {
              alert("Partage impossible sur cet appareil.");
            }
          }
        };

        const remove = document.createElement("button");
        remove.textContent = "🗑️ Supprimer";

        remove.onclick = async () => {
          if (!confirm("Supprimer cette création ?"))
            return;

          try {
            await transact(
              "readwrite",
              store => store.delete(item.id)
            );
            await renderGallery();
          } catch (error) {
            alert("Impossible de supprimer la création.");
          }
        };

        card.append(img, name, view, share, remove);
        gallery.append(card);
      });
    }

    picker.addEventListener("change", async () => {
      try {
        for (const file of picker.files) {
          if (!file.type.startsWith("image/")) continue;

          await transact("readwrite", store => store.add({
            name:file.name,
            blob:file,
            created:Date.now()
          }));
        }
        await renderGallery();
      } catch (error) {
        alert(
          "Enregistrement impossible. Vérifiez l'espace disponible."
        );
      }
      picker.value = "";
    });

    dialog.append(heading, note, actions, gallery);
    document.body.append(dialog, picker);

    openButton.onclick = async () => {
      try {
        if (!database) await openDatabase();
        await renderGallery();
        dialog.showModal();
      } catch (error) {
        alert(
          "Le stockage local n'est pas disponible."
        );
      }
    };

    document.title = "Bergie Magic v1.9";

    const footerText = document.querySelector("footer");
    if (footerText) {
      footerText.textContent =
        footerText.textContent.replace(
          /Bergie Magic v1\.\d+/,
          "Bergie Magic v1.9"
        );
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded", start, {once:true}
    );
  } else {
    start();
  }
})();
