# AI Workspace — Premium Web-Native AI Workbench

AI Workspace is a premium, centralized browser-based developer dashboard housing eight modular AI utilities. Built with a sleek dark glassmorphic design system using React, Vite, and Tailwind CSS, it connects dynamically to live API endpoints (OpenAI / Hugging Face) or falls back to locally simulated offline engines.

> [!IMPORTANT]
> **Active Production Environment:** This project is under active production. API configurations are maintained client-side in browser `localStorage`.

---

## 🚀 Interactive Tools & Features

1. **ArtForge (AI Image Stylist)**
   - Custom prompts image generator utilizing stable-diffusion/canvas layers.
   - Adjust brightness, contrast, saturation, and blur in real time.
   - Saves/downloads images with your visual adjustments baked directly into the PNG.

2. **ChromaGPT (Color Palette Synthesizer)**
   - Generates 5-color harmonized palettes based on mood themes.
   - Safely parses and resolves 3-digit and 6-digit hex codes.
   - **Workspace Applier:** Instantly click "Apply to App" to override the entire application's color theme variables dynamically in real-time.

3. **ByteCode (Code Translator)**
   - Cross-language syntax translator (JavaScript, Python, C++, Go, Java).
   - Custom single-pass regex syntax highlighter ensuring robust HTML output without markup corruption.

4. **AetherVoice (Speech Assistant)**
   - Browser Web Speech SpeechRecognition listener and SpeechSynthesis speaker.
   - Features customized narrator voices selections (Nova, Nexus, Echo).
   - Employs garbage-collection-safe refs preventing audio truncation on long replies.

5. **PsycheAI (Sentiment Analyzer)**
   - Real-time text tone diagnostic board.
   - Computes complex lexical scores and renders them on an interactive HTML5 Canvas radar chart.

6. **SynapseText (AI Summarizer)**
   - Document condensing tool supporting multiple formats and narrative tones.
   - Output box renders in a fully editable textarea for manual fine-tuning.

7. **BioMorph (Profile Wizard)**
   - Career bios, elevator pitches, and resume introductory summaries builder.
   - Renders in an editable copy block for quick editing.

8. **PromptCraft (Prompt Optimizer)**
   - Translates raw prompts drafts into rich, structured instruction templates utilizing subject-based personas and negative constraints.

---

## 🛠️ Tech Stack & Architecture

- **Core Framework:** React 19 + Vite 8 (Hot Module Replacement)
- **Styling:** Tailwind CSS v3 (Custom spacing/color variables maps) + Vanilla CSS glassmorphic tokens in `src/index.css`
- **Icons:** Lucide React
- **Browser APIs:** HTML5 Canvas, Web Speech Synthesis & Recognition, LocalStorage API

---

## 💻 Developer Setup & Installation

### 1. Clone & Install Dependencies
First, install the package dependencies:
```bash
npm install
```

### 2. Run the Development Server
Start the Vite HMR server locally:
```bash
npm run dev
```

### 3. Build for Production
Bundle and optimize assets for deployment:
```bash
npm run build
```

### 4. Run Linter
Verify code style consistency and compliance:
```bash
npm run lint
```

---

## 🔐 API Security & Quotas
- API keys (OpenAI / Hugging Face) are stored entirely in your local browser storage. They never transit through intermediate servers.
- A daily compute quota is enforced locally (default: 50 runs per day) to manage rate limits. Reset usage counts inside the **Config Settings** drawer in the sidebar.
