// ─────────────────────────────────────────────
// ⚙️  CONFIGURAÇÃO — altere em config.js
// ─────────────────────────────────────────────
const WEBHOOK_URL = window.CHATBOT_CONFIG?.webhookUrl?.trim();
const REQUEST_TIMEOUT_MS = 45000;
// ─────────────────────────────────────────────

const messagesEl = document.getElementById("messages");
const inputEl    = document.getElementById("userInput");
const sendBtn    = document.getElementById("sendBtn");
const statusDot  = document.getElementById("statusDot");
const statusText = document.getElementById("statusText");
const layoutEl    = document.querySelector(".layout");
const sidebarToggle = document.getElementById("sidebarToggle");
let isSending = false;

function setSidebarCollapsed(collapsed) {
  layoutEl.classList.toggle("sidebar-collapsed", collapsed);
  sidebarToggle.setAttribute("aria-expanded", String(!collapsed));
  sidebarToggle.setAttribute("aria-label", collapsed ? "Abrir menu lateral" : "Recolher menu lateral");
  sidebarToggle.title = collapsed ? "Abrir menu lateral" : "Recolher menu lateral";
}

const sidebarWasCollapsed = localStorage.getItem("base_ai_sidebar_collapsed") === "true";
setSidebarCollapsed(sidebarWasCollapsed);

sidebarToggle.addEventListener("click", () => {
  const collapsed = !layoutEl.classList.contains("sidebar-collapsed");
  setSidebarCollapsed(collapsed);
  localStorage.setItem("base_ai_sidebar_collapsed", String(collapsed));
});

function getSessionId() {
  const storageKey = "chatbot_session_id";
  let sessionId = localStorage.getItem(storageKey);

  if (!sessionId) {
    sessionId = crypto.randomUUID
      ? crypto.randomUUID()
      : `session-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    localStorage.setItem(storageKey, sessionId);
  }

  return sessionId;
}

const sessionId = getSessionId();

function setStatus(text, state = "idle") {
  statusText.textContent = text;
  statusDot.dataset.state = state;
}

// Envia ao pressionar Enter (Shift+Enter = quebra de linha)
function handleKey(e) {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

// Ajusta altura do textarea automaticamente
function autoResize(el) {
  el.style.height = "auto";
  el.style.height = el.scrollHeight + "px";
}

// Usa sugestão da sidebar
function useTip(btn) {
  inputEl.value = btn.dataset.prompt || btn.textContent.trim();
  autoResize(inputEl);
  inputEl.focus();
}

// Adiciona mensagem na tela
function addMessage(text, type) {
  const div = document.createElement("div");
  div.className = `message ${type}-message`;

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;

  div.appendChild(bubble);
  messagesEl.appendChild(div);
  scrollToBottom();
  return div;
}

// Indicador de "digitando..."
function showTyping() {
  const div = document.createElement("div");
  div.className = "message bot-message typing";
  div.id = "typing";
  div.innerHTML = `
    <div class="bubble">
      <span class="dot"></span>
      <span class="dot"></span>
      <span class="dot"></span>
    </div>`;
  messagesEl.appendChild(div);
  scrollToBottom();
}

function removeTyping() {
  const el = document.getElementById("typing");
  if (el) el.remove();
}

function scrollToBottom() {
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

// Envia a mensagem para o n8n
async function sendMessage() {
  const text = inputEl.value.trim();
  if (!text || isSending) return;

  if (!WEBHOOK_URL) {
    addMessage("Configure a URL do webhook no arquivo config.js.", "bot");
    setStatus("Webhook não configurado", "error");
    return;
  }

  // Exibe mensagem do usuário
  addMessage(text, "user");
  inputEl.value = "";
  inputEl.style.height = "auto";
  isSending = true;
  sendBtn.disabled = true;
  setStatus("Aguardando resposta...", "loading");

  // Indicador de carregamento
  showTyping();

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      mode: "cors",
      signal: controller.signal,
      body: JSON.stringify({ message: text, sessionId }),
    });

    if (!response.ok) {
      throw new Error(`Webhook respondeu com status ${response.status}.`);
    }

    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
      ? await response.json()
      : await response.text();

    // Aceita texto puro ou os formatos JSON mais comuns do n8n.
    const reply = typeof data === "string"
      ? data
      : data.reply || data.text || data.output || data.message;

    if (typeof reply !== "string" || !reply.trim()) {
      throw new Error("O webhook não retornou uma resposta de texto válida.");
    }

    removeTyping();
    addMessage(reply.trim(), "bot");
    setStatus("IA conectada", "online");

  } catch (err) {
    removeTyping();
    const message = err.name === "AbortError"
      ? "O servidor demorou demais para responder. Tente novamente."
      : "Não foi possível falar com a IA. Verifique se o workflow do n8n está ativo e se a URL do webhook está correta.";
    addMessage(message, "bot");
    setStatus("IA indisponível", "error");
    console.error(err);
  } finally {
    clearTimeout(timeoutId);
    isSending = false;
    sendBtn.disabled = false;
    inputEl.focus();
  }
}
