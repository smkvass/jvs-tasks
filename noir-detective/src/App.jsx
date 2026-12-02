import { useState, useEffect, useMemo } from 'react'
import { startRain, setMuted, thunder, click } from './audio.js'

const R = (a) => a[Math.floor(Math.random() * a.length)]
const ABC = 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'
const SHIFT = 3
const enc = (w) => [...w].map((c) => ABC[(ABC.indexOf(c) + SHIFT) % 32]).join('')
const WORDS = ['ЛОЖЬ', 'ТЕНЬ', 'ДОЛГ', 'КРОВЬ', 'ЯД', 'ПЕПЕЛ']
const TOTAL = 600

const SUS = [
  { id: 'vivian', name: 'Вивиан Кросс', role: 'вдова', hand: 'левша', scent: 'лаванда', motive: 'наследство в $2 млн', alibi: 'Была в опере, ложа №4.' },
  { id: 'hale', name: 'Доктор Хейл', role: 'семейный врач', hand: 'правша', scent: 'карболка', motive: 'карточные долги', alibi: 'Принимал пациента на дому.' },
  { id: 'sam', name: 'Сэм Финч', role: 'бармен', hand: 'левша', scent: 'табак', motive: 'шантаж, который прекратился', alibi: 'Стоял за стойкой всю ночь.' },
  { id: 'lena', name: 'Лена Восс', role: 'певица', hand: 'правша', scent: 'жасмин', motive: 'отвергнутая любовь', alibi: 'Пела в «Синей луне».' },
]

const newCase = () => {
  const killer = R(SUS)
  const liar = R(SUS.filter((s) => s.id !== killer.id))
  const h = 20 + Math.floor(Math.random() * 4)
  const m = 10 + Math.floor(Math.random() * 49)
  return { killer, liar, time: `${h}:${m}`, code: `${h}${m}`, word: R(WORDS) }
}

function Type({ text, speed = 22 }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    setN(0)
    const t = setInterval(() => setN((x) => { if (x >= text.length) { clearInterval(t); return x } if (x % 3 === 0) click(); return x + 1 }), speed)
    return () => clearInterval(t)
  }, [text, speed])
  return <p className="type">{text.slice(0, n)}<span className="caret">▌</span></p>
}

function Rain() {
  const drops = useMemo(() => Array.from({ length: 70 }, (_, i) => ({
    left: Math.random() * 100, d: 0.5 + Math.random() * 0.7, delay: Math.random() * 2, o: 0.2 + Math.random() * 0.5, key: i,
  })), [])
  return <div className="rain" aria-hidden>{drops.map((d) => (
    <i key={d.key} style={{ left: d.left + '%', animationDuration: d.d + 's', animationDelay: -d.delay + 's', opacity: d.o }} />
  ))}</div>
}

const fmt = (s) => `${String(Math.floor(Math.max(s, 0) / 60)).padStart(2, '0')}:${String(Math.max(s, 0) % 60).padStart(2, '0')}`
const ROOMS = ['office', 'scene', 'quiz', 'archive', 'court']
const NAMES = { office: 'Кабинет', scene: 'Место преступления', quiz: 'Допрос', archive: 'Архив', court: 'Суд' }

