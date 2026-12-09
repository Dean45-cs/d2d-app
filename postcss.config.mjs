import { fileURLToPath } from "node:url";

const config = {
  plugins: {
    "@tailwindcss/postcss": {},
    // Nach Tailwind: macht das Ergebnis fuer aeltere Android-Browser lesbar (Galaxy Tab A & Co.).
    [fileURLToPath(new URL("./postcss-legacy.mjs", import.meta.url))]: {},
  },
};

export default config;
