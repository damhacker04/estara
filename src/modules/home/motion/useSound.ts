'use client';
import { useRef, useEffect } from 'react';

/** Original synthesized accents. No audio is played before an explicit opt-in. */
export function useSound() {
  const audio = useRef<AudioContext | null>(null);
  const enabled = useRef(false);
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  const setEnabled = (value: boolean) => {
    enabled.current = value;
    if (value) {
      audio.current ??= new AudioContext();
      void audio.current.resume();
    } else {
      void audio.current?.suspend();
    }
  };
  const play = (kind: 'click' | 'transition' = 'click') => {
    const context = audio.current;
    if (!enabled.current || !context) return;
    const oscillator = context.createOscillator(),
      gain = context.createGain();
    oscillator.connect(gain);
    gain.connect(context.destination);
    const t = context.currentTime,
      duration = kind === 'click' ? 0.09 : 0.5;
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(kind === 'click' ? 640 : 180, t);
    oscillator.frequency.exponentialRampToValueAtTime(70, t + duration);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.035, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    oscillator.start(t);
    oscillator.stop(t + duration);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
  };
  return { setEnabled, play };
}
