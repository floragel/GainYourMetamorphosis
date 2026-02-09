# 💪 Gain Your Momentum (GYM)

> **AI-Powered Holistic Health & Fitness Platform**

An intelligent fitness coaching application that combines workout tracking, nutrition logging, skincare routines, and AI-powered coaching into one seamless experience. Built with React, TypeScript, and Google's Gemini AI.

![GYM Platform](https://img.shields.io/badge/React-18.2-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue) ![Vite](https://img.shields.io/badge/Vite-5.0-purple) ![AI](https://img.shields.io/badge/AI-Gemini-orange)

---

## ✨ Features

### 🏋️ **Gym Terminal**
- Create and manage custom workout plans
- Track sets, reps, weight, and exercise types (normal, warmup, failure, dropset)
- Real-time workout sessions with timer and progress tracking
- Exercise library powered by [ExerciseDB API](https://rapidapi.com/justin-WFnsXH_t6/api/exercisedb)
- Detailed exercise guides with GIFs, instructions, and target muscles
- Rest timer with configurable duration (30-300s) and audio notifications
- Workout history tracking with volume analytics
- Delete workout plans and completed sessions

### 🍎 **Nutrition Tracker**
- AI-powered meal parsing (natural language → macros)
- Manual and quick-log meal entry
- Favorite meals for one-tap logging
- Daily calorie and protein tracking
- Delete meal logs

### 🧴 **Skincare Routines**
- AM/PM skincare routine management
- Product tracking and completion status
- Visual routine builder

### 🤖 **AI Coach (Gemini-Powered)**
- Conversational AI assistant with workout, nutrition, and skincare knowledge
- Context-aware responses based on your profile and history
- **Actions:**
  - Create new workout plans
  - Add exercises to existing plans
  - Edit rest times for exercises
  - Log meals from natural language
  - Update skincare routines
  - Navigate to different app sections
- Persistent chat history

### 📊 **Profile & Analytics**
- Body stats tracking (weight, height, body fat %)
- Toggle between kg/lbs
- GlowScore progress tracking
- Volume trend charts
- Personal goals management

---

## 🚀 Tech Stack

- **Frontend:** React 18, TypeScript
- **Build Tool:** Vite
- **Styling:** Vanilla CSS with glassmorphism design
- **Charts:** Recharts
- **AI:** Google Gemini API (gemma-3-27b-it)
- **Exercise Data:** ExerciseDB API (RapidAPI)
- **Storage:** LocalStorage (auto-persist)
- **Icons:** Lucide React

---

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm
- [Gemini API Key](https://ai.google.dev/)
- [RapidAPI Key](https://rapidapi.com/justin-WFnsXH_t6/api/exercisedb) (free tier available)

### Setup

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/gain-your-momentum.git
cd gain-your-momentum
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**

Create a `.env.local` file in the root directory:

```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
VITE_RAPIDAPI_KEY=your_rapidapi_key_here
```

4. **Run the development server**
```bash
npm run dev
```

5. **Open in browser**
```
http://localhost:5173
```

---

## 🎮 Usage

### Creating a Workout Plan
1. Navigate to **Gym** tab
2. Click **"Add New Exercise"**
3. Search for exercises or create custom ones
4. Configure sets, reps, weight, and rest time
5. Save your plan

### Starting a Workout Session
1. Select a workout plan
2. Click **"Start Session"**
3. Track your sets in real-time
4. Rest timer activates automatically between sets
5. Finish to save to history with AI analysis

### Using the AI Coach
1. Tap the **chat icon** in the navigation
2. Ask questions or give commands:
   - *"Create a push day with bench press and shoulder press"*
   - *"I ate a chicken salad with avocado"*
   - *"Change rest time to 60 seconds for squats"*
   - *"Show me my workouts"*
3. AI will execute actions and provide guidance

### Logging Meals
1. Navigate to **Food** tab
2. Type a meal description (e.g., "2 eggs, toast, coffee")
3. AI parses and calculates macros automatically
4. Add to favorites for quick logging

---

## 🏗️ Project Structure

```
gain-your-momentum/
├── public/
│   └── rest-complete.mp3        # Rest timer audio
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   └── Layout.tsx       # App shell & navigation
│   │   ├── shared/
│   │   │   ├── SessionTimer.tsx # Workout session timer
│   │   └── RestTimer.tsx        # Rest countdown modal
│   ├── services/
│   │   ├── gemini.ts           # Gemini AI integration
│   │   └── exerciseDB.ts       # ExerciseDB API client
│   ├── views/
│   │   ├── HomeView.tsx        # Dashboard
│   │   ├── GymView.tsx         # Workout management
│   │   ├── FoodView.tsx        # Nutrition tracker
│   │   ├── SkinView.tsx        # Skincare routines
│   │   ├── CoachView.tsx       # AI chat interface
│   │   └── ProfileView.tsx     # User profile & settings
│   ├── types.ts                # TypeScript definitions
│   ├── mockData.ts             # Initial data
│   ├── App.tsx                 # Root component
│   └── main.tsx                # Entry point
├── .env.local                  # Environment variables
└── package.json
```

---

## 🎨 Design Philosophy

- **Dark Mode First:** Sleek dark purple aesthetic with glassmorphism
- **Mobile-First:** Optimized for mobile with responsive desktop support
- **Micro-interactions:** Smooth animations and audio feedback
- **Data Persistence:** Everything auto-saves to localStorage
- **AI-Enhanced UX:** Natural language interactions reduce friction

---

## 🔐 Privacy & Data

- All data is stored **locally** in your browser (localStorage)
- No server-side database or user accounts
- API keys are used only for AI inference and exercise data
- Clear browser data to reset the app

---

## 🛠️ Development

### Available Scripts

```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Lint TypeScript files
```

### Key Features to Extend

- [ ] Backend integration (Firebase, Supabase)
- [ ] User authentication
- [ ] Cloud sync across devices
- [ ] Social features (share workouts)
- [ ] Advanced analytics dashboard
- [ ] Progressive Web App (PWA)
- [ ] Workout plan templates marketplace

---

## 📝 License

MIT License - feel free to use this project for learning or your own applications!

---

## 🙏 Acknowledgments

- [Google Gemini](https://ai.google.dev/) for AI capabilities
- [ExerciseDB](https://rapidapi.com/justin-WFnsXH_t6/api/exercisedb) for exercise data
- [Lucide Icons](https://lucide.dev/) for beautiful icons
- [Recharts](https://recharts.org/) for data visualization

---

## 💬 Contact

Built with 💜 by [Your Name]

- GitHub: [@yourusername](https://github.com/yourusername)
- Twitter: [@yourhandle](https://twitter.com/yourhandle)

---

**⭐ If you found this helpful, consider giving it a star!**
