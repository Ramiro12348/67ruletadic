import './style.css'

const blackNumbers = new Set([2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35])
const wheelOrder = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26]
const betTypes = [
  ['pleno', 'Pleno', '35 a 1'],
  ['semipleno', 'Semipleno', '17 a 1'],
  ['calle', 'Calle', '11 a 1'],
  ['cuadro', 'Cuadro', '8 a 1'],
  ['linea', 'Línea', '5 a 1'],
  ['docena', 'Docena', '2 a 1'],
  ['columna', 'Columna', '2 a 1'],
  ['negro', 'Negro', '1 a 1'],
  ['colorado', 'Rojo (colorado)', '1 a 1'],
  ['mayores', 'Mayores', '1 a 1'],
  ['menores', 'Menores', '1 a 1'],
  ['par', 'Par', '1 a 1'],
  ['impar', 'Impar', '1 a 1'],
  ['caballo-docena', 'Docena a caballo', '0,5 a 1'],
  ['caballo-columna', 'Columna a caballo', '0,5 a 1'],
]
const app = document.querySelector('#app')

const state = {
  players: [makePlayer('Jugador')],
  activePlayerId: null,
  round: 1,
  phase: 'betting',
  betType: 'pleno',
  target: 'pleno:0',
  stake: 5,
  history: [],
  lastResult: null,
  wheelRotation: 0,
  toast: '',
}
state.activePlayerId = state.players[0].id

function makePlayer(name) {
  return { id: crypto.randomUUID(), name, chips: 100, bets: [] }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character])
}

function numberColor(number) {
  if (number === 0) return 'green'
  return blackNumbers.has(number) ? 'black' : 'red'
}

function colorName(number) {
  if (number === 0) return 'verde'
  return numberColor(number) === 'black' ? 'negro' : 'rojo'
}

function resultDescription(number) {
  if (number === 0) return 'cero · sin color ni chance simple'
  return `${colorName(number)} · ${number % 2 === 0 ? 'par' : 'impar'} · ${number <= 18 ? 'menor' : 'mayor'}`
}

function makeTarget(type, label, numbers, payout) {
  return { id: `${type}:${numbers.join('-')}`, label, numbers, payout, type }
}

