import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { icons, iconMarkup } from '../../icons.js';
import './OnboardingTour.css';

function Icon({ svg }) {
  return <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: iconMarkup(svg) }} />;
}

const TOUR_STEPS = [
  {
    id: 'welcome',
    target: null,
    title: 'Welcome to docSpace',
    content: 'Your private, local-first PDF toolkit. Everything runs in your browser — no uploads, no tracking.',
    position: 'center',
    showSkip: true,
  },
  {
    id: 'tool-rail',
    target: '[data-mode="merge"]',
    title: 'Choose a Tool',
    content: 'Click any tool in the sidebar to get started. Merge, split, organize, scan, sign, and more.',
    position: 'right',
  },
  {
    id: 'find-tool',
    target: '#find-tool',
    title: 'Find Any Tool Instantly',
    content: 'Press ⌘K (Ctrl+K) to search tools by name, action, or file type.',
    position: 'bottom',
  },
  {
    id: 'drop-zone',
    target: '#drop',
    title: 'Drop Your Files',
    content: 'Drag PDFs here, or click "Choose PDFs". Files never leave your device.',
    position: 'top',
  },
  {
    id: 'page-grid',
    target: '#page-grid',
    title: 'Organize Visually',
    content: 'Reorder pages by dragging, rotate with ↻, or remove with ×. Works in Organize, Split, and Export.',
    position: 'left',
  },
  {
    id: 'process-btn',
    target: '#process',
    title: 'Process Locally',
    content: 'Click the action button to process entirely in your browser. Watch the progress ring for real-time feedback.',
    position: 'top',
  },
  {
    id: 'save-options',
    target: '#save-options',
    title: 'Save & Continue',
    content: 'Download, pick a folder, or share. Use "Continue with this PDF" to chain tools without re-uploading.',
    position: 'left',
  },
  {
    id: 'privacy-audit',
    target: '#nav-privacy-audit',
    title: 'Verify Privacy Yourself',
    content: 'Open Privacy Audit to see live CSP verification, worker isolation tests, and security headers — all in real time.',
    position: 'bottom',
  },
  {
    id: 'complete',
    target: null,
    title: 'You\'re Ready!',
    content: 'Start with any tool. Press ⌘/ anytime for keyboard shortcuts. Enjoy private document processing.',
    position: 'center',
    showSkip: false,
    isLast: true,
  },
];

export function OnboardingTour({ isOpen, onClose, onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const spotlightRef = useRef(null);
  const tooltipRef = useRef(null);
  const previousFocus = useRef(null);

  const step = TOUR_STEPS[currentStep];
  const isFirst = currentStep === 0;
  const isLast = currentStep === TOUR_STEPS.length - 1;

  useEffect(() => {
    if (isOpen) {
      previousFocus.current = document.activeElement;
      setCurrentStep(0);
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
      if (e.key === 'ArrowRight' && !isLast) nextStep();
      if (e.key === 'ArrowLeft' && !isFirst) prevStep();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isFirst, isLast, onClose]);

  useEffect(() => {
    if (!step.target) return;
    const targetEl = document.querySelector(step.target);
    if (!targetEl) return;

    const rect = targetEl.getBoundingClientRect();
    const spotlight = spotlightRef.current;
    if (!spotlight) return;

    const padding = 12;
    const borderRadius = 10;

    // Position spotlight
    spotlight.style.setProperty('--spotlight-x', `${rect.left - padding}px`);
    spotlight.style.setProperty('--spotlight-y', `${rect.top - padding}px`);
    spotlight.style.setProperty('--spotlight-w', `${rect.width + padding * 2}px`);
    spotlight.style.setProperty('--spotlight-h', `${rect.height + padding * 2}px`);
    spotlight.style.setProperty('--spotlight-r', `${borderRadius}px`);

    // Scroll target into view if needed
    targetEl.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
  }, [currentStep, step]);

  const nextStep = () => {
    if (isLast) {
      onComplete();
      onClose();
    } else {
      setCurrentStep(s => s + 1);
    }
  };

  const prevStep = () => {
    setCurrentStep(s => s - 1);
  };

  const skipTour = () => {
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="tour-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={skipTour}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-desc"
      >
        {/* Spotlight layer */}
        <motion.div
          ref={spotlightRef}
          className="tour-spotlight"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            '--spotlight-x': '0px',
            '--spotlight-y': '0px',
            '--spotlight-w': '0px',
            '--spotlight-h': '0px',
            '--spotlight-r': '0px',
          }}
        />

        {/* Tooltip */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            ref={tooltipRef}
            className="tour-tooltip"
            initial={{ opacity: 0, scale: 0.95, y: isFirst ? 0 : 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            role="document"
          >
            <header className="tour-tooltip-header">
              <span className="tour-step-indicator">
                {isFirst || isLast ? '' : `${currentStep} / ${TOUR_STEPS.length - 2}`}
              </span>
              {step.showSkip && (
                <button className="tour-skip" onClick={skipTour}>Skip</button>
              )}
            </header>

            <div className="tour-tooltip-body">
              <h3 id="tour-title" className="tour-title">{step.title}</h3>
              <p id="tour-desc" className="tour-content">{step.content}</p>
            </div>

            <footer className="tour-tooltip-footer">
              {!isFirst && (
                <button className="tour-btn outline" onClick={prevStep} disabled={isFirst}>
                  <Icon svg={icons.chevronLeft} /> Back
                </button>
              )}
              <div className="tour-progress" role="progressbar" aria-valuenow={currentStep + 1} aria-valuemin={1} aria-valuemax={TOUR_STEPS.length}>
                {TOUR_STEPS.map((_, i) => (
                  <span
                    key={i}
                    className={`tour-dot ${i === currentStep ? 'active' : ''} ${i < currentStep ? 'complete' : ''}`}
                  />
                ))}
              </div>
              {isLast ? (
                <button className="tour-btn primary" onClick={() => { onComplete(); onClose(); }}>
                  Get Started <Icon svg={icons.arrowRight} />
                </button>
              ) : (
                <button className="tour-btn primary" onClick={nextStep}>
                  Next <Icon svg={icons.chevronRight} />
                </button>
              )}
            </footer>
          </motion.div>
        </AnimatePresence>

        {/* Pulse indicator on target */}
        {step.target && (
          <motion.div
            className="tour-pulse"
            style={{
              '--pulse-target': step.target,
            }}
            animate={{ scale: [1, 1.1, 1], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
      </motion.div>
    </AnimatePresence>
  );
}

export function mountOnboardingTour(containerEl, getIsOpen, onClose, onComplete) {
  let root = null;

  function render() {
    if (!root) {
      root = createRoot(containerEl);
    }
    flushSync(() => {
      root.render(
        <OnboardingTour isOpen={getIsOpen()} onClose={onClose} onComplete={onComplete} />
      );
    });
  }

  return { render };
}

import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';