// ─── SAFE MATH ───────────────────────────────────────────────────────────────
export const dist = (a, b) =>
  a && b && a.x != null && b.x != null
    ? Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2)
    : null;

export const safeDiv = (a, b) =>
  a != null && b != null && b !== 0 ? a / b : null;

export const safePct = (a, b) =>
  a != null && b != null && b > 0 ? (a / b) * 100 : null;

export const atan2deg = (dy, dx) => (Math.atan2(dy, dx) * 180) / Math.PI;

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export const score10 = (v, ideal, tol) => {
  if (v == null || ideal == null || !tol) return null;
  return parseFloat(
    clamp(10 * (1 - clamp(Math.abs(v - ideal) / tol, 0, 1.5)), 0, 10).toFixed(2)
  );
};

// ─── COMPUTE ALL SCORES ───────────────────────────────────────────────────────
export function computeScores(flm, slm, profile) {
  const { gender, ethnicity } = profile;
  const m = gender === 'male';

  // Front measurements
  const TFH    = dist(flm.tr,   flm.me);
  const upper  = dist(flm.tr,   flm.g);
  const mid    = dist(flm.g,    flm.sn);
  const lower  = dist(flm.sn,   flm.me);
  const morphFH= dist(flm.n,    flm.me);
  const bizy   = dist(flm.zy_l, flm.zy_r);
  const jaw    = dist(flm.go_l, flm.go_r);
  const IPD    = dist(flm.p_l,  flm.p_r);
  const enW    = dist(flm.en_l, flm.en_r);
  const eyeL   = dist(flm.en_l, flm.ex_l);
  const eyeR   = dist(flm.en_r, flm.ex_r);
  const mouthW = dist(flm.ch_l, flm.ch_r);
  const noseW  = dist(flm.al_l, flm.al_r);
  const upperFaceH = dist(flm.g, flm.sn);

  // Derived ratios
  const uP   = safePct(upper, TFH);
  const mP   = safePct(mid,   TFH);
  const lP   = safePct(lower, TFH);
  const fWHR = safeDiv(bizy, upperFaceH);
  const ES   = safeDiv(IPD, bizy);
  const jbR  = safeDiv(jaw, bizy);
  const mnR  = safeDiv(mouthW, noseW);
  const eyeIcR = safeDiv(eyeL, enW);
  const fIdx = bizy != null && morphFH != null ? (morphFH / bizy) * 100 : null;
  const philH = dist(flm.sn, flm.st);
  const chinH = dist(flm.st, flm.me);
  const pcR  = safeDiv(chinH, philH);

  const avgPY = flm.p_l && flm.p_r ? (flm.p_l.y + flm.p_r.y) / 2 : null;
  const mfH  = flm.sn && avgPY != null ? Math.abs(avgPY - flm.sn.y) : null;
  const mfR  = safeDiv(IPD, mfH);

  // Canthal tilt
  let ctilt = null;
  if (flm.en_l && flm.ex_l && flm.en_r && flm.ex_r) {
    const tL = atan2deg(flm.en_l.y - flm.ex_l.y, flm.ex_l.x - flm.en_l.x);
    const tR = atan2deg(flm.en_r.y - flm.ex_r.y, flm.ex_r.x - flm.en_r.x);
    ctilt = (tL + tR) / 2;
  }

  // Symmetry
  const symPct = (aL, aR) => {
    if (!aL || !aR) return null;
    const avg = (aL + aR) / 2;
    return avg > 0 ? (Math.abs(aL - aR) / avg) * 100 : null;
  };
  const zySym  = symPct(dist(flm.zy_l, flm.me), dist(flm.zy_r, flm.me));
  const goSym  = symPct(dist(flm.go_l, flm.me), dist(flm.go_r, flm.me));
  const eyeSym = symPct(eyeL, eyeR);

  // Side profile
  let nasalAngle = null, chinProj = null;
  if (slm) {
    if (slm.s_n && slm.s_prn) {
      const dx = slm.s_prn.x - slm.s_n.x;
      const dy = slm.s_prn.y - slm.s_n.y;
      nasalAngle = atan2deg(dy, dx) + 90;
    }
    if (slm.s_pg && slm.s_sn) {
      chinProj = slm.s_pg.x - slm.s_sn.x;
    }
  }

  const eAdj = ethnicity === 'asian' ? -1.2 : ethnicity === 'african' ? 1.2 : 0;

  // HARMONY
  const harm = {
    upperThird:  score10(uP,   m ? 31 + eAdj * 0.5 : 33,  3.5),
    middleThird: score10(mP,   33,                          3.0),
    lowerThird:  score10(lP,   m ? 35 + eAdj * 0.5 : 33,  3.5),
    eyeSpacing:  score10(ES,   0.47,                        0.055),
    facialIndex: score10(fIdx, m ? 86 : 83,                 4.5),
    mouthNose:   score10(mnR,  1.49,                        0.12),
    midfaceR:    score10(mfR,  m ? 1.0 : 0.96,             0.13),
    eyeIcR:      score10(eyeIcR, 1.0,                      0.15),
    philChinR:   score10(pcR,  2.0,                         0.35),
    zySymmetry:  zySym  != null ? score10(100 - zySym,  100, 9) : null,
    goSymmetry:  goSym  != null ? score10(100 - goSym,  100, 9) : null,
    eyeSymmetry: eyeSym != null ? score10(100 - eyeSym, 100, 9) : null,
  };
  if (nasalAngle != null) harm.nasalAngle = score10(nasalAngle, m ? 32 : 35, 6);

  // ANGULARITY
  const ang = {
    jawBizyR: score10(jbR,  m ? 0.78 + eAdj * 0.01 : 0.72 + eAdj * 0.01, 0.08),
    fWHR:     score10(fWHR, m ? 1.95 : 1.72,                               0.15),
  };
  if (chinProj != null) ang.chinProj = score10(chinProj, 0, 8);

  // DIMORPHISM
  const dim = m
    ? {
        fWHR_dim:    score10(fWHR, 1.95,  0.14),
        lowerThird_d:score10(lP,   35,    3.5),
        jawBizy_d:   score10(jbR,  0.78,  0.09),
        canthal:     ctilt != null ? score10(ctilt, 3, 4) : null,
      }
    : {
        canthal:     ctilt != null ? score10(ctilt, 6, 4.5) : null,
        midfaceR_d:  score10(mfR, 0.95, 0.13),
        upperThird_d:score10(uP,  33,   3),
        fWHR_dim:    score10(fWHR, 1.70, 0.14),
      };

  // FEATURES
  const feat = {
    canthal_f: ctilt  != null ? score10(ctilt, m ? 3 : 6, 4.5) : null,
    eyeShape:  score10(eyeIcR, 1.0, 0.15),
    mouthProp: score10(mnR,    1.49, 0.12),
    eyeSym_f:  eyeSym != null ? score10(100 - eyeSym, 100, 9) : null,
  };

  const avgPillar = (obj) => {
    const vals = Object.values(obj).filter((v) => v != null);
    return vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 5.0;
  };

  const harmP  = avgPillar(harm);
  const angP   = avgPillar(ang);
  const dimP   = avgPillar(dim);
  const featP  = avgPillar(feat);
  const miscScore = profile.miscScore || 5;
  const overall = harmP * 0.33 + angP * 0.20 + dimP * 0.20 + featP * 0.20 + miscScore * 0.07;

  return {
    harm, ang, dim, feat,
    pillars: { harmony: harmP, angularity: angP, dimorphism: dimP, features: featP },
    overall: parseFloat(overall.toFixed(2)),
    topPct: pslPercentile(overall),
    archetype: classifyArchetype(fWHR, jbR, m),
    raw: { uP, mP, lP, ES, fWHR, fIdx, mnR, jbR, ctilt, zySym, goSym, eyeSym, mfR, pcR,
           IPD, bizy, jaw, mouthW, noseW, nasalAngle, chinProj },
  };
}

