import { useState } from 'react';
import { FileText, X, Wand2, Copy } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function SynapseText({ onClose }) {
  const { incrementQuota, showToast, apiMode, openaiKey } = useApp();
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [length, setLength] = useState('short');
  const [tone, setTone] = useState('professional');
  const [stats, setStats] = useState({ words: 0, ratio: '0%', time: '0s' });

  const process = async () => {
    const words = input.trim().split(/\s+/).filter(w => w.length > 0);
    if (words.length < 15) { showToast('Enter at least 15 words.', 'warning'); return; }
    incrementQuota(); setLoading(true); setOutput('');

    try {
      if (apiMode === 'live' && openaiKey) {
        const lp = { short: 'Bulleted list of 3-4 key takeaways.', medium: 'Single short paragraph (3 sentences).', long: 'Comprehensive two-paragraph synopsis.' }[length];
        const tp = { professional: 'Concise, formal, professional business tone.', casual: 'Friendly, conversational, enthusiastic tone.', poetic: 'Flowery, metaphorical, creative style.', academic: 'Objective, scholarly, analytical tone.' }[tone];
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${openaiKey}` },
          body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: `Summarize:\nLength: ${lp}\nTone: ${tp}\n\nTEXT:\n${input}` }], temperature: 0.5 }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        finalize(data.choices[0].message.content.trim(), words.length);
      } else {
        await new Promise(r => setTimeout(r, 1000));
        finalize(localSummarize(input, length, tone), words.length);
      }
    } catch (err) {
      showToast(`API error: ${err.message}. Using offline engine.`, 'error');
      finalize(localSummarize(input, length, tone), words.length);
    } finally { setLoading(false); }
  };

  const localSummarize = (text, len, tn) => {
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    const stopwords = new Set(['the','a','an','and','or','but','if','is','are','was','were','in','on','at','to','from','by','for','with','about','of','up','down','out','not','this','that','it','its','he','she','they','we','you','i','me','my']);
    const wordFreq = {};
    (text.toLowerCase().match(/[a-z]+/g) || []).forEach(w => { if (!stopwords.has(w)) wordFreq[w] = (wordFreq[w] || 0) + 1; });
    const scored = sentences.map((s, i) => {
      let score = 0;
      (s.toLowerCase().match(/[a-z]+/g) || []).forEach(w => { if (wordFreq[w]) score += wordFreq[w]; });
      return { text: s.trim(), score: score * (i === 0 ? 1.5 : 1), index: i };
    });
    const pickCount = len === 'short' ? 2 : len === 'long' ? 5 : 3;
    const top = scored.sort((a, b) => b.score - a.score).slice(0, pickCount).sort((a, b) => a.index - b.index).map(s => s.text).join(' ');
    if (tn === 'professional') return len === 'short' ? `**KEY SUMMARY POINTS:**\n\n` + top.split(/[.!?]+/).filter(l => l.trim()).map(l => `• ${l.trim()}.`).join('\n') : `**Executive Summary:** ${top}`;
    if (tn === 'casual') return `Hey! Here is a quick breakdown:\n\n${top}\n\nHope that clears things up!`;
    if (tn === 'poetic') return `Echoes of wisdom float through the grid...\n\n*${top}*`;
    if (tn === 'academic') return `**Analytical Synopsis:** ${top} This analysis underscores the systemic mechanisms inherent to the topic.`;
    return top;
  };

  const finalize = (text, origWords) => {
    setOutput(text);
    const fw = text.split(/\s+/).filter(w => w.length > 0).length;
    setStats({ words: fw, ratio: `${Math.max(0, Math.round((1 - fw / origWords) * 100))}%`, time: `${Math.max(1, Math.round((fw / 200) * 60))}s` });
    showToast('Summarization complete!', 'success');
  };

  return (
    <>
      <div className="px-6 py-4 border-b border-borderColor/12 flex justify-between items-center">
        <div className="flex items-center gap-3"><FileText size={20} className="text-accentCyan" /><h3 className="font-heading text-lg font-semibold">SynapseText — AI Summarizer</h3></div>
        <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:bg-white/10 hover:text-white transition"><X size={18} /></button>
      </div>
      <div className="flex-grow overflow-y-auto p-6 grid grid-cols-[1.2fr_1fr] gap-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2"><label className="text-sm font-heading font-medium">Input Document</label><textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Paste your article here... (minimum 15 words)" className="input-field min-h-[220px] resize-none" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2"><label className="text-sm font-heading font-medium">Summary Format</label><select value={length} onChange={e => setLength(e.target.value)} className="input-field"><option value="short">Key Takeaways (Bullets)</option><option value="medium">Medium Paragraph</option><option value="long">Long Synopsis</option></select></div>
            <div className="flex flex-col gap-2"><label className="text-sm font-heading font-medium">Target Tone</label><select value={tone} onChange={e => setTone(e.target.value)} className="input-field"><option value="professional">Professional</option><option value="casual">Friendly & Conversational</option><option value="poetic">Creative & Poetic</option><option value="academic">Analytical / Academic</option></select></div>
          </div>
          <button onClick={process} disabled={loading} className="btn-primary"><Wand2 size={16} />{loading ? 'Processing...' : 'Process Summary'}</button>
        </div>
        <div className="output-panel">
          <label className="text-sm font-heading font-medium">Output</label>
          {loading ? (
            <div className="output-box min-h-[200px] flex items-center justify-center">
              <div className="skeleton-loader" />
            </div>
          ) : (
            <textarea
              value={output}
              onChange={(e) => setOutput(e.target.value)}
              placeholder="Summarized content will appear here."
              className="output-box min-h-[200px] w-full resize-none outline-none focus:border-accentCyan"
            />
          )}
          <div className="grid grid-cols-3 text-center text-xs border border-borderColor/12 rounded-lg p-2">
            <div><span className="text-gray-500 block">Words</span><strong>{stats.words}</strong></div>
            <div><span className="text-gray-500 block">Reduction</span><strong>{stats.ratio}</strong></div>
            <div><span className="text-gray-500 block">Read Time</span><strong>{stats.time}</strong></div>
          </div>
          <button onClick={() => { navigator.clipboard.writeText(output); showToast('Copied!', 'success'); }} className="btn-secondary justify-center"><Copy size={16} /> Copy Output</button>
        </div>
      </div>
    </>
  );
}
