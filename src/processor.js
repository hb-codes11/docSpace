import { combine, openPdf, pageSelection } from './pdf.js';
import { MAX_BYTES, MAX_PAGES } from './limits.js';

function postProgress(phase, progress) {
  self.postMessage({ type: 'progress', phase, progress });
}

self.onmessage = async ({ data: { files, mode, selection, separate, pageEdits, lines, stampOptions, signatureDataUrl, signOptions } }) => {
  try {
    postProgress('preparing', 5);
    if (files.reduce((size, file) => size + file.size, 0) > MAX_BYTES) {
      throw new Error('Choose files totaling 100 MB or less.');
    }
    if (['images', 'scan', 'docx'].includes(mode)) {
      postProgress('preparing', 15);
      const { imagesToPdf, textToPdf } = await import('./convert.js');
      postProgress('rendering', 30);
      const bytes = mode === 'docx' ? await textToPdf(lines) : await imagesToPdf(files, { fitA4: mode === 'scan' });
      postProgress('rendering', 70);
      self.postMessage({ blob: new Blob([bytes], { type: 'application/pdf' }), filename: ({ scan: 'scan.pdf', images: 'images.pdf', docx: 'document.pdf' })[mode] });
      return;
    }
    const groups = [];
    let pageCount = 0;
    postProgress('preparing', 20);
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const bytes = await file.arrayBuffer();
      const pdf = await openPdf(bytes);
      pageCount += pdf.getPageCount();
      if (pageCount > MAX_PAGES) throw new Error('Choose files totaling 500 pages or less.');
      groups.push({ pdf });
      postProgress('preparing', 20 + Math.round((i + 1) / files.length * 30));
    }

    if (mode === 'watermark' || mode === 'numbers') {
      postProgress('rendering', 55);
      const { stampPdf } = await import('./stamp.js');
      const bytes = await stampPdf(groups[0].pdf, mode, stampOptions, selection);
      postProgress('rendering', 85);
      self.postMessage({ blob: new Blob([bytes], { type: 'application/pdf' }), filename: mode === 'watermark' ? 'watermarked.pdf' : 'numbered.pdf' });
      return;
    }

    if (mode === 'sign') {
      postProgress('rendering', 55);
      const { signPdf } = await import('./protect.js');
      const pageIndex = Number(signOptions?.page ?? 1) - 1;
      const position = signOptions?.position ?? 'bottom-right';
      const bytes = await signPdf(groups[0].pdf, signatureDataUrl, pageIndex, position);
      postProgress('rendering', 85);
      self.postMessage({ blob: new Blob([bytes], { type: 'application/pdf' }), filename: 'signed.pdf' });
      return;
    }

    if (mode === 'sanitize') {
      postProgress('rendering', 55);
      const { sanitizePdf } = await import('./protect.js');
      const bytes = await sanitizePdf(groups[0].pdf);
      postProgress('rendering', 85);
      self.postMessage({ blob: new Blob([bytes], { type: 'application/pdf' }), filename: 'sanitized.pdf' });
      return;
    }

    if (mode === 'split') {
      postProgress('rendering', 55);
      const pages = pageSelection(selection || `1-${pageCount}`, pageCount);
      if (separate) {
        const { zipPages } = await import('./zip.js');
        const blob = await zipPages(groups[0].pdf, pages);
        postProgress('rendering', 85);
        self.postMessage({ blob, filename: 'split-pages.zip' });
        return;
      }
      groups[0].pages = pages;
    }

    if (mode === 'organize') {
      postProgress('rendering', 55);
      if (!pageEdits.length) throw new Error('Keep at least one page.');
      groups[0].pages = pageEdits.map(page => page.index);
      groups[0].rotations = Object.fromEntries(pageEdits.map(page => [page.index, page.turn]));
    }
    postProgress('rendering', 65);
    const bytes = await combine(groups);
    postProgress('finalizing', 90);
    const blob = new Blob([bytes], { type: 'application/pdf' });
    self.postMessage({ blob, filename: ({ merge: 'merged.pdf', split: 'extracted.pdf', organize: 'organized.pdf' })[mode] });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'Processing failed.' });
  }
};
