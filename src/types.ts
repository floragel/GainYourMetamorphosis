export type SetType = 'warmup' | 'normal' | 'failure' | 'dropset';

export interface WorkoutSet {
  id: string;
  reps: number;
  weight: number;
  type: SetType;
  completed: boolean;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  sets: WorkoutSet[];
  restTime?: number; // Rest time in seconds after each set
}

export interface WorkoutPlan {
  id: string;
  name: string;
  exercises: WorkoutExercise[];
  lastPerformed?: Date;
}

export interface ActiveSession {
  workoutId: string;
  startTime: number;
  elapsedSeconds: number;
  exercises: WorkoutExercise[];
  isMinimized: boolean; // Allow background sessions
  isPaused: boolean; // Session paused state
}

export interface ExerciseGuide {
  description: string;
  tips: string[];
  muscleImage: string; // Dynamic URL
  gifUrl: string; // Dynamic URL
  fetchedAt: number;
}

export interface ExercisePerformance {
  name: string;
  volume: number; // Volume for this specific exercise
  sets: number;
  totalReps: number;
}

export interface AIAnalysis {
  score: number; // 0-100
  positives: string[];
  negatives: string[];
  recommendations: string[];
  glowScoreImpact: number; // How much this workout affected GlowScore (-10 to +10)
}

export interface WorkoutHistory {
  date: Date;
  workoutName: string;
  volume: number;
  exercises?: ExercisePerformance[]; // Detailed exercise data
  aiAnalysis?: AIAnalysis; // Post-workout AI feedback
}

export interface Profile {
  sleepScore: number;
  stressLevel: 'low' | 'medium' | 'high';
  weightUnit: 'kg' | 'lbs';
  glowScore?: number; // Overall GlowUp score (0-100)
  // User metrics
  weight?: number; // in kg
  height?: number; // in cm
  age?: number;
  bodyFat?: number; // percentage
  gender?: 'male' | 'female' | 'other';
  goals?: string; // User's fitness/wellness goals
}

export interface MacroNutrients {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export interface Meal {
  id: string;
  name: string;
  macros: MacroNutrients;
  timestamp: Date;
  isAiGenerated: boolean;
  isFavorite: boolean; // New field
}

export interface SkincareStep {
  id: string;
  step: string;
  product: string;
  completed: boolean;
  category: 'am' | 'pm';
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  taken: boolean;
}

export interface UserState {
  profile: Profile;
  lastLoginDate: string; // To track daily resets
  workoutPlans: WorkoutPlan[];
  activeSession: ActiveSession | null;
  workoutHistory: WorkoutHistory[];
  exerciseGuides: Record<string, ExerciseGuide>; // Cache for AI descriptions
  meals: Meal[];
  skincare: SkincareStep[];
  medications: Medication[];
  chatHistory: { role: 'user' | 'ai'; text: string }[];
}

export interface GeminiAction {
  type: 'UPDATE_WORKOUT' | 'CREATE_WORKOUT' | 'ADD_MEAL' | 'UPDATE_SKIN' | 'NONE';
  payload: any;
  message: string;
}
