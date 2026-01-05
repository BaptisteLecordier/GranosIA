// =========================
//  ÉTAT GLOBAL UI (namespacé)
// =========================

let uiChat, uiInput, uiSendBtn;
let uiAutoScroll = true;
let uiDataLoaded = false;
let uiIsAnswering = false;
let uiThinkingMsg = null;
let uiThinkingLongTimeout = null;

// signalement
let uiReportOverlay,
  uiReportModal,
  uiReportConfirmModal,
  uiReportReasonInputs,
  uiReportOtherContainer,
  uiReportOtherTextarea,
  uiReportCancelBtn,
  uiReportSubmitBtn,
  uiReportConfirmOkBtn;

let uiCurrentReportedMessage = null;

const UI_REPORT_OTHER_MIN_CHARS = 10;
const UI_REPORT_OTHER_MAX_CHARS = 400;

// =========================
//  INIT DOM
// =========================

document.addEventListener("DOMContentLoaded", () => {
  uiChat = document.getElementById("chat");
  uiInput = document.getElementById("question");
  uiSendBtn = document.getElementById("send");

  // Sécurisation : si loadData n'existe pas, on active quand même l'UI
  if (typeof loadData === "function") {
    Promise.resolve(loadData())
      .then(() => {
        uiDataLoaded = true;
        uiInput.disabled = false;
        uiSendBtn.disabled = false;
        uiInput.placeholder = "Écris ici...";
      })
      .catch((err) => {
        console.error("Erreur loadData :", err);
        uiDataLoaded = true;
        uiInput.disabled = false;
        uiSendBtn.disabled = false;
        uiInput.placeholder = "Granos est dans un état étrange...";
      });
  } else {
    console.warn("loadData n'est pas défini, activation directe de l'UI.");
    uiDataLoaded = true;
    uiInput.disabled = false;
    uiSendBtn.disabled = false;
    uiInput.placeholder = "Écris ici...";
  }

  // Envoi message
  uiSendBtn.addEventListener("click", uiSendMessage);
  const form = document.getElementById("chat-form");
  if (form) {
    form.addEventListener("submit", (e) => e.preventDefault());
  }

  uiInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      uiSendMessage();
    }
  });

  // Scroll auto intelligent
  uiChat.addEventListener("scroll", () => {
    const isAtBottom =
      uiChat.scrollTop + uiChat.clientHeight >= uiChat.scrollHeight - 20;
    if (!isAtBottom && uiIsAnswering) {
      uiAutoScroll = false;
    } else if (isAtBottom && !uiIsAnswering) {
      uiAutoScroll = true;
    }
  });

  // click sur les actions (copie, vote, signalement, annuler)
  uiChat.addEventListener("click", uiHandleChatClick);

  // Initialiser l’UI de signalement
  uiInitReportUI();
});

// =========================
//  MODES DE GÉNÉRATION
// =========================

function uiChooseGenerationMode(question) {
  const len = question.length;
  const r = Math.random();

  if (len < 60) {
    if (r < 0.7) return "short";
    if (r < 0.95) return "medium";
    return "long";
  } else if (len < 180) {
    if (r < 0.2) return "short";
    if (r < 0.8) return "medium";
    return "long";
  } else {
    if (r < 0.1) return "short";
    if (r < 0.5) return "medium";
    return "long";
  }
}

const uiThinkingDelays = {
  short: { min: 1000, max: 3000 },
  medium: { min: 3000, max: 10000 },
  long: { min: 20000, max: 35000 }
};

function uiGetThinkingDelay(mode) {
  const cfg = uiThinkingDelays[mode] || uiThinkingDelays.medium;
  // randomInt vient de utils.js
  return randomInt(cfg.min, cfg.max);
}

// =========================
//  AFFICHAGE MESSAGES
// =========================

function uiAddMessage(text, type) {
  const msg = document.createElement("div");
  msg.className = "message " + type;

  if (type === "granos") {
    msg.classList.add("granos");

    const avatar = document.createElement("img");
    avatar.src = "granos.png";
    avatar.alt = "Granos";
    avatar.className = "granos-avatar";

    const body = document.createElement("div");
    body.className = "granos-body";

    const content = document.createElement("div");
    content.className = "granos-content";
    if (text) content.textContent = text;

    const actions = document.createElement("div");
    actions.className = "message-actions";
    actions.innerHTML = `
      <button class="icon-btn copy-btn" type="button" title="Copier la réponse">📋</button>
      <button class="icon-btn thumb-up-btn" type="button" title="Réponse utile">👍</button>
      <button class="icon-btn thumb-down-btn" type="button" title="Réponse peu utile">👎</button>
      <button class="icon-btn flag-btn" type="button" title="Signaler ce message">🚩</button>
    `;

    body.appendChild(content);
    body.appendChild(actions);

    msg.appendChild(avatar);
    msg.appendChild(body);
  } else {
    msg.textContent = text;
  }

  uiChat.appendChild(msg);
  if (uiAutoScroll) {
    uiChat.scrollTop = uiChat.scrollHeight;
  }
  return msg;
}

