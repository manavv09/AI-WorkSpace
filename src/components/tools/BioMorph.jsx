import { useState } from 'react';
import { UserCheck, X, PencilLine, Copy } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function BioMorph({ onClose }) {
  const { incrementQuota, showToast, apiMode, openaiKey } = useApp();
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [skills, setSkills] = useState('');
  const [channel, setChannel] = useState('linkedin');
  const [tone, setTone] = useState('charismatic');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    const n = name.trim() || 'Jane Doe', r = role.trim() || 'Senior Engineer', s = skills.trim() || 'JavaScript, React';
    incrementQuota(); setLoading(true); setOutput('');
    try {
      if (apiMode === 'live' && openaiKey) {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${openaiKey}` },
          body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: `Write a profile biography:\nName: ${n}\nRole: ${r}\nSkills: ${s}\nChannel: ${channel}\nTone: ${tone}\nOutput ONLY the final bio copy.` }], temperature: 0.7 }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setOutput(data.choices[0].message.content.trim());
      } else {
        await new Promise(re => setTimeout(re, 900));
        setOutput(localBio(n, r, s, channel, tone));
      }
      showToast('Bio synthesized!', 'success');
    } catch (err) {
      showToast(`Error: ${err.message}. Offline mode.`, 'error');
      setOutput(localBio(name || 'Jane Doe', role || 'Engineer', skills || 'JavaScript', channel, tone));
    } finally { setLoading(false); }
  };

  const localBio = (n, r, s, ch, tn) => {
    const t = {
      linkedin: {
        charismatic: `🚀 Passionate ${r} | Cultivating innovation.\n\nHi! I'm ${n}, specializing in ${s}. I bridge clean architecture and rapid scaling. Let's connect!`,
        bold: `🔥 ${r} | ${s}.\n\nNo fluff, just performance. I'm ${n}. I analyze systems, refactor bottlenecks, and build production-ready infrastructure.`,
        scholarly: `💻 ${r} | ${s}.\n\nI focus on rigorous software principles, code quality, and system optimization. Always exploring better methodologies.`,
      },
      resume: {
        charismatic: `Result-driven ${r} with hands-on experience in ${s}. Committed to modern design systems and user experiences.`,
        bold: `High-performance ${r}. Track record in ${s}, scaling databases, eliminating bottlenecks, and driving fast deployment.`,
        scholarly: `Detail-oriented ${r} with expertise in ${s}, focusing on modularity, TDD, and robust API architectures.`,
      },
      pitch: {
        charismatic: `"Hi, I'm ${n}, a ${r} who loves bringing big concepts to life with ${s}. Let's connect!"`,
        bold: `"I'm ${n}, a ${r}. I build stable systems with ${s} that scale. Let's talk."`,
        scholarly: `"I'm ${n}, a ${r} centered around ${s} for structured computational solutions."`,
      },
    };
    return t[ch]?.[tn] || `${n}, ${r}, skilled in ${s}.`;
  };

  return (
    <>
      <div className="px-6 py-4 border-b border-borderColor/12 flex justify-between items-center">
        <div className="flex items-center gap-3"><UserCheck size={20} className="text-accentEmerald" /><h3 className="font-heading text-lg font-semibold">BioMorph — Profile Wizard</h3></div>
        <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:bg-white/10 hover:text-white transition"><X size={18} /></button>
      </div>
      <div className="flex-grow overflow-y-auto p-6 grid grid-cols-[1.2fr_1fr] gap-6">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2"><label className="text-sm font-heading font-medium">Full Name</label><input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Jane Doe" className="input-field" /></div>
            <div className="flex flex-col gap-2"><label className="text-sm font-heading font-medium">Target Role</label><input type="text" value={role} onChange={e => setRole(e.target.value)} placeholder="Senior AI Engineer" className="input-field" /></div>
          </div>
          <div className="flex flex-col gap-2"><label className="text-sm font-heading font-medium">Core Skills</label><input type="text" value={skills} onChange={e => setSkills(e.target.value)} placeholder="React, Node.js, PyTorch" className="input-field" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2"><label className="text-sm font-heading font-medium">Channel</label><select value={channel} onChange={e => setChannel(e.target.value)} className="input-field"><option value="linkedin">LinkedIn Intro</option><option value="resume">Resume Summary</option><option value="pitch">Elevator Pitch</option></select></div>
            <div className="flex flex-col gap-2"><label className="text-sm font-heading font-medium">Narrative</label><select value={tone} onChange={e => setTone(e.target.value)} className="input-field"><option value="charismatic">Charismatic</option><option value="bold">Bold & Direct</option><option value="scholarly">Scholarly</option></select></div>
          </div>
          <button onClick={generate} disabled={loading} className="btn-primary"><PencilLine size={16} />{loading ? 'Generating...' : 'Generate Bio'}</button>
        </div>
        <div className="output-panel">
          <label className="text-sm font-heading font-medium">Generated Profile</label>
          {loading ? (
            <div className="output-box min-h-[200px] flex items-center justify-center">
              <div className="skeleton-loader" />
            </div>
          ) : (
            <textarea
              value={output}
              onChange={(e) => setOutput(e.target.value)}
              placeholder="Synthesized bios will appear here."
              className="output-box min-h-[200px] w-full resize-none outline-none focus:border-accentEmerald"
            />
          )}
          <button onClick={() => { navigator.clipboard.writeText(output); showToast('Copied!', 'success'); }} className="btn-secondary justify-center"><Copy size={16} /> Copy Profile</button>
        </div>
      </div>
    </>
  );
}
