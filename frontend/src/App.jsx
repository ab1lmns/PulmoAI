/**
 * App.jsx — главный компонент «AI-Пульмонолог».
 * Управляет состоянием: выбор файла → загрузка → результат.
 */

import { useState } from 'react'
import { UploadZone } from './components/UploadZone'
import { DiagnosisResult } from './components/DiagnosisResult'
import { Loader } from './components/Loader'
import { useDiagnosis } from './hooks/useDiagnosis'

export default function App() {
  const { status, result, error, diagnose, reset } = useDiagnosis()
  const [preview, setPreview] = useState(null)

  const handleFile = (file) => {
    // Предпросмотр до отправки на сервер
    setPreview(URL.createObjectURL(file))
    diagnose(file)
  }

  const handleReset = () => {
    if (preview) URL.revokeObjectURL(preview)
    setPreview(null)
    reset()
  }

  return (
    <>
      {/* Google Fonts */}
      <link
        href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Sora:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      <div style={styles.page}>
        {/* Фоновая сетка */}
        <div style={styles.bgGrid} />

        <main style={styles.card}>
          {/* Шапка */}
          <header style={styles.header}>
            <div style={styles.logoMark}>
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <path
                  d="M16 4C9.373 4 4 9.373 4 16s5.373 12 12 12 12-5.373 12-12S22.627 4 16 4zm0 5a3 3 0 110 6 3 3 0 010-6zm0 14.5c-3.315 0-6.26-1.686-8-4.25.04-2.65 5.34-4.1 8-4.1 2.65 0 7.96 1.45 8 4.1-1.74 2.564-4.685 4.25-8 4.25z"
                  fill="#63B3ED"
                />
              </svg>
            </div>
            <div>
              <h1 style={styles.title}>AI‑Пульмонолог</h1>
              <p style={styles.subtitle}>Экспресс-диагностика пневмонии по рентгеновским снимкам</p>
            </div>
          </header>

          {/* Контент — три состояния */}
          <div style={styles.content}>
            {status === 'idle' && (
              <UploadZone onFile={handleFile} disabled={false} />
            )}

            {status === 'loading' && (
              <>
                {preview && (
                  <img
                    src={preview}
                    alt="Предпросмотр"
                    style={styles.previewImg}
                  />
                )}
                <Loader />
              </>
            )}

            {status === 'success' && result && (
              <DiagnosisResult result={result} onReset={handleReset} />
            )}

            {status === 'error' && (
              <div style={styles.errorBox}>
                <p style={styles.errorTitle}>Ошибка при анализе</p>
                <p style={styles.errorMsg}>{error}</p>
                <button onClick={handleReset} style={styles.retryBtn}>
                  Попробовать снова
                </button>
              </div>
            )}
          </div>
        </main>

        <footer style={styles.footer}>
          MVP · AI-Пульмонолог · Только для исследовательских целей
        </footer>
      </div>
    </>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    background: '#070D16',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px 16px',
    fontFamily: "'Sora', sans-serif",
    position: 'relative',
    overflow: 'hidden',
  },
  bgGrid: {
    position: 'fixed',
    inset: 0,
    backgroundImage: `
      linear-gradient(rgba(99,179,237,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(99,179,237,0.04) 1px, transparent 1px)
    `,
    backgroundSize: '40px 40px',
    pointerEvents: 'none',
    zIndex: 0,
  },
  card: {
    position: 'relative',
    zIndex: 1,
    width: '100%',
    maxWidth: '720px',
    background: 'rgba(13,22,36,0.85)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(99,179,237,0.15)',
    borderRadius: '20px',
    padding: '32px',
    boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '28px',
    paddingBottom: '24px',
    borderBottom: '1px solid rgba(99,179,237,0.1)',
  },
  logoMark: {
    width: '52px',
    height: '52px',
    background: 'rgba(99,179,237,0.1)',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  title: {
    margin: 0,
    fontSize: '22px',
    fontWeight: 700,
    color: '#EDF2F7',
    fontFamily: 'inherit',
    letterSpacing: '-0.02em',
  },
  subtitle: {
    margin: '2px 0 0',
    fontSize: '13px',
    color: 'rgba(160,174,192,0.7)',
    fontFamily: 'inherit',
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  previewImg: {
    width: '100%',
    maxHeight: '220px',
    objectFit: 'contain',
    borderRadius: '12px',
    opacity: 0.6,
    filter: 'grayscale(0.3)',
  },
  errorBox: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
    padding: '40px',
    background: 'rgba(252,129,129,0.08)',
    border: '1px solid rgba(252,129,129,0.2)',
    borderRadius: '12px',
  },
  errorTitle: {
    margin: 0,
    fontSize: '18px',
    fontWeight: 600,
    color: '#FC8181',
    fontFamily: 'inherit',
  },
  errorMsg: {
    margin: 0,
    fontSize: '14px',
    color: 'rgba(160,174,192,0.8)',
    textAlign: 'center',
    fontFamily: 'inherit',
  },
  retryBtn: {
    background: 'rgba(252,129,129,0.15)',
    border: '1px solid rgba(252,129,129,0.4)',
    borderRadius: '8px',
    color: '#FC8181',
    fontSize: '14px',
    padding: '10px 20px',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  footer: {
    position: 'relative',
    zIndex: 1,
    marginTop: '20px',
    fontSize: '11px',
    color: 'rgba(160,174,192,0.35)',
    fontFamily: "'DM Mono', monospace",
    textAlign: 'center',
  },
}