// =========================
//  THINKING INDICATOR
// =========================

function uiShowThinking(mode) {
  uiThinkingMsg = document.createElement("div");
  uiThinkingMsg.className = "message thinking";

  const dot = document.createElement("div");
  dot.className = "thinking-dot";
  const text = document.createElement("span");
  text.className = "thinking-text";
  text.textContent = "Granos réfléchit...";

  uiThinkingMsg.appendChild(dot);
  uiThinkingMsg.appendChild(text);
  uiChat.appendChild(uiThinkingMsg);

  if (uiAutoScroll) {
    uiChat.scrollTop = uiChat.scrollHeight;
  }

  if (mode === "long") {
    uiThinkingLongTimeout = setTimeout(() => {
      if (!uiThinkingMsg) return;
      const span = uiThinkingMsg.querySelector(".thinking-text");
      if (!span) return;
      span.textContent = "Réflexion plus longue…";
      span.classList.add("thinking-long-text");
    }, 10000);
  }
}

function uiHideThinking() {
  if (uiThinkingLongTimeout) {
    clearTimeout(uiThinkingLongTimeout);
    uiThinkingLongTimeout = null;
  }
  if (uiThinkingMsg && uiThinkingMsg.parentNode) {
    uiThinkingMsg.parentNode.removeChild(uiThinkingMsg);
  }
  uiThinkingMsg = null;
}

// =========================
//  ANIMATION D’ÉCRITURE
// =========================

function uiTypeWriter(element, text, i = 0, onDone) {
  if (i < text.length) {
    element.textContent += text.charAt(i);
    if (uiAutoScroll) {
      uiChat.scrollTop = uiChat.scrollHeight;
    }
    setTimeout(() => uiTypeWriter(element, text, i + 1, onDone), 15);
  } else {
    if (typeof onDone === "function") {
      onDone();
    }
    uiIsAnswering = false;
    uiSendBtn.disabled = false;
    uiInput.focus();
    uiAutoScroll = true;
  }
}

// =========================
//  ENVOI MESSAGE
// =========================

function uiSendMessage() {
  if (!uiDataLoaded) return;
  if (uiIsAnswering) return;

  const question = uiInput.value.trim();
  if (!question) return;

  const isNearBottom =
    uiChat.scrollTop + uiChat.clientHeight >= uiChat.scrollHeight - 20;
  uiAutoScroll = isNearBottom;

  uiAddMessage(question, "user");
  uiInput.value = "";

  const mode = uiChooseGenerationMode(question);

  uiIsAnswering = true;
  uiSendBtn.disabled = true;

  uiShowThinking(mode);
  const delay = uiGetThinkingDelay(mode);

  setTimeout(() => {
    let response = "";

    try {
      response = generateGranosText(mode);
    } catch (e) {
      console.error("Erreur dans generateGranosText :", e);
      response =
        "La torsion granulaire de ma réflexion vient d’imploser. Je ne parviens pas à formuler une réponse cohérente cette fois-ci.";
    }

    uiHideThinking();

    const granosMsg = uiAddMessage("", "granos");
    const contentEl =
      granosMsg.querySelector(".granos-content") || granosMsg;

    uiTypeWriter(contentEl, response, 0, () => {
      granosMsg.classList.add("finished");
    });
  }, delay);
}

// =========================
//  CLICS SUR LES MESSAGES
// =========================

function uiHandleChatClick(e) {
  const copyBtn = e.target.closest(".copy-btn");
  if (copyBtn) {
    const msg = copyBtn.closest(".message.granos");
    if (msg) uiCopyGranosMessage(msg);
    return;
  }

  const upBtn = e.target.closest(".thumb-up-btn");
  if (upBtn) {
    const msg = upBtn.closest(".message.granos");
    if (msg) {
      msg.classList.add("voted-up");
      msg.classList.remove("voted-down");
    }
    return;
  }

  const downBtn = e.target.closest(".thumb-down-btn");
  if (downBtn) {
    const msg = downBtn.closest(".message.granos");
    if (msg) {
      msg.classList.add("voted-down");
      msg.classList.remove("voted-up");
    }
    return;
  }

  const flagBtn = e.target.closest(".flag-btn");
  if (flagBtn) {
    const msg = flagBtn.closest(".message.granos");
    if (msg) {
      uiOpenReportModalForMessage(msg);
    }
    return;
  }

  const undoBtn = e.target.closest(".undo-delete-btn");
  if (undoBtn) {
    const msg = undoBtn.closest(".message");
    if (msg) {
      uiRestoreDeletedMessage(msg);
    }
    return;
  }
}

function uiCopyGranosMessage(msg) {
  const contentEl = msg.querySelector(".granos-content") || msg;
  const text = contentEl.innerText || contentEl.textContent || "";

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch((err) => {
      console.error("Échec de la copie :", err);
    });
  } else {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (e) {
      console.error("Échec de la copie (fallback) :", e);
    }
    document.body.removeChild(ta);
  }
}

