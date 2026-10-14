'use client';
import { useRef, useEffect, useCallback } from 'react';

/** Original mechanical camera accents, gated by the intro's explicit opt-in. */
export function useSound() {
  const audio = useRef<AudioContext | null>(null);
  const noise = useRef<AudioBuffer | null>(null);
  const enabled = useRef(false);
  const lastScroll = useRef(-1);
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  const setEnabled = useCallback(async (value: boolean) => {
    value = value && !window.matchMedia('(max-width: 600px)').matches;
    enabled.current = value;
    if (value) {
      audio.current ??= new AudioContext();
      await audio.current.resume();
    } else {
      await audio.current?.suspend();
    }
  }, []);
  const play = useCallback((kind: 'click' | 'scroll' = 'click') => {
    const context = audio.current;
    if (
      !enabled.current ||
      !context ||
      context.state !== 'running' ||
      window.matchMedia('(max-width: 600px)').matches
    )
      return;
    const now = context.currentTime;
    if (kind === 'scroll' && now - lastScroll.current < 0.055) return;
    if (kind === 'scroll') lastScroll.current = now;
    if (!noise.current) {
      const buffer = context.createBuffer(1, context.sampleRate * 0.25, context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      noise.current = buffer;
    }
    // Two shutter curtains; a shorter, quieter toothed-wheel click while scrolling.
    const bursts =
      kind === 'click'
        ? [
            { offset: 0, duration: 0.028, frequency: 2700, volume: 0.085 },
            { offset: 0.038, duration: 0.035, frequency: 2200, volume: 0.045 },
          ]
        : [{ offset: 0, duration: 0.018, frequency: 2800, volume: 0.055 }];
    bursts.forEach(({ offset, duration, frequency, volume }) => {
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      source.buffer = noise.current;
      filter.type = 'bandpass';
      filter.frequency.value = frequency;
      filter.Q.value = 0.65;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(context.destination);
      const t = now + offset;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(volume, t + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      source.start(t);
      source.stop(t + duration);
      source.onended = () => {
        source.disconnect();
        filter.disconnect();
        gain.disconnect();
      };
    });
  }, []);
  const scroll = useCallback(() => play('scroll'), [play]);
  return { setEnabled, play, scroll };
}
