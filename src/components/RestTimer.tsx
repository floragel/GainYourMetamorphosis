import React, { useState, useEffect, useRef } from 'react';

interface RestTimerProps {
    duration: number; // in seconds
    onComplete: () => void;
    onSkip: () => void;
}

export const RestTimer: React.FC<RestTimerProps> = ({ duration, onComplete, onSkip }) => {
    const [timeLeft, setTimeLeft] = useState(duration);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        setTimeLeft(duration);

        const interval = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(interval);
                    // Play sound
                    if (audioRef.current) {
                        audioRef.current.play().catch(e => console.log('Audio play failed:', e));
                    }
                    onComplete();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [duration, onComplete]);

    const percentage = ((duration - timeLeft) / duration) * 100;

    return (
        <div className="fixed inset-0 z-[70] bg-black/95 backdrop-blur-xl flex items-center justify-center animate-fade-in">
            <audio ref={audioRef} src="/rest-complete.mp3" preload="auto" />

            <div className="text-center space-y-8 p-8">
                <h2 className="text-3xl font-bold text-glow-400">REST TIME</h2>

                {/* Circular Progress */}
                <div className="relative w-64 h-64 mx-auto">
                    <svg className="w-full h-full transform -rotate-90">
                        <circle
                            cx="128"
                            cy="128"
                            r="120"
                            stroke="rgba(255,255,255,0.1)"
                            strokeWidth="8"
                            fill="none"
                        />
                        <circle
                            cx="128"
                            cy="128"
                            r="120"
                            stroke="url(#gradient)"
                            strokeWidth="8"
                            fill="none"
                            strokeDasharray={`${2 * Math.PI * 120}`}
                            strokeDashoffset={`${2 * Math.PI * 120 * (1 - percentage / 100)}`}
                            className="transition-all duration-1000"
                        />
                        <defs>
                            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#8b5cf6" />
                                <stop offset="100%" stopColor="#ec4899" />
                            </linearGradient>
                        </defs>
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-7xl font-bold font-mono">{timeLeft}</span>
                    </div>
                </div>

                <p className="text-gray-400 text-lg">Take a rest, then get ready for the next set!</p>

                <button
                    onClick={() => {
                        // Play sound on skip too
                        if (audioRef.current) {
                            audioRef.current.play().catch(e => console.log('Audio play failed:', e));
                        }
                        onSkip();
                    }}
                    className="bg-white/10 hover:bg-white/20 px-8 py-3 rounded-full font-bold uppercase tracking-wider"
                >
                    Skip Rest
                </button>
            </div>
        </div>
    );
};
