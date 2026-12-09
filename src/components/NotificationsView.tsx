import React, { useRef, useState } from 'react';
import {
  Bell,
  Music,
  Play,
  Square,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import {
  AppSettings,
  AudioSlot,
  PrayerKey,
  ResolvedLanguage,
  StoredAudioMeta,
} from '../types';
import { formatFileSize } from '../utils/audioStorage';

interface NotificationsViewProps {
  lang: ResolvedLanguage;
  settings: AppSettings;
  audioMeta: Partial<Record<AudioSlot, StoredAudioMeta>>;
  isPreviewPlaying: AudioSlot | null;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onUploadAudio: (slot: AudioSlot, file: File) => Promise<void>;
  onDeleteAudio: (slot: AudioSlot) => Promise<void>;
  onTogglePreviewAudio: (slot: AudioSlot) => void;
  onTriggerTestAdhan: () => void;
  onTriggerTestFajrAdhan: () => void;
}

const PRAYER_LIST: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  lang,
  settings,
  audioMeta,
  isPreviewPlaying,
  onUpdateSettings,
  onUploadAudio,
  onDeleteAudio,
  onTogglePreviewAudio,
  onTriggerTestAdhan,
  onTriggerTestFajrAdhan,
}) => {
  const regularInputRef = useRef<HTMLInputElement | null>(null);
  const fajrInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );

  const pack = TRANSLATIONS[lang];
  const t = pack.notifications;

  const handleFileChange = async (slot: AudioSlot, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      setUploadStatus(t.invalidAudio);
      return;
    }
    try {
      await onUploadAudio(slot, file);
      setUploadStatus(slot === 'fajr' ? t.savedFajr(file.name) : t.savedRegular(file.name));
    } catch {
      setUploadStatus(t.saveError);
    } finally {
      e.target.value = '';
    }
  };

  const handleRequestNotifications = async () => {
    if (!('Notification' in window)) {
      setNotifPermission('unsupported');
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    if (perm === 'granted') {
      onUpdateSettings({ enableNotifications: true });
    }
  };

  const togglePrayerAlert = (key: PrayerKey) => {
    onUpdateSettings({
      alerts: {
        ...settings.alerts,
        [key]: !settings.alerts[key],
      },
    });
  };

  const renderAudioSlotCard = (
    slot: AudioSlot,
    title: string,
    subtitle: string,
    inputRef: React.RefObject<HTMLInputElement | null>
  ) => {
    const meta = audioMeta[slot];
    const playing = isPreviewPlaying === slot;

    return (
      <div className="rounded-2xl border-2 border-[#F3D478]/85 bg-[#051E19]/80 p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-bold text-base sm:text-lg text-[#F8E4A0] flex items-center gap-2">
              <Music className="w-4 h-4 text-[#D4AF37]" />
              <span>{title}</span>
            </h3>
            <p className="text-xs text-[#A8C0B8] mt-1">{subtitle}</p>
          </div>
        </div>

        <div className="rounded-xl border-2 border-[#F3D478]/45 bg-[#092E26] px-3.5 py-3 text-xs sm:text-sm">
          {meta ? (
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-semibold text-[#F6F2E7] truncate">{meta.name}</div>
                <div className="text-xs text-[#A8C0B8] tabular-nums mt-0.5">
                  {formatFileSize(meta.size)} · {t.savedLocally}
                </div>
              </div>
            </div>
          ) : slot === 'fajr' ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[#F8E4A0] font-medium">{t.builtinFajrReady}</div>
              <span className="rounded-lg border border-[#F3D478]/65 bg-[#0D3E33] px-2.5 py-0.5 text-[11px] font-bold text-[#F3D478]">
                {t.builtinFajrBadge}
              </span>
            </div>
          ) : slot === 'regular' ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[#F8E4A0] font-medium">{t.builtinRegularReady}</div>
              <span className="rounded-lg border border-[#F3D478]/65 bg-[#0D3E33] px-2.5 py-0.5 text-[11px] font-bold text-[#F3D478]">
                {t.builtinRegularBadge}
              </span>
            </div>
          ) : (
            <div className="text-[#B7C9C3]">{t.noFileSelected}</div>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={(e) => handleFileChange(slot, e)}
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            data-tv-focusable="true"
            onClick={() => inputRef.current?.click()}
            className="min-h-[44px] px-4 py-2 rounded-xl border-2 border-[#FFF1B8] bg-gradient-to-l from-[#F3D478] to-[#C89B3C] text-[#051E19] font-bold text-xs sm:text-sm flex items-center gap-2 hover:brightness-105 transition-all cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{meta ? t.changeFile : t.addFromDevice}</span>
          </button>

          <button
            type="button"
            data-tv-focusable="true"
            onClick={() => onTogglePreviewAudio(slot)}
            className="min-h-[44px] px-4 py-2 rounded-xl border-2 border-[#F3D478] bg-[#0A352C] text-[#F6F2E7] text-xs sm:text-sm font-medium flex items-center gap-2 hover:border-[#FFF1B8] transition-colors cursor-pointer"
          >
            {playing ? <Square className="w-4 h-4 text-[#F3D478]" /> : <Play className="w-4 h-4 text-[#F3D478]" />}
            <span>{playing ? t.stopPreview : t.listen}</span>
          </button>

          {meta && (
            <button
              type="button"
              data-tv-focusable="true"
              onClick={() => onDeleteAudio(slot)}
              className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl border-2 border-[#F3D478] bg-red-950/45 text-red-200 text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:border-[#FFF1B8] transition-colors cursor-pointer"
              aria-label={t.deleteBtn}
            >
              <Trash2 className="w-4 h-4" />
              <span>{t.deleteBtn}</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-5">
      <div className="rounded-3xl border-2 border-[#F3D478] bg-[#072720]/85 backdrop-blur-md p-5 sm:p-7 space-y-5 shadow-[0_0_20px_rgba(243,212,120,0.18)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D4AF37]/25 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#F8E4A0] flex items-center gap-2.5">
              <Volume2 className="w-6 h-6 text-[#D4AF37]" />
              <span>{t.title}</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#B7C9C3] mt-1">{t.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              data-tv-focusable="true"
              onClick={onTriggerTestFajrAdhan}
              className="min-h-[46px] px-4 py-2.5 rounded-xl border-2 border-[#FFF1B8] bg-gradient-to-l from-[#F3D478] to-[#C89B3C] text-[#051E19] text-sm font-bold flex items-center gap-2 hover:brightness-105 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>{t.testFajrAdhan}</span>
            </button>

            <button
              type="button"
              data-tv-focusable="true"
              onClick={onTriggerTestAdhan}
              className="min-h-[46px] px-5 py-2.5 rounded-xl border-2 border-[#F3D478] bg-[#D4AF37]/15 text-[#F8E4A0] text-sm font-bold flex items-center gap-2 hover:bg-[#D4AF37]/25 hover:border-[#FFF1B8] transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>{t.testAdhan}</span>
            </button>
          </div>
        </div>

        {uploadStatus && (
          <div className="rounded-xl border-2 border-[#F3D478]/75 bg-[#0D3E33] px-4 py-2.5 text-sm text-[#F8E4A0]">
            {uploadStatus}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderAudioSlotCard('regular', t.regularTitle, t.regularSubtitle, regularInputRef)}
          {renderAudioSlotCard('fajr', t.fajrTitle, t.fajrSubtitle, fajrInputRef)}
        </div>

        <div className="rounded-2xl border-2 border-[#F3D478]/85 bg-[#051E19]/75 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <Volume2 className="w-5 h-5 text-[#F3D478] shrink-0" />
            <div className="flex-1 max-w-sm">
              <div className="flex items-center justify-between text-xs sm:text-sm text-[#F6F2E7] mb-1">
                <span>{t.volumeLabel}</span>
                <span className="tabular-nums text-[#F3D478]">
                  {Math.round(settings.adhanVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                data-tv-focusable="true"
                min={0}
                max={1}
                step={0.05}
                value={settings.adhanVolume}
                onChange={(e) => onUpdateSettings({ adhanVolume: Number(e.target.value) })}
                className="w-full accent-[#D4AF37] cursor-pointer"
                aria-label={t.volumeLabel}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              data-tv-focusable="true"
              onClick={() => onUpdateSettings({ enableSound: !settings.enableSound })}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border-2 transition-colors cursor-pointer ${
                settings.enableSound
                  ? 'border-[#FFF1B8] bg-[#D4AF37]/20 text-[#F8E4A0]'
                  : 'border-[#F3D478]/75 bg-[#092C24] text-[#A8C0B8] hover:border-[#FFF1B8]'
              }`}
            >
              {settings.enableSound ? t.soundEnabled : t.soundDisabled}
            </button>

            <button
              type="button"
              data-tv-focusable="true"
              onClick={() =>
                onUpdateSettings({ showAdhanDuaOverlay: !settings.showAdhanDuaOverlay })
              }
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border-2 transition-colors cursor-pointer ${
                settings.showAdhanDuaOverlay
                  ? 'border-[#FFF1B8] bg-[#D4AF37]/20 text-[#F8E4A0]'
                  : 'border-[#F3D478]/75 bg-[#092C24] text-[#A8C0B8] hover:border-[#FFF1B8]'
              }`}
            >
              {settings.showAdhanDuaOverlay ? t.showDuaYes : t.showDuaNo}
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border-2 border-[#F3D478] bg-[#072720]/85 backdrop-blur-md p-5 sm:p-7 space-y-4 shadow-[0_0_20px_rgba(243,212,120,0.18)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#D4AF37]/15 pb-4">
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-[#D4AF37]" />
            <h3 className="text-lg font-bold text-[#F6F2E7]">{t.alertsHeading}</h3>
          </div>

          {notifPermission !== 'unsupported' && (
            <button
              type="button"
              data-tv-focusable="true"
              onClick={handleRequestNotifications}
              className="min-h-[44px] px-4 py-2 rounded-xl border-2 border-[#F3D478] bg-[#0A342B] text-xs sm:text-sm text-[#F3D478] hover:border-[#FFF1B8] transition-colors cursor-pointer"
            >
              {notifPermission === 'granted' ? t.notifGranted : t.enableBrowserNotif}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {PRAYER_LIST.map((key) => {
            const active = settings.alerts[key];
            return (
              <button
                key={key}
                type="button"
                data-tv-focusable="true"
                onClick={() => togglePrayerAlert(key)}
                className={`min-h-[56px] rounded-2xl border-2 p-3 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                  active
                    ? 'border-[#FFF1B8] bg-gradient-to-b from-[#D4AF37]/25 to-[#0A352C] text-[#F8E4A0] shadow-[0_0_12px_rgba(243,212,120,0.28)]'
                    : 'border-[#F3D478]/75 bg-[#051E19]/70 text-[#8CA8A0] hover:border-[#FFF1B8]'
                }`}
              >
                <span className="font-bold text-sm">{pack.prayers[key]}</span>
                <span className="text-xs">{active ? t.alertOn : t.alertOff}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
