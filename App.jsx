import React, { useState, createContext, useContext, useEffect } from 'react';
import { Btn, Card, Label, SelectInput, NumberInput, ThemeToggle, NavLogo } from './components/UI';
import { FaceGuide, SideFaceGuide } from './components/FaceGuide';
import Mapping from './components/Mapping';
import { FRONT_LM, SIDE_LM } from './utils/landmarks';
import { computeScores, genPlan, pslPercentile, SCORE_LABELS, getIdeal } from './utils/scoring';

// ─── THEME ────────────────────────────────────────────────────────────────────
const ThemeCtx = createContext({ dark: true, toggle: () => {} });
function ThemeProvider({ children }) {
  const [dark, setDark] = useState(true);
  useEffect(() => { document.body.className = dark ? 'dark' : 'light'; }, [dark]);
  const toggle = () => setDark((d) => !d);
  return <ThemeCtx.Provider value={{ dark, toggle }}>{children}</ThemeCtx.Provider>;
}

// ─── LANDING ──────────────────────────────────────────────────────────────────
function Landing({ onStart }) {
  const { dark, toggle } = useContext(ThemeCtx);
  return (
    <div className="fade-in" style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)', padding: '0 20px' }}>
      <ThemeToggle dark={dark} toggle={toggle} />
      <nav style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '22px 0', borderBottom: '1px solid var(--bdr)' }}>
        <NavLogo />
        <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', letterSpacing: '.2em' }}>OBJECTIVE FACIAL ANALYSIS</div>
      </nav>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 0 60px', display: 'grid', gridTemplateColumns: '1fr auto', gap: '60px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontFamily: 'var(--fmono)', fontSize: '10px', color: 'var(--teal2)', letterSpacing: '.25em', marginBottom: '18px' }}>◉ CRANIOFACIAL ANTHROPOMETRY ENGINE</div>
          <h1 style={{ fontFamily: 'var(--fdisplay)', fontWeight: 300, fontSize: 'clamp(40px,6vw,82px)', lineHeight: 1.0, marginBottom: '6px' }}>
            Your Face,<br /><span style={{ fontStyle: 'italic', color: 'var(--gold)' }}>Mathematically<br />Decoded</span>
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--textDim)', lineHeight: 1.75, margin: '22px 0 36px', maxWidth: 520 }}>
            Upload front + side profile photos, map 30 anatomical landmarks, and receive 70+ scientific ratios,
            a full PSL score with archetype classification, and a ranked improvement roadmap — grounded in Farkas anthropometry.
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Btn onClick={onStart}>Begin Analysis →</Btn>
            <Btn variant="ghost" onClick={() => {}}>View Sample Report</Btn>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px', background: 'var(--bdr)', minWidth: 220 }}>
          {[{ v: '70+', l: 'Metrics' }, { v: '4', l: 'Pillars' }, { v: '6', l: 'Archetypes' }, { v: 'PSL', l: 'Scored' }].map((x, i) => (
            <div key={i} style={{ background: 'var(--bg2)', padding: '20px 24px', textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--fdisplay)', fontSize: '32px', fontWeight: 700, color: 'var(--gold)' }}>{x.v}</div>
              <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', letterSpacing: '.15em', marginTop: '2px' }}>{x.l}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto 80px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '1px', background: 'var(--bdr)' }}>
        {[
          { icon: '◉', t: 'Front + Side Analysis', d: 'Both views combined for full nasal projection, chin profile, and proportion analysis.' },
          { icon: '◈', t: 'Frankfort Plane Aligned', d: 'Auto-standardised to the clinical cephalometric standard before any calculation.' },
          { icon: '◆', t: 'Archetype Classification', d: 'Identifies your exact type on the Male/Female Sexual Dimorphism Spectrum.' },
          { icon: '◇', t: 'PSL + HARM/ANGU/DIMO', d: 'Full PSL scale with rarity percentile. Separate harmony, angularity, dimorphism scores.' },
          { icon: '▣', t: 'Height, Weight & MISC', d: 'Body metrics and soft features (skin, eyes, colour) factored into complete profile.' },
          { icon: '▨', t: 'Ranked Improvement Plan', d: 'From free (mewing) to surgical — each with projected score gains and timelines.' },
        ].map((f, i) => (
          <div key={i} style={{ background: 'var(--bg2)', padding: '24px 20px' }}>
            <div style={{ fontFamily: 'var(--fmono)', fontSize: '22px', color: 'var(--gold)', marginBottom: '10px' }}>{f.icon}</div>
            <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '5px' }}>{f.t}</div>
            <div style={{ fontSize: '12px', color: 'var(--textDim)', lineHeight: 1.65 }}>{f.d}</div>
          </div>
        ))}
      </div>

      <div style={{ maxWidth: 700, margin: '0 auto 40px', textAlign: 'center', fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', lineHeight: 1.8, borderTop: '1px solid var(--bdr)', paddingTop: '20px' }}>
        DISCLAIMER · For informational and entertainment purposes only · Not medical advice · Results depend entirely on landmark placement accuracy · 18+ only
      </div>
    </div>
  );
}

// ─── SETUP ────────────────────────────────────────────────────────────────────
function Setup({ onNext }) {
  const { dark, toggle } = useContext(ThemeCtx);
  const [form, setForm] = useState({
    gender: 'male', ethnicity: 'caucasian', age: '', heightCm: '', weightKg: '',
    eyeColor: 'brown', skinTone: 'medium', skinQuality: 'good', eyeQuality: 'good',
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const miscScore = (() => {
    const s = { ideal: 9, good: 7.5, average: 5.5, poor: 3 };
    const e = { ideal: 9, good: 7.5, average: 5, poor: 2.5 };
    const ec = { blue: 8.5, green: 8, gray: 7.5, hazel: 6.5, brown: 5.5, dark: 5 };
    return (s[form.skinQuality] + e[form.eyeQuality] + (ec[form.eyeColor] || 6)) / 3;
  })();

  return (
    <div className="fade-in" style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
      <ThemeToggle dark={dark} toggle={toggle} />
      <Card style={{ maxWidth: 560, width: '100%' }}>
        <Label style={{ color: 'var(--teal2)' }}>Step 1 of 5 — Profile Setup</Label>
        <h2 style={{ fontFamily: 'var(--fdisplay)', fontSize: '30px', fontWeight: 300, marginBottom: '4px' }}>Your Profile</h2>
        <p style={{ fontSize: '12px', color: 'var(--textDim)', marginBottom: '24px', lineHeight: 1.6 }}>Calibrates cohort benchmarks and archetype classification.</p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
          <div>
            <Label>Gender</Label>
            <div style={{ display: 'flex', gap: '6px' }}>
              {['male', 'female'].map((g) => (
                <button key={g} onClick={() => set('gender', g)} style={{
                  flex: 1, padding: '10px', fontFamily: 'var(--fmono)', fontSize: '10px',
                  letterSpacing: '.1em', textTransform: 'uppercase', cursor: 'pointer', border: '1px solid',
                  background: form.gender === g ? 'var(--gold)' : 'transparent',
                  color: form.gender === g ? '#000' : 'var(--textDim)',
                  borderColor: form.gender === g ? 'var(--gold)' : 'var(--bdr)',
                }}>{g}</button>
              ))}
            </div>
          </div>
          <div><Label>Age</Label><NumberInput value={form.age} onChange={(v) => set('age', v)} placeholder="e.g. 24" min={16} max={90} unit="yrs" /></div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <Label>Ethnicity / Heritage</Label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '6px' }}>
            {['caucasian', 'asian', 'african', 'hispanic', 'middle eastern', 'other'].map((e) => (
              <button key={e} onClick={() => set('ethnicity', e)} style={{
                padding: '9px 6px', fontFamily: 'var(--fmono)', fontSize: '9px', textTransform: 'capitalize',
                border: '1px solid', cursor: 'pointer',
                background: form.ethnicity === e ? 'var(--bg3)' : 'transparent',
                color: form.ethnicity === e ? 'var(--text)' : 'var(--textDim)',
                borderColor: form.ethnicity === e ? 'var(--gold3)' : 'var(--bdr)',
              }}>{e}</button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div><Label>Height</Label><NumberInput value={form.heightCm} onChange={(v) => set('heightCm', v)} placeholder="e.g. 178" min={140} max={220} unit="cm" /></div>
          <div><Label>Weight</Label><NumberInput value={form.weightKg} onChange={(v) => set('weightKg', v)} placeholder="e.g. 75" min={40} max={200} unit="kg" /></div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div><Label>Eye Colour</Label>
            <SelectInput value={form.eyeColor} onChange={(v) => set('eyeColor', v)}
              options={[{ v: 'blue', l: 'Blue' }, { v: 'green', l: 'Green' }, { v: 'hazel', l: 'Hazel' }, { v: 'brown', l: 'Brown' }, { v: 'dark', l: 'Dark Brown/Black' }, { v: 'gray', l: 'Gray' }]} />
          </div>
          <div><Label>Skin Tone</Label>
            <SelectInput value={form.skinTone} onChange={(v) => set('skinTone', v)}
              options={[{ v: 'pale', l: 'Very Fair / Pale' }, { v: 'fair', l: 'Fair' }, { v: 'medium', l: 'Medium / Olive' }, { v: 'tan', l: 'Tan' }, { v: 'dark', l: 'Dark' }, { v: 'deep', l: 'Deep' }]} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
          <div><Label>Skin Quality</Label>
            <SelectInput value={form.skinQuality} onChange={(v) => set('skinQuality', v)}
              options={[{ v: 'ideal', l: 'Ideal – flawless' }, { v: 'good', l: 'Good – minor issues' }, { v: 'average', l: 'Average – some acne' }, { v: 'poor', l: 'Poor – significant' }]} />
          </div>
          <div><Label>Eye Area Quality</Label>
            <SelectInput value={form.eyeQuality} onChange={(v) => set('eyeQuality', v)}
              options={[{ v: 'ideal', l: 'Ideal – no drooping/circles' }, { v: 'good', l: 'Good – minimal' }, { v: 'average', l: 'Average – some issues' }, { v: 'poor', l: 'Poor – significant' }]} />
          </div>
        </div>

        <Btn onClick={() => onNext({ ...form, miscScore })} style={{ width: '100%' }}>Continue → Photo Guide</Btn>
      </Card>
    </div>
  );
}

// ─── PHOTO GUIDE ─────────────────────────────────────────────────────────────
function PhotoGuide({ onNext }) {
  const { dark, toggle } = useContext(ThemeCtx);
  const [tab, setTab] = useState('front');
  const tips = {
    front: ['Stand directly in front of camera — eyes level with lens', 'Neutral relaxed expression — no smiling or squinting', 'Hair fully pulled back, no hair covering face or ears', 'Remove glasses, earrings, and all facial accessories', 'Even diffused lighting from the front — no harsh shadows', 'Clean plain background (white/grey ideal)', 'Head perfectly straight — no tilting', 'Lips closed, jaw relaxed'],
    side: ['Stand exactly 90° sideways — true profile, not ¾ view', 'Ear canal should be fully visible and unobstructed', 'Same neutral expression as front photo', 'Hair tucked back so the full jaw line is visible', 'Frankfort plane: ear canal level with bottom of eye socket', 'Even lighting — no shadows on chin or nose', 'Head level — chin neither up nor down', 'Capture from hairline to below chin'],
  };
  return (
    <div className="fade-in" style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
      <ThemeToggle dark={dark} toggle={toggle} />
      <Card style={{ maxWidth: 600, width: '100%' }}>
        <Label style={{ color: 'var(--teal2)' }}>Step 2 of 5 — Photo Guide</Label>
        <h2 style={{ fontFamily: 'var(--fdisplay)', fontSize: '28px', fontWeight: 300, marginBottom: '4px' }}>How to Take Your Photos</h2>
        <p style={{ fontSize: '12px', color: 'var(--textDim)', marginBottom: '20px', lineHeight: 1.6 }}>
          Accuracy is 100% dependent on photo quality. Bad photos = unreliable scores.
        </p>
        <div style={{ display: 'flex', marginBottom: '20px', border: '1px solid var(--bdr)' }}>
          {['front', 'side'].map((t) => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, padding: '10px', fontFamily: 'var(--fmono)', fontSize: '10px',
              letterSpacing: '.1em', textTransform: 'uppercase', cursor: 'pointer', border: 'none',
              background: tab === t ? 'var(--gold)' : 'var(--bg3)', color: tab === t ? '#000' : 'var(--textDim)',
            }}>{t === 'front' ? 'Front View' : 'Side Profile'}</button>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '20px', alignItems: 'start' }}>
          <div style={{ background: 'var(--bg3)', border: '1px solid var(--bdr)', padding: '16px', fontFamily: 'var(--fmono)', fontSize: '12px', color: 'var(--textDim)', lineHeight: 2.2, textAlign: 'center', minWidth: 90 }}>
            {tab === 'front' ? (<><div>  ._.  </div><div> (o o)</div><div>  &gt;⋮&lt; </div><div>  \_/  </div></>) : (<><div> ._</div><div>(o |</div><div> &gt;{'}'}</div><div> _)</div></>)}
            <div style={{ fontSize: '8px', color: 'var(--textFaint)', marginTop: '6px' }}>{tab === 'front' ? 'FRONT' : 'SIDE 90°'}</div>
          </div>
          <div>
            {tips[tab].map((t, i) => (
              <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '8px', padding: '6px 0', borderBottom: '1px solid var(--bdr)' }}>
                <div style={{ fontFamily: 'var(--fmono)', fontSize: '10px', color: 'var(--gold)', fontWeight: 700, flexShrink: 0, marginTop: '1px' }}>{String(i + 1).padStart(2, '0')}</div>
                <div style={{ fontSize: '12px', color: 'var(--textDim)', lineHeight: 1.55 }}>{t}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ marginTop: '20px' }}>
          <Btn onClick={onNext} style={{ width: '100%' }}>Ready — Upload Photos →</Btn>
        </div>
      </Card>
    </div>
  );
}

// ─── UPLOAD ───────────────────────────────────────────────────────────────────
function Upload({ onNext }) {
  const { dark, toggle } = useContext(ThemeCtx);
  const [front, setFront] = useState(null);
  const [side, setSide] = useState(null);
  const frontRef = React.useRef();
  const sideRef = React.useRef();
  const loadFile = (file, setter) => {
    if (!file || !file.type.startsWith('image/')) return;
    const r = new FileReader();
    r.onload = (e) => setter(e.target.result);
    r.readAsDataURL(file);
  };

  const DropZone = ({ label, preview, fileRef, onFile, note }) => {
    const [drag, setDrag] = useState(false);
    return (
      <div style={{ flex: 1 }}>
        <Label>{label}</Label>
        <div
          onClick={() => fileRef.current.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); onFile(e.dataTransfer.files[0]); }}
          style={{
            border: `1px dashed ${drag ? 'var(--gold)' : 'var(--bdr2)'}`, padding: '20px',
            textAlign: 'center', cursor: 'pointer', background: drag ? 'var(--bg3)' : 'transparent',
            transition: 'all .2s', minHeight: 180, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', position: 'relative',
          }}
        >
          {preview ? (
            <>
              <img src={preview} alt="" style={{ maxHeight: 160, maxWidth: '100%', objectFit: 'contain' }} />
              <div style={{ position: 'absolute', top: 8, right: 8, background: 'var(--grn)', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px' }}>✓</div>
            </>
          ) : (
            <>
              <div style={{ fontFamily: 'var(--fmono)', fontSize: '28px', color: 'var(--textFaint)', marginBottom: '8px' }}>⊕</div>
              <div style={{ fontSize: '12px', color: 'var(--textDim)' }}>Click or drag image</div>
              <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', marginTop: '4px' }}>JPG · PNG · WEBP</div>
            </>
          )}
        </div>
        {note && <div style={{ fontSize: '10px', color: 'var(--textFaint)', marginTop: '4px', fontFamily: 'var(--fmono)' }}>{note}</div>}
        <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => onFile(e.target.files[0])} />
      </div>
    );
  };

  return (
    <div className="fade-in" style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
      <ThemeToggle dark={dark} toggle={toggle} />
      <Card style={{ maxWidth: 620, width: '100%' }}>
        <Label style={{ color: 'var(--teal2)' }}>Step 3 of 5 — Photo Upload</Label>
        <h2 style={{ fontFamily: 'var(--fdisplay)', fontSize: '28px', fontWeight: 300, marginBottom: '4px' }}>Upload Photos</h2>
        <p style={{ fontSize: '12px', color: 'var(--textDim)', marginBottom: '20px', lineHeight: 1.6 }}>Both front and side profile required for complete analysis.</p>
        <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <DropZone label="Front View (Required)" preview={front} fileRef={frontRef} onFile={(f) => loadFile(f, setFront)} note="Straight on, neutral, hair back" />
          <DropZone label="Side Profile (Required)" preview={side} fileRef={sideRef} onFile={(f) => loadFile(f, setSide)} note="True 90° profile, ear visible" />
        </div>
        <div style={{ background: 'var(--bg3)', border: '1px solid var(--bdr)', padding: '12px 16px', marginBottom: '20px' }}>
          <div style={{ fontSize: '11px', color: 'var(--textDim)', lineHeight: 1.7 }}>
            <strong style={{ color: 'var(--gold)' }}>Accuracy warning:</strong> Result quality depends entirely on photo quality and landmark precision. Poor photos produce unreliable scores.
          </div>
        </div>
        <Btn onClick={() => front && side && onNext(front, side)} disabled={!front || !side} style={{ width: '100%' }}>
          {front && side ? 'Continue to Landmark Mapping →' : 'Upload both photos to continue'}
        </Btn>
      </Card>
    </div>
  );
}

// ─── ANALYZING ────────────────────────────────────────────────────────────────
function Analyzing({ onDone }) {
  const steps = ['Applying Frankfort plane alignment…', 'Computing facial thirds & proportions…', 'Calculating 70+ geometric ratios…', 'Scoring against cohort ideals…', 'Running HARM · ANGU · DIMO analysis…', 'Classifying archetype…', 'Generating PSL score & rarity…', 'Building personalised action plan…', 'Report ready.'];
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => {
      if (s >= steps.length - 1) { clearInterval(t); setTimeout(onDone, 700); return s; }
      return s + 1;
    }), 420);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center', maxWidth: 380, padding: '20px' }}>
        <div style={{ fontFamily: 'var(--fdisplay)', fontSize: '52px', color: 'var(--gold)', marginBottom: '20px', animation: 'spin 2s linear infinite', display: 'inline-block' }}>◎</div>
        <h2 style={{ fontFamily: 'var(--fdisplay)', fontSize: '28px', fontWeight: 300, marginBottom: '20px' }}>Analysing</h2>
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--bdr)', padding: '16px', marginBottom: '12px' }}>
          {steps.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 0', opacity: i <= step ? 1 : 0.18, transition: 'opacity .3s' }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', flexShrink: 0, background: i < step ? 'var(--grn)' : i === step ? 'var(--gold)' : 'var(--bdr)' }} />
              <div style={{ fontSize: '11px', fontFamily: 'var(--fmono)', color: i === step ? 'var(--gold)' : i < step ? 'var(--textDim)' : 'var(--textFaint)' }}>{s}</div>
            </div>
          ))}
        </div>
        <div style={{ height: 3, background: 'var(--bg3)' }}>
          <div style={{ height: '100%', width: `${((step + 1) / steps.length) * 100}%`, background: 'var(--gold)', transition: 'width .5s ease' }} />
        </div>
      </div>
    </div>
  );
}

