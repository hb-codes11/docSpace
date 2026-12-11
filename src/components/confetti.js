export function celebrate(anchor) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { left, top, width } = anchor.getBoundingClientRect();
  const burst = document.createElement('div');
  burst.className = 'result-confetti';
  burst.setAttribute('aria-hidden', 'true');
  burst.style.left = Math.round(left + width / 2) + 'px';
  burst.style.top = Math.round(top) + 'px';
  document.body.append(burst);

  const colors = ['var(--accent)', 'var(--success)', '#bc6a19', '#a960ab'];
  const animations = Array.from({ length: 12 }, (_, index) => {
    const piece = document.createElement('span');
    piece.style.background = colors[index % colors.length];
    burst.append(piece);
    const x = (index - 5.5) * 20;
    const y = -35 - Math.random() * 55;
    return piece.animate([
      { transform: 'translate(0, 0)', opacity: 1 },
      { transform: `translate(${x * .6}px, ${y}px) rotate(120deg)`, opacity: 1, offset: .52 },
      { transform: `translate(${x}px, 25px) rotate(230deg)`, opacity: 0 },
    ], { duration: 650, easing: 'ease-out' }).finished;
  });
  Promise.allSettled(animations).then(() => burst.remove());
}
