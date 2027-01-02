'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  const android = location.origin === 'https://chat.agora.invalid';
  const desktop = window.agoraChat;
  const native = android || !!desktop;
  const note = (text) => {
    $('status').textContent = text;
  };
  const nativeHint =
    'Use a restricted key for this provider. Messages may cost money. Your key and chat stay in memory until you disconnect.';
  const profiles = {
    google: [
      'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
      ['gemini-4-carbon', 'gemini-4-neon', 'gemini-helium'],
      'In Google AI Studio, open API keys and create a project key. Choose a model enabled for that project.',
    ],
    openai: [
      'https://api.openai.com/v1/chat/completions',
      ['gpt-5.4-mini', 'gpt-5.4', 'gpt-5.5'],
      'Use an OpenAI API project key with model access.',
    ],
    codex: [
      'https://api.openai.com/v1/responses',
      ['gpt-5.3-codex', 'gpt-5.4', 'gpt-5.5'],
      'Coding chat through the Responses API. No access to files, terminals or repositories.',
    ],
    anthropic: [
      'https://api.anthropic.com/v1/messages',
      ['claude-sonnet-4-6', 'claude-opus-4-8', 'claude-sonnet-5'],
      'Use a Claude Console API key with Messages access.',
    ],
    deepseek: ['https://api.deepseek.com/chat/completions', ['deepseek-flash', 'deepseek-v4-pro']],
    groq: [
      'https://api.groq.com/openai/v1/chat/completions',
      ['llama-3.3-70b-versatile', 'openai/gpt-oss-20b', 'openai/gpt-oss-120b'],
    ],
    openrouter: [
      'https://openrouter.ai/api/v1/chat/completions',
      ['openai/gpt-5.4-mini', 'anthropic/claude-sonnet-4.6', 'openrouter/auto'],
      'OpenRouter routes your request to a model provider. Check routing and privacy in your account.',
    ],
  };
  let channel,
    config,
    active,
    serial = 0,
    turns = [],
    instructions = '',
    voiceId = 0,
    recognizer,
    recorder,
    recordTimer,
    recording = false;
  const $draft = $('draft');
  $('pad').append($('composer'));
  function selection() {
    const kind = $('provider').value;
    const [url = '', models = [], tip = ''] = profiles[kind] || [];
    $('address').hidden = $('endpoint').readOnly = !!url;
    $('destination').textContent = $('endpoint').value = url;
    $('endpoint').placeholder =
      'https://…/v1/' +
      (kind === 'messages' ? 'messages' : kind === 'responses' ? 'responses' : 'chat/completions');
    $('tip').textContent = native ? tip : kind === 'codex' ? tip : '';
    $('keyName').textContent = native
      ? kind === 'google'
        ? 'Google AI Studio API key'
        : 'API key or token'
      : 'Access token';
    $('model').value = models[0] || '';
    $('models').replaceChildren();
    $('picks').replaceChildren();
    $('pickHint').hidden = !models.length;
    for (const name of models) {
      $('models').append(new Option(name, name));
      const pick = document.createElement('button');
      pick.textContent = name;
      pick.onclick = () => {
        $('model').value = name;
        markModel();
      };
      $('picks').append(pick);
    }
    markModel();
    $('token').value = $('problem').textContent = '';
    if (!native && url)
      $('hint').textContent =
        'Direct browser calls require provider CORS support. Use only a temporary credential. For a permanent key, use the installed app or a trusted gateway. Charges may apply.';
    else if (!native)
      $('hint').textContent =
        'Use a trusted CORS gateway with a short-lived token. Keep permanent keys in a secure backend. Provider charges may apply.';
  }
  function markModel() {
    for (const b of $('picks').children)
      b.setAttribute('aria-pressed', String(b.textContent === $('model').value));
  }
  $('model').oninput = markModel;
  $('provider').onchange = selection;
  $('endpoint').oninput = () => {
    $('token').value = '';
  };
  $('webBook').hidden = native;
  $('save').hidden = !native;
  if (native) {
    $('hint').textContent = nativeHint;
    $('back').onclick = (e) => {
      e.preventDefault();
      if (desktop) desktop.close();
      else channel?.postMessage('close');
    };
    desktop?.onBook(() => openBook());
    if (android)
      window.addEventListener('message', (e) => {
        if (e.data !== 'ready' || !e.ports[0] || channel) return;
        channel = e.ports[0];
        channel.onmessage = ({ data }) => {
          const reply = JSON.parse(data);
          if (reply.event === 'book') openBook();
          else if (reply.event === 'bookSaved') $('saveNote').textContent = reply.text;
          else if (reply.event === 'dictation' && recording) dictated(reply.text);
          else if (reply.event === 'notice') note(reply.text);
          else if (active && reply.id === active.id) active.receive(reply);
        };
      });
  } else $('token').placeholder = 'Short-lived gateway token';

  // Prompt content is packaged locally. Inserting a prompt never transmits it.
  function insert(value) {
    if (active || recording) return false;
    const text = [$draft.value.trimEnd(), value].filter(Boolean).join('\n\n');
    if (text.length > $draft.maxLength) return false;
    $draft.value = text;
    $draft.selectionStart = $draft.selectionEnd = text.length;
    $('copyDraft').textContent = 'Copy';
    return true;
  }
  async function copy(field, btn) {
    if (!field.value) {
      field.focus();
      return;
    }
    try {
      await navigator.clipboard.writeText(field.value);
      btn.textContent = 'Copied';
      setTimeout(() => {
        btn.textContent = 'Copy';
      }, 1600);
    } catch {
      field.focus();
      field.select();
      btn.textContent = 'Select & copy';
    }
  }
  $('copyDraft').onclick = () => copy($draft, $('copyDraft'));
  $('copyPrompt').onclick = () => copy($('editor'), $('copyPrompt'));
  for (const b of document.querySelectorAll('[data-close]'))
    b.onclick = () => b.closest('dialog').close();
  const catalog = window.agoraPrompts;
  function results() {
    const filter = $('format').value;
    const words = $('search').value.trim().toLowerCase().split(/\s+/);
    const matches = catalog.filter((item) => {
      if (filter && item.kind !== filter) return false;
      const text = [item.code, item.title, item.topic, item.body].join(' ').toLowerCase();
      return words.every((w) => text.includes(w));
    });
    $('count').textContent = matches.length === 1 ? '1 prompt' : matches.length + ' prompts';
    const list = $('list');
    list.replaceChildren();
    if (!matches.length) list.textContent = 'No matches. Try another topic or select All types.';
    for (const item of matches) {
      const b = document.createElement('button'),
        small = document.createElement('small'),
        title = document.createElement('span');
      title.textContent = item.title;
      small.textContent = item.code + '   /   ' + item.kind + '   ·   ' + item.topic;
      b.append(small, title);
      b.onclick = () => {
        $('shelf').hidden = true;
        $('preview').hidden = false;
        $('title').textContent = item.title;
        $('meta').textContent =
          item.kind + '  ·  ' + (item.page ? 'Page ' + item.page : item.topic);
        $('editor').value = item.body;
        $('editor').scrollTop = 0;
        $('editNote').textContent =
          item.kind === 'Agent'
            ? 'This is a writing template. API chat cannot run tools or take external actions.'
            : 'Edit the inputs here before inserting.';
        $('example').hidden = !item.example;
        $('example').textContent = 'Example';
        let original = item.body;
        $('example').onclick = () => {
          if ($('example').textContent === 'Example') {
            original = $('editor').value;
            $('editor').value = item.example;
            $('example').textContent = 'Template';
          } else {
            $('editor').value = original;
            $('example').textContent = 'Example';
          }
        };
        $('return').onclick = () => {
          $('preview').hidden = true;
          $('shelf').hidden = false;
          b.focus();
        };
        $('return').focus();
      };
      list.append(b);
    }
    list.scrollTop = 0;
  }
  function openBook() {
    if (document.querySelector('dialog[open]')) return;
    $('shelf').hidden = false;
    $('preview').hidden = true;
    $('saveNote').textContent = '';
    results();
    $('library').showModal();
  }
  $('search').oninput = $('format').onchange = results;
  $('book').onclick = $('browse').onclick = openBook;
  $('use').onclick = () => {
    if (!insert($('editor').value)) {
      $('editNote').textContent =
        'Finish the current request or shorten your draft to fit 16,000 characters.';
      return;
    }
    $('library').close();
    $draft.focus();
    $draft.scrollTop = $draft.scrollHeight;
  };
  $('save').onclick = async () => {
    $('saveNote').textContent = '';
    if (android) {
      channel?.postMessage('save-book');
      return;
    }
    try {
      $('saveNote').textContent = (await desktop.saveBook()) ? 'PDF saved.' : 'PDF not saved.';
    } catch {
      $('saveNote').textContent = 'Could not save. Choose a different folder.';
    }
  };
  $('editRole').onclick = () => {
    $('rules').value = instructions;
    $('role').selectedIndex = 0;
    $('settings').showModal();
  };
  $('role').onchange = () => {
    $('rules').value = $('role').value;
  };
  $('apply').onclick = () => {
    instructions = $('rules').value.trim();
    $('editRole').classList.toggle('marked', !!instructions);
    $('editRole').textContent = instructions ? 'Instructions on' : 'Instructions';
    $('settings').close();
    $draft.focus();
  };

  function silence() {
    if (android) channel?.postMessage('silence');
    else window.speechSynthesis?.cancel();
    $('quiet').hidden = true;
  }
  function read(text) {
    silence();
    const lang = $('language').value;
    if (android) channel?.postMessage('speak:' + JSON.stringify({ text, lang }));
    else if (window.speechSynthesis) {
      const chunks = text.match(/[\s\S]{1,220}(?:\s|$)|[\s\S]{1,220}/g) || [];
      for (const [i, part] of chunks.entries()) {
        const utterance = new SpeechSynthesisUtterance(part);
        utterance.lang = lang;
        utterance.onerror = (e) => {
          if (!['interrupted', 'canceled'].includes(e.error))
            note('Voice unavailable. Try another language or install a system voice.');
        };
        if (i === chunks.length - 1)
          utterance.onend = () => {
            $('quiet').hidden = true;
          };
        window.speechSynthesis.speak(utterance);
      }
    } else return note('Spoken replies are unavailable on this device.');
    $('quiet').hidden = false;
  }
  $('quiet').onclick = silence;
  $('aloud').onchange = () => {
    if (!$('aloud').checked) silence();
  };
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  function voiceState(on) {
    recording = on;
    $('send').disabled = $('browse').disabled = on;
    $('voice').lastChild.textContent = on ? 'Stop voice' : 'Voice';
    $('voice').setAttribute('aria-pressed', String(on));
  }
  function dictated(text) {
    voiceState(false);
    if (!text)
      return note('No dictation received. Try your keyboard microphone or another language.');
    if (!insert(text)) return note('Draft too long. Shorten it and try again.');
    note('Review your dictation before sending.');
    $draft.focus();
  }
  function endVoice() {
    ++voiceId;
    clearTimeout(recordTimer);
    if (recognizer) {
      recognizer.abort();
      recognizer = null;
    }
    if (recorder) {
      recorder.onstop = null;
      recorder.stream.getTracks().forEach((t) => t.stop());
      recorder = null;
    }
    if (desktop && recording) desktop.stop();
    voiceState(false);
    silence();
  }
  const canTranscribe = () =>
    desktop &&
    ['openai', 'codex', 'groq'].includes(config?.provider) &&
    navigator.mediaDevices?.getUserMedia &&
    window.MediaRecorder;
  $('voice').onclick = () => {
    if (recording) {
      if (recorder && recorder.state === 'recording') {
        recorder.stop();
        return;
      }
      if (recognizer) {
        recognizer.stop();
        return;
      }
      endVoice();
      note('Voice cancelled.');
      return;
    }
    silence();
    const fallback = desktop
      ? (desktop.platform === 'win32'
          ? 'Press Windows + H in the draft to dictate.'
          : 'Use macOS Dictation in the draft with your configured shortcut.') +
        ' For microphone recording, connect OpenAI or Groq.'
      : 'Use the microphone on your device keyboard to dictate.';
    $('speechHelp').textContent = android
      ? 'Android will open its speech recognition service.'
      : canTranscribe()
        ? 'A recording of up to 60 seconds will go to ' +
          (config.provider === 'groq' ? 'Groq' : 'OpenAI') +
          ' for transcription using your API key. Charges may apply.'
        : !desktop && Recognition
          ? 'Use your browser’s speech recognition service.'
          : fallback;
    $('listen').textContent = canTranscribe()
      ? 'Record and transcribe'
      : android || (!desktop && Recognition)
        ? 'Start dictation'
        : 'Focus draft';
    $('speech').showModal();
  };
  $('listen').onclick = async () => {
    $('speech').close();
    const lang = $('language').value,
      id = ++voiceId;
    if (!android && !canTranscribe() && (desktop || !Recognition)) {
      $draft.focus();
      note($('speechHelp').textContent);
      return;
    }
    voiceState(true);
    note('Listening…');
    if (android) {
      if (channel) channel.postMessage('listen:' + lang);
      else dictated('');
      return;
    }
    if (canTranscribe()) {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        if (id !== voiceId) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const parts = [],
          mic = (recorder = new MediaRecorder(stream, {
            mimeType: 'audio/webm;codecs=opus',
            audioBitsPerSecond: 64000,
          }));
        mic.ondataavailable = (e) => parts.push(e.data);
        mic.onstop = async () => {
          clearTimeout(recordTimer);
          stream.getTracks().forEach((t) => t.stop());
          if (id !== voiceId) return;
          recorder = null;
          note('Transcribing…');
          try {
            const audio = new Uint8Array(await new Blob(parts).arrayBuffer());
            if (id !== voiceId) return;
            const r = await desktop.transcribe({
              token: config.token,
              provider: config.provider,
              audio,
              lang: lang.split('-')[0],
            });
            if (id === voiceId) dictated(r.text);
          } catch {
            if (id === voiceId) dictated('');
          }
        };
        mic.start();
        recordTimer = setTimeout(() => {
          if (mic.state === 'recording') mic.stop();
        }, 60000);
        note('Recording · Stop voice to transcribe.');
      } catch {
        stream?.getTracks().forEach((t) => t.stop());
        if (id === voiceId) {
          endVoice();
          note('Check microphone access or use system dictation.');
        }
      }
      return;
    }
    try {
      const speech = (recognizer = new Recognition());
      speech.lang = lang;
      speech.onresult = (e) => {
        if (id === voiceId) dictated(e.results[0][0].transcript);
      };
      speech.onend = speech.onerror = () => {
        if (id === voiceId) {
          recognizer = null;
          if (recording) dictated('');
        }
      };
      speech.start();
    } catch {
      dictated('');
    }
  };
  function issue(id, message) {
    $('problem').textContent = message;
    $(id).focus();
  }
  $('start').onclick = () => {
    let url;
    const endpoint = $('endpoint').value.trim();
    try {
      url = new URL(endpoint);
    } catch {
      return issue('endpoint', 'Enter a complete HTTPS endpoint.');
    }
    if (
      !/^https:\/\/[a-z0-9.-]+(?::[0-9]+)?\/[^\s?#\\]+$/i.test(endpoint) ||
      url.username ||
      url.password ||
      url.protocol !== 'https:'
    )
      return issue(
        'endpoint',
        'Use an HTTPS endpoint with a path, without credentials, query parameters or fragments.',
      );
    const model = $('model').value.trim();
    if (!model) return issue('model', 'Enter a model ID from your provider.');
    const token = $('token').value.trim();
    if (!/^[!-~]+$/.test(token)) return issue('token', 'Enter a token with no spaces.');
    if (android && !channel)
      return issue('provider', 'Chat is still starting. Try again in a moment.');
    const kind = $('provider').value;
    if (profiles[kind] && profiles[kind][0] !== url.href)
      return issue('provider', 'Reselect this provider before connecting.');
    config = {
      provider: kind,
      responses: kind === 'codex' || kind === 'responses',
      url: url.href,
      model,
      token,
      claude: kind === 'anthropic' || kind === 'messages',
    };
    $('token').value = '';
    $('problem').textContent = '';
    $('host').textContent = config.url;
    $('name').textContent = model;
    $('setup').hidden = true;
    document.body.classList.add('connected');
    $('send').hidden = false;
    $('dock').append($('composer'));
    note('');
    $('thread').hidden = $('disconnect').hidden = $('reset').hidden = false;
    $('draft').focus();
  };
  function message(role, content) {
    const block = document.createElement('article'),
      label = document.createElement('b'),
      body = document.createElement('p');
    block.className = role;
    label.textContent = role === 'user' ? 'You' : config.model;
    body.textContent = content;
    block.append(label, body);
    if (role === 'assistant') {
      const copy = document.createElement('button');
      copy.textContent = 'Copy reply';
      copy.onclick = async () => {
        try {
          await navigator.clipboard.writeText(content);
          copy.textContent = 'Copied';
        } catch {
          const range = document.createRange();
          range.selectNodeContents(body);
          getSelection().removeAllRanges();
          getSelection().addRange(range);
          copy.textContent = 'Select and copy';
        }
      };
      const listen = document.createElement('button'),
        reuse = document.createElement('button');
      listen.textContent = 'Read aloud';
      listen.onclick = () => read(content);
      reuse.textContent = 'Use as draft';
      reuse.onclick = () => {
        if (insert(content)) $draft.focus();
        else note('Finish sending or shorten the draft.');
      };
      block.append(copy, listen, reuse);
    }
    $('messages').append(block);
    $('welcome').hidden = true;
    block.scrollIntoView({ block: 'start' });
    return block;
  }
  function busy(state, note = '') {
    $('stop').hidden = !state;
    $('send').hidden = state || !config;
    $('voice').disabled = $('browse').disabled = $('editRole').disabled = state;
    $('draft').readOnly = state;
    $('status').classList.toggle('busy', state);
    $('status').textContent = note;
  }
  function cancel() {
    if (!active) return;
    const current = active;
    active = null;
    current.controller.abort();
    if (desktop) desktop.stop();
    if (channel) {
      channel.postMessage('stop');
      current.receive({ status: 0 });
    }
    current.bubble.remove();
    $('draft').value = current.prompt;
    busy(false, 'Stopped. The provider may already have received this message.');
  }
  function reset() {
    endVoice();
    cancel();
    instructions = $('rules').value = '';
    $('editRole').textContent = 'Instructions';
    $('editRole').classList.remove('marked');
    turns = [];
    $('messages').replaceChildren();
    $('welcome').hidden = false;
    $('draft').value = '';
    busy(false);
  }
  function disconnect() {
    reset();
    config = null;
    $('name').textContent = $('host').textContent = '';
    document.body.classList.remove('connected');
    $('setup').hidden = false;
    $('pad').append($('composer'));
    $('send').hidden = true;
    $('editor').value = $('search').value = '';
    $('aloud').checked = false;
    document.querySelector('dialog[open]')?.close();
    $('thread').hidden = $('disconnect').hidden = $('reset').hidden = true;
    $('provider').value = native ? 'google' : 'custom';
    selection();
  }
  window.addEventListener('pagehide', disconnect);
  $('disconnect').onclick = () => {
    disconnect();
    $('provider').focus();
  };
  $('reset').onclick = () => {
    reset();
    $('draft').focus();
  };
  $('stop').onclick = cancel;
  for (const button of document.querySelectorAll('[data-prompt]'))
    button.onclick = () => {
      if (!insert(button.dataset.prompt)) return note('Shorten the draft first.');
      $('draft').focus();
    };
  async function browser(request, signal) {
    const { url, token, claude, body } = request;
    const auth = claude
      ? { 'x-api-key': token, 'anthropic-version': '2023-06-01' }
      : { Authorization: 'Bearer ' + token };
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...auth },
      body,
      signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      redirect: 'error',
      cache: 'no-store',
    });
    if (!res.ok) return { status: res.status };
    const reader = res.body.getReader(),
      decoder = new TextDecoder();
    let bytes = 0,
      text = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if ((bytes += value.length) > 1048576) {
        await reader.cancel();
        return { status: 413 };
      }
      text += decoder.decode(value, { stream: true });
    }
    return { status: res.status, text: text + decoder.decode() };
  }
  const problems = {
    400: 'Check the model ID and API format.',
    401: 'Token rejected. Disconnect and check your credentials.',
    403: 'Access denied. Check your token and model permissions.',
    404: 'Endpoint or model unavailable. Check both with your provider.',
    413: 'Message or reply too large. Try a shorter prompt or start a new chat.',
    429: 'Provider limit reached. Check quota or try again later.',
  };
  async function send() {
    const prompt = $('draft').value.trim();
    if (!config || active || recording || !prompt) return;
    silence();
    const { model, claude, url, token } = config;
    const user = { role: 'user', content: prompt };
    const history = [...turns, user];
    const payload = config.responses
      ? { model, input: history, store: false }
      : { model, messages: history };
    if (instructions) {
      if (config.responses) payload.instructions = instructions;
      else if (claude) payload.system = instructions;
      else payload.messages = [{ role: 'system', content: instructions }, ...history];
    }
    if (claude) payload.max_tokens = 2048;
    const body = JSON.stringify(payload);
    if (new TextEncoder().encode(body).length > 400000) return busy(false, problems[413]);
    const request = { id: ++serial, token, claude, url, body };
    const bubble = message('user', prompt);
    const operation = { id: serial, controller: new AbortController(), bubble, prompt };
    active = operation;
    busy(true, 'Waiting for ' + model + '…');
    $('draft').value = '';
    const timeout = setTimeout(() => {
      if (active === operation) {
        cancel();
        $('draft').value = prompt;
        busy(false, 'Request timed out. Try a shorter message.');
      }
    }, 90000);
    const failure = native
      ? 'Unable to reach the endpoint. Check the address and your connection.'
      : 'Browser request failed. Use a CORS-enabled HTTPS gateway or the AGORA app.';
    let error = failure;
    try {
      const response = desktop
        ? await desktop.post(request)
        : channel
          ? await new Promise((resolve) => {
              operation.receive = resolve;
              channel.postMessage(JSON.stringify(request));
            })
          : await browser(request, operation.controller.signal);
      if (active !== operation) return;
      if (!response.status || response.status < 200 || response.status >= 300) {
        if (response.status)
          error =
            problems[response.status] ||
            'Provider returned HTTP ' + response.status + '. Check your connection settings.';
        throw Error();
      }
      error = 'No text reply. Check the model ID and API format.';
      const data = JSON.parse(response.text);
      const result = config.responses
        ? data.output
            .filter((x) => x.type === 'message')
            .flatMap((x) => x.content)
            .filter((x) => x.type === 'output_text')
            .map((x) => x.text)
            .join('\n')
        : claude
          ? data.content
              .filter((x) => x.type === 'text')
              .map((x) => x.text)
              .join('\n')
          : data.choices[0].message.content;
      if (typeof result !== 'string' || !result.trim()) throw Error();
      const reply = result.split(token).join('[redacted]');
      message('assistant', reply);
      turns = [...turns, user, { role: 'assistant', content: reply }].slice(-12);
      busy(false);
      if ($('aloud').checked) {
        try {
          read(reply);
        } catch {
          note('Voice unavailable.');
        }
      }
    } catch {
      if (active === operation) {
        bubble.remove();
        $('draft').value = prompt;
        busy(false, error);
      }
    } finally {
      clearTimeout(timeout);
      if (active === operation) {
        active = null;
        $('draft').focus();
      }
    }
  }
  $('send').onclick = send;
  $('draft').onkeydown = (e) => {
    if (
      !!config &&
      e.key === 'Enter' &&
      !e.shiftKey &&
      !e.isComposing &&
      !matchMedia('(pointer: coarse)').matches
    ) {
      e.preventDefault();
      void send();
    }
  };
  if (native) $('provider').value = 'google';
  selection();
})();
