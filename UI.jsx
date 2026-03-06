import React from 'react';

export function Btn({ onClick, children, style, variant = 'primary', disabled, small }) {
  const base = {
    fontFamily: 'var(--fmono)', fontSize: small ? '9px' : '11px',
    letterSpacing: '0.12em', textTransform: 'uppercase',
    padding: small ? '8px 16px' : '12px 26px', border: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer', transition: 'all .2s',
    outline: 'none', borderRadius: '2px', opacity: disabled ? 0.45 : 1, ...style,
  };
  const vStyles = {
    primary:   { background: 'var(--gold)',    color: '#000', fontWeight: '700' },
    secondary: { background: 'transparent',    color: 'var(--gold)', border: '1px solid var(--gold3)' },
    ghost:     { background: 'transparent',    color: 'var(--textDim)', border: '1px solid var(--bdr)' },
  };
  return (
    <button onClick={!disabled ? onClick : undefined} style={{ ...base, ...vStyles[variant] }}>
      {children}
    </button>
  );
}

export function Card({ children, style, glow }) {
  return (
    <div style={{
      background: 'var(--bg2)',
      border: `1px solid ${glow ? 'var(--gold3)' : 'var(--bdr)'}`,
      padding: '24px',
      boxShadow: glow ? '0 0 24px var(--gold3)' : undefined,
      ...style,
    }}>
      {children}
    </div>
  );
}

export function Label({ children, style }) {
  return (
    <div style={{
      fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)',
      letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '8px', ...style,
    }}>
      {children}
    </div>
  );
}

export function SelectInput({ value, onChange, options, style }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        background: 'var(--inp)', border: '1px solid var(--bdr)', color: 'var(--text)',
        fontFamily: 'var(--fmono)', fontSize: '11px', padding: '10px 12px',
        width: '100%', outline: 'none', appearance: 'none', cursor: 'pointer', ...style,
      }}
    >
      {options.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
    </select>
  );
}

export function NumberInput({ value, onChange, placeholder, min, max, unit, style }) {
  return (
    <div style={{ position: 'relative' }}>
      <input
        type="number" value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder} min={min} max={max}
        style={{
          background: 'var(--inp)', border: '1px solid var(--bdr)', color: 'var(--text)',
          fontFamily: 'var(--fmono)', fontSize: '13px', padding: '10px 12px',
          width: '100%', outline: 'none',
          paddingRight: unit ? unit.length * 9 + 12 + 'px' : undefined, ...style,
        }}
      />
      {unit && (
        <span style={{
          position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
          fontFamily: 'var(--fmono)', fontSize: '10px', color: 'var(--textDim)', pointerEvents: 'none',
        }}>
          {unit}
        </span>
      )}
    </div>
  );
}

export function ThemeToggle({ dark, toggle }) {
  return (
    <button
      onClick={toggle}
      style={{
        position: 'fixed', top: 16, right: 16, zIndex: 1000,
        background: 'var(--bg2)', border: '1px solid var(--bdr)',
        color: 'var(--textDim)', fontFamily: 'var(--fmono)', fontSize: '9px',
        padding: '7px 14px', cursor: 'pointer', letterSpacing: '.1em',
      }}
    >
      {dark ? '☀ LIGHT' : '◑ DARK'}
    </button>
  );
}

export function NavLogo() {
  return (
    <div style={{ fontFamily: 'var(--fdisplay)', fontSize: '24px', color: 'var(--gold)', letterSpacing: '.05em' }}>
      FACE<span style={{ fontStyle: 'italic' }}>IQ</span>
      <span style={{ fontFamily: 'var(--fmono)', fontSize: '9px', color: 'var(--textFaint)', letterSpacing: '.2em', marginLeft: '10px' }}>v2.0</span>
    </div>
  );
}