// ─── RESULTS ─────────────────────────────────────────────────────────────────
function PillarBar({ label, score, icon, weight }) {
  const col = score >= 8 ? 'var(--gold)' : score >= 7 ? 'var(--teal2)' : score >= 5.5 ? 'var(--amb)' : 'var(--red)';
  const tier = score >= 8.5 ? 'Elite' : score >= 7.5 ? 'Strong' : score >= 6 ? 'Moderate' : score >= 4.5 ? 'Weak' : 'Poor';
  return (
    <div style={{ background: 'var(--bg3)', border: '1px solid var(--bdr)', padding: '14px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '7px' }}>
        <div style={{ fontSize: '11px', fontFamily: 'var(--fmono)', color: 'var(--textDim)', letterSpacing: '.1em' }}>{icon} {label.toUpperCase()} <span style={{ color: 'var(--textFaint)' }}>{weight}%</span></div>
        <div style={{ fontSize: '10px', fontFamily: 'var(--fmono)', color: col }}>{tier}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ flex: 1, height: '4px', background: 'var(--bdr2)', borderRadius: '2px' }}>
          <div style={{ width: `${score * 10}%`, height: '100%', background: col, borderRadius: '2px', transition: 'width 1s .2s ease' }} />
        </div>
        <div style={{ fontFamily: 'var(--fmono)', fontSize: '16px', fontWeight: 700, color: col, width: 34, textAlign: 'right' }}>{score.toFixed(1)}</div>
      </div>
    </div>
  );
}