export default function App() {
  const [g, setG] = useState(newCase)
  const [room, setRoom] = useState('intro')
  const [clues, setClues] = useState([])
  const [time, setTime] = useState(TOTAL)
  const [hints, setHints] = useState(0)
  const [openNote, setOpenNote] = useState(false)
  const [ending, setEnding] = useState(null)
  const [best, setBest] = useState(() => { try { return +localStorage.getItem('noir-best') || 0 } catch { return 0 } })
  const [msg, setMsg] = useState('')
  const [fade, setFade] = useState(false)
  const [muted, setMute] = useState(false)
  const [flash, setFlash] = useState(false)
  useEffect(() => {
    let t
    const loop = () => { t = setTimeout(() => { setFlash(true); setTimeout(thunder, 500); setTimeout(() => setFlash(false), 600); loop() }, 7000 + Math.random() * 12000) }
    loop(); return () => clearTimeout(t)
  }, [])
  const toggleMute = () => { setMute(!muted); setMuted(!muted) }

  const playing = ROOMS.includes(room)
  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => setTime((x) => x - 1), 1000)
    return () => clearInterval(t)
  }, [playing])
  useEffect(() => { if (playing && time <= 0) finish(null) }, [time, playing])

  const go = (r) => { setFade(true); setTimeout(() => { setRoom(r); setMsg(''); setFade(false) }, 350) }
  const add = (c) => setClues((x) => (x.includes(c) ? x : [...x, c]))
  const start = () => { startRain(); setG(newCase()); setClues([]); setTime(TOTAL); setHints(0); setEnding(null); go('office') }

  function finish(sus) {
    const ok = sus && sus.id === g.killer.id
    const score = ok ? Math.round(time / 6) + clues.length * 3 : 0
    const rank = !ok ? 'C' : score >= 120 ? 'S' : score >= 90 ? 'A' : score >= 60 ? 'B' : 'C'
    const title = !sus ? 'Дело остыло' : ok ? (rank === 'S' ? 'Легенда нуара' : 'Дело закрыто') : 'Невиновный за решёткой'
    const text = !sus ? 'Время вышло. Убийца сел на ночной поезд и растворился в тумане.'
      : ok ? `${sus.name} не выдержала${sus.id === 'hale' || sus.id === 'sam' ? '' : 'а'}. Присяжные вынесли приговор за пять минут.`
      : `Ты посадил ${sus.name}. А настоящий убийца, ${g.killer.name}, закурил на ступенях суда и улыбнулся.`
    if (ok) try { if (score > best) { localStorage.setItem('noir-best', score); setBest(score) } } catch {}
    setEnding({ ok, score, rank, title, text }); go('end')
  }

  const hintText = {
    office: 'Часы на стене остановились — время убийства — это и есть код.',
    scene: 'Води фонариком: ищи следы руки и запах. Не всё в комнате важно.',
    quiz: 'Сравни, у кого такая же рука и запах, как на месте преступления.',
    archive: 'Каждая буква сдвинута на 3 вперёд. Сдвинь назад.',
    court: `Алиби убийцы не подтверждено, а след и запах совпадают. Прочти блокнот.`,
  }
  const hint = () => { setTime((t) => t - 30); setHints((h) => h + 1); setMsg('Подсказка (−30 с): ' + hintText[room]) }

  return (
    <div className={'app ' + (fade ? 'fade' : '')}>
      <Rain />
      <Skyline />
      <div className={'flash' + (flash ? ' on' : '')} />
      <button className="mute" onClick={toggleMute}>{muted ? '🔇 звук выкл' : '🔊 звук'}</button>
      <div className="vig" />
      {playing && (
        <header className="hud">
          <nav>{ROOMS.map((r, i) => <span key={r} className={r === room ? 'on' : ROOMS.indexOf(room) > i ? 'done' : ''}>{NAMES[r]}</span>)}</nav>
          <div className="tools">
            <b className={time < 90 ? 'warn' : ''}>{fmt(time)}</b>
            <button onClick={hint}>Подсказка</button>
            <button onClick={() => setOpenNote(!openNote)}>Блокнот ({clues.length})</button>
          </div>
        </header>
      )}
      {openNote && playing && (
        <aside className="note">
          <h3>Блокнот улик</h3>
          {clues.length === 0 ? <p>Пока пусто. Осмотрись.</p> : <ul>{clues.map((c) => <li key={c}>{c}</li>)}</ul>}
        </aside>
      )}
      <main className={'stage' + (playing ? ' play' : '')}>
        {room === 'intro' && (
          <section className="center">
            <h1>ДЕЛО<br />БЛЭКВУДА</h1>
            <Type text="Дождь. Город спит. Магната Артура Блэквуда нашли мёртвым в собственном особняке. У тебя 10 минут и пять комнат. Убийца каждый раз новый." />
            <Art room="intro" />
            {best > 0 && <p className="dim">Лучший счёт: {best}</p>}
            <button className="big" onClick={start}>Взять дело</button>
          </section>
        )}
        {room === 'office' && <Office g={g} add={add} go={go} msg={msg} setMsg={setMsg} />}
        {room === 'scene' && <Scene g={g} add={add} go={go} clues={clues} />}
        {room === 'quiz' && <Quiz add={add} go={go} setTime={setTime} />}
        {room === 'archive' && <Archive g={g} add={add} go={go} />}
        {room === 'court' && <Court clues={clues} finish={finish} />}
        {playing && <Art room={room} />}
        {room === 'end' && ending && (
          <section className="center">
            <div className={'rank r' + ending.rank}>{ending.ok || ending.title === 'Дело остыло' ? ending.rank : '✕'}</div>
            <h2>{ending.title}</h2>
            <Type text={ending.text} />
            <p className="dim">Убийца: {g.killer.name} ({g.killer.role}). Мотив: {g.killer.motive}.</p>
            <p className="dim">Счёт: {ending.score} · улик: {clues.length} · подсказок: {hints}</p>
            <button className="big" onClick={() => downloadCard(g, ending, clues)}>Скачать карточку дела</button>
            <button className="big" onClick={start}>Новое дело</button>
          </section>
        )}
        {msg && playing && <p className="toast">{msg}</p>}
      </main>
    </div>
  )
}

