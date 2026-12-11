import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { MotionConfig } from 'motion/react';
import { ProgressRing } from './ProgressRing.jsx';

let root = null;
let container = null;

export function mountProgressRing(containerEl) {
  container = containerEl;
  root = createRoot(container);
}

export function updateProgressRing(phase, progress) {
  if (!root || !container) return;
  container.hidden = false;
  flushSync(() => {
    root.render(
      <MotionConfig reducedMotion="user">
        <ProgressRing
          phase={phase}
          progress={progress}
          size={100}
          strokeWidth={5}
          showPhases={true}
          showPercentage={true}
        />
      </MotionConfig>
    );
  });
}

export function hideProgressRing() {
  if (container) container.hidden = true;
}

export function unmountProgressRing() {
  if (root) {
    root.unmount();
    root = null;
    container = null;
  }
}