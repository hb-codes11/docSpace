import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { icons, iconMarkup } from '../../icons.js';
import './KeyboardShortcuts.css';

function Icon({ svg }) {
  return <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: iconMarkup(svg) }} />;
}

const SHORTCUTS = [
  { category: 'Navigation', items: [
    { keys: ['⌘', 'K'], description: 'Open tool finder' },
    { keys: ['⌘', '/'], description: 'Show keyboard shortcuts' },
    { keys: ['Esc'], description: 'Close dialog / Cancel operation' },
  ]},
  { category: 'File Operations', items: [
    { keys: ['⌘', 'O'], description: 'Open file picker' },
    { keys: ['⌘', 'S'], description: 'Save / Download result' },
    { keys: ['⌘', 'Shift', 'S'], description: 'Save as… (file picker)' },
  ]},
  { category: 'Tool Actions', items: [
    { keys: ['Enter'], description: 'Start processing (when files selected)' },
    { keys: ['⌘', 'Enter'], description: 'Process and continue to next tool' },
    { keys: ['⌘', 'R'], description: 'Reload current tool' },
  ]},
  { category: 'Page Grid (Organize/Split)', items: [
    { keys: ['←', '→'], description: 'Navigate pages' },
    { keys: ['↑', '↓'], description: 'Select page' },
    { keys: ['Space'], description: 'Toggle page selection' },
    { keys: ['R'], description: 'Rotate selected page 90°' },
    { keys: ['Delete'], description: 'Remove selected page' },
    { keys: ['⌘', 'A'], description: 'Select all pages' },
    { keys: ['⌘', 'Shift', 'A'], description: 'Deselect all pages' },
  ]},
  { category: 'Scan Editor', items: [
    { keys: ['1-4'], description: 'Focus corner (1=TL, 2=TR, 3=BR, 4=BL)' },
    { keys: ['Arrow keys'], description: 'Move focused corner' },
    { keys: ['R'], description: 'Rotate preview 90°' },
    { keys: ['Enter'], description: 'Apply edits' },
    { keys: ['Esc'], description: 'Cancel editing' },
  ]},
  { category: 'Signature Pad', items: [
    { keys: ['Drag'], description: 'Draw signature' },
    { keys: ['C'], description: 'Clear signature pad' },
  ]},
  { category: 'Accessibility', items: [
    { keys: ['Tab'], description: 'Navigate interactive elements' },
    { keys: ['Shift', 'Tab'], description: 'Navigate backwards' },
    { keys: ['Space', 'Enter'], description: 'Activate buttons/links' },
  ]},
];

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

function formatKeys(keys) {
  return keys.map(k => {
    if (k === '⌘') return isMac ? '⌘' : 'Ctrl';
    if (k === 'Shift') return '⇧';
    if (k === 'Enter') return '↵';
    if (k === 'Esc') return 'Esc';
    if (k === 'Space') return 'Space';
    if (k === 'Delete') return 'Del';
    return k;
  }).join(isMac ? '' : '+');
}

export function KeyboardShortcuts({ isOpen, onClose }) {
  const dialogRef = useRef(null);
  const previousFocus = useRef(null);

  useEffect(() => {
    if (isOpen) {
      previousFocus.current = document.activeElement;
      dialogRef.current?.focus({ preventScroll: true });
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      previousFocus.current?.focus({ preventScroll: true });
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="shortcuts-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
      >
        <motion.div
          ref={dialogRef}
          className="shortcuts-dialog"
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          onClick={(e) => e.stopPropagation()}
          tabIndex={-1}
        >
          <header className="shortcuts-header">
            <h2 id="shortcuts-title">Keyboard Shortcuts</h2>
            <button
              className="shortcuts-close"
              onClick={onClose}
              aria-label="Close shortcuts"
            >
              <Icon svg={icons.x} />
            </button>
          </header>

          <div className="shortcuts-content">
            {SHORTCUTS.map(({ category, items }) => (
              <section key={category} className="shortcuts-section">
                <h3 className="shortcuts-category">{category}</h3>
                <ul className="shortcuts-list">
                  {items.map(({ keys, description }) => (
                    <li key={description} className="shortcut-item">
                      <kbd className="shortcut-keys">{formatKeys(keys)}</kbd>
                      <span className="shortcut-desc">{description}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <footer className="shortcuts-footer">
            <p className="shortcuts-hint">
              <Icon svg={icons.info} /> Press <kbd>Esc</kbd> to close, or click outside
            </p>
          </footer>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export function mountKeyboardShortcuts(containerEl, getIsOpen, onClose) {
  let root = null;

  function render() {
    if (!root) {
      root = createRoot(containerEl);
    }
    flushSync(() => {
      root.render(
        <KeyboardShortcuts isOpen={getIsOpen()} onClose={onClose} />
      );
    });
  }

  return { render };
}

// Need to import these
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';