function getTargets(type) {
  const targets = []
  if (type === 'pleno') {
    for (let number = 0; number <= 36; number += 1) targets.push(makeTarget(type, `Número ${number}`, [number], 35))
  } else if (type === 'semipleno') {
    for (let number = 1; number <= 36; number += 1) {
      const row = Math.floor((number - 1) / 3)
      const column = (number - 1) % 3
      for (const neighbor of [number + 1, number + 3]) {
        if (neighbor <= 36 && (neighbor === number + 1 ? Math.floor((neighbor - 1) / 3) === row : (neighbor - 1) % 3 === column)) {
          targets.push(makeTarget(type, `${number} y ${neighbor}`, [number, neighbor], 17))
        }
      }
    }
    for (const number of [1, 2, 3]) targets.push(makeTarget(type, `0 y ${number}`, [0, number], 17))
  } else if (type === 'calle') {
    for (let first = 1; first <= 36; first += 3) targets.push(makeTarget(type, `${first}, ${first + 1} y ${first + 2}`, [first, first + 1, first + 2], 11))
    targets.push(makeTarget(type, '0, 1 y 2', [0, 1, 2], 11), makeTarget(type, '0, 2 y 3', [0, 2, 3], 11))
  } else if (type === 'cuadro') {
    for (let row = 0; row < 11; row += 1) {
      for (let column = 0; column < 2; column += 1) {
        const first = row * 3 + column + 1
        targets.push(makeTarget(type, `${first}, ${first + 1}, ${first + 3} y ${first + 4}`, [first, first + 1, first + 3, first + 4], 8))
      }
    }
    targets.push(makeTarget(type, '0, 1, 2 y 3', [0, 1, 2, 3], 8))
  } else if (type === 'linea') {
    for (let first = 1; first <= 31; first += 6) {
      targets.push(makeTarget(type, `${first} a ${first + 5}`, Array.from({ length: 6 }, (_, index) => first + index), 5))
    }
  } else if (type === 'docena') {
    for (let first = 1; first <= 25; first += 12) targets.push(makeTarget(type, `${first} a ${first + 11}`, Array.from({ length: 12 }, (_, index) => first + index), 2))
  } else if (type === 'columna') {
    for (let column = 1; column <= 3; column += 1) targets.push(makeTarget(type, `Columna ${column}`, Array.from({ length: 12 }, (_, index) => column + index * 3), 2))
  } else if (type === 'negro') {
    targets.push(makeTarget(type, 'Negro', [...blackNumbers], 1))
  } else if (type === 'colorado') {
    targets.push(makeTarget(type, 'Rojo (colorado)', Array.from({ length: 36 }, (_, index) => index + 1).filter((number) => !blackNumbers.has(number)), 1))
  } else if (type === 'mayores') {
    targets.push(makeTarget(type, 'Mayores · 19 a 36', Array.from({ length: 18 }, (_, index) => index + 19), 1))
  } else if (type === 'menores') {
    targets.push(makeTarget(type, 'Menores · 1 a 18', Array.from({ length: 18 }, (_, index) => index + 1), 1))
  } else if (type === 'par' || type === 'impar') {
    const even = type === 'par'
    targets.push(makeTarget(type, even ? 'Pares' : 'Impares', Array.from({ length: 36 }, (_, index) => index + 1).filter((number) => (number % 2 === 0) === even), 1))
  } else if (type === 'caballo-docena') {
    for (const first of [1, 13]) {
      const firstGroup = Array.from({ length: 12 }, (_, index) => first + index)
      const secondGroup = Array.from({ length: 12 }, (_, index) => first + 12 + index)
      targets.push(makeTarget(type, `Docenas ${first === 1 ? '1 y 2' : '2 y 3'}`, [...firstGroup, ...secondGroup], 0.5))
    }
  } else if (type === 'caballo-columna') {
    for (let column = 1; column <= 2; column += 1) {
      const firstColumn = Array.from({ length: 12 }, (_, index) => column + index * 3)
      const secondColumn = Array.from({ length: 12 }, (_, index) => column + 1 + index * 3)
      targets.push(makeTarget(type, `Columnas ${column} y ${column + 1}`, [...firstColumn, ...secondColumn], 0.5))
    }
  }
  return targets
}

function activePlayer() {
  return state.players.find((player) => player.id === state.activePlayerId)
}

function canBet() {
  return state.phase === 'betting'
}

function wheelSvg() {
  const center = 180
  const radius = 168
  const step = 360 / wheelOrder.length
  const slices = wheelOrder.map((number, index) => {
    const start = (-90 - step / 2 + index * step) * Math.PI / 180
    const end = start + step * Math.PI / 180
    const x1 = center + radius * Math.cos(start)
    const y1 = center + radius * Math.sin(start)
    const x2 = center + radius * Math.cos(end)
    const y2 = center + radius * Math.sin(end)
    const angle = (-90 + index * step) * Math.PI / 180
    const labelX = center + 137 * Math.cos(angle)
    const labelY = center + 137 * Math.sin(angle)
    return `<path class="wheel-sector ${numberColor(number)}" d="M ${center} ${center} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z"/><text class="wheel-number" x="${labelX.toFixed(2)}" y="${labelY.toFixed(2)}">${number}</text>`
  }).join('')
  return `<svg viewBox="0 0 360 360" aria-label="Ruleta con números del 0 al 36">${slices}<circle class="wheel-hub" cx="180" cy="180" r="47"/><text class="hub-label" x="180" y="176">RULETA</text><text class="hub-small" x="180" y="197">CLUB</text></svg>`
}

