/**
 * Loader — анимированный индикатор во время анализа снимка.
 */

export function Loader() {
  return (
    <div style={styles.wrapper}>
      <div style={styles.pulseRing} />
      <div style={styles.innerDot} />
      <p style={styles.text}>Анализируем снимок…</p>
      <p style={styles.sub}>Модель строит тепловую карту</p>
      <style>{`
        @keyframes pulse {
          0%   { transform: scale(0.8); opacity: 0.8; }
          50%  { transform: scale(1.2); opacity: 0.3; }
          100% { transform: scale(0.8); opacity: 0.8; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
    padding: '48px',
    position: 'relative',
  },
  pulseRing: {
    width: '72px',
    height: '72px',
    borderRadius: '50%',
    border: '3px solid #63B3ED',
    animation: 'pulse 1.5s ease-in-out infinite',
  },
  innerDot: {
    position: 'absolute',
    top: '48px',
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    background: '#63B3ED',
    animation: 'pulse 1.5s ease-in-out infinite 0.3s',
  },
  text: {
    margin: '24px 0 0',
    fontSize: '17px',
    fontWeight: 600,
    color: '#E2E8F0',
    fontFamily: 'inherit',
  },
  sub: {
    margin: 0,
    fontSize: '13px',
    color: 'rgba(160,174,192,0.7)',
    fontFamily: 'inherit',
  },
}