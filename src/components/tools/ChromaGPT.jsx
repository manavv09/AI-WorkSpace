import { useState } from 'react';
import { Palette, X, Paintbrush, Copy } from 'lucide-react';
import { useApp } from '../../context/AppContext';

function hslToHex(h, s, l) {
  l /= 100; const a = s * Math.min(l, 1 - l) / 100;
  const f = n => { const k = (n + h / 30) % 12; const c = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1); return Math.round(255 * c).toString(16).padStart(2, '0'); };
  return `#${f(0)}${f(8)}${f(4)}`;
}


function isLight(hex) {
  let c = hex.replace('#', '');
  if (c.length === 3) {
    c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
  }
  const r = parseInt(c.substr(0, 2), 16), g = parseInt(c.substr(2, 2), 16), b = parseInt(c.substr(4, 2), 16);
  return isNaN(r) || isNaN(g) || isNaN(b) ? false : ((r * 299) + (g * 587) + (b * 114)) / 1000 >= 128;
}

export default function ChromaGPT({ onClose }) {
  const { incrementQuota, showToast, apiMode, openaiKey, setCustomPalette } = useApp();
  const [prompt, setPrompt] = useState('');
  const [temp, setTemp] = useState('any');
  const [palette, setPalette] = useState(['#1e1e2e', '#313244', '#89b4fa', '#a6e3a1', '#cdd6f4']);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!prompt.trim()) { showToast('Describe a mood theme.', 'warning'); return; }
    incrementQuota(); setLoading(true);
    try {
      if (apiMode === 'live' && openaiKey) {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${openaiKey}` },
          body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: `Generate 5 harmonized hex colors for: "${prompt}". Temp: ${temp}. Return JSON: {"colors":["#hex","#hex","#hex","#hex","#hex"]}` }], response_format: { type: 'json_object' }, temperature: 0.7 }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const parsed = JSON.parse(data.choices[0].message.content);
        const colors = parsed.colors || Object.values(parsed)[0];
        if (Array.isArray(colors) && colors.length >= 5) setPalette(colors.slice(0, 5));
        else throw new Error('Invalid format');
      } else {
        await new Promise(r => setTimeout(r, 800));
        setPalette(localColors(prompt, temp));
      }
      showToast('Palette synthesized!', 'success');
    } catch (err) {
      showToast(`Error: ${err.message}. Offline mode.`, 'error');
      setPalette(localColors(prompt, temp));
    } finally { setLoading(false); }
  };

  const localColors = (p, t) => {
    const lower = p.toLowerCase();
    const presets = [
      { keys: ['matrix', 'hacker', 'terminal', 'code'], colors: ['#040807', '#0c1512', '#00ff66', '#10b981', '#f0fdf4'] },
      { keys: ['cyberpunk', 'neon', 'synthwave', 'tokyo'], colors: ['#0f051d', '#1c0d3a', '#ec4899', '#06b6d4', '#f8fafc'] },
      { keys: ['sunset', 'beach', 'summer', 'ocean'], colors: ['#2e1509', '#54260d', '#f97316', '#eab308', '#fef3c7'] },
      { keys: ['autumn', 'forest', 'cozy', 'coffee'], colors: ['#1c130d', '#332218', '#b45309', '#f59e0b', '#fed7aa'] },
      { keys: ['matcha', 'tea', 'nature', 'mint'], colors: ['#0b160e', '#162e1e', '#15803d', '#86efac', '#f0fdf4'] },
      { keys: ['nordic', 'ice', 'snow', 'winter'], colors: ['#0b0f19', '#151d30', '#38bdf8', '#7dd3fc', '#f0f9ff'] },
      { keys: ['sakura', 'cherry', 'pink', 'blossom'], colors: ['#1f0a14', '#3d1226', '#f472b6', '#fbcfe8', '#fff1f2'] },
    ];
    for (const pr of presets) if (pr.keys.some(k => lower.includes(k))) return pr.colors;
    let hash = 0; for (let i = 0; i < p.length; i++) hash = p.charCodeAt(i) + ((hash << 5) - hash);
    let baseHue = Math.abs(hash) % 360;
    if (t === 'cool') baseHue = 180 + (Math.abs(hash) % 100);
    else if (t === 'warm') baseHue = Math.abs(hash) % 60;
    else if (t === 'pastel') return [hslToHex(baseHue, 40, 25), hslToHex(baseHue, 35, 35), hslToHex((baseHue + 40) % 360, 60, 75), hslToHex((baseHue + 160) % 360, 50, 80), hslToHex(baseHue, 15, 95)];
    return [hslToHex(baseHue, 60, 8), hslToHex(baseHue, 50, 15), hslToHex((baseHue + 30) % 360, 80, 55), hslToHex((baseHue + 150) % 360, 80, 65), '#f8fafc'];
  };

  const cssVars = `:root {\n  --color-bg: ${palette[0]};\n  --color-surface: ${palette[1]};\n  --color-primary: ${palette[2]};\n  --color-secondary: ${palette[3]};\n  --color-text: ${palette[4]};\n}`;

  return (
    <>
      <div className="px-6 py-4 border-b border-borderColor/12 flex justify-between items-center">
        <div className="flex items-center gap-3"><Palette size={20} className="text-accentPink" /><h3 className="font-heading text-lg font-semibold">ChromaGPT — Color Palette Synthesizer</h3></div>
        <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:bg-white/10 hover:text-white transition"><X size={18} /></button>
      </div>
      <div className="flex-grow overflow-y-auto p-6 grid grid-cols-[1.2fr_1fr] gap-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2"><label className="text-sm font-heading font-medium">Visual Mood</label><textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="e.g. 'cozy autumn cabin', 'cyberpunk neon'" className="input-field min-h-[180px] resize-none" /></div>
          <div className="flex flex-col gap-2"><label className="text-sm font-heading font-medium">Temperature</label><select value={temp} onChange={e => setTemp(e.target.value)} className="input-field"><option value="any">No Constraint</option><option value="cool">Cool (Blues, Purples)</option><option value="warm">Warm (Reds, Oranges)</option><option value="pastel">Pastel / Soft</option></select></div>
          <button onClick={generate} disabled={loading} className="btn-primary"><Paintbrush size={16} />{loading ? 'Synthesizing...' : 'Synthesize Palette'}</button>
        </div>
        <div className="output-panel">
          <label className="text-sm font-heading font-medium">Palette & UI Mockup</label>
          <div className="flex flex-col gap-4 flex-grow">
            {/* Swatches */}
            <div className="grid grid-cols-5 h-[90px] rounded-xl overflow-hidden border border-borderColor/12">
              {palette.map((hex, i) => (
                <div key={i} onClick={() => { navigator.clipboard.writeText(hex); showToast(`Copied ${hex}!`, 'success'); }}
                  className="h-full flex flex-col justify-end items-center pb-2 cursor-pointer transition-all hover:flex-grow font-mono text-[0.7rem] font-bold"
                  style={{ backgroundColor: hex, color: isLight(hex) ? 'rgba(0,0,0,0.7)' : 'rgba(255,255,255,0.85)', textShadow: isLight(hex) ? '0 1px 1px rgba(255,255,255,0.3)' : '0 1px 2px rgba(0,0,0,0.5)' }}>
                  {hex.toUpperCase()}
                </div>
              ))}
            </div>
            {/* Live Mock */}
            <div className="border border-borderColor/12 rounded-xl p-4 flex flex-col gap-2" style={{ backgroundColor: palette[0], color: palette[4] }}>
              <div className="flex justify-between text-[0.7rem] border-b pb-2 font-bold" style={{ borderColor: palette[1] }}>
                <span>Preview Dashboard</span><span>Home • Services • Contact</span>
              </div>
              <div className="py-3 text-center">
                <h5 className="text-base font-heading font-semibold" style={{ color: palette[2] }}>Modern App Layout</h5>
                <p className="text-[0.65rem] mt-1" style={{ color: palette[3] }}>Rendered using the active synthesized palette.</p>
                <button className="text-[0.65rem] px-3 py-1.5 rounded-lg border-none mt-2 cursor-pointer font-semibold" style={{ backgroundColor: palette[2], color: isLight(palette[2]) ? '#000' : '#fff' }}>Primary Button</button>
              </div>
            </div>
          </div>
          <div className="flex gap-2 w-full">
            <button onClick={() => { navigator.clipboard.writeText(cssVars); showToast('CSS Variables copied!', 'success'); }} className="btn-secondary flex-grow justify-center"><Copy size={16} /> Copy CSS</button>
            <button onClick={() => { setCustomPalette(palette); showToast('Workspace theme updated!', 'success'); }} className="btn-primary flex-grow justify-center"><Palette size={16} /> Apply to App</button>
          </div>
        </div>
      </div>
    </>
  );
}
