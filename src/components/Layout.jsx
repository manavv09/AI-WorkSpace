import {
  Zap, LayoutGrid, Sliders, Info,
  Image, FileText, Code2, HeartHandshake, Sparkles, Mic, UserCheck, Palette, Settings,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const tools = [
  { id: 'image-gen', name: 'ArtForge', desc: 'AI-powered image synthesizer. Write custom prompts and inject creative styles to compose artwork.', badge: 'Creative', color: 'purple', Icon: Image },
  { id: 'summarizer', name: 'SynapseText', desc: 'Text condensing engine. Summarize long paragraphs and restructure writing into various tones.', badge: 'Writing', color: 'cyan', Icon: FileText },
  { id: 'code-helper', name: 'ByteCode', desc: 'Translates and documents source code dynamically across multiple development environments.', badge: 'Coding', color: 'emerald', Icon: Code2 },
  { id: 'sentiment', name: 'PsycheAI', desc: 'Emotion and sentiment diagnostic board. Graph text temperaments and observe visual expressions.', badge: 'Analysis', color: 'pink', Icon: HeartHandshake },
  { id: 'prompt-opt', name: 'PromptCraft', desc: 'Transforms simple inputs into descriptive instructions optimized for LLM prompting standards.', badge: 'Utility', color: 'purple', Icon: Sparkles },
  { id: 'voice-assistant', name: 'AetherVoice', desc: 'Speak directly with an AI assistant. Real-time microphone listening and interactive speech synthesis.', badge: 'Speech', color: 'cyan', Icon: Mic },
  { id: 'bio-gen', name: 'BioMorph', desc: 'Generates professional summaries, profiles, and media introductions based on experience maps.', badge: 'Career', color: 'emerald', Icon: UserCheck },
  { id: 'color-gen', name: 'ChromaGPT', desc: 'Enter mood themes and construct aesthetic color models with real-time UI application tests.', badge: 'Design', color: 'pink', Icon: Palette },
];

const colorMap = {
  purple: { bg: 'bg-accentPurple/10', text: 'text-accentPurple', border: 'hover:border-accentPurple', glow: 'hover:shadow-[0_10px_30px_-10px_rgba(139,92,246,0.35)]', badgeBg: 'group-hover:bg-accentPurple/20 group-hover:text-accentPurple' },
  cyan: { bg: 'bg-accentCyan/10', text: 'text-accentCyan', border: 'hover:border-accentCyan', glow: 'hover:shadow-[0_10px_30px_-10px_rgba(6,182,212,0.35)]', badgeBg: 'group-hover:bg-accentCyan/20 group-hover:text-accentCyan' },
  emerald: { bg: 'bg-accentEmerald/10', text: 'text-accentEmerald', border: 'hover:border-accentEmerald', glow: 'hover:shadow-[0_10px_30px_-10px_rgba(16,185,129,0.35)]', badgeBg: 'group-hover:bg-accentEmerald/20 group-hover:text-accentEmerald' },
  pink: { bg: 'bg-accentPink/10', text: 'text-accentPink', border: 'hover:border-accentPink', glow: 'hover:shadow-[0_10px_30px_-10px_rgba(236,72,153,0.35)]', badgeBg: 'group-hover:bg-accentPink/20 group-hover:text-accentPink' },
};

function ToolCard({ tool, onClick }) {
  const c = colorMap[tool.color];
  return (
    <a
      href={`#tool=${tool.id}`}
      onClick={onClick}
      className={`group glass-panel p-6 cursor-pointer transition-all duration-300 hover:-translate-y-1 ${c.border} ${c.glow} flex flex-col relative overflow-hidden`}
    >
      <div className={`w-12 h-12 ${c.bg} ${c.text} rounded-xl flex items-center justify-center mb-4 border border-white/5`}>
        <tool.Icon size={22} />
      </div>
      <h3 className="font-heading text-lg font-semibold mb-2">{tool.name}</h3>
      <p className="text-sm text-muted flex-grow mb-5 leading-relaxed">{tool.desc}</p>
      <span className={`self-start text-[0.7rem] font-semibold px-2.5 py-1 rounded-full theme-overlay text-muted border border-theme uppercase tracking-wider transition-all duration-300 ${c.badgeBg}`}>
        {tool.badge}
      </span>
    </a>
  );
}

export default function Layout() {
  const { quotaUsed, quotaMax, activeTool, setActiveTool, showToast } = useApp();

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-[280px] theme-surface border-r border-theme p-6 flex flex-col fixed h-screen z-50" style={{ backdropFilter: 'blur(16px)' }}>
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-gradient-to-br from-accentPurple to-accentCyan rounded-xl flex items-center justify-center text-white" style={{ boxShadow: '0 0 15px rgba(139,92,246,0.4)' }}>
            <Zap size={20} />
          </div>
          <span className="text-xl font-heading font-bold text-primary">AI Workspace</span>
        </div>

        <nav className="flex flex-col gap-2 flex-grow">
          <button
            onClick={() => { window.location.hash = ''; setActiveTool(null); }}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all text-left border-y border-r border-l-[3px] ${
              activeTool === null
                ? 'border-y-transparent border-r-transparent border-l-accentPurple bg-bgSurface text-primary'
                : 'border-transparent hover:border-borderColor text-muted hover:text-primary hover:bg-bgSurface'
            }`}
          >
            <LayoutGrid size={18} /> Dashboard
          </button>
          <button onClick={() => window.__toggleSettings?.()} className="flex items-center gap-3 px-4 py-3 text-muted hover:text-primary hover:bg-bgSurface rounded-xl font-medium transition-all border border-transparent hover:border-borderColor text-left">
            <Sliders size={18} /> Settings &amp; Keys
          </button>
          <button onClick={() => showToast('AI Workspace v2.0 — Premium Web-Native AI Workbench, built with React + Tailwind.', 'info')} className="flex items-center gap-3 px-4 py-3 text-muted hover:text-primary hover:bg-bgSurface rounded-xl font-medium transition-all border border-transparent hover:border-borderColor text-left">
            <Info size={18} /> About Suite
          </button>
        </nav>

        <div className="border-t border-borderColor/12 pt-5 flex flex-col gap-4">
          <div className="theme-overlay border border-theme rounded-xl p-4">
            <div className="flex justify-between text-xs text-muted mb-2">
              <span>Daily Compute</span>
              <span>{quotaUsed} / {quotaMax} runs</span>
            </div>
            <div className="w-full h-1.5 theme-overlay rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-accentPurple to-accentCyan rounded-full transition-all duration-500" style={{ width: `${Math.min((quotaUsed / quotaMax) * 100, 100)}%` }} />
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-grow ml-[280px] p-8 min-h-screen flex flex-col">
        <header className="flex flex-col gap-6 mb-10 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-4xl font-heading font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">Welcome to AI Workspace</h1>
            <p className="text-muted mt-3 max-w-2xl leading-7">Your centralized home page for all eight AI tools. Browse the toolbox below, open any module instantly, and access powerful AI workflows from one spot.</p>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-sm text-muted">
              <span className="w-2 h-2 bg-accentEmerald rounded-full inline-block" />
              All Systems Nominal
            </div>
            <button onClick={() => window.__toggleSettings?.()} className="btn-secondary">
              <Settings size={16} /> Configure APIs
            </button>
          </div>
        </header>

        <section className="grid gap-6 mb-10 xl:grid-cols-[1.45fr_0.95fr]">
          <div className="theme-surface border border-theme rounded-3xl p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-muted mb-2">Home</p>
                <h2 className="text-2xl font-semibold text-primary">Your AI toolkit in one place</h2>
              </div>
              <div className="rounded-3xl theme-overlay px-4 py-2 text-xs uppercase tracking-[0.3em] text-muted">Launch</div>
            </div>
            <p className="text-muted leading-7 mb-6">This home page gives you fast access to every available AI tool. Select a tool from the quick links on the right or scroll down to explore them with descriptions and one-click launches.</p>
            <div className="grid sm:grid-cols-2 gap-4">
              {tools.slice(0, 4).map((tool) => (
                <div key={tool.id} className="rounded-3xl border border-theme theme-overlay p-4">
                  <p className="text-sm text-primary font-semibold">{tool.name}</p>
                  <p className="text-xs text-muted mt-2">{tool.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="theme-surface border border-theme rounded-3xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-primary">Tool Links</h3>
              <span className="text-xs uppercase tracking-[0.24em] text-muted">Quick launch</span>
            </div>
            <div className="space-y-3">
              {tools.map((tool) => (
                <a
                  key={tool.id}
                  href={`#tool=${tool.id}`}
                  onClick={() => showToast(`Opened ${tool.name}`, 'info')}
                  className="block w-full rounded-2xl border border-theme theme-overlay px-4 py-3 text-left transition hover:border-accentCyan hover:bg-accentCyan/5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-primary">{tool.name}</p>
                      <p className="text-sm text-muted">{tool.badge}</p>
                    </div>
                    <span className="text-sm text-accentCyan">Launch</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-5 flex-grow">
          {tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} onClick={() => { setActiveTool(tool.id); showToast(`Opened ${tool.name}`, 'info'); }} />
          ))}
        </section>
      </main>
    </div>
  );
}

<div>
    <p>
      Lorem ipsum dolor sit amet 
      consectetur, adipisicing elit. Voluptatibus, 
      velit! Sunt earum quia, enim libero magni aperiam sint. 
      Neque consequatur voluptates architecto saepe odit voluptatibus 
      laborum rerum! Exercitationem, dolore corporis.
    </p>
</div>

  