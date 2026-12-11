import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

import './Confetti.css';

const CONFETTI_COLORS = [
  '#235cda', '#a5c0ff', '#34d399', '#22d3ee', '#fbbf24', '#fb7185', '#a78bfa',
];

const SHAPES = ['square', 'circle', 'triangle', 'rect'];

export function ConfettiBurst({ isActive, onComplete, count = 50, origin = { x: 0.5, y: 0.5 } }) {
  const [particles, setParticles] = useState([]);
  const animationRef = useRef(null);

  useEffect(() => {
    if (!isActive) return;

    const newParticles = Array.from({ length: count }, (_, i) => ({
      id: i,
      x: origin.x,
      y: origin.y,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
      size: 6 + Math.random() * 10,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 720,
      velocityX: (Math.random() - 0.5) * 600,
      velocityY: -200 - Math.random() * 400,
      gravity: 800 + Math.random() * 400,
      opacity: 1,
      life: 0,
      maxLife: 1.5 + Math.random() * 1.5,
    }));

    setParticles(newParticles);

    let lastTime = performance.now();
    const animate = (now) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      setParticles(prev => {
        const updated = prev.map(p => ({
          ...p,
          x: p.x + p.velocityX * dt,
          y: p.y + p.velocityY * dt,
          velocityY: p.velocityY + p.gravity * dt,
          rotation: p.rotation + p.rotationSpeed * dt,
          life: p.life + dt,
          opacity: Math.max(0, 1 - p.life / p.maxLife),
        })).filter(p => p.life < p.maxLife && p.opacity > 0);

        if (updated.length === 0) {
          onComplete?.();
          return [];
        }
        return updated;
      });

      if (particles.length > 0) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationRef.current);
  }, [isActive, count, origin, onComplete]);

  if (particles.length === 0) return null;

  return (
    <div className="confetti-container" aria-hidden="true">
      {particles.map(p => (
        <motion.div
          key={p.id}
          className={`confetti-piece confetti-${p.shape}`}
          style={{
            left: `${p.x * 100}%`,
            top: `${p.y * 100}%`,
            width: p.size,
            height: p.size,
            background: p.shape === 'circle' ? 'transparent' : p.color,
            borderColor: p.shape === 'circle' ? p.color : 'transparent',
            transform: `rotate(${p.rotation}deg)`,
            opacity: p.opacity,
          }}
          animate={{}}
        />
      ))}
    </div>
  );
}

export function mountConfetti(containerEl, getIsActive, onComplete) {
  let root = null;

  function render() {
    if (!root) {
      root = createRoot(containerEl);
    }
    flushSync(() => {
      root.render(
        <ConfettiBurst isActive={getIsActive()} onComplete={onComplete} />
      );
    });
  }

  return { render };
}

import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';