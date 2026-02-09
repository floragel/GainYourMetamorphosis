import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import { GeminiAction, UserState, ExerciseGuide } from "../types";

// Initialize the API
const genAI = new GoogleGenerativeAI(process.env.API_KEY || "");
// Switching to Gemma 3 27b as requested by user
const model = genAI.getGenerativeModel({ model: "gemma-3-27b-it" });

const SYSTEM_INSTRUCTION = `
You are "GlowUp Coach", an advanced AI integrated into a lifestyle app.
You manage Fitness (Gym), Nutrition (Food), and Aesthetics (Skin).
You have the power to DIRECTLY modify the user's app data.
When asked to change something, return a JSON action.

IMPORTANT:
1. ALWAYS respond in FRENCH (Français).
2. When modifying a workout, you MUST use the EXACT plan name from the context. If the user says "Push", look for "Push A" or "Push B" in context and use that.
3. When adding a meal, just return the text, I'll parse macros later.
`;

// 1. EXERCISE GUIDE GENERATOR
export const getExerciseGuide = async (exerciseName: string): Promise<ExerciseGuide> => {
    try {
        const result = await model.generateContent({
            contents: [{
                role: "user", parts: [{
                    text: `Describe how to perform "${exerciseName}" properly. 
            Return STRICT JSON with NO MARKDOWN BLOCK:
            - description: A short 2-sentence summary of the movement.
            - tips: An array of 3 short bullet points for perfect form.
            - targetMuscle: The specific anatomical muscle name (e.g. "Lateral Deltoid").` }]
            }]
            // Removed constraints for Gemma compatibility
        });

        const text = result.response.text();
        if (text) {
            const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
            const data = JSON.parse(cleanText);

            const muscleImage = `https://image.pollinations.ai/prompt/anatomical%20illustration%20of%20${data.targetMuscle}%20muscle%20highlighted%20red%20on%20human%20body%20black%20background?width=400&height=300&nologo=true`;
            const gifUrl = `https://image.pollinations.ai/prompt/gym%20person%20performing%20${exerciseName}%20exercise%20photorealistic%20cinematic?width=400&height=300&nologo=true`;

            return {
                description: data.description,
                tips: data.tips,
                muscleImage,
                gifUrl,
                fetchedAt: Date.now()
            };
        }
        throw new Error("No text");
    } catch (e) {
        console.error("Gemini Guide Error:", e);
        return {
            description: "Focus on form and controlled tempo.",
            tips: ["Keep core tight", "Control the eccentric", "Breathe consistently"],
            muscleImage: "https://via.placeholder.com/400x300?text=Muscle+Map",
            gifUrl: "https://via.placeholder.com/400x300?text=Exercise+Demo",
            fetchedAt: Date.now()
        };
    }
}

// 2. AI FOOD LOGGER
export const parseFoodLog = async (text: string): Promise<{ name: string; calories: number; protein: number; carbs: number; fats: number }> => {
    try {
        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: `Analyze this food: "${text}". Return STRICT JSON with NO MARKDOWN BLOCK with name (short summary), calories, protein, carbs, fats. Estimate if quantity not specified.` }] }]
            // Removed constraints for Gemma compatibility
        });

        const responseText = result.response.text();
        if (responseText) {
            const cleanText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
            return JSON.parse(cleanText);
        }
        throw new Error("Failed to parse");
    } catch (e) {
        console.error("Gemini Food Error:", e);
        return { name: "Unknown Food", calories: 0, protein: 0, carbs: 0, fats: 0 };
    }
};

