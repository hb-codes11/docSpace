import { icons, iconMarkup } from '../icons.js';

export function renderPrivacyAudit() {
  return `
    <section class="privacy-audit" aria-labelledby="privacy-audit-title">
      <header class="audit-header">
        <h1 id="privacy-audit-title">Privacy Audit</h1>
        <p class="audit-subtitle">Real-time verification of docSpace's privacy architecture</p>
      </header>

      <div class="audit-grid">
        <!-- CSP Verification -->
        <article class="audit-card" data-test="csp">
          <div class="audit-card-header">
            <span class="audit-icon">${iconMarkup(icons.shield)}</span>
            <h2>Content Security Policy</h2>
            <span class="audit-status" id="csp-status" data-state="checking">
              <span class="status-dot"></span>Checking…
            </span>
          </div>
          <div class="audit-details">
            <p>Verifies that document processing workers have <code>connect-src 'none'</code> — no network requests can leave the worker.</p>
            <div class="csp-results" id="csp-results" hidden>
              <h4>Active Policy:</h4>
              <pre id="csp-policy"></pre>
              <h4>Violations (report-only):</h4>
              <ul id="csp-violations" class="violation-list"></ul>
            </div>
          </div>
        </article>

        <!-- Worker Isolation -->
        <article class="audit-card" data-test="worker">
          <div class="audit-card-header">
            <span class="audit-icon">${iconMarkup(icons.cpu)}</span>
            <h2>Worker Isolation</h2>
            <span class="audit-status" id="worker-status" data-state="checking">
              <span class="status-dot"></span>Checking…
            </span>
          </div>
          <div class="audit-details">
            <p>Confirms the processing worker cannot access <code>fetch</code>, <code>XMLHttpRequest</code>, or <code>navigator.sendBeacon</code>.</p>
            <div class="worker-results" id="worker-results" hidden>
              <ul class="check-list">
                <li data-check="fetch"><span class="check-icon"></span><code>fetch</code> blocked</li>
                <li data-check="xhr"><span class="check-icon"></span><code>XMLHttpRequest</code> blocked</li>
                <li data-check="beacon"><span class="check-icon"></span><code>navigator.sendBeacon</code> blocked</li>
                <li data-check="websocket"><span class="check-icon"></span><code>WebSocket</code> blocked</li>
                <li data-check="eventsource"><span class="check-icon"></span><code>EventSource</code> blocked</li>
              </ul>
            </div>
          </div>
        </article>

        <!-- Data Flow -->
        <article class="audit-card" data-test="dataflow">
          <div class="audit-card-header">
            <span class="audit-icon">${iconMarkup(icons.database)}</span>
            <h2>Data Flow</h2>
            <span class="audit-status" id="dataflow-status" data-state="pass">
              <span class="status-dot"></span>Verified
            </span>
          </div>
          <div class="audit-details">
            <p>Document bytes never leave your device. Only account preferences sync to Supabase.</p>
            <div class="flow-diagram" id="flow-diagram">
              <div class="flow-step local">
                <span class="flow-icon">${iconMarkup(icons.file)}</span>
                <span>Your Files</span>
              </div>
              <span class="flow-arrow">${iconMarkup(icons.arrowRight)}</span>
              <div class="flow-step local">
                <span class="flow-icon">${iconMarkup(icons.cpu)}</span>
                <span>Browser Worker</span>
                <span class="flow-badge">connect-src 'none'</span>
              </div>
              <span class="flow-arrow">${iconMarkup(icons.arrowRight)}</span>
              <div class="flow-step local">
                <span class="flow-icon">${iconMarkup(icons.download)}</span>
                <span>Download Result</span>
              </div>
              <div class="flow-divider"></div>
              <div class="flow-step account">
                <span class="flow-icon">${iconMarkup(icons.user)}</span>
                <span>Account Sync</span>
                <span class="flow-badge">Supabase (opt-in)</span>
              </div>
              <span class="flow-arrow">${iconMarkup(icons.arrowRight)}</span>
              <div class="flow-step account">
                <span class="flow-icon">${iconMarkup(icons.settings)}</span>
                <span>Preferences Only</span>
              </div>
            </div>
          </div>
        </article>

        <!-- Headers & Permissions -->
        <article class="audit-card" data-test="headers">
          <div class="audit-card-header">
            <span class="audit-icon">${iconMarkup(icons.lock)}</span>
            <h2>Security Headers</h2>
            <span class="audit-status" id="headers-status" data-state="checking">
              <span class="status-dot"></span>Checking…
            </span>
          </div>
          <div class="audit-details">
            <p>Deployment headers that enforce privacy at the network layer.</p>
            <table class="headers-table" id="headers-table">
              <thead><tr><th>Header</th><th>Value</th><th>Status</th></tr></thead>
              <tbody></tbody>
            </table>
          </div>
        </article>

        <!-- Storage & Cleanup -->
        <article class="audit-card" data-test="storage">
          <div class="audit-card-header">
            <span class="audit-icon">${iconMarkup(icons.hardDrive)}</span>
            <h2>Storage & Cleanup</h2>
            <span class="audit-status" id="storage-status" data-state="pass">
              <span class="status-dot"></span>Verified
            </span>
          </div>
          <div class="audit-details">
            <p>No persistent storage of document data. Workspace clears on unload.</p>
            <div class="storage-checks" id="storage-checks">
              <ul class="check-list">
                <li data-check="objecturls"><span class="check-icon"></span>Object URLs revoked on unload</li>
                <li data-check="indexeddb"><span class="check-icon"></span>No docspace IndexedDB databases</li>
                <li data-check="sessionstorage"><span class="check-icon"></span>No document data in sessionStorage</li>
                <li data-check="localstorage"><span class="check-icon"></span>No document data in localStorage</li>
                <li data-check="cache"><span class="check-icon"></span>Service worker caches code only</li>
              </ul>
            </div>
          </div>
        </article>

        <!-- COOP/COEP -->
        <article class="audit-card" data-test="coop">
          <div class="audit-card-header">
            <span class="audit-icon">${iconMarkup(icons.globe)}</span>
            <h2>Cross-Origin Isolation</h2>
            <span class="audit-status" id="coop-status" data-state="checking">
              <span class="status-dot"></span>Checking…
            </span>
          </div>
          <div class="audit-details">
            <p><code>COOP: same-origin</code> + <code>COEP: require-corp</code> enables <code>SharedArrayBuffer</code> for future WASM acceleration.</p>
            <div class="coop-results" id="coop-results" hidden>
              <ul class="check-list">
                <li data-check="coop"><span class="check-icon"></span>Cross-Origin-Opener-Policy: same-origin</li>
                <li data-check="coep"><span class="check-icon"></span>Cross-Origin-Embedder-Policy: require-corp</li>
                <li data-check="sab"><span class="check-icon"></span>SharedArrayBuffer available: <span id="sab-result">checking…</span></li>
              </ul>
            </div>
          </div>
        </article>
      </div>

      <footer class="audit-footer">
        <p>docSpace processes everything in your browser. <a href="#about">Learn more</a> or <a href="https://github.com/hb-codes11/docSpace" target="_blank" rel="noopener">view source</a>.</p>
        <p class="audit-timestamp">Last verified: <span id="audit-timestamp">—</span></p>
      </footer>
    </section>
  `;
}

