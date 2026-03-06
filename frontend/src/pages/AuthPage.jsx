import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function AuthPage() {
  const [params] = useSearchParams()
  const [tab, setTab] = useState(params.get('tab') === 'register' ? 'register' : 'login')
  const [form, setForm] = useState({ email: '', username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login, register, user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => { if (user) navigate('/dashboard') }, [user])

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      if (tab === 'login') {
        await login(form.email, form.password)
      } else {
        await register(form.email, form.username, form.password)
      }
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Что-то пошло не так')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Quicksand:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes floatBlob { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-20px)} }
        .auth-card { animation: fadeUp 0.5s ease both }
        .blob1 { animation: floatBlob 5s ease-in-out infinite }
        .blob2 { animation: floatBlob 7s ease-in-out infinite reverse }
        .inp:focus { outline: none; border-color: #7AAEFF; box-shadow: 0 0 0 3px rgba(122,174,255,0.15) }
        .tab-btn { transition: all 0.2s }
        .submit-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 12px 40px rgba(120,160,255,0.5) }
        .submit-btn:disabled { opacity: 0.7; cursor: not-allowed }
        .back-btn:hover { color: #7AAEFF }
      `}</style>

      <div style={s.page}>
        <div style={{...s.blob, top:'-80px', right:'-80px', background:'radial-gradient(circle, rgba(168,200,255,0.5), rgba(210,180,255,0.2))'}} className="blob1" />
        <div style={{...s.blob, bottom:'-60px', left:'-60px', background:'radial-gradient(circle, rgba(255,182,210,0.4), rgba(255,210,170,0.2))'}} className="blob2" />

        <button onClick={() => navigate('/')} style={s.back} className="back-btn">← Назад</button>

        <div style={s.card} className="auth-card">
          {/* Лого */}
          <div style={s.logoWrap}>
            <div style={s.logoIcon}>🫁</div>
            <span style={s.logoText}>PulmoAI</span>
          </div>

          {/* Табы */}
          <div style={s.tabs}>
            <button onClick={() => setTab('login')} style={{...s.tab, ...(tab==='login' ? s.tabActive : {})}} className="tab-btn">
              Войти
            </button>
            <button onClick={() => setTab('register')} style={{...s.tab, ...(tab==='register' ? s.tabActive : {})}} className="tab-btn">
              Регистрация
            </button>
          </div>

          <h2 style={s.title}>
            {tab === 'login' ? 'С возвращением 👋' : 'Создать аккаунт ✨'}
          </h2>
          <p style={s.subtitle}>
            {tab === 'login' ? 'Войдите чтобы продолжить' : 'Регистрация займёт 30 секунд'}
          </p>

          <form onSubmit={handle} style={s.form}>
            <div style={s.field}>
              <label style={s.label}>Email</label>
              <input
                type="email"
                required
                placeholder="doctor@hospital.com"
                value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
                style={s.input}
                className="inp"
              />
            </div>

            {tab === 'register' && (
              <div style={s.field}>
                <label style={s.label}>Имя</label>
                <input
                  type="text"
                  required
                  placeholder="Иван Иванов"
                  value={form.username}
                  onChange={e => setForm({...form, username: e.target.value})}
                  style={s.input}
                  className="inp"
                />
              </div>
            )}

            <div style={s.field}>
              <label style={s.label}>Пароль</label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="Минимум 6 символов"
                value={form.password}
                onChange={e => setForm({...form, password: e.target.value})}
                style={s.input}
                className="inp"
              />
            </div>

            {error && <div style={s.error}>{error}</div>}

            <button type="submit" disabled={loading} style={s.submit} className="submit-btn">
              {loading ? '⏳ Загрузка...' : tab === 'login' ? 'Войти →' : 'Создать аккаунт →'}
            </button>
          </form>

          <p style={s.switch}>
            {tab === 'login' ? 'Нет аккаунта? ' : 'Уже есть аккаунт? '}
            <span onClick={() => setTab(tab === 'login' ? 'register' : 'login')} style={s.switchLink}>
              {tab === 'login' ? 'Зарегистрироваться' : 'Войти'}
            </span>
          </p>
        </div>
      </div>
    </>
  )
}

const s = {
  page: { minHeight: '100vh', background: 'linear-gradient(135deg, #EEF4FF 0%, #F8F0FF 40%, #FFF0F8 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Quicksand', sans-serif", position: 'relative', overflow: 'hidden' },
  blob: { position: 'fixed', width: '400px', height: '400px', borderRadius: '50%', filter: 'blur(60px)', zIndex: 0, pointerEvents: 'none' },
  back: { position: 'fixed', top: '24px', left: '24px', background: 'rgba(255,255,255,0.8)', border: '1px solid rgba(180,200,255,0.4)', borderRadius: '50px', padding: '8px 18px', fontSize: '14px', fontWeight: 700, color: '#6B7A9F', cursor: 'pointer', zIndex: 10, transition: 'color 0.2s', fontFamily: 'inherit' },
  card: { position: 'relative', zIndex: 1, background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(20px)', borderRadius: '28px', padding: '40px', width: '100%', maxWidth: '420px', boxShadow: '0 20px 80px rgba(120,160,255,0.15)', border: '1px solid rgba(255,255,255,0.9)' },
  logoWrap: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '28px' },
  logoIcon: { fontSize: '32px' },
  logoText: { fontSize: '24px', fontWeight: 900, color: '#2D3A5E', fontFamily: "'Nunito', sans-serif" },
  tabs: { display: 'flex', background: 'rgba(120,160,255,0.08)', borderRadius: '12px', padding: '4px', marginBottom: '24px' },
  tab: { flex: 1, padding: '8px', borderRadius: '9px', border: 'none', background: 'transparent', fontSize: '14px', fontWeight: 700, color: '#8A9ABF', cursor: 'pointer', fontFamily: 'inherit' },
  tabActive: { background: '#fff', color: '#3D5A9F', boxShadow: '0 2px 8px rgba(120,160,255,0.15)' },
  title: { fontSize: '24px', fontWeight: 900, color: '#2D3A5E', margin: '0 0 6px', textAlign: 'center', fontFamily: "'Nunito', sans-serif" },
  subtitle: { fontSize: '14px', color: '#8A9ABF', textAlign: 'center', margin: '0 0 28px' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: 700, color: '#5A6A8E' },
  input: { padding: '12px 16px', borderRadius: '12px', border: '1.5px solid rgba(180,200,255,0.4)', background: 'rgba(255,255,255,0.8)', fontSize: '15px', color: '#2D3A5E', fontFamily: 'inherit', transition: 'all 0.2s' },
  error: { background: 'rgba(255,100,100,0.1)', border: '1px solid rgba(255,100,100,0.3)', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', color: '#E05555', textAlign: 'center' },
  submit: { background: 'linear-gradient(135deg, #7AAEFF, #A78BFF)', color: '#fff', border: 'none', borderRadius: '14px', padding: '14px', fontSize: '16px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'inherit', boxShadow: '0 4px 20px rgba(120,160,255,0.3)', marginTop: '4px' },
  switch: { textAlign: 'center', fontSize: '14px', color: '#8A9ABF', margin: '20px 0 0' },
  switchLink: { color: '#7AAEFF', fontWeight: 700, cursor: 'pointer' },
}