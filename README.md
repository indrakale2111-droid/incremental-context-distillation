# Incremental Context Distillation 2.0

A demonstration of an LLM memory management technique that uses a tiered system of **Short-Term Memory (STM)** and **Long-Term Memory (LTM)** to enable long, coherent conversations with Google's Gemini.

Instead of sending an ever-growing chat history to the model, older messages are periodically distilled into compact summaries, so important context is kept while token usage stays under control.

## Tech Stack

- React 19 and TypeScript
- Vite 6
- Google Gemini (`@google/genai`) and OpenAI / OpenRouter (`openai`)
- `react-markdown`, `remark-gfm`, `react-syntax-highlighter`
- `driver.js` for the onboarding tour

## Project Structure

```
├── App.tsx                  # Main application component
├── index.tsx / index.html   # App entry point
├── components/              # UI components (chat, memory view, modals, themes)
├── hooks/                   # useMemoryManager, useTour
├── services/                # geminiService.ts (LLM API calls)
├── constants.ts, types.ts   # Shared constants and types
├── demo_session.json        # Sample conversation for demo purposes
├── onboarding/, assets/     # Images
└── vite.config.ts           # Vite configuration
```

## Getting Started

**Prerequisites:** [Node.js](https://nodejs.org/) 18 or newer

1. Clone the repository:

   ```bash
   git clone https://github.com/indrakale2111-droid/incremental-context-distillation.git
   cd incremental-context-distillation
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. (Optional) Create a file named `.env.local` in the project root and add your own API keys:

   ```
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   VITE_OPENROUTER_API_KEY=your_openrouter_api_key_here
   ```

   You can also enter your API keys inside the app's settings. They are then stored only in your own browser.

4. Start the development server:

   ```bash
   npm run dev
   ```

   The app runs at http://localhost:3000.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build the app for production |
| `npm run preview` | Preview the production build locally |

## Security Note

Never commit API keys. `.env` files are listed in `.gitignore`. Anything prefixed with `VITE_` is bundled into the browser build, so use personal or restricted keys only.

Maintained by indrakale2111-droid