function RatioRow({ label, score, value, ideal, pillar }) {
  if (score == null) return null;
  const col = score >= 7.5 ? 'var(--grn)' : score >= 5.5 ? 'var(--amb)' : 'var(--red)';
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px 52px', gap: '8px', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid var(--bdr)' }}>
      <div>
        <div style={{ fontSize: '12px', color: 'var(--text)' }}>{label}</div>
        <div style={{ fontSize: '10px', fontFamily: 'var(--fmono)', color: 'var(--textFaint)', marginTop: '1px' }}>
          <span style={{ color: 'var(--textDim)' }}>{value}</span>
          {ideal && <span style={{ color: 'var(--textFaint)' }}> · ideal: {ideal}</span>}
          {pillar && <span style={{ color: 'var(--teal)', marginLeft: '4px' }}>[{pillar}]</span>}
        </div>
      </div>
      <div style={{ height: '3px', background: 'var(--bdr2)', borderRadius: '2px' }}>
        <div style={{ width: `${score * 10}%`, height: '100%', background: col, borderRadius: '2px' }} />
      </div>
      <div style={{ fontFamily: 'var(--fmono)', fontSize: '13px', fontWeight: 700, color: col, textAlign: 'right' }}>{score.toFixed(1)}</div>
    </div>
  );
}