// ─── ARCHETYPE ────────────────────────────────────────────────────────────────
export function classifyArchetype(fWHR, jawBizy, isMale) {
  const maleTypes = [
    { id: 'cutecel',   label: 'Cutecel',         range: '≤1.75',    col: '#A8D8E8', fwhr: [0,     1.75],
      desc: 'Extremely low dimorphism, high neoteny. Peak appeal teens/early 20s. Fades quickly with age.' },
    { id: 'prettyboy', label: 'Prettyboy',        range: '1.75–1.85',col: '#A8E8C9', fwhr: [1.75,  1.85],
      desc: 'Balanced masculine-feminine blend. Unmatched youth appeal ages 18–28. Slightly intimidating to young women.' },
    { id: 'robustpb',  label: 'Robust Prettyboy', range: '1.85–1.95',col: '#C8E8A8', fwhr: [1.85,  1.95],
      desc: 'Athletic leanness + masculine markers. Long-lived appeal across ages 20–35. V-shape body typical.' },
    { id: 'maesthetic',label: 'Maesthetic',       range: '1.95–2.05',col: '#E8C96D', fwhr: [1.95,  2.05],
      desc: 'Optimal masculine harmony. Classic Hollywood handsomeness. Universal female appeal all age groups.' },
    { id: 'dom',       label: 'Dom',              range: '2.05–2.15',col: '#E8A060', fwhr: [2.05,  2.15],
      desc: 'Raw dominance over beauty. Primal appeal, best with mature women. Can read as threatening to young females.' },
    { id: 'ogre',      label: 'Ogre',             range: '>2.15',    col: '#E86060', fwhr: [2.15,  99],
      desc: 'Over-masculine extreme dimorphism. Unmatched social dominance but minimal broad mate value. Niche appeal.' },
  ];
  const femaleTypes = [
    { id: 'butch',     label: 'Butch',            range: '>1.9',     col: '#E86060', fwhr: [1.9,  99],
      desc: 'Androgen-dominant structure. Wide jaw, minimal estrogen cues. Low broad attraction. Resilience archetype.' },
    { id: 'tomboy',    label: 'Tomboy',            range: '1.8–1.9',  col: '#E8A060', fwhr: [1.8,  1.9],
      desc: 'Mixed hormonal signaling. Athletic, approachable, trustworthy. Moderate-high attraction in active contexts.' },
    { id: 'gnd',       label: 'Girl-Next-Door',    range: '1.7–1.8',  col: '#A8E8C9', fwhr: [1.7,  1.8],
      desc: 'Balanced estrogen dominance. High long-term relational value. Consistent cross-cultural preference. Ages well.' },
    { id: 'bombshell', label: 'Bombshell',         range: '1.6–1.7',  col: '#E8C96D', fwhr: [1.6,  1.7],
      desc: 'Peak optimal femininity. Ideal estrogen signaling. Universal health cues. Highest broad attraction score.' },
    { id: 'cutelean',  label: 'Cutelean',          range: '<1.6',     col: '#A8C8E8', fwhr: [1.3,  1.6],
      desc: 'Over-neotenous traits. High short-term cuteness, lower maturity signals. Variable, context-dependent appeal.' },
    { id: 'bimbo',     label: 'Bimbo / Overfem',   range: '<1.4',     col: '#D8A8E8', fwhr: [0,    1.4],
      desc: 'Extreme neoteny or artificial exaggeration. Caricature femininity. Niche fetish only. Low long-term value.' },
  ];

  const types = isMale ? maleTypes : femaleTypes;
  if (fWHR == null) return { ...types[isMale ? 3 : 3], fwhr_val: null, jb_val: null };
  const match = types.find((t) => fWHR >= t.fwhr[0] && fWHR < t.fwhr[1]) || types[isMale ? 3 : 3];
  return { ...match, fwhr_val: fWHR, jb_val: jawBizy };
}

