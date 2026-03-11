import { useRef, useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../utils/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

type NoiseType = 'white' | 'pink' | 'brown' | 'none';


export const useAmbient = () => {
    const { user } = useAuth();
    const [type, setType] = useState<NoiseType>('none');
    const [volume, setVolume] = useState(0.5);
    const audioContextRef = useRef<AudioContext | null>(null);
    const gainNodeRef = useRef<GainNode | null>(null);
    const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
    const isLoaded = useRef(false);
    const saveTimeout = useRef<NodeJS.Timeout | null>(null);

    // Fetch Preferences
    useEffect(() => {
        if (!user) return;
        const uid = user.uid;

        async function fetchSettings() {
            try {
                const userRef = doc(db, 'users', uid);
                const snapshot = await getDoc(userRef);
                if (snapshot.exists() && snapshot.data().preferences) {
                    const prefs = snapshot.data().preferences;
                    if (prefs.ambientType) setType(prefs.ambientType);
                    if (prefs.ambientVolume !== undefined) setVolume(prefs.ambientVolume);
                }
                isLoaded.current = true;
            } catch (error) {
                console.error("Error fetching ambient settings:", error);
            }
        }
        fetchSettings();
    }, [user]);

    // Save Preferences (Debounced for volume)
    const savePreferences = useCallback((newType: string, newVol: number) => {
        if (!user || !isLoaded.current) return;

        if (saveTimeout.current) clearTimeout(saveTimeout.current);

        saveTimeout.current = setTimeout(async () => {
            try {
                await setDoc(doc(db, 'users', user.uid), {
                    preferences: {
                        ambientType: newType,
                        ambientVolume: newVol
                    }
                }, { merge: true });
            } catch (error) {
                console.error("Error saving ambient settings:", error);
            }
        }, 1000); // Wait 1 second after last change
    }, [user]);


    const stop = useCallback(() => {
        if (sourceNodeRef.current) {
            sourceNodeRef.current.stop();
            sourceNodeRef.current.disconnect();
            sourceNodeRef.current = null;
        }
        if (gainNodeRef.current) {
            gainNodeRef.current.disconnect();
            gainNodeRef.current = null;
        }
        if (audioContextRef.current) {
            audioContextRef.current.close();
            audioContextRef.current = null;
        }
    }, []);

    const play = useCallback((newType: NoiseType) => {
        stop(); // Clean up existing

        // Update persistence
        if (newType !== type) {
            savePreferences(newType, volume);
            setType(newType);
        }

        if (newType === 'none') return;

        try {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
            const ctx = new AudioContext();
            audioContextRef.current = ctx;

            const bufferSize = 2 * ctx.sampleRate;
            const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const output = noiseBuffer.getChannelData(0);

            for (let i = 0; i < bufferSize; i++) {
                let white = Math.random() * 2 - 1;

                if (newType === 'white') {
                    output[i] = white;
                } else if (newType === 'pink') {
                    // Pink noise approximation (1/f)
                    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
                    white = Math.random() * 2 - 1;
                    b0 = 0.99886 * b0 + white * 0.0555179;
                    b1 = 0.99332 * b1 + white * 0.0750759;
                    b2 = 0.96900 * b2 + white * 0.1538520;
                    b3 = 0.86650 * b3 + white * 0.3104856;
                    b4 = 0.55000 * b4 + white * 0.5329522;
                    b5 = -0.7616 * b5 - white * 0.0168980;
                    output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
                    output[i] *= 0.11; // (roughly) compensate for gain
                    b6 = white * 0.115926;
                } else if (newType === 'brown') {
                    // Brown noise (1/f^2)
                    let lastOut = 0;
                    white = Math.random() * 2 - 1;
                    output[i] = (lastOut + (0.02 * white)) / 1.02;
                    lastOut = output[i];
                    output[i] *= 3.5; // (roughly) compensate for gain
                }
            }

            const noise = ctx.createBufferSource();
            noise.buffer = noiseBuffer;
            noise.loop = true;

            // Create separate fade gain node for volume control
            const gainNode = ctx.createGain();
            gainNode.gain.value = volume * 0.5; // Master scaling

            noise.connect(gainNode);
            gainNode.connect(ctx.destination);

            noise.start();

            sourceNodeRef.current = noise;
            gainNodeRef.current = gainNode;

        } catch (e) {
            console.error("Audio generation failed", e);
        }
    }, [stop, volume, type, savePreferences]); // Added dependencies

    const setNoiseVolume = (val: number) => {
        setVolume(val);
        if (gainNodeRef.current) {
            gainNodeRef.current.gain.value = val * 0.5;
        }
        savePreferences(type, val);
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => stop();
    }, [stop]);

    return { play, stop, type, setVolume: setNoiseVolume, volume };
};