function Results({ analysis, profile, onRestart }) {
  const { dark, toggle } = useContext(ThemeCtx);
  const [tab, setTab] = useState('overview');
  const { pillars, overall, topPct, archetype, harm, ang, dim, feat, raw } = analysis;

  const plan = genPlan(harm, ang, dim, feat, overall, profile);
  const totalBonus = plan.reduce((s, p) => s + p.pts, 0);
  const projScore = Math.min(9.8, overall + totalBonus);
  const projPSL = pslPercentile(projScore);
  const bmi = profile.heightCm && profile.weightKg ? (profile.weightKg / ((profile.heightCm / 100) ** 2)).toFixed(1) : null;

  const allScores = [
    ...Object.entries(harm).map(([k, v]) => ({ k, v, p: 'HARM' })),
    ...Object.entries(ang).map(([k, v]) => ({ k, v, p: 'ANGU' })),
    ...Object.entries(dim).map(([k, v]) => ({ k, v, p: 'DIMO' })),
    ...Object.entries(feat).map(([k, v]) => ({ k, v, p: 'FEAT' })),
  ].filter(({ v }) => v != null);

  const getRawVal = (key) => {
    const m = {
      upperThird: raw.uP != null ? `${raw.uP.toFixed(1)}%` : '—',
      middleThird: raw.mP != null ? `${raw.mP.toFixed(1)}%` : '—',
      lowerThird: raw.lP != null ? `${raw.lP.toFixed(1)}%` : '—',
      eyeSpacing: raw.ES != null ? raw.ES.toFixed(3) : '—',
      facialIndex: raw.fIdx != null ? raw.fIdx.toFixed(1) : '—',
      mouthNose: raw.mnR != null ? raw.mnR.toFixed(2) : '—',
      midfaceR: raw.mfR != null ? raw.mfR.toFixed(3) : '—',
      philChinR: raw.pcR != null ? raw.pcR.toFixed(2) : '—',
      zySymmetry: raw.zySym != null ? `${(100 - raw.zySym).toFixed(1)}%` : '—',
      goSymmetry: raw.goSym != null ? `${(100 - raw.goSym).toFixed(1)}%` : '—',
      eyeSymmetry: raw.eyeSym != null ? `${(100 - raw.eyeSym).toFixed(1)}%` : '—',
      nasalAngle: raw.nasalAngle != null ? `${raw.nasalAngle.toFixed(1)}°` : '—',
      jawBizyR: raw.jbR != null ? raw.jbR.toFixed(3) : '—',
      fWHR: raw.fWHR != null ? raw.fWHR.toFixed(2) : '—',
      canthal: raw.ctilt != null ? `${raw.ctilt.toFixed(1)}°` : '—',
    };
    return m[key] || '—';
  };

  const a = archetype;
  const overallCol = overall >= 8 ? 'var(--gold)' : overall >= 7 ? 'var(--teal2)' : overall >= 5.5 ? 'var(--amb)' : 'var(--red)';
  const strengths = allScores.filter(({ v }) => v >= 7.5);
  const weaknesses = allScores.filter(({ v }) => v < 5.5);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)', padding: '24px 16px' }}>
      <ThemeToggle dark={dark} toggle={toggle} />
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--teal2)', letterSpacing: '.2em', marginBottom: '4px' }}>ANALYSIS COMPLETE</div>
            <h1 style={{ fontFamily: 'var(--fdisplay)', fontSize: '26px', fontWeight: 300 }}>Full Facial Report</h1>
          </div>
          <Btn variant="ghost" small onClick={onRestart}>↺ New Analysis</Btn>
        </div>

        {/* Score + pillars */}
        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '16px', marginBottom: '16px' }}>
          <Card glow style={{ textAlign: 'center', minWidth: 180, padding: '28px 36px' }}>
            <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', letterSpacing: '.2em', marginBottom: '6px' }}>OVERALL · PSL</div>
            <div style={{ fontFamily: 'var(--fdisplay)', fontSize: '68px', fontWeight: 700, color: overallCol, lineHeight: 1 }}>{overall.toFixed(2)}</div>
            <div style={{ fontFamily: 'var(--fmono)', fontSize: '11px', color: overallCol, marginTop: '6px', fontWeight: 700 }}>{topPct.tier}</div>
            <div style={{ marginTop: '10px', background: overallCol + '22', border: `1px solid ${overallCol}44`, padding: '5px 14px', display: 'inline-block' }}>
              <div style={{ fontFamily: 'var(--fmono)', fontSize: '10px', color: overallCol }}>{topPct.label}</div>
            </div>
            {bmi && <div style={{ marginTop: '10px', fontFamily: 'var(--fmono)', fontSize: '10px', color: 'var(--textDim)' }}>{profile.heightCm}cm · {profile.weightKg}kg · BMI {bmi}</div>}
          </Card>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <PillarBar label="Harmony"    score={pillars.harmony}    icon="◉" weight={33} />
            <PillarBar label="Angularity" score={pillars.angularity} icon="◈" weight={20} />
            <PillarBar label="Dimorphism" score={pillars.dimorphism} icon="◆" weight={20} />
            <PillarBar label="Features"   score={pillars.features}   icon="◇" weight={20} />
          </div>
        </div>

        {/* Archetype badge */}
        <div style={{ marginBottom: '16px', background: 'var(--bg2)', border: `1px solid ${a.col}44`, padding: '14px 20px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: a.col, flexShrink: 0 }} />
          <div>
            <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', letterSpacing: '.15em', marginBottom: '2px' }}>YOUR ARCHETYPE</div>
            <div style={{ fontFamily: 'var(--fdisplay)', fontSize: '22px', color: a.col, fontStyle: 'italic' }}>{a.label}</div>
          </div>
          <div style={{ flex: 1, fontSize: '12px', color: 'var(--textDim)', lineHeight: 1.55, maxWidth: 500 }}>{a.desc}</div>
          <div style={{ fontFamily: 'var(--fmono)', fontSize: '10px', color: 'var(--textFaint)' }}>FWHR: {raw.fWHR != null ? raw.fWHR.toFixed(2) : '—'}</div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--bdr)', marginBottom: '16px', flexWrap: 'wrap' }}>
          {['overview', 'ratios', 'archetype', 'plan', 'potential'].map((t) => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: '9px 16px', fontFamily: 'var(--fmono)', fontSize: '9px', letterSpacing: '.12em',
              textTransform: 'uppercase', cursor: 'pointer', border: 'none', borderBottom: '2px solid',
              background: 'transparent', color: tab === t ? 'var(--gold)' : 'var(--textDim)',
              borderBottomColor: tab === t ? 'var(--gold)' : 'transparent',
            }}>{t}</button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="fade-in">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <Card>
                <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--grn)', letterSpacing: '.15em', marginBottom: '10px' }}>✓ STRENGTHS</div>
                {strengths.length === 0 ? <div style={{ fontSize: '12px', color: 'var(--textFaint)' }}>No scores ≥7.5 yet. Focus on improvements.</div> :
                  strengths.slice(0, 7).map(({ k, v }) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--bdr)' }}>
                      <div style={{ fontSize: '12px' }}>{SCORE_LABELS[k] || k}</div>
                      <div style={{ fontFamily: 'var(--fmono)', fontSize: '12px', color: 'var(--grn)', fontWeight: 700 }}>{v.toFixed(1)}</div>
                    </div>
                  ))}
              </Card>
              <Card>
                <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--amb)', letterSpacing: '.15em', marginBottom: '10px' }}>⚠ AREAS FOR IMPROVEMENT</div>
                {weaknesses.length === 0 ? <div style={{ fontSize: '12px', color: 'var(--textFaint)' }}>No significant weaknesses detected.</div> :
                  weaknesses.slice(0, 7).map(({ k, v }) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--bdr)' }}>
                      <div style={{ fontSize: '12px' }}>{SCORE_LABELS[k] || k}</div>
                      <div style={{ fontFamily: 'var(--fmono)', fontSize: '12px', color: v < 4 ? 'var(--red)' : 'var(--amb)', fontWeight: 700 }}>{v.toFixed(1)}</div>
                    </div>
                  ))}
              </Card>
            </div>
            <Card>
              <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', letterSpacing: '.15em', marginBottom: '12px' }}>MISC SOFT FEATURES</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '12px' }}>
                {[
                  { l: 'Skin Quality', v: profile.skinQuality, m: { ideal: 9.5, good: 7.5, average: 5.0, poor: 2.5 } },
                  { l: 'Eye Area', v: profile.eyeQuality, m: { ideal: 9.5, good: 7.5, average: 5.0, poor: 2.5 } },
                  { l: 'Eye Colour', v: profile.eyeColor, m: { blue: 8.5, green: 8, gray: 7.5, hazel: 6.5, brown: 5.5, dark: 5 } },
                ].map(({ l, v, m }) => {
                  const sc = m[v] || 6;
                  const col = sc >= 7.5 ? 'var(--grn)' : sc >= 5.5 ? 'var(--amb)' : 'var(--red)';
                  return (
                    <div key={l} style={{ background: 'var(--bg3)', border: '1px solid var(--bdr)', padding: '12px' }}>
                      <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', letterSpacing: '.1em', marginBottom: '6px' }}>{l.toUpperCase()}</div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ fontSize: '11px', color: 'var(--textDim)', textTransform: 'capitalize' }}>{v}</div>
                        <div style={{ fontFamily: 'var(--fmono)', fontSize: '14px', color: col, fontWeight: 700 }}>{sc.toFixed(1)}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        )}

        {/* RATIOS */}
        {tab === 'ratios' && (
          <div className="fade-in">
            <Card>
              <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', letterSpacing: '.15em', marginBottom: '12px' }}>
                ALL RATIOS — {allScores.length} CALCULATED
              </div>
              {['HARM', 'ANGU', 'DIMO', 'FEAT'].map((p) => (
                <div key={p} style={{ marginBottom: '16px' }}>
                  <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', letterSpacing: '.15em', color: 'var(--teal2)', marginBottom: '6px', paddingBottom: '4px', borderBottom: '1px solid var(--bdr)' }}>── {p}</div>
                  {allScores.filter(({ p: pp }) => pp === p).map(({ k, v }) => (
                    <RatioRow key={k} label={SCORE_LABELS[k] || k} score={v}
                      value={getRawVal(k)} ideal={getIdeal(k, profile.gender)} pillar={p} />
                  ))}
                </div>
              ))}
            </Card>
          </div>
        )}

        {/* ARCHETYPE */}
        {tab === 'archetype' && (
          <div className="fade-in">
            <Card>
              <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', letterSpacing: '.15em', marginBottom: '16px' }}>
                {profile.gender === 'male' ? 'MALE ARCHETYPE SPECTRUM' : 'FEMALE ARCHETYPE SPECTRUM'}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: '1px', background: 'var(--bdr)', marginBottom: '20px' }}>
                {(profile.gender === 'male'
                  ? [['Cutecel', '#A8D8E8'], ['Prettyboy', '#A8E8C9'], ['Robust PB', '#C8E8A8'], ['Maesthetic', '#E8C96D'], ['Dom', '#E8A060'], ['Ogre', '#E86060']]
                  : [['Butch', '#E86060'], ['Tomboy', '#E8A060'], ['Girl-Next-Door', '#A8E8C9'], ['Bombshell', '#E8C96D'], ['Cutelean', '#A8C8E8'], ['Bimbo', '#D8A8E8']]
                ).map(([name, col], i) => {
                  const isMe = a.label === name || (a.id === 'robustpb' && name === 'Robust PB') || (a.id === 'gnd' && name === 'Girl-Next-Door');
                  return (
                    <div key={name} style={{ background: isMe ? col + '28' : 'var(--bg2)', padding: '12px 6px', textAlign: 'center', borderTop: `3px solid ${isMe ? col : 'transparent'}` }}>
                      {isMe && <div style={{ fontFamily: 'var(--fmono)', fontSize: '8px', color: col, marginBottom: '3px' }}>YOU</div>}
                      <div style={{ fontSize: '11px', color: isMe ? col : 'var(--textDim)', fontWeight: isMe ? 600 : 400 }}>{name}</div>
                    </div>
                  );
                })}
              </div>
              <div style={{ background: 'var(--bg3)', border: `1px solid ${a.col}44`, padding: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <div style={{ width: 12, height: 12, borderRadius: '50%', background: a.col }} />
                  <div style={{ fontFamily: 'var(--fdisplay)', fontSize: '28px', fontStyle: 'italic', color: a.col }}>{a.label}</div>
                  <div style={{ fontFamily: 'var(--fmono)', fontSize: '10px', color: 'var(--textFaint)' }}>FWHR {a.range}</div>
                </div>
                <p style={{ fontSize: '13px', color: 'var(--textDim)', lineHeight: 1.7, marginBottom: '16px' }}>{a.desc}</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                  {[{ l: 'Your FWHR', v: raw.fWHR != null ? raw.fWHR.toFixed(2) : '—' }, { l: 'Jaw/Bizy', v: raw.jbR != null ? raw.jbR.toFixed(3) : '—' }, { l: 'Facial Index', v: raw.fIdx != null ? raw.fIdx.toFixed(1) : '—' }].map(({ l, v }) => (
                    <div key={l} style={{ textAlign: 'center' }}>
                      <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', marginBottom: '4px' }}>{l}</div>
                      <div style={{ fontFamily: 'var(--fmono)', fontSize: '20px', fontWeight: 700 }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* PLAN */}
        {tab === 'plan' && (
          <div className="fade-in">
            <Card>
              <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', letterSpacing: '.15em', marginBottom: '16px' }}>PERSONALISED ACTION PLAN — {plan.length} INTERVENTIONS</div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--bdr)' }}>
                      {['Intervention', 'Est. Gain', 'Timeline', 'Freq.', 'Category'].map((h) => (
                        <th key={h} style={{ padding: '6px 8px', textAlign: 'left', fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', fontWeight: 400, letterSpacing: '.1em' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {plan.map((p, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid var(--bdr)' }}>
                        <td style={{ padding: '10px 8px' }}>{p.label}</td>
                        <td style={{ padding: '10px 8px', fontFamily: 'var(--fmono)', color: 'var(--gold)', fontWeight: 700 }}>+{p.pts}</td>
                        <td style={{ padding: '10px 8px', fontFamily: 'var(--fmono)', fontSize: '11px', color: 'var(--textDim)' }}>{p.time}</td>
                        <td style={{ padding: '10px 8px', fontFamily: 'var(--fmono)', fontSize: '11px', color: 'var(--textDim)' }}>{p.freq}</td>
                        <td style={{ padding: '10px 8px', fontSize: '11px' }}>{p.cat}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ marginTop: '16px', background: 'var(--bg3)', border: '1px solid var(--bdr)', padding: '12px 16px', fontSize: '11px', color: 'var(--textDim)', lineHeight: 1.7 }}>
                <strong style={{ color: 'var(--gold)' }}>Disclaimer:</strong> All medical and surgical options are strictly informational. Projected gains are estimates only. Consult a licensed practitioner before any intervention.
              </div>
            </Card>
          </div>
        )}

        {/* POTENTIAL */}
        {tab === 'potential' && (
          <div className="fade-in">
            <Card>
              <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', letterSpacing: '.15em', marginBottom: '16px' }}>YOUR POTENTIAL TRAJECTORY</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1px', background: 'var(--bdr)', marginBottom: '24px' }}>
                {[
                  { l: 'Baseline',     s: overall,                              p: topPct,                                      desc: 'Current state',             hl: false },
                  { l: 'With Full Plan',s: projScore,                           p: projPSL,                                     desc: `+${totalBonus.toFixed(2)} points`, hl: true },
                  { l: 'Realistic Max', s: Math.min(9.4, projScore + 0.45),     p: pslPercentile(Math.min(9.4, projScore + 0.45)), desc: 'Incl. surgical options', hl: false },
                ].map((s, i) => (
                  <div key={i} style={{ background: s.hl ? 'var(--bg3)' : 'var(--bg2)', padding: '20px', textAlign: 'center', borderTop: s.hl ? '2px solid var(--gold)' : '2px solid transparent' }}>
                    <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', letterSpacing: '.15em', marginBottom: '6px' }}>{s.l}</div>
                    <div style={{ fontFamily: 'var(--fdisplay)', fontSize: '42px', fontWeight: 700, color: s.hl ? 'var(--gold)' : 'var(--text)' }}>{s.s.toFixed(2)}</div>
                    <div style={{ fontFamily: 'var(--fmono)', fontSize: '11px', color: 'var(--teal2)', marginTop: '4px' }}>{s.p.tier}</div>
                    <div style={{ fontFamily: 'var(--fmono)', fontSize: '10px', color: 'var(--textFaint)', marginTop: '3px' }}>{s.p.label}</div>
                    <div style={{ fontSize: '11px', color: 'var(--textDim)', marginTop: '8px' }}>{s.desc}</div>
                  </div>
                ))}
              </div>
              <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', letterSpacing: '.15em', marginBottom: '12px' }}>IMPROVEMENT TIMELINE</div>
              <div style={{ position: 'relative', paddingLeft: '20px' }}>
                <div style={{ position: 'absolute', left: 8, top: 0, bottom: 0, width: '1px', background: 'var(--bdr)' }} />
                {plan.map((p, i) => (
                  <div key={i} style={{ position: 'relative', paddingBottom: '12px' }}>
                    <div style={{ position: 'absolute', left: -16, top: 4, width: 8, height: 8, borderRadius: '50%', background: 'var(--gold)', border: '2px solid var(--bg)' }} />
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'baseline', flexWrap: 'wrap' }}>
                      <div style={{ fontSize: '12px', flex: 1 }}>{p.label}</div>
                      <div style={{ fontFamily: 'var(--fmono)', fontSize: '10px', color: 'var(--gold)' }}>+{p.pts}</div>
                      <div style={{ fontFamily: 'var(--fmono)', fontSize: '10px', color: 'var(--textFaint)' }}>{p.time}</div>
                      <div style={{ fontSize: '10px', color: 'var(--textFaint)' }}>{p.cat}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', textAlign: 'center', lineHeight: 1.8, margin: '24px auto 0', maxWidth: 680, borderTop: '1px solid var(--bdr)', paddingTop: '16px' }}>
          DISCLAIMER · For informational and entertainment purposes only · Not medical advice · Results depend entirely on photo quality and landmark placement · Surgical options are educational only · 18+
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
function AppInner() {
  const [screen, setScreen] = useState('landing');
  const [profile, setProfile] = useState(null);
  const [frontImg, setFrontImg] = useState(null);
  const [sideImg, setSideImg] = useState(null);
  const [frontLM, setFrontLM] = useState(null);
  const [analysis, setAnalysis] = useState(null);

  const reset = () => {
    setScreen('landing'); setProfile(null); setFrontImg(null);
    setSideImg(null); setFrontLM(null); setAnalysis(null);
  };

  return (
    <>
      {screen === 'landing'   && <Landing onStart={() => setScreen('setup')} />}
      {screen === 'setup'     && <Setup onNext={(p) => { setProfile(p); setScreen('photoguide'); }} />}
      {screen === 'photoguide'&& <PhotoGuide onNext={() => setScreen('upload')} />}
      {screen === 'upload'    && <Upload onNext={(f, s) => { setFrontImg(f); setSideImg(s); setScreen('mapfront'); }} />}

      {screen === 'mapfront' && (
        <Mapping
          imageUrl={frontImg} lmDefs={FRONT_LM}
          GuideComponent={({ activeLm, placed }) => <FaceGuide active={activeLm} placed={placed} size={185} />}
          title="Front Landmark Mapping" step={4} total={6} minRequired={14}
          onComplete={(lm) => { setFrontLM(lm); setScreen('mapside'); }}
        />
      )}

      {screen === 'mapside' && (
        <Mapping
          imageUrl={sideImg} lmDefs={SIDE_LM}
          GuideComponent={({ activeLm, placed }) => <SideFaceGuide active={activeLm} placed={placed} size={185} />}
          title="Side Profile Mapping" step={5} total={6} minRequired={7}
          onComplete={(sideLm) => {
            setScreen('analyzing');
            setTimeout(() => {
              const res = computeScores(frontLM, sideLm, profile);
              setAnalysis(res);
            }, 200);
          }}
        />
      )}

      {screen === 'analyzing' && <Analyzing onDone={() => setScreen('results')} />}
      {screen === 'results' && analysis && <Results analysis={analysis} profile={profile} onRestart={reset} />}
    </>
  );
}

export default function App() {
  return <ThemeProvider><AppInner /></ThemeProvider>;
}
