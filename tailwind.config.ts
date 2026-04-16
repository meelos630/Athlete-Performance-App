import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    container: {
      center: true,
      padding: "1.25rem",
      screens: {
        "2xl": "1280px"
      }
    },
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: "hsl(var(--card))",
        "card-foreground": "hsl(var(--card-foreground))",
        popover: "hsl(var(--popover))",
        "popover-foreground": "hsl(var(--popover-foreground))",
        primary: "hsl(var(--primary))",
        "primary-foreground": "hsl(var(--primary-foreground))",
        secondary: "hsl(var(--secondary))",
        "secondary-foreground": "hsl(var(--secondary-foreground))",
        muted: "hsl(var(--muted))",
        "muted-foreground": "hsl(var(--muted-foreground))",
        accent: "hsl(var(--accent))",
        "accent-foreground": "hsl(var(--accent-foreground))",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        surface: "hsl(var(--surface))",
        brand: {
          50: "#eefdf7",
          100: "#d0f8e7",
          200: "#a5efd0",
          300: "#70e0b2",
          400: "#34c890",
          500: "#13ad74",
          600: "#0a8c5e",
          700: "#0b704d",
          800: "#0d593e",
          900: "#0d4934"
        },
        energy: {
          100: "#fff2d6",
          200: "#ffd07b",
          300: "#ffb648"
        }
      },
      fontFamily: {
        sans: ["var(--font-manrope)", "ui-sans-serif", "system-ui"],
        display: ["var(--font-space-grotesk)", "ui-sans-serif", "system-ui"]
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(255,255,255,0.03), 0 24px 80px rgba(6, 182, 140, 0.16)",
        panel: "0 30px 90px rgba(2, 6, 23, 0.32)"
      },
      backgroundImage: {
        "hero-grid":
          "radial-gradient(circle at top left, rgba(16,185,129,0.18), transparent 32%), radial-gradient(circle at bottom right, rgba(245,158,11,0.16), transparent 30%), linear-gradient(135deg, rgba(15,23,42,0.94), rgba(2,6,23,0.92))",
        "surface-grid":
          "linear-gradient(rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.08) 1px, transparent 1px)"
      },
      animation: {
        float: "float 10s ease-in-out infinite",
        pulseSoft: "pulseSoft 5s ease-in-out infinite"
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" }
        },
        pulseSoft: {
          "0%, 100%": { opacity: 0.8 },
          "50%": { opacity: 1 }
        }
      }
    }
  },
  plugins: []
};

export default config;
