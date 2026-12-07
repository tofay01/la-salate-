import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Pause,
  Play,
  Search,
  SkipBack,
  SkipForward,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { QURAN_RECITERS, QURAN_SURAHS } from '../data/quranSurahs';
import { TRANSLATIONS } from '../i18n/translations';
import { AppSettings, ResolvedLanguage, StoredAudioMeta } from '../types';
import { formatFileSize } from '../utils/audioStorage';

interface QuranModalProps {
  isOpen: boolean;
  lang: ResolvedLanguage;
  settings: AppSettings;
  isPlaying: boolean;
  isLoading: boolean;
  errorMsg: string | null;
  localQuranMeta?: StoredAudioMeta;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onTogglePlay: () => void;
  onPrevSurah: () => void;
  onNextSurah: () => void;
  onSelectSurah: (surahNumber: number) => void;
  onUploadLocalQuran: (file: File) => Promise<void>;
  onDeleteLocalQuran: () => Promise<void>;
  onClose: () => void;
}

export const QuranModal: React.FC<QuranModalProps> = ({
  isOpen,
  lang,
  settings,
  isPlaying,
  isLoading,
  errorMsg,
  localQuranMeta,
  onUpdateSettings,
  onTogglePlay,
  onPrevSurah,
  onNextSurah,
  onSelectSurah,
  onUploadLocalQuran,
  onDeleteLocalQuran,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const t = TRANSLATIONS[lang].quran;
  const isRtl = lang === 'ar';

  const currentSurah =
    QURAN_SURAHS.find((s) => s.number === settings.quranSurahNumber) ?? QURAN_SURAHS[0];

  const filteredSurahs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return QURAN_SURAHS;
    return QURAN_SURAHS.filter(
      (s) =>
        s.nameAr.includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        String(s.number) === q
    );
  }, [query]);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      setUploadMsg(TRANSLATIONS[lang].notifications.invalidAudio);
      return;
    }
    try {
      await onUploadLocalQuran(file);
      setUploadMsg(t.localSaved(file.name));
    } catch {
      setUploadMsg(TRANSLATIONS[lang].notifications.saveError);
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      data-tv-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={t.modalTitle}
    >
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl border-2 border-[#F3D478] bg-[#072720] shadow-[0_0_30px_rgba(243,212,120,0.22)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#D4AF37]/20 bg-[#051D18]">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-[#F3D478]" />
            <h2 className="text-lg sm:text-xl font-bold text-[#F6F2E7]">{t.modalTitle}</h2>
          </div>
          <button
            type="button"
            data-tv-focusable="true"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl border-2 border-[#F3D478] bg-[#0A352C] text-[#F6F2E7] hover:border-[#FFF1B8] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Player Controls & Auto-play on Screensaver Toggle */}
        <div className="p-4 sm:p-5 space-y-4 border-b border-[#D4AF37]/15">
          <div className="rounded-2xl border-2 border-[#F3D478] bg-gradient-to-b from-[#0A352C] to-[#051E19] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs text-[#D4AF37]">
                {localQuranMeta ? t.playingLocalLabel : t.nowReciting}
              </div>
              <div className="text-lg sm:text-xl font-bold text-[#F8E4A0] mt-0.5">
                {localQuranMeta
                  ? localQuranMeta.name
                  : isRtl
                  ? `سورة ${currentSurah.nameAr}`
                  : `${currentSurah.number}. ${currentSurah.nameEn}`}
              </div>
              {isLoading && <div className="text-xs text-[#B7C9C3] mt-0.5">{t.loadingAudio}</div>}
              {errorMsg && <div className="text-xs text-amber-300 mt-0.5">{errorMsg}</div>}
            </div>

            <div className="flex items-center gap-2">
              {!localQuranMeta && (
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={onPrevSurah}
                  className="min-h-[44px] min-w-[44px] rounded-xl border-2 border-[#F3D478] bg-[#051E19] text-[#F3D478] hover:border-[#FFF1B8] flex items-center justify-center cursor-pointer"
                  aria-label={t.prevSurah}
                >
                  {isRtl ? <SkipForward className="w-4 h-4" /> : <SkipBack className="w-4 h-4" />}
                </button>
              )}

              <button
                type="button"
                data-tv-focusable="true"
                onClick={onTogglePlay}
                className="min-h-[46px] px-5 py-2 rounded-xl border-2 border-[#FFF1B8] bg-gradient-to-l from-[#F3D478] to-[#C89B3C] text-[#051E19] font-bold text-sm flex items-center gap-2 hover:brightness-105 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isPlaying ? t.pause : t.play}</span>
              </button>

              {!localQuranMeta && (
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={onNextSurah}
                  className="min-h-[44px] min-w-[44px] rounded-xl border-2 border-[#F3D478] bg-[#051E19] text-[#F3D478] hover:border-[#FFF1B8] flex items-center justify-center cursor-pointer"
                  aria-label={t.nextSurah}
                >
                  {isRtl ? <SkipBack className="w-4 h-4" /> : <SkipForward className="w-4 h-4" />}
                </button>
              )}
            </div>
          </div>

          {/* Auto-play on Screensaver + Volume */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              data-tv-focusable="true"
              onClick={() =>
                onUpdateSettings({
                  quranAutoPlayOnScreensaver: !settings.quranAutoPlayOnScreensaver,
                })
              }
              className={`min-h-[52px] rounded-2xl border-2 px-4 py-2.5 flex items-center justify-between text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                settings.quranAutoPlayOnScreensaver
                  ? 'border-[#FFF1B8] bg-[#D4AF37]/20 text-[#F8E4A0]'
                  : 'border-[#F3D478]/75 bg-[#051E19]/80 text-[#A8C0B8] hover:border-[#FFF1B8]'
              }`}
            >
              <span>{t.autoPlayToggle}</span>
              <span>{settings.quranAutoPlayOnScreensaver ? t.onLabel : t.offLabel}</span>
            </button>

            <div className="rounded-2xl border-2 border-[#F3D478]/85 bg-[#051E19]/80 px-4 py-2.5 flex items-center gap-3">
              <Volume2 className="w-4 h-4 text-[#F3D478] shrink-0" />
              <div className="flex-1">
                <div className="flex items-center justify-between text-xs text-[#F6F2E7] mb-0.5">
                  <span>{t.volumeLabel}</span>
                  <span className="tabular-nums text-[#F3D478]">
                    {Math.round(settings.quranVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.quranVolume}
                  onChange={(e) => onUpdateSettings({ quranVolume: Number(e.target.value) })}
                  className="w-full accent-[#D4AF37] cursor-pointer"
                  aria-label={t.volumeLabel}
                />
              </div>
            </div>
          </div>

          {/* Local Quran Audio Upload (Optional offline recitation) */}
          <div className="rounded-2xl border-2 border-[#F3D478]/75 bg-[#051E19]/65 px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
            <div className="text-xs text-[#B7C9C3]">
              {localQuranMeta
                ? `${localQuranMeta.name} (${formatFileSize(localQuranMeta.size)})`
                : t.localHint}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-tv-focusable="true"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border-2 border-[#F3D478] bg-[#0A342B] text-[#F3D478] text-xs font-bold flex items-center gap-1.5 hover:border-[#FFF1B8] cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{localQuranMeta ? t.changeLocal : t.uploadLocal}</span>
              </button>
              {localQuranMeta && (
                <button
                  type="button"
                  data-tv-focusable="true"
                  onClick={onDeleteLocalQuran}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl border-2 border-[#F3D478] bg-red-950/40 text-red-200 text-xs flex items-center gap-1 hover:border-[#FFF1B8] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.removeLocal}</span>
                </button>
              )}
            </div>
          </div>

          {uploadMsg && (
            <div className="rounded-xl border-2 border-[#F3D478]/85 bg-[#0D3E33] px-3.5 py-2 text-xs text-[#F8E4A0]">
              {uploadMsg}
            </div>
          )}

          {/* Reciter Selection */}
          {!localQuranMeta && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#B7C9C3]">{t.reciterLabel}</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {QURAN_RECITERS.map((rec) => {
                  const selected = settings.quranReciterId === rec.id;
                  const recName =
                    lang === 'ar' ? rec.nameAr : lang === 'fr' ? rec.nameFr : rec.nameEn;
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      data-tv-focusable="true"
                      onClick={() => onUpdateSettings({ quranReciterId: rec.id })}
                      className={`min-h-[42px] px-3 py-1.5 rounded-xl border-2 text-xs font-bold transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#FFF1B8] bg-[#D4AF37]/25 text-[#F8E4A0]'
                          : 'border-[#F3D478]/75 bg-[#051E19]/75 text-[#B7C9C3] hover:border-[#FFF1B8]'
                      }`}
                    >
                      {recName}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Surah Search */}
          {!localQuranMeta && (
            <div className="relative">
              <Search
                className={`w-4 h-4 text-[#A9893C] absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                  isRtl ? 'right-3.5' : 'left-3.5'
                }`}
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchSurah}
                  className={`w-full min-h-[44px] rounded-xl border-2 border-[#F3D478]/65 bg-[#051E19] text-sm text-[#F6F2E7] placeholder:text-[#89A39B] focus:outline-none focus:border-[#FFF1B8] ${
                    isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'
                  }`}
                />
              </div>
            )}
          </div>

          {/* 114 Surahs Grid */}
          {!localQuranMeta && (
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {filteredSurahs.map((surah) => {
                const selected = settings.quranSurahNumber === surah.number;
                return (
                  <button
                    key={surah.number}
                    type="button"
                    data-tv-focusable="true"
                    onClick={() => onSelectSurah(surah.number)}
                    className={`min-h-[48px] rounded-xl border-2 px-3 py-2 flex items-center justify-between gap-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      selected
                        ? 'border-[#FFF1B8] bg-gradient-to-l from-[#D4AF37]/25 to-[#0B392F] text-[#F8E4A0]'
                        : 'border-[#F3D478]/70 bg-[#0A3128]/65 text-[#F6F2E7] hover:border-[#FFF1B8]'
                    }`}
                  >
                  <span className="truncate">
                    {isRtl ? surah.nameAr : surah.nameEn}
                  </span>
                  <span className="text-[11px] text-[#D4AF37] tabular-nums shrink-0">
                    {surah.number}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
