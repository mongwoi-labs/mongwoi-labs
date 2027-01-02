import {agentMap} from './agora-map.mjs';
import {arrow} from './showcase.mjs';
import {workspace as workspacePath} from './workspace.mjs';
import {apk, dateLabel, files, published, version} from './agora-release.mjs';
const download = '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>';

const devices = {
  Android: 'M3 16h18M4 16a8 8 0 0 1 16 0M8 9 6 5m10 4 2-4M9 12v.4m6-.4v.4',
  Windows: 'M3 5 21 3v18L3 19ZM3 12h18M11 4v16',
  Mac: 'M4 5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v11H4ZM2 18h20l-2 2H4Z',
  iOS: 'M8 3h8q2 0 2 2v14q0 2-2 2H8q-2 0-2-2V5q0-2 2-2ZM11 17.5h2'
};
const device = name => '<svg class="ag-device" aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+devices[name]+'"/></svg>';
export function agoraPage(u) {
  const app=u(workspacePath);
  const workspace = '<a href="'+app+'" class="ag-primary" rel="noopener noreferrer">Open workspace '+arrow(true)+'</a>';
  const binary = (file, title) => '<a href="'+file.url+'" rel="noopener noreferrer">'+download+title+' · '+file.size+'</a>';
  return `<article class="ag-product">
    <section class="ag-horizon">
      <div class="wrap ag-frame">
        <div class="ag-intro">
          <div class="ag-signature"><img src="${u('assets/releases/agora.svg')}" width="42" height="42" alt="">AGORA <span>${version}</span></div>
          <h1>Your AI team.<br><em>One dashboard.</em></h1>
          <p>Share a brief across up to 12 AI tabs. Dictate a draft, pick a prompt or chat with your own model.</p>
          <div class="ag-choices">${workspace}<a href="#install" class="ag-secondary">${download} Downloads</a></div>
          <p class="ag-small">Free and open source · No AGORA account required</p>
        </div>
        ${agentMap(u)}
      </div>
      <div class="wrap ag-tools" id="tools">
        <a href="${app}api-chat/" rel="noopener noreferrer">
          <svg class="ag-tool-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H9l-6 4Z"/><path d="M8 9h8m-8 4h5"/></svg>
          <span><strong>Open API chat</strong><small>Gemini, Codex, Claude and more</small></span>${arrow(true)}
        </a>
        <a href="${app}prompt-library/" rel="noopener noreferrer">
          <svg class="ag-tool-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14"/></svg>
          <span><strong>Free prompt handbook</strong><small>200 prompts and the original PDF</small></span>${arrow(true)}
        </a>
      </div>
    </section>
    <section id="install" tabindex="-1" class="wrap ag-install" aria-labelledby="ag-downloads">
      <p class="kicker">Released <time datetime="${published}">${dateLabel}</time></p>
      <div class="ag-heading"><h2 id="ag-downloads">Get AGORA <em>${version}</em></h2>
        <a href="${files.checksums.url}" rel="noopener noreferrer">Verify downloads ${arrow(true)}</a>
      </div>
      <p class="ag-included">Android, Windows and Mac include API chat, voice controls, the editable prompt library and an offline PDF. Bring your own API key for online chat.</p>
      <div class="ag-platforms">
        <article><h3>${device('Android')}Android</h3><p>Android 8 or later. Open Sessions to add AI tabs on compatible devices.</p>
          <a href="${u(apk)}" download>${download} Download APK · ${files.android.size}</a></article>
        <article><h3>${device('Windows')}Windows</h3><p>For Intel and AMD 64-bit PCs. Close AGORA, then run Setup to install or upgrade.</p>
          ${binary(files.windows,'Windows x64')}</article>
        <article><h3>${device('Mac')}Mac</h3><p>Check About This Mac to choose the right download for your processor.</p>
          ${binary(files.silicon,'Apple silicon')}${binary(files.intel,'Intel Mac')}</article>
        <article><h3>${device('iOS')}iPhone &amp; iPad</h3><p>Open AGORA in Safari. Choose Share, then Add to Home Screen to install the web app.</p>
          <a href="${app}" rel="noopener noreferrer">Open web app ${arrow(true)}</a></article>
      </div>
      <p class="ag-caution">Windows is unsigned. Mac builds are ad hoc signed and lack Apple notarization. If your device blocks installation, use the web app and keep security protections on.</p>
      <details><summary>What if the Windows app opens to a blank window?</summary>
        <p>Close AGORA and run the new installer. If the dashboard stays blank, open <strong>AGORA (compatibility mode)</strong> from the Start menu. This turns off graphics acceleration and keeps your projects. Save any startup code if you need help.</p></details>
      <details><summary>Installing and checking the Android APK</summary>
        <p>Download the developer-signed APK above. Open it from Downloads and confirm the installation if your device permits it. This is a direct release outside Google Play. If Android blocks it, use the web app. Keep Play Protect enabled.</p>
        <p>Updating an existing installation? Export a board from More before installing over your existing app. Projects and favorite prompts stay on your phone. Opening provider sites in Sessions requires internet access. No account or model is included.</p>
        <p>Package <code>me.mongwoilabs.agora</code> · Version ${version}</p>
        <p>APK SHA-256 <code>${files.android.sha256}</code></p>
      </details>
    </section>
    <section class="wrap ag-tour" aria-labelledby="ag-tour-title">
      <div>
        <p class="kicker">Inside the workspace</p>
        <h2 id="ag-tour-title">Give every agent <br>a role.</h2>
        <p>Browse 51 prompts across 17 topics. Open <strong>API chat → Prompts</strong> to search the 210-page handbook, edit any of its 200 prompts and insert it into your draft. In the apps, choose <strong>Save original PDF</strong> to keep a copy offline.</p>
        <p>Choose <strong>Run team → Relay</strong> to pass source notes to a writer, then send the draft to an editor. Resume the project later or export the final report.</p>
        ${workspace}
      </div>
      <figure><img src="${u('assets/previews/agora.webp')}" loading="lazy" width="1440" height="906" alt="AGORA dashboard with a shared brief, prompt library, API chat and three agent assignments."></figure>
    </section>
    <section class="wrap ag-info" aria-labelledby="ag-help"><h2 id="ag-help">Using AGORA</h2>
      <details><summary>How do I connect my AI provider?</summary>
        <p>Choose <strong>API chat</strong> beside the shared brief. Choose Google Gemini, OpenAI, Codex, Claude, DeepSeek, Groq or OpenRouter. You can also enter a trusted HTTPS endpoint for Responses, Chat Completions or Anthropic Messages. Codex offers coding help in chat without file or terminal access.</p>
        <p>For web chat, use a temporary token from a gateway that allows browser requests (CORS). Keep master keys on your server. The installed apps can connect directly.</p>
        <p>Check the destination before sending. Each message includes up to six previous turns. Board content stays separate. Disconnect to clear the conversation and token from AGORA. Provider charges and retention policies may apply.</p>
      </details>
      <details><summary>How do I use a Google AI Studio key?</summary>
        <p>Create a restricted project key in Google AI Studio. Open <strong>API chat → Google Gemini · AI Studio</strong> in the app. Choose a model available to your project, paste the key into the API key field and select <strong>Start chat</strong>. Review your message and press Send. Disconnect when finished.</p></details>
      <details><summary>How does voice chat work?</summary>
        <p>Choose <strong>Voice</strong>, select your language and turn on spoken replies if you want them. Dictation produces a draft you can edit before sending. Android uses the system recognizer. On Windows or Mac, use keyboard dictation or record a voice draft with OpenAI or Groq. Browser speech support varies. Voice services may process audio online and charge for transcription.</p></details>
      <details><summary>Where are my older web projects?</summary>
        <p>The Mongwoi Labs workspace has separate browser storage. Export each board as JSON from your previous AGORA tab, then import the file in this workspace. Desktop and Android upgrades keep their existing local storage.</p></details>
      <details><summary>How do agents run?</summary>
        <p>In the web or desktop edition, load a compatible GGUF model to run tasks locally. Small models can run two jobs at once on suitable hardware. No model is included. For services like Claude and Manus, copy your assignment, submit it in the provider’s own interface and paste the reply back. Sign-in and provider limits apply.</p></details>
      <details><summary>Can I use multiple accounts?</summary>
        <p>Choose from 31 AI websites and tools. On Android, choose Sessions → Open team or + Panel to add up to 12 AI tabs. Swipe the numbered tabs above the grid to reach the rest of your team. Separate sign-ins require Android System WebView with multiple profiles. Desktop supports up to 12 temporary sessions alongside the dashboard. External browser tabs may share a login. Use separate browser profiles for different accounts.</p></details>
      <details><summary>How do Parallel and Relay work?</summary>
        <p>Choose Run team and select your agents. Parallel gives everyone an independent task. Relay passes the last result to the next agent. Eligible local models can run automatically on web and desktop. On Android and external sites, you review, paste and send each task. Save the reply to continue. The current run stays on your device. Export a report before replacing it.</p></details>
      <details><summary>What do the usage charts measure?</summary>
        <p>Agent usage shows each agent’s share of project runs. If one agent handles three of six runs, its share is 50%. Successful local runs count automatically on the web and desktop. Saving an external result inside a team run counts once. Use Log run only for separate work. Filter by agent, service or account label. The dashboard cannot read provider quotas, token counts or billing.</p></details>
      <details><summary>How do I move between devices?</summary>
        <p>Export a project as JSON and import it on the other device. Each installation keeps its own data. Run history and account labels stay on the original device. Back up your library separately before clearing storage or uninstalling. Local files and exports are unencrypted.</p></details>
      <p class="ag-motto">Beyond Intelligence. Toward Wisdom.</p>
    </section>
  </article>`;
}
