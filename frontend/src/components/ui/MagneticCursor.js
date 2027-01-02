import { useEffect } from 'react';
import { Platform } from 'react-native';

/**
 * Auge-inspired smooth magnetic cursor for desktop web browsers only.
 * Renders a crisp center dot + smoothly lagging outer halo that expands
 * when hovering interactive buttons, links, rings, or feature cards.
 * Automatically disabled on touch screens and native mobile apps.
 */
export default function MagneticCursor({ isDark = true }) {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined' || typeof document === 'undefined') {
      return undefined;
    }

    const canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return undefined;

    const ring = document.createElement('div');
    const dot = document.createElement('div');

    Object.assign(ring.style, {
      position: 'fixed',
      top: '0',
      left: '0',
      width: '34px',
      height: '34px',
      borderRadius: '999px',
      border: `1.5px solid ${isDark ? 'rgba(167, 139, 250, 0.8)' : 'rgba(109, 40, 217, 0.65)'}`,
      backgroundColor: isDark ? 'rgba(139, 92, 246, 0.08)' : 'rgba(139, 92, 246, 0.06)',
      pointerEvents: 'none',
      zIndex: '99999',
      transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%) scale(1)',
      transition: 'width 200ms cubic-bezier(0.22,1,0.36,1), height 200ms cubic-bezier(0.22,1,0.36,1), border-color 180ms ease, background-color 180ms ease, opacity 180ms ease',
      opacity: '0',
      willChange: 'transform',
    });

    Object.assign(dot.style, {
      position: 'fixed',
      top: '0',
      left: '0',
      width: '6px',
      height: '6px',
      borderRadius: '999px',
      backgroundColor: '#F43F5E',
      pointerEvents: 'none',
      zIndex: '100000',
      transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%)',
      transition: 'opacity 180ms ease, transform 120ms ease',
      opacity: '0',
      willChange: 'transform',
    });

    document.body.appendChild(ring);
    document.body.appendChild(dot);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let hovered = false;
    let visible = false;
    let rafId = null;

    const isInteractive = (el) => {
      if (!el || !el.closest) return false;
      return Boolean(
        el.closest(
          'button, a, [role="button"], [tabindex="0"], .flayra-card-hover, .flayra-btn-hover, .flayra-ring-item, .flayra-nav-item'
        )
      );
    };

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        ring.style.opacity = '1';
        dot.style.opacity = '1';
      }
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;

      const nextHover = isInteractive(e.target);
      if (nextHover !== hovered) {
        hovered = nextHover;
        ring.style.width = hovered ? '58px' : '34px';
        ring.style.height = hovered ? '58px' : '34px';
        ring.style.borderColor = hovered
          ? '#F43F5E'
          : isDark
            ? 'rgba(167, 139, 250, 0.8)'
            : 'rgba(109, 40, 217, 0.65)';
        ring.style.backgroundColor = hovered
          ? 'rgba(244, 63, 94, 0.12)'
          : isDark
            ? 'rgba(139, 92, 246, 0.08)'
            : 'rgba(139, 92, 246, 0.06)';
      }
    };

    const onDown = () => {
      ring.style.width = '28px';
      ring.style.height = '28px';
    };

    const onUp = () => {
      ring.style.width = hovered ? '58px' : '34px';
      ring.style.height = hovered ? '58px' : '34px';
    };

    const onLeave = () => {
      visible = false;
      ring.style.opacity = '0';
      dot.style.opacity = '0';
    };

    const loop = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      rafId = window.requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });
    window.addEventListener('mouseup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
      ring.remove();
      dot.remove();
    };
  }, [isDark]);

  return null;
}
