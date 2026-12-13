import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#510f84",
          purple: "#8c01de",
          aubergine: "#19092a",
          lime: "#e4fc56",
          ink: "#302652",
          paper: "#f4f3f8",
        },
      },
      borderRadius: {
        DEFAULT: "5px",
      },
    },
  },
  plugins: [],
};

export default config;
