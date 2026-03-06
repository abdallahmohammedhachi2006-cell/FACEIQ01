import React, { useState, useRef, useEffect } from 'react';
import { Btn, Label } from './UI';

const CNT_W = 460;
const CNT_H = 540;

export default function Mapping({ imageUrl, lmDefs, GuideComponent, title, step, total, minRequired, onComplete }) {
  const [placed, setPlaced] = useState({});
  const [current, setCurrent] = useState(0);
  const [dragging, setDragging] = useState(null);
  const containerRef = useRef(null);
  const imgRef = useRef(null);
  const [imgBounds, setImgBounds] = useState({ x: 0, y: 0, w: 0, h: 0 });

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    const onLoad = () => {
      const scale = Math.min(CNT_W / img.naturalWidth, CNT_H / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      setImgBounds({ x: (CNT_W - w) / 2, y: (CNT_H - h) / 2, w, h });
    };
    if (img.complete) onLoad();
    else img.onload = onLoad;
  }, [imageUrl]);

  const getPos = (e) => {
    const rect = containerRef.current.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: cx - rect.left, y: cy - rect.top };
  };

  const handleClick = (e) => {
    if (dragging) return;
    if (current >= lmDefs.length) return;
    const pos = getPos(e);
    const id = lmDefs[current].id;
    setPlaced((p) => ({ ...p, [id]: pos }));
    if (current < lmDefs.length - 1) setCurrent((c) => c + 1);
    else setCurrent(lmDefs.length);
  };

  const handleMouseDown = (id, e) => {
    e.stopPropagation();
    const pos = getPos(e);
    setDragging({ id, ox: pos.x - placed[id].x, oy: pos.y - placed[id].y });
  };

  const handleMouseMove = (e) => {
    if (!dragging) return;
    const pos = getPos(e);
    setPlaced((p) => ({ ...p, [dragging.id]: { x: pos.x - dragging.ox, y: pos.y - dragging.oy } }));
  };

  const handleMouseUp = () => setDragging(null);

  const placedCount = Object.keys(placed).length;
  const canSubmit = placedCount >= minRequired;
  const activeLm = lmDefs[current];

  // Connection line groups
  const vertIds = ['tr', 'g', 'n', 'sn', 'st', 'pg', 'me'];

  return (
    <div className="fade-in" style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)', padding: '20px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <Label style={{ color: 'var(--teal2)', marginBottom: '12px' }}>
          Step {step} of {total} — {title}
        </Label>

        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          {/* Left panel: guide + list */}
          <div style={{ width: 240, flexShrink: 0 }}>
            {/* SVG guide */}
            <div style={{ background: 'var(--bg2)', border: '1px solid var(--bdr)', padding: '10px', marginBottom: '8px', textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', letterSpacing: '.15em', marginBottom: '8px' }}>
                PLACEMENT GUIDE
              </div>
              <GuideComponent activeLm={activeLm} placed={placed} />
            </div>

            {/* Progress */}
            <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', letterSpacing: '.15em', margin: '6px 0 4px' }}>
              {placedCount}/{lmDefs.length} PLACED
            </div>
            <div style={{ background: 'var(--bg3)', height: '3px', marginBottom: '8px' }}>
              <div style={{ width: `${(placedCount / lmDefs.length) * 100}%`, height: '100%', background: 'var(--gold)', transition: 'width .3s' }} />
            </div>

            {/* Landmark list */}
            <div style={{ background: 'var(--bg2)', border: '1px solid var(--bdr)', padding: '2px 0', maxHeight: 270, overflowY: 'auto' }}>
              {lmDefs.map((ld, i) => {
                const isDone = !!placed[ld.id];
                const isAct = i === current;
                return (
                  <div
                    key={ld.id}
                    onClick={() => setCurrent(i)}
                    style={{
                      padding: '5px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '7px',
                      borderLeft: `2px solid ${isAct ? 'var(--gold)' : isDone ? 'var(--teal)' : 'transparent'}`,
                      background: isAct ? 'var(--bg3)' : 'transparent', transition: 'all .12s',
                    }}
                  >
                    <div style={{
                      width: 16, height: 16, borderRadius: '50%', flexShrink: 0,
                      fontSize: '7px', fontFamily: 'var(--fmono)', fontWeight: 'bold',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: isDone ? ld.col : 'transparent',
                      border: `1px solid ${isDone ? ld.col : isAct ? 'var(--gold)' : 'var(--bdr)'}`,
                      color: isDone ? '#000' : isAct ? 'var(--gold)' : 'var(--textFaint)',
                    }}>{ld.n}</div>
                    <div style={{ fontSize: '10px', color: isAct ? 'var(--gold)' : isDone ? 'var(--text)' : 'var(--textFaint)', fontWeight: isAct ? 600 : 400 }}>
                      {ld.label}
                    </div>
                    {isDone && <div style={{ marginLeft: 'auto', color: 'var(--teal2)', fontSize: '10px' }}>✓</div>}
                  </div>
                );
              })}
            </div>

            {canSubmit && (
              <Btn onClick={() => onComplete(placed)} style={{ width: '100%', marginTop: '10px' }}>
                {placedCount === lmDefs.length ? 'Complete →' : `Continue (${placedCount}/${lmDefs.length}) →`}
              </Btn>
            )}
          </div>

          {/* Right: canvas */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Instruction banner */}
            {activeLm && !canSubmit && (
              <div style={{ background: 'var(--bg3)', border: '1px solid var(--gold3)', padding: '10px 16px', marginBottom: '10px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%', background: 'var(--gold)', flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--fmono)', fontSize: '10px', fontWeight: 700, color: '#000',
                }}>{activeLm.n}</div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--gold)' }}>{activeLm.label}</div>
                  <div style={{ fontSize: '11px', color: 'var(--textDim)', marginTop: '2px' }}>{activeLm.hint}</div>
                </div>
                <div style={{ marginLeft: 'auto', fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)' }}>
                  {current + 1}/{lmDefs.length}
                </div>
              </div>
            )}
            {canSubmit && placedCount < lmDefs.length && (
              <div style={{ background: 'var(--bg3)', border: '1px solid var(--teal)', padding: '10px 16px', marginBottom: '10px', fontSize: '11px', color: 'var(--teal2)' }}>
                ✓ Minimum landmarks placed. You can continue or finish placing the rest for higher accuracy.
              </div>
            )}

            {/* Canvas */}
            <div
              ref={containerRef}
              onClick={handleClick}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              style={{
                width: CNT_W, height: CNT_H, position: 'relative', overflow: 'hidden',
                background: '#000', border: '1px solid var(--bdr)',
                cursor: placedCount >= lmDefs.length ? 'default' : 'crosshair',
                userSelect: 'none', maxWidth: '100%',
              }}
            >
              <img
                ref={imgRef} src={imageUrl} alt="face"
                style={{
                  position: 'absolute', left: imgBounds.x, top: imgBounds.y,
                  width: imgBounds.w || '100%', height: imgBounds.h || 'auto',
                  objectFit: 'contain', pointerEvents: 'none',
                }}
              />
              <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', overflow: 'visible' }}>
                {/* Vertical axis line */}
                {vertIds.map((id, i, arr) => {
                  if (i === 0 || !placed[id] || !placed[arr[i - 1]]) return null;
                  return (
                    <line key={id}
                      x1={placed[arr[i - 1]].x} y1={placed[arr[i - 1]].y}
                      x2={placed[id].x} y2={placed[id].y}
                      stroke="#E8C96D15" strokeWidth="1" strokeDasharray="3,3" />
                  );
                })}
                {/* Width lines */}
                {placed.zy_l && placed.zy_r && <line x1={placed.zy_l.x} y1={placed.zy_l.y} x2={placed.zy_r.x} y2={placed.zy_r.y} stroke="#7EC8E315" strokeWidth="1" strokeDasharray="3,3" />}
                {placed.go_l && placed.go_r && <line x1={placed.go_l.x} y1={placed.go_l.y} x2={placed.go_r.x} y2={placed.go_r.y} stroke="#B8A8E815" strokeWidth="1" strokeDasharray="3,3" />}
                {placed.en_l && placed.en_r && <line x1={placed.en_l.x} y1={placed.en_l.y} x2={placed.en_r.x} y2={placed.en_r.y} stroke="#A8E8C915" strokeWidth="1" strokeDasharray="3,3" />}
                {placed.p_l && placed.p_r && <line x1={placed.p_l.x} y1={placed.p_l.y} x2={placed.p_r.x} y2={placed.p_r.y} stroke="#A8C8E815" strokeWidth="1" strokeDasharray="3,3" />}
                {placed.al_l && placed.al_r && <line x1={placed.al_l.x} y1={placed.al_l.y} x2={placed.al_r.x} y2={placed.al_r.y} stroke="#F0B87A15" strokeWidth="1" strokeDasharray="3,3" />}
                {placed.ch_l && placed.ch_r && <line x1={placed.ch_l.x} y1={placed.ch_l.y} x2={placed.ch_r.x} y2={placed.ch_r.y} stroke="#F0B87A15" strokeWidth="1" strokeDasharray="3,3" />}

                {/* Landmarks */}
                {lmDefs.map((ld) => {
                  const p = placed[ld.id];
                  if (!p) return null;
                  const isAct = lmDefs[current]?.id === ld.id;
                  return (
                    <g key={ld.id} style={{ cursor: 'grab' }} onMouseDown={(e) => handleMouseDown(ld.id, e)}>
                      <circle cx={p.x} cy={p.y} r="16" fill={ld.col + '08'} />
                      <circle cx={p.x} cy={p.y} r={isAct ? 8 : 6}
                        fill={ld.col} stroke={isAct ? '#fff' : '#000'} strokeWidth="1.5" />
                      <text x={p.x} y={p.y + 4} textAnchor="middle" fill="#000"
                        style={{ fontSize: '7px', fontFamily: "'Space Mono',monospace", fontWeight: 'bold', pointerEvents: 'none' }}>
                        {ld.n}
                      </text>
                      {isAct && (
                        <circle cx={p.x} cy={p.y} r="18" fill="none"
                          stroke={ld.col} strokeWidth="1" strokeDasharray="4,3"
                          style={{ animation: 'spin 3s linear infinite' }} />
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
            <div style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', marginTop: '6px', lineHeight: 1.6 }}>
              Click image to place landmark · Drag any dot to adjust its position · Click list item to re-place
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
