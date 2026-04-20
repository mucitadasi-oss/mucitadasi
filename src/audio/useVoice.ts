import { useCallback, useEffect, useRef, useState } from 'react';
import { Audio, type AVPlaybackSource } from 'expo-av';

import { currentLocale } from '@/i18n';
import { resolveVoice, type VoiceKey } from './manifest';

/**
 * Plays the localized voice clip for a given key and reports whether the mascot
 * should be in its "speaking" state. Falls back silently when no clip is registered
 * so the app works before real VO is recorded.
 */
export function useVoice() {
  const soundRef = useRef<Audio.Sound | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const lastKeyRef = useRef<VoiceKey | null>(null);

  const unload = useCallback(async () => {
    const s = soundRef.current;
    soundRef.current = null;
    if (s) {
      try { await s.unloadAsync(); } catch {}
    }
  }, []);

  const play = useCallback(async (key: VoiceKey) => {
    lastKeyRef.current = key;
    await unload();
    const source: AVPlaybackSource = resolveVoice(currentLocale(), key);
    try {
      const { sound } = await Audio.Sound.createAsync(source, { shouldPlay: true });
      soundRef.current = sound;
      setSpeaking(true);
      sound.setOnPlaybackStatusUpdate((status) => {
        if (!status.isLoaded) return;
        if (status.didJustFinish) {
          setSpeaking(false);
          unload();
        }
      });
    } catch {
      setSpeaking(false);
    }
  }, [unload]);

  const replay = useCallback(() => {
    if (lastKeyRef.current) void play(lastKeyRef.current);
  }, [play]);

  useEffect(() => () => { void unload(); }, [unload]);

  return { play, replay, speaking };
}
