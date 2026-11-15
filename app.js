(() => {
  "use strict";

  const STORAGE_KEY = "prompt-builder:draft:v1";
  const INITIAL_STATUS =
    "Completá Objetivo, Contexto, Fuente y Resultado esperado.";
  const COPY_LABEL = "📋 Copiar prompt";
  const PROMPT_PLACEHOLDER = "Tu prompt aparecerá acá.";
  const DEFAULT_RULES =
    "No inventes información. Diferenciá claramente los datos disponibles de cualquier supuesto. Si falta información crítica, indicá qué dato falta.";

  const form = document.getElementById("prompt-form");
  const statusEl = document.getElementById("status");
  const promptEl = document.getElementById("prompt");
  const copyBtn = document.getElementById("copy");
  const downloadBtn = document.getElementById("download");
  const clearBtn = document.getElementById("clear");
  const resultPanel = document.getElementById("result-panel");

  const fieldIds = ["goal", "context", "source", "expect", "role", "rules"];
  const fields = Object.fromEntries(
    fieldIds.map((id) => [id, form.elements.namedItem(id)]),
  );
  const requiredFields = [...form.querySelectorAll("[required]")];

  let hasPrompt = false;
  let copyFeedbackTimer = null;

  function readValues() {
    return {
      goal: fields.goal.value.trim(),
      context: fields.context.value.trim(),
      source: fields.source.value.trim(),
      expect: fields.expect.value.trim(),
      role: fields.role.value,
      rules: fields.rules.value.trim(),
    };
  }

  function buildPrompt({ goal, context, source, expect, role, rules }) {
    return `Actuá como ${role}.

OBJETIVO
${goal}

CONTEXTO
${context}

FUENTE DE INFORMACIÓN
${source}

RESULTADO ESPERADO
${expect}

RESTRICCIONES
${rules || DEFAULT_RULES}

Antes de responder:
1. Verificá que disponés de la información necesaria.
2. Identificá inconsistencias o datos faltantes.
3. No completes datos desconocidos mediante suposiciones.
4. Presentá el resultado de forma clara, concreta y orientada a la acción.`;
  }

  function setStatus(message, type) {
    statusEl.textContent = message;
    statusEl.className = `status status--${type}`;
  }

  function labelFor(field) {
    const label = form.querySelector(`label[for="${field.id}"]`);
    return label ? label.textContent.replace("*", "").trim() : field.id;
  }

  function setInvalid(field, invalid) {
    if (invalid) {
      field.setAttribute("aria-invalid", "true");
    } else {
      field.removeAttribute("aria-invalid");
    }
  }

  function updateCounter(field) {
    const counter = document.getElementById(`${field.id}-count`);
    if (counter) counter.textContent = `${field.value.length} caracteres`;
  }

  function updateCounters() {
    fieldIds.forEach((id) => updateCounter(fields[id]));
  }

  function saveDraft() {
    const data = readValues();
    const hasContent = ["goal", "context", "source", "expect", "rules"].some(
      (id) => data[id],
    );

    try {
      if (hasContent) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // El almacenamiento local puede estar bloqueado (modo privado).
    }
  }

  function restoreDraft() {
    let stored;

    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch {
      return false;
    }

    if (!stored) return false;

    try {
      const data = JSON.parse(stored);
      let restored = false;

      for (const id of fieldIds) {
        if (fields[id] && typeof data[id] === "string") {
          fields[id].value = data[id];
          restored = true;
        }
      }

      return restored;
    } catch {
      return false;
    }
  }

  function fallbackCopy(text) {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.className = "clipboard-helper";
    helper.setAttribute("readonly", "");
    helper.setAttribute("aria-hidden", "true");
    helper.tabIndex = -1;
    document.body.appendChild(helper);
    helper.select();

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }

    helper.remove();
    return copied;
  }

  function selectPromptText() {
    const selection = window.getSelection();
    if (!selection) return;

    const range = document.createRange();
    range.selectNodeContents(promptEl);
    selection.removeAllRanges();
    selection.addRange(range);
  }

  function flashCopyButton(label) {
    window.clearTimeout(copyFeedbackTimer);
    copyBtn.textContent = label;
    copyFeedbackTimer = window.setTimeout(() => {
      copyBtn.textContent = COPY_LABEL;
    }, 2000);
  }

  function markPromptAvailable() {
    hasPrompt = true;
    copyBtn.disabled = false;
    downloadBtn.disabled = false;
  }

  function resetPrompt() {
    hasPrompt = false;
    promptEl.textContent = PROMPT_PLACEHOLDER;
    copyBtn.disabled = true;
    downloadBtn.disabled = true;
    copyBtn.textContent = COPY_LABEL;
    window.clearTimeout(copyFeedbackTimer);
  }

  form.addEventListener("input", (event) => {
    const field = event.target;
    if (field.hasAttribute("required") && field.value.trim()) {
      setInvalid(field, false);
    }
    updateCounter(field);
    saveDraft();
  });

  form.addEventListener("change", (event) => {
    updateCounter(event.target);
    saveDraft();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const missing = requiredFields.filter((field) => !field.value.trim());
    requiredFields.forEach((field) => setInvalid(field, missing.includes(field)));

    if (missing.length) {
      setStatus(
        `⚠️ Falta completar: ${missing.map(labelFor).join(", ")}.`,
        "error",
      );
      missing[0].focus();
      missing[0].reportValidity();
      return;
    }

    promptEl.textContent = buildPrompt(readValues());
    markPromptAvailable();
    setStatus("✅ Prompt completo y listo para usar.", "success");

    if (window.matchMedia("(max-width: 800px)").matches) {
      resultPanel.scrollIntoView({ behavior: "smooth", block: "start" });
      promptEl.focus({ preventScroll: true });
    }
  });

  copyBtn.addEventListener("click", async () => {
    if (!hasPrompt) {
      setStatus("⚠️ Generá un prompt antes de copiarlo.", "error");
      return;
    }

    const text = promptEl.textContent;
    let copied = false;

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) copied = fallbackCopy(text);

    if (copied) {
      setStatus("✅ Prompt copiado.", "success");
      flashCopyButton("✅ Copiado");
    } else {
      selectPromptText();
      setStatus(
        "⚠️ No se pudo copiar automáticamente. El texto quedó seleccionado: presioná ⌘C o Ctrl+C.",
        "error",
      );
      flashCopyButton("❌ Error");
    }
  });

  downloadBtn.addEventListener("click", () => {
    if (!hasPrompt) return;

    const blob = new Blob([promptEl.textContent], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "prompt-copilot.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    setStatus("✅ Prompt descargado.", "success");
  });

  clearBtn.addEventListener("click", () => {
    const hasContent = ["goal", "context", "source", "expect", "rules"].some(
      (id) => fields[id].value.trim(),
    );

    if (hasContent && !window.confirm("¿Limpiar todos los campos?")) return;

    form.reset();
    requiredFields.forEach((field) => setInvalid(field, false));
    updateCounters();

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Sin almacenamiento disponible: no hay nada que borrar.
    }

    resetPrompt();
    setStatus(INITIAL_STATUS, "info");
    fields.goal.focus();
  });

  const restored = restoreDraft();
  updateCounters();
  if (restored) {
    setStatus("↩️ Borrador restaurado desde este navegador.", "info");
  }
})();