// =========================
//  SIGNALER / MODALES
// =========================

function uiInitReportUI() {
  uiReportOverlay = document.getElementById("report-overlay");
  uiReportModal = document.getElementById("report-modal");
  uiReportConfirmModal = document.getElementById("report-confirm-modal");
  uiReportReasonInputs = document.querySelectorAll(
    'input[name="report-reason"]'
  );
  uiReportOtherContainer = document.getElementById("report-other-container");
  uiReportOtherTextarea = document.getElementById("report-other-text");
  uiReportCancelBtn = document.getElementById("report-cancel");
  uiReportSubmitBtn = document.getElementById("report-submit");
  uiReportConfirmOkBtn = document.getElementById("report-confirm-ok");

  if (!uiReportOverlay) {
    console.warn("report-overlay manquant dans le HTML");
    return;
  }

  // clic sur le fond flou => fermer
  uiReportOverlay.addEventListener("click", (e) => {
    if (e.target === uiReportOverlay) {
      uiCloseReportOverlay();
    }
  });

  // boutons X
  document.querySelectorAll(".report-modal .modal-close").forEach((btn) => {
    btn.addEventListener("click", () => uiCloseReportOverlay());
  });

  if (uiReportCancelBtn) {
    uiReportCancelBtn.addEventListener("click", () => uiCloseReportOverlay());
  }

  if (uiReportSubmitBtn) {
    uiReportSubmitBtn.addEventListener("click", uiHandleReportSubmit);
  }

  if (uiReportConfirmOkBtn) {
    uiReportConfirmOkBtn.addEventListener("click", () =>
      uiCloseReportOverlay()
    );
  }

  // changement de motif => champ "Autre"
  uiReportReasonInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (input.value === "autre") {
        uiReportOtherContainer.classList.remove("hidden");
      } else {
        uiReportOtherContainer.classList.add("hidden");
      }
    });
  });
}

function uiOpenReportModalForMessage(msg) {
  uiCurrentReportedMessage = msg;
  if (!uiReportOverlay || !uiReportModal || !uiReportConfirmModal) return;

  // reset form
  uiReportReasonInputs.forEach((input) => {
    input.checked = false;
  });
  if (uiReportOtherTextarea) uiReportOtherTextarea.value = "";
  if (uiReportOtherContainer) uiReportOtherContainer.classList.add("hidden");

  // on ouvre l’overlay et la première modale
  uiReportOverlay.classList.add("open");
  uiReportModal.classList.remove("hidden");
  uiReportConfirmModal.classList.add("hidden");
}

function uiCloseReportOverlay() {
  if (!uiReportOverlay) return;

  uiReportOverlay.classList.remove("open");
  if (uiReportModal) uiReportModal.classList.add("hidden");
  if (uiReportConfirmModal) uiReportConfirmModal.classList.add("hidden");
  uiCurrentReportedMessage = null;
}

function uiHandleReportSubmit() {
  if (!uiCurrentReportedMessage) {
    uiCloseReportOverlay();
    return;
  }

  let selectedReason = null;
  uiReportReasonInputs.forEach((input) => {
    if (input.checked) selectedReason = input.value;
  });

  if (!selectedReason) {
    alert("Choisis un motif de signalement.");
    return;
  }

  if (selectedReason === "autre") {
    const text = (uiReportOtherTextarea.value || "").trim();
    if (
      text.length < UI_REPORT_OTHER_MIN_CHARS ||
      text.length > UI_REPORT_OTHER_MAX_CHARS
    ) {
      alert(
        "Décris le motif en " +
          UI_REPORT_OTHER_MIN_CHARS +
          " à " +
          UI_REPORT_OTHER_MAX_CHARS +
          " caractères."
      );
      return;
    }
  }

  uiApplyMessageReported(uiCurrentReportedMessage);

  if (uiReportModal && uiReportConfirmModal) {
    uiReportModal.classList.add("hidden");
    uiReportConfirmModal.classList.remove("hidden");
  } else {
    uiCloseReportOverlay();
  }
}

function uiApplyMessageReported(msg) {
  if (!msg) return;
  if (msg.dataset.deleted === "1") return;

  msg.dataset.originalHtml = msg.innerHTML;
  msg.dataset.deleted = "1";
  msg.classList.add("message-deleted");

  msg.innerHTML = "Message signalé et supprimé. ";

  const undoBtn = document.createElement("button");
  undoBtn.type = "button";
  undoBtn.className = "undo-delete-btn";
  undoBtn.textContent = "Annuler";

  msg.appendChild(undoBtn);
}

function uiRestoreDeletedMessage(msg) {
  if (!msg) return;
  const original = msg.dataset.originalHtml;
  if (!original) return;

  msg.innerHTML = original;
  msg.classList.remove("message-deleted");
  delete msg.dataset.originalHtml;
  delete msg.dataset.deleted;
}