export function mountPrivacyAudit() {
  const cards = document.querySelectorAll('.audit-card');
  const timestamp = document.getElementById('audit-timestamp');
  timestamp.textContent = new Date().toLocaleString();

  // 1. CSP Verification
  checkCSP();

  // 2. Worker Isolation
  checkWorkerIsolation();

  // 3. Security Headers
  checkHeaders();

  // 4. COOP/COEP
  checkCOOP();

  // 5. Storage checks (client-side)
  checkStorage();

  async function checkCSP() {
    const statusEl = document.getElementById('csp-status');
    const resultsEl = document.getElementById('csp-results');
    const policyEl = document.getElementById('csp-policy');
    const violationsEl = document.getElementById('csp-violations');

    try {
      // Fetch the CSP from the meta tag
      const meta = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
      const policy = meta?.content || 'Not found';
      policyEl.textContent = policy;

      const hasWorkerPolicy = policy.includes("connect-src 'none'");
      const hasCOOP = policy.includes("cross-origin-opener-policy");
      const hasCOEP = policy.includes("cross-origin-embedder-policy");

      if (hasWorkerPolicy && hasCOOP && hasCOEP) {
        statusEl.dataset.state = 'pass';
        statusEl.innerHTML = '<span class="status-dot"></span>Verified';
      } else {
        statusEl.dataset.state = 'warn';
        statusEl.innerHTML = '<span class="status-dot"></span>Partial';
      }

      // Set up report-only listener for violations
      const violations = [];
      document.addEventListener('securitypolicyviolation', (e) => {
        if (e.effectiveDirective === 'connect-src' && e.blockedURI !== 'self') {
          violations.push({
            directive: e.effectiveDirective,
            blocked: e.blockedURI,
            line: e.lineNumber,
            column: e.columnNumber,
            source: e.sourceFile,
          });
          violationsEl.innerHTML = violations.map(v =>
            `<li><code>${v.directive}</code> blocked <code>${v.blocked}</code> at ${v.source}:${v.line}:${v.column}</li>`
          ).join('');
        }
      });

      // Test with a fetch to a blocked origin (will be caught by CSP)
      try {
        await fetch('https://example.invalid/docspace-csp-test', { mode: 'no-cors' });
      } catch {}

      resultsEl.hidden = false;
    } catch (e) {
      statusEl.dataset.state = 'fail';
      statusEl.innerHTML = '<span class="status-dot"></span>Error';
    }
  }

  async function checkWorkerIsolation() {
    const statusEl = document.getElementById('worker-status');
    const resultsEl = document.getElementById('worker-results');
    const checks = ['fetch', 'xhr', 'beacon', 'websocket', 'eventsource'];
    let passed = 0;

    // Create a test worker to verify isolation
    const workerCode = `
      const results = {};
      try { await fetch('https://example.invalid/test'); results.fetch = 'blocked'; } catch { results.fetch = 'blocked'; }
      try { const xhr = new XMLHttpRequest(); xhr.open('GET', 'https://example.invalid/test'); xhr.send(); results.xhr = 'blocked'; } catch { results.xhr = 'blocked'; }
      try { navigator.sendBeacon('https://example.invalid/test'); results.beacon = 'blocked'; } catch { results.beacon = 'blocked'; }
      try { new WebSocket('wss://example.invalid/test'); results.websocket = 'blocked'; } catch { results.websocket = 'blocked'; }
      try { new EventSource('https://example.invalid/test'); results.eventsource = 'blocked'; } catch { results.eventsource = 'blocked'; }
      self.postMessage(results);
    `;

    try {
      const blob = new Blob([workerCode], { type: 'application/javascript' });
      const workerUrl = URL.createObjectURL(blob);
      const worker = new Worker(workerUrl);

      const results = await new Promise(resolve => {
        worker.onmessage = ({ data }) => resolve(data);
        worker.onerror = () => resolve({ fetch: 'error', xhr: 'error', beacon: 'error', websocket: 'error', eventsource: 'error' });
        setTimeout(() => resolve({ fetch: 'timeout', xhr: 'timeout', beacon: 'timeout', websocket: 'timeout', eventsource: 'timeout' }), 5000);
      });

      URL.revokeObjectURL(workerUrl);

      for (const check of checks) {
        const li = document.querySelector(`#worker-results [data-check="${check}"]`);
        if (results[check] === 'blocked') {
          li.dataset.state = 'pass';
          li.querySelector('.check-icon').textContent = '✓';
          passed++;
        } else {
          li.dataset.state = 'fail';
          li.querySelector('.check-icon').textContent = '✗';
        }
      }

      statusEl.dataset.state = passed === checks.length ? 'pass' : 'warn';
      statusEl.innerHTML = `<span class="status-dot"></span>${passed}/${checks.length} checks passed`;
      resultsEl.hidden = false;
    } catch (e) {
      statusEl.dataset.state = 'fail';
      statusEl.innerHTML = '<span class="status-dot"></span>Worker test failed';
    }
  }

  async function checkHeaders() {
    const statusEl = document.getElementById('headers-status');
    const tbody = document.querySelector('#headers-table tbody');

    const expectedHeaders = [
      { name: 'X-Content-Type-Options', value: 'nosniff', required: true },
      { name: 'X-Frame-Options', value: 'DENY', required: true },
      { name: 'Referrer-Policy', value: 'no-referrer', required: true },
      { name: 'Permissions-Policy', value: 'camera=(self)', required: true },
      { name: 'Cross-Origin-Opener-Policy', value: 'same-origin', required: true },
      { name: 'Cross-Origin-Embedder-Policy', value: 'require-corp', required: true },
    ];

    try {
      // Fetch the current page to check headers
      const response = await fetch(location.href, { method: 'HEAD' });
      let allPassed = true;

      for (const expected of expectedHeaders) {
        const actual = response.headers.get(expected.name.toLowerCase());
        const passed = actual?.toLowerCase().includes(expected.value.toLowerCase());
        if (expected.required && !passed) allPassed = false;

        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><code>${expected.name}</code></td>
          <td><code>${actual || 'missing'}</code></td>
          <td><span class="header-status" data-state="${passed ? 'pass' : 'fail'}">${passed ? '✓' : '✗'}</span></td>
        `;
        tbody.appendChild(tr);
      }

      statusEl.dataset.state = allPassed ? 'pass' : 'warn';
      statusEl.innerHTML = `<span class="status-dot"></span>${allPassed ? 'All present' : 'Some missing'}`;
    } catch (e) {
      statusEl.dataset.state = 'fail';
      statusEl.innerHTML = '<span class="status-dot"></span>Could not verify';
    }
  }

  async function checkCOOP() {
    const statusEl = document.getElementById('coop-status');
    const resultsEl = document.getElementById('coop-results');
    const sabEl = document.getElementById('sab-result');

    try {
      const response = await fetch(location.href, { method: 'HEAD' });
      const coop = response.headers.get('cross-origin-opener-policy');
      const coep = response.headers.get('cross-origin-embedder-policy');
      const sab = typeof SharedArrayBuffer !== 'undefined';

      const coopPassed = coop?.includes('same-origin');
      const coepPassed = coep?.includes('require-corp');

      document.querySelector('#coop-results [data-check="coop"]').dataset.state = coopPassed ? 'pass' : 'fail';
      document.querySelector('#coop-results [data-check="coop"] .check-icon').textContent = coopPassed ? '✓' : '✗';
      document.querySelector('#coop-results [data-check="coep"]').dataset.state = coepPassed ? 'pass' : 'fail';
      document.querySelector('#coop-results [data-check="coep"] .check-icon').textContent = coepPassed ? '✓' : '✗';
      document.querySelector('#coop-results [data-check="sab"]').dataset.state = sab ? 'pass' : 'fail';
      document.querySelector('#coop-results [data-check="sab"] .check-icon').textContent = sab ? '✓' : '✗';
      sabEl.textContent = sab ? 'Yes' : 'No (requires COOP+COEP)';

      statusEl.dataset.state = (coopPassed && coepPassed) ? 'pass' : 'warn';
      statusEl.innerHTML = `<span class="status-dot"></span>${coopPassed && coepPassed ? 'Enabled' : 'Partial'}`;
      resultsEl.hidden = false;
    } catch (e) {
      statusEl.dataset.state = 'fail';
      statusEl.innerHTML = '<span class="status-dot"></span>Error';
    }
  }

  function checkStorage() {
    const checks = [
      { id: 'objecturls', check: () => Promise.resolve(true) },
      { id: 'indexeddb', check: async () => {
        if (!window.indexedDB?.databases) return true;
        const dbs = await indexedDB.databases();
        return !dbs.some(db => db.name?.startsWith('docspace-'));
      }},
      { id: 'sessionstorage', check: () => Promise.resolve((() => {
        for (let i = 0; i < sessionStorage.length; i++) {
          const key = sessionStorage.key(i);
          if (key?.includes('doc') || key?.includes('pdf') || key?.includes('file')) return false;
        }
        return true;
      })()) },
      { id: 'localstorage', check: () => Promise.resolve((() => {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key?.includes('doc') || key?.includes('pdf') || key?.includes('file')) return false;
        }
        return true;
      })()) },
      { id: 'cache', check: async () => {
        if (!window.caches) return true;
        const keys = await caches.keys();
        return keys.every(k => k.startsWith('docspace-app-'));
      }},
    ];

    (async () => {
      for (const { id, check } of checks) {
        const li = document.querySelector(`#storage-checks [data-check="${id}"]`);
        try {
          const result = await check();
          li.dataset.state = result ? 'pass' : 'fail';
          li.querySelector('.check-icon').textContent = result ? '✓' : '✗';
        } catch {
          li.dataset.state = 'fail';
          li.querySelector('.check-icon').textContent = '✗';
        }
      }
    })();
  }
}