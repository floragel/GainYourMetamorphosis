import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ExercisePerformance, WorkoutHistory } from '../types';

interface ExerciseVolumeChartProps {
    exerciseName: string;
    workoutHistory: WorkoutHistory[];
}

export const ExerciseVolumeChart: React.FC<ExerciseVolumeChartProps> = ({ exerciseName, workoutHistory }) => {
    // Filter history to find workouts containing this exercise
    const exerciseData = workoutHistory
        .filter(workout => workout.exercises?.some(ex => ex.name === exerciseName))
        .map(workout => {
            const exercisePerf = workout.exercises?.find(ex => ex.name === exerciseName);
            return {
                date: new Date(workout.date).toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' }),
                volume: exercisePerf?.volume || 0,
                sets: exercisePerf?.sets || 0,
                reps: exercisePerf?.totalReps || 0
            };
        })
        .reverse() // Show oldest to newest
        .slice(-10); // Last 10 occurrences

    if (exerciseData.length === 0) {
        return (
            <div className="bg-dark-card p-6 rounded-xl border border-white/5 text-center text-gray-500">
                No history data for this exercise yet
            </div>
        );
    }

    return (
        <div className="bg-dark-card p-6 rounded-xl border border-white/5">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <span className="text-glow-400">📊</span> {exerciseName} - Volume Progression
            </h3>
            <ResponsiveContainer width="100%" height={250}>
                <BarChart data={exerciseData}>
                    <XAxis dataKey="date" stroke="#666" style={{ fontSize: '12px' }} />
                    <YAxis stroke="#666" style={{ fontSize: '12px' }} />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                        labelStyle={{ color: '#fff' }}
                        formatter={(value: any, name: string) => {
                            if (name === 'volume') return [value + ' kg', 'Volume'];
                            if (name === 'sets') return [value, 'Sets'];
                            if (name === 'reps') return [value, 'Total Reps'];
                            return [value, name];
                        }}
                    />
                    <Bar dataKey="volume" radius={[8, 8, 0, 0]}>
                        {exerciseData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={`hsl(${270 + index * 10}, 70%, 60%)`} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="bg-black/30 p-2 rounded-lg">
                    <div className="text-xs text-gray-500">Best Volume</div>
                    <div className="text-lg font-bold text-glow-400">
                        {Math.max(...exerciseData.map(d => d.volume))} kg
                    </div>
                </div>
                <div className="bg-black/30 p-2 rounded-lg">
                    <div className="text-xs text-gray-500">Avg Volume</div>
                    <div className="text-lg font-bold">
                        {Math.round(exerciseData.reduce((sum, d) => sum + d.volume, 0) / exerciseData.length)} kg
                    </div>
                </div>
                <div className="bg-black/30 p-2 rounded-lg">
                    <div className="text-xs text-gray-500">Sessions</div>
                    <div className="text-lg font-bold">
                        {exerciseData.length}
                    </div>
                </div>
            </div>
        </div>
    );
};
