import React, { useMemo } from 'react';
import { DAILY_DUAS, DAILY_HADITHS } from '../data/islamicContent';
import { TRANSLATIONS } from '../i18n/translations';
import { ResolvedLanguage } from '../types';

interface BottomTickerProps {
  lang: ResolvedLanguage;
  isScreensaver?: boolean;
}

interface TickerEntry {
  kind: 'hadith' | 'dua';
  text: string;
  source: string;
}

export const BottomTicker: React.FC<BottomTickerProps> = ({ lang, isScreensaver = false }) => {
  const t = TRANSLATIONS[lang].ticker;

  const entries = useMemo<TickerEntry[]>(() => {
    const merged: TickerEntry[] = [];
    const maxLen = Math.max(DAILY_HADITHS.length, DAILY_DUAS.length);
    for (let i = 0; i < maxLen; i += 1) {
      if (i < DAILY_DUAS.length) {
        merged.push({
          kind: 'dua',
          text: DAILY_DUAS[i].text,
          source: DAILY_DUAS[i].source,
        });
      }
      if (i < DAILY_HADITHS.length) {
        merged.push({
          kind: 'hadith',
          text: DAILY_HADITHS[i].text,
          source: DAILY_HADITHS[i].narratorAndSource,
        });
      }
    }
    return merged;
  }, []);

  const renderGroup = (suffix: string) => (
    <div className="flex items-center shrink-0">
      {entries.map((item, idx) => (
        <div
          key={`${suffix}-${idx}`}
          className="inline-flex items-center gap-2.5 px-4 whitespace-nowrap"
          dir="rtl"
        >
          <span
            className={`px-2 py-0.5 rounded-md border text-[11px] font-bold shrink-0 ${
              item.kind === 'dua'
                ? 'border-[#F3D478] bg-[#D4AF37]/25 text-[#FFF1B8]'
                : 'border-[#F3D478]/80 bg-[#0A352C] text-[#F3D478]'
            }`}
          >
            {item.kind === 'dua' ? t.duaTag : t.hadithTag}
          </span>

          <span className="ticker-bar-text leading-snug">
            {item.kind === 'hadith' ? `«${item.text}»` : item.text}
          </span>

          <span className="text-[11px] sm:text-xs text-[#D4AF37]/90 shrink-0">({item.source})</span>

          <span className="text-[#F3D478] px-2 shrink-0" aria-hidden="true">
            ✦
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div
      className={`fixed ${
        isScreensaver ? 'bottom-0' : 'bottom-16'
      } left-0 right-0 z-20 tv:static tv:z-20 shrink-0 w-full border-t-2 border-[#F3D478] ticker-bar-surface backdrop-blur-md shadow-[0_-4px_20px_rgba(243,212,120,0.18)]`}
      aria-label={`${t.duaTag} & ${t.hadithTag}`}
    >
      <div className="islamic-ticker-viewport overflow-hidden w-full min-h-[38px] sm:min-h-[42px] py-1 flex items-center" dir="ltr">
        <div className="islamic-ticker-track">
          {renderGroup('a')}
          {renderGroup('b')}
        </div>
      </div>
    </div>
  );
};
