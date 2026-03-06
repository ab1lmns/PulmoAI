import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function Landing() {
  const navigate = useNavigate()
  const { user } = useAuth()

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Quicksand:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <style>{`
        @keyframes float { 0%,100%{transform:translateY(0px)} 50%{transform:translateY(-18px)} }
        @keyframes floatSlow { 0%,100%{transform:translateY(0px) rotate(-3deg)} 50%{transform:translateY(-12px) rotate(3deg)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{opacity:0.6;transform:scale(1)} 50%{opacity:1;transform:scale(1.05)} }
        @keyframes shimmer { 0%{background-position:200% center} 100%{background-position:-200% center} }
        .float { animation: float 4s ease-in-out infinite }
        .float-slow { animation: floatSlow 6s ease-in-out infinite }
        .fade-up { animation: fadeUp 0.7s ease both }
        .fade-up-2 { animation: fadeUp 0.7s 0.15s ease both }
        .fade-up-3 { animation: fadeUp 0.7s 0.3s ease both }
        .fade-up-4 { animation: fadeUp 0.7s 0.45s ease both }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 12px 40px rgba(120,160,255,0.4) !important }
        .btn-secondary:hover { transform: translateY(-2px); background: rgba(255,255,255,0.95) !important }
        .feature-card:hover { transform: translateY(-6px); box-shadow: 0 20px 60px rgba(120,160,255,0.15) !important }
        .nav-link:hover { color: #6B9FFF }
        .step-card:hover { transform: translateY(-4px); box-shadow: 0 16px 48px rgba(120,160,255,0.18) !important }
        .faq-item:hover { background: rgba(255,255,255,0.9) !important }
        .trust-badge { transition: transform 0.2s }
        .trust-badge:hover { transform: scale(1.04) }
      `}</style>

      <div style={s.page}>
        {/* Фоновые пузыри */}
        <div style={{...s.blob, top:'-100px', right:'-80px', background:'radial-gradient(circle, rgba(168,200,255,0.5), rgba(210,180,255,0.3))', width:'500px', height:'500px'}} className="float-slow"/>
        <div style={{...s.blob, bottom:'100px', left:'-100px', background:'radial-gradient(circle, rgba(255,182,210,0.4), rgba(255,210,170,0.3))', width:'400px', height:'400px'}} className="float"/>
        <div style={{...s.blob, top:'40%', left:'30%', background:'radial-gradient(circle, rgba(180,230,255,0.3), transparent)', width:'300px', height:'300px'}} className="float-slow"/>

        {/* Навбар */}
        <nav style={s.nav}>
          <div style={s.logo}>
            <div style={s.logoIcon}>🫁</div>
            <span style={s.logoText}>PulmoAI</span>
          </div>
          <div style={s.navLinks}>
            <a href="#features" style={s.navLink} className="nav-link">Возможности</a>
            <a href="#how" style={s.navLink} className="nav-link">Как работает</a>
            <a href="#faq" style={s.navLink} className="nav-link">FAQ</a>
            {user
              ? <button onClick={() => navigate('/dashboard')} style={s.btnPrimary} className="btn-primary">Дашборд</button>
              : <>
                  <button onClick={() => navigate('/login')} style={s.btnSecondary} className="btn-secondary">Войти</button>
                  <button onClick={() => navigate('/login?tab=register')} style={s.btnPrimary} className="btn-primary">Начать бесплатно</button>
                </>
            }
          </div>
        </nav>

        {/* Hero */}
        <section style={s.hero}>
          <div style={s.heroLeft}>
            <div style={s.badge} className="fade-up">
              <span style={s.badgeDot}/>
              AI-диагностика нового поколения
            </div>
            <h1 style={s.heroTitle} className="fade-up-2">
              Диагностика<br/>
              <span style={s.heroTitleAccent}>пневмонии</span><br/>
              за секунды
            </h1>
            <p style={s.heroSubtitle} className="fade-up-3">
              Загрузите рентгеновский снимок — наш AI мгновенно определит наличие пневмонии и подсветит проблемные зоны с помощью тепловой карты Grad-CAM
            </p>
            <div style={s.heroBtns} className="fade-up-4">
              <button onClick={() => navigate(user ? '/dashboard' : '/login?tab=register')} style={s.btnPrimaryLg} className="btn-primary">
                Попробовать бесплатно →
              </button>
              <button onClick={() => document.getElementById('how').scrollIntoView({behavior:'smooth'})} style={s.btnOutline}>
                Как это работает
              </button>
            </div>
            <div style={s.heroStats} className="fade-up-4">
              {[['86%+','Точность модели'],['<2 сек','Время анализа'],['5 000+','Снимков в обучении'],['Grad-CAM','Визуализация']].map(([val,label]) => (
                <div key={label} style={s.stat}>
                  <span style={s.statVal}>{val}</span>
                  <span style={s.statLabel}>{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={s.heroRight}>
            <div style={s.heroCard} className="float">
              <div style={s.heroCardInner}>
                <div style={s.xrayMock}>
                  <div style={s.xrayBg}>
                    <svg viewBox="0 0 200 200" width="100%" height="100%">
                      <ellipse cx="100" cy="100" rx="75" ry="85" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="2"/>
                      <ellipse cx="70" cy="100" rx="35" ry="55" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5"/>
                      <ellipse cx="130" cy="100" rx="35" ry="55" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5"/>
                      <rect x="90" y="40" width="20" height="120" rx="10" fill="rgba(255,255,255,0.12)"/>
                      <ellipse cx="75" cy="110" rx="22" ry="18" fill="rgba(255,120,100,0.5)"/>
                      <ellipse cx="75" cy="110" rx="14" ry="11" fill="rgba(255,60,60,0.6)"/>
                    </svg>
                  </div>
                </div>
                <div style={s.resultChip}>
                  <span style={{fontSize:'18px'}}>⚠️</span>
                  <div>
                    <div style={{fontSize:'13px',fontWeight:700,color:'#FF7B7B'}}>Пневмония</div>
                    <div style={{fontSize:'11px',color:'rgba(255,255,255,0.6)'}}>Уверенность: 94%</div>
                  </div>
                  <div style={{marginLeft:'auto', background:'rgba(255,120,100,0.2)', borderRadius:'8px', padding:'4px 10px', fontSize:'12px', color:'#FF9B9B'}}>Grad-CAM ✓</div>
                </div>
              </div>
            </div>
            <div style={{...s.chip, top:'8%', right:'-24px'}} className="float-slow">🔬 ResNet18 AI</div>
            <div style={{...s.chip, bottom:'22%', left:'-36px', animationDelay:'1s'}} className="float">✅ Норма — 99.2%</div>
            <div style={{...s.chip, bottom:'6%', right:'10%', animationDelay:'2s'}} className="float-slow">⚡ &lt;2 секунды</div>
          </div>
        </section>


        {/* Features */}
        <section id="features" style={s.section}>
          <div style={s.sectionBadge}>Возможности</div>
          <h2 style={s.sectionTitle}>Всё что нужно врачу</h2>
          <p style={s.sectionSubtitle}>Мощный инструмент экспресс-диагностики с поддержкой объяснимого AI</p>
          <div style={s.featuresGrid}>
            {[
              {icon:'🧠', title:'ResNet18 AI', desc:'Нейросеть обучена на 5000+ реальных рентгеновских снимков. Точность 86%+ на тестовой выборке. Transfer learning от ImageNet.', color:'#A8C8FF'},
              {icon:'🌡️', title:'Тепловые карты', desc:'Grad-CAM визуализирует зоны где модель "видит" патологию. Врач понимает логику AI и может перепроверить результат.', color:'#FFB6D2'},
              {icon:'⚡', title:'Мгновенный результат', desc:'Анализ занимает менее 2 секунд. Загрузил снимок — сразу видишь диагноз, уверенность модели и тепловую карту.', color:'#B8F0C8'},
              {icon:'📊', title:'История и статистика', desc:'Все снимки автоматически сохраняются. Смотри историю анализов, статистику диагнозов и сравнивай результаты.', color:'#FFD6A8'},
              {icon:'🔒', title:'Безопасность данных', desc:'Каждый врач видит только свои снимки. Авторизация через JWT токены, пароли хэшируются через bcrypt.', color:'#D4B8FF'},
              {icon:'🎯', title:'Объяснимый AI', desc:'Не чёрный ящик — каждое решение подкреплено визуальным объяснением. Explainable AI для медицинской практики.', color:'#B8E8FF'},
            ].map(f => (
              <div key={f.title} style={s.featureCard} className="feature-card">
                <div style={{...s.featureIcon, background:f.color+'33', border:`1px solid ${f.color}66`}}>
                  <span style={{fontSize:'28px'}}>{f.icon}</span>
                </div>
                <h3 style={s.featureTitle}>{f.title}</h3>
                <p style={s.featureDesc}>{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works — ПОЛНОСТЬЮ ПЕРЕДЕЛАНО */}
        <section id="how" style={s.howSection}>
          <div style={{textAlign:'center', marginBottom:'48px'}}>
            <div style={s.sectionBadge}>Как работает</div>
            <h2 style={s.sectionTitle}>Три простых шага</h2>
            <p style={s.sectionSubtitle}>От загрузки снимка до готового диагноза — меньше минуты</p>
          </div>

          {/* Шаги — новая верстка через grid */}
          <div style={s.stepsGrid}>
            {[
              {
                n:'01', icon:'📤', color:'#A8C8FF', bg:'rgba(168,200,255,0.12)',
                title:'Загрузите снимок',
                desc:'Перетащите рентгеновский снимок в формате JPEG или PNG в зону загрузки. Максимальный размер файла — 10 МБ.',
                detail:'Поддерживаются стандартные форматы рентгеновских снимков'
              },
              {
                n:'02', icon:'🤖', color:'#FFB6D2', bg:'rgba(255,182,210,0.12)',
                title:'AI анализирует',
                desc:'Нейросеть ResNet18 обрабатывает снимок за 1-2 секунды и строит тепловую карту Grad-CAM, подсвечивая подозрительные зоны.',
                detail:'86%+ точность на тестовой выборке из 624 снимков'
              },
              {
                n:'03', icon:'📋', color:'#B8F0C8', bg:'rgba(184,240,200,0.12)',
                title:'Получите результат',
                desc:'Диагноз NORMAL / PNEUMONIA с процентом уверенности, тепловая карта и совмещённый вид. Результат сохраняется в истории.',
                detail:'Все снимки и результаты хранятся в вашем аккаунте'
              },
            ].map((step, i) => (
              <div key={step.n} style={{...s.stepCard, background: step.bg, border:`1.5px solid ${step.color}55`}} className="step-card">
                <div style={s.stepTop}>
                  <div style={{...s.stepNum, color: step.color}}>{step.n}</div>
                  <div style={{...s.stepIconWrap, background: step.color+'33', border:`1px solid ${step.color}66`}}>
                    <span style={{fontSize:'32px'}}>{step.icon}</span>
                  </div>
                </div>
                <h3 style={s.stepTitle}>{step.title}</h3>
                <p style={s.stepDesc}>{step.desc}</p>
                <div style={{...s.stepDetail, borderTop:`1px solid ${step.color}44`}}>
                  <span style={{fontSize:'12px', color: step.color}}>ℹ️</span>
                  <span style={{fontSize:'12px', color:'#7A8AAF'}}>{step.detail}</span>
                </div>
                {i < 2 && (
                  <div style={s.stepConnector}>→</div>
                )}
              </div>
            ))}
          </div>

          {/* Важное предупреждение */}
          <div style={s.disclaimer}>
            <span style={{fontSize:'20px'}}>⚕️</span>
            <div>
              <strong style={{color:'#4A5A8A', display:'block', marginBottom:'4px'}}>Важно знать</strong>
              <span style={{color:'#6B7A9F', fontSize:'14px'}}>Система предназначена для вспомогательной диагностики и не заменяет заключение квалифицированного врача-рентгенолога. Всегда консультируйтесь со специалистом.</span>
            </div>
          </div>
        </section>

        {/* Статистика в цифрах */}
        <section style={s.numbersSection}>
          <div style={s.sectionBadge}>В цифрах</div>
          <h2 style={s.sectionTitle}>Результаты говорят сами</h2>
          <div style={s.numbersGrid}>
            {[
              {value:'5 216', label:'Снимков в датасете', sub:'Chest X-Ray от Kaggle', color:'#7AAEFF'},
              {value:'86.6%', label:'Точность на тесте', sub:'624 новых снимка', color:'#68D391'},
              {value:'10', label:'Эпох обучения', sub:'Transfer learning ResNet18', color:'#F6AD55'},
              {value:'<2с', label:'Время инференса', sub:'Включая Grad-CAM', color:'#FC8181'},
            ].map(n => (
              <div key={n.label} style={s.numberCard}>
                <div style={{...s.numberValue, color: n.color}}>{n.value}</div>
                <div style={s.numberLabel}>{n.label}</div>
                <div style={s.numberSub}>{n.sub}</div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" style={s.section}>
          <div style={s.sectionBadge}>FAQ</div>
          <h2 style={s.sectionTitle}>Частые вопросы</h2>
          <div style={s.faqGrid}>
            {[
              {q:'Насколько точна модель?', a:'На тестовой выборке из 624 снимков (которые модель не видела при обучении) точность составила 86.6%. Это хороший результат для MVP, однако для клинического применения требуется дообучение на бо́льшем датасете.'},
              {q:'Что такое тепловая карта Grad-CAM?', a:'Grad-CAM (Gradient-weighted Class Activation Mapping) — техника визуализации, которая показывает какие области снимка наиболее сильно повлияли на решение нейросети. Красные зоны = высокая активация модели.'},
              {q:'Можно ли использовать в клинике?', a:'Система разработана как вспомогательный инструмент и MVP для демонстрации возможностей AI. Для клинического применения требуется сертификация и валидация на репрезентативных данных.'},
              {q:'Какие форматы снимков поддерживаются?', a:'JPEG и PNG. Рекомендуется использовать снимки с разрешением от 512×512 пикселей. Максимальный размер файла — 10 МБ. Снимок автоматически масштабируется до 224×224 для модели.'},
              {q:'Как хранятся мои данные?', a:'Все снимки и результаты сохраняются в локальной базе данных SQLite на сервере. Каждый пользователь видит только свои данные. Пароли хэшируются через bcrypt.'},
              {q:'Можно ли дообучить модель?', a:'Да. Для дообучения нужно добавить новые снимки в датасет и запустить Colab-ноутбук с большим числом эпох или другой архитектурой (ResNet50, EfficientNet).'},
            ].map(f => (
              <div key={f.q} style={s.faqItem} className="faq-item">
                <h4 style={s.faqQ}>{f.q}</h4>
                <p style={s.faqA}>{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section style={s.ctaSection}>
          <div style={s.ctaCard}>
            <div style={s.ctaEmoji}>🚀</div>
            <h2 style={s.ctaTitle}>Готовы попробовать?</h2>
            <p style={s.ctaDesc}>Регистрация бесплатная. Начните анализировать снимки прямо сейчас — без ограничений.</p>
            <div style={{display:'flex', gap:'16px', justifyContent:'center', flexWrap:'wrap'}}>
              <button onClick={() => navigate(user ? '/dashboard' : '/login?tab=register')} style={s.btnPrimaryLg} className="btn-primary">
                {user ? 'Перейти в дашборд' : 'Создать аккаунт бесплатно'}
              </button>
              <button onClick={() => navigate('/login')} style={{...s.btnOutline, padding:'14px 32px'}} className="btn-secondary">
                Войти
              </button>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer style={s.footer}>
          <div style={s.logo}>
            <div style={s.logoIcon}>🫁</div>
            <span style={s.logoText}>PulmoAI</span>
          </div>
          <p style={s.footerNote}>Только для исследовательских целей · Не заменяет консультацию врача · MVP проект</p>
          <div style={{display:'flex', gap:'16px'}}>
            <span style={{fontSize:'12px', color:'#B0BACF'}}>PyTorch · FastAPI · React</span>
          </div>
        </footer>
      </div>
    </>
  )
}

const s = {
  page: { minHeight:'100vh', background:'linear-gradient(135deg, #EEF4FF 0%, #F8F0FF 40%, #FFF0F8 100%)', fontFamily:"'Quicksand', sans-serif", position:'relative', overflow:'hidden' },
  blob: { position:'fixed', borderRadius:'50%', filter:'blur(60px)', pointerEvents:'none', zIndex:0 },
  nav: { position:'relative', zIndex:10, display:'flex', alignItems:'center', justifyContent:'space-between', padding:'20px 48px', background:'rgba(255,255,255,0.7)', backdropFilter:'blur(20px)', borderBottom:'1px solid rgba(255,255,255,0.8)' },
  logo: { display:'flex', alignItems:'center', gap:'10px' },
  logoIcon: { fontSize:'28px' },
  logoText: { fontSize:'22px', fontWeight:800, color:'#3D4A6B', fontFamily:"'Nunito', sans-serif" },
  navLinks: { display:'flex', alignItems:'center', gap:'24px' },
  navLink: { fontSize:'15px', fontWeight:600, color:'#6B7A9F', textDecoration:'none', transition:'color 0.2s', cursor:'pointer' },
  btnPrimary: { background:'linear-gradient(135deg, #7AAEFF, #A78BFF)', color:'#fff', border:'none', borderRadius:'50px', padding:'10px 24px', fontSize:'14px', fontWeight:700, cursor:'pointer', transition:'all 0.2s', fontFamily:"'Quicksand', sans-serif", boxShadow:'0 4px 20px rgba(120,160,255,0.3)' },
  btnSecondary: { background:'rgba(255,255,255,0.8)', color:'#6B7A9F', border:'1px solid rgba(180,200,255,0.5)', borderRadius:'50px', padding:'10px 24px', fontSize:'14px', fontWeight:700, cursor:'pointer', transition:'all 0.2s', fontFamily:"'Quicksand', sans-serif" },
  btnPrimaryLg: { background:'linear-gradient(135deg, #7AAEFF, #A78BFF)', color:'#fff', border:'none', borderRadius:'50px', padding:'14px 36px', fontSize:'16px', fontWeight:700, cursor:'pointer', transition:'all 0.2s', fontFamily:"'Quicksand', sans-serif", boxShadow:'0 6px 30px rgba(120,160,255,0.4)' },
  btnOutline: { background:'rgba(255,255,255,0.7)', color:'#6B7A9F', border:'2px solid rgba(120,160,255,0.3)', borderRadius:'50px', padding:'14px 32px', fontSize:'16px', fontWeight:700, cursor:'pointer', fontFamily:"'Quicksand', sans-serif", transition:'all 0.2s' },
  hero: { position:'relative', zIndex:1, display:'flex', alignItems:'center', gap:'60px', padding:'80px 48px 60px', maxWidth:'1200px', margin:'0 auto' },
  heroLeft: { flex:1 },
  badge: { display:'inline-flex', alignItems:'center', gap:'8px', background:'rgba(120,170,255,0.15)', border:'1px solid rgba(120,170,255,0.3)', borderRadius:'50px', padding:'6px 16px', fontSize:'13px', fontWeight:600, color:'#5A7FD4', marginBottom:'20px' },
  badgeDot: { width:'7px', height:'7px', borderRadius:'50%', background:'#7AAEFF', display:'inline-block', animation:'pulse 2s infinite' },
  heroTitle: { fontSize:'56px', fontWeight:900, color:'#2D3A5E', lineHeight:1.1, margin:'0 0 20px', fontFamily:"'Nunito', sans-serif" },
  heroTitleAccent: { background:'linear-gradient(135deg, #7AAEFF, #FF8FB3)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' },
  heroSubtitle: { fontSize:'17px', color:'#6B7A9F', lineHeight:1.6, margin:'0 0 32px', maxWidth:'480px' },
  heroBtns: { display:'flex', gap:'16px', marginBottom:'40px', flexWrap:'wrap' },
  heroStats: { display:'flex', gap:'28px', flexWrap:'wrap' },
  stat: { display:'flex', flexDirection:'column', gap:'2px' },
  statVal: { fontSize:'20px', fontWeight:800, color:'#3D4A6B', fontFamily:"'Nunito', sans-serif" },
  statLabel: { fontSize:'11px', color:'#9AAABF', fontWeight:600 },
  heroRight: { flex:'0 0 380px', position:'relative' },
  heroCard: { background:'rgba(255,255,255,0.85)', backdropFilter:'blur(20px)', borderRadius:'28px', padding:'24px', boxShadow:'0 20px 80px rgba(120,160,255,0.2)', border:'1px solid rgba(255,255,255,0.9)' },
  heroCardInner: { display:'flex', flexDirection:'column', gap:'16px' },
  xrayMock: { borderRadius:'16px', overflow:'hidden', aspectRatio:'1' },
  xrayBg: { background:'#1a2035', width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center' },
  resultChip: { display:'flex', alignItems:'center', gap:'12px', background:'rgba(255,100,100,0.1)', border:'1px solid rgba(255,100,100,0.2)', borderRadius:'12px', padding:'12px 16px' },
  chip: { position:'absolute', background:'rgba(255,255,255,0.92)', backdropFilter:'blur(10px)', borderRadius:'50px', padding:'8px 16px', fontSize:'12px', fontWeight:700, color:'#3D4A6B', boxShadow:'0 4px 20px rgba(0,0,0,0.08)', border:'1px solid rgba(255,255,255,0.9)', whiteSpace:'nowrap' },

  // Trust
  trustSection: { position:'relative', zIndex:1, maxWidth:'1100px', margin:'0 auto 60px', padding:'0 48px', textAlign:'center' },
  trustLabel: { fontSize:'12px', fontWeight:700, color:'#A0B0CF', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'20px' },
  trustRow: { display:'flex', alignItems:'center', justifyContent:'center', gap:'16px', flexWrap:'wrap' },
  trustBadge: { display:'flex', alignItems:'center', gap:'10px', background:'rgba(255,255,255,0.7)', border:'1px solid rgba(180,200,255,0.4)', borderRadius:'14px', padding:'12px 18px', cursor:'default' },

  // Section
  section: { position:'relative', zIndex:1, maxWidth:'1200px', margin:'0 auto 80px', padding:'0 48px', textAlign:'center' },
  sectionBadge: { display:'inline-block', background:'rgba(120,170,255,0.15)', border:'1px solid rgba(120,170,255,0.3)', borderRadius:'50px', padding:'5px 16px', fontSize:'12px', fontWeight:700, color:'#5A7FD4', marginBottom:'16px', textTransform:'uppercase', letterSpacing:'0.08em' },
  sectionTitle: { fontSize:'36px', fontWeight:900, color:'#2D3A5E', margin:'0 0 12px', fontFamily:"'Nunito', sans-serif" },
  sectionSubtitle: { fontSize:'16px', color:'#8A9ABF', margin:'0 0 48px', lineHeight:1.5 },

  // Features
  featuresGrid: { display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'20px', textAlign:'left' },
  featureCard: { background:'rgba(255,255,255,0.7)', backdropFilter:'blur(10px)', borderRadius:'20px', padding:'28px', border:'1px solid rgba(255,255,255,0.9)', transition:'all 0.3s ease', cursor:'default' },
  featureIcon: { width:'56px', height:'56px', borderRadius:'16px', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'16px' },
  featureTitle: { fontSize:'17px', fontWeight:800, color:'#2D3A5E', margin:'0 0 8px', fontFamily:"'Nunito', sans-serif" },
  featureDesc: { fontSize:'14px', color:'#6B7A9F', lineHeight:1.6, margin:0 },

  // How it works — новые стили
  howSection: { position:'relative', zIndex:1, maxWidth:'1200px', margin:'0 auto 80px', padding:'0 48px' },
  stepsGrid: { display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'24px', position:'relative' },
  stepCard: { borderRadius:'24px', padding:'32px 28px', position:'relative', transition:'all 0.3s ease', cursor:'default', display:'flex', flexDirection:'column', gap:'16px' },
  stepTop: { display:'flex', alignItems:'flex-start', justifyContent:'space-between' },
  stepNum: { fontSize:'13px', fontWeight:900, letterSpacing:'0.1em', opacity:0.8 },
  stepIconWrap: { width:'64px', height:'64px', borderRadius:'18px', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 },
  stepTitle: { fontSize:'20px', fontWeight:800, color:'#2D3A5E', margin:0, fontFamily:"'Nunito', sans-serif" },
  stepDesc: { fontSize:'14px', color:'#6B7A9F', lineHeight:1.6, margin:0, flex:1 },
  stepDetail: { display:'flex', alignItems:'center', gap:'8px', paddingTop:'16px', marginTop:'auto' },
  stepConnector: { position:'absolute', right:'-20px', top:'50%', transform:'translateY(-50%)', fontSize:'24px', color:'rgba(120,160,255,0.5)', zIndex:2, fontWeight:700 },
  disclaimer: { display:'flex', alignItems:'flex-start', gap:'16px', background:'rgba(255,240,200,0.5)', border:'1px solid rgba(255,200,100,0.4)', borderRadius:'16px', padding:'20px 24px', marginTop:'32px', textAlign:'left' },

  // Numbers
  numbersSection: { position:'relative', zIndex:1, maxWidth:'1200px', margin:'0 auto 80px', padding:'0 48px', textAlign:'center' },
  numbersGrid: { display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'20px', marginTop:'48px' },
  numberCard: { background:'rgba(255,255,255,0.7)', borderRadius:'20px', padding:'32px 20px', border:'1px solid rgba(180,200,255,0.3)', textAlign:'center' },
  numberValue: { fontSize:'40px', fontWeight:900, fontFamily:"'Nunito', sans-serif", marginBottom:'8px', display:'block' },
  numberLabel: { fontSize:'15px', fontWeight:700, color:'#3D4A6B', marginBottom:'4px' },
  numberSub: { fontSize:'12px', color:'#9AAABF' },

  // FAQ
  faqGrid: { display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:'16px', textAlign:'left' },
  faqItem: { background:'rgba(255,255,255,0.7)', borderRadius:'16px', padding:'24px', border:'1px solid rgba(180,200,255,0.3)', transition:'background 0.2s', cursor:'default' },
  faqQ: { fontSize:'15px', fontWeight:800, color:'#2D3A5E', margin:'0 0 10px', fontFamily:"'Nunito', sans-serif" },
  faqA: { fontSize:'14px', color:'#6B7A9F', lineHeight:1.6, margin:0 },

  // CTA
  ctaSection: { position:'relative', zIndex:1, maxWidth:'1200px', margin:'0 auto 80px', padding:'0 48px' },
  ctaCard: { background:'linear-gradient(135deg, rgba(122,174,255,0.15), rgba(167,139,255,0.15), rgba(255,143,179,0.1))', border:'1px solid rgba(150,180,255,0.3)', borderRadius:'32px', padding:'72px 48px', textAlign:'center' },
  ctaEmoji: { fontSize:'48px', marginBottom:'16px' },
  ctaTitle: { fontSize:'42px', fontWeight:900, color:'#2D3A5E', margin:'0 0 16px', fontFamily:"'Nunito', sans-serif" },
  ctaDesc: { fontSize:'17px', color:'#6B7A9F', margin:'0 0 36px', maxWidth:'500px', marginLeft:'auto', marginRight:'auto', lineHeight:1.6 },

  // Footer
  footer: { position:'relative', zIndex:1, borderTop:'1px solid rgba(180,200,255,0.3)', padding:'32px 48px', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'16px' },
  footerNote: { fontSize:'13px', color:'#9AAABF' },
}