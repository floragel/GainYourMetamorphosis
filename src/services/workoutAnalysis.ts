import { WorkoutHistory, AIAnalysis } from '../types';

const getApiKey = () => localStorage.getItem('GEMINI_API_KEY') || '';

export async function analyzeWorkout(workoutHistory: WorkoutHistory): Promise<AIAnalysis> {
    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(getApiKey());
    const model = genAI.getGenerativeModel({
        model: 'gemini-2.0-flash-exp',
        generationConfig: {
            responseMimeType: 'application/json'
        }
    });

    const exercisesText = workoutHistory.exercises
        ?.map(ex => `${ex.name}: ${ex.sets} sets, ${ex.totalReps} total reps, ${ex.volume}kg volume`)
        .join('\n') || 'No detailed data';

    const prompt = `
Analyse cette séance d'entraînement et fournis un retour détaillé en français.

SÉANCE: ${workoutHistory.workoutName}
DATE: ${new Date(workoutHistory.date).toLocaleDateString('fr-FR')}
VOLUME TOTAL: ${workoutHistory.volume}kg

EXERCICES:
${exercisesText}

Fournis une analyse structurée avec:
1. Un score sur 100 (basé sur volume, intensité, équilibre)
2. 2-3 points positifs
3. 1-2 points négatifs ou axes d'amélioration
4. 2-3 recommendations concrètes
5. Un impact sur le "GlowScore" global (de -10 à +10)

IMPORTANT: Réponds UNIQUEMENT avec du JSON VALIDE selon ce format:
{
    "score": number (0-100),
    "positives": ["string", "string"],
    "negatives": ["string"],
    "recommendations": ["string", "string"],
    "glowScoreImpact": number (-10 to +10)
}
`;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();

        // Clean and parse JSON
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const jsonStart = jsonStr.indexOf('{');
        const jsonEnd = jsonStr.lastIndexOf('}');

        if (jsonStart !== -1 && jsonEnd !== -1) {
            const analysis = JSON.parse(jsonStr.substring(jsonStart, jsonEnd + 1));
            return analysis;
        }

        throw new Error('Invalid JSON response');
    } catch (error) {
        console.error('Workout analysis error:', error);
        // Fallback analysis
        return {
            score: 70,
            positives: ["Séance terminée avec succès"],
            negatives: ["Impossible d'analyser les détails"],
            recommendations: ["Continue tes efforts"],
            glowScoreImpact: 2
        };
    }
}