function Office({ g, add, go, msg, setMsg }) {
  const [code, setCode] = useState('')
  const [seen, setSeen] = useState(false)
  const tryCode = () => {
    if (code === g.code) { add('Сейф открыт: письмо с угрозой, подписано инициалами «В.К.»… или нет?'); go('scene') }
    else setMsg('Сейф не открылся. Код — четыре цифры.')
  }
  return (
    <section>
      <h2>Кабинет</h2>
      <Type text="Кабинет Блэквуда. Сейф в стене, на столе недопитый виски. На стене разбитые часы." />
      <div className="polaroid victim"><Face id="victim" /><div><b>Артур Блэквуд, 58</b><br />Магнат. Найден мёртвым.<br /><span className="stampy">ДЕЛО №{g.code}</span></div></div>
      <div className="row">
        <button className="obj" onClick={() => { setSeen(true); add(`Часы остановились на ${g.time}`) }}>🕰 Осмотреть часы</button>
        <button className="obj" onClick={() => add('Виски: пил в одиночестве, второго бокала нет')}>🥃 Виски</button>
      </div>
      {seen && <p className="found">Стрелки замерли на {g.time}.</p>}
      <div className="lock">
        <input inputMode="numeric" maxLength={4} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="••••" />
        <button onClick={tryCode}>Открыть сейф</button>
      </div>
    </section>
  )
}

function Scene({ g, add, go, clues }) {
  const [p, setP] = useState({ x: '50%', y: '40%' })
  const [ord] = useState(() => [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5))
  const move = (e) => setP({ x: e.clientX + 'px', y: e.clientY + 'px' })
  const spots = [
    { k: 'hand', i: '🩸', t: 'Пятно крови', c: `Удар нанесён ${g.killer.hand === 'левша' ? 'левой' : 'правой'} рукой (убийца — ${g.killer.hand})`, key: true },
    { k: 'scent', i: '🧴', t: 'Шарф на кресле', c: `На шарфе запах: ${g.killer.scent}`, key: true },
    { k: 'w', i: '🪟', t: 'Окно', c: 'Окно закрыто изнутри: убийца был в доме' },
    { k: 'c', i: '🚬', t: 'Пепельница', c: 'Пепельница чистая. Блэквуд бросил курить' },
    { k: 'r', i: '🧶', t: 'Ковёр', c: 'На ковре следы дождя: убийца пришёл с улицы' },
  ]
  const got = spots.filter((s) => s.key && clues.includes(s.c)).length
  return (
    <section onPointerMove={move} onPointerDown={move}>
      {got < 2 && <div className="dark" style={{ '--x': p.x, '--y': p.y }} />}
      <h2>Место преступления</h2>
      <Type text="Свет выбило. Ищи улики фонариком: води мышью или пальцем. Нужны два главных следа." />
      <div className="grid">{ord.map((i) => spots[i]).map((s) => <button key={s.k} className={'obj ' + (clues.includes(s.c) ? 'used' : '')} onClick={() => add(s.c)}>{s.i} {s.t}</button>)}</div>
      <p className="dim">Ключевых улик: {got}/2</p>
      {got === 2 && <button className="big" onClick={() => go('quiz')}>В участок на допрос</button>}
    </section>
  )
}

