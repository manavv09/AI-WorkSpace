import { useEffect } from 'react';
import Layout from './components/Layout';
import SettingsDrawer from './components/SettingsDrawer';
import ToastContainer from './components/ToastContainer';
import ArtForge from './components/tools/ArtForge';
import SynapseText from './components/tools/SynapseText';
import ByteCode from './components/tools/ByteCode';
import PsycheAI from './components/tools/PsycheAI';
import PromptCraft from './components/tools/PromptCraft';
import AetherVoice from './components/tools/AetherVoice';
import BioMorph from './components/tools/BioMorph';
import ChromaGPT from './components/tools/ChromaGPT';
import { useApp } from './context/AppContext';

const toolModals = {
  'image-gen': ArtForge,
  'summarizer': SynapseText,
  'code-helper': ByteCode,
  'sentiment': PsycheAI,
  'prompt-opt': PromptCraft,
  'voice-assistant': AetherVoice,
  'bio-gen': BioMorph,
  'color-gen': ChromaGPT,
};

export default function App() {
  const { activeTool, setActiveTool } = useApp();
  const ActiveModal = activeTool ? toolModals[activeTool] : null;

  useEffect(() => {
    const handleHash = () => {
      const rawHash = window.location.hash.slice(1);
      const params = new URLSearchParams(rawHash);
      const toolId = params.get('tool');
      if (toolId && toolModals[toolId]) {
        setActiveTool(toolId);
      } else {
        setActiveTool(null);
      }
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [setActiveTool]);

  return (
    <>
      <Layout />

      {/* Tool Modal Overlay */}
      <div
        className={`fixed inset-0 z-[1000] flex items-center justify-center transition-opacity duration-300 ${activeTool ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        style={{ background: 'rgba(5,5,8,0.85)', backdropFilter: 'blur(20px)' }}
        onClick={(e) => { if (e.target === e.currentTarget) setActiveTool(null); }}
      >
        {ActiveModal && (
          <div
            className={`w-[90%] max-w-[1000px] h-[85vh] theme-surface border border-theme rounded-2xl flex flex-col overflow-hidden transition-transform duration-400 ${activeTool ? 'scale-100' : 'scale-95'}`}
            style={{ boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}
          >
            <ActiveModal onClose={() => {
              window.location.hash = '';
              setActiveTool(null);
            }} />
          </div>
        )}
      </div>

      <SettingsDrawer />
      <ToastContainer />
    </>
  );
}
