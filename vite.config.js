import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';

const publicFiles = [
  '/manifest.webmanifest',
  '/icons/docspace.svg',
  '/icons/apple-touch-icon.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable.png',
];

function previewAssetPolicy() {
  return {
    name: 'docspace-preview-asset-policy',
    configurePreviewServer(server) {
      const { root, build } = server.config;
      const headers = readFileSync(resolve(root, build.outDir, '_headers'), 'utf8');
      const policy = headers.split(/\r?\n\r?\n/).find(rule => rule.split(/\r?\n/, 1)[0] === '/assets/*')
        ?.match(/^\s*Content-Security-Policy:\s*(.+)$/m)?.[1];
      if (!policy) throw new Error('The deployed asset policy is missing.');
      server.middlewares.use('/assets', (_request, response, next) => {
        response.setHeader('Content-Security-Policy', policy);
        next();
      });
    },
  };
}

function offlineApp() {
  return {
    name: 'docspace-offline',
    apply: 'build',
    generateBundle(_, bundle) {
      const template = readFileSync(new URL('./src/service-worker.js', import.meta.url), 'utf8');
      const files = Object.keys(bundle).sort().map(file => '/' + file);
      const hash = createHash('sha256').update(template);
      hash.update(readFileSync(new URL('./index.html', import.meta.url)));
      hash.update(readFileSync(new URL('./public/_headers', import.meta.url)));
      for (const path of files) {
        const item = bundle[path.slice(1)];
        hash.update(path).update(item.type === 'chunk' ? item.code : item.source);
      }
      for (const path of publicFiles) {
        hash.update(readFileSync(new URL('./public' + path, import.meta.url)));
      }
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: template
          .replace('__BUILD_ID__', JSON.stringify(hash.digest('hex').slice(0, 16)))
          .replace('__APP_FILES__', JSON.stringify([...new Set(['/index.html', ...files, ...publicFiles])])),
      });
    },
  };
}

function sriPlugin() {
  // Only run on Netlify (NETLIFY=true is set in Netlify build environment)
  const isNetlify = process.env.NETLIFY === 'true';

  if (!isNetlify) {
    return { name: 'docspace-sri-noop', apply: 'build', generateBundle() {} };
  }

  let integrityMap = {};

  return {
    name: 'docspace-sri',
    apply: 'build',
    generateBundle(_, bundle) {
      for (const [fileName, asset] of Object.entries(bundle)) {
        if (asset.type === 'asset' || asset.type === 'chunk') {
          const source = asset.type === 'chunk' ? asset.code : asset.source;
          const hash = createHash('sha384').update(source).digest('base64');
          integrityMap[fileName] = `sha384-${hash}`;
        }
      }
      this.emitFile({
        type: 'asset',
        fileName: 'integrity.json',
        source: JSON.stringify(integrityMap, null, 2),
      });
    },
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return html
          .replace(/<script type="module" ([^>]*?)src="\/assets\/([^"]+)"([^>]*?)>/g, (match, beforeSrc, fileName, afterSrc) => {
            const integrity = integrityMap['assets/' + fileName];
            if (!integrity) return match;
            const cleanBefore = beforeSrc.replace(/\s+(integrity|crossorigin)="[^"]*"/g, '');
            const cleanAfter = afterSrc.replace(/\s+(integrity|crossorigin)="[^"]*"/g, '');
            return `<script type="module" ${cleanBefore}src="/assets/${fileName}"${cleanAfter} integrity="${integrity}" crossorigin="anonymous">`;
          })
          .replace(/<link rel="stylesheet" ([^>]*?)href="\/assets\/([^"]+)"([^>]*?)>/g, (match, beforeHref, fileName, afterHref) => {
            const integrity = integrityMap['assets/' + fileName];
            if (!integrity) return match;
            const cleanBefore = beforeHref.replace(/\s+(integrity|crossorigin)="[^"]*"/g, '');
            const cleanAfter = afterHref.replace(/\s+(integrity|crossorigin)="[^"]*"/g, '');
            return `<link rel="stylesheet" ${cleanBefore}href="/assets/${fileName}"${cleanAfter} integrity="${integrity}" crossorigin="anonymous">`;
          });
      },
    },
  };
}

function browserPolicy(mode) {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (key && !/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) {
    throw new Error('VITE_SUPABASE_PUBLISHABLE_KEY must contain a Supabase publishable key.');
  }
  let accountOrigin = '';
  if (env.VITE_SUPABASE_URL && key) {
    const url = new URL(env.VITE_SUPABASE_URL);
    if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
      throw new Error('VITE_SUPABASE_URL must be an HTTPS project origin.');
    }
    accountOrigin = ' ' + url.origin;
  }

  // CSP - allow inline event handlers via unsafe-hashes
  const connectSrc = accountOrigin
    ? "connect-src 'self'" + accountOrigin
    : "connect-src 'self' https:";

  const csp = [
    "default-src 'none'",
    "script-src 'self' 'unsafe-hashes'",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' blob: data:",
    "media-src 'self' blob:",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    connectSrc,
    "base-uri 'none'",
    "form-action 'none'",
    "object-src 'none'",
  ].join('; ');

  return {
    name: 'docspace-browser-policy',
    apply: 'build',
    transformIndexHtml: {
      order: 'pre',
      handler() {
        return [{
          tag: 'meta',
          attrs: {
            'http-equiv': 'Content-Security-Policy',
            content: csp,
          },
          injectTo: 'head-prepend',
        }];
      },
    },
  };
}

export default defineConfig(({ command, mode }) => ({
  plugins: command === 'build' 
    ? [browserPolicy(mode), offlineApp(), sriPlugin(), copyHeaders()] 
    : [previewAssetPolicy()],
  worker: { format: 'es' },
  build: {
    target: 'es2022',
    rolldownOptions: {
      onwarn(warning, warn) {
        if (warning.code === 'MODULE_LEVEL_DIRECTIVE' && warning.message.includes('use client')) return;
        warn(warning);
      },
    },
  },
}));

function copyHeaders() {
  return {
    name: 'docspace-copy-headers',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: '_headers',
        source: readFileSync(resolve(process.cwd(), 'public/_headers'), 'utf8'),
      });
    },
  };
}
