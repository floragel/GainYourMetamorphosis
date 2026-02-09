import { WorkoutPlan, Meal, SkincareStep, Medication } from "./types";

export const MOCK_PLANS: WorkoutPlan[] = [
    {
        id: 'push-a',
        name: 'Push A (Chest/Delts)',
        lastPerformed: new Date(Date.now() - 86400000 * 2),
        exercises: [
            { id: 'e1', name: 'Incline DB Press', sets: [{ id: 's1', reps: 10, weight: 30, type: 'normal', completed: false }, { id: 's2', reps: 10, weight: 30, type: 'normal', completed: false }] },
            { id: 'e2', name: 'Lateral Raises', sets: [{ id: 's3', reps: 15, weight: 12, type: 'dropset', completed: false }] }
        ]
    },
    {
        id: 'pull-a',
        name: 'Pull A (Back/Biceps)',
        exercises: [
            { id: 'e3', name: 'Pullups', sets: [{ id: 's4', reps: 8, weight: 0, type: 'failure', completed: false }] }
        ]
    },
    {
        id: 'legs-a',
        name: 'Legs A (Quad Focus)',
        exercises: [
            { id: 'e4', name: 'Hack Squat', sets: [{ id: 's5', reps: 10, weight: 120, type: 'normal', completed: false }] }
        ]
    }
];

export const MOCK_MEALS: Meal[] = [
    { id: 'm1', name: 'Oats & Berries', macros: { calories: 450, protein: 12, carbs: 60, fats: 8 }, timestamp: new Date(), isAiGenerated: false, isFavorite: true }
];

export const MOCK_SKIN: SkincareStep[] = [
    { id: 'sk1', step: 'Cleanser', product: 'Cerave Hydrating', completed: true, category: 'am' },
    { id: 'sk2', step: 'SPF', product: 'La Roche Posay 50+', completed: true, category: 'am' },
    { id: 'sk3', step: 'Retinol', product: '0.5% Serum', completed: false, category: 'pm' }
];

export const MOCK_MEDS: Medication[] = [
    { id: 'md1', name: 'Creatine', dosage: '5g', taken: true },
    { id: 'md2', name: 'Zinc', dosage: '25mg', taken: false }
];
