document.addEventListener('DOMContentLoaded', () => {
  const VALID_USERS = ['patrial', 'admin@clinicanoar.com.br'];
  const VALID_PASS = 'Clinica@2026';

  const SESSION_KEY = 'clinicanoar_panel_session';
  const PROPOSALS_KEY = 'clinicanoar_proposals';
  const AUDIT_KEY = 'clinicanoar_audit_log';

  const loginScreen = document.getElementById('loginScreen');
  const panelApp = document.getElementById('panelApp');
  const loginForm = document.getElementById('loginForm');
  const loginError = document.getElementById('loginError');
  const sessionInfo = document.getElementById('sessionInfo');
  const logoutBtn = document.getElementById('logoutBtn');
  const toastEl = document.getElementById('toast');

  const fsOverlay = document.getElementById('fsOverlay');
  const fsStage = document.getElementById('fsStage');
  const fsCounter = document.getElementById('fsCounter');
  const fsPrevBtn = document.getElementById('fsPrevBtn');
  const fsNextBtn = document.getElementById('fsNextBtn');
  const fsExitBtn = document.getElementById('fsExitBtn');

  let currentSlideIdx = 0;
  let isClientView = false;

  const fields = {
    clientName: document.getElementById('clientName'),
    clientResponsible: document.getElementById('clientResponsible'),
    clientSpecialty: document.getElementById('clientSpecialty'),
    clientReg: document.getElementById('clientReg'),
    clientCity: document.getElementById('clientCity'),
    clientObjective: document.getElementById('clientObjective'),
    previewUrl: document.getElementById('previewUrl'),
    commercialName: document.getElementById('commercialName'),
    commercialEmail: document.getElementById('commercialEmail'),
    commercialPhone: document.getElementById('commercialPhone'),
    supportName: document.getElementById('supportName'),
    planName: document.getElementById('planName'),
    deliveryTime: document.getElementById('deliveryTime'),
    proposalValue: document.getElementById('proposalValue'),
    paymentTerms: document.getElementById('paymentTerms'),
    monthlyFee: document.getElementById('monthlyFee'),
    validityDays: document.getElementById('validityDays')
  };

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toastEl.classList.add('hidden'), 2600);
  }

  function nowFormatted() {
    return new Date().toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function todayLong() {
    return new Date().toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  function getAuditLogs() {
    try {
      return JSON.parse(localStorage.getItem(AUDIT_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function addAuditLog(action) {
    if (isClientView) return;
    const user = sessionStorage.getItem(SESSION_KEY) || 'patrial';
    const logs = getAuditLogs();
    logs.unshift({ time: nowFormatted(), user, action });
    localStorage.setItem(AUDIT_KEY, JSON.stringify(logs.slice(0, 60)));
    renderLogs();
  }

  function getSavedProposals() {
    try {
      return JSON.parse(localStorage.getItem(PROPOSALS_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function saveProposals(list) {
    localStorage.setItem(PROPOSALS_KEY, JSON.stringify(list));
  }

  function getSelectedScope() {
    return Array.from(document.querySelectorAll('#scopeChecklist input:checked')).map(cb => cb.value);
  }

  function collectData() {
    const data = { scope: getSelectedScope() };
    Object.keys(fields).forEach(k => {
      data[k] = fields[k]?.value ?? '';
    });
    return data;
  }

  function applyData(data) {
    Object.keys(fields).forEach(k => {
      if (fields[k] && data[k] !== undefined) fields[k].value = data[k];
    });
    if (Array.isArray(data.scope)) {
      document.querySelectorAll('#scopeChecklist input').forEach(cb => {
        cb.checked = data.scope.includes(cb.value);
      });
    }
    updateSlides();
  }

  function updateSlides() {
    const clientName = fields.clientName?.value.trim() || 'Sua Clínica';
    const responsible = fields.clientResponsible?.value.trim() || clientName;
    const spec = fields.clientSpecialty?.value.trim() || 'Saúde';
    const reg = fields.clientReg?.value.trim() || '';
    const city = fields.clientCity?.value.trim() || 'Brasil';
    const objective = fields.clientObjective?.value.trim() || '';
    const preview = fields.previewUrl?.value.trim() || 'https://www.clinicanoar.com.br';
    const commName = fields.commercialName?.value.trim() || 'Camila Patrial';
    const commEmail = fields.commercialEmail?.value.trim() || 'atendimento@clinicanoar.com.br';
    const commPhone = fields.commercialPhone?.value.trim() || '(43) 99166-8376';
    const support = fields.supportName?.value.trim() || 'José Patrial';
    const plan = fields.planName?.value || 'Site Institucional Médico Completo';
    const delivery = fields.deliveryTime?.value.trim() || 'Até 7 dias úteis';
    const price = fields.proposalValue?.value.trim() || 'Sob consulta';
    const terms = fields.paymentTerms?.value.trim() || '';
    const monthly = fields.monthlyFee?.value.trim() || '';
    const validity = fields.validityDays?.value.trim() || '7 dias corridos';
    const scope = getSelectedScope();

    // Slide 1
    document.getElementById('s1Validity').textContent = `Prazo da proposta: ${validity}`;
    document.getElementById('s1ClientName').textContent = clientName;
    document.getElementById('s1Objective').textContent = objective;
    document.getElementById('s1Tags').innerHTML = scope.map(s => `<span>✓ ${s}</span>`).join('');
    document.getElementById('s1PreparedFor').textContent = responsible;
    document.getElementById('s1Date').textContent = todayLong();
    document.getElementById('s1Commercial').textContent = commName;
    document.getElementById('s1CommercialEmail').textContent = commEmail;
    document.getElementById('s1Support').textContent = support;
    document.getElementById('s1RegCity').textContent = [reg, city].filter(Boolean).join(' • ');
    document.getElementById('s1Phone').textContent = commPhone;

    // Slide 2 (Preview Image + Link + Instant QR Code)
    const s2Link = document.getElementById('s2PreviewLink');
    const s2Qr = document.getElementById('s2QrImg');
    const s2QrCanvas = document.getElementById('s2QrCanvas');
    const s2BrowserUrl = document.getElementById('s2BrowserUrl');
    const s2OpenTabBtn = document.getElementById('s2OpenTabBtn');

    const safePreview = /^https?:\/\//i.test(preview) ? preview : `https://${preview}`;

    if (s2Link) {
      s2Link.textContent = safePreview;
      s2Link.href = safePreview;
    }
    if (s2BrowserUrl) s2BrowserUrl.textContent = safePreview;
    if (s2OpenTabBtn) s2OpenTabBtn.href = safePreview;

    if (typeof QRCode !== 'undefined' && s2QrCanvas) {
      s2QrCanvas.innerHTML = '';
      s2Qr?.classList.add('hidden');
      new QRCode(s2QrCanvas, {
        text: safePreview,
        width: 136,
        height: 136,
        colorDark: '#021418',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M
      });
    } else if (s2Qr) {
      s2Qr.classList.remove('hidden');
      s2Qr.src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&color=021418&bgcolor=ffffff&data=${encodeURIComponent(safePreview)}`;
    }

    // Slide 4
    document.getElementById('s4CitySpec').textContent = `${spec} • ${city}`;

    // Slide 5
    document.getElementById('s5PlanName').textContent = plan;
    document.getElementById('s5Delivery').textContent = delivery;
    document.getElementById('s5Client').textContent = clientName;
    document.getElementById('s5ScopeList').innerHTML = scope.map(s => `<li>${s}</li>`).join('');

    // Slide 9 (Resumo do que está contratando + Investimento)
    document.getElementById('s7Client').textContent = clientName;
    document.getElementById('s9PlanName').textContent = plan;
    document.getElementById('s9Delivery').textContent = `Entrega: ${delivery}`;
    document.getElementById('s9ScopeList').innerHTML = scope.map(s => `<li>${s}</li>`).join('');
    document.getElementById('s7Price').textContent = price;
    document.getElementById('s7Terms').textContent = terms;
    document.getElementById('s7Monthly').textContent = monthly;
    document.getElementById('s7Validity').textContent = validity;
  }

  // Fullscreen Slideshow
  function renderFullscreenSlide() {
    const slides = Array.from(document.querySelectorAll('#slidesDeck .slide-card'));
    if (slides.length === 0) return;
    if (currentSlideIdx < 0) currentSlideIdx = 0;
    if (currentSlideIdx >= slides.length) currentSlideIdx = slides.length - 1;

    fsStage.innerHTML = '';
    const clone = slides[currentSlideIdx].cloneNode(true);
    fsStage.appendChild(clone);
    fsCounter.textContent = `${currentSlideIdx + 1} / ${slides.length}`;
  }

  function openFullscreen(startIdx = 0) {
    currentSlideIdx = startIdx;
    renderFullscreenSlide();
    fsOverlay.classList.remove('hidden');
    if (!isClientView) addAuditLog('Apresentação aberta em tela cheia');
  }

  function closeFullscreen() {
    if (isClientView) return;
    fsOverlay.classList.add('hidden');
  }

  fsPrevBtn?.addEventListener('click', () => {
    currentSlideIdx--;
    renderFullscreenSlide();
  });

  fsNextBtn?.addEventListener('click', () => {
    currentSlideIdx++;
    renderFullscreenSlide();
  });

  fsExitBtn?.addEventListener('click', closeFullscreen);

  document.addEventListener('keydown', (e) => {
    if (fsOverlay.classList.contains('hidden')) return;
    if (e.key === 'ArrowRight' || e.key === ' ') {
      e.preventDefault();
      currentSlideIdx++;
      renderFullscreenSlide();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      currentSlideIdx--;
      renderFullscreenSlide();
    } else if (e.key === 'Escape') {
      closeFullscreen();
    }
  });

  // Check Client Share Link (#view=...)
  if (window.location.hash.startsWith('#view=')) {
    try {
      const encoded = window.location.hash.slice(6);
      const json = decodeURIComponent(escape(atob(encoded)));
      const data = JSON.parse(json);
      isClientView = true;
      loginScreen?.classList.add('hidden');
      panelApp?.classList.add('hidden');
      fsExitBtn?.classList.add('hidden');
      applyData(data);
      openFullscreen(0);
      return;
    } catch {
      // Invalid hash, fallback to login
    }
  }

  // Auth flow
  function openPanel(user) {
    loginScreen?.classList.add('hidden');
    panelApp?.classList.remove('hidden');
    if (sessionInfo) sessionInfo.textContent = `Conectado como ${user}`;
    updateSlides();
    renderLogs();
  }

  function closePanel() {
    sessionStorage.removeItem(SESSION_KEY);
    panelApp?.classList.add('hidden');
    loginScreen?.classList.remove('hidden');
    loginForm?.reset();
    if (loginError) loginError.textContent = '';
  }

  const activeUser = sessionStorage.getItem(SESSION_KEY);
  if (activeUser) openPanel(activeUser);

  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('loginUser').value.trim().toLowerCase();
    const pass = document.getElementById('loginPass').value;

    if (VALID_USERS.includes(user) && pass === VALID_PASS) {
      sessionStorage.setItem(SESSION_KEY, user);
      if (loginError) loginError.textContent = '';
      addAuditLog('Login realizado no painel de apresentação');
      openPanel(user);
    } else {
      if (loginError) loginError.textContent = 'Usuário ou senha inválidos.';
    }
  });

  logoutBtn?.addEventListener('click', () => {
    addAuditLog('Sessão encerrada');
    closePanel();
  });

  // Tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab)?.classList.add('active');
    });
  });

  // Live bindings
  Object.values(fields).forEach(el => {
    el?.addEventListener('input', updateSlides);
    el?.addEventListener('change', updateSlides);
  });

  document.querySelectorAll('#scopeChecklist input').forEach(cb => {
    cb.addEventListener('change', updateSlides);
  });

  // Mode Switcher (Apresentação vs Elaborar Contrato)
  const presentationWorkspace = document.querySelector('.panel-workspace');
  const contractWorkspace = document.getElementById('contractWorkspace');

  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const mode = btn.dataset.mode;
      if (mode === 'contract') {
        presentationWorkspace?.classList.add('hidden');
        contractWorkspace?.classList.remove('hidden');
        updateContractPreview();
      } else {
        contractWorkspace?.classList.add('hidden');
        presentationWorkspace?.classList.remove('hidden');
      }
    });
  });

  // Contract Builder Fields & Live Sync
  const cFields = {
    cContractorName: document.getElementById('cContractorName'),
    cDocNumber: document.getElementById('cDocNumber'),
    cRegNumber: document.getElementById('cRegNumber'),
    cRepName: document.getElementById('cRepName'),
    cContactPhone: document.getElementById('cContactPhone'),
    cAddress: document.getElementById('cAddress'),
    cObjectTitle: document.getElementById('cObjectTitle'),
    cValue: document.getElementById('cValue'),
    cPayment: document.getElementById('cPayment'),
    cDelivery: document.getElementById('cDelivery'),
    cMaintenance: document.getElementById('cMaintenance'),
    cUnit: document.getElementById('cUnit'),
    cForum: document.getElementById('cForum'),
    cSignDate: document.getElementById('cSignDate'),
    cExtraClauses: document.getElementById('cExtraClauses')
  };

  if (cFields.cSignDate && !cFields.cSignDate.value) {
    cFields.cSignDate.value = todayLong();
  }

  function updateContractPreview() {
    const name = cFields.cContractorName?.value.trim() || '________________________';
    const docNum = cFields.cDocNumber?.value.trim() || '_____________________';
    const regNum = cFields.cRegNumber?.value.trim() || 'Não informado';
    const rep = cFields.cRepName?.value.trim() || name;
    const phone = cFields.cContactPhone?.value.trim() || '________________';
    const addr = cFields.cAddress?.value.trim() || '____________________________________________';
    const obj = cFields.cObjectTitle?.value.trim() || 'Desenvolvimento de Site Institucional Médico';
    const val = cFields.cValue?.value.trim() || 'Sob consulta';
    const pay = cFields.cPayment?.value.trim() || 'À combinar';
    const deliv = cFields.cDelivery?.value.trim() || 'Até 7 dias úteis';
    const maint = cFields.cMaintenance?.value.trim() || '';
    const unit = cFields.cUnit?.value || 'parana';
    const forum = cFields.cForum?.value.trim() || 'Santo Antônio da Platina/PR';
    const signDate = cFields.cSignDate?.value.trim() || todayLong();
    const extra = cFields.cExtraClauses?.value.trim() || '';

    document.getElementById('vContractorName').textContent = name;
    document.getElementById('vSigContractor').textContent = name;
    document.getElementById('vDocNumber').textContent = docNum;
    document.getElementById('vRegNumber').textContent = regNum;
    document.getElementById('vRepName').textContent = rep;
    document.getElementById('vPhone').textContent = phone;
    document.getElementById('vAddress').textContent = addr;
    document.getElementById('vObject').textContent = obj;
    document.getElementById('vDelivery').textContent = deliv;
    document.getElementById('vValue').textContent = val;
    document.getElementById('vPayment').textContent = pay;
    document.getElementById('vMaintenance').textContent = maint;
    document.getElementById('vForum').textContent = forum;
    document.getElementById('vSignDate').textContent = signDate;

    const unitText = unit === 'sp'
      ? 'com escritório corporativo na Av. das Nações Unidas, 14.401, Cjto 3115, Torre C2 Tarumã — Condomínio Parque da Cidade, Vila Gertrudes, CEP 04794-000, São Paulo/SP, WhatsApp (11) 92628-3015'
      : 'com sede operacional na Rua Aldo Claro de Oliveira, 536, Monte Verde — Santo Antônio da Platina/PR, atendimento comercial (43) 99166-8376';
    document.getElementById('vUnitAddress').textContent = unitText;

    const scope = getSelectedScope();
    document.getElementById('vContractScope').innerHTML = scope.map(s => `<li>${s}</li>`).join('');

    const extraBox = document.getElementById('vExtraBox');
    if (extra) {
      document.getElementById('vExtraText').textContent = extra;
      extraBox?.classList.remove('hidden');
    } else {
      extraBox?.classList.add('hidden');
    }
  }

  Object.values(cFields).forEach(el => {
    el?.addEventListener('input', updateContractPreview);
    el?.addEventListener('change', updateContractPreview);
  });

  document.getElementById('syncFromPresentationBtn')?.addEventListener('click', () => {
    cFields.cContractorName.value = fields.clientName.value;
    cFields.cRepName.value = fields.clientResponsible.value;
    cFields.cRegNumber.value = fields.clientReg.value;
    cFields.cObjectTitle.value = `Desenvolvimento de ${fields.planName.value} para ${fields.clientSpecialty.value}`;
    cFields.cValue.value = fields.proposalValue.value;
    cFields.cPayment.value = fields.paymentTerms.value;
    cFields.cDelivery.value = fields.deliveryTime.value;
    cFields.cMaintenance.value = fields.monthlyFee.value;
    updateContractPreview();
    addAuditLog(`Dados sincronizados no contrato para ${cFields.cContractorName.value}`);
    showToast('Dados sincronizados da apresentação!');
  });

  document.getElementById('printContractBtn')?.addEventListener('click', () => {
    addAuditLog(`PDF do contrato gerado para ${cFields.cContractorName.value}`);
    window.print();
  });

  document.getElementById('copyContractBtn')?.addEventListener('click', async () => {
    const docText = document.getElementById('contractDoc')?.innerText || '';
    try {
      await navigator.clipboard.writeText(docText);
      addAuditLog(`Texto do contrato copiado (${cFields.cContractorName.value})`);
      showToast('Texto completo do contrato copiado!');
    } catch {
      showToast('Erro ao copiar contrato.');
    }
  });

  updateContractPreview();

  // Header & Sidebar Actions
  document.getElementById('fullscreenBtn')?.addEventListener('click', () => openFullscreen(0));
  document.getElementById('printPdfBtn')?.addEventListener('click', () => {
    addAuditLog(`PDF exportado para ${fields.clientName.value.trim()}`);
    window.print();
  });

  document.getElementById('copyClientLinkBtn')?.addEventListener('click', async () => {
    const data = collectData();
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(data))));
    const baseUrl = window.location.href.split('#')[0];
    const shareUrl = `${baseUrl}#view=${encoded}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      addAuditLog(`Link da apresentação copiado para ${data.clientName}`);
      showToast('Link exclusivo do cliente copiado!');
    } catch {
      showToast('Não foi possível copiar o link.');
    }
  });

  document.getElementById('copyWhatsAppBtn')?.addEventListener('click', async () => {
    const data = collectData();
    const scopeText = data.scope.map(s => `✓ ${s}`).join('\n');
    const lines = [
      `*APRESENTAÇÃO & PROPOSTA — CLÍNICA NO AR*`,
      '',
      `*Clínica / Médico:* ${data.clientName} (${data.clientResponsible})`,
      `*Especialidade:* ${data.clientSpecialty} • ${data.clientCity}`,
      `*Solução:* ${data.planName}`,
      `*Prazo de entrega:* ${data.deliveryTime}`,
      '',
      `*Incluso:*`,
      scopeText,
      '',
      data.previewUrl ? `*Link da Prévia:* ${data.previewUrl}\n` : '',
      `*Investimento:* ${data.proposalValue}`,
      `*Condições:* ${data.paymentTerms}`,
      `*Validade:* ${data.validityDays}`,
      '',
      `_${data.commercialName} • ${data.commercialPhone} • Clínica no Ar (Grupo Patrial)_`
    ].filter(Boolean).join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      addAuditLog(`Resumo copiado para WhatsApp (${data.clientName})`);
      showToast('Resumo copiado para WhatsApp!');
    } catch {
      showToast('Erro ao copiar texto.');
    }
  });

  document.getElementById('saveCurrentBtn')?.addEventListener('click', () => {
    const data = collectData();
    const list = getSavedProposals();
    list.unshift({
      id: Date.now(),
      createdAt: nowFormatted(),
      ...data
    });
    saveProposals(list);
    addAuditLog(`Apresentação salva: ${data.clientName} (${data.proposalValue})`);
    showToast('Apresentação salva no histórico!');
  });

  document.getElementById('newProposalBtn')?.addEventListener('click', () => {
    document.getElementById('proposalForm')?.reset();
    updateSlides();
    addAuditLog('Campos resetados para nova apresentação');
    showToast('Campos restaurados.');
  });

  document.getElementById('clearLogBtn')?.addEventListener('click', () => {
    localStorage.removeItem(AUDIT_KEY);
    renderLogs();
    showToast('Log limpo.');
  });

  function renderLogs() {
    const proposals = getSavedProposals();
    const logs = getAuditLogs();
    const logCountEl = document.getElementById('logCount');
    if (logCountEl) logCountEl.textContent = String(logs.length);

    const savedList = document.getElementById('savedProposalsList');
    if (savedList) {
      if (proposals.length === 0) {
        savedList.innerHTML = '<p style="font-size:0.78rem;color:#64748b;">Nenhuma proposta salva ainda.</p>';
      } else {
        savedList.innerHTML = proposals.map(p => `
          <div class="saved-item">
            <div>
              <strong>${p.clientName}</strong>
              <span>${p.planName} • ${p.proposalValue} • ${p.createdAt}</span>
            </div>
            <div class="saved-item-actions">
              <button type="button" class="mini-btn" data-load="${p.id}">Abrir</button>
              <button type="button" class="mini-btn del" data-del="${p.id}">Excluir</button>
            </div>
          </div>
        `).join('');

        savedList.querySelectorAll('[data-load]').forEach(btn => {
          btn.addEventListener('click', () => {
            const item = getSavedProposals().find(x => String(x.id) === btn.dataset.load);
            if (!item) return;
            applyData(item);
            addAuditLog(`Apresentação carregada: ${item.clientName}`);
            showToast(`Apresentação de ${item.clientName} carregada!`);
          });
        });

        savedList.querySelectorAll('[data-del]').forEach(btn => {
          btn.addEventListener('click', () => {
            const filtered = getSavedProposals().filter(x => String(x.id) !== btn.dataset.del);
            saveProposals(filtered);
            addAuditLog('Apresentação removida do histórico');
            renderLogs();
          });
        });
      }
    }

    const auditList = document.getElementById('auditLogList');
    if (auditList) {
      if (logs.length === 0) {
        auditList.innerHTML = '<p style="font-size:0.78rem;color:#64748b;">Nenhum registro ainda.</p>';
      } else {
        auditList.innerHTML = logs.map(l => `
          <div class="audit-item">
            <time>${l.time} • ${l.user}</time>
            <span>${l.action}</span>
          </div>
        `).join('');
      }
    }
  }
});
