import type { LocaleCode } from '@/i18n';

export type VoiceKey =
  | 'greeting'
  | 'lang.en'
  | 'lang.tr'
  | 'lang.id'
  | 'lang.zh'
  | 'lang.hi'
  | 'module.numbers'
  | 'module.colors'
  | 'module.animals'
  | 'module.directions'
  | 'module.flags'
  | 'game.countThem'
  | 'game.howMany'
  | 'game.great'
  | 'game.amazing'
  | 'game.star'
  | 'stub.soon';

type LocaleManifest = Partial<Record<VoiceKey, number>>;

/**
 * Map each voice key to a bundled mp3 via require().
 * Placeholder silent clips ship so the app runs even before real VO lands.
 * Drop real recordings at assets/audio/<lang>/<key>.mp3 to replace them.
 */
const byLocale: Record<LocaleCode, LocaleManifest> = {
  en: {},
  tr: {},
  id: {},
  zh: {},
  hi: {},
};

function placeholder(): number {
  return require('../../assets/audio/silence.mp3');
}

export function resolveVoice(locale: LocaleCode, key: VoiceKey): number {
  return byLocale[locale]?.[key] ?? placeholder();
}
