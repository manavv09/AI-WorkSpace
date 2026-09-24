import { useState } from 'react';
import { Code2, X, GitPullRequest, Copy } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function ByteCode({ onClose }) {
  const { incrementQuota, showToast, apiMode, openaiKey } = useApp();
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState('javascript');
  const [target, setTarget] = useState('python');
9
  
  const translate = async () => {
    if (!code.trim()) { showToast('Enter a code snippet.', 'warning'); return; }
    incrementQuota(); setLoading(true); setOutput('');
    try {
      if (apiMode === 'live' && openaiKey) {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${openaiKey}` },
          body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: `Translate this ${source} code to ${target}. Output ONLY the translated code with brief comments. No markdown backticks.\n\nCODE:\n${code}` }], temperature: 0.2 }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setOutput(data.choices[0].message.content.trim());
        showToast('Code translated!', 'success');
      } else {
        await new Promise(r => setTimeout(r, 1000));
        setOutput(localTranslate(code, source, target));
        showToast('Code translated!', 'success');
      }
    } catch (err) {
      showToast(`API error: ${err.message}. Using local translator.`, 'error');
      setOutput(localTranslate(code, source, target));
    } finally { setLoading(false); }
  };

  const localTranslate = (c, src, tgt) => {
    if (src === tgt) return `// Source and target are identical.\n\n${c}`;
    const lines = c.split('\n');
    const out = [];
    out.push(`/*\n=== BYTECODE TRANSLATION (${src.toUpperCase()} → ${tgt.toUpperCase()}) ===\n*/\n`);
    lines.forEach(line => {
      let t = line.trim(), lead = line.substring(0, line.indexOf(t));
      // function
      const fn = t.match(/(?:function|def)\s+(\w+)\s*\((.*?)\)/);
      if (fn) { t = tgt === 'python' ? `def ${fn[1]}(${fn[2]}):` : tgt === 'go' ? `func ${fn[1]}(${fn[2]}) {` : tgt === 'cpp' ? `auto ${fn[1]}(${fn[2]}) -> void {` : `function ${fn[1]}(${fn[2]}) {`; }
      // print
      if (t.includes('console.log') || t.startsWith('print(') || t.includes('std::cout')) {
        const inner = t.match(/["'`](.*?)["'`]/)?.[1] || 'Output';
        t = tgt === 'python' ? `print("${inner}")` : tgt === 'javascript' ? `console.log("${inner}");` : tgt === 'cpp' ? `std::cout << "${inner}" << std::endl;` : `fmt.Println("${inner}")`;
      }
      // variable
      const vr = t.match(/(?:let|const|var)\s+(\w+)\s*=\s*(.*?);?$/);
      if (vr) { t = tgt === 'python' ? `${vr[1]} = ${vr[2]}` : tgt === 'cpp' ? `auto ${vr[1]} = ${vr[2]};` : tgt === 'go' ? `${vr[1]} := ${vr[2]}` : `let ${vr[1]} = ${vr[2]};`; }
      if (t === '}' && tgt === 'python') return;
      out.push(lead + t);
    });
    return out.join('\n');
  };

  const highlight = (text) => {
    let esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const regex = /(\/\/.*|#.*|\/\*[\s\S]*?\*\/)|(["'`])(.*?)\2|\b(const|let|var|function|def|return|if|else|for|while|import|from|class|auto|void|func|std|cout|endl|fmt|Println)\b|\b(\d+)\b/g;
    return esc.replace(regex, (match, comment, quote, string, keyword, number) => {
      if (comment) return `<span style="color:#64748b;font-style:italic">${match}</span>`;
      if (quote) return `<span style="color:#38bdf8">${match}</span>`;
      if (keyword) return `<span style="color:#c084fc;font-weight:bold">${match}</span>`;
      if (number) return `<span style="color:#fb7185">${match}</span>`;
      return match;
    });
  };

  return (
    <>
      <div className="px-6 py-4 border-b border-borderColor/12 flex justify-between items-center">
        <div className="flex items-center gap-3"><Code2 size={20} className="text-accentEmerald" /><h3 className="font-heading text-lg font-semibold">ByteCode — Code Translator</h3></div>
        <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:bg-white/10 hover:text-white transition"><X size={18} /></button>
      </div>
      <div>
        box
      </div>
      <div className="flex-grow overflow-y-auto p-6 grid grid-cols-[1.2fr_1fr] gap-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2"><label className="text-sm font-heading font-medium">Source Code</label><textarea value={code} onChange={e => setCode(e.target.value)} placeholder="function greeting() {&#10;  console.log('Hello')&#10;}" className="input-field min-h-[220px] resize-none font-mono text-sm" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2"><label className="text-sm font-heading font-medium">From</label><select value={source} onChange={e => setSource(e.target.value)} className="input-field"><option value="javascript">JavaScript</option><option value="python">Python</option><option value="cpp">C++</option><option value="java">Java</option></select></div>
            <div className="flex flex-col gap-2"><label className="text-sm font-heading font-medium">To</label><select value={target} onChange={e => setTarget(e.target.value)} className="input-field"><option value="python">Python</option><option value="javascript">JavaScript</option><option value="cpp">C++</option><option value="go">Go</option></select></div>
          </div>
          <button onClick={translate} disabled={loading} className="btn-primary"><GitPullRequest size={16} />{loading ? 'Translating...' : 'Translate & Explain'}</button>
        </div>
        <div className="output-panel">
          <label className="text-sm font-heading font-medium">Translated Code</label>
          <div className="output-box font-mono text-sm min-h-[250px]">{loading ? <div className="skeleton-loader" /> : output ? <pre className="whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: highlight(output) }} /> : <span className="text-gray-500">Translated code will appear here.</span>}</div>
          <button onClick={() => { navigator.clipboard.writeText(output); showToast('Copied!', 'success'); }} className="btn-secondary justify-center"><Copy size={16} /> Copy Snippet</button>
        </div>
      </div>
    </>
  );
}
