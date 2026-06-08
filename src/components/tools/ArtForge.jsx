import { useState, useRef } from 'react';
import { Image, X, Sparkle, Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function ArtForge({ onClose }) {
  const { incrementQuota, showToast, apiMode, hfKey } = useApp();
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('cyberpunk');
  const [seed, setSeed] = useState('42');
  const [loading, setLoading] = useState(false);
  const [hasImage, setHasImage] = useState(false);
  const canvasRef = useRef(null);
  const imgRef = useRef(null);

  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [blur, setBlur] = useState(0);

  const filterStyle = { filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) blur(${blur}px)` };

  const generate = async () => {
    if (!prompt.trim()) { showToast('Please enter an image description prompt.', 'warning'); return; }
    incrementQuota();
    setLoading(true);
    setHasImage(false);

    const seedNum = parseInt(seed, 10) || 42;

    try {
      if (apiMode === 'live' && hfKey) {
        const res = await fetch('https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0', {
          headers: { Authorization: `Bearer ${hfKey}`, 'Content-Type': 'application/json' },
          method: 'POST',
          body: JSON.stringify({ inputs: `${prompt}, style: ${style}, seed: ${seedNum}` }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        if (imgRef.current) {
          imgRef.current.src = URL.createObjectURL(blob);
          imgRef.current.style.display = 'block';
        }
        if (canvasRef.current) canvasRef.current.style.display = 'none';
        setHasImage(true);
        showToast('Image rendered successfully!', 'success');
      } else {
        await new Promise((r) => setTimeout(r, 1200));
        drawProcedural(seedNum);
      }
    } catch (err) {
      showToast(`Generation failed: ${err.message}. Using offline canvas.`, 'error');
      drawProcedural(seedNum);
    } finally {
      setLoading(false);
    }
  };

  const drawProcedural = (seedNum) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.style.display = 'block';
    if (imgRef.current) imgRef.current.style.display = 'none';

    canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const lower = prompt.toLowerCase();

    if (style === 'cyberpunk' || lower.includes('cyber') || lower.includes('neon')) {
      const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 360);
      grad.addColorStop(0, '#1a0b2e'); grad.addColorStop(0.5, '#0c051a'); grad.addColorStop(1, '#020005');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = 'rgba(236,72,153,0.4)'; ctx.lineWidth = 1.5;
      const horizon = 220;
      for (let i = horizon; i < 512; i += (i - horizon) * 0.15 + 8) { ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke(); }
      for (let i = -100; i <= 612; i += 50) { ctx.beginPath(); ctx.moveTo(256, horizon); ctx.lineTo(i, 512); ctx.stroke(); }
      let sunGrad = ctx.createLinearGradient(256, horizon - 120, 256, horizon);
      sunGrad.addColorStop(0, '#f43f5e'); sunGrad.addColorStop(1, '#eab308');
      ctx.fillStyle = sunGrad; ctx.beginPath(); ctx.arc(256, horizon, 90, Math.PI, 2 * Math.PI); ctx.fill();
      ctx.fillStyle = '#06b6d4';
      for (let p = 0; p < 25; p++) {
        const px = (seedNum * p * 17) % 512, py = (seedNum * p * 31) % horizon, ps = ((seedNum * p) % 5) + 1;
        ctx.shadowColor = '#06b6d4'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(px, py, ps, 0, 2 * Math.PI); ctx.fill();
      }
    } else if (lower.includes('space') || lower.includes('galaxy') || lower.includes('star')) {
      const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 360);
      grad.addColorStop(0, '#1e1b4b'); grad.addColorStop(0.5, '#0f052d'); grad.addColorStop(1, '#020108');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, 512, 512);
      ctx.globalAlpha = 0.2;
      let neb = ctx.createRadialGradient(300, 200, 50, 300, 200, 220);
      neb.addColorStop(0, '#db2777'); neb.addColorStop(1, 'transparent');
      ctx.fillStyle = neb; ctx.beginPath(); ctx.arc(300, 200, 220, 0, 2 * Math.PI); ctx.fill();
      ctx.globalAlpha = 1; ctx.fillStyle = '#fff';
      for (let s = 0; s < 120; s++) { ctx.beginPath(); ctx.arc((seedNum * s * 13) % 512, (seedNum * s * 23) % 512, ((seedNum * s * 7) % 3) / 1.5, 0, 2 * Math.PI); ctx.fill(); }
      ctx.save(); ctx.translate(200, 256); ctx.rotate(-Math.PI / 6);
      ctx.strokeStyle = 'rgba(209,213,219,0.4)'; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.ellipse(0, 0, 95, 25, 0, Math.PI, 2 * Math.PI); ctx.stroke();
      let pg = ctx.createRadialGradient(-20, -20, 10, 0, 0, 60);
      pg.addColorStop(0, '#a78bfa'); pg.addColorStop(1, '#4c1d95');
      ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 0, 60, 0, 2 * Math.PI); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.ellipse(0, 0, 95, 25, 0, 0, Math.PI); ctx.stroke();
      ctx.restore();
    } else {
      const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 360);
      grad.addColorStop(0, '#4f46e5'); grad.addColorStop(0.5, '#7c3aed'); grad.addColorStop(1, '#db2777');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, 512, 512);
      const waveColors = ['rgba(6,182,212,0.4)', 'rgba(16,185,129,0.3)', 'rgba(251,146,60,0.3)'];
      ctx.lineWidth = 4;
      for (let w = 0; w < 3; w++) {
        ctx.strokeStyle = waveColors[w]; ctx.beginPath(); ctx.moveTo(0, 256);
        for (let x = 0; x <= 512; x += 10) { ctx.lineTo(x, 256 + Math.sin((x / 512) * Math.PI * 4 + (seedNum * (w + 1)) * 0.1) * 90); }
        ctx.stroke();
      }
      ctx.globalAlpha = 0.15; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(256, 256, 150, 0, 2 * Math.PI); ctx.fill();
    }

    ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; ctx.globalAlpha = 0.55; ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px monospace'; ctx.fillText('AI WORKSPACE • ARTFORGE v2.0', 16, 470);
    ctx.font = '10px monospace'; ctx.fillText(`STYLE: ${style.toUpperCase()} | SEED: ${seedNum}`, 16, 488);

    setHasImage(true);
    showToast('Procedural composition complete!', 'success');
  };

  const downloadCanvas = () => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = 512;
    tempCanvas.height = 512;
    const tempCtx = tempCanvas.getContext('2d');

    // Apply filters directly to the canvas context
    tempCtx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) blur(${blur}px)`;

    if (canvas.style.display !== 'none') {
      tempCtx.drawImage(canvas, 0, 0);
    } else if (img.style.display !== 'none') {
      // Ensure the image has loaded in context
      tempCtx.drawImage(img, 0, 0, 512, 512);
    } else {
      return;
    }

    try {
      const url = tempCanvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.download = `ArtForge-${Date.now()}.png`;
      a.href = url;
      a.click();
      showToast('Image saved with adjustments!', 'success');
    } catch (e) {
      showToast(`Export failed: ${e.message}`, 'error');
    }
  };

  return (
    <>
      <div className="px-6 py-4 border-b border-borderColor/12 flex justify-between items-center">
        <div className="flex items-center gap-3"><Image size={20} className="text-accentPurple" /><h3 className="font-heading text-lg font-semibold">ArtForge — AI Image Stylist</h3></div>
        <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:bg-white/10 hover:text-white transition"><X size={18} /></button>
      </div>
      <div className="flex-grow overflow-y-auto p-6 grid grid-cols-[1.2fr_1fr] gap-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-heading font-medium">Image Prompt Description</label>
            <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="A futuristic research lab overlooking a glowing neon cityscape..." className="input-field min-h-[120px] resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-heading font-medium">Render Style</label>
              <select value={style} onChange={(e) => setStyle(e.target.value)} className="input-field">
                <option value="cyberpunk">Cyberpunk Neon</option>
                <option value="anime">Anime / Manga Sketch</option>
                <option value="cinematic">Cinematic Portrait</option>
                <option value="watercolor">Watercolor Painting</option>
                <option value="3d-render">Sleek 3D Render</option>
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-heading font-medium">Generator Seed</label>
              <input type="text" value={seed} onChange={(e) => setSeed(e.target.value)} className="input-field" />
            </div>
          </div>
          <button onClick={generate} disabled={loading} className="btn-primary"><Sparkle size={16} />{loading ? 'Generating...' : 'Generate Image'}</button>
        </div>
        <div className="output-panel">
          <label className="text-sm font-heading font-medium">Generated Composition</label>
          <div className="flex-grow border border-dashed border-borderColor/12 rounded-xl bg-black/20 flex items-center justify-center overflow-hidden relative min-h-[200px]">
            {loading && <div className="skeleton-loader absolute inset-0" />}
            <canvas ref={canvasRef} className="max-w-full max-h-full rounded-lg" style={{ display: 'none', ...filterStyle }} />
            <img ref={imgRef} alt="Generated" className="max-w-full max-h-full object-contain rounded-lg" style={{ display: 'none', ...filterStyle }} />
            {!hasImage && !loading && <div className="flex flex-col items-center gap-2 text-gray-500"><Image size={40} /><p className="text-sm">Canvas will render here.</p></div>}
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            {[['Brightness', brightness, setBrightness, 50, 150, '%'], ['Contrast', contrast, setContrast, 50, 150, '%'], ['Saturation', saturation, setSaturation, 0, 200, '%'], ['Blur', blur, setBlur, 0, 10, 'px']].map(([label, val, setter, min, max, unit]) => (
              <div key={label} className="flex flex-col gap-1">
                <label className="text-gray-400">{label}: {val}{unit}</label>
                <input type="range" min={min} max={max} value={val} onChange={(e) => setter(Number(e.target.value))} className="w-full accent-accentPurple" />
              </div>
            ))}
          </div>
          <button onClick={downloadCanvas} disabled={!hasImage} className="btn-secondary justify-center"><Download size={16} /> Save Canvas</button>
        </div>
      </div>
    </>
  );
}
