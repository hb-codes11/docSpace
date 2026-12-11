import React, { useEffect, useRef, useState } from 'react';
import { motion, animate, useReducedMotion } from 'motion/react';

import './ProgressRing.css';

const PHASES = [
  { id: 'queued', label: 'Queued', icon: 'clock' },
  { id: 'preparing', label: 'Preparing', icon: 'loader' },
  { id: 'rendering', label: 'Rendering', icon: 'cpu' },
  { id: 'finalizing', label: 'Finalizing', icon: 'check-circle' },
  { id: 'ready', label: 'Ready', icon: 'check' },
];

const ICONS = {
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  loader: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>',
  cpu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9h6M9 12h6M9 15h6"/></svg>',
  'check-circle': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>',
};

export function ProgressRing({
  phase = 'queued',
  progress = 0,
  size = 120,
  strokeWidth = 6,
  showPhases = true,
  showPercentage = true,
  className = '',
}) {
  const svgRef = useRef(null);
  const [displayProgress, setDisplayProgress] = useState(0);
  const reducedMotion = useReducedMotion();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // Animate progress
  useEffect(() => {
    if (reducedMotion) {
      setDisplayProgress(progress);
      return;
    }
    const animation = animate(displayProgress, progress, {
      duration: 0.5,
      ease: 'easeOut',
      onUpdate: setDisplayProgress,
    });
    return () => animation.stop();
  }, [progress, reducedMotion]);

  // Phase colors
  const phaseColors = {
    queued: 'var(--muted)',
    preparing: 'var(--accent)',
    rendering: 'var(--accent)',
    finalizing: 'var(--accent)',
    ready: 'var(--success)',
  };

  const currentColor = phaseColors[phase] || 'var(--accent)';
  const phaseIndex = PHASES.findIndex(p => p.id === phase);

  const dashOffset = circumference - (displayProgress / 100) * circumference;

  return (
    <div className={`progress-ring ${className}`} style={{ '--pr-size': `${size}px`, '--pr-stroke': `${strokeWidth}px` }}>
      <svg ref={svgRef} width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Progress: ${Math.round(displayProgress)}%`}>
        {/* Background track */}
        <circle
          className="progress-ring__track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--line)"
          strokeWidth={strokeWidth}
        />

        {/* Progress ring */}
        <motion.circle
          className="progress-ring__progress"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={currentColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transformOrigin: `${size / 2}px ${size / 2}px`,
            transform: 'rotate(-90deg)',
          }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />

        {/* Phase indicator dot */}
        {phase !== 'ready' && (
          <motion.circle
            className="progress-ring__phase-dot"
            cx={size / 2}
            cy={size / 2 - radius - strokeWidth / 2}
            r={strokeWidth / 2 + 2}
            fill={currentColor}
            animate={{
              rotate: [0, 360],
              scale: [1, 1.2, 1],
            }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          />
        )}

        {/* Center icon */}
        <g className="progress-ring__center" transform={`translate(${size / 2}, ${size / 2})`}>
          <motion.span
            className="progress-ring__icon"
            dangerouslySetInnerHTML={{ __html: ICONS[PHASES[phaseIndex]?.icon || 'clock'] }}
            animate={{
              scale: phase === 'ready' ? [0, 1.2, 1] : 1,
              rotate: phase === 'rendering' ? 360 : 0,
            }}
            transition={{
              duration: phase === 'ready' ? 0.4 : phase === 'rendering' ? 1 : 0,
              repeat: phase === 'rendering' ? Infinity : 0,
              ease: phase === 'rendering' ? 'linear' : 'easeOut',
            }}
            style={{
              color: currentColor,
              width: size * 0.3,
              height: size * 0.3,
            }}
          />
        </g>
      </svg>

      {showPercentage && (
        <div className="progress-ring__percentage" style={{ color: currentColor }}>
          {Math.round(displayProgress)}%
        </div>
      )}

      {showPhases && (
        <div className="progress-ring__phases" role="list" aria-label="Processing phases">
          {PHASES.map((p, i) => (
            <div
              key={p.id}
              className={`progress-ring__phase ${i < phaseIndex ? 'complete' : ''} ${p.id === phase ? 'current' : ''} ${i > phaseIndex ? 'pending' : ''}`}
              role="listitem"
              style={{
                '--phase-color': i <= phaseIndex ? currentColor : 'var(--muted)',
              }}
            >
              <span className="progress-ring__phase-dot" />
              <span className="progress-ring__phase-label">{p.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Hook for driving progress from worker messages
export function useProgressRing() {
  const [phase, setPhase] = useState('queued');
  const [progress, setProgress] = useState(0);

  const phaseProgressMap = {
    queued: { phase: 'queued', progress: 0 },
    preparing: { phase: 'preparing', progress: 15 },
    rendering: { phase: 'rendering', progress: 50 },
    finalizing: { phase: 'finalizing', progress: 85 },
    ready: { phase: 'ready', progress: 100 },
  };

  const updateFromMessage = (message) => {
    if (message.type === 'progress') {
      const { phase: newPhase, progress: newProgress } = message;
      if (newPhase) setPhase(newPhase);
      if (typeof newProgress === 'number') setProgress(newProgress);
    } else if (message.error) {
      setPhase('queued');
      setProgress(0);
    } else if (message.blob) {
      setPhase('ready');
      setProgress(100);
    }
  };

  const reset = () => {
    setPhase('queued');
    setProgress(0);
  };

  return { phase, progress, updateFromMessage, reset };
}

export default ProgressRing;
