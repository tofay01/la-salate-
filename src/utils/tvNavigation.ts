import { useEffect } from 'react';

type Direction = 'up' | 'down' | 'left' | 'right';

function getFocusableElements(): HTMLElement[] {
  const modalRoot = document.querySelector('[data-tv-modal="true"]') as HTMLElement | null;
  const scope: ParentNode = modalRoot ?? document;
  const nodes = Array.from(
    scope.querySelectorAll<HTMLElement>('[data-tv-focusable="true"]')
  );

  return nodes.filter((el) => {
    if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });
}

function findNextElement(current: HTMLElement, dir: Direction, candidates: HTMLElement[]): HTMLElement | null {
  const cur = current.getBoundingClientRect();
  const cx = cur.left + cur.width / 2;
  const cy = cur.top + cur.height / 2;

  let best: HTMLElement | null = null;
  let bestScore = Infinity;

  for (const el of candidates) {
    if (el === current) continue;
    const r = el.getBoundingClientRect();
    const tx = r.left + r.width / 2;
    const ty = r.top + r.height / 2;

    const dx = tx - cx;
    const dy = ty - cy;

    let isInDirection = false;
    let primary = 0;
    let secondary = 0;

    switch (dir) {
      case 'left':
        isInDirection = dx < -8;
        primary = -dx;
        secondary = Math.abs(dy);
        break;
      case 'right':
        isInDirection = dx > 8;
        primary = dx;
        secondary = Math.abs(dy);
        break;
      case 'up':
        isInDirection = dy < -8;
        primary = -dy;
        secondary = Math.abs(dx);
        break;
      case 'down':
        isInDirection = dy > 8;
        primary = dy;
        secondary = Math.abs(dx);
        break;
    }

    if (!isInDirection) continue;

    // Weight perpendicular alignment strongly so D-pad stays in intuitive rows/columns
    const score = primary + secondary * 2.2;
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }

  return best;
}

export function useTvRemoteNavigation(options: {
  onBack?: () => void;
  enabled?: boolean;
}) {
  const { onBack, enabled = true } = options;

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTextInput =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');

      // Allow typing normally in search inputs unless pressing Up/Down/Escape
      if (isTextInput) {
        const inputType = (target as HTMLInputElement).type;
        if (inputType !== 'range' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          return;
        }
        if (inputType === 'range' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          return;
        }
      }

      if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'BrowserBack') {
        if (isTextInput && e.key === 'Backspace') return;
        if (onBack) {
          e.preventDefault();
          onBack();
        }
        return;
      }

      let dir: Direction | null = null;
      if (e.key === 'ArrowUp') dir = 'up';
      else if (e.key === 'ArrowDown') dir = 'down';
      else if (e.key === 'ArrowLeft') dir = 'left';
      else if (e.key === 'ArrowRight') dir = 'right';

      if (!dir) return;

      const candidates = getFocusableElements();
      if (candidates.length === 0) return;

      const active = document.activeElement as HTMLElement | null;
      const current = active && candidates.includes(active) ? active : null;

      if (!current) {
        e.preventDefault();
        candidates[0].focus({ preventScroll: false });
        return;
      }

      const next = findNextElement(current, dir, candidates);
      if (next) {
        e.preventDefault();
        next.focus({ preventScroll: false });
        next.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, onBack]);
}
