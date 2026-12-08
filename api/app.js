(() => {
  const TOTAL_STEPS = 5;
  const DRAFT_KEY = 'kj_members_jp_consultation_draft_v1';
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  let currentStep = 1;

  const form = document.getElementById('consultationForm');
  const heroSection = document.getElementById('heroSection');
  const progressWrapper = document.getElementById('progressWrapper');
  const progressStepLabel = document.getElementById('progressStepLabel');
  const progressPercent = document.getElementById('progressPercent');
  const progressFill = document.getElementById('progressFill');
  const stepIndicators = document.querySelectorAll('.step-dot');
  const formSteps = document.querySelectorAll('.form-step');

  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const submitBtn = document.getElementById('submitBtn');
  const submitErrorBanner = document.getElementById('submitErrorBanner');
  const confirmationSection = document.getElementById('confirmationSection');
  const resetFormBtn = document.getElementById('resetFormBtn');

  const birthYearEl = document.getElementById('birthYear');
  const birthMonthEl = document.getElementById('birthMonth');
  const birthDayEl = document.getElementById('birthDay');
  const birthDateEl = document.getElementById('birthDate');

  function initBirthDateSelects() {
    const currentYear = new Date().getFullYear();
    for (let y = currentYear - 18; y >= 1945; y -= 1) {
      const opt = document.createElement('option');
      opt.value = String(y);
      opt.textContent = `${y}年`;
      birthYearEl.appendChild(opt);
    }
    for (let m = 1; m <= 12; m += 1) {
      const opt = document.createElement('option');
      opt.value = String(m).padStart(2, '0');
      opt.textContent = `${m}月`;
      birthMonthEl.appendChild(opt);
    }
    updateBirthDays();

    [birthYearEl, birthMonthEl, birthDayEl].forEach((sel) => {
      sel.addEventListener('change', () => {
        if (sel === birthYearEl || sel === birthMonthEl) {
          updateBirthDays();
        }
        syncBirthDateValue();
        clearError('birthDate');
        saveDraft();
      });
    });
  }

  function updateBirthDays() {
    const prevDay = birthDayEl.value;
    const year = Number(birthYearEl.value) || 2000;
    const month = Number(birthMonthEl.value) || 1;
    const maxDay = new Date(year, month, 0).getDate();

    birthDayEl.innerHTML = '<option value="">日を選択</option>';
    for (let d = 1; d <= maxDay; d += 1) {
      const opt = document.createElement('option');
      opt.value = String(d).padStart(2, '0');
      opt.textContent = `${d}日`;
      birthDayEl.appendChild(opt);
    }
    if (prevDay && Number(prevDay) <= maxDay) {
      birthDayEl.value = prevDay;
    }
  }

  function syncBirthDateValue() {
    const y = birthYearEl.value;
    const m = birthMonthEl.value;
    const d = birthDayEl.value;
    birthDateEl.value = y && m && d ? `${y}-${m}-${d}` : '';
  }

  function setMinDates() {
    const today = new Date().toISOString().split('T')[0];
    ['prefDate1', 'prefDate2', 'prefDate3'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.min = today;
    });
  }

  function updateStepUI() {
    formSteps.forEach((stepEl) => {
      const stepNum = Number(stepEl.dataset.step);
      stepEl.classList.toggle('active', stepNum === currentStep);
    });

    stepIndicators.forEach((dot) => {
      const stepNum = Number(dot.dataset.step);
      dot.classList.toggle('active', stepNum === currentStep);
      dot.classList.toggle('completed', stepNum < currentStep);
    });

    const percent = Math.round((currentStep / TOTAL_STEPS) * 100);
    progressStepLabel.textContent = `STEP ${currentStep} / ${TOTAL_STEPS}`;
    progressPercent.textContent = `${percent}%`;
    progressFill.style.width = `${percent}%`;

    prevBtn.hidden = currentStep === 1;
    nextBtn.hidden = currentStep === TOTAL_STEPS;
    submitBtn.hidden = currentStep !== TOTAL_STEPS;
    submitErrorBanner.hidden = true;
  }

  function clearError(name) {
    const errEl = document.querySelector(`[data-error-for="${name}"]`);
    if (errEl) errEl.textContent = '';
    if (name === 'birthDate') {
      [birthYearEl, birthMonthEl, birthDayEl].forEach((el) => el.classList.remove('invalid'));
      return;
    }
    const input = form.elements[name];
    if (input && input.classList) {
      input.classList.remove('invalid');
    }
  }

  function showError(name, message) {
    const errEl = document.querySelector(`[data-error-for="${name}"]`);
    if (errEl) errEl.textContent = message;
    if (name === 'birthDate') {
      [birthYearEl, birthMonthEl, birthDayEl].forEach((el) => {
        if (!el.value) el.classList.add('invalid');
      });
      return;
    }
    const input = form.elements[name];
    if (input && input.classList) {
      input.classList.add('invalid');
    }
  }

  function validateStep(stepNum) {
    const stepEl = document.querySelector(`.form-step[data-step="${stepNum}"]`);
    if (!stepEl) return true;

    let isValid = true;
    let firstInvalidEl = null;

    // Validate required text/date/time/email inputs
    const requiredInputs = stepEl.querySelectorAll('input[required]:not([type="radio"]):not([type="checkbox"])');
    requiredInputs.forEach((input) => {
      clearError(input.name);
      const val = input.value.trim();
      if (!val) {
        isValid = false;
        showError(
          input.name,
          input.name === 'birthDate' ? '年・月・日をすべて選択してください。' : '必須項目です。ご入力ください。'
        );
        if (!firstInvalidEl) {
          firstInvalidEl = input.name === 'birthDate' ? birthYearEl : input;
        }
      } else if (input.type === 'email' && !EMAIL_REGEX.test(val)) {
        isValid = false;
        showError(input.name, '正しいメールアドレスをご入力ください。');
        if (!firstInvalidEl) firstInvalidEl = input;
      }
    });

    // Validate required radio groups
    const requiredRadios = stepEl.querySelectorAll('[data-required-radio]');
    requiredRadios.forEach((group) => {
      const name = group.dataset.requiredRadio;
      clearError(name);
      const checked = stepEl.querySelector(`input[name="${name}"]:checked`);
      if (!checked) {
        isValid = false;
        showError(name, 'いずれか1つをお選びください。');
        if (!firstInvalidEl) firstInvalidEl = group;
      }
    });

    // Validate required checkboxes (e.g. privacy consent)
    const requiredCheckboxes = stepEl.querySelectorAll('input[type="checkbox"][required]');
    requiredCheckboxes.forEach((cb) => {
      clearError(cb.name);
      if (!cb.checked) {
        isValid = false;
        showError(cb.name, '個人情報の取り扱いへの同意が必要です。');
        if (!firstInvalidEl) firstInvalidEl = cb;
      }
    });

    if (!isValid && firstInvalidEl) {
      firstInvalidEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    return isValid;
  }

  function collectFormData() {
    const data = {};
    const formData = new FormData(form);

    // Multi-value checkbox fields
    const partnerAge = formData.getAll('partnerAge');
    const partnerPriorities = formData.getAll('partnerPriorities');

    for (const [key, value] of formData.entries()) {
      if (key === 'partnerAge' || key === 'partnerPriorities') continue;
      data[key] = typeof value === 'string' ? value.trim() : value;
    }

    data.partnerAge = partnerAge;
    data.partnerPriorities = partnerPriorities;
    data.privacyConsent = document.getElementById('privacyConsent').checked
      ? '個人情報の取り扱いについて確認し、同意します。'
      : '';
    data.submittedAt = new Date().toISOString();

    return data;
  }

  function saveDraft() {
    try {
      const data = collectFormData();
      data._currentStep = currentStep;
      localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage errors (e.g., private browsing quota)
    }
  }

  function restoreDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);

      Object.entries(data).forEach(([key, val]) => {
        if (key === '_currentStep' || key === 'submittedAt') return;
        const field = form.elements[key];
        if (!field) return;

        if (Array.isArray(val)) {
          const checkboxes = form.querySelectorAll(`input[name="${key}"][type="checkbox"]`);
          checkboxes.forEach((cb) => {
            cb.checked = val.includes(cb.value);
          });
        } else if (field instanceof RadioNodeList) {
          field.value = val;
        } else if (field.type === 'checkbox') {
          field.checked = Boolean(val);
        } else {
          field.value = val;
          if (key === 'birthDate' && typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
            const [y, m, d] = val.split('-');
            birthYearEl.value = y;
            birthMonthEl.value = m;
            updateBirthDays();
            birthDayEl.value = d;
          }
        }
      });
    } catch {
      // Ignore malformed draft
    }
  }

  function setSubmitting(isSubmitting) {
    submitBtn.disabled = isSubmitting;
    prevBtn.disabled = isSubmitting;
    submitBtn.querySelector('.btn-text').hidden = isSubmitting;
    submitBtn.querySelector('.btn-spinner').hidden = !isSubmitting;
  }

  function showConfirmation() {
    localStorage.removeItem(DRAFT_KEY);
    form.hidden = true;
    progressWrapper.hidden = true;
    heroSection.hidden = true;
    confirmationSection.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  nextBtn.addEventListener('click', () => {
    if (!validateStep(currentStep)) return;
    if (currentStep < TOTAL_STEPS) {
      currentStep += 1;
      updateStepUI();
      saveDraft();
      window.scrollTo({ top: progressWrapper.offsetTop - 76, behavior: 'smooth' });
    }
  });

  prevBtn.addEventListener('click', () => {
    if (currentStep > 1) {
      currentStep -= 1;
      updateStepUI();
      window.scrollTo({ top: progressWrapper.offsetTop - 76, behavior: 'smooth' });
    }
  });

  form.addEventListener('input', (e) => {
    if (e.target && e.target.name) {
      clearError(e.target.name);
    }
    saveDraft();
  });

  form.addEventListener('change', (e) => {
    if (e.target && e.target.name) {
      clearError(e.target.name);
    }
    saveDraft();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateStep(TOTAL_STEPS)) return;

    const payload = collectFormData();
    setSubmitting(true);
    submitErrorBanner.hidden = true;

    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await res.json().catch(() => ({}));
      if (!res.ok || !result.ok) {
        throw new Error(result.error || '送信に失敗しました。時間をおいて再度お試しください。');
      }

      showConfirmation();
    } catch (err) {
      submitErrorBanner.textContent =
        err.message || '通信エラーが発生しました。インターネット接続をご確認のうえ、再度お試しください。';
      submitErrorBanner.hidden = false;
    } finally {
      setSubmitting(false);
    }
  });

  resetFormBtn.addEventListener('click', () => {
    form.reset();
    currentStep = 1;
    updateStepUI();
    confirmationSection.hidden = true;
    heroSection.hidden = false;
    progressWrapper.hidden = false;
    form.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  initBirthDateSelects();
  setMinDates();
  restoreDraft();
  updateStepUI();
})();
