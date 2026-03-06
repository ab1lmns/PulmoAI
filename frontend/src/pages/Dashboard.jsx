import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { useAuth } from '../hooks/useAuth'
import { useDiagnosis } from '../hooks/useDiagnosis'
import { getScans, getStats, deleteScan } from '../utils/api'

export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { status, result, error, diagnose, reset } = useDiagnosis()

  const [tab, setTab] = useState('scan')       // 'scan' | 'history' | 'stats'
  const [scans, setScans] = useState([])
  const [stats, setStats] = useState(null)
  const [selectedScan, setSelectedScan] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loadingData, setLoadingData] = useState(false)

  useEffect(() => { if (!user) navigate('/login') }, [user])

  useEffect(() => {
    if (tab === 'history') loadScans()
    if (tab === 'stats') loadStats()
  }, [tab])

  // После успешного диагноза — обновляем историю
  useEffect(() => {
    if (status === 'success') loadScans()
  }, [status])

  const loadScans = async () => {
    setLoadingData(true)
    try { setScans(await getScans()) } catch {} finally { setLoadingData(false) }
  }

  const loadStats = async () => {
    setLoadingData(true)
    try { setStats(await getStats()) } catch {} finally { setLoadingData(false) }
  }

  const handleDelete = async (id) => {
    await deleteScan(id)
    setScans(scans.filter(s => s.id !== id))
    if (selectedScan?.id === id) setSelectedScan(null)
  }

  const onDrop = useCallback((files) => {
    if (files[0]) {
      setPreview(URL.createObjectURL(files[0]))
      diagnose(files[0])
    }
  }, [diagnose])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'image/jpeg': [], 'image/png': [] }, maxFiles: 1,
    disabled: status === 'loading',
  })

  const handleReset = () => {
    if (preview) URL.revokeObjectURL(preview)
    setPreview(null)
    reset()
  }

  const formatDate = (d) => new Date(d).toLocaleString('ru-RU', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' })

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Quicksand:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes pulse { 0%,100%{opacity:0.5;transform:scale(1)} 50%{opacity:1;transform:scale(1.1)} }
        .fade { animation: fadeUp 0.4s ease both }
        .drop-zone:hover { border-color: #7AAEFF !important; background: rgba(122,174,255,0.06) !important }
        .scan-item:hover { background: rgba(120,160,255,0.08) !important; transform: translateX(2px) }
        .tab-btn:hover { color: #3D5A9F }
        .icon-btn:hover { background: rgba(120,160,255,0.12) !important }
        .logout-btn:hover { background: rgba(255,100,100,0.1); color: #E05555 }
      `}</style>

      <div style={s.page}>
        {/* Sidebar */}
        <aside style={s.sidebar}>
          <div style={s.sidebarTop}>
            <div style={s.logo}>
              <span style={{fontSize:'22px'}}>🫁</span>
              <span style={s.logoText}>PulmoAI</span>
            </div>
            <nav style={s.nav}>
              {[
                { id: 'scan', icon: '🔬', label: 'Анализ' },
                { id: 'history', icon: '📋', label: 'История' },
                { id: 'stats', icon: '📊', label: 'Статистика' },
              ].map(item => (
                <button key={item.id} onClick={() => setTab(item.id)}
                  style={{...s.navItem, ...(tab===item.id ? s.navItemActive : {})}}
                  className="tab-btn">
                  <span style={{fontSize:'18px'}}>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
          <div style={s.sidebarBottom}>
            <div style={s.userChip}>
              <div style={s.avatar}>{user?.username?.[0]?.toUpperCase() || '?'}</div>
              <div>
                <div style={s.userName}>{user?.username}</div>
                <div style={s.userEmail}>{user?.email}</div>
              </div>
            </div>
            <button onClick={() => { logout(); navigate('/') }} style={s.logoutBtn} className="logout-btn">
              Выйти
            </button>
          </div>
        </aside>

        {/* Main */}
        <main style={s.main}>

          {/* ── АНАЛИЗ ── */}
          {tab === 'scan' && (
            <div style={s.content} className="fade">
              <div style={s.pageHeader}>
                <h1 style={s.pageTitle}>Новый анализ</h1>
                <p style={s.pageSubtitle}>Загрузите рентгеновский снимок для диагностики</p>
              </div>

              {status === 'idle' && (
                <div {...getRootProps()} style={{...s.dropZone, ...(isDragActive ? s.dropZoneActive : {})}} className="drop-zone">
                  <input {...getInputProps()} />
                  <div style={s.dropIcon}>📤</div>
                  <p style={s.dropTitle}>{isDragActive ? 'Отпустите снимок!' : 'Перетащите снимок или нажмите'}</p>
                  <p style={s.dropHint}>JPEG или PNG · Максимум 10 МБ</p>
                </div>
              )}

              {status === 'loading' && (
                <div style={s.loadingCard}>
                  {preview && <img src={preview} alt="preview" style={s.previewImg} />}
                  <div style={s.loaderWrap}>
                    <div style={s.loaderRing} />
                    <p style={s.loaderText}>Анализируем снимок…</p>
                    <p style={s.loaderSub}>Модель строит тепловую карту</p>
                  </div>
                </div>
              )}

              {status === 'error' && (
                <div style={s.errorCard}>
                  <span style={{fontSize:'40px'}}>😕</span>
                  <p style={s.errorTitle}>Ошибка анализа</p>
                  <p style={s.errorMsg}>{error}</p>
                  <button onClick={handleReset} style={s.btnPrimary}>Попробовать снова</button>
                </div>
              )}

              {status === 'success' && result && (
                <div style={s.resultWrap} className="fade">
                  {/* Диагноз */}
                  <div style={{...s.diagnosisBadge, background: result.label==='PNEUMONIA' ? 'rgba(255,100,100,0.1)' : 'rgba(80,200,120,0.1)', border: `1px solid ${result.label==='PNEUMONIA' ? 'rgba(255,100,100,0.3)' : 'rgba(80,200,120,0.3)'}`}}>
                    <span style={{fontSize:'32px'}}>{result.label==='PNEUMONIA' ? '⚠️' : '✅'}</span>
                    <div>
                      <div style={{...s.diagnosisLabel, color: result.label==='PNEUMONIA' ? '#E05555' : '#3DAA6B'}}>
                        {result.label==='PNEUMONIA' ? 'Пневмония обнаружена' : 'Норма'}
                      </div>
                      <div style={s.diagnosisConf}>Уверенность: <strong>{Math.round(result.confidence*100)}%</strong></div>
                    </div>
                    <button onClick={handleReset} style={s.resetBtn}>Новый снимок</button>
                  </div>

                  {/* Прогресс-бар */}
                  <div style={s.progressWrap}>
                    <div style={s.progressLbl}>
                      <span>Вероятность пневмонии</span>
                      <span style={{color: '#E05555', fontWeight:700}}>{Math.round(result.pneumonia_prob*100)}%</span>
                    </div>
                    <div style={s.progressTrack}>
                      <div style={{...s.progressFill, width:`${Math.round(result.pneumonia_prob*100)}%`, background: result.pneumonia_prob>0.5 ? 'linear-gradient(90deg,#FFB347,#FF6B6B)' : 'linear-gradient(90deg,#7AAEFF,#68D391)'}} />
                    </div>
                  </div>

                  {/* Снимки */}
                  <div style={s.imagesGrid}>
                    <ImageCard title="Оригинал" src={`data:image/png;base64,${result.original_b64}`} />
                    <ImageCard title="Тепловая карта (Grad-CAM)" src={`data:image/png;base64,${result.heatmap_b64}`} caption="Красные зоны — области активации модели" />
                    <ImageCard title="Совмещённый вид" src={`data:image/png;base64,${result.overlay_b64}`} wide />
                  </div>

                  <p style={s.disclaimer}>⚕️ Результат носит вспомогательный характер. Не заменяет заключение врача.</p>
                </div>
              )}
            </div>
          )}

          {/* ── ИСТОРИЯ ── */}
          {tab === 'history' && (
            <div style={s.content} className="fade">
              <div style={s.pageHeader}>
                <h1 style={s.pageTitle}>История снимков</h1>
                <p style={s.pageSubtitle}>Все ваши анализы сохранены здесь</p>
              </div>

              {loadingData && <div style={s.loading}>Загрузка...</div>}

              {!loadingData && scans.length === 0 && (
                <div style={s.emptyState}>
                  <span style={{fontSize:'48px'}}>📭</span>
                  <p style={s.emptyTitle}>Пока нет снимков</p>
                  <p style={s.emptyDesc}>Загрузите первый снимок на вкладке «Анализ»</p>
                  <button onClick={() => setTab('scan')} style={s.btnPrimary}>Перейти к анализу</button>
                </div>
              )}

              {!loadingData && scans.length > 0 && (
                <div style={s.historyLayout}>
                  {/* Список */}
                  <div style={s.scanList}>
                    {scans.map(scan => (
                      <div key={scan.id}
                        onClick={() => setSelectedScan(scan)}
                        style={{...s.scanItem, ...(selectedScan?.id===scan.id ? s.scanItemActive : {})}}
                        className="scan-item">
                        <img src={`data:image/png;base64,${scan.original_b64}`} alt="" style={s.scanThumb} />
                        <div style={s.scanInfo}>
                          <div style={{...s.scanLabel, color: scan.label==='PNEUMONIA' ? '#E05555' : '#3DAA6B'}}>
                            {scan.label==='PNEUMONIA' ? '⚠️ Пневмония' : '✅ Норма'}
                          </div>
                          <div style={s.scanConf}>{Math.round(scan.confidence*100)}% уверенность</div>
                          <div style={s.scanDate}>{formatDate(scan.created_at)}</div>
                        </div>
                        <button onClick={e => { e.stopPropagation(); handleDelete(scan.id) }} style={s.deleteBtn} className="icon-btn">🗑️</button>
                      </div>
                    ))}
                  </div>

                  {/* Детальный просмотр */}
                  {selectedScan && (
                    <div style={s.scanDetail} className="fade">
                      <div style={{...s.diagnosisBadge, marginBottom:'16px', background: selectedScan.label==='PNEUMONIA' ? 'rgba(255,100,100,0.1)' : 'rgba(80,200,120,0.1)', border: `1px solid ${selectedScan.label==='PNEUMONIA' ? 'rgba(255,100,100,0.3)' : 'rgba(80,200,120,0.3)'}`}}>
                        <span style={{fontSize:'24px'}}>{selectedScan.label==='PNEUMONIA' ? '⚠️' : '✅'}</span>
                        <div>
                          <div style={{...s.diagnosisLabel, color: selectedScan.label==='PNEUMONIA' ? '#E05555' : '#3DAA6B', fontSize:'16px'}}>
                            {selectedScan.label==='PNEUMONIA' ? 'Пневмония' : 'Норма'}
                          </div>
                          <div style={s.diagnosisConf}>{Math.round(selectedScan.confidence*100)}% · {formatDate(selectedScan.created_at)}</div>
                        </div>
                      </div>
                      <div style={s.imagesGrid}>
                        <ImageCard title="Оригинал" src={`data:image/png;base64,${selectedScan.original_b64}`} />
                        <ImageCard title="Тепловая карта" src={`data:image/png;base64,${selectedScan.heatmap_b64}`} />
                        <ImageCard title="Совмещённый вид" src={`data:image/png;base64,${selectedScan.overlay_b64}`} wide />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ── СТАТИСТИКА ── */}
          {tab === 'stats' && (
            <div style={s.content} className="fade">
              <div style={s.pageHeader}>
                <h1 style={s.pageTitle}>Статистика</h1>
                <p style={s.pageSubtitle}>Сводка по всем вашим анализам</p>
              </div>

              {loadingData && <div style={s.loading}>Загрузка...</div>}

              {!loadingData && stats && (
                <div style={s.statsGrid}>
                  {[
                    { icon: '🔬', label: 'Всего снимков', value: stats.total, color: '#7AAEFF', bg: 'rgba(122,174,255,0.1)' },
                    { icon: '✅', label: 'Норма', value: stats.normal, color: '#3DAA6B', bg: 'rgba(61,170,107,0.1)' },
                    { icon: '⚠️', label: 'Пневмония', value: stats.pneumonia, color: '#E05555', bg: 'rgba(224,85,85,0.1)' },
                    { icon: '🎯', label: 'Средняя уверенность', value: `${Math.round(stats.avg_confidence*100)}%`, color: '#A78BFF', bg: 'rgba(167,139,255,0.1)' },
                  ].map(item => (
                    <div key={item.label} style={{...s.statCard, background: item.bg, border: `1px solid ${item.color}33`}}>
                      <span style={{fontSize:'36px'}}>{item.icon}</span>
                      <div style={{...s.statValue, color: item.color}}>{item.value}</div>
                      <div style={s.statLabel}>{item.label}</div>
                    </div>
                  ))}

                  {stats.total > 0 && (
                    <div style={s.chartCard}>
                      <h3 style={s.chartTitle}>Соотношение диагнозов</h3>
                      <div style={s.donutWrap}>
                        <svg viewBox="0 0 120 120" width="160" height="160">
                          <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(224,85,85,0.2)" strokeWidth="16"/>
                          <circle cx="60" cy="60" r="50" fill="none" stroke="#E05555" strokeWidth="16"
                            strokeDasharray={`${(stats.pneumonia/stats.total)*314} 314`}
                            strokeLinecap="round" transform="rotate(-90 60 60)" />
                          <circle cx="60" cy="60" r="50" fill="none" stroke="#3DAA6B" strokeWidth="16"
                            strokeDasharray={`${(stats.normal/stats.total)*314} 314`}
                            strokeLinecap="round" transform={`rotate(${(stats.pneumonia/stats.total)*360-90} 60 60)`} />
                          <text x="60" y="56" textAnchor="middle" fontSize="18" fontWeight="800" fill="#2D3A5E">{stats.total}</text>
                          <text x="60" y="70" textAnchor="middle" fontSize="9" fill="#8A9ABF">снимков</text>
                        </svg>
                        <div style={s.donutLegend}>
                          <div style={s.legendItem}><div style={{...s.legendDot, background:'#E05555'}} /> Пневмония: {stats.pneumonia}</div>
                          <div style={s.legendItem}><div style={{...s.legendDot, background:'#3DAA6B'}} /> Норма: {stats.normal}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {!loadingData && stats?.total === 0 && (
                <div style={s.emptyState}>
                  <span style={{fontSize:'48px'}}>📊</span>
                  <p style={s.emptyTitle}>Нет данных</p>
                  <p style={s.emptyDesc}>Загрузите снимки чтобы увидеть статистику</p>
                  <button onClick={() => setTab('scan')} style={s.btnPrimary}>Начать анализ</button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </>
  )
}

function ImageCard({ title, src, caption, wide }) {
  return (
    <div style={{...ic.card, gridColumn: wide ? 'span 2' : 'span 1'}}>
      <p style={ic.title}>{title}</p>
      <img src={src} alt={title} style={ic.img} />
      {caption && <p style={ic.caption}>{caption}</p>}
    </div>
  )
}

const ic = {
  card: { background: 'rgba(255,255,255,0.6)', borderRadius: '16px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px', border: '1px solid rgba(180,200,255,0.3)' },
  title: { margin: 0, fontSize: '11px', fontWeight: 700, color: '#8A9ABF', textTransform: 'uppercase', letterSpacing: '0.08em' },
  img: { width: '100%', borderRadius: '10px', display: 'block' },
  caption: { margin: 0, fontSize: '11px', color: '#9AAABF' },
}

const s = {
  page: { display: 'flex', minHeight: '100vh', background: 'linear-gradient(135deg, #EEF4FF 0%, #F8F0FF 40%, #FFF0F8 100%)', fontFamily: "'Quicksand', sans-serif" },
  sidebar: { width: '220px', background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(20px)', borderRight: '1px solid rgba(180,200,255,0.3)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '24px 16px', flexShrink: 0 },
  sidebarTop: { display: 'flex', flexDirection: 'column', gap: '32px' },
  logo: { display: 'flex', alignItems: 'center', gap: '8px', padding: '0 8px' },
  logoText: { fontSize: '20px', fontWeight: 900, color: '#2D3A5E', fontFamily: "'Nunito', sans-serif" },
  nav: { display: 'flex', flexDirection: 'column', gap: '4px' },
  navItem: { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '12px', border: 'none', background: 'transparent', fontSize: '14px', fontWeight: 700, color: '#8A9ABF', cursor: 'pointer', textAlign: 'left', width: '100%', transition: 'all 0.2s', fontFamily: 'inherit' },
  navItemActive: { background: 'rgba(122,174,255,0.15)', color: '#3D5A9F' },
  sidebarBottom: { display: 'flex', flexDirection: 'column', gap: '12px' },
  userChip: { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', background: 'rgba(122,174,255,0.08)', borderRadius: '12px', border: '1px solid rgba(180,200,255,0.3)' },
  avatar: { width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, #7AAEFF, #A78BFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 800, color: '#fff', flexShrink: 0 },
  userName: { fontSize: '13px', fontWeight: 700, color: '#2D3A5E' },
  userEmail: { fontSize: '11px', color: '#8A9ABF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '120px' },
  logoutBtn: { background: 'transparent', border: '1px solid rgba(180,200,255,0.3)', borderRadius: '10px', padding: '8px', fontSize: '13px', fontWeight: 700, color: '#8A9ABF', cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'inherit' },
  main: { flex: 1, overflow: 'auto' },
  content: { padding: '32px 40px', maxWidth: '900px' },
  pageHeader: { marginBottom: '28px' },
  pageTitle: { fontSize: '28px', fontWeight: 900, color: '#2D3A5E', margin: '0 0 6px', fontFamily: "'Nunito', sans-serif" },
  pageSubtitle: { fontSize: '14px', color: '#8A9ABF', margin: 0 },
  dropZone: { border: '2px dashed rgba(122,174,255,0.4)', borderRadius: '20px', padding: '60px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', cursor: 'pointer', transition: 'all 0.2s', background: 'rgba(255,255,255,0.5)' },
  dropZoneActive: { borderColor: '#7AAEFF', background: 'rgba(122,174,255,0.08)' },
  dropIcon: { fontSize: '48px' },
  dropTitle: { fontSize: '17px', fontWeight: 700, color: '#3D5A9F', margin: 0 },
  dropHint: { fontSize: '13px', color: '#8A9ABF', margin: 0 },
  loadingCard: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', padding: '40px' },
  previewImg: { width: '200px', height: '200px', objectFit: 'cover', borderRadius: '16px', opacity: 0.7, filter: 'grayscale(0.3)' },
  loaderWrap: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' },
  loaderRing: { width: '56px', height: '56px', borderRadius: '50%', border: '3px solid rgba(122,174,255,0.2)', borderTopColor: '#7AAEFF', animation: 'spin 0.8s linear infinite' },
  loaderText: { fontSize: '17px', fontWeight: 700, color: '#3D5A9F', margin: 0 },
  loaderSub: { fontSize: '13px', color: '#8A9ABF', margin: 0 },
  errorCard: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '48px', background: 'rgba(255,100,100,0.08)', borderRadius: '20px', border: '1px solid rgba(255,100,100,0.2)' },
  errorTitle: { fontSize: '20px', fontWeight: 800, color: '#E05555', margin: 0, fontFamily: "'Nunito', sans-serif" },
  errorMsg: { fontSize: '14px', color: '#8A9ABF', margin: 0, textAlign: 'center' },
  btnPrimary: { background: 'linear-gradient(135deg, #7AAEFF, #A78BFF)', color: '#fff', border: 'none', borderRadius: '12px', padding: '12px 28px', fontSize: '15px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 20px rgba(120,160,255,0.3)' },
  resultWrap: { display: 'flex', flexDirection: 'column', gap: '16px' },
  diagnosisBadge: { display: 'flex', alignItems: 'center', gap: '16px', padding: '20px 24px', borderRadius: '16px' },
  diagnosisLabel: { fontSize: '20px', fontWeight: 800, margin: 0, fontFamily: "'Nunito', sans-serif" },
  diagnosisConf: { fontSize: '13px', color: '#8A9ABF', margin: '2px 0 0' },
  resetBtn: { marginLeft: 'auto', background: 'rgba(255,255,255,0.8)', border: '1px solid rgba(180,200,255,0.4)', borderRadius: '10px', padding: '8px 16px', fontSize: '13px', fontWeight: 700, color: '#6B7A9F', cursor: 'pointer', fontFamily: 'inherit' },
  progressWrap: { display: 'flex', flexDirection: 'column', gap: '8px' },
  progressLbl: { display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#8A9ABF', fontWeight: 600 },
  progressTrack: { height: '8px', borderRadius: '999px', background: 'rgba(180,200,255,0.2)', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: '999px', transition: 'width 0.6s ease' },
  imagesGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
  disclaimer: { fontSize: '12px', color: '#9AAABF', textAlign: 'center', margin: 0 },
  loading: { padding: '48px', textAlign: 'center', color: '#8A9ABF', fontSize: '15px' },
  emptyState: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '64px 40px', textAlign: 'center' },
  emptyTitle: { fontSize: '20px', fontWeight: 800, color: '#2D3A5E', margin: 0, fontFamily: "'Nunito', sans-serif" },
  emptyDesc: { fontSize: '14px', color: '#8A9ABF', margin: 0 },
  historyLayout: { display: 'grid', gridTemplateColumns: '280px 1fr', gap: '20px', alignItems: 'start' },
  scanList: { display: 'flex', flexDirection: 'column', gap: '8px', background: 'rgba(255,255,255,0.6)', borderRadius: '16px', padding: '12px', border: '1px solid rgba(180,200,255,0.3)' },
  scanItem: { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s' },
  scanItemActive: { background: 'rgba(122,174,255,0.12)' },
  scanThumb: { width: '44px', height: '44px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 },
  scanInfo: { flex: 1, minWidth: 0 },
  scanLabel: { fontSize: '13px', fontWeight: 700 },
  scanConf: { fontSize: '11px', color: '#8A9ABF' },
  scanDate: { fontSize: '11px', color: '#A0AABF' },
  deleteBtn: { background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '14px', padding: '4px 8px', borderRadius: '8px', transition: 'background 0.2s', flexShrink: 0 },
  scanDetail: { background: 'rgba(255,255,255,0.7)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(180,200,255,0.3)' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' },
  statCard: { borderRadius: '20px', padding: '28px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', textAlign: 'center' },
  statValue: { fontSize: '36px', fontWeight: 900, fontFamily: "'Nunito', sans-serif" },
  statLabel: { fontSize: '13px', color: '#8A9ABF', fontWeight: 600 },
  chartCard: { gridColumn: 'span 4', background: 'rgba(255,255,255,0.7)', borderRadius: '20px', padding: '28px', border: '1px solid rgba(180,200,255,0.3)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' },
  chartTitle: { fontSize: '17px', fontWeight: 800, color: '#2D3A5E', margin: 0, fontFamily: "'Nunito', sans-serif" },
  donutWrap: { display: 'flex', alignItems: 'center', gap: '32px' },
  donutLegend: { display: 'flex', flexDirection: 'column', gap: '12px' },
  legendItem: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 600, color: '#3D4A6B' },
  legendDot: { width: '12px', height: '12px', borderRadius: '50%', flexShrink: 0 },
}