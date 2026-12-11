import { tools, defaultToolId, getToolBySlugOrId } from './tools-data.js';

export function getInitialRoute() {
  const hash = location.hash.replace(/^#\/?/, '');
  const path = location.pathname.replace(/^\/|\/$/g, '');
  if (hash === 'privacy-audit') return 'privacy-audit';
  const hashTool = getToolBySlugOrId(hash);
  if (hashTool) return hashTool.id;
  if (path === 'privacy-audit') return 'privacy-audit';
  return getToolBySlugOrId(path)?.id ?? defaultToolId;
}

export function syncUrlAndMetadata(toolId, navigate = false) {
  if (toolId === 'privacy-audit') {
    document.title = 'Privacy Audit — docSpace';
    document.querySelector('meta[name="description"]').content = 'See the browser and hosting protections active on docSpace.';
    if (navigate) {
      const target = new URL('/', location.origin);
      target.hash = '/privacy-audit';
      if (target.href !== location.href) history.pushState(null, '', target);
    }
    return;
  }
  const tool = tools[toolId];
  document.title = tool.seoTitle || tool.title + ' — docSpace';
  document.querySelector('meta[name="description"]').content = tool.seoDescription || tool.hint;
  if (navigate) {
    const target = new URL('/', location.origin);
    target.hash = toolId === defaultToolId ? '' : '/' + tool.slug;
    if (target.href !== location.href) history.pushState(null, '', target);
  }
}
