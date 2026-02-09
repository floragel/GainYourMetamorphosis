// ExerciseDB API Integration
// Free API for exercise data with instructions, images, and muscle groups
// API: https://exercisedb.p.rapidapi.com

interface ExerciseDBExercise {
    id: string;
    name: string;
    target: string;
    bodyPart: string;
    equipment: string;
    gifUrl: string;
    instructions: string[];
}

const EXERCISEDB_API_KEY = (import.meta as any).env?.VITE_RAPIDAPI_KEY || '';
const EXERCISEDB_BASE_URL = 'https://exercisedb.p.rapidapi.com';

// Cache for exercise data
const exerciseCache: Record<string, ExerciseDBExercise> = {};
let allExercisesCache: ExerciseDBExercise[] | null = null;

/**
 * Fetch all exercises (cached)
 */
export async function getAllExercises(): Promise<ExerciseDBExercise[]> {
    if (allExercisesCache) {
        return allExercisesCache;
    }

    try {
        const response = await fetch(`${EXERCISEDB_BASE_URL}/exercises?limit=1000`, {
            headers: {
                'X-RapidAPI-Key': EXERCISEDB_API_KEY,
                'X-RapidAPI-Host': 'exercisedb.p.rapidapi.com'
            }
        });

        if (!response.ok) {
            throw new Error(`ExerciseDB API error: ${response.status}`);
        }

        const exercises = await response.json();
        allExercisesCache = exercises;
        return exercises;
    } catch (error) {
        console.error('Error fetching exercises from ExerciseDB:', error);
        return [];
    }
}

/**
 * Search exercises by name (fuzzy search)
 */
export async function searchExercisesByName(query: string): Promise<ExerciseDBExercise[]> {
    const allExercises = await getAllExercises();
    const lowerQuery = query.toLowerCase();

    return allExercises
        .filter(ex => ex.name.toLowerCase().includes(lowerQuery))
        .slice(0, 20); // Limit results
}

/**
 * Get exercise details by name (exact or closest match)
 */
export async function getExerciseDetails(exerciseName: string): Promise<ExerciseDBExercise | null> {
    // Check cache first
    if (exerciseCache[exerciseName]) {
        return exerciseCache[exerciseName];
    }

    const allExercises = await getAllExercises();
    const lowerName = exerciseName.toLowerCase();

    // Try exact match first
    let exercise = allExercises.find(ex => ex.name.toLowerCase() === lowerName);

    // If no exact match, try partial match
    if (!exercise) {
        exercise = allExercises.find(ex =>
            ex.name.toLowerCase().includes(lowerName) ||
            lowerName.includes(ex.name.toLowerCase())
        );
    }

    if (exercise) {
        exerciseCache[exerciseName] = exercise;
    }

    return exercise || null;
}

/**
 * Get exercises by muscle group
 */
export async function getExercisesByMuscle(muscle: string): Promise<ExerciseDBExercise[]> {
    try {
        const response = await fetch(`${EXERCISEDB_BASE_URL}/exercises/target/${muscle}`, {
            headers: {
                'X-RapidAPI-Key': EXERCISEDB_API_KEY,
                'X-RapidAPI-Host': 'exercisedb.p.rapidapi.com'
            }
        });

        if (!response.ok) {
            throw new Error(`ExerciseDB API error: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching exercises by muscle:', error);
        return [];
    }
}

/**
 * Format exercise data for the app's ExerciseGuide format
 */
export function formatExerciseGuide(exercise: ExerciseDBExercise) {
    return {
        name: exercise.name,
        description: `Target: ${exercise.target} | Equipment: ${exercise.equipment}`,
        instructions: exercise.instructions,
        benefits: [
            `Primary muscle: ${exercise.target}`,
            `Body part: ${exercise.bodyPart}`,
            `Equipment needed: ${exercise.equipment}`
        ],
        commonMistakes: [
            "Maintain proper form throughout the movement",
            "Control the weight, don't use momentum",
            "Breathe consistently - exhale on exertion"
        ],
        videoUrl: exercise.gifUrl, // GIF URL
        targetMuscles: [exercise.target, exercise.bodyPart]
    };
}

/**
 * Get exercise guide for the app (replaces Gemini call)
 */
export async function getExerciseGuide(exerciseName: string) {
    const exercise = await getExerciseDetails(exerciseName);

    if (!exercise) {
        // Fallback if exercise not found
        return {
            name: exerciseName,
            description: "Exercise details not available",
            instructions: ["Perform the exercise with proper form"],
            benefits: ["Strength building", "Muscle development"],
            commonMistakes: ["Poor form", "Using too much weight"],
            videoUrl: "",
            targetMuscles: ["General"]
        };
    }

    return formatExerciseGuide(exercise);
}
