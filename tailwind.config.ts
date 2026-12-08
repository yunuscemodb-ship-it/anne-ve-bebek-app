import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          cream: "#FFFDF9",
          beige: "#F5F0E6",
          pink: "#FCE7F3",
          pinkDark: "#DB2777",
          blue: "#E0F2FE",
          blueDark: "#0284C7",
          green: "#DCFCE7",
          greenDark: "#16A34A",
          ink: "#292524",
        },
      },
      borderRadius: {
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
      boxShadow: {
        soft: "0 10px 30px -10px rgba(41, 37, 36, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
