/**
 * UploadZone — drag-and-drop зона для загрузки рентгеновских снимков.
 */

import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'

const ACCEPTED_TYPES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
}

export function UploadZone({ onFile, disabled }) {
  const onDrop = useCallback(
    (acceptedFiles) => {
      if (acceptedFiles.length > 0) onFile(acceptedFiles[0])
    },
    [onFile]
  )

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    maxFiles: 1,
    disabled,
  })

  return (
    <div
      {...getRootProps()}
      style={{
        ...styles.zone,
        ...(isDragActive && !isDragReject ? styles.active : {}),
        ...(isDragReject ? styles.reject : {}),
        ...(disabled ? styles.disabled : {}),
      }}
    >
      <input {...getInputProps()} />

      {/* Иконка */}
      <div style={styles.iconWrapper}>
        <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
          <circle cx="28" cy="28" r="28" fill="rgba(99,179,237,0.12)" />
          <path
            d="M28 16v16m0-16l-6 6m6-6l6 6M18 36h20"
            stroke="#63B3ED"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Текст */}
      <p style={styles.title}>
        {isDragActive && !isDragReject
          ? 'Отпустите снимок здесь'
          : isDragReject
          ? 'Неподдерживаемый формат'
          : 'Перетащите снимок или нажмите для выбора'}
      </p>
      <p style={styles.hint}>Поддерживаются JPEG и PNG · Максимум 10 МБ</p>
    </div>
  )
}

const styles = {
  zone: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    padding: '48px 32px',
    border: '2px dashed rgba(99,179,237,0.4)',
    borderRadius: '16px',
    background: 'rgba(13,22,36,0.6)',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    outline: 'none',
    userSelect: 'none',
  },
  active: {
    border: '2px dashed #63B3ED',
    background: 'rgba(99,179,237,0.08)',
    transform: 'scale(1.01)',
  },
  reject: {
    border: '2px dashed #FC8181',
    background: 'rgba(252,129,129,0.08)',
  },
  disabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },
  iconWrapper: { marginBottom: '4px' },
  title: {
    margin: 0,
    fontSize: '16px',
    fontWeight: 500,
    color: '#E2E8F0',
    textAlign: 'center',
    fontFamily: 'inherit',
  },
  hint: {
    margin: 0,
    fontSize: '13px',
    color: 'rgba(160,174,192,0.7)',
    fontFamily: 'inherit',
  },
}