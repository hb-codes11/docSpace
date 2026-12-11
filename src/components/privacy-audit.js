import shieldIcon from 'lucide-static/icons/shield-check.svg?raw';
import cpuIcon from 'lucide-static/icons/cpu.svg?raw';
import lockIcon from 'lucide-static/icons/lock.svg?raw';
import { iconMarkup } from '../icons.js';
import './privacy-audit.css';

export function renderPrivacyAudit() {
  return `
    <a id="audit-back" class="outline" href="/">Back to tools</a>
    <header class="audit-header">
      <h1 id="privacy-audit-title" tabindex="-1">Privacy Audit</h1>
      <p>See the browser protections active on this deployment and what docSpace uses your data for.</p>
    </header>
    <div class="audit-grid">
      <section class="audit-card">
        <div class="audit-card-heading">${iconMarkup(shieldIcon)}<h2>App connections</h2></div>
        <p>The page policy limits where docSpace can make network requests.</p>
        <p class="audit-status" id="audit-connections" role="status"></p>
      </section>
      <section class="audit-card">
        <div class="audit-card-heading">${iconMarkup(cpuIcon)}<h2>PDF processing workers</h2></div>
        <p>Both document-processing scripts should send a policy that blocks network requests from the worker.</p>
        <ul class="audit-checks">
          <li>PDF editing <span id="audit-editing" class="audit-status" role="status"></span></li>
          <li>PDF rendering <span id="audit-rendering" class="audit-status" role="status"></span></li>
        </ul>
      </section>
      <section class="audit-card">
        <div class="audit-card-heading">${iconMarkup(lockIcon)}<h2>Hosting protections</h2></div>
        <p>The server can block framing and restrict access to device permissions.</p>
        <ul class="audit-checks">
          <li>Frame protection <span id="audit-frames" class="audit-status" role="status"></span></li>
          <li>Device permissions <span id="audit-permissions" class="audit-status" role="status"></span></li>
          <li>Referrer privacy <span id="audit-referrer" class="audit-status" role="status"></span></li>
        </ul>
      </section>
    </div>
    <div class="audit-data">
      <section>
        <h2>Documents</h2>
        <p>Files and camera captures are processed in your browser. Your workspace stays in memory while the tab is open. Downloaded or shared copies go where you choose.</p>
      </section>
      <section>
        <h2>Optional accounts</h2>
        <p>If you sign in, Supabase handles your email and session and syncs your last-used tool and usage counts. The document tools work without signing in.</p>
      </section>
    </div>
  `;
}

function connectionSources(policy = '') {
  return policy.split(';').map(rule => rule.trim().split(/\s+/))
    .find(([directive]) => directive.toLowerCase() === 'connect-src')?.slice(1) ?? [];
}

export async function mountPrivacyAudit(view, workerUrls, accountUrl, hasAccount, signal) {
  function setStatus(id, state, label) {
    if (signal.aborted) return;
    const element = view.querySelector('#audit-' + id);
    element.dataset.state = state;
    element.textContent = label;
  }

  const policy = document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content;
  const sources = connectionSources(policy);
  const expected = ["'self'"];
  if (hasAccount && URL.canParse(accountUrl)) expected.push(new URL(accountUrl).origin);
  const valid = sources.length === expected.length && expected.every(origin => sources.includes(origin));
  setStatus('connections', valid ? 'pass' : 'review', valid
    ? (hasAccount ? 'Site and account server only' : 'This site only')
    : 'Policy unavailable or unexpected');

  const timeout = AbortSignal.any([signal, AbortSignal.timeout(6000)]);
  const headersFor = async url => {
    const response = await fetch(url, { method: 'HEAD', cache: 'no-store', signal: timeout });
    if (!response.ok) throw new Error('Headers unavailable');
    return response.headers;
  };

  const check = async (id, getHeaders, verify) => {
    setStatus(id, 'checking', 'Checking…');
    try {
      const passed = verify(await getHeaders);
      setStatus(id, passed ? 'pass' : 'review', passed ? 'Verified' : 'Needs review');
    } catch {
      setStatus(id, 'review', 'Unavailable');
    }
  };

  const hosting = headersFor(location.pathname);
  await Promise.all([
    ...workerUrls.map((url, index) => check(index === 0 ? 'editing' : 'rendering', headersFor(url), headers => {
      const sources = connectionSources(headers.get('content-security-policy') ?? '');
      return /javascript/.test(headers.get('content-type') ?? '') && sources.length === 1 && sources[0] === "'none'";
    })),
    check('frames', hosting, headers => headers.get('x-frame-options') === 'DENY'),
    check('permissions', hosting, headers => {
      const policy = headers.get('permissions-policy') ?? '';
      return ['camera=(self)', 'microphone=()', 'geolocation=()'].every(rule => policy.includes(rule));
    }),
    check('referrer', hosting, headers => headers.get('referrer-policy') === 'no-referrer'),
  ]);
}