function boardHtml() {
  const numbers = [0, ...Array.from({ length: 36 }, (_, index) => index + 1)]
  return `<div class="number-board" aria-label="Tapete de números"><div class="felt-zero"><button class="felt-number green" data-board-number="0" aria-label="Apostar al pleno cero" ${!canBet() ? 'disabled' : ''}>0</button></div><div class="felt-grid">${numbers.slice(1).map((number) => `<button class="felt-number ${numberColor(number)}${state.lastResult === number && state.phase === 'result' ? ' last-result' : ''}" data-board-number="${number}" aria-label="Apostar al pleno ${number}, ${colorName(number)}" ${!canBet() ? 'disabled' : ''}>${number}</button>`).join('')}</div></div>`
}

function render() {
  const player = activePlayer()
  const targets = getTargets(state.betType)
  if (!targets.some((target) => target.id === state.target)) state.target = targets[0]?.id ?? ''
  const chosenTarget = targets.find((target) => target.id === state.target)
  const betOptions = betTypes.map(([id, label, payout]) => `<option value="${id}" ${state.betType === id ? 'selected' : ''}>${label} · ${payout}</option>`).join('')
  const targetOptions = targets.map((target) => `<option value="${target.id}" ${target.id === state.target ? 'selected' : ''}>${escapeHtml(target.label)}</option>`).join('')
  const playersHtml = state.players.map((entry) => `<div class="player-row active"><div class="avatar">${escapeHtml(entry.name.trim().charAt(0).toUpperCase() || 'J')}</div><div class="player-info"><input class="player-name" data-player-name="${entry.id}" aria-label="Tu nombre" value="${escapeHtml(entry.name)}" ${state.phase === 'spinning' ? 'disabled' : ''}><span class="player-status now">En juego</span></div><strong class="player-chips">${entry.chips}<small> fichas</small></strong></div>`).join('')
  const betsHtml = player?.bets.length ? player.bets.map((bet) => `<div class="bet-row"><span class="bet-chip">${bet.stake}</span><div><strong>${escapeHtml(bet.label)}</strong><small>${bet.numbers.join(', ')} · ${bet.payout.toLocaleString('es-AR')} a 1</small></div></div>`).join('') : '<p class="empty-bets">Todavía no hay fichas en la mesa.</p>'
  const historyHtml = state.history.length ? state.history.map((item) => `<div class="history-item"><span class="history-number ${numberColor(item.number)}">${item.number}</span><div><strong>${escapeHtml(item.winnerText || 'Sin ganadores')}</strong><small>${escapeHtml(resultDescription(item.number))}</small></div></div>`).join('') : '<p class="history-empty">Las últimas jugadas aparecerán acá.</p>'
  const resultHtml = state.phase === 'result' && state.lastResult !== null
    ? `<div class="result-callout"><span class="result-ball ${numberColor(state.lastResult)}">${state.lastResult}</span><div><small>Salió el</small><strong>${state.lastResult} · ${escapeHtml(resultDescription(state.lastResult))}</strong><p>${escapeHtml(state.toast)}</p></div></div>`
    : ''
  const notice = state.phase === 'betting'
    ? (player?.bets.length ? 'Apuestas listas para cerrar' : 'Hagan juego, señores')
    : state.phase === 'locked' ? 'No va más' : state.phase === 'spinning' ? 'La bolilla está girando…' : `Ronda ${state.round} finalizada`

  app.innerHTML = `
    <header class="topbar">
      <a class="brand" href="#" aria-label="Ruleta Club, inicio"><span class="brand-mark">R</span><span>R<span class="brand-light">uleta</span><small>CLUB DE MESA</small></span></a>
      <div class="topbar-meta"><span class="live-dot"></span> PARTIDA LOCAL <span class="meta-divider"></span> RONDA ${state.round.toString().padStart(2, '0')}</div>
      <button class="text-button" data-action="rules">Reglas <span aria-hidden="true">↗</span></button>
    </header>

    <main class="page-shell">
      <section class="intro"><div><p class="eyebrow">RULETA EN SOLITARIO · 1 JUGADOR</p><h1>La suerte está<br><em>en tus manos.</em></h1><p class="intro-copy">Elige tu apuesta, gira la ruleta y comprueba tu suerte.</p></div><div class="round-pill"><span class="phase-dot ${state.phase}"></span><span>${notice}</span></div></section>

      <section class="game-layout" aria-label="Mesa de juego">
        <div class="left-column">
          <section class="wheel-card card">
            <div class="card-heading"><div><p class="eyebrow">LA RULETA</p><h2>Gira la suerte</h2></div><span class="mini-tag">0—36</span></div>
            <div class="wheel-stage"><div class="wheel-pointer" aria-hidden="true"></div><div id="wheel" class="wheel-spin" style="transform: rotate(${state.wheelRotation}deg)">${wheelSvg()}</div><div class="wheel-shadow"></div></div>
            ${resultHtml}
            <div class="wheel-actions">
              ${state.phase === 'betting' ? `<button class="button-primary full-button" data-action="close-bets" ${!player?.bets.length ? 'disabled' : ''}>No va más <span aria-hidden="true">✦</span></button>` : ''}
              ${state.phase === 'locked' ? '<button class="button-primary full-button" data-action="spin">Girar la ruleta <span aria-hidden="true">✦</span></button>' : ''}
              ${state.phase === 'spinning' ? '<button class="button-primary full-button" disabled>La bolilla está girando…</button>' : ''}
              ${state.phase === 'result' ? '<button class="button-primary full-button" data-action="new-round">Jugar otra ronda <span aria-hidden="true">↻</span></button>' : ''}
            </div>
          </section>
          <section class="history-card card"><div class="card-heading"><div><p class="eyebrow">JUGADAS RECIENTES</p><h2>Últimos resultados</h2></div><span class="history-count">${state.history.length} / 8</span></div><div class="history-list">${historyHtml}</div></section>
        </div>

        <div class="center-column">
          <section class="felt-card card"><div class="card-heading"><div><p class="eyebrow">EL TAPETE</p><h2>Toca para apostar</h2></div><span class="felt-legend"><i></i> Rojo <i></i> Negro <i></i> Cero</span></div>${boardHtml()}<div class="felt-footer"><span>Toca un número para apostar al pleno. Elige otro tipo abajo.</span><span>0—36</span></div></section>
          <section class="bet-card card"><div class="card-heading"><div><p class="eyebrow">HAZ TU JUGADA</p><h2>Apuestas de ${escapeHtml(player?.name || 'Jugador')}</h2></div><span class="chip-balance">${player?.chips ?? 0} fichas</span></div>
            <div class="bet-form"><label class="field-label" for="bet-type">Tipo de apuesta</label><select id="bet-type" class="form-control" ${!canBet() ? 'disabled' : ''}>${betOptions}</select>
              <div class="target-row"><div class="target-field"><label class="field-label" for="bet-target">${state.betType === 'pleno' ? 'Número elegido' : 'Zona del tapete'}</label><select id="bet-target" class="form-control" ${!canBet() ? 'disabled' : ''}>${targetOptions}</select></div><div class="stake-field"><label class="field-label" for="stake">Fichas</label><select id="stake" class="form-control" ${!canBet() ? 'disabled' : ''}><option value="1" ${state.stake === 1 ? 'selected' : ''}>1</option><option value="5" ${state.stake === 5 ? 'selected' : ''}>5</option><option value="10" ${state.stake === 10 ? 'selected' : ''}>10</option><option value="25" ${state.stake === 25 ? 'selected' : ''}>25</option><option value="50" ${state.stake === 50 ? 'selected' : ''}>50</option></select></div></div>
              <p class="quick-color-label">Apuesta rápida de color · paga 1 a 1</p><div class="quick-color-bets"><button class="quick-color-button black-bet" data-color-bet="negro" aria-label="Apostar ${state.stake} fichas al negro" ${!canBet() || player.chips < state.stake ? 'disabled' : ''}><span class="color-swatch"></span><span>Negro</span><strong>${state.stake}</strong></button><button class="quick-color-button red-bet" data-color-bet="colorado" aria-label="Apostar ${state.stake} fichas al rojo" ${!canBet() || player.chips < state.stake ? 'disabled' : ''}><span class="color-swatch"></span><span>Rojo</span><strong>${state.stake}</strong></button></div>
              <div class="payout-note"><span>Premio si aciertas</span><strong>${chosenTarget ? `${chosenTarget.payout.toLocaleString('es-AR')} : 1` : '—'}</strong></div>
              <button class="place-button" data-action="place-bet" ${!canBet() || !chosenTarget || player.chips < state.stake ? 'disabled' : ''}>Colocar ficha <span aria-hidden="true">＋</span></button>
              ${!player?.bets.length ? '<p class="form-hint">Coloca una o más fichas antes de cerrar las apuestas.</p>' : ''}
            </div>
          </section>
        </div>

        <aside class="right-column">
          <section class="players-card card"><div class="card-heading"><div><p class="eyebrow">TU PARTIDA</p><h2>Saldo de fichas</h2></div><span class="player-count">1 jugador</span></div><div class="players-list">${playersHtml}</div><p class="sidebar-note">Comienzas con 100 fichas. El saldo se conserva durante esta sesión.</p></section>
          <section class="bets-card card"><div class="card-heading"><div><p class="eyebrow">TUS FICHAS</p><h2>${escapeHtml(player?.name || 'Jugador')}</h2></div><span class="bet-count">${player?.bets.length ?? 0}</span></div><div class="bets-list">${betsHtml}</div></section>
          <div class="rule-tip"><span class="tip-icon">✦</span><p><strong>¿Sabías que?</strong> El cero no tiene color y hace perder las chances simples, docenas y columnas.</p></div>
        </aside>
      </section>
      <footer class="site-footer"><span>RULETA CLUB · JUEGO FAMILIAR</span><span>Se juega con fichas, sin dinero real.</span><button data-action="rules">Ver reglas completas</button></footer>
    </main>
    <dialog id="rules-dialog" class="rules-dialog"><div class="dialog-header"><div><p class="eyebrow">ANTES DE EMPEZAR</p><h2>Reglas de la mesa</h2></div><button class="close-dialog" data-action="close-rules" aria-label="Cerrar reglas">×</button></div><div class="rules-content"><p>Esta adaptación se juega en solitario: coloca una o más apuestas, pulsa <strong>«No va más»</strong> y gira la ruleta.</p><h3>Apuestas y premios</h3><ul><li>Pleno: 35 veces la apuesta.</li><li>Semipleno: 17; calle: 11; cuadro: 8; línea: 5 veces.</li><li>Docena y columna: 2 veces.</li><li>Negro, rojo (colorado), mayores, menores, par e impar: duplican la apuesta.</li><li>Docena y columna a caballo: cobran la mitad de lo apostado.</li></ul><p>Además del premio, el jugador recupera su apuesta. Los números negros, rojos (colorados) y la clasificación menor (1–18) o mayor (19–36) siguen el tapete. El cero no tiene color ni pertenece a las chances simples.</p><h3>Jugadas al cero</h3><p>Se puede apostar al cero pleno, a semipleno con 1, 2 o 3; a cuadro con 0, 1, 2 y 3; y a calle (0, 1, 2) o (0, 2, 3). Si sale cero, ganan las apuestas que lo incluyen; docenas, columnas y chances simples pierden.</p><p class="rules-source">Adaptación digital del reglamento de Ruleta Club. Las fichas son puntos de juego, no dinero.</p></div></dialog>
    <div class="toast" role="status" aria-live="polite">${escapeHtml(state.toast)}</div>
  `
  document.querySelector('#wheel').style.transform = `rotate(${state.wheelRotation}deg)`
}

