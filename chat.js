/* js/chat.js — AI Eco Advisor powered by Claude */

const Chat = (() => {

  const SUGGESTIONS = [
    'How can I reduce my car emissions in India?',
    'Is an electric vehicle worth buying in India right now?',
    'How much does going vegetarian reduce my footprint?',
    'What are the easiest quick wins for home energy?',
    'Explain the Paris Agreement 2°C target simply.',
    'Does carbon offsetting actually work?',
    'How to calculate my flight\'s carbon footprint?',
    'What\'s the carbon cost of online shopping deliveries?',
    'How does India\'s electricity grid compare globally?',
    'What lifestyle change has the single biggest impact?',
  ];

  let isLoading = false;

  function render(container) {
    container.innerHTML = `
      <div class="page-header">
        <h2>AI Eco Advisor</h2>
        <p>Powered by Claude — personalised carbon advice for your context.</p>
      </div>

      <div style="display:grid; grid-template-columns:1fr 280px; gap:24px; align-items:start;">

        <!-- Chat window -->
        <div class="chat-window">
          <div class="chat-header">
            <div class="chat-avatar">🌿</div>
            <div>
              <div class="chat-name">Eco Advisor</div>
              <div class="chat-status">● Online · Claude AI · India-specialised</div>
            </div>
            <button onclick="Chat.clearHistory()" style="margin-left:auto; background:none; border:1px solid rgba(255,255,255,0.2); color:rgba(255,255,255,0.6); border-radius:6px; padding:4px 10px; font-size:0.72rem; cursor:pointer;">Clear</button>
          </div>
          <div class="chat-messages" id="chat-messages">
            <div class="msg bot anim-fade-up">
              Hi! I'm your personal carbon footprint advisor, specialised in sustainable living in India 🌿<br/><br/>
              Ask me anything — I'll tailor my advice to your situation. If you've run the calculator, I'll use your footprint data automatically.
            </div>
          </div>
          <div class="chat-input-row">
            <input class="chat-input" id="chat-input" type="text"
              placeholder="Ask about carbon footprint, EVs, diet, energy…"
              onkeydown="if(event.key==='Enter' && !event.shiftKey) { event.preventDefault(); Chat.send(); }"
              aria-label="Chat message input" />
            <button class="chat-send" id="chat-send-btn" onclick="Chat.send()" aria-label="Send message">Send</button>
          </div>
        </div>

        <!-- Sidebar -->
        <div>
          <div class="card-title" style="margin-bottom:12px;">Quick questions</div>
          <div id="suggestions-list">
            ${SUGGESTIONS.map(s => `
              <button class="suggestion-btn" onclick="Chat.ask('${s.replace(/'/g, "\\'")}')">${s}</button>
            `).join('')}
          </div>

          <hr class="divider" style="margin:20px 0;" />

          <div class="card" style="font-size:var(--text-sm); color:var(--muted); line-height:1.7;">
            <div style="font-weight:600; color:var(--text); margin-bottom:6px;">How it works</div>
            Your calculated footprint is automatically sent as context, so advice is personalised to your biggest emission sources.
          </div>
        </div>

      </div>
    `;

    // Restore previous messages from store
    _restoreHistory();
  }

  function _restoreHistory() {
    const history = Store.getChatHistory();
    if (!history.length) return;
    const container = document.getElementById('chat-messages');
    if (!container) return;
    // Clear welcome msg and re-render history
    container.innerHTML = '';
    history.forEach(msg => {
      _appendMsg(msg.content, msg.role === 'user' ? 'user' : 'bot');
    });
  }

  async function send() {
    const input = document.getElementById('chat-input');
    const btn   = document.getElementById('chat-send-btn');
    const text  = input?.value.trim();
    if (!text || isLoading) return;

    input.value = '';
    isLoading = true;
    if (btn) btn.disabled = true;

    _appendMsg(text, 'user');
    Store.addChatMessage('user', text);

    const loadEl = _appendMsg('Thinking…', 'bot loading');

    try {
      const messages = _buildMessages(text);
      const response = await fetch(CONFIG.API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model:      CONFIG.API_MODEL,
          max_tokens: CONFIG.API_MAX_TOKENS,
          system:     CONFIG.SYSTEM_PROMPT,
          messages,
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err?.error?.message || `HTTP ${response.status}`);
      }

      const data  = await response.json();
      const reply = data.content?.find(b => b.type === 'text')?.text
                    || 'Sorry, I couldn\'t get a response. Please try again.';

      loadEl.textContent = reply;
      loadEl.classList.remove('loading');
      Store.addChatMessage('assistant', reply);

    } catch (e) {
      loadEl.textContent = `⚠️ Error: ${e.message}. Please check your connection and try again.`;
      loadEl.classList.remove('loading');
      Utils.toast('AI request failed', 'error');
    }

    isLoading = false;
    if (btn) btn.disabled = false;
    input?.focus();
  }

  function ask(text) {
    const input = document.getElementById('chat-input');
    if (input) input.value = text;
    send();
  }

  function clearHistory() {
    Store.clearChatHistory();
    const container = document.getElementById('chat-messages');
    if (container) {
      container.innerHTML = `
        <div class="msg bot anim-fade-in">
          Chat history cleared. Ask me anything about reducing your carbon footprint! 🌿
        </div>`;
    }
  }

  /** Build the messages array, injecting footprint context */
  function _buildMessages(newUserText) {
    const history = Store.getChatHistory();
    // Last 10 exchanges for context window efficiency
    const recent  = history.slice(-20);

    // Inject footprint context into first user turn
    const lastCalc = Store.getLastCalc();
    let contextPrefix = '';
    if (lastCalc) {
      const b = lastCalc.breakdown;
      contextPrefix =
        `[User context — calculated footprint: ${lastCalc.total.toFixed(2)} tCO₂/year. ` +
        `Breakdown: car ${b.car?.toFixed(2)}t, flights ${b.flights?.toFixed(2)}t, ` +
        `electricity ${b.electricity?.toFixed(2)}t, diet ${b.diet?.toFixed(2)}t, ` +
        `shopping ${b.shopping?.toFixed(2)}t.]\n\n`;
    }

    const messages = recent.map(m => ({
      role:    m.role === 'user' ? 'user' : 'assistant',
      content: m.content,
    }));

    // Add the new user message (with context prefix on the first message only if no history)
    messages.push({
      role:    'user',
      content: (!history.length && contextPrefix) ? contextPrefix + newUserText : newUserText,
    });

    return messages;
  }

  function _appendMsg(text, cls) {
    const container = document.getElementById('chat-messages');
    if (!container) return null;
    const div = document.createElement('div');
    div.className = `msg ${cls} anim-fade-up`;
    div.textContent = text;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return div;
  }

  return { render, send, ask, clearHistory };

})();
