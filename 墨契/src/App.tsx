import { useEffect, useRef, useState } from 'react'
import './App.css'
import {
  CARDS, ITEMS, SIGILS, STAGES, advanceStage, createBattle, createGame,
  enemyDrawAndPlay, getPower, makeBoardCard, makeRewardChoices, makeRewardItem,
  nextPlayerTurn, recycleCard, resolveCombat, sacrificeRewards,
} from './game'
import type { BoardCard, CardDef, GameState } from './game'

function CardArt({ kind }: { kind: string }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg className="card-art" viewBox="0 0 100 82" aria-hidden="true">
      <path d="M8 70 Q50 60 92 70" {...common} opacity=".25" />
      {kind === 'rat' && <g {...common}><ellipse cx="48" cy="47" rx="24" ry="15" /><circle cx="70" cy="39" r="11" /><circle cx="69" cy="27" r="6" /><path d="M25 47 Q4 36 14 25 Q25 16 26 29 M39 61v7 M57 59v8" /><circle cx="74" cy="38" r="1.5" fill="currentColor" /></g>}
      {kind === 'wolf' && <g {...common}><path d="M24 26 L38 34 L53 27 L73 18 L69 48 L58 65 L36 61 L25 45 Z" /><path d="M34 42l10 3 M57 39l9-5 M45 52l8 3-5 5" /><path d="M30 25l-5-13 15 18 M66 23l11-11-3 20" /></g>}
      {kind === 'pup' && <g {...common}><path d="M31 41l9-17 10 10 14-9 9 20-9 20H39L27 55Z" /><path d="M39 46h2 M60 44h2 M45 55l8 1-4 5" /><path d="M22 20q7-8 12 0q-5 8-12 0 M72 61q7-8 12 0q-5 8-12 0" /></g>}
      {kind === 'crow' && <g {...common}><path d="M49 50Q25 14 9 30q16 4 26 28 M51 50Q72 13 91 26Q73 34 64 56" /><path d="M48 38q14-12 22 0l-9 5 12 7-20 2-8 17 M45 40l-13-8" /><circle cx="58" cy="37" r="1.5" fill="currentColor" /></g>}
      {kind === 'tortoise' && <g {...common}><path d="M23 54Q23 23 52 22q28 2 29 32Z" /><path d="M33 51l8-20 20 1 10 19 M41 31l20 20 M61 32L41 52 M17 55h70 M31 55v10 M70 55v10 M82 46l12-5-3 12-10 2" /></g>}
      {kind === 'moth' && <g {...common}><path d="M48 39Q30 10 13 21q0 28 30 40 M53 39Q70 10 88 21q0 28-31 40" /><path d="M50 29v37 M44 26l6 5 7-6 M27 30l12 9-9 9 M74 29L62 39l10 9" /><circle cx="50" cy="28" r="4" /></g>}
      {kind === 'elk' && <g {...common}><path d="M37 37l8-9h15l8 12-7 26H43l-10-16Z" /><path d="M42 30Q23 24 27 8 M31 22L18 16 M34 17l-2-11 M59 29Q79 22 75 7 M70 20l13-8 M67 15l2-10 M43 47h3 M59 46h3 M47 57h9" /></g>}
      {kind === 'adder' && <g {...common}><path d="M45 68Q21 57 37 44q20-12 5-25 M55 68q24-11 8-24Q43 32 59 19" /><path d="M34 20l8-8 8 8-8 12Z M51 19l8-8 8 9-9 11Z" /><circle cx="40" cy="19" r="1" fill="currentColor" /><circle cx="60" cy="18" r="1" fill="currentColor" /></g>}
      {kind === 'idol' && <g {...common}><path d="M37 70h30 M41 65h22l-3-34H44Z M50 30V15" /><path d="M50 5q10 11 0 17Q40 15 50 5Z" /><path d="M44 42q6 8 12 0 M45 53h12" /><path d="M23 64V44 M18 44h10 M77 64V44 M72 44h10" /></g>}
      {kind === 'fox' && <g {...common}><path d="M22 22l23 12 27-15-4 32-19 17-22-15Z" /><path d="M30 43l12 3 M54 44l11-5 M39 54l12 1-6 7 M25 27l15 28 M67 26L49 62" /><path d="M20 60l-9 7 M73 59l14 5" /></g>}
      {kind === 'colossus' && <g {...common}><path d="M30 70l3-37-8-8 11-14h32l10 14-9 9 5 36Z" /><path d="M36 12l-3 19h39l-4-19 M42 39h19v22H42Z M44 49h15 M22 35L11 55l12 9 M79 34l12 20-12 10" /><circle cx="45" cy="24" r="2" fill="currentColor" /><circle cx="60" cy="24" r="2" fill="currentColor" /></g>}
    </svg>
  )
}

