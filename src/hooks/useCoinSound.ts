import { useCallback, useRef, useEffect } from 'react';

// Premium coin sound - pre-generated and cached
const COIN_SOUND_PROMPT = "Premium luxury cash register cha-ching sound, satisfying bell-like metallic ring with deep bass impact, high-quality casino slot machine jackpot winning sound effect";

export const useCoinSound = () => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const enabledRef = useRef(true);
  const cachedAudioRef = useRef<string | null>(null);
  const isLoadingRef = useRef(false);
  const prefetchAttemptedRef = useRef(false);

  // Pre-fetch the sound on mount (silent fail)
  useEffect(() => {
    const prefetchSound = async () => {
      if (cachedAudioRef.current || isLoadingRef.current || prefetchAttemptedRef.current) return;
      
      prefetchAttemptedRef.current = true;
      isLoadingRef.current = true;
      
      try {
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-sfx`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
              Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
            },
            body: JSON.stringify({ 
              prompt: COIN_SOUND_PROMPT, 
              duration: 2 
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          if (data.audio) {
            cachedAudioRef.current = data.audio;
            console.log("Coin sound pre-cached successfully");
          }
        } else {
          // API error (401, 500, etc) - silent fail, will use synthetic fallback
          console.log("ElevenLabs unavailable, using synthetic sound");
        }
      } catch {
        // Network error - silent fail, will use synthetic fallback
        console.log("Could not reach ElevenLabs, using synthetic sound");
      } finally {
        isLoadingRef.current = false;
      }
    };

    prefetchSound();
  }, []);

  // Create premium synthetic cha-ching sound with reverb
  const createPremiumChaChingSound = useCallback((audioContext: AudioContext): void => {
    const now = audioContext.currentTime;
    
    // Master output with compression for punch
    const compressor = audioContext.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-20, now);
    compressor.knee.setValueAtTime(10, now);
    compressor.ratio.setValueAtTime(4, now);
    compressor.attack.setValueAtTime(0.003, now);
    compressor.release.setValueAtTime(0.1, now);
    compressor.connect(audioContext.destination);
    
    const masterGain = audioContext.createGain();
    masterGain.gain.setValueAtTime(0.6, now);
    masterGain.connect(compressor);
    
    // Create convolver for subtle reverb
    const convolver = audioContext.createConvolver();
    const reverbLength = audioContext.sampleRate * 0.4;
    const impulse = audioContext.createBuffer(2, reverbLength, audioContext.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const channelData = impulse.getChannelData(channel);
      for (let i = 0; i < reverbLength; i++) {
        channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / reverbLength, 2.5);
      }
    }
    convolver.buffer = impulse;
    
    const wetGain = audioContext.createGain();
    wetGain.gain.setValueAtTime(0.15, now);
    convolver.connect(wetGain);
    wetGain.connect(masterGain);
    
    const dryGain = audioContext.createGain();
    dryGain.gain.setValueAtTime(0.85, now);
    dryGain.connect(masterGain);
    
    const createTone = (
      frequency: number, 
      startTime: number, 
      duration: number, 
      gain: number,
      type: OscillatorType = 'sine'
    ) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(dryGain);
      gainNode.connect(convolver);
      
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, startTime);
      
      gainNode.gain.setValueAtTime(0, startTime);
      gainNode.gain.linearRampToValueAtTime(gain, startTime + 0.008);
      gainNode.gain.setValueAtTime(gain * 0.9, startTime + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      
      oscillator.start(startTime);
      oscillator.stop(startTime + duration + 0.1);
    };
    
    // Deep bass thump for impact
    createTone(80, now, 0.12, 0.4, 'sine');
    createTone(120, now + 0.005, 0.1, 0.3, 'sine');
    
    // Primary "cha" - metallic attack
    createTone(1200, now + 0.01, 0.08, 0.35, 'triangle');
    createTone(1800, now + 0.015, 0.07, 0.25, 'sine');
    createTone(2400, now + 0.02, 0.06, 0.2, 'sine');
    
    // Primary "ching" - bell-like resonance  
    createTone(880, now + 0.1, 0.35, 0.4, 'sine');
    createTone(1760, now + 0.105, 0.3, 0.35, 'sine');
    createTone(2640, now + 0.11, 0.25, 0.25, 'sine');
    createTone(3520, now + 0.115, 0.2, 0.15, 'sine');
    
    // Harmonic shimmer
    createTone(1320, now + 0.12, 0.28, 0.2, 'sine');
    createTone(2200, now + 0.125, 0.22, 0.15, 'sine');
    
    // Subtle high sparkle
    createTone(4400, now + 0.13, 0.15, 0.1, 'sine');
    createTone(5280, now + 0.14, 0.12, 0.08, 'sine');
  }, []);

  const playChaChing = useCallback(async () => {
    if (!enabledRef.current) return;
    
    try {
      // Try to play cached ElevenLabs sound
      if (cachedAudioRef.current) {
        const audioUrl = `data:audio/mpeg;base64,${cachedAudioRef.current}`;
        const audio = new Audio(audioUrl);
        audio.volume = 0.7;
        await audio.play();
        return;
      }
      
      // Premium synthetic fallback
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      }
      
      const ctx = audioContextRef.current;
      
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      
      createPremiumChaChingSound(ctx);
    } catch (error) {
      console.warn('Could not play coin sound:', error);
    }
  }, [createPremiumChaChingSound]);

  const setEnabled = useCallback((enabled: boolean) => {
    enabledRef.current = enabled;
  }, []);

  return { playChaChing, setEnabled };
};