function Quiz({ add, go, setTime }) {
  const [asked, setAsked] = useState({})
  const ask = (s, t) => {
    const k = s.id + t
    if (asked[k]) return
    setAsked({ ...asked, [k]: 1 }); setTime((x) => x - 15)
    add(t === 'a' ? `${s.name} (${s.role}): «${s.alibi}»` : `${s.name}: ${s.hand}, пахнет — ${s.scent}`)
  }
  const n = Object.keys(asked).length
  return (
    <section>
      <h2>Допрос</h2>
      <Type text="Четверо подозреваемых. Каждый вопрос стоит 15 секунд. Задай хотя бы четыре." />
      <div className="grid">{SUS.map((s) => (
        <div key={s.id} className="card polaroid">
          <Face id={s.id} /><b>{s.name}</b><small>{s.role}</small>
          <button disabled={asked[s.id + 'a']} onClick={() => ask(s, 'a')}>Где был?</button>
          <button disabled={asked[s.id + 'l']} onClick={() => ask(s, 'l')}>Осмотреть</button>
        </div>))}
      </div>
      <p className="dim">Вопросов: {n}/4</p>
      {n >= 4 && <button className="big" onClick={() => go('archive')}>В архив</button>}
    </section>
  )
}

function Archive({ g, add, go }) {
  const [v, setV] = useState('')
  const [open, setOpen] = useState(false)
  const check = () => { if (v.trim().toUpperCase() === g.word) { setOpen(true); SUS.forEach((s) => add(unconfirmed(s) ? `Архив: алиби ${s.name} НЕ подтверждено. Мотив: ${s.motive}` : `Архив: алиби ${s.name} подтверждено`)) } }
  const unconfirmed = (s) => s.id === g.killer.id || s.id === g.liar.id
  return (
    <section>
      <h2>Архив</h2>
      <Type text="Шкаф с делами заперт шифром. Каждая буква сдвинута на 3 вперёд. Расшифруй слово." />
      <div className="cipher">{enc(g.word)}</div>
      {!open ? (
        <div className="lock"><input value={v} onChange={(e) => setV(e.target.value)} placeholder="слово" /><button onClick={check}>Открыть</button></div>
      ) : (
        <>
          <ul className="log">{SUS.map((s) => <li key={s.id} className={unconfirmed(s) ? 'bad' : ''}>{s.name}: {unconfirmed(s) ? `алиби не подтверждено, мотив — ${s.motive}` : 'алиби подтверждено'}</li>)}</ul>
          <button className="big" onClick={() => go('court')}>В суд</button>
        </>
      )}
    </section>
  )
}

function Court({ clues, finish }) {
  return (
    <section>
      <h2>Суд</h2>
      <Type text="Зал заседаний. Все смотрят на тебя. Назови убийцу. Ошибёшься, и невиновный заплатит." />
      <ul className="evid">{clues.slice(-6).map((c) => <li key={c}>{c}</li>)}</ul>
      <div className="grid">{SUS.map((s) => <button key={s.id} className="obj mug" onClick={() => finish(s)}><Face id={s.id} /><span>⚖ Обвинить:<br />{s.name}</span></button>)}</div>
    </section>
  )
}

