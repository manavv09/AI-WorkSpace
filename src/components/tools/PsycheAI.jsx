import { useState, useRef, useEffect, useCallback } from 'react';
import { HeartHandshake, X, BarChart3 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function PsycheAI({ onClose }) {
  const { incrementQuota, showToast, apiMode, openaiKey } = useApp();
  const [input, setInput] = useState('');
  const [face, setFace] = useState('😐');
  const [label, setLabel] = useState('Neutral');
  const [labelColor, setLabelColor] = useState('#64748b');
  const [log, setLog] = useState('');
  const [loading, setLoading] = useState(false);
  const [pulsing, setPulsing] = useState(false);
  const canvasRef = useRef(null);

  const drawRadar = useCallback((scores) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, maxR = Math.min(w, h) * 0.38;
    const labels = ['Joy', 'Conf', 'Anger', 'Sad', 'Fear'];
    const keys = ['joy', 'confidence', 'anger', 'sadness', 'fear'];
    const step = (Math.PI * 2) / 5;

    ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1;
    for (let lev = 1; lev <= 4; lev++) {
      const r = maxR * (lev / 4);
      ctx.beginPath();
      for (let i = 0; i < 5; i++) { const a = i * step - Math.PI / 2; const x = cx + Math.cos(a) * r; const y = cy + Math.sin(a) * r; i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.closePath(); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.font = '9px monospace'; ctx.textAlign = 'center';
    for (let i = 0; i < 5; i++) {
      const a = i * step - Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR); ctx.stroke();
      ctx.fillText(labels[i], cx + Math.cos(a) * (maxR + 18), cy + Math.sin(a) * (maxR + 10));
    }
    const pts = keys.map((k, i) => { const r = maxR * ((scores[k] || 20) / 100); const a = i * step - Math.PI / 2; return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }; });
    ctx.shadowColor = '#06b6d4'; ctx.shadowBlur = 10;
    ctx.fillStyle = 'rgba(6,182,212,0.25)'; ctx.strokeStyle = '#06b6d4'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < 5; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0; ctx.fillStyle = '#fff';
    pts.forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill(); });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) { canvas.width = 200; canvas.height = 200; drawRadar({ joy: 20, confidence: 20, fear: 20, sadness: 20, anger: 20 }); }
  }, [drawRadar]);

  const analyze = async () => {
    if (!input.trim()) { showToast('Type something to analyze.', 'warning'); return; }
    incrementQuota(); setLoading(true); setPulsing(true);
    try {
      if (apiMode === 'live' && openaiKey) {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${openaiKey}` },
          body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: `Analyze emotions. Return JSON: {"sentiment":"Positive"|"Negative"|"Neutral","score":float,"emotions":{"joy":0-100,"confidence":0-100,"fear":0-100,"sadness":0-100,"anger":0-100},"explanation":"brief"}\n\nTEXT:\n${input}` }], response_format: { type: 'json_object' }, temperature: 0.2 }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        render(JSON.parse(data.choices[0].message.content));
      } else {
        await new Promise(r => setTimeout(r, 800));
        render(localAnalyze(input));
      }
    } catch (err) {
      showToast(`Error: ${err.message}. Offline mode.`, 'error');
      render(localAnalyze(input));
    } finally { setLoading(false); setPulsing(false); }
  };

  const localAnalyze = (text) => {
    const lower = text.toLowerCase();
    const lexicons = {
      joy: ['happy','glad','love','great','awesome','fantastic','amazing','wonderful','joy','smile','beautiful','like','good','nice'],
      anger: ['mad','angry','hate','furious','annoyed','worst','garbage','broken','useless','bad'],
      sadness: ['sad','disappointed','sorry','cry','grief','gloomy','lonely','hurt','fail','unhappy'],
      fear: ['scared','afraid','panic','worry','fear','anxious','frightened','terror','doubt'],
      confidence: ['sure','definitely','confident','believe','trust','absolutely','strong','perfect','success'],
    };
    const scores = { joy: 5, confidence: 5, fear: 5, sadness: 5, anger: 5 };
    Object.keys(lexicons).forEach(e => lexicons[e].forEach(w => { const m = lower.match(new RegExp('\\b' + w + '\\b', 'g')); if (m) scores[e] += m.length * 35; }));
    const total = Object.values(scores).reduce((a, b) => a + b, 0);
    const emotions = {}; Object.keys(scores).forEach(k => { emotions[k] = Math.min(100, Math.round((scores[k] / total) * 100)); });
    const pos = emotions.joy + emotions.confidence, neg = emotions.anger + emotions.sadness + emotions.fear;
    let sentiment = 'Neutral', score = 0;
    if (pos > neg + 15) { sentiment = 'Positive'; score = (pos - neg) / 100; }
    else if (neg > pos + 15) { sentiment = 'Negative'; score = -(neg - pos) / 100; }
    return { sentiment, score: Math.max(-1, Math.min(1, parseFloat(score.toFixed(2)))), emotions, explanation: sentiment === 'Positive' ? 'Optimism and confidence detected.' : sentiment === 'Negative' ? 'Dissatisfaction or concern detected.' : 'Balanced, objective language.' };
  };

  const render = (a) => {
    const dom = Object.keys(a.emotions).reduce((x, y) => a.emotions[x] > a.emotions[y] ? x : y);
    let emoji = '😐', color = '#64748b';
    if (a.sentiment === 'Positive') { emoji = dom === 'confidence' ? '😎' : '😄'; color = dom === 'confidence' ? '#10b981' : '#06b6d4'; }
    else if (a.sentiment === 'Negative') { emoji = dom === 'anger' ? '😠' : dom === 'sadness' ? '😢' : '😨'; color = dom === 'anger' ? '#ec4899' : dom === 'sadness' ? '#8b5cf6' : '#f97316'; }
    setFace(emoji); setLabel(a.sentiment); setLabelColor(color);
    setLog(`Score: ${a.score} | Dominant: ${dom.toUpperCase()}\n${a.explanation}`);
    drawRadar(a.emotions);
    showToast('PsycheAI audit completed!', 'success');
  };

  return (
    <>
      <div className="px-6 py-4 border-b border-borderColor/12 flex justify-between items-center">
        <div className="flex items-center gap-3"><HeartHandshake size={20} className="text-accentPink" /><h3 className="font-heading text-lg font-semibold">PsycheAI — Sentiment Analyzer</h3></div>
        <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:bg-white/10 hover:text-white transition"><X size={18} /></button>
      </div>
      <div className="flex-grow overflow-y-auto p-6 grid grid-cols-[1.2fr_1fr] gap-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2"><label className="text-sm font-heading font-medium">Analyze Text</label><textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Type or paste text to analyze..." className="input-field min-h-[250px] resize-none" /></div>
          <button onClick={analyze} disabled={loading} className="btn-primary"><BarChart3 size={16} />{loading ? 'Analyzing...' : 'Measure Emotions'}</button>
        </div>
        <div className="output-panel">
          <label className="text-sm font-heading font-medium">Sentiment Mapping</label>
          <div className="grid grid-cols-2 gap-3 flex-grow">
            <div className="border border-borderColor/12 rounded-xl bg-white/[0.01] flex flex-col items-center justify-center p-5">
              <div className={`text-6xl mb-3 transition-transform duration-500 ${pulsing ? 'animate-[face-pulse_1s_infinite_alternate]' : ''}`}>{face}</div>
              <div className="text-lg font-bold uppercase tracking-wider" style={{ color: labelColor }}>{label}</div>
            </div>
            <div className="border border-borderColor/12 rounded-xl bg-white/[0.01] flex items-center justify-center p-3">
              <canvas ref={canvasRef} className="w-full h-full max-h-[200px]" />
            </div>
          </div>
          <div className="output-box h-[80px] text-xs">{log || <span className="text-gray-500">Enter text and click 'Measure' to see diagnostics.</span>}</div>
        </div>
      </div>
    </>
  );
}
