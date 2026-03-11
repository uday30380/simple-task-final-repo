export const SOUNDS = {
    // Simple "Pop" / "Click" sound
    pop: 'data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU',
    // Placeholder base64 for now - these need to be real short sounds. 
    // Since I cannot generate real binary audio files easily, I will use short, synthesized-like marker strings 
    // or rely on a browser API if possible.
    // actually, for "wow" factor, let's use actual very short base64 encoded wavs if possible, 
    // or use the Web Audio API in the hook to synthesize them (which is cleaner).

    // Let's switch strategy: `useSound` will use Web Audio API to synthesize refreshing beeps.
};

// We will use Web Audio API in the hook instead of static files for better performance and no assets.
