import { useState } from 'react';
import { Sparkles, X, Gem, Copy } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function PromptCraft({ onClose }) {
  const { incrementQuota, showToast, apiMode, openaiKey } = useApp();
  const [raw, setRaw] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [engine, setEngine] = useState('gpt');
  const [complexity, setComplexity] = useState('rich');
  const [formatting, setFormatting] = useState(true);
  const [negatives, setNegatives] = useState(true);

  const optimize = async () => {
    if (!raw.trim()) { showToast('Type a draft prompt.', 'warning'); return; }
    incrementQuota(); setLoading(true); setOutput('');
    try {
      if (apiMode === 'live' && openaiKey) {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${openaiKey}` },
          body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: `Act as an expert Prompt Engineer. Optimize: "${raw}"\nEngine: ${engine}. Style: ${complexity}. Formatting: ${formatting}. Negatives: ${negatives}.\nOutput ONLY the expanded prompt, no backticks.` }], temperature: 0.7 }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setOutput(data.choices[0].message.content.trim());
      } else {
        await new Promise(r => setTimeout(r, 900));
        setOutput(localOptimize(raw, engine, complexity, formatting, negatives));
      }
      showToast('Prompt polished!', 'success');
    } catch (err) {
      showToast(`Error: ${err.message}. Offline mode.`, 'error');
      setOutput(localOptimize(raw, engine, complexity, formatting, negatives));
    } finally { setLoading(false); }
  };

  const localOptimize = (r, eng, sty, fmt, neg) => {
    const lower = r.toLowerCase();
    if (eng === 'midjourney' || eng === 'sd') {
      let o = r;
      if (lower.includes('photo') || lower.includes('real')) o += ', realistic skin texture, shallow depth of field, cinematic lighting, 8k';
      else o += ', intricate details, hyper-detailed render, dramatic atmosphere';
      if (eng === 'midjourney') o += ' --ar 16:9 --v 6.0 --stylize 250';
      else o += ' --seed 42 --steps 35';
      if (neg) o += eng === 'midjourney' ? ' --no blurry, low-quality, bad anatomy, watermark' : '\n\n[Negative: blurry, low-res, extra fingers, watermark, oversaturated]';
      return o;
    }
    let role = 'Expert Subject Matter Specialist';
    if (lower.includes('code') || lower.includes('python')) role = 'Principal Software Architect';
    else if (lower.includes('write') || lower.includes('story')) role = 'Elite Creative Writer';
    let out = '';
    if (sty === 'role') out += `[ACT PERSONA]\nYou are a ${role} with deep expertise in: "${r}".\n\n`;
    out += `[INSTRUCTION GOAL]\nExecute: "${r}". Provide a comprehensive, refined solution.\n\n`;
    if (sty === 'rich') out += `[CONTEXT]\nGo beyond generic summaries. Incorporate edge cases and modern standards.\n\n`;
    if (sty === 'minimalist') out += `[RULES]\n- Zero fluff. Be direct and concise.\n\n`;
    if (fmt) out += `[FORMAT]\n- Use markdown headings.\n- Bulleted lists for parameters.\n- Code blocks for code.\n\n`;
    if (neg) out += `[CONSTRAINTS]\n- No placeholder text.\n- No passive sentences.\n- No preamble.`;
    return out.trim();
  };

  return (
    <>
      <div className="px-6 py-4 border-b border-borderColor/12 flex justify-between items-center">
        <div className="flex items-center gap-3"><Sparkles size={20} className="text-accentPurple" /><h3 className="font-heading text-lg font-semibold">PromptCraft — Prompt Optimizer</h3></div>
        <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:bg-white/10 hover:text-white transition"><X size={18} /></button>
      </div>
      <div className="flex-grow overflow-y-auto p-6 grid grid-cols-[1.2fr_1fr] gap-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2"><label className="text-sm font-heading font-medium">Raw Prompt</label><textarea value={raw} onChange={e => setRaw(e.target.value)} placeholder="e.g. 'write a python script to pull weather data'" className="input-field min-h-[180px] resize-none" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2"><label className="text-sm font-heading font-medium">Target Engine</label><select value={engine} onChange={e => setEngine(e.target.value)} className="input-field"><option value="gpt">GPT / Claude</option><option value="midjourney">Midjourney V6</option><option value="sd">Stable Diffusion XL</option></select></div>
            <div className="flex flex-col gap-2"><label className="text-sm font-heading font-medium">Style</label><select value={complexity} onChange={e => setComplexity(e.target.value)} className="input-field"><option value="rich">Highly Detailed</option><option value="minimalist">Strict & Rule-Based</option><option value="role">Role-Based Persona</option></select></div>
          </div>
          <div className="flex gap-4 text-xs">
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={formatting} onChange={e => setFormatting(e.target.checked)} className="accent-accentPurple" /> Output Formatting</label>
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={negatives} onChange={e => setNegatives(e.target.checked)} className="accent-accentPurple" /> Negative Constraints</label>
          </div>
          <button onClick={optimize} disabled={loading} className="btn-primary"><Gem size={16} />{loading ? 'Polishing...' : 'Polish Prompt'}</button>
        </div>
        <div className="output-panel">
          <label className="text-sm font-heading font-medium">Optimized Prompt</label>
          <div className="output-box min-h-[250px] font-mono text-sm">{loading ? <div className="skeleton-loader" /> : output || <span className="text-gray-500">Optimized prompt will appear here.</span>}</div>
          <button onClick={() => { navigator.clipboard.writeText(output); showToast('Copied!', 'success'); }} className="btn-secondary justify-center"><Copy size={16} /> Copy Prompt</button>
        </div>
      </div>
    </>
  );
}