function Cost({ card }: { card: CardDef }) {
  if (card.costType === 'blood') {
    return <span className="cost blood-cost" title={card.cost ? `需要献祭 ${card.cost} 张友方牌` : '无需献祭'}>{card.cost === 0 ? '○' : Array(card.cost).fill('◆').join('')}</span>
  }
  return <span className="cost bone-cost" title={`需要 ${card.cost} 根骨头`}>⋔ {card.cost}</span>
}

function CardView({ card, boardCard, power, selected, marked, onClick, small = false }: {
  card: CardDef
  boardCard?: BoardCard
  power?: number
  selected?: boolean
  marked?: boolean
  onClick?: () => void
  small?: boolean
}) {
  return (
    <button className={`game-card ${selected ? 'selected' : ''} ${marked ? 'marked' : ''} ${small ? 'small' : ''}`} onClick={onClick}>
      <span className="card-top"><span className="card-name">{card.name}</span><Cost card={card} /></span>
      <span className="art-wrap"><CardArt kind={card.art} />{card.sigil && <span className="sigil" title={SIGILS[card.sigil].description}>{SIGILS[card.sigil].icon}</span>}</span>
      <span className="card-bottom"><b>{power ?? card.power}</b><span className="card-epithet">{card.epithet}</span><b className="health">{boardCard?.health ?? card.health}</b></span>
    </button>
  )
}