function setToast(message) {
  state.toast = message
}

function placeBet() {
  const player = activePlayer()
  const target = getTargets(state.betType).find((entry) => entry.id === state.target)
  if (!player || !target || !canBet()) return
  if (player.chips < state.stake) {
    setToast('No tienes fichas suficientes para esa apuesta.')
    render()
    return
  }
  player.chips -= state.stake
  player.bets.push({ ...target, stake: state.stake, id: crypto.randomUUID() })
  setToast(`${state.stake} fichas en ${target.label}.`)
  render()
}

function closeBets() {
  if (!activePlayer()?.bets.length) return
  state.phase = 'locked'
  setToast('No va más. ¡A girar!')
  render()
}

function randomNumber(max) {
  const values = new Uint32Array(1)
  crypto.getRandomValues(values)
  return Math.floor((values[0] / (0xFFFFFFFF + 1)) * max)
}

function spinWheel() {
  if (state.phase !== 'locked') return
  const number = randomNumber(37)
  const index = wheelOrder.indexOf(number)
  const step = 360 / wheelOrder.length
  const desired = (360 - index * step) % 360
  const current = ((state.wheelRotation % 360) + 360) % 360
  const delta = (desired - current + 360) % 360
  const finalRotation = state.wheelRotation + 360 * 7 + delta
  state.lastResult = number
  state.phase = 'spinning'
  setToast('La bolilla está girando…')
  render()
  requestAnimationFrame(() => {
    state.wheelRotation = finalRotation
    const wheel = document.querySelector('#wheel')
    if (wheel) wheel.style.transform = `rotate(${state.wheelRotation}deg)`
  })
  window.setTimeout(() => settleRound(number), 4900)
}

