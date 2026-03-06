/**
 * DiagnosisResult — показывает диагноз, уверенность модели и тепловую карту.
 */

const LABEL_CONFIG = {
  PNEUMONIA: { color: '#FC8181', bg: 'rgba(252,129,129,0.12)', emoji: '⚠️', text: 'Пневмония' },
  NORMAL:    { color: '#68D391', bg: 'rgba(104,211,145,0.12)', emoji: '✅', text: 'Норма' },
}

export function DiagnosisResult({ result, onReset }) {
  const cfg = LABEL_CONFIG[result.label] || LABEL_CONFIG.NORMAL

  const pct = Math.round(result.confidence * 100)
  const pneumoniaPct = Math.round(result.pneumonia_prob * 100)

  return (
    <div style={styles.wrapper}>
      {/* Бейдж диагноза */}
      <div style={{ ...styles.badge, background: cfg.bg, border: `1px solid ${cfg.color}33` }}>
        <span style={{ fontSize: '28px' }}>{cfg.emoji}</span>
        <div>
          <p style={{ ...styles.label, color: cfg.color }}>{cfg.text}</p>
          <p style={styles.confidence}>
            Уверенность: <strong style={{ color: cfg.color }}>{pct}%</strong>
          </p>
        </div>
      </div>

      {/* Прогресс-бар вероятности пневмонии */}
      <div style={styles.progressSection}>
        <div style={styles.progressLabel}>
          <span>Вероятность пневмонии</span>
          <span style={{ color: LABEL_CONFIG.PNEUMONIA.color }}>{pneumoniaPct}%</span>
        </div>
        <div style={styles.progressTrack}>
          <div
            style={{
              ...styles.progressFill,
              width: `${pneumoniaPct}%`,
              background: pneumoniaPct > 50
                ? `linear-gradient(90deg, #F6AD55, #FC8181)`
                : `linear-gradient(90deg, #63B3ED, #68D391)`,
            }}
          />
        </div>
      </div>

      {/* Снимки */}
      <div style={styles.imagesGrid}>
        <ImageCard
          title="Оригинальный снимок"
          src={`data:image/png;base64,${result.original_b64}`}
        />
        <ImageCard
          title="Тепловая карта (Grad-CAM)"
          src={`data:image/png;base64,${result.heatmap_b64}`}
          caption="Красные зоны — области наибольшей активации модели"
        />
        <ImageCard
          title="Совмещённый вид"
          src={`data:image/png;base64,${result.overlay_b64}`}
          wide
        />
      </div>

      {/* Дисклеймер */}
      <p style={styles.disclaimer}>
        ⚕️ Результат носит вспомогательный характер и не заменяет заключение врача-рентгенолога.
        {result.mock_mode && ' · 🔧 Mock-режим: используются случайные данные'}
      </p>

      {/* Кнопка «Новый снимок» */}
      <button onClick={onReset} style={styles.resetBtn}>
        ← Загрузить новый снимок
      </button>
    </div>
  )
}

function ImageCard({ title, src, caption, wide }) {
  return (
    <div style={{ ...styles.card, gridColumn: wide ? 'span 2' : 'span 1' }}>
      <p style={styles.cardTitle}>{title}</p>
      <img src={src} alt={title} style={styles.cardImg} />
      {caption && <p style={styles.cardCaption}>{caption}</p>}
    </div>
  )
}

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    width: '100%',
  },
  badge: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '20px 24px',
    borderRadius: '12px',
  },
  label: {
    margin: 0,
    fontSize: '22px',
    fontWeight: 700,
    fontFamily: 'inherit',
  },
  confidence: {
    margin: '2px 0 0',
    fontSize: '14px',
    color: 'rgba(160,174,192,0.9)',
    fontFamily: 'inherit',
  },
  progressSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  progressLabel: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '13px',
    color: 'rgba(160,174,192,0.8)',
    fontFamily: 'inherit',
  },
  progressTrack: {
    height: '8px',
    borderRadius: '999px',
    background: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: '999px',
    transition: 'width 0.6s ease',
  },
  imagesGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  card: {
    background: 'rgba(255,255,255,0.04)',
    borderRadius: '12px',
    padding: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  cardTitle: {
    margin: 0,
    fontSize: '12px',
    fontWeight: 600,
    color: 'rgba(160,174,192,0.8)',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    fontFamily: 'inherit',
  },
  cardImg: {
    width: '100%',
    height: 'auto',
    borderRadius: '8px',
    display: 'block',
  },
  cardCaption: {
    margin: 0,
    fontSize: '11px',
    color: 'rgba(160,174,192,0.6)',
    fontFamily: 'inherit',
  },
  disclaimer: {
    margin: 0,
    fontSize: '12px',
    color: 'rgba(160,174,192,0.5)',
    textAlign: 'center',
    fontFamily: 'inherit',
    lineHeight: 1.5,
  },
  resetBtn: {
    background: 'transparent',
    border: '1px solid rgba(99,179,237,0.4)',
    borderRadius: '8px',
    color: '#63B3ED',
    fontSize: '14px',
    padding: '10px 20px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    fontFamily: 'inherit',
    alignSelf: 'center',
  },
}