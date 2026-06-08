import { useState, useRef, useEffect } from 'react';
import { Mic, X, Volume2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AetherVoice({ onClose }) {
  const { incrementQuota, showToast, apiMode, openaiKey } = useApp();
  const [textInput, setTextInput] = useState('');
  const [output, setOutput] = useState('');
  const [persona, setPersona] = useState('nova');
  const [speakAloud, setSpeakAloud] = useState(true);
  const [waveState, setWaveState] = useState('idle');
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState('');
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const phaseRef = useRef(0);
  const recognitionRef = useRef(null);
  const utteranceRef = useRef(null);

  const localReply = (q, p) => {
    const prefix = { nova: '[Nova]: ', jarvis: '[Nexus]: ', echo: '[Echo]: ' }[p] || '';
    const lower = q.toLowerCase();
    if (lower.includes('name') || lower.includes('who are you')) return prefix + 'I am AetherVoice, a modular voice construct on your browser.';
    if (lower.includes('speed of light')) return prefix + 'The speed of light in a vacuum is 299,792,458 meters per second.';
    if (lower.includes('joke')) return prefix + 'Why do programmers wear glasses? Because they can\'t C sharp.';
    if (lower.includes('hello') || lower.includes('hi')) return prefix + 'Hello! I\'m online and listening. Ask me anything.';
    return prefix + `Regarding "${q}", my local brain is in offline mode. Enable live API in settings for full answers!`;
  };

  const processQuery = async (query) => {
    incrementQuota(); setOutput('');
    let reply;
    try {
      if (apiMode === 'live' && openaiKey) {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${openaiKey}` },
          body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: `You are AetherVoice, persona "${persona}". Answer concisely in 2-3 sentences. No markdown.\n\n${query}` }], temperature: 0.7 }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        reply = data.choices[0].message.content.trim();
      } else {
        reply = localReply(query, persona);
      }
    } catch (err) {
      showToast(`Error: ${err.message}. Offline mode.`, 'error');
      reply = localReply(query, persona);
    }
    setOutput(reply);
    if (speakAloud && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(reply);
      
      // Save reference to prevent Garbage Collection cutting speech short
      utteranceRef.current = utt;

      if (selectedVoice) {
        const voiceObj = voices.find(v => v.name === selectedVoice);
        if (voiceObj) utt.voice = voiceObj;
      }

      utt.pitch = persona === 'nova' ? 1.25 : persona === 'jarvis' ? 0.8 : 1;
      utt.rate = persona === 'nova' ? 1.05 : persona === 'jarvis' ? 0.95 : 1;
      utt.onstart = () => setWaveState('speaking');
      utt.onend = () => { setWaveState('idle'); utteranceRef.current = null; };
      utt.onerror = () => { setWaveState('idle'); utteranceRef.current = null; };
      window.speechSynthesis.speak(utt);
    }
  };

  const toggleListen = () => {
    if (!recognitionRef.current) { showToast('Speech Recognition not supported.', 'warning'); return; }
    if (waveState === 'listening') recognitionRef.current.stop();
    else { window.speechSynthesis?.cancel(); recognitionRef.current.start(); }
  };

  // Wave animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const draw = () => {
      animRef.current = requestAnimationFrame(draw);
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      phaseRef.current += 0.08;
      let waveCount = 1, amplitude = 2, frequency = 0.05;
      const ws = waveState;
      if (ws === 'listening') { waveCount = 3; amplitude = 18; frequency = 0.15; }
      else if (ws === 'speaking') { waveCount = 4; amplitude = 22; frequency = 0.08; }
      for (let i = 0; i < waveCount; i++) {
        ctx.beginPath(); ctx.lineWidth = i === 0 ? 3 : 1;
        ctx.strokeStyle = ws === 'speaking' ? (i % 2 === 0 ? 'rgba(6,182,212,0.5)' : 'rgba(139,92,246,0.5)') : ws === 'listening' ? (i % 2 === 0 ? 'rgba(236,72,153,0.5)' : 'rgba(249,115,22,0.4)') : 'rgba(255,255,255,0.2)';
        const offset = i * (Math.PI / 4);
        for (let x = 0; x < w; x++) { const env = Math.sin((x / w) * Math.PI); const y = (h / 2) + Math.sin(x * frequency + phaseRef.current + offset) * amplitude * env; x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        ctx.stroke();
      }
    };

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (parent) { canvas.width = parent.clientWidth; canvas.height = parent.clientHeight; }
    };
    resizeCanvas();
    draw();
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [waveState]);

  // Load voices
  useEffect(() => {
    if (!window.speechSynthesis) return;
    const updateVoices = () => {
      const allVoices = window.speechSynthesis.getVoices();
      setVoices(allVoices);
      if (allVoices.length > 0 && !selectedVoice) {
        const englishVoice = allVoices.find(v => v.lang.startsWith('en') && v.name.includes('Google')) ||
                             allVoices.find(v => v.lang.startsWith('en')) ||
                             allVoices[0];
        setSelectedVoice(englishVoice.name);
      }
    };
    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;
    return () => {
      if (window.speechSynthesis) window.speechSynthesis.onvoiceschanged = null;
    };
  }, [selectedVoice]);

  // Init speech recognition
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      const rec = new SR();
      rec.continuous = false; rec.interimResults = false; rec.lang = 'en-US';
      rec.onstart = () => setWaveState('listening');
      rec.onend = () => setWaveState('idle');
      rec.onerror = (e) => { showToast(`Speech error: ${e.error}`, 'error'); setWaveState('idle'); };
      rec.onresult = (e) => {
        const text = e.results[0][0].transcript;
        setTextInput(text);
        showToast(`Heard: "${text}"`, 'info');
        processQuery(text);
      };
      recognitionRef.current = rec;
    }
  }, []); // eslint-disable-line

  return (
    <>
      <div className="px-6 py-4 border-b border-borderColor/12 flex justify-between items-center">
        <div className="flex items-center gap-3"><Mic size={20} className="text-accentCyan" /><h3 className="font-heading text-lg font-semibold">AetherVoice — Speech Assistant</h3></div>
        <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:bg-white/10 hover:text-white transition"><X size={18} /></button>
      </div>
      <div className="flex-grow overflow-y-auto p-6 grid grid-cols-[1.2fr_1fr] gap-6">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-heading font-medium">Persona</label>
              <select value={persona} onChange={e => setPersona(e.target.value)} className="input-field">
                <option value="nova">Nova (Futuristic)</option>
                <option value="jarvis">Nexus (Logical)</option>
                <option value="echo">Echo (Friendly)</option>
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-heading font-medium">Narrator Voice</label>
              <select value={selectedVoice} onChange={e => setSelectedVoice(e.target.value)} className="input-field">
                {voices.length === 0 && <option value="">Default Voice</option>}
                {voices.filter(v => v.lang.startsWith('en')).map(v => (
                  <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>
                ))}
                {voices.filter(v => !v.lang.startsWith('en')).map(v => (
                  <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex flex-col gap-2"><label className="text-sm font-heading font-medium">Type a prompt</label><input type="text" value={textInput} onChange={e => setTextInput(e.target.value)} placeholder="Ask a question..." className="input-field" /></div>
          <div className="flex gap-3">
            <button onClick={toggleListen} className="flex-[2] flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-br from-accentPink to-pink-700 text-white rounded-xl font-semibold text-sm cursor-pointer transition-all duration-300" style={{ boxShadow: '0 4px 15px rgba(236,72,153,0.3)' }}><Mic size={16} />{waveState === 'listening' ? 'Listening...' : 'Start Listening'}</button>
            <button onClick={() => { if (textInput.trim()) processQuery(textInput); }} className="btn-secondary flex-1 justify-center">Send</button>
          </div>
          <p className="text-[0.7rem] text-gray-500 text-center">Requires microphone authorization. Uses browser SpeechRecognition API.</p>
        </div>
        <div className="output-panel">
          <label className="text-sm font-heading font-medium">Response & Audio</label>
          <div className="h-[120px] border border-borderColor/12 rounded-xl bg-[#050508] overflow-hidden relative"><canvas ref={canvasRef} className="w-full h-full" /></div>
          <div className="output-box h-[100px]">{output || <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-2"><Volume2 size={24} /><p className="text-xs">Responses will print and play audibly.</p></div>}</div>
          <div className="flex justify-end"><label className="text-xs flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={speakAloud} onChange={e => setSpeakAloud(e.target.checked)} className="accent-accentCyan" /> Speak answers aloud</label></div>
        </div>
      </div>
    </>
  );
}
