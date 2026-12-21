
/* Bergie Magic v1.7 — Commentaires et suggestions */
(() => {
  "use strict";

  const email = "bergiemagic@gmail.com";

  const style = document.createElement("style");
  style.textContent = `
    .bm17-button {
      display:block; width:100%; max-width:420px;
      margin:16px auto; padding:14px;
      border:1px solid #d9ad55; border-radius:14px;
      background:#211b2b; color:#f5d88d;
      font:600 16px system-ui; cursor:pointer;
    }
    .bm17-dialog {
      width:min(92vw,460px); max-height:85vh;
      overflow:auto; box-sizing:border-box;
      border:1px solid #d9ad55; border-radius:18px;
      padding:24px; background:#171520; color:white;
    }
    .bm17-dialog::backdrop {
      background:rgba(0,0,0,.75);
    }
    .bm17-dialog h2 { color:#f5d88d; }
    .bm17-dialog label {
      display:block; margin:15px 0;
    }
    .bm17-dialog select,
    .bm17-dialog textarea {
      display:block; width:100%; box-sizing:border-box;
      margin-top:8px; padding:12px;
      border-radius:9px; border:1px solid #b9a57c;
      background:#292535; color:white;
      font:16px system-ui;
    }
    .bm17-dialog textarea {
      min-height:130px; resize:vertical;
    }
    .bm17-actions {
      display:flex; flex-wrap:wrap; gap:10px;
      margin-top:18px;
    }
    .bm17-actions button {
      flex:1; padding:12px; border-radius:10px;
      border:1px solid #d9ad55; cursor:pointer;
      font:600 15px system-ui;
    }
    .bm17-send {
      background:#d9ad55; color:#18121b;
    }
    .bm17-close {
      background:#292535; color:white;
    }
  `;
  document.head.appendChild(style);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "bm17-button";
  button.textContent = "💬 Votre avis nous intéresse !";

  const footer = document.querySelector("footer");
  if (footer) footer.before(button);
  else document.querySelector("main")?.append(button);

  const dialog = document.createElement("dialog");
  dialog.className = "bm17-dialog";
  dialog.setAttribute("aria-label", "Commentaires et suggestions");

  const title = document.createElement("h2");
  title.textContent = "💬 Commentaires et suggestions";

  const description = document.createElement("p");
  description.textContent =
    "Une idée, un commentaire ou un problème ? Écrivez-nous !";

  const categoryLabel = document.createElement("label");
  categoryLabel.textContent = "Type de message";

  const category = document.createElement("select");
  [
    ["Suggestion", "💡 Proposer une idée"],
    ["Commentaire", "💬 Donner mon avis"],
    ["Problème", "🔧 Signaler un problème"]
  ].forEach(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    category.append(option);
  });
  categoryLabel.append(category);

  const messageLabel = document.createElement("label");
  messageLabel.textContent = "Votre message";

  const message = document.createElement("textarea");
  message.placeholder = "Écrivez votre message ici...";
  message.maxLength = 2000;
  messageLabel.append(message);

  const info = document.createElement("p");
  info.textContent =
    "Votre application courriel s'ouvrira pour confirmer l'envoi.";

  const actions = document.createElement("div");
  actions.className = "bm17-actions";

  const close = document.createElement("button");
  close.type = "button";
  close.className = "bm17-close";
  close.textContent = "Annuler";
  close.onclick = () => dialog.close();

  const send = document.createElement("button");
  send.type = "button";
  send.className = "bm17-send";
  send.textContent = "📧 Envoyer par courriel";

  send.onclick = () => {
    const body = message.value.trim();
    if (!body) {
      alert("Veuillez écrire votre message.");
      message.focus();
      return;
    }

    const subject = "Bergie Magic - " + category.value;
    const text =
      "Bonjour Bergie Magic,\n\n" +
      body +
      "\n\nEnvoyé depuis Bergie Magic.";

    const url = "mailto:" + email +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(text);

    window.location.href = url;
  };

  actions.append(close, send);
  dialog.append(
    title, description, categoryLabel,
    messageLabel, info, actions
  );
  document.body.append(dialog);

  button.onclick = () => dialog.showModal();

  // Ajouter aussi un accès dans les paramètres
  const settings = document.querySelector(
    "#settings, #parametres, .settings, .parametres"
  );

  if (settings) {
    const settingsButton = button.cloneNode(true);
    settingsButton.textContent = "💬 Commentaires et suggestions";
    settingsButton.onclick = () => dialog.showModal();
    settings.append(settingsButton);
  }

  // Afficher la version
  document.title = "Bergie Magic v1.7";
  const footerText = document.querySelector("footer");
  if (footerText) {
    footerText.innerHTML = footerText.innerHTML.replace(
      /Bergie Magic v1\.\d+/,
      "Bergie Magic v1.7"
    );
  }
})();
