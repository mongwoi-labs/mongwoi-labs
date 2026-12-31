import {arrow} from './showcase.mjs';
const app = 'https://mongwoi-labs.github.io/AGORA/';
const releases = 'https://github.com/mongwoi-labs/AGORA/releases/download/v2.1.0/';
const apk = 'assets/releases/AGORA-2.1.0-Android.apk';
const digest = 'f8e3fea3951a0c26d832f6686a3792ee515ff1df1b3ba721f2ed1d3f4c23470f';
const download = '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>';

export function agoraPage(u) {
  const workspace = '<a href="'+app+'" class="ag-primary" rel="noopener noreferrer">Open workspace '+arrow(true)+'</a>';
  const binary = (suffix, title) => '<a href="'+releases+'AGORA-2.1.0-'+suffix+'" rel="noopener noreferrer">'+download+title+'</a>';
  return `<article class="ag-product">
    <section class="ag-horizon">
      <div class="wrap ag-frame">
        <div class="ag-intro">
          <div class="ag-signature"><img src="${u('assets/releases/agora.svg')}" width="42" height="42" alt="">AGORA <span>2.1</span></div>
          <h1>Your AI team.<br><em>One workspace.</em></h1>
          <p>Choose a prompt, assign tasks to different AI assistants and compare their answers side by side. Your project stays on your device.</p>
          <div class="ag-choices">${workspace}<a href="#install" class="ag-secondary">${download} Downloads</a></div>
          <p class="ag-small">Free and open source · No AGORA account required</p>
        </div>
        <div class="ag-orbit">
          <canvas aria-hidden="true" data-agora-globe></canvas>
          <button type="button" hidden data-agora-motion>Pause motion</button>
        </div>
      </div>
    </section>
    <section id="install" tabindex="-1" class="wrap ag-install" aria-labelledby="ag-downloads">
      <div class="ag-heading"><h2 id="ag-downloads">Get AGORA <em>2.1</em></h2>
        <a href="${releases}SHA256SUMS.txt" rel="noopener noreferrer">Verify downloads ${arrow(true)}</a>
      </div>
      <div class="ag-platforms">
        <article><h3>Android</h3><p>Android 8 or later. Use offline prompts and open up to four accounts on compatible devices.</p>
          <a href="${u(apk)}" download>${download} Download APK · 177 KB</a></article>
        <article><h3>Windows</h3><p>64-bit installer for Intel and AMD PCs. Run Setup to install the desktop app.</p>
          ${binary('Windows-x64-Setup.exe','Windows x64')}</article>
        <article><h3>Mac</h3><p>Check About This Mac to choose the right download for your processor.</p>
          ${binary('Mac-Apple-Silicon.zip','Apple silicon')}${binary('Mac-Intel.zip','Intel Mac')}</article>
        <article><h3>iPhone &amp; iPad</h3><p>Open AGORA in Safari. Choose Share, then Add to Home Screen to install the web app.</p>
          <a href="${app}" rel="noopener noreferrer">Open web app ${arrow(true)}</a></article>
      </div>
      <p class="ag-caution">Desktop downloads are evaluation builds. Windows is unsigned. Mac builds are ad hoc signed and lack Apple notarization. If your device blocks installation, use the web app and keep security protections on.</p>
      <details><summary>Installing and checking the Android APK</summary>
        <p>Download the developer-signed APK above. Open it from Downloads and confirm the installation if your device permits it. This is a direct release outside Google Play. If Android blocks it, use the web app. Keep Play Protect enabled.</p>
        <p>Updating from 2.0? Export a board from More before installing over your existing app. Projects and favorite prompts stay on your phone. Sessions uses internet access to open provider sites. No account or model is included.</p>
        <p>Package <code>me.mongwoilabs.agora</code> · Version 2.1.0</p>
        <p>APK SHA-256 <code>${digest}</code></p>
      </details>
    </section>
    <section class="wrap ag-tour" aria-labelledby="ag-tour-title">
      <div>
        <p class="kicker">Inside the workspace</p>
        <h2 id="ag-tour-title">Start with a prompt.<br>Build on the answers.</h2>
        <p>Browse 51 prompts across 17 topics, from fixing Wi-Fi to writing a YouTube documentary. Fill in the details, preview the prompt and add it to your project or one agent’s assignment.</p>
        <p>Ask one assistant for a draft and another to check the facts. Compare both replies in Split, then hand the strongest ideas to your editor.</p>
        ${workspace}
      </div>
      <figure><img src="${u('assets/previews/agora.webp')}" loading="lazy" width="1440" height="950" alt="AGORA Grid with a shared brief and three editable assignments for sourcing, building and reviewing"></figure>
    </section>
    <section class="wrap ag-info" aria-label="Using AGORA">
      <details open><summary>How do agents run?</summary>
        <p>In the web or desktop edition, load a compatible GGUF model to run tasks locally. Small models can run two jobs at once on suitable hardware. No model is included. For services like Claude and Manus, copy your assignment, submit it in the provider’s own interface and paste the reply back. Sign-in and provider limits apply.</p></details>
      <details><summary>Can I use multiple accounts?</summary>
        <p>On Android, open Sessions and add up to four panels, including separate accounts for the same service. Each panel has its own sign-in on Android System WebView versions that support multiple profiles. Close a panel to clear its profile. If your device or provider requires an external browser, those tabs can share a login. Desktop offers up to four panels with temporary sessions.</p></details>
      <details><summary>How do I move between devices?</summary>
        <p>Export a project as JSON and import it on the other device. Each installation keeps its own data. Back up your library separately before clearing storage or uninstalling. Local files and exports are unencrypted.</p></details>
      <p class="ag-motto">Beyond Intelligence. Toward Wisdom.</p>
    </section>
  </article>`;
}
