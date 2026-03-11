import { useCallback, useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../utils/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

type SoundType = 'pop' | 'success' | 'delete' | 'toggle' | 'hover';


export const useSound = () => {
    const [enabled, setEnabled] = useState(true);
    const { user } = useAuth();
    // Use a ref to prevent writing default 'true' to DB on initial load before fetch
    const isLoaded = useRef(false);

    // Fetch preference on mount/user change
    useEffect(() => {
        if (!user) return;
        const uid = user.uid;

        async function fetchSettings() {
            try {
                const userRef = doc(db, 'users', uid);
                const snapshot = await getDoc(userRef);
                if (snapshot.exists() && snapshot.data().preferences) {
                    const prefs = snapshot.data().preferences;
                    if (prefs.soundEnabled !== undefined) {
                        setEnabled(prefs.soundEnabled);
                    }
                }
                isLoaded.current = true;
            } catch (error) {
                console.error("Error fetching sound settings:", error);
            }
        }
        fetchSettings();
    }, [user]);

    const toggleSound = async (value: boolean) => {
        setEnabled(value);
        localStorage.setItem('soundEnabled', JSON.stringify(value));

        if (user && isLoaded.current) {
            try {
                await setDoc(doc(db, 'users', user.uid), {
                    preferences: { soundEnabled: value }
                }, { merge: true });
            } catch (error) {
                console.error("Error saving sound settings:", error);
            }
        }
    };

    const play = useCallback((type: SoundType) => {
        if (!enabled) return;

        try {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
            if (!AudioContext) return;

            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.connect(gain);
            gain.connect(ctx.destination);

            const now = ctx.currentTime;

            switch (type) {
                case 'pop':
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(600, now);
                    osc.frequency.exponentialRampToValueAtTime(300, now + 0.1);
                    gain.gain.setValueAtTime(0.1, now);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
                    osc.start(now);
                    osc.stop(now + 0.1);
                    break;

                case 'toggle':
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(400, now);
                    osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
                    gain.gain.setValueAtTime(0.05, now);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
                    osc.start(now);
                    osc.stop(now + 0.1);
                    break;

                case 'success': {
                    // High ping
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(800, now);
                    osc.frequency.setValueAtTime(1200, now + 0.1);
                    gain.gain.setValueAtTime(0.05, now);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
                    osc.start(now);
                    osc.stop(now + 0.3);

                    // Little chord effect
                    const osc2 = ctx.createOscillator();
                    const gain2 = ctx.createGain();
                    osc2.connect(gain2);
                    gain2.connect(ctx.destination);
                    osc2.type = 'triangle';
                    osc2.frequency.setValueAtTime(600, now);
                    osc2.frequency.setValueAtTime(900, now + 0.1);
                    gain2.gain.setValueAtTime(0.05, now);
                    gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
                    osc2.start(now);
                    osc2.stop(now + 0.3);
                    break;
                }

                case 'delete':
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(150, now);
                    osc.frequency.exponentialRampToValueAtTime(50, now + 0.15);
                    gain.gain.setValueAtTime(0.05, now);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
                    osc.start(now);
                    osc.stop(now + 0.15);
                    break;

                case 'hover':
                    // Very subtle click
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(800, now);
                    gain.gain.setValueAtTime(0.005, now); // Very quiet
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
                    osc.start(now);
                    osc.stop(now + 0.03);
                    break;
            }
        } catch (e) {
            console.error('Audio play failed', e);
        }
    }, [enabled]);

    return { play, enabled, toggleSound };
};
