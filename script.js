
(() => {
  "use strict";

  const data = window.PORTFOLIO_DATA;
  const dictionary = window.PORTFOLIO_DICTIONARY;
  const engine = window.EULLIYANS_LANG;

  if (!data || !dictionary || !engine) {
    console.error("EULLIYAN'S Portfolio: Required files not found.");
    return;
  }

  const projectGrid = document.getElementById("projectGrid");
  const languageButton = document.querySelector(".language-button");

  const languages = ["en", "bn", "ar", "hi", "ur"];

  const languageLabels = {
    en: "EN",
    bn: "বাংলা",
    ar: "العربية",
    hi: "हिन्दी",
    ur: "اردو",
    fr: "FR"
  };

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char]));
  }

  function safeURL(value) {
    const url = String(value || "#").trim();

    return /^(https?:\/\/|mailto:|tel:|#)/i.test(url)
      ? escapeHTML(url)
      : "#";
  }

  function renderProjects(lang) {
    if (!projectGrid) return;

    const projectImages = [
      "images/projects/prayer-board.jpg",
      "images/projects/fawaz-cafeteria.jpg",
      "images/projects/bufia-zamzam.jpg",
      "images/projects/language-system.jpg"
    ];

    projectGrid.innerHTML = data.projects.map((project, i) => `
      <article class="project-card">

        <a class="project-visual"
           href="#"
           data-project-image="${projectImages[i]}"
           data-project-name="${escapeHTML(project.name)}"
           aria-label="Show ${escapeHTML(project.name)} image">
          <img src="${projectImages[i]}" alt="${escapeHTML(project.name)}" loading="lazy">
        </a>

        <div class="project-content">

          <h3>${escapeHTML(project.name)}</h3>

          <p>${escapeHTML(
            engine.t("projectDescriptions." + i, {}, lang)
          )}</p>

          <a class="button button-primary" href="${safeURL(project.link)}">
            ${escapeHTML(engine.t("viewProject", {}, lang))}&nbsp; →
          </a>

        </div>
      </article>
    `).join("");
  }


  document.addEventListener("click", event => {
    const visual = event.target.closest("[data-project-image]");
    if (!visual) return;
    event.preventDefault();
    let modal = document.getElementById("projectImageModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "projectImageModal";
      modal.className = "project-image-modal";
      modal.innerHTML = '<button type="button" aria-label="Close">&times;</button><img alt="">';
      document.body.appendChild(modal);
      modal.addEventListener("click", () => modal.classList.remove("open"));
    }
    const img = modal.querySelector("img");
    img.src = visual.dataset.projectImage;
    img.alt = visual.dataset.projectName || "";
    modal.classList.add("open");
  });

  const socialMarkup = data.socials.map(item => `
    <a class="social-link ${escapeHTML(item.className)}"
       href="${safeURL(item.url)}"
       aria-label="${escapeHTML(item.name)}"
       title="${escapeHTML(item.name)}">
       ${escapeHTML(item.short)}
    </a>
  `).join("");

  const socialLinks = document.getElementById("socialLinks");
  const footerSocial = document.getElementById("footerSocial");

  if (socialLinks) socialLinks.innerHTML = socialMarkup;
  if (footerSocial) footerSocial.innerHTML = socialMarkup;

  document.querySelectorAll('[data-link="videos"]').forEach(link => {
    link.href = safeURL(data.links.videos);
  });

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  function updatePortfolioContent(lang) {
    document.querySelectorAll("[data-profile]").forEach(el => {
      const key = el.dataset.profile;

      if (dictionary[lang] && typeof dictionary[lang][key] === "string") {
        el.textContent = engine.t(key, {}, lang);
      } else if (data.profile[key] !== undefined) {
        el.textContent = data.profile[key];
      }
    });

    renderProjects(lang);

    if (languageButton) {
      const label = languageButton.querySelector("span");

      if (label) {
        label.textContent = languageLabels[lang] || lang.toUpperCase();
      }

      languageButton.setAttribute("aria-label", "Change language");
    }
  }

  // Register all Portfolio dictionaries
  languages.forEach(lang => {
    if (dictionary[lang]) {
      engine.register(lang, dictionary[lang]);
    }
  });

  // Keep the previous saved-language storage key
  engine.init({
    defaultLanguage: "en",
    fallbackLanguage: "en",
    storageKey: "eulliyans-language"
  });

  updatePortfolioContent(engine.getLanguage());

  // Update dynamic Portfolio content when language changes
  document.addEventListener("eulliyans:languageChanged", event => {
    updatePortfolioContent(event.detail.language);
  });

  // Existing language button, now supporting six languages
  if (languageButton) {
    languageButton.addEventListener("click", () => {
      const currentLanguage = engine.getLanguage();
      const index = languages.indexOf(currentLanguage);
      const nextLanguage = languages[(index + 1) % languages.length];

      engine.setLanguage(nextLanguage);
    });
  }

  // Existing mobile menu behavior
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("mainNav");

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");

      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.textContent = isOpen ? "×" : "☰";
    });

    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "☰";
      });
    });
  }

  // EULLIYAN Public AI Chat
  const chatToggle = document.getElementById("eulliyan-chat-toggle");
  const chatPanel = document.getElementById("eulliyan-chat-panel");
  const chatClose = document.getElementById("eulliyan-chat-close");
  const chatForm = document.getElementById("eulliyan-chat-form");
  const chatInput = document.getElementById("eulliyan-chat-input");
  const chatMessages = document.getElementById("eulliyan-chat-messages");
  if (chatToggle && chatPanel && chatForm) {
    chatToggle.addEventListener("click", () => {
      chatPanel.hidden = false;
    });
    chatClose.addEventListener("click", () => {
      chatPanel.hidden = true;
    });
    chatForm.addEventListener("submit", async event => {
      event.preventDefault();
      const message = chatInput.value.trim();
      if (!message) return;
      const addMessage = text => {
        const p = document.createElement("p");
        p.textContent = text;
        p.style.whiteSpace = "pre-line";
        chatMessages.appendChild(p);
        chatMessages.scrollTop = chatMessages.scrollHeight;
      };
      const sendButton = chatForm.querySelector("button");
      sendButton.disabled = true;
      addMessage("You: " + message);
      chatInput.value = "";
      try {
        const response = await fetch(
          "https://byajjrvolofvgewpwswk.supabase.co/functions/v1/eulliyan-public-chat",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message })
          }
        );
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || "Request failed");
        }
        addMessage("EULLIYAN AI: " + result.reply);
      } catch (error) {
        addMessage("Sorry, AI is temporarily unavailable. Please try again.");
      } finally {
        sendButton.disabled = false;
        chatInput.focus();
      }
    });
  }
})();
