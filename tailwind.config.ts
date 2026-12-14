import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./i18n/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        sakani: {
          DEFAULT: "#123C3A",
          sand: "#F5F0E6",
          gold: "#C6A45B",
          charcoal: "#202725"
        }
      }
    }
  },
  plugins: []
};

export default config;
