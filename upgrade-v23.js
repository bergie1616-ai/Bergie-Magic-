
/* Bergie Magic v2.3 - Finition de l'interface */
(() => {
  "use strict";

  if (window.BergieMagicV23) return;
  window.BergieMagicV23 = true;

  // Correction des sélecteurs de fichiers cachés.
  const style = document.createElement("style");
  style.id = "bergie-v23-style";

  style.textContent = `
    input[type="file"][hidden] {
      display: none !important;
    }

    footer {
      padding: 18px 0 !important;
      margin: 12px 0 !important;
      line-height: 1.6 !important;
    }

    footer small {
      display: block;
      margin-top: 8px;
      font-size: 12px;
      line-height: 1.5;
    }

    .bm23-update-panel {
      margin-top: 12px !important;
      margin-bottom: 8px !important;
      padding: 14px !important;
      min-height: 0 !important;
      height: auto !important;
      text-align: center;
    }

    .bm23-update-panel button {
      max-width: 100%;
      margin: 0 auto !important;
    }

    .bm23-update-panel p:empty {
      display: none !important;
    }
  `;

  document.head.appendChild(style);

  function start() {

    // Corriger le pied de page.
    const footer = document.querySelector("footer");

    if (footer) {
      footer.innerHTML = `
        <div>
          ✦ Bergie Magic v2.3 • Gratuit
        </div>
        <div>
          Aucune photo envoyée à un serveur.
        </div>
        <small>
          Les liens de cartes contiennent le texte
          de la carte : n'y mets pas
          d'informations privées.
        </small>
      `;
    }

    // Compacter la section de mise à jour.
    const buttons = document.querySelectorAll("button");

    buttons.forEach(button => {
      if (
        button.textContent.includes(
          "Vérifier les mises à jour"
        )
      ) {
        const panel = button.parentElement;

        if (
          panel &&
          panel !== document.body &&
          panel !== document.querySelector("main")
        ) {
          panel.classList.add("bm23-update-panel");
        }
      }
    });

    // Afficher la nouvelle version.
    document.title = "Bergie Magic v2.3";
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
