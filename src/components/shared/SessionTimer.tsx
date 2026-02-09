import React, { useState, useEffect } from 'react';

export const SessionTimer = ({ startTime, isPaused = false }: { startTime: number; isPaused?: boolean }) => {
    const [elapsed, setElapsed] = useState(0);

    useEffect(() => {
        setElapsed(Math.floor((Date.now() - startTime) / 1000)); // Initial set
        const interval = setInterval(() => {
            if (!isPaused) {
                setElapsed(Math.floor((Date.now() - startTime) / 1000));
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [startTime, isPaused]);

    const mins = Math.floor(elapsed / 60).toString().padStart(2, '0');
    const secs = (elapsed % 60).toString().padStart(2, '0');

    return <span>{mins}:{secs}</span>;
}
