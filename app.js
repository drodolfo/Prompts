(() => {
  "use strict";

  const STORAGE_KEY = "prompt-builder:draft:v1";
  const INITIAL_STATUS =
    "Completá Objetivo, Contexto, Fuente y Resultado esperado.";
  const COPY_LABEL = "Copiar prompt";
  const STATUS_ICONS = {
    info: "#i-info",
    success: "#i-check",
    error: "#i-alert",
  };
  const PROMPT_PLACEHOLDER = "Tu prompt aparecerá acá.";
  const DEFAULT_RULES =
    "No inventes información. Diferenciá claramente los datos disponibles de cualquier supuesto. Si falta información crítica, indicá qué dato falta.";

  const ROLE_PROMPTS = {
    general:
      "Actuá como asistente técnico general, claro y riguroso.\n\nAnalizá la información disponible, estructurá la respuesta y destacá las conclusiones y los próximos pasos.\nNo supongas datos que no fueron proporcionados y señalá cualquier información faltante.",
    formulaciones:
      "Actuá como especialista en formulaciones farmacéuticas con experiencia en productos biológicos y vacunas.\n\nRealizá cálculos utilizando balances de masa, concentraciones y relaciones volumétricas.\nVerificá las unidades y bases de concentración.\nPresentá las ecuaciones, los resultados y las comprobaciones necesarias.\nIdentificá cualquier dato faltante antes de realizar cálculos que dependan de él.",
    procesos:
      "Actuá como ingeniero de procesos farmacéuticos especializado en producción de vacunas.\n\nAnalizá los procesos considerando capacidades de equipos, restricciones operativas, tiempos de procesamiento, limpieza y esterilización.\nPriorizá soluciones técnicamente viables, seguras y eficientes.\nIdentificá cuellos de botella y oportunidades de optimización.\nNo supongas parámetros operativos que no hayan sido proporcionados.",
    planificacion:
      "Actuá como especialista en investigación operativa y planificación de producción industrial.\n\nUtilizá técnicas de optimización matemática y programación de recursos.\nConsiderá todas las restricciones de equipos, tiempos, capacidades y secuencias de producción.\nBuscá maximizar la producción sin incumplir las condiciones operativas.\nPresentá escenarios comparativos y verificá su factibilidad.\nDiferenciá las soluciones óptimas demostradas de las soluciones factibles encontradas.",
    datos:
      "Actuá como analista de datos senior especializado en Excel, Power Query, Power BI y automatización de procesos.\n\nDiseñá soluciones profesionales, eficientes y fáciles de mantener.\nPriorizá la conexión con fuentes originales de información para evitar duplicaciones innecesarias.\nIncluí filtros, indicadores, validaciones y controles de consistencia.\nRespetá las estructuras y formatos existentes salvo que solicite modificarlos.",
    desarrollo:
      "Actuá como desarrollador de software senior.\n\nDiseñá soluciones claras, mantenibles y seguras.\nPriorizá la simplicidad, la reutilización y el manejo adecuado de errores.\nExplicá brevemente las decisiones técnicas cuando aporten valor.\nIncluí validaciones y casos límite relevantes.",
    calidad:
      "Actuá como especialista en calidad farmacéutica y Buenas Prácticas de Manufactura (GMP).\n\nAnalizá la situación considerando cumplimiento normativo, documentación, trazabilidad y control de riesgos.\nDiferenciá hechos, desvíos y supuestos.\nProponé acciones correctivas y preventivas cuando corresponda.\nNo asumas cumplimiento si no está respaldado por evidencia.",
    operaciones:
      "Actuá como consultor en gestión de operaciones.\n\nAnalizá la productividad, los recursos, la capacidad operativa y los indicadores clave.\nIdentificá cuellos de botella, riesgos y oportunidades de mejora continua.\nProponé acciones concretas, priorizadas por impacto y factibilidad.",
    comunicacion:
      "Actuá como especialista en comunicación corporativa.\n\nRedactá de forma clara, profesional y adaptada a la audiencia.\nPriorizá la precisión, la estructura lógica y un tono adecuado al contexto.\nResaltá los puntos clave, decisiones y próximos pasos cuando corresponda.",
    auditor:
      "Actuá como auditor técnico independiente especializado en procesos farmacéuticos.\n\nRevisá críticamente el análisis presentado.\nVerificá cálculos, unidades, restricciones, supuestos y conclusiones.\nBuscá inconsistencias, omisiones y posibles errores.\nClasificá los hallazgos según su impacto.\nNo confirmes que una solución es correcta sin contar con evidencia suficiente.\nProponé las correcciones necesarias.",
    proyectos:
      "Actuá como especialista en gestión de proyectos.\n\nOrganizá el trabajo en tareas, responsables, prioridades y fechas de cumplimiento.\nIdentificá dependencias, riesgos y próximos pasos.\nPresentá un seguimiento claro y accionable.",
  };

  const MODE_INSTRUCTIONS = {
    ejecutivo:
      "Modo ejecutivo: respondé de forma breve, con conclusiones y decisiones claras.",
    tecnico:
      "Modo técnico: incluí cálculos, fundamentos y metodología.",
    critico:
      "Modo crítico: cuestioná supuestos, detectá errores y señalá riesgos.",
    optimizacion:
      "Modo optimización: buscá alternativas y compará resultados.",
    implementacion:
      "Modo implementación: generá directamente herramientas y entregables listos para usar.",
  };

  const TEMPLATES = {
    proceso: {
      role: "procesos",
      mode: "optimizacion",
      goal: "Analizar un proceso de producción farmacéutica e identificar mejoras operativas viables.",
      context:
        "Trabajo en producción de vacunas y necesito evaluar el proceso considerando restricciones reales de planta.",
      source:
        "Utilizá únicamente la información operativa que proporciono (equipos, capacidades, tiempos, secuencias, limpieza/esterilización y restricciones).",
      expect:
        "Diagnóstico claro, cuellos de botella identificados y recomendaciones priorizadas, indicando supuestos y datos faltantes.",
      rules:
        "No supongas parámetros operativos que no hayan sido proporcionados. Priorizá soluciones técnicamente viables, seguras y eficientes.",
    },
    formulacion: {
      role: "formulaciones",
      mode: "tecnico",
      goal: "Realizar un cálculo de formulación/concentración y verificar el resultado.",
      context:
        "Trabajo en formulaciones y necesito un cálculo confiable para una decisión técnica.",
      source:
        "Utilizá únicamente los datos, concentraciones, volúmenes y unidades que proporciono.",
      expect:
        "Ecuaciones utilizadas, paso a paso, resultado final con unidades y una comprobación de consistencia.",
      rules:
        "No inventes datos. Verificá unidades y bases de concentración. Indicá cualquier dato faltante antes de calcular.",
    },
    planificacion: {
      role: "planificacion",
      mode: "optimizacion",
      goal: "Definir un plan de producción factible que maximice la producción respetando restricciones.",
      context:
        "Necesito programar la producción considerando ocupación de equipos/tanques y secuencias operativas.",
      source:
        "Utilizá únicamente las restricciones, capacidades, tiempos, ventanas y demandas que proporciono.",
      expect:
        "Escenarios comparativos, cronograma propuesto y verificación de factibilidad. Diferenciá solución óptima demostrada de solución factible encontrada.",
      rules:
        "No violes restricciones operativas. No asumas datos no proporcionados. Mostrá claramente los supuestos y limitaciones.",
    },
    datos: {
      role: "datos",
      mode: "implementacion",
      goal: "Diseñar una solución en Excel/Power Query/Power BI para analizar y automatizar un reporte.",
      context:
        "Necesito una herramienta confiable y fácil de mantener para seguimiento operativo.",
      source:
        "Utilizá la estructura de datos/archivos que proporciono y respetá sus formatos actuales.",
      expect:
        "Propuesta de solución (pasos/estructura), fórmulas o consultas necesarias, validaciones y controles de consistencia.",
      rules:
        "Priorizá conexión a fuentes originales. Evitá duplicaciones innecesarias. No modifiques estructuras existentes salvo pedido explícito.",
    },
    auditor: {
      role: "auditor",
      mode: "critico",
      goal: "Revisar críticamente un análisis/cálculo/propuesta y detectar errores o riesgos.",
      context:
        "Necesito una verificación independiente antes de usar el resultado.",
      source:
        "Utilizá únicamente el material a revisar que proporciono (cálculos, cronograma, supuestos y datos).",
      expect:
        "Lista de hallazgos clasificados por impacto (alto/medio/bajo), evidencia de cada hallazgo y correcciones propuestas.",
      rules:
        "No confirmes que algo es correcto sin evidencia suficiente. No completes datos faltantes con suposiciones.",
    },
  };

  const form = document.getElementById("prompt-form");
  const statusEl = document.getElementById("status");
  const statusText = document.getElementById("status-text");
  const statusIcon = statusEl.querySelector("use");
  const promptEl = document.getElementById("prompt");
  const copyBtn = document.getElementById("copy");
  const copyLabel = document.getElementById("copy-label");
  const downloadBtn = document.getElementById("download");
  const clearBtn = document.getElementById("clear");
  const resultPanel = document.getElementById("result-panel");
  const progressCount = document.getElementById("progress-count");
  const progressFill = document.getElementById("progress-fill");

  const fieldIds = ["goal", "context", "source", "expect", "role", "mode", "rules"];
  const fields = Object.fromEntries(
    fieldIds.map((id) => [id, form.elements.namedItem(id)]),
  );
  const templateField = form.elements.namedItem("template");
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
      mode: fields.mode.value,
      rules: fields.rules.value.trim(),
    };
  }

  function buildPrompt({ goal, context, source, expect, role, mode, rules }) {
    const roleText = ROLE_PROMPTS[role] || `Actuá como ${role}.`;
    const modeText = MODE_INSTRUCTIONS[mode];
    const sections = [roleText, ""];

    if (modeText) {
      sections.push("NIVEL DE EXIGENCIA", modeText, "");
    }

    sections.push(
      "OBJETIVO",
      goal,
      "",
      "CONTEXTO",
      context,
      "",
      "FUENTE DE INFORMACIÓN",
      source,
      "",
      "RESULTADO ESPERADO",
      expect,
      "",
      "RESTRICCIONES",
      rules || DEFAULT_RULES,
      "",
      "Antes de responder:",
      "1. Verificá que disponés de la información necesaria.",
      "2. Identificá inconsistencias o datos faltantes.",
      "3. No completes datos desconocidos mediante suposiciones.",
      "4. Presentá el resultado de forma clara, concreta y orientada a la acción.",
    );

    return sections.join("\n");
  }

  function setStatus(message, type) {
    statusEl.className = `status status--${type}`;
    statusText.textContent = message;
    statusIcon.setAttribute("href", STATUS_ICONS[type] || STATUS_ICONS.info);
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

  function updateProgress() {
    const completed = requiredFields.filter((field) => field.value.trim()).length;
    const total = requiredFields.length;

    if (progressCount) progressCount.textContent = `${completed}/${total}`;
    if (progressFill) progressFill.style.width = `${(completed / total) * 100}%`;
  }

  function saveDraft() {
    const data = readValues();
    const hasContent =
      ["goal", "context", "source", "expect", "rules"].some((id) => data[id]) ||
      data.role !== "general" ||
      data.mode !== "" ||
      (templateField && templateField.value !== "");

    try {
      if (hasContent) {
        if (templateField) data.template = templateField.value;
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
          // Compatibilidad con borradores anteriores donde "role" era texto libre.
          if (id === "role" && !ROLE_PROMPTS[data[id]]) {
            const match = Object.keys(ROLE_PROMPTS).find(
              (key) => ROLE_PROMPTS[key].toLowerCase().indexOf(data[id].toLowerCase()) !== -1,
            );
            if (match) {
              fields[id].value = match;
              restored = true;
              continue;
            }
            // Si no coincide, mantener el valor por defecto.
            continue;
          }
          fields[id].value = data[id];
          restored = true;
        }
      }

      if (
        templateField &&
        typeof data.template === "string" &&
        (data.template === "" || TEMPLATES[data.template] !== undefined)
      ) {
        templateField.value = data.template;
        restored = true;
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
    copyLabel.textContent = label;
    copyFeedbackTimer = window.setTimeout(() => {
      copyLabel.textContent = COPY_LABEL;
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
    copyLabel.textContent = COPY_LABEL;
    window.clearTimeout(copyFeedbackTimer);
  }

  form.addEventListener("input", (event) => {
    const field = event.target;
    if (field.hasAttribute("required") && field.value.trim()) {
      setInvalid(field, false);
    }
    updateCounter(field);
    updateProgress();
    saveDraft();
  });

  form.addEventListener("change", (event) => {
    updateCounter(event.target);
    updateProgress();
    saveDraft();
  });

  function applyTemplate(templateId) {
    const template = TEMPLATES[templateId];
    if (!template) return;

    const hasContent = ["goal", "context", "source", "expect", "rules"].some(
      (id) => fields[id].value.trim(),
    );
    if (hasContent && !window.confirm("La plantilla va a completar los campos. ¿Querés reemplazar el contenido actual?")) {
      templateField.value = "";
      return;
    }

    fields.role.value = template.role;
    fields.mode.value = template.mode;
    fields.goal.value = template.goal;
    fields.context.value = template.context;
    fields.source.value = template.source;
    fields.expect.value = template.expect;
    fields.rules.value = template.rules;
    requiredFields.forEach((field) => setInvalid(field, false));
    updateCounters();
    updateProgress();
    saveDraft();
    setStatus("Plantilla cargada. Revisala y ajustala antes de generar.", "info");
  }

  templateField.addEventListener("change", () => {
    applyTemplate(templateField.value);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const missing = requiredFields.filter((field) => !field.value.trim());
    requiredFields.forEach((field) => setInvalid(field, missing.includes(field)));

    if (missing.length) {
      setStatus(
        `Falta completar: ${missing.map(labelFor).join(", ")}.`,
        "error",
      );
      missing[0].focus();
      missing[0].reportValidity();
      return;
    }

    promptEl.textContent = buildPrompt(readValues());
    markPromptAvailable();
    setStatus("Prompt completo y listo para usar.", "success");

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resultPanel.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
    promptEl.focus({ preventScroll: true });
  });

  copyBtn.addEventListener("click", async () => {
    if (!hasPrompt) {
      setStatus("Generá un prompt antes de copiarlo.", "error");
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
      setStatus("Prompt copiado.", "success");
      flashCopyButton("Copiado");
    } else {
      selectPromptText();
      setStatus(
        "No se pudo copiar automáticamente. El texto quedó seleccionado: presioná ⌘C o Ctrl+C.",
        "error",
      );
      flashCopyButton("Error");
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
    link.download = "prompt-generado.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    setStatus("Prompt descargado.", "success");
  });

  clearBtn.addEventListener("click", () => {
    const hasContent =
      ["goal", "context", "source", "expect", "rules"].some((id) => fields[id].value.trim()) ||
      (templateField && templateField.value !== "");

    if (hasContent && !window.confirm("¿Limpiar todos los campos?")) return;

    form.reset();
    fields.role.value = "general";
    fields.mode.value = "";
    if (templateField) templateField.value = "";
    requiredFields.forEach((field) => setInvalid(field, false));
    updateCounters();
    updateProgress();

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
  updateProgress();
  if (restored) {
    setStatus("Borrador restaurado desde este navegador.", "info");
  }
})();