// ─── PSL PERCENTILE ───────────────────────────────────────────────────────────
export function pslPercentile(score) {
  if (score >= 9.1) return { pct: 0.00008, label: '1 in 1.2M+', tier: 'Transcendent' };
  if (score >= 8.8) return { pct: 0.002,   label: 'Top 0.2%',   tier: 'Elite' };
  if (score >= 8.5) return { pct: 0.002,   label: '1 in 58,000',tier: 'Exceptional' };
  if (score >= 8.0) return { pct: 0.024,   label: '1 in 4,100', tier: 'Surpassingly Attractive' };
  if (score >= 7.5) return { pct: 0.23,    label: '1 in 440',   tier: 'Highly Attractive' };
  if (score >= 7.0) return { pct: 1.5,     label: '1 in 68',    tier: 'Considerably Attractive' };
  if (score >= 6.5) return { pct: 6,       label: '1 in 16',    tier: 'Noticeably Attractive' };
  if (score >= 6.0) return { pct: 18,      label: '1 in 5.4',   tier: 'Decently Attractive' };
  if (score >= 5.5) return { pct: 37,      label: '1 in 2.7',   tier: 'Moderately Attractive' };
  if (score >= 5.0) return { pct: 50,      label: '1 in 2',     tier: 'Average' };
  if (score >= 4.5) return { pct: 63,      label: 'Bottom 40%', tier: 'Below Average' };
  if (score >= 4.0) return { pct: 73,      label: 'Bottom 30%', tier: 'Ordinary Ugly' };
  return              { pct: 85,           label: 'Bottom 15%', tier: 'Significantly Below Average' };
}

