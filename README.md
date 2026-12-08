# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.


## Update 3.1 (budget, starting point, hotels)

- **Trip Planner** now works with your real budget: transport (from your starting point)
  + hotel (2 to 5 star) + food + fees. Rules are in `src/utils/budget.js`.
- **Starting point**: choose any city, type coordinates or use GPS (`LocationPicker`).
  The Nearest Places section and the Planner share it (`LocationContext`).
- **Hotels by star** near every destination: `src/data/hotels.js` (sample data).


## Final version (Update 4)

- Real nature photo hero, no illustration. Photos: `npm run get-images`.
- Destinations shown in an Overlapping Slider with a "View Details" button.
- Trip Planner with a real price table (`src/data/costs.js`), 1-5 star hotels,
  travel by bus / train / car, price range and a "Make it fit your budget" grid.
- Free AI chatbot (Groq or Gemini) with a basic built-in backup. `npm run check-ai` in `server`.

## Contact form email

New contact messages are saved in MySQL and also emailed to the owner (free, via Resend).
Setup: `EMAIL-SETUP.txt`. Test: `npm run check-mail` in the `server` folder.
