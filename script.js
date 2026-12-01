document.addEventListener("DOMContentLoaded", () => {
  // 0. View / Tab-based SPA Navigation (no long scroll)
  const viewSections = document.querySelectorAll("section[data-view]");
  const navLinks = document.querySelectorAll(".nav-link");
  const validViews = new Set(
    Array.from(viewSections).map((sec) => sec.dataset.view)
  );

  function showView(viewName, updateHash = true) {
    const target = validViews.has(viewName) ? viewName : "inicio";

    viewSections.forEach((sec) => {
      sec.classList.toggle("active-view", sec.dataset.view === target);
    });

    navLinks.forEach((link) => {
      const linkView = link.getAttribute("href").replace("#", "");
      link.classList.toggle("active", linkView === target);
    });

    if (updateHash) {
      history.replaceState(null, "", target === "inicio" ? "#inicio" : `#${target}`);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const href = anchor.getAttribute("href");
      if (!href) return;
      const targetView = href === "#" ? "inicio" : href.slice(1);
      if (validViews.has(targetView)) {
        e.preventDefault();
        showView(targetView);
      }
    });
  });

  window.addEventListener("hashchange", () => {
    const hashView = window.location.hash.replace("#", "") || "inicio";
    showView(hashView, false);
  });

  const initialView = window.location.hash.replace("#", "") || "inicio";
  showView(initialView, false);

  // Back to Top button in footer
  const backToTopBtn = document.getElementById("backToTop");
  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // 1. Mobile Navigation Toggle
  const menuToggle = document.getElementById("menuToggle");
  const nav = document.getElementById("nav");

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Interactive Specialty Templates Showcase
  const templates = {
    medicina: {
      theme: "theme-medicina",
      badge: "Modelo Clínica Médica",
      title: "Elegância e clareza para especialidades médicas",
      desc: "Ideal para médicos que desejam destacar sua formação acadêmica (RQE, residência, especializações), listar procedimentos e facilitar o agendamento particular.",
      list: [
        "Seção de currículo e sociedades médicas",
        "Lista de exames, procedimentos e convênios",
        "Mapa interativo do consultório + botão WhatsApp",
      ],
      logo: "Dr. Rafael Costa • Ortopedia",
      reg: "CRM/RJ 98.412 • RQE 41.209",
      headline: "Tratamento moderno para coluna, joelho e medicina esportiva.",
      sub: "Atendimento individualizado com foco em reabilitação sem cirurgia sempre que possível.",
      pills: ["Infiltração Guiada", "Lesões Esportivas", "Teleconsulta"],
      loc: "📍 Barra da Tijuca & Botafogo — RJ",
      hours: "Seg a Sex • 08h às 19h",
    },
    odontologia: {
      theme: "theme-odontologia",
      badge: "Modelo Odontologia & Estética",
      title: "Visual luminoso para clínicas odontológicas",
      desc: "Projetado para dentistas, implantodontistas e clínicas de harmonização que querem valorizar a estrutura do consultório e os protocolos de atendimento.",
      list: [
        "Apresentação clara de tratamentos e tecnologias",
        "Galeria institucional do consultório e equipe",
        "Agendamento rápido para avaliação inicial",
      ],
      logo: "Clínica Sorriso Prime",
      reg: "CRO/SP 104.832 • Responsável Técnico",
      headline: "Reabilitação oral, implantes e estética dental com planejamento digital.",
      sub: "Tecnologia 3D para resultados naturais, conforto e previsibilidade em cada etapa.",
      pills: ["Implantes Guiados", "Lentes em Porcelana", "Alinhadores"],
      loc: "📍 Jardins, São Paulo — SP",
      hours: "Seg a Sáb • 08h às 20h",
    },
    psicologia: {
      theme: "theme-psicologia",
      badge: "Modelo Psicologia & Nutrição",
      title: "Acolhimento e leveza para atendimentos presenciais e online",
      desc: "Pensado para psicólogos, psiquiatras e nutricionistas que precisam transmitir segurança, explicar sua abordagem terapêutica e atender todo o Brasil.",
      list: [
        "Explicação acessível da abordagem clínica",
        "Destaque para atendimento presencial e online",
        "Integração direta com WhatsApp ou agenda online",
      ],
      logo: "Dra. Beatriz Nogueira • Psicologia",
      reg: "CRP 06/145920 • Terapia Cognitivo-Comportamental",
      headline: "Um espaço seguro para cuidar da sua saúde emocional no seu ritmo.",
      sub: "Atendimento psicológico para adultos e adolescentes, presencial em Campinas ou online.",
      pills: ["Ansiedade e Estresse", "Autoestima", "Atendimento Online"],
      loc: "📍 Cambuí, Campinas — SP / Online",
      hours: "Seg a Sex • 09h às 20h",
    },
  };

  const tabButtons = document.querySelectorAll(".tab-btn");
  const previewWindow = document.getElementById("previewWindow");

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.template;
      const data = templates[key];
      if (!data) return;

      tabButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      document.getElementById("showcaseBadge").textContent = data.badge;
      document.getElementById("showcaseTitle").textContent = data.title;
      document.getElementById("showcaseDesc").textContent = data.desc;

      const listEl = document.getElementById("showcaseList");
      listEl.innerHTML = data.list.map((item) => `<li>${item}</li>`).join("");

      previewWindow.className = `preview-window ${data.theme}`;
      document.getElementById("previewLogo").textContent = data.logo;
      document.getElementById("previewReg").textContent = data.reg;
      document.getElementById("previewHeadline").textContent = data.headline;
      document.getElementById("previewSub").textContent = data.sub;
      document.getElementById("previewPills").innerHTML = data.pills
        .map((pill) => `<span>${pill}</span>`)
        .join("");
      document.getElementById("previewLoc").textContent = data.loc;
      document.getElementById("previewHours").textContent = data.hours;
    });
  });

  // 3. Billing Toggle (Parcelado vs À Vista)
  const billingButtons = document.querySelectorAll(".toggle-btn");
  billingButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.billing;
      billingButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      document
        .querySelectorAll(".price-prefix, .price-value, .price-note")
        .forEach((el) => {
          if (el.dataset[mode]) {
            el.textContent = el.dataset[mode];
          }
        });
    });
  });

  // 4. Pre-select Plan in Contact Form
  const planSelect = document.getElementById("plano");
  document.querySelectorAll(".select-plan").forEach((link) => {
    link.addEventListener("click", () => {
      const planName = link.dataset.plan;
      if (planSelect && planName) {
        planSelect.value = planName;
      }
    });
  });

  // 5. FAQ Accordion
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const question = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");

    question.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");

      faqItems.forEach((other) => {
        other.classList.remove("open");
        other.querySelector(".faq-question").setAttribute("aria-expanded", "false");
        other.querySelector(".faq-answer").style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add("open");
        question.setAttribute("aria-expanded", "true");
        answer.style.maxHeight = `${answer.scrollHeight}px`;
      }
    });
  });

  // 6. Contact Form Submission Feedback
  const contactForm = document.getElementById("contactForm");
  const formFeedback = document.getElementById("formFeedback");

  if (contactForm && formFeedback) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const nome = document.getElementById("nome").value.trim();
      const whatsapp = document.getElementById("whatsapp").value.trim();
      const especialidade = document.getElementById("especialidade").value.trim();
      const plano = document.getElementById("plano").value;

      if (!nome || !whatsapp || !especialidade) {
        formFeedback.textContent =
          "Por favor, preencha seu nome, WhatsApp e especialidade.";
        formFeedback.className = "form-feedback error";
        return;
      }

      formFeedback.textContent = `Obrigado, ${nome}! Recebemos sua solicitação para o plano ${plano} (${especialidade}). Nossa equipe entrará em contato pelo WhatsApp ${whatsapp} em breve.`;
      formFeedback.className = "form-feedback success";
      contactForm.reset();
    });
  }
});