// ─── ACTION PLAN ──────────────────────────────────────────────────────────────
export function genPlan(harm, ang, dim, feat, overall, profile) {
  const m = profile.gender === 'male';
  const sc = { ...harm, ...ang, ...dim, ...feat };
  const r = (lo, hi) => parseFloat((lo + Math.random() * (hi - lo)).toFixed(2));
  const items = [
    { label: 'Mewing & Tongue Posture',           pts: r(0.12, 0.28), time: '3–6 months',  freq: 'Daily',   cat: '🆓 Free',    ok: sc.jawBizyR == null || sc.jawBizyR < 7.5 },
    { label: 'Posture & Neck Lengthening',         pts: r(0.08, 0.16), time: '1–3 months',  freq: 'Daily',   cat: '🆓 Free',    ok: true },
    { label: 'Caloric Deficit / Facial Leanness',  pts: r(0.20, 0.38), time: '2–5 months',  freq: 'Daily',   cat: '🆓 Free',    ok: sc.fWHR == null || sc.fWHR < 7 },
    { label: 'Skincare Routine (Retinol + SPF)',   pts: r(0.12, 0.22), time: '2–4 months',  freq: 'Daily',   cat: '💰 Low-Cost',ok: true },
    { label: 'Eyebrow Grooming / Shaping',         pts: r(0.15, 0.25), time: 'Immediate',   freq: 'Monthly', cat: '💰 Low-Cost',ok: true },
    { label: 'Hair Style Framing Optimization',    pts: r(0.08, 0.16), time: 'Immediate',   freq: 'Monthly', cat: '💰 Low-Cost',ok: true },
    { label: m ? 'Beard Grooming & Styling' : 'Lash Lift + Tint', pts: r(0.10, 0.20), time: 'Immediate', freq: 'Monthly', cat: '💰 Low-Cost', ok: true },
    { label: 'Jawline Filler (HA 1–2ml)',          pts: r(0.30, 0.55), time: '1–2 days',    freq: '1–2×/yr', cat: '💉 Medical', ok: sc.jawBizyR == null || sc.jawBizyR < 7 },
    { label: 'Fox Eye / Lateral Canthal Lift',     pts: r(0.18, 0.30), time: '1–2 days',    freq: 'One-time',cat: '💉 Medical', ok: sc.canthal == null || sc.canthal_f == null || (sc.canthal_f || sc.canthal || 6) < 7 },
    { label: 'Lip Filler (0.5–1ml)',               pts: r(0.15, 0.25), time: '1 day',       freq: 'One-time',cat: '💉 Medical', ok: sc.mouthNose == null || sc.mouthNose < 7 },
    { label: 'Rhinoplasty Consultation',           pts: r(0.25, 0.45), time: '3–6 months',  freq: 'One-time',cat: '⚕️ Surgical', ok: sc.nasalAngle == null || sc.nasalAngle < 5.5 },
    { label: m ? 'Jaw Implant / LeFort I' : 'Bichectomy (Buccal Fat)',
                                                   pts: r(0.35, 0.55), time: '6–12 months', freq: 'One-time',cat: '⚕️ Surgical', ok: overall < 6.5 },
  ];
  return items.filter((x) => x.ok).slice(0, 9).map(({ label, pts, time, freq, cat }) => ({ label, pts, time, freq, cat }));
}

