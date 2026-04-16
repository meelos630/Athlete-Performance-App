import { Role } from "@prisma/client";

export const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

export const onboardingBlueprints = [
  {
    slug: "sport",
    label: "What sport do you play?",
    description: "We will tune your dashboard, language, and recommendations to your sport.",
    type: "text",
    step: 1,
    sortOrder: 1,
    required: true
  },
  {
    slug: "position",
    label: "What position do you play?",
    description: "Your position shapes skill and recovery priorities.",
    type: "text",
    step: 1,
    sortOrder: 2,
    required: true
  },
  {
    slug: "age",
    label: "How old are you?",
    description: "We keep recommendations age-appropriate and realistic.",
    type: "number",
    step: 1,
    sortOrder: 3,
    required: true
  },
  {
    slug: "heightCm",
    label: "What is your height (cm)?",
    type: "number",
    step: 1,
    sortOrder: 4,
    required: true
  },
  {
    slug: "weightKg",
    label: "What is your weight (kg)?",
    type: "number",
    step: 1,
    sortOrder: 5,
    required: true
  },
  {
    slug: "goal",
    label: "What is your main goal right now?",
    description: "Think short-term: starting lineup, better fitness, or stronger discipline.",
    type: "textarea",
    step: 2,
    sortOrder: 6,
    required: true
  },
  {
    slug: "shortTermGoal",
    label: "What do you want to achieve in the next 6-8 weeks?",
    type: "textarea",
    step: 2,
    sortOrder: 7,
    required: true
  },
  {
    slug: "longTermGoal",
    label: "What is your long-term athlete vision?",
    type: "textarea",
    step: 2,
    sortOrder: 8,
    required: true
  },
  {
    slug: "struggles",
    label: "What are your biggest struggles right now?",
    type: "chips",
    step: 2,
    sortOrder: 9,
    required: true,
    options: [
      "Consistency",
      "Motivation",
      "Confidence",
      "Recovery",
      "Nutrition",
      "Sleep",
      "Discipline",
      "Time management",
      "School stress",
      "Training quality"
    ]
  },
  {
    slug: "improveFirst",
    label: "What do you want to improve first?",
    type: "text",
    step: 2,
    sortOrder: 10,
    required: true
  },
  {
    slug: "schoolStart",
    label: "What time does school start?",
    type: "time",
    step: 3,
    sortOrder: 11,
    required: true
  },
  {
    slug: "schoolEnd",
    label: "What time does school end?",
    type: "time",
    step: 3,
    sortOrder: 12,
    required: true
  },
  {
    slug: "trainingDays",
    label: "What days do you train?",
    type: "chips",
    step: 3,
    sortOrder: 13,
    required: true,
    options: weekdays
  },
  {
    slug: "trainingTime",
    label: "What time do you usually train?",
    type: "time",
    step: 3,
    sortOrder: 14,
    required: false
  },
  {
    slug: "goesToGym",
    label: "Do you go to the gym?",
    type: "toggle",
    step: 3,
    sortOrder: 15,
    required: true
  },
  {
    slug: "workoutDays",
    label: "What days can you work out?",
    type: "chips",
    step: 3,
    sortOrder: 16,
    required: true,
    options: weekdays
  },
  {
    slug: "hasCompetitions",
    label: "Do you have games or competitions?",
    type: "toggle",
    step: 3,
    sortOrder: 17,
    required: true
  },
  {
    slug: "matchFrequency",
    label: "How often do you compete or play matches?",
    type: "single-choice",
    step: 3,
    sortOrder: 18,
    required: true,
    options: ["Weekly", "Every 2 weeks", "Monthly", "Seasonally", "Not currently"]
  },
  {
    slug: "sleepHours",
    label: "How many hours do you sleep on average?",
    type: "number",
    step: 4,
    sortOrder: 19,
    required: true
  },
  {
    slug: "sleepQuality",
    label: "How would you rate your sleep quality?",
    type: "range",
    step: 4,
    sortOrder: 20,
    required: true
  },
  {
    slug: "nutritionRating",
    label: "How would you rate your nutrition?",
    type: "range",
    step: 4,
    sortOrder: 21,
    required: true
  },
  {
    slug: "waterLiters",
    label: "How much water do you drink daily (liters)?",
    type: "number",
    step: 4,
    sortOrder: 22,
    required: true
  },
  {
    slug: "recoveryHabits",
    label: "What recovery habits do you already do?",
    type: "chips",
    step: 4,
    sortOrder: 23,
    required: true,
    options: [
      "Stretching",
      "Mobility work",
      "Foam rolling",
      "Cold shower",
      "Walking",
      "Breathing work",
      "None regularly"
    ]
  },
  {
    slug: "injuryHistory",
    label: "Any injury history or recurring discomfort?",
    type: "textarea",
    step: 4,
    sortOrder: 24,
    required: false
  },
  {
    slug: "motivationLevel",
    label: "How motivated do you feel right now?",
    type: "range",
    step: 5,
    sortOrder: 25,
    required: true
  },
  {
    slug: "confidenceLevel",
    label: "How would you rate your confidence?",
    type: "range",
    step: 5,
    sortOrder: 26,
    required: true
  },
  {
    slug: "consistencyLevel",
    label: "How would you rate your consistency?",
    type: "range",
    step: 5,
    sortOrder: 27,
    required: true
  },
  {
    slug: "schoolStress",
    label: "How stressed are you from school?",
    type: "range",
    step: 5,
    sortOrder: 28,
    required: true
  },
  {
    slug: "freeTimeHours",
    label: "How much free time do you have daily?",
    type: "number",
    step: 5,
    sortOrder: 29,
    required: true
  },
  {
    slug: "timeManagementStruggles",
    label: "Where do you lose time most often?",
    type: "chips",
    step: 5,
    sortOrder: 30,
    required: true,
    options: [
      "Phone/social media",
      "Homework overload",
      "Late nights",
      "Procrastination",
      "Travel/commute",
      "Unplanned days"
    ]
  },
  {
    slug: "equipmentAccess",
    label: "What equipment or gym access do you have?",
    type: "single-choice",
    step: 5,
    sortOrder: 31,
    required: true,
    options: ["Full gym", "Basic gym", "Home equipment", "Field only", "No equipment"]
  },
  {
    slug: "currentRoutineQuality",
    label: "How strong is your current routine?",
    type: "range",
    step: 5,
    sortOrder: 32,
    required: true
  },
  {
    slug: "helpAreas",
    label: "What areas do you want help with most?",
    type: "chips",
    step: 5,
    sortOrder: 33,
    required: true,
    options: [
      "Weekly planning",
      "Recovery habits",
      "Nutrition basics",
      "Motivation",
      "Confidence",
      "Training balance",
      "Study routine",
      "Discipline and consistency"
    ]
  }
] as const;