function settleRound(number) {
  const winners = []
  for (const player of state.players) {
    let won = false
    for (const bet of player.bets) {
      if (bet.numbers.includes(number)) {
        player.chips += bet.stake * (bet.payout + 1)
        won = true
      }
    }
    if (won) winners.push(player.name)
  }
  const winnerText = winners.length ? `${winners.length > 1 ? 'Ganaron' : 'Ganó'} ${winners.join(', ')}` : 'Sin ganadores'
  state.history.unshift({ number, winnerText })
  state.history = state.history.slice(0, 8)
  state.phase = 'result'
  setToast(winners.length ? `${winnerText}. Se devolvió la apuesta más el premio.` : 'Esta vez no hubo apuestas ganadoras.')
  render()
}

function nextRound() {
  state.round += 1
  state.phase = 'betting'
  state.lastResult = null
  state.players.forEach((player) => { player.bets = [] })
  setToast('Nueva ronda. Hagan juego, señores.')
  render()
}

app.addEventListener('click', (event) => {
  const colorBet = event.target.closest('[data-color-bet]')
  if (colorBet && canBet()) {
    state.betType = colorBet.dataset.colorBet
    state.target = getTargets(state.betType)[0]?.id || ''
    placeBet()
    return
  }
  const boardNumber = event.target.closest('[data-board-number]')
  if (boardNumber && canBet()) {
    state.betType = 'pleno'
    state.target = `pleno:${boardNumber.dataset.boardNumber}`
    placeBet()
    return
  }
  const button = event.target.closest('[data-action]')
  if (!button) return
  const action = button.dataset.action
  if (action === 'place-bet') placeBet()
  else if (action === 'close-bets') closeBets()
  else if (action === 'spin') spinWheel()
  else if (action === 'new-round') nextRound()
  else if (action === 'rules') document.querySelector('#rules-dialog').showModal()
  else if (action === 'close-rules') document.querySelector('#rules-dialog').close()
})

app.addEventListener('change', (event) => {
  const { target } = event
  if (target.id === 'bet-type') {
    state.betType = target.value
    state.target = getTargets(state.betType)[0]?.id || ''
    render()
  } else if (target.id === 'bet-target') {
    state.target = target.value
    render()
  } else if (target.id === 'stake') {
    state.stake = Number(target.value)
    render()
  } else if (target.matches('[data-player-name]')) {
    const player = state.players.find((entry) => entry.id === target.dataset.playerName)
    if (player) player.name = target.value.trim() || 'Jugador'
    render()
  }
})

app.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && event.target.closest('#rules-dialog')) document.querySelector('#rules-dialog').close()
})

render()
