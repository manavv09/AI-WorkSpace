import React, { useState } from 'react';
import { Sliders, X, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function SettingsDrawer() {
  const {
    apiMode, setApiMode,
    openaiKey, setOpenaiKey,
    hfKey, setHfKey,
    resetQuota,
    customPalette, setCustomPalette,
  } = useApp();

  const [open, setOpen] = useState(false);

  // Expose toggle globally so Layout can call it
  React.useEffect(() => {
    window.__toggleSettings = () => setOpen((p) => !p);
    return () => { delete window.__toggleSettings; };
  }, []);

  return (
    <div
      className={`fixed top-0 z-[1100] h-screen w-[380px] theme-surface border-l border-theme p-6 flex flex-col gap-5 transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${open ? 'right-0' : '-right-[400px]'}`}
      style={{ backdropFilter: 'blur(16px)' }}
    >
      <div className="flex justify-between items-center border-b border-borderColor/12 pb-4">
        <h3 className="font-heading text-lg font-semibold flex items-center gap-2">
          <Sliders size={18} /> Config Settings
        </h3>
        <button onClick={() => setOpen(false)} className="text-muted hover:text-primary transition"><X size={20} /></button>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-heading font-medium">AI Mode</label>
        <select value={apiMode} onChange={(e) => setApiMode(e.target.value)} className="input-field">
          <option value="mock">Local Simulated Engine (Instant &amp; Offline)</option>
          <option value="live">Live Endpoint Connection (API Keys Required)</option>
        </select>
      </div>

      {apiMode === 'live' && (
        <div className="flex flex-col gap-4 animate-[toast-in_0.3s_forwards]">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-heading font-medium">OpenAI API Key</label>
            <input type="password" value={openaiKey} onChange={(e) => setOpenaiKey(e.target.value)} placeholder="sk-proj-..." className="input-field" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-heading font-medium">Hugging Face API Token</label>
            <input type="password" value={hfKey} onChange={(e) => setHfKey(e.target.value)} placeholder="hf_..." className="input-field" />
          </div>
          <p className="text-xs text-muted">API Keys are stored client-side in browser <code>localStorage</code>. They never touch third-party servers.</p>
        </div>
      )}

      <div className="flex flex-col gap-2 mt-4">
        <label className="text-sm font-heading font-medium">Reset Controls</label>
        <div className="flex flex-col gap-2">
          <button onClick={resetQuota} className="btn-secondary justify-center">
            <RotateCcw size={16} /> Reset Usage Counts
          </button>
          {customPalette && (
            <button onClick={() => { setCustomPalette(null); setOpen(false); }} className="btn-secondary justify-center text-accentPink border-accentPink/30 hover:border-accentPink">
              <RotateCcw size={16} /> Reset Workspace Theme
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
