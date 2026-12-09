import { useEffect } from 'react';

type Direction = 'up' | 'down' | 'left' | 'right';

interface FocusCandidate {
  el: HTMLElement;
  rect: DOMRect;
  cx: number;
  cy: number;
  inSidebar: boolean;
}

function getFocusableCandidates(): FocusCandidate[] {
  const modalRoot = document.querySelector('[data-tv-modal="true"]') as HTMLElement | null;
  const scope: ParentNode = modalRoot ?? document;
  const nodes = Array.from(scope.querySelectorAll<HTMLElement>('[data-tv-focusable="true"]'));

  const result: FocusCandidate[] = [];
  for (const el of nodes) {
    if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') {
      continue;
    }
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      continue;
    }
    result.push({
      el,
      rect,
      cx: rect.left + rect.width / 2,
      cy: rect.top + rect.height / 2,
      inSidebar: !modalRoot && Boolean(el.closest('[data-tv-sidebar="true"]')),
    });
  }
  return result;
}

function isSameVisualRow(a: FocusCandidate, b: FocusCandidate): boolean {
  const overlapY = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
  const minH = Math.min(a.rect.height, b.rect.height);
  return overlapY > Math.min(12, minH * 0.35) || Math.abs(a.cy - b.cy) <= 18;
}

function findNextCandidate(
  current: FocusCandidate,
  dir: Direction,
  candidates: FocusCandidate[],
  hasModal: boolean
): FocusCandidate | null {
  const sameZone = hasModal
    ? candidates.filter((c) => c.el !== current.el)
    : candidates.filter((c) => c.el !== current.el && c.inSidebar === current.inSidebar);

  // 1. Vertical navigation: strictly step to the very next horizontal visual row (no skipping!)
  if (dir === 'down' || dir === 'up') {
    const verticalMatches = sameZone.filter((c) => {
      if (isSameVisualRow(current, c)) return false;
      return dir === 'down' ? c.cy > current.cy + 6 : c.cy < current.cy - 6;
    });

    if (verticalMatches.length === 0) return null;

    // Find the closest row vertically
    const rowAnchor = verticalMatches.reduce((best, item) => {
      if (dir === 'down') {
        return item.rect.top < best.rect.top ? item : best;
      }
      return item.rect.bottom > best.rect.bottom ? item : best;
    });

    const nextRowCandidates = verticalMatches.filter((c) => isSameVisualRow(rowAnchor, c));

    // Inside that exact next row, pick the closest column horizontally
    nextRowCandidates.sort((a, b) => {
      const dxDiff = Math.abs(a.cx - current.cx) - Math.abs(b.cx - current.cx);
      if (Math.abs(dxDiff) > 4) return dxDiff;
      return dir === 'down' ? a.rect.top - b.rect.top : b.rect.bottom - a.rect.bottom;
    });

    return nextRowCandidates[0] ?? null;
  }

  // 2. Horizontal navigation within the same visual row in the same zone
  const sameRowHorizontal = sameZone.filter((c) => {
    if (!isSameVisualRow(current, c)) return false;
    const dx = c.cx - current.cx;
    return dir === 'left' ? dx < -8 : dx > 8;
  });

  if (sameRowHorizontal.length > 0) {
    sameRowHorizontal.sort((a, b) => Math.abs(a.cx - current.cx) - Math.abs(b.cx - current.cx));
    return sameRowHorizontal[0];
  }

  // 3. Cross cleanly between main content and sidebar rail when pressing toward the rail/content
  if (!hasModal) {
    const otherZone = candidates.filter((c) => c.inSidebar !== current.inSidebar);
    if (otherZone.length > 0) {
      const targetSideMatches = otherZone.filter((c) => {
        const dx = c.cx - current.cx;
        return dir === 'left' ? dx < -12 : dx > 12;
      });

      if (targetSideMatches.length > 0) {
        // When entering sidebar from content, prefer the active tab if close, or closest vertically
        const viewportMidMatches = targetSideMatches.filter(
          (c) => c.rect.bottom > 0 && c.rect.top < window.innerHeight
        );
        const pool = viewportMidMatches.length > 0 ? viewportMidMatches : targetSideMatches;
        pool.sort((a, b) => {
          const dyDiff = Math.abs(a.cy - current.cy) - Math.abs(b.cy - current.cy);
          if (Math.abs(dyDiff) > 12) return dyDiff;
          return Math.abs(a.cx - current.cx) - Math.abs(b.cx - current.cx);
        });
        return pool[0];
      }
    }
  }

  return null;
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

      // Allow left/right typing in text inputs or sliding range sliders naturally
      if (isTextInput) {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          return;
        }
      }

      if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'BrowserBack') {
        if (isTextInput && (target as HTMLInputElement).type !== 'range' && e.key === 'Backspace') {
          return;
        }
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

      const candidates = getFocusableCandidates();
      if (candidates.length === 0) return;

      const hasModal = Boolean(document.querySelector('[data-tv-modal="true"]'));
      const active = document.activeElement as HTMLElement | null;
      const current = active ? candidates.find((c) => c.el === active) ?? null : null;

      if (!current) {
        e.preventDefault();
        const first =
          candidates.find((c) => !c.inSidebar && c.rect.top >= 0) ??
          candidates.find((c) => !c.inSidebar) ??
          candidates[0];
        first.el.focus({ preventScroll: true });
        first.el.scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'nearest' });
        return;
      }

      const next = findNextCandidate(current, dir, candidates, hasModal);
      if (next) {
        e.preventDefault();
        next.el.focus({ preventScroll: true });
        if (!next.inSidebar) {
          next.el.scrollIntoView({
            behavior: e.repeat ? 'auto' : 'smooth',
            block: 'nearest',
            inline: 'nearest',
          });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, onBack]);
}