function downloadCard(g, e, clues) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350
  const x = c.getContext('2d')
  x.fillStyle = '#0a0a0a'; x.fillRect(0, 0, 1080, 1350)
  x.strokeStyle = '#999'; x.lineWidth = 1
  for (let i = 0; i < 180; i++) { const a = Math.random() * 1080, b = Math.random() * 1350; x.globalAlpha = 0.1 + Math.random() * 0.3; x.beginPath(); x.moveTo(a, b); x.lineTo(a - 20, b + 90); x.stroke() }
  x.globalAlpha = 1; x.strokeStyle = '#e8e6e1'; x.lineWidth = 6; x.strokeRect(40, 40, 1000, 1270)
  x.fillStyle = '#e8e6e1'; x.textAlign = 'center'
  x.font = 'italic 900 100px "Playfair Display", serif'; x.fillText('ДЕЛО БЛЭКВУДА', 540, 200)
  x.font = 'italic 900 380px "Playfair Display", serif'; x.fillText(e.ok || e.title === 'Дело остыло' ? e.rank : '✕', 540, 640)
  x.font = '64px "Special Elite", monospace'; x.fillText(e.title, 540, 800)
  x.font = '38px "Special Elite", monospace'
  x.fillText('Убийца: ' + g.killer.name, 540, 930)
  x.fillText('Мотив: ' + g.killer.motive, 540, 990)
  x.fillText(`Счёт: ${e.score}  ·  улик: ${clues.length}`, 540, 1050)
  x.fillStyle = '#8a8a86'; x.fillText('Сможешь лучше? Дело Блэквуда', 540, 1230)
  c.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'noir-case.png'; a.click() })
}

