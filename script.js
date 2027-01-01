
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

    const projectSlugs = [
      "digital-mosque",
      "fawaz-cafeteria",
      "bufia-zamzam",
      "arthik-swachchhota"
    ];

    projectGrid.innerHTML = data.projects.map((project, i) => `
      <article class="project-card">

        <a class="project-visual"
           href="project-card.html?project=${projectSlugs[i]}"
           aria-label="Open ${escapeHTML(project.name)} card">

          <span>${escapeHTML(
            engine.t("projectLabels." + i, {}, lang)
          )}</span>

        </a>

        <div class="project-content">

          <h3>${escapeHTML(project.name)}</h3>

          <p>${escapeHTML(
            engine.t("projectDescriptions." + i, {}, lang)
          )}</p>

          <a class="button button-outline"
             href="project-card.html?project=${projectSlugs[i]}"
             style="margin-bottom: 12px;">
            Quick View
          </a>

          <a class="button button-primary" href="${safeURL(project.link)}">
            ${escapeHTML(engine.t("viewProject", {}, lang))}&nbsp; →
          </a>

        </div>
      </article>
    `).join("");
  }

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
      // Restore saved horizontal position
    const savedPosition = localStorage.getItem("eulliyan-chat-position");

    if (savedPosition !== null) {
      const ratio = Math.min(1, Math.max(0, Number(savedPosition)));

      requestAnimationFrame(() => {
        const width = chatToggle.offsetWidth;
        const left = ratio * window.innerWidth - width / 2;

        chatToggle.parentElement.style.left =
          Math.max(0, Math.min(left, window.innerWidth - width)) + "px";
        chatToggle.parentElement.style.right = "auto";
      });
    }

    // Horizontal drag
    let startX = 0;
    let startLeft = 0;
    let isDragging = false;
    let wasDragged = false;

    chatToggle.addEventListener("pointerdown", event => {
      startX = event.clientX;
      startLeft = chatToggle.parentElement.getBoundingClientRect().left;
      isDragging = true;
      wasDragged = false;
      chatToggle.setPointerCapture(event.pointerId);
    });

    chatToggle.addEventListener("pointermove", event => {
      if (!isDragging) return;

      const distance = event.clientX - startX;

      if (Math.abs(distance) > 5) {
        wasDragged = true;
      }

      if (!wasDragged) return;

      const maxLeft =
        window.innerWidth - chatToggle.parentElement.offsetWidth;

      const newLeft = Math.max(
        0,
        Math.min(startLeft + distance, maxLeft)
      );

      chatToggle.parentElement.style.left = newLeft + "px";
      chatToggle.parentElement.style.right = "auto";
    });

    chatToggle.addEventListener("pointerup", () => {
      if (!isDragging) return;

      isDragging = false;

      if (wasDragged) {
        const rect = chatToggle.getBoundingClientRect();
        const centerRatio =
          (rect.left + rect.width / 2) / window.innerWidth;

        localStorage.setItem(
          "eulliyan-chat-position",
          String(centerRatio)
        );
      }
    });

    chatToggle.addEventListener("click", event => {
      if (wasDragged) {
        event.preventDefault();
        wasDragged = false;
        return;
      }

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