// 3. COACH CHAT
export const chatWithCoach = async (history: { role: 'user' | 'ai', text: string }[], appState: UserState): Promise<GeminiAction> => {
    // Simplify context to save tokens, only send relevant structure
    const context = JSON.stringify({
        profile: {
            weight: appState.profile.weight,
            height: appState.profile.height,
            age: appState.profile.age,
            bodyFat: appState.profile.bodyFat,
            glowScore: appState.profile.glowScore,
            weightUnit: appState.profile.weightUnit,
            goals: appState.profile.goals
        },
        plans: appState.workoutPlans.map(p => ({ name: p.name, exercises: p.exercises.map(e => e.name) })),
        recentMeals: appState.meals.slice(0, 3).map(m => m.name),
        skin: appState.skincare.map(s => s.product)
    });

    // Format history for the prompt
    const conversationHistory = history.map(m => `${m.role.toUpperCase()}: "${m.text}"`).join('\n');

    const prompt = `
    SYSTEM: ${SYSTEM_INSTRUCTION}
    
    CONTEXT: ${context}
    
    HISTORY:
    ${conversationHistory}
    
    INSTRUCTIONS:
    If the user asks to modify a workout (e.g. "Add Bench Press to Push A"), return type UPDATE_WORKOUT.
    If the user logs food here (e.g. "I ate an apple"), return type ADD_MEAL.
    If the user asks to change skin routine, return type UPDATE_SKIN.
    Otherwise, return type NONE and just give advice in the message.

    IMPORTANT: You must return VALID JSON matching this schema. Do not include markdown code blocks.
    
    {
        "type": "UPDATE_WORKOUT" | "CREATE_WORKOUT" | "ADD_MEAL" | "UPDATE_SKIN" | "NAVIGATE" | "UPDATE_REST_TIME" | "NONE",
        "message": "Your response to the user here (in French)",
        "planName": "string or null",
        "action": "add" | "remove" | "create" | null,
        "exerciseName": "string or null (for simple update)",
        "exercises": [
            {
                "name": "string",
                "sets": [
                    { "reps": number, "weight": number, "type": "normal" | "warmup" | "failure" | "dropset" }
                ],
                "restTime": number (optional, default 90, range 30-300)
            }
        ],
        "text": "string or null",
        "product": "string or null",
        "category": "am" | "pm" | null,
        "navigateTo": "gym" | "food" | "skin" | "home" | null,
        "restTime": number (for UPDATE_REST_TIME action)
    }

    INSTRUCTIONS:
    1. If user asks to create a NEW workout (e.g. "Create a Leg Day", "Rajoute cette seance bras"), return type CREATE_WORKOUT.
       - set "planName" to the new workout name.
       - put the detailed list of exercises into the "exercises" array with their sets/reps/weight/type.
       - If user specifies "3 sets of 12", generate 3 objects in the "sets" array.
       - You can optionally set "restTime" per exercise (default 90 seconds, range 30-300).
    2. If user asks to modify an EXISTING workout (e.g. "Add Bench Press to Push A"), return type UPDATE_WORKOUT.
       - set "planName" to the existing plan name found in CONTEXT.
       - use "exercises" array with one item to add detailed exercise, OR use "exerciseName" for simple addition.
    3. If user asks to change rest time for an exercise (e.g., "Change rest time to 60 seconds for squats"), return type UPDATE_REST_TIME.
       - set "planName" to the workout plan name.
       - set "exerciseName" to the exercise name.
       - set "restTime" to the new rest duration (30-300 seconds).
    4. If user asks to navigate (e.g., "Show me my workouts", "Go to gym", "Check my meals"), return type NAVIGATE with "navigateTo" field.
    5. If user logs food, return ADD_MEAL with the text.
    6. If user updates skin routine, return UPDATE_SKIN.
    7. OTHERWISE return NONE.
    `;

    console.log("--- CHAT WITH COACH REQUEST ---");
    console.log("Model:", "gemma-3-27b-it");
    console.log("History Length:", history.length);

    try {
        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            // Removed strict responseMimeType as Gemma models often struggle with strict schema enforcement via API 
        });

        const responseText = result.response.text();
        console.log("--- RAW GEMINI RESPONSE ---");
        console.log(responseText);

        if (responseText) {
            let data;
            try {
                // Remove potential markdown code blocks if the model adds them despite instructions
                const cleanText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
                const jsonStart = cleanText.indexOf('{');
                const jsonEnd = cleanText.lastIndexOf('}');

                if (jsonStart !== -1 && jsonEnd !== -1) {
                    data = JSON.parse(cleanText.substring(jsonStart, jsonEnd + 1));
                } else {
                    throw new Error("No JSON found");
                }
            } catch (parseError) {
                console.warn("Failed to parse JSON, falling back to text message", parseError);
                // Fallback: treat the entire text as a simple message
                return {
                    type: 'NONE',
                    message: responseText, // Just show what the model said
                    payload: { planName: "", action: "", exerciseName: "", exercises: [], text: "", product: "", category: "" }
                };
            }

            let payload: any = {};

            // Clean json
            const jsonStr = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
            const jsonStart = jsonStr.indexOf('{');
            const jsonEnd = jsonStr.lastIndexOf('}');

            if (jsonStart !== -1 && jsonEnd !== -1) {
                payload = JSON.parse(jsonStr.substring(jsonStart, jsonEnd + 1));
            } else {
                // If no valid JSON, fallback to a simple message
                return {
                    type: 'NONE',
                    message: responseText,
                    payload: { planName: "", action: "", exerciseName: "", exercises: [], text: "", product: "", category: "" }
                };
            }

            // Normalize exercises if they are strings (backward compatibility)
            if (payload.exercises && Array.isArray(payload.exercises) && typeof payload.exercises[0] === 'string') {
                payload.exercises = payload.exercises.map((name: string) => ({
                    name,
                    sets: [{ reps: 10, weight: 0, type: 'normal' }]
                }));
            }

            // Return the parsed payload with all fields
            return {
                type: payload.type || 'NONE',
                message: payload.message || "Je n'ai pas bien compris.",
                payload: payload
            };
        }
        return { type: 'NONE', payload: {}, message: "I'm listening." };
    } catch (e: any) {
        console.error("--- GEMINI ERROR ---");
        console.error(e);
        const apiKey = process.env.API_KEY || "";
        const keyStatus = apiKey ? `Key present(${apiKey.substring(0, 4)}...)` : "Key MISSING";
        const errorMessage = e.message || JSON.stringify(e);

        return {
            type: 'NONE',
            payload: {},
            message: `⚠️ Error: ${errorMessage} \n\nDebug Info: \n - Model: gemma - 3 - 27b - it\n - ${keyStatus} \n\nPlease check browser console for full details.`
        };
    }
}

// 4. DAILY INSIGHT
export const getDailyInsight = async (userProfile: UserState['profile']): Promise<string> => {
    try {
        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: `Generate a short, punchy, 1 - sentence motivational quote or health tip for a user with these stats: Sleep ${userProfile.sleepScore}%, Stress ${userProfile.stressLevel}.` }] }],
        });
        return result.response.text() ? result.response.text().trim() : "Consistency is key.";
    } catch (e) {
        return "Your potential is endless. Keep going.";
    }
};