const S = { fill: 'none', stroke: '#e8e6e1', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
const CAP = { intro: '', office: 'Фото №1: кабинет жертвы', scene: 'Фото №2: место преступления', quiz: 'Фото №3: допросная', archive: 'Фото №4: архив управления', court: 'Фото №5: зал суда' }

function Face({ id }) {
  const hair = { vivian: <path d="M26 40Q24 76 36 78H64Q76 76 74 40Q50 4 26 40Z" fill="#444" />, lena: <path d="M28 42Q28 14 50 14Q72 14 72 42V58H66V38H34V58H28Z" fill="#444" /> }[id]
  const top = {
    hale: <g stroke="#111" fill="none" strokeWidth="2"><circle cx="43" cy="40" r="6" /><circle cx="57" cy="40" r="6" /><path d="M49 40h2" /></g>,
    sam: <g fill="#333"><ellipse cx="50" cy="28" rx="32" ry="6" /><path d="M36 28Q38 8 50 8Q62 8 64 28Z" /></g>,
    lena: <circle cx="68" cy="22" r="6" fill="#e8e6e1" />,
    vivian: <path d="M30 24Q50 4 70 24Q50 18 30 24Z" fill="#222" />,
    victim: <path d="M47 62L50 82L53 62Z" fill="#111" />,
  }[id]
  return (
    <svg className="face" viewBox="0 0 100 100" role="img" aria-label={'Фото: ' + id}>
      <rect width="100" height="100" fill="#666" />
      {hair}<path d="M12 100Q50 52 88 100Z" fill="#222" /><circle cx="50" cy="42" r="19" fill="#d4d2cc" />{top}
    </svg>
  )
}

function Art({ room }) {
  const L = (d, o) => <path d={d} {...S} {...o} />
  const A = {
    intro: <>
      {L('M60 30V240')}<circle cx="60" cy="30" r="12" fill="#e8e6e1" /><polygon points="60,40 10,240 110,240" fill="#fff" opacity=".1" />
      <path d="M150 240L158 125Q182 108 206 125L214 240Z" fill="#2a2a2a" {...S} />
      <circle cx="182" cy="98" r="14" fill="#cfcfcf" /><ellipse cx="182" cy="86" rx="28" ry="6" fill="#111" /><path d="M170 86Q172 66 182 66Q192 66 194 86Z" fill="#111" />
      {L('M196 106L214 112')}<circle cx="215" cy="112" r="3" fill="#fff" className="ember" />
      <ellipse cx="190" cy="242" rx="55" ry="6" fill="#000" opacity=".5" />
    </>,
    office: <>
      <rect x="20" y="30" width="90" height="110" {...S} />{[50, 70, 90, 110].map((y) => <line key={y} x1="20" y1={y} x2="110" y2={y} {...S} />)}
      <circle cx="230" cy="70" r="30" {...S} />{L('M230 70V50M230 70L246 78')}{L('M214 96L246 44', { strokeWidth: 3 })}
      <rect x="118" y="130" width="54" height="60" {...S} /><circle cx="145" cy="160" r="11" {...S} />{L('M145 160L152 153')}
      <rect x="10" y="190" width="280" height="14" fill="#e8e6e1" opacity=".25" {...S} />{L('M40 204V250M260 204V250')}
      {L('M215 190L200 150L225 128')}<polygon points="225,130 190,190 262,190" fill="#fff" opacity=".12" />
    </>,
    scene: <>
      {L('M10 225H290')}<circle cx="100" cy="190" r="14" {...S} strokeDasharray="5 4" />
      {L('M114 194L190 205L225 190M190 205L218 226M150 198L138 224M130 196L112 160', { strokeDasharray: '6 5' })}
      {L('M10 50L290 110M10 80L290 140', { strokeWidth: 7, strokeDasharray: '14 10', opacity: 0.5 })}
      {[[55, 205, '1'], [165, 175, '2'], [250, 215, '3']].map(([x, y, t]) => <g key={t}>{L(`M${x} ${y}l-12 20h24z`)}<text x={x} y={y + 17} fontSize="12" textAnchor="middle" fill="#e8e6e1">{t}</text></g>)}
    </>,
    quiz: <>
      {L('M150 0V50')}{L('M115 85Q150 40 185 85Z')}<polygon points="120,88 180,88 240,232 60,232" fill="#fff" opacity=".1" />
      <ellipse cx="150" cy="215" rx="95" ry="16" {...S} />{L('M70 215V250M230 215V250')}
      {L('M18 165V240M18 205H48V240')}{L('M282 165V240M282 205H252V240')}
      <rect x="200" y="20" width="90" height="60" {...S} />{L('M212 70L230 28M240 70L252 36')}
      <circle cx="120" cy="195" r="6" {...S} /><rect x="168" y="188" width="22" height="10" {...S} />
    </>,
    archive: <>
      {[30, 90, 150].map((y) => <g key={y}>{L(`M12 ${y + 52}H288`)}{Array.from({ length: 14 }, (_, i) => <rect key={i} x={18 + i * 19} y={y + 52 - (24 + (i * 7) % 20)} width="14" height={24 + (i * 7) % 20} {...S} />)}</g>)}
      {L('M10 20V240M290 20V240')}<text x="150" y="20" fontSize="12" textAnchor="middle" fill="#e8e6e1">ДЕЛА 1931–1947</text>
    </>,
    court: <>
      {L('M20 30V235M280 30V235M10 30H290')}{L('M150 60V205M95 205H205')}{L('M80 80H220')}
      {L('M80 80L60 135H100Z')}{L('M220 80L200 135H240Z')}<circle cx="150" cy="58" r="5" {...S} />
      <rect x="215" y="200" width="48" height="12" {...S} transform="rotate(-28 239 206)" /><rect x="110" y="215" width="80" height="16" {...S} />
    </>,
  }
  return (
    <figure className="art">
      <svg viewBox="0 0 300 260" role="img" aria-label={CAP[room] || 'Детектив под фонарём'}>{A[room]}</svg>
      {CAP[room] && <figcaption>{CAP[room]}</figcaption>}
    </figure>
  )
}

function Skyline() {
  const b = useMemo(() => { const a = []; let x = 0; while (x < 1400) { const w = 40 + Math.random() * 60, h = 60 + Math.random() * 160; a.push({ x, w, h, win: Array.from({ length: Math.floor((w * h) / 1000) }, () => ({ x: Math.random() * (w - 10), y: Math.random() * (h - 12), d: Math.random() * 7 })) }); x += w + 4 } return a }, [])
  return (
    <svg className="sky" viewBox="0 0 1400 240" preserveAspectRatio="xMidYMax slice" aria-hidden>
      {b.map((o, i) => <g key={i}><rect x={o.x} y={240 - o.h} width={o.w} height={o.h} fill="#111" />{o.win.map((w, j) => <rect key={j} className="win" x={o.x + w.x + 2} y={240 - o.h + w.y + 4} width="5" height="7" style={{ animationDelay: -w.d + 's' }} />)}</g>)}
    </svg>
  )
}