function Dealer({ speaking, label }: { speaking: boolean; label: string }) {
  return (
    <div className={`dealer-portrait ${speaking ? 'speaking' : ''}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path d="M17 91Q12 48 31 28L50 8l20 20q18 22 13 63Z" fill="#111310" stroke="#676653" strokeWidth="2" />
        <path d="M27 45Q50 27 75 45L65 76H35Z" fill="#d0c39c" opacity=".85" />
        <path d="M31 48l15 3-12 5 M69 48l-15 3 12 5" fill="none" stroke="#171813" strokeWidth="5" strokeLinecap="round" />
        <path d="M43 69q7 5 15-1" fill="none" stroke="#4b4236" strokeWidth="2" />
        <path d="M50 8v20 M22 30l12 12 M78 30L66 42" stroke="#77745c" strokeWidth="2" />
      </svg>
      <span>{label}</span>
    </div>
  )
}

const introSteps = [
  { n: '01', title: '以血落牌', text: '选牌 → 点己方牌献祭 → 点空位召唤。献祭烬鼠会立刻回赠一张牌。' },
  { n: '02', title: '卡手就熔', text: '打不出去的牌点「熔」弃掉，换 1 根骨头并重抽一张，每回合一次。' },
  { n: '03', title: '凑成连招', text: '烛辉、同契、燃墨、髓契互相咬合；每压垮一次天平就带一件东西进下一场。' },
]

function initialGame(): GameState {
  const hash = typeof window === 'undefined' ? '' : window.location.hash
  if (hash === '#reward') {
    const seed = createGame()
    return {
      ...seed,
      phase: 'reward',
      winner: 'player',
      rewardChoices: makeRewardChoices(),
      rewardItem: makeRewardItem(),
      message: '天平倾向了你。对方把三张残牌与一件旧物推到你面前。',
    }
  }
  if (hash === '#final') return createBattle(2)
  return createGame()
}

export default function App() {
  const [game, setGame] = useState<GameState>(initialGame)
  const gameRef = useRef(game)
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [sacrifices, setSacrifices] = useState<number[]>([])
  const [itemTarget, setItemTarget] = useState<string | null>(null)
  const [inspect, setInspect] = useState('cinderRat')
  const [intro, setIntro] = useState(true)
  const [help, setHelp] = useState(false)
  const [sound, setSound] = useState(true)

  const commit = (next: GameState) => {
    gameRef.current = next
    setGame(next)
  }

  const tone = (kind: 'play' | 'hit' | 'draw' | 'win') => {
    if (!sound) return
    try {
      const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      const ctx = new AudioCtx()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      const notes = { play: [130, 0.13], hit: [72, 0.18], draw: [240, 0.08], win: [330, 0.5] }
      osc.type = kind === 'hit' ? 'sawtooth' : 'triangle'
      osc.frequency.setValueAtTime(notes[kind][0], ctx.currentTime)
      if (kind === 'win') osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.45)
      gain.gain.setValueAtTime(0.055, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + notes[kind][1])
      osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + notes[kind][1])
      osc.onended = () => ctx.close()
    } catch { /* Audio is optional. */ }
  }

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const clearSelection = () => { setSelected(null); setSacrifices([]); setItemTarget(null) }
  const selectedDef = selected === null ? null : CARDS[game.hand[selected]]

  const chooseCard = (index: number) => {
    if (game.phase !== 'player') return
    if (itemTarget) { commit({ ...game, message: `「${ITEMS[itemTarget].name}」正在等待目标。点一张己方牌，或取消道具。` }); return }
    if (!game.hasDrawn) { commit({ ...game, message: '先从牌堆抽牌，或拿取两根骨头。' }); return }
    setInspect(game.hand[index])
    if (selected === index) { clearSelection(); return }
    setSelected(index)
    setSacrifices([])
    const def = CARDS[game.hand[index]]
    const text = def.costType === 'blood'
      ? def.cost === 0 ? `「${def.name}」无需献祭，选择一个空位。` : `选择 ${def.cost} 张友方牌献祭，再选择空位。`
      : `「${def.name}」需要 ${def.cost} 根骨头。`
    commit({ ...game, message: text })
  }

  const clickPlayerSlot = (lane: number) => {
    if (game.phase !== 'player') return
    const occupant = game.player[lane]
    if (occupant) setInspect(occupant.cardId)
    if (itemTarget) {
      const itemIndex = game.items.indexOf(itemTarget)
      if (itemIndex < 0) { setItemTarget(null); return }
      if (!occupant) { commit({ ...game, message: '请点一张已经上场的友方卡牌。' }); return }
      const next: GameState = {
        ...game,
        items: game.items.filter((_, i) => i !== itemIndex),
        player: [...game.player],
        log: [`你用蜡封加固了 ${CARDS[occupant.cardId].name}。`, ...game.log].slice(0, 8),
      }
      next.player[lane] = {
        ...occupant,
        health: occupant.health + 1,
        powerBonus: (occupant.powerBonus ?? 0) + 1,
      }
      next.message = `「${CARDS[occupant.cardId].name}」得到 +1 攻击 / +1 生命。`
      commit(next)
      setItemTarget(null)
      tone('play')
      return
    }
    if (selected === null || !selectedDef) return
    if (!game.hasDrawn) return

    if (occupant && selectedDef.costType === 'blood' && selectedDef.cost > 0) {
      const nextSac = sacrifices.includes(lane) ? sacrifices.filter(i => i !== lane) : [...sacrifices, lane]
      if (nextSac.length > selectedDef.cost) {
        commit({ ...game, message: `只需要 ${selectedDef.cost} 份血契。再点已选卡牌可取消。` })
        return
      }
      setSacrifices(nextSac)
      tone('draw')
      commit({ ...game, message: `已选 ${nextSac.length} / ${selectedDef.cost} 份血契。` })
      return
    }
    if (occupant) return
    if (selectedDef.costType === 'blood' && sacrifices.length !== selectedDef.cost) {
      commit({ ...game, message: `还需要献祭 ${selectedDef.cost - sacrifices.length} 张友方牌。` })
      return
    }
    if (selectedDef.costType === 'bones' && game.bones < selectedDef.cost) {
      commit({ ...game, message: `骨头不够。献祭或卡牌死亡都能留下骨头。` })
      return
    }

    const next: GameState = {
      ...game,
      hand: game.hand.filter((_, i) => i !== selected),
      deck: [...game.deck],
      player: [...game.player],
      log: [...game.log],
      summons: game.summons + 1,
    }
    if (selectedDef.costType === 'bones') next.bones -= selectedDef.cost
    let comboNote = ''
    if (sacrifices.length) {
      const offered = sacrifices.map(i => game.player[i]!.cardId)
      sacrifices.forEach(i => { next.player[i] = null })
      const rewards = sacrificeRewards(offered)
      next.bones += rewards.bones
      next.sacrifices += sacrifices.length
      const drawnNames: string[] = []
      for (let k = 0; k < rewards.cards && next.deck.length && next.hand.length < 7; k++) {
        const id = next.deck.shift()!
        next.hand.push(id)
        drawnNames.push(CARDS[id].name)
      }
      if (drawnNames.length) comboNote = ` 献祭回赠了 ${drawnNames.join('、')}。`
      next.log = [
        `你献祭了 ${sacrifices.length} 张卡牌，得到 ${rewards.bones} 根骨头${drawnNames.length ? `，燃墨回赠 ${drawnNames.join('、')}` : ''}。`,
        ...next.log,
      ]
    }
    next.player[lane] = makeBoardCard(selectedDef.id)
    if (selectedDef.sigil === 'harvest') next.bones += 1
    next.log = [`你将 ${selectedDef.name} 放在第 ${lane + 1} 条契线上。`, ...next.log].slice(0, 8)
    next.message = `「${selectedDef.name}」已经落牌。${comboNote}你可以继续出牌，或结束回合。`
    commit(next)
    clearSelection()
    tone('play')
  }

  const draw = (kind: 'card' | 'bones') => {
    if (game.phase !== 'player' || game.hasDrawn) return
    if (kind === 'card') {
      if (!game.deck.length || game.hand.length >= 7) return
      const next = { ...game, deck: [...game.deck], hand: [...game.hand], log: [...game.log], hasDrawn: true }
      const id = next.deck.shift()!
      next.hand.push(id)
      next.message = `你抽到了「${CARDS[id].name}」。`
      next.log = [`你从牌堆抽到了 ${CARDS[id].name}。`, ...next.log].slice(0, 8)
      setInspect(id)
      commit(next)
    } else {
      commit({ ...game, bones: game.bones + 2, hasDrawn: true, message: '你拿走两根骨头。它们仍带着余温。', log: ['你放弃抽牌，获得 2 根骨头。', ...game.log].slice(0, 8) })
    }
    clearSelection()
    tone('draw')
  }

  const useItem = (index: number) => {
    if (game.phase !== 'player') return
    const id = game.items[index]
    const item = ITEMS[id]
    if (!item) return
    if (item.targeted) {
      if (!game.player.some(Boolean)) { commit({ ...game, message: '桌上还没有能接受蜡封的卡牌。' }); return }
      clearSelection()
      setItemTarget(id)
      commit({ ...game, message: `选择一张己方卡牌，使用「${item.name}」。` })
      tone('draw')
      return
    }
    const next: GameState = {
      ...game,
      items: game.items.filter((_, i) => i !== index),
      deck: [...game.deck],
      hand: [...game.hand],
      log: [...game.log],
    }
    if (id === 'inkVial') {
      let drawn = 0
      const names: string[] = []
      while (next.deck.length && next.hand.length < 7 && drawn < 2) {
        const cardId = next.deck.shift()!
        next.hand.push(cardId)
        names.push(CARDS[cardId].name)
        drawn++
      }
      if (!drawn) { commit({ ...game, message: '牌库已空，或手牌已满。墨瓶没有开封。' }); return }
      setInspect(next.hand[next.hand.length - drawn])
      next.message = `墨瓶倾泻，你抽到了 ${names.join('、')}。`
      next.log = [`你用墨瓶抽了 ${drawn} 张牌。`, ...next.log].slice(0, 8)
    } else if (id === 'boneKnife') {
      next.bones += 3
      next.message = '骨剪响了一声。碟子里多了三根骨头。'
      next.log = ['你用骨剪获得 3 根骨头。', ...next.log].slice(0, 8)
    }
    commit(next)
    clearSelection()
    tone('draw')
  }

  const melt = (index: number) => {
    if (game.phase !== 'player') return
    const next = recycleCard(gameRef.current, index)
    if (next === gameRef.current) return
    commit(next)
    clearSelection()
    setInspect(next.hand[next.hand.length - 1] ?? inspect)
    tone('draw')
  }

  const endTurn = () => {
    if (game.phase !== 'player' || !game.hasDrawn) return
    clearSelection()
    tone('hit')
    let next = resolveCombat(gameRef.current, 'player')
    const justAwakened = !gameRef.current.bossAwakened && next.bossAwakened
    if (!next.winner) {
      next.phase = 'enemy'
      if (!justAwakened) next.message = '你的卡牌发起攻击。桌对面正在观察天平……'
    }
    commit(next)
    if (next.winner) { tone('win'); return }

    timers.current.push(setTimeout(() => {
      next = enemyDrawAndPlay(gameRef.current)
      commit(next)
      tone('play')
      timers.current.push(setTimeout(() => {
        next = resolveCombat(gameRef.current, 'enemy')
        if (!next.winner) next = nextPlayerTurn(next)
        commit(next)
        tone(next.winner ? 'win' : 'hit')
      }, 850))
    }, 750))
  }

  const restart = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    clearSelection()
    commit(createGame())
    setHelp(false)
    setIntro(false)
  }

  const chooseReward = (cardId?: string, itemId?: string) => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    clearSelection()
    commit(advanceStage(gameRef.current, cardId, itemId))
    if (cardId) setInspect(cardId)
    tone('play')
  }

  const canAfford = (def: CardDef) => def.costType === 'bones'
    ? game.bones >= def.cost
    : game.player.filter(Boolean).length >= def.cost

  const inspected = CARDS[inspect]
  const stageInfo = STAGES[game.stage]
  const totalNights = game.totalTurns + game.turn
  const scorePosition = `${((6 - Math.max(-6, Math.min(6, game.score))) / 12) * 100}%`

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand"><span className="brand-mark">契</span><div><h1>墨契</h1><p>THE INK COVENANT</p></div></div>
        <div className="top-actions">
          <span className="turn-label">{game.phase === 'gameover' ? '契约中断' : game.phase === 'victory' ? '三契完成' : game.phase === 'reward' ? '选择残牌' : `${stageInfo.subtitle} · 第 ${game.turn} 夜 · ${game.phase === 'enemy' ? '对方回合' : '你的回合'}`}</span>
          <button className="text-button" onClick={() => setHelp(true)}>规则</button>
          <button className="icon-button" onClick={() => setSound(!sound)} title={sound ? '关闭音效' : '开启音效'}>{sound ? '◖))' : '◖×'}</button>
          <button className="text-button" onClick={restart}>重开</button>
        </div>
      </header>

      <div className="run-track">
        {STAGES.map((s, i) => <div className={`run-node ${i < game.stage ? 'done' : ''} ${i === game.stage ? 'current' : ''}`} key={s.name}>
          <span className="node-mark">{i < game.stage ? '✓' : i === game.stage ? '◆' : '·'}</span>
          <span className="node-name">{s.name}</span>
          <small>{s.subtitle}</small>
        </div>)}
      </div>

      <section className={`table ${game.bossAwakened ? 'boss-awake' : ''}`}>
        <div className="dealer-row">
          <Dealer speaking={game.phase === 'enemy'} label={stageInfo.dealer} />
          <div className="speech"><span className="quote-mark">“</span>{game.message}{game.bossAwakened && <span className="form-chip">第二形态</span>}</div>
          <div className="enemy-resources"><span>对方手牌 <b>{game.enemyHand.length}</b></span><span>对方骨头 <b>{game.enemyBones}</b></span></div>
        </div>

        <div className="play-layout">
          <div className="board-column">
            <div className="lane-labels"><span>Ⅰ</span><span>Ⅱ</span><span>Ⅲ</span><span>Ⅳ</span></div>
            <div className="board-grid enemy-board">
              {game.enemy.map((card, i) => <div className="slot enemy-slot" key={i} onClick={() => card && setInspect(card.cardId)}>
                {card ? <CardView card={CARDS[card.cardId]} boardCard={card} power={getPower(card, game.enemy, i)} small /> : <span className="slot-rune">·</span>}
              </div>)}
            </div>
            <div className="table-divider"><span>对方契线</span><i>✦</i><span>你的契线</span></div>
            <div className={`board-grid player-board ${game.phase === 'enemy' ? 'waiting' : ''}`}>
              {game.player.map((card, i) => <div key={i} className={`slot player-slot ${selectedDef && !card ? 'targetable' : ''} ${itemTarget && card ? 'targetable item-target' : ''} ${sacrifices.includes(i) ? 'sacrifice-target' : ''}`} onClick={() => clickPlayerSlot(i)}>
                {card ? <CardView card={CARDS[card.cardId]} boardCard={card} power={getPower(card, game.player, i)} marked={sacrifices.includes(i)} small /> : <span className="slot-rune">{itemTarget ? '选牌' : selectedDef ? '落牌' : '·'}</span>}
              </div>)}
            </div>
            <div className="lane-labels bottom"><span>Ⅰ</span><span>Ⅱ</span><span>Ⅲ</span><span>Ⅳ</span></div>
          </div>

          <aside className="scale-panel">
            <div className="scale-title">伤害天平</div>
            <div className="scale-score"><span>你 {Math.max(0, game.score)}</span><span>{Math.max(0, -game.score)} 对方</span></div>
            <div className="scale-body">
              <div className="scale-ticks">{[6, 4, 2, 0, -2, -4, -6].map(n => <span key={n}>{n === 0 ? '—' : '·'}</span>)}</div>
              <div className="scale-line" />
              <div className="scale-weight" style={{ top: scorePosition }}><span>◆</span></div>
              <div className="scale-beam" style={{ transform: `translateX(-50%) rotate(${game.score * -3}deg)` }} />
            </div>
            <div className="scale-caption">任意方向达到 6<br />契约即刻终结</div>
          </aside>
        </div>

        <div className="control-row">
          <div className="draw-controls">
            <button className={`deck-button ${!game.hasDrawn && game.deck.length && game.hand.length < 7 && game.phase === 'player' ? 'available' : ''}`} onClick={() => draw('card')} disabled={game.hasDrawn || !game.deck.length || game.hand.length >= 7 || game.phase !== 'player'}>
              <span className="deck-icon">▧</span><span><b>抽一张牌</b><small>牌库剩余 {game.deck.length}</small></span>
            </button>
            <button className={`deck-button bone-draw ${!game.hasDrawn && game.phase === 'player' ? 'available' : ''}`} onClick={() => draw('bones')} disabled={game.hasDrawn || game.phase !== 'player'}>
              <span className="deck-icon">⋔</span><span><b>取两根骨头</b><small>本回合不再抽牌</small></span>
            </button>
          </div>
          <div className="item-bag">
            <span className="bag-label">旧物袋 · {game.items.length}</span>
            <div className="item-buttons">
              {game.items.length ? game.items.map((id, i) => <button className={`item-button ${itemTarget === id ? 'active' : ''}`} key={`${id}-${i}`} onClick={() => useItem(i)} title={ITEMS[id].text} disabled={game.phase !== 'player'}>
                <span>{ITEMS[id].icon}</span><b>{ITEMS[id].name}</b>
              </button>) : <small>已经空了</small>}
            </div>
          </div>
          <div className="turn-controls">
            <div className="bones-counter" title="你拥有的骨头"><span>⋔</span><b>{game.bones}</b><small>你的骨头</small></div>
            {(selected !== null || itemTarget) && <button className="cancel-button" onClick={clearSelection}>{itemTarget ? '取消道具' : '取消选择'}</button>}
            <button className="end-turn" onClick={endTurn} disabled={game.phase !== 'player' || !game.hasDrawn}><span>{game.phase === 'enemy' ? '等待对方…' : '结束回合并攻击'}</span><b>→</b></button>
          </div>
        </div>

        <div className="hand-area">
          <div className="hand-heading"><span>你的手牌 · {game.hand.length}/7</span><span>{game.recycled ? '本回合已熔牌' : '点「熔」弃牌换骨并重抽'} · {game.hasDrawn ? '选择一张牌查看费用' : '本回合尚未补给'}</span></div>
          <div className="hand">
            {game.hand.map((id, i) => {
              const def = CARDS[id]
              const lack = def.costType === 'bones'
                ? Math.max(0, def.cost - game.bones)
                : Math.max(0, def.cost - game.player.filter(Boolean).length)
              return <div className={`hand-slot ${!canAfford(def) ? 'unaffordable' : ''}`} key={`${id}-${i}`} onMouseEnter={() => setInspect(id)}>
                <CardView card={def} selected={selected === i} onClick={() => chooseCard(i)} />
                {lack > 0 && <span className="lack-hint">差 {lack} {def.costType === 'bones' ? '骨' : '血'}</span>}
                {game.phase === 'player' && !game.recycled && <button className="melt-button" title="熔成骨粉：弃掉此牌，抽一张并得 1 根骨头（每回合一次）" onClick={e => { e.stopPropagation(); melt(i) }}>熔</button>}
              </div>
            })}
          </div>
        </div>
      </section>

      <footer className="bottom-bar">
        <div className="inspector"><span className="inspector-name">{inspected.name}</span><Cost card={inspected} /><span className="inspector-stats">攻 {inspected.power} · 血 {inspected.health}</span><p>{inspected.text}</p></div>
        <div className="chronicle"><span>桌上低语</span><p>{game.log[0]}</p></div>
      </footer>

      {intro && <div className="overlay intro-overlay">
        <div className="intro-card">
          <div className="intro-kicker">三场原创暗黑献祭卡牌对决</div>
          <div className="intro-sigil">♱</div>
          <h2>以血肉为墨，<br />签下这三份契。</h2>
          <p className="intro-copy">帘后的人已经等了很久。桌上的牌认识你的名字，<br className="desktop-only" />而天平，只认伤害。</p>
          <div className="intro-steps">{introSteps.map(s => <div key={s.n}><span>{s.n}</span><b>{s.title}</b><p>{s.text}</p></div>)}</div>
          <button className="primary-button" onClick={() => { setIntro(false); tone('play') }}>掀开帘子 <span>→</span></button>
          <small>单机对战 · 无需登录 · 建议桌面端游玩</small>
        </div>
      </div>}

      {game.phase === 'reward' && <div className="overlay reward-overlay">
        <div className="reward-card">
          <span className="eyebrow">第 {game.stage + 1} 枚齿印</span>
          <h2>挑一样东西，带走。</h2>
          <p>{STAGES[game.stage].dealer}摊开三张沾着墨的牌，又把一件旧物放在桌角。只能带走其中一样。</p>
          <div className="reward-cards">
            {game.rewardChoices.map(id => <div key={id} onMouseEnter={() => setInspect(id)}>
              <CardView card={CARDS[id]} onClick={() => chooseReward(id)} />
            </div>)}
            {game.rewardItem && <button className="reward-item" onClick={() => chooseReward(undefined, game.rewardItem)} title={ITEMS[game.rewardItem].text}>
              <span className="reward-item-icon">{ITEMS[game.rewardItem].icon}</span>
              <b>{ITEMS[game.rewardItem].name}</b>
              <small>{ITEMS[game.rewardItem].text}</small>
              <em>收入旧物袋</em>
            </button>}
          </div>
          <button className="skip-reward" onClick={() => chooseReward()}>不选，直接赶路 →</button>
          <small>下一场：{STAGES[Math.min(2, game.stage + 1)].name} · {STAGES[Math.min(2, game.stage + 1)].subtitle}</small>
        </div>
      </div>}

      {help && <div className="overlay" onClick={() => setHelp(false)}>
        <div className="help-card" onClick={e => e.stopPropagation()}>
          <button className="modal-close" onClick={() => setHelp(false)}>×</button>
          <span className="eyebrow">契约细则</span><h2>如何活下去</h2>
          <div className="help-grid">
            <section><b>一、每回合先补给</b><p>抽一张主牌库卡牌，或拿两根骨头。每个回合开始骨碟还会例行多 1 根骨头。手牌上限为 7。</p></section>
            <section><b>二、支付召唤费用</b><p>血契：依次点击手牌、自己的场上牌、空格。骨契：消耗已有骨头，直接点空格。打不出的牌上会标出还差多少血或骨。</p></section>
            <section><b>三、卡手就熔牌</b><p>点手牌角上的「熔」，弃掉这张牌、抽一张新的、并得到 1 根骨头。每回合限一次，被熔的牌会回到牌库底。</p></section>
            <section><b>四、献祭会回礼</b><p>献祭烬鼠（燃墨）立刻抽一张牌；献祭两张以上额外回赠一张；髓契牌倒下或献祭时多留 1 根骨头。献祭不再是纯亏损。</p></section>
            <section><b>五、连过三契</b><p>净伤害向任意方向达到 6 即分出该场胜负。胜后从三张残牌或一件旧物中四选一；第三场的守契人落后时会唤醒第二形态。骨头不跨场保留。</p></section>
            <section className="help-wide"><b>六、旧物袋</b><p>墨瓶立刻抽两张牌；骨剪给 3 根骨头；蜡封需要点一张己方牌，使其 +1 攻击 / +1 生命。道具一次性消耗，未用的会带进下一场。</p></section>
          </div>
          <div className="sigil-list">{Object.entries(SIGILS).map(([key, s]) => <div key={key}><span>{s.icon}</span><b>{s.name}</b><p>{s.description}</p></div>)}</div>
          <button className="primary-button" onClick={() => setHelp(false)}>我明白了</button>
        </div>
      </div>}

      {game.winner && game.phase !== 'reward' && <div className="overlay result-overlay">
        <div className={`result-card ${game.phase === 'victory' ? 'final-victory' : ''}`}>
          <span className="result-symbol">{game.phase === 'victory' ? '♱' : '⋔'}</span>
          <span className="eyebrow">{game.phase === 'victory' ? '三份契约已全部闭合' : '契约中断'}</span>
          <h2>{game.phase === 'victory' ? '你走出了墨室。' : '你留在了牌里。'}</h2>
          <p>{game.message}</p>
          <div className="result-stats"><div><b>{totalNights}</b><span>经历夜晚</span></div><div><b>{game.summons}</b><span>召唤卡牌</span></div><div><b>{game.sacrifices}</b><span>完成献祭</span></div></div>
          <button className="primary-button" onClick={restart}>再走一趟契约 <span>↻</span></button>
        </div>
      </div>}
    </main>
  )
}
