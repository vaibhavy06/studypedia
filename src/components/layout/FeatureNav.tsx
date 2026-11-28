import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useStudy } from '../../store/StudyContext';
import { NAV_ITEMS } from './Sidebar';

export const FeatureNav: React.FC = () => {
  const { activePage, setActivePage } = useStudy();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateArrows = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateArrows();
    window.addEventListener('resize', updateArrows);
    return () => window.removeEventListener('resize', updateArrows);
  }, []);

  // Keep the active pill visible when the route changes
  useEffect(() => {
    const el = scrollRef.current;
    const active = el?.querySelector<HTMLElement>('[data-active="true"]');
    active?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [activePage]);

  const scrollBy = (dir: 1 | -1) => {
    scrollRef.current?.scrollBy({ left: dir * 220, behavior: 'smooth' });
  };

  return (
    <div
      className="sticky top-16 z-20 -mx-4 lg:-mx-8 px-4 lg:px-8 py-2"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-app) 88%, transparent)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
      }}
    >
      <div className="relative max-w-7xl mx-auto">
        {/* Left fade + control */}
        {canScrollLeft && (
          <>
            <div
              aria-hidden
              className="hidden lg:block absolute left-0 top-0 bottom-0 w-10 z-10 pointer-events-none"
              style={{ background: 'linear-gradient(to right, var(--bg-app), transparent)' }}
            />
            <button
              onClick={() => scrollBy(-1)}
              aria-label="Scroll features left"
              className="ios-icon-btn hidden lg:flex absolute left-1 top-1/2 -translate-y-1/2 z-20 !min-w-[36px] !min-h-[36px] !rounded-full shadow-md"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Scrollable pill track */}
        <div
          ref={scrollRef}
          onScroll={updateArrows}
          role="navigation"
          aria-label="Feature navigation"
          className="flex items-center gap-1.5 overflow-x-auto py-1 feature-nav-track"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                data-active={active}
                onClick={() => setActivePage(item.id)}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all duration-200"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: active ? '#ffffff' : 'var(--text-secondary)',
                  border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-soft)'}`,
                  boxShadow: active ? '0 4px 14px color-mix(in srgb, var(--accent-primary) 35%, transparent)' : '0 1px 2px rgba(0,0,0,0.04)',
                }}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={2} />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Right fade + control */}
        {canScrollRight && (
          <>
            <div
              aria-hidden
              className="hidden lg:block absolute right-0 top-0 bottom-0 w-10 z-10 pointer-events-none"
              style={{ background: 'linear-gradient(to left, var(--bg-app), transparent)' }}
            />
            <button
              onClick={() => scrollBy(1)}
              aria-label="Scroll features right"
              className="ios-icon-btn hidden lg:flex absolute right-1 top-1/2 -translate-y-1/2 z-20 !min-w-[36px] !min-h-[36px] !rounded-full shadow-md"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};