export const onboardingSteps = [
  {
    id: 1,
    title: "Athlete identity",
    description: "Build the profile that powers every recommendation."
  },
  {
    id: 2,
    title: "Goals and blockers",
    description: "Capture the performance gaps, mindset, and short-term focus."
  },
  {
    id: 3,
    title: "Schedule reality",
    description: "Map school, training, games, and gym access."
  },
  {
    id: 4,
    title: "Recovery baseline",
    description: "Understand how your body is recovering between sessions."
  },
  {
    id: 5,
    title: "Mindset and support",
    description: "Discover what you need most to stay disciplined and confident."
  }
] as const;

export const defaultContentBlocks = [
  {
    key: "landing.hero",
    type: "hero",
    title: "Train like your future roster spot depends on it.",
    body:
      "Athlete Performance App turns your school schedule, training routine, recovery, and goals into one premium command center with AI-guided structure.",
    imageUrl: "/hero-athlete.svg",
    isEnabled: true,
    metadata: {
      eyebrow: "AI-powered athlete operating system",
      primaryCta: "Create your account",
      secondaryCta: "See the athlete dashboard",
      stats: [
        { value: "7-day", label: "adaptive weekly plan" },
        { value: "1 place", label: "for training, sleep, hydration, and school" },
        { value: "24/7", label: "motivation and consistency support" }
      ],
      chips: ["Training", "Recovery", "Nutrition", "Confidence", "Schedule", "Habits"]
    }
  },
  {
    key: "landing.features",
    type: "feature-grid",
    title: "Everything a serious young athlete needs to stay consistent.",
    body:
      "Plan hard sessions, protect recovery, monitor trends, and keep momentum when school pressure hits.",
    imageUrl: "/dashboard-preview.svg",
    isEnabled: true,
    metadata: {
      items: [
        {
          title: "Personalized dashboard",
          body: "See your current focus, recovery state, consistency score, and action items at a glance."
        },
        {
          title: "Smart onboarding",
          body: "Collect sport, position, school rhythm, training volume, and lifestyle habits in one premium flow."
        },
        {
          title: "Daily performance tracking",
          body: "Log sleep, energy, water, training load, mood, soreness, school stress, and game notes."
        },
        {
          title: "AI weekly planner",
          body: "Generate a practical week around school, training, gym, sleep targets, study blocks, and recovery."
        },
        {
          title: "Progress analytics",
          body: "Visualize sleep, motivation, consistency, recovery, and training trends over time."
        },
        {
          title: "Admin control center",
          body: "Update prompts, motivational copy, onboarding labels, and landing sections without changing code."
        }
      ]
    }
  },
  {
    key: "landing.testimonials",
    type: "testimonials",
    title: "Built for athletes balancing ambition with real life.",
    body: "Use seeded demo content today, then tailor the experience to your own program.",
    imageUrl: "/recovery-visual.svg",
    isEnabled: true,
    metadata: {
      items: [
        {
          quote:
            "It finally helped me see where my energy was leaking between school, practice, and sleep.",
          name: "Milan, 17",
          role: "Football winger"
        },
        {
          quote:
            "The planner feels like a coach and a calendar in one place. I stopped guessing what mattered each day.",
          name: "Sara, 16",
          role: "Volleyball outside hitter"
        },
        {
          quote:
            "Tracking soreness and motivation together made my bad weeks easier to catch before they became slumps.",
          name: "Niko, 18",
          role: "Basketball guard"
        }
      ]
    }
  },
  {
    key: "landing.cta",
    type: "cta",
    title: "Start with your current routine. Leave with a plan you can actually follow.",
    body:
      "Create your athlete profile, generate an AI-supported weekly system, and manage training consistency from one place.",
    imageUrl: "/training-visual.svg",
    isEnabled: true,
    metadata: {
      primaryCta: "Build my athlete profile",
      secondaryCta: "Go to login"
    }
  },
  {
    key: "dashboard.motivation",
    type: "quote",
    title: "Discipline gets easier when your day has structure.",
    body:
      "You do not need a perfect week. You need a repeatable one. Hit the essentials, protect recovery, and stack confidence.",
    imageUrl: "/training-visual.svg",
    isEnabled: true,
    metadata: {
      items: [
        "Win the first hour after school.",
        "Protect sleep like it affects your performance, because it does.",
        "Track the basics even on low-motivation days."
      ]
    }
  },
  {
    key: "dashboard.tips",
    type: "tips",
    title: "Coach-style reminders",
    body: "Quick habits that keep athletes organized, fueled, and ready.",
    imageUrl: "/recovery-visual.svg",
    isEnabled: true,
    metadata: {
      items: [
        "Pack training gear before bed when you have early sessions.",
        "Drink water during school hours, not just at practice.",
        "Use recovery blocks on your calendar so they actually happen."
      ]
    }
  },
  {
    key: "ai.prompt",
    type: "system",
    title: "Athlete recommendation prompt",
    body:
      "You are a performance planning assistant for young athletes. Give practical, motivating, non-medical guidance. Use the athlete profile to generate: a short summary, weekly schedule suggestions, training recommendations, recovery suggestions, nutrition guidance, habit-building advice, motivation support, daily focus tasks, performance insights, and improvement areas. Do not diagnose or make medical claims.",
    imageUrl: "",
    isEnabled: true,
    metadata: null
  }
] as const;

export const seededUsers = [
  {
    name: "Admin Coach",
    email: "admin@athleteapp.dev",
    phone: "+36 30 555 0101",
    password: "Admin1234!",
    role: Role.ADMIN
  },
  {
    name: "Demo Athlete",
    email: "athlete@athleteapp.dev",
    phone: "+36 30 555 0102",
    password: "Athlete1234!",
    role: Role.ATHLETE
  }
] as const;
