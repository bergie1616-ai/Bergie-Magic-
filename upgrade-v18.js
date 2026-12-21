
/* Bergie Magic v1.8 — Centre de paramètres */
(() => {
  "use strict";

  function initialize() {
    if (document.getElementById("bm18-settings")) return;

    const storageKey = "bergie-magic-theme-v18";

    const css = document.createElement("style");
    css.textContent = `
      .bm18-open {
        display:block;
        width:100%;
        max-width:420px;
        margin:12px auto;
        padding:14px;
        border:1px solid #d9ad55;
        border-radius:14px;
        background:#211b2b;
        color:#f5d88d;
        font:600 16px system-ui;
        cursor:pointer;
      }
      .bm18-dialog {
        width:min(92vw,460px);
        max-height:85vh;
        overflow:auto;
        box-sizing:border-box;
        padding:24px;
        border:1px solid #d9ad55;
        border-radius:18px;
        background:#171520;
        color:#fff;
        font:16px system-ui;
      }
      .bm18-dialog::backdrop {
        background:rgba(0,0,0,.75);
      }
      .bm18-dialog h2 {
        margin-top:0;
        color:#f5d88d;
      }
      .bm18-dialog label {
        display:block;
        margin:18px 0 8px;
        font-weight:600;
      }
      .bm18-dialog select {
        width:100%;
        padding:12px;
        border:1px solid #d9ad55;
        border-radius:10px;
        background:#292535;
        color:white;
        font:16px system-ui;
      }
      .bm18-action {
        display:block;
        width:100%;
        margin-top:14px;
        padding:12px;
        border:1px solid #d9ad55;
        border-radius:10px;
        background:#292535;
        color:#f5d88d;
        font:600 15px system-ui;
        cursor:pointer;
      }
      .bm18-note {
        font-size:13px;
        opacity:.8;
      }
      body.bm18-light {
        background:#f7f3eb !important;
        color:#27212f !important;
      }
      body.bm18-light main {
        color:#27212f;
      }
      body.bm18-gold {
        background:#24190e !important;
        color:#ffe3a2 !important;
      }
    `;
    document.head.appendChild(css);

    const open = document.createElement("button");
    open.type = "button";
    open.className = "bm18-open";
    open.textContent = "⚙️ Paramètres";

    const footer = document.querySelector("footer");
    if (footer) footer.before(open);
    else (document.querySelector("main") || document.body)
      .appendChild(open);

    const dialog = document.createElement("dialog");
    dialog.id = "bm18-settings";
    dialog.className = "bm18-dialog";
    dialog.setAttribute("aria-label", "Paramètres Bergie Magic");

    const heading = document.createElement("h2");
    heading.textContent = "⚙️ Paramètres";

    const themeLabel = document.createElement("label");
    themeLabel.textContent = "🎨 Thème d'affichage";

    const theme = document.createElement("select");
    theme.setAttribute("aria-label", "Thème d'affichage");

    [
      ["original", "✨ Original"],
      ["light", "☀️ Clair"],
      ["gold", "🌟 Doré"]
    ].forEach(([value, label]) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      theme.appendChild(option);
    });

    function applyTheme(value) {
      const chosen = ["original", "light", "gold"]
        .includes(value) ? value : "original";

      document.body.classList.remove(
        "bm18-light", "bm18-gold"
      );

      if (chosen !== "original") {
        document.body.classList.add("bm18-" + chosen);
      }

      theme.value = chosen;
    }

    let savedTheme = "original";
    try {
      savedTheme = localStorage.getItem(storageKey)
        || "original";
    } catch (error) {
      // Le thème reste utilisable sans stockage.
    }

    applyTheme(savedTheme);

    theme.addEventListener("change", () => {
      applyTheme(theme.value);
      try {
        localStorage.setItem(storageKey, theme.value);
      } catch (error) {
        // Stockage indisponible.
      }
    });

    const feedback = document.createElement("button");
    feedback.type = "button";
    feedback.className = "bm18-action";
    feedback.textContent = "💬 Commentaires et suggestions";

    feedback.addEventListener("click", () => {
      const feedbackDialog =
        document.querySelector(".bm17-dialog");

      if (feedbackDialog) {
        dialog.close();
        feedbackDialog.showModal();
      } else {
        alert("Le formulaire n'est pas disponible.");
      }
    });

    const info = document.createElement("p");
    info.textContent = "🎩 Bergie Magic — Version 1.8";

    const description = document.createElement("p");
    description.textContent =
      "Créez et personnalisez vos photos, vidéos et cartes.";

    const note = document.createElement("p");
    note.className = "bm18-note";
    note.textContent =
      "Les préférences sont enregistrées sur cet appareil.";

    const close = document.createElement("button");
    close.type = "button";
    close.className = "bm18-action";
    close.textContent = "Fermer";
    close.addEventListener("click", () => dialog.close());

    dialog.append(
      heading, themeLabel, theme,
      feedback, info, description, note, close
    );
    document.body.appendChild(dialog);

    open.addEventListener("click", () => dialog.showModal());

    document.title = "Bergie Magic v1.8";

    const footerText = document.querySelector("footer");
    if (footerText) {
      footerText.innerHTML = footerText.innerHTML.replace(
        /Bergie Magic v1\.\d+/,
        "Bergie Magic v1.8"
      );
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded", initialize, { once:true }
    );
  } else {
    initialize();
  }
})();