// ─── LABEL & IDEAL MAPS ───────────────────────────────────────────────────────
export const SCORE_LABELS = {
  upperThird:   'Upper Facial Third',
  middleThird:  'Middle Facial Third',
  lowerThird:   'Lower Facial Third',
  eyeSpacing:   'Eye Spacing (IPD/Bizy)',
  facialIndex:  'Facial Index',
  mouthNose:    'Mouth–Nose Width Ratio',
  midfaceR:     'Midface Ratio (IPD/MF)',
  eyeIcR:       'Eye Width / Intercanthal',
  philChinR:    'Chin-to-Philtrum Ratio',
  zySymmetry:   'Cheekbone Symmetry',
  goSymmetry:   'Jaw Symmetry',
  eyeSymmetry:  'Eye Symmetry',
  nasalAngle:   'Nasal Projection Angle',
  jawBizyR:     'Jaw Width / Cheekbone',
  fWHR:         'Facial Width-to-Height Ratio',
  chinProj:     'Chin Projection',
  fWHR_dim:     'fWHR (Dimorphism)',
  lowerThird_d: 'Lower Third (Dimorphism)',
  jawBizy_d:    'Jaw/Bizy (Dimorphism)',
  canthal:      'Canthal Tilt',
  midfaceR_d:   'Midface (Dimorphism)',
  upperThird_d: 'Upper Third (Dimorphism)',
  canthal_f:    'Canthal Tilt (Features)',
  eyeShape:     'Eye Shape Ratio',
  mouthProp:    'Mouth Proportions',
  eyeSym_f:     'Eye Symmetry (Features)',
};

export const getIdeal = (key, gender) => {
  const m = gender === 'male';
  const map = {
    upperThird:   m ? '31–33%' : '32–34%',
    middleThird:  '33%',
    lowerThird:   m ? '34–37%' : '32–34%',
    eyeSpacing:   '0.46–0.50',
    facialIndex:  m ? '84–88' : '82–85',
    mouthNose:    '1.45–1.53',
    midfaceR:     m ? '0.95–1.05' : '0.92–1.00',
    eyeIcR:       '≈1.0',
    philChinR:    '≈2.0',
    zySymmetry:   '>97%',
    goSymmetry:   '>97%',
    eyeSymmetry:  '>97%',
    nasalAngle:   m ? '30–35°' : '32–38°',
    jawBizyR:     m ? '0.75–0.82' : '0.65–0.73',
    fWHR:         m ? '1.90–2.10' : '1.60–1.75',
    canthal:      m ? '+2°–+6°' : '+4°–+8°',
    canthal_f:    m ? '+2°–+6°' : '+4°–+8°',
  };
  return map[key] || '—';
};
