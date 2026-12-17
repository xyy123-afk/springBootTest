export type CostType = 'blood' | 'bones'
export type Sigil = 'flying' | 'thorns' | 'double' | 'aura' | 'harvest' | 'kindle' | 'marrow' | 'swarm'
export type Side = 'player' | 'enemy'

export interface CardDef {
  id: string
  name: string
  epithet: string
  costType: CostType
  cost: number
  power: number
  health: number
  sigil?: Sigil
  text: string
  art: string
}

export interface BoardCard {
  uid: string
  cardId: string
  health: number
  powerBonus?: number
}

export interface ItemDef {
  id: string
  name: string
  icon: string
  text: string
  targeted?: boolean
}

export const ITEMS: Record<string, ItemDef> = {
  inkVial: { id: 'inkVial', name: '墨瓶', icon: '▽', text: '立刻抽两张牌。' },
  boneKnife: { id: 'boneKnife', name: '骨剪', icon: '⋔', text: '立刻获得 3 根骨头。' },
  waxSeal: { id: 'waxSeal', name: '蜡封', icon: '♱', text: '给一张己方牌 +1 攻击 / +1 生命。', targeted: true },
}

const STARTING_ITEMS = ['inkVial', 'boneKnife', 'waxSeal']

export interface GameState {
  stage: number
  turn: number
  totalTurns: number
  phase: 'player' | 'enemy' | 'reward' | 'gameover' | 'victory'
  hasDrawn: boolean
  collection: string[]
  deck: string[]
  hand: string[]
  rewardChoices: string[]
  rewardItem: string
  items: string[]
  enemyHand: string[]
  player: Array<BoardCard | null>
  enemy: Array<BoardCard | null>
  bones: number
  enemyBones: number
  score: number
  winner: Side | null
  bossAwakened: boolean
  message: string
  log: string[]
  sacrifices: number
  summons: number
  recycled: boolean
}

export interface StageDef {
  name: string
  dealer: string
  subtitle: string
  intro: string
}

export const STAGES: StageDef[] = [
  { name: '林径', dealer: '引路鸦', subtitle: '第一份契约 · 试探', intro: '帘后先伸出一只戴手套的手。它只想看看你会不会献祭。' },
  { name: '骨冢', dealer: '拾骨人', subtitle: '第二份契约 · 积怨', intro: '桌面上多了一圈新的骨碟。拾骨人认得你牌堆里的每一颗牙。' },
  { name: '墨室', dealer: '守契人', subtitle: '最终契约 · 具名', intro: '守契人终于抬起了脸。灯芯被剪短，墨里浮出第二副牌。' },
]

export const SIGILS: Record<Sigil, { name: string; icon: string; description: string }> = {
  flying: { name: '掠空', icon: '⌁', description: '越过前方卡牌，直接攻击对手。' },
  thorns: { name: '棘甲', icon: '✣', description: '受到近战攻击时，反弹 1 点伤害。' },
  double: { name: '双痕', icon: 'Ⅱ', description: '每回合攻击两次。' },
  aura: { name: '烛辉', icon: '♱', description: '使相邻友方卡牌攻击力 +1。' },
  harvest: { name: '拾遗', icon: '⋔', description: '召唤时额外获得 1 根骨头。' },
  kindle: { name: '燃墨', icon: '✦', description: '被献祭时，立刻抽一张牌。' },
  marrow: { name: '髓契', icon: '✧', description: '死亡或被献祭时，额外留下 1 根骨头。' },
  swarm: { name: '同契', icon: '⋮', description: '相邻友方与自身费用类型相同时，攻击力 +1。' },
}

export const CARDS: Record<string, CardDef> = {
  cinderRat: {
    id: 'cinderRat', name: '烬鼠', epithet: '第一滴墨', costType: 'blood', cost: 0,
    power: 0, health: 1, sigil: 'kindle', text: '无需献祭。燃墨：被献祭时立刻抽一张牌，链条从这里开始。', art: 'rat',
  },
  mangyWolf: {
    id: 'mangyWolf', name: '荆狼', epithet: '林间饥声', costType: 'blood', cost: 1,
    power: 2, health: 1, text: '直接的猎手。用低生命换取锋利攻击。', art: 'wolf',
  },
  bonePup: {
    id: 'bonePup', name: '拾骨犬', epithet: '忠诚所剩无几', costType: 'bones', cost: 1,
    power: 1, health: 1, sigil: 'harvest', text: '拾遗：召唤时额外获得 1 根骨头，几乎不亏本。', art: 'pup',
  },
  mireCrow: {
    id: 'mireCrow', name: '雾喙鸦', epithet: '越墙之眼', costType: 'blood', cost: 1,
    power: 1, health: 1, sigil: 'flying', text: '掠空：越过前方卡牌，直接攻击对手。', art: 'crow',
  },
  shellTortoise: {
    id: 'shellTortoise', name: '碑甲龟', epithet: '行走的墓碑', costType: 'bones', cost: 2,
    power: 0, health: 4, sigil: 'thorns', text: '棘甲：受到近战攻击时，反弹 1 点伤害。', art: 'tortoise',
  },
  boneMoth: {
    id: 'boneMoth', name: '噬骨蛾', epithet: '粉末状的饥饿', costType: 'bones', cost: 3,
    power: 2, health: 2, sigil: 'flying', text: '掠空：越过前方卡牌，直接攻击对手。', art: 'moth',
  },
  briarElk: {
    id: 'briarElk', name: '棘冠鹿', epithet: '旧林守门人', costType: 'blood', cost: 2,
    power: 2, health: 3, sigil: 'thorns', text: '棘甲：受到近战攻击时，反弹 1 点伤害。', art: 'elk',
  },
  twinAdder: {
    id: 'twinAdder', name: '双誓蛇', epithet: '两份相同的毒', costType: 'blood', cost: 2,
    power: 1, health: 2, sigil: 'double', text: '双痕：每回合攻击两次。', art: 'adder',
  },
  candleIdol: {
    id: 'candleIdol', name: '蜡烛圣像', epithet: '它替你流泪', costType: 'blood', cost: 1,
    power: 0, health: 2, sigil: 'aura', text: '烛辉：使相邻友方卡牌攻击力 +1。', art: 'idol',
  },
  throatFox: {
    id: 'throatFox', name: '裂喉狐', epithet: '笑到最后一刻', costType: 'blood', cost: 1,
    power: 3, health: 1, sigil: 'swarm', text: '同契：相邻友方同为血契时攻击 +1。摆好位置再落牌。', art: 'fox',
  },
  inkColossus: {
    id: 'inkColossus', name: '墨冢巨像', epithet: '契约最后一行', costType: 'blood', cost: 2,
    power: 4, health: 5, sigil: 'marrow', text: '髓契：它倒下时额外留下 1 根骨头，接得上下一张骨契牌。', art: 'colossus',
  },
}

const DECK_RECIPE = [
  'cinderRat', 'cinderRat', 'cinderRat', 'cinderRat', 'cinderRat',
  'mangyWolf', 'mangyWolf', 'mangyWolf', 'mangyWolf', 'throatFox', 'throatFox',
  'mireCrow', 'mireCrow', 'bonePup', 'bonePup', 'shellTortoise',
  'shellTortoise', 'candleIdol', 'candleIdol', 'briarElk', 'briarElk',
  'twinAdder', 'boneMoth', 'inkColossus',
]

const REWARD_POOL = [
  'throatFox', 'mireCrow', 'twinAdder', 'briarElk', 'candleIdol',
  'boneMoth', 'inkColossus', 'shellTortoise', 'bonePup', 'mangyWolf',
]

let nextUid = 1
export const makeBoardCard = (cardId: string): BoardCard => ({
  uid: `${cardId}-${nextUid++}`,
  cardId,
  health: CARDS[cardId].health,
})

export function shuffle<T>(items: T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

interface CarryStats {
  sacrifices: number
  summons: number
  totalTurns: number
  items: string[]
}

/** 起手调度：保证有两张能立刻落下的零费牌，以及一张可衔接的血契牌。 */
export function makeOpeningHand(deck: string[]): string[] {
  const hand: string[] = []
  const take = (match: (id: string) => boolean) => {
    const index = deck.findIndex(match)
    if (index < 0) return false
    hand.push(deck.splice(index, 1)[0])
    return true
  }
  const blood0 = (id: string) => CARDS[id].costType === 'blood' && CARDS[id].cost === 0
  const blood1 = (id: string) => CARDS[id].costType === 'blood' && CARDS[id].cost === 1
  const cheapBone = (id: string) => CARDS[id].costType === 'bones' && CARDS[id].cost <= 2
  take(blood0)
  take(blood0)
  take(blood1)
  if (!take(cheapBone)) take(() => true)
  return hand
}

export function createBattle(
  stage = 0,
  collection: string[] = DECK_RECIPE,
  carry: CarryStats = { sacrifices: 0, summons: 0, totalTurns: 0, items: STARTING_ITEMS },
): GameState {
  const safeStage = Math.max(0, Math.min(2, stage))
  const masterDeck = [...collection]
  const deck = shuffle(masterDeck)
  const hand = makeOpeningHand(deck)
  const enemy: Array<BoardCard | null> = [null, null, null, null]
  if (safeStage === 0) enemy[1] = makeBoardCard('cinderRat')
  if (safeStage === 1) {
    enemy[0] = makeBoardCard('mangyWolf')
    enemy[2] = makeBoardCard('cinderRat')
  }
  if (safeStage === 2) {
    enemy[0] = makeBoardCard('briarElk')
    enemy[3] = makeBoardCard('boneMoth')
  }
  return {
    stage: safeStage,
    turn: 1,
    totalTurns: carry.totalTurns,
    phase: 'player',
    hasDrawn: true,
    collection: masterDeck,
    deck,
    hand,
    rewardChoices: [],
    rewardItem: '',
    items: [...carry.items],
    enemyHand: shuffle(DECK_RECIPE).slice(0, 3 + safeStage),
    player: [null, null, null, null],
    enemy,
    bones: 0,
    enemyBones: 2 + safeStage,
    score: 0,
    winner: null,
    bossAwakened: false,
    message: STAGES[safeStage].intro,
    log: [`${STAGES[safeStage].dealer}坐到了桌对面。`, `第 ${safeStage + 1} 份契约开始。`, '你抽到了起始手牌。'],
    sacrifices: carry.sacrifices,
    summons: carry.summons,
    recycled: false,
  }
}

export const createGame = (): GameState => createBattle()

export function advanceStage(source: GameState, chosenCardId?: string, chosenItemId?: string): GameState {
  const collection = [...source.collection]
  const items = [...source.items]
  if (chosenCardId && CARDS[chosenCardId]) collection.push(chosenCardId)
  if (chosenItemId && ITEMS[chosenItemId]) items.push(chosenItemId)
  return createBattle(source.stage + 1, collection, {
    sacrifices: source.sacrifices,
    summons: source.summons,
    totalTurns: source.totalTurns + source.turn,
    items,
  })
}

export function makeRewardChoices(): string[] {
  return shuffle(REWARD_POOL).slice(0, 3)
}

export function makeRewardItem(): string {
  return shuffle(Object.keys(ITEMS))[0]
}

export function getPower(card: BoardCard, board: Array<BoardCard | null>, index: number): number {
  const def = CARDS[card.cardId]
  let power = def.power + (card.powerBonus ?? 0)
  const neighbors = [board[index - 1], board[index + 1]]
  for (const neighbor of neighbors) {
    if (!neighbor) continue
    if (CARDS[neighbor.cardId].sigil === 'aura') power += 1
  }
  if (def.sigil === 'swarm') {
    for (const neighbor of neighbors) {
      if (neighbor && CARDS[neighbor.cardId].costType === def.costType) power += 1
    }
  }
  return power
}

/** 熔牌：弃掉一张卡手的手牌，换 1 根骨头并重抽一张。每回合限一次。 */
export function recycleCard(source: GameState, index: number): GameState {
  if (source.phase !== 'player' || source.recycled || index < 0 || index >= source.hand.length) return source
  const state: GameState = {
    ...source,
    hand: [...source.hand],
    deck: [...source.deck],
    log: [...source.log],
    recycled: true,
  }
  const [melted] = state.hand.splice(index, 1)
  const drawn = state.hand.length < 7 ? state.deck.shift() : undefined
  if (drawn) state.hand.push(drawn)
  state.deck.push(melted)
  state.bones += 1
  const meltedName = CARDS[melted].name
  state.message = drawn
    ? `「${meltedName}」被磨成骨粉，换回 1 根骨头，并抽到「${CARDS[drawn].name}」。`
    : `「${meltedName}」被磨成骨粉，换回 1 根骨头。`
  addLog(state, `熔牌：${meltedName} → 1 根骨头${drawn ? ` + ${CARDS[drawn].name}` : ''}。`)
  return state
}

/** 献祭时按被献祭卡牌的印记结算联动收益。 */
export function sacrificeRewards(cardIds: string[]): { cards: number; bones: number } {
  let cards = 0
  let bones = cardIds.length
  for (const id of cardIds) {
    if (CARDS[id].sigil === 'kindle') cards += 1
    if (CARDS[id].sigil === 'marrow') bones += 1
  }
  if (cardIds.length >= 2) cards += 1
  return { cards, bones }
}

function addLog(state: GameState, text: string) {
  state.log = [text, ...state.log].slice(0, 8)
}

function checkWinner(state: GameState) {
  if (state.stage === 2 && !state.bossAwakened && state.score >= 2) {
    state.bossAwakened = true
    const lane = [0, 1, 2, 3].find(i => !state.enemy[i])
    if (lane !== undefined) state.enemy[lane] = makeBoardCard('mireCrow')
    state.enemyBones += 3
    state.message = '守契人剪断灯芯。墨里浮出第二副牌，雾喙鸦落到了桌上。'
    addLog(state, '最终形态苏醒：守契人获得 3 根骨头与一张雾喙鸦。')
  }
  if (state.score >= 6) {
    state.winner = 'player'
    if (state.stage >= 2) {
      state.phase = 'victory'
      state.message = '三份契约尽数闭合。帘子终于从外面被掀开。'
      addLog(state, '你走出了墨室。这一趟契约结束了。')
    } else {
      state.phase = 'reward'
      state.rewardChoices = makeRewardChoices()
      state.rewardItem = makeRewardItem()
      state.message = '天平倾向了你。对方把三张残牌与一件旧物推到你面前。'
      addLog(state, `第 ${state.stage + 1} 份契约完成。`)
    }
  } else if (state.score <= -6) {
    state.winner = 'enemy'
    state.phase = 'gameover'
    state.message = '烛火矮了下去。守契人提笔，在契约末尾写下你的名字。'
    addLog(state, '天平沉底。你成为了牌堆的一部分。')
  }
}

export function resolveCombat(source: GameState, side: Side): GameState {
  const state: GameState = {
    ...source,
    player: [...source.player],
    enemy: [...source.enemy],
    log: [...source.log],
  }
  const attackers = side === 'player' ? state.player : state.enemy
  const defenders = side === 'player' ? state.enemy : state.player

  for (let lane = 0; lane < 4; lane++) {
    let attacker = attackers[lane]
    if (!attacker) continue
    const def = CARDS[attacker.cardId]
    const power = getPower(attacker, attackers, lane)
    if (power <= 0) continue
    const strikes = def.sigil === 'double' ? 2 : 1

    for (let strike = 0; strike < strikes; strike++) {
      attacker = attackers[lane]
      if (!attacker || state.winner) break
      const defender = defenders[lane]
      if (defender && def.sigil !== 'flying') {
        const newHealth = defender.health - power
        addLog(state, `${def.name} 对 ${CARDS[defender.cardId].name} 造成 ${power} 点伤害。`)
        if (newHealth <= 0) {
          addLog(state, `${CARDS[defender.cardId].name} 碎成了骨头。`)
          defenders[lane] = null
          if (side === 'player') state.bones += 1
          else state.enemyBones += 1
          if (CARDS[defender.cardId].sigil === 'marrow') {
            if (side === 'player') state.enemyBones += 1
            else state.bones += 1
            addLog(state, `${CARDS[defender.cardId].name} 的髓契多留下 1 根骨头。`)
          }
        } else {
          defenders[lane] = { ...defender, health: newHealth }
        }

        if (CARDS[defender.cardId].sigil === 'thorns') {
          const thornHealth = attacker.health - 1
          addLog(state, `${CARDS[defender.cardId].name} 的棘甲反弹了 1 点伤害。`)
          if (thornHealth <= 0) {
            attackers[lane] = null
            if (side === 'player') state.enemyBones += 1
            else state.bones += 1
            if (CARDS[attacker.cardId].sigil === 'marrow') {
              if (side === 'player') state.bones += 1
              else state.enemyBones += 1
            }
          } else {
            attackers[lane] = { ...attacker, health: thornHealth }
          }
        }
      } else {
        state.score += side === 'player' ? power : -power
        addLog(state, `${def.name} 直接压下 ${power} 枚伤害砝码。`)
        checkWinner(state)
      }
    }
  }
  return state
}

function chooseLane(state: GameState): number {
  const empty = [0, 1, 2, 3].filter(i => !state.enemy[i])
  if (!empty.length) return -1
  const threatened = empty.filter(i => state.player[i])
  if (threatened.length) {
    return threatened.sort((a, b) => {
      const aCard = state.player[a]!
      const bCard = state.player[b]!
      return getPower(bCard, state.player, b) - getPower(aCard, state.player, a)
    })[0]
  }
  return empty[Math.floor(Math.random() * empty.length)]
}

export function enemyDrawAndPlay(source: GameState): GameState {
  const state: GameState = {
    ...source,
    enemyHand: [...source.enemyHand],
    enemy: [...source.enemy],
    log: [...source.log],
  }
  if (state.enemyHand.length < 6) {
    const pool = state.stage >= 1 ? REWARD_POOL : DECK_RECIPE
    state.enemyHand.push(shuffle(pool)[0])
  }
  if (state.stage >= 2 && state.enemyHand.length < 6) state.enemyHand.push(shuffle(REWARD_POOL)[0])
  if (state.stage >= 2) state.enemyBones += state.bossAwakened ? 2 : 1

  const lane = chooseLane(state)
  if (lane < 0) {
    state.message = '守契人没有落牌，只是用指甲敲了敲桌面。'
    return state
  }

  const playable = state.enemyHand
    .map((id, index) => ({ id, index, def: CARDS[id] }))
    .filter(({ def }) => def.costType === 'blood'
      ? state.enemy.filter(Boolean).length >= def.cost
      : state.enemyBones >= def.cost)
    .sort((a, b) => {
      const aScore = a.def.power * 2 + a.def.health + a.def.cost
      const bScore = b.def.power * 2 + b.def.health + b.def.cost
      return bScore - aScore
    })

  if (!playable.length) {
    state.enemyBones += 1
    state.message = '守契人低声说：「不急。骨头总会够的。」'
    addLog(state, '守契人积攒了 1 根骨头。')
    return state
  }

  const choice = playable[0]
  state.enemyHand.splice(choice.index, 1)
  if (choice.def.costType === 'bones') {
    state.enemyBones -= choice.def.cost
  } else if (choice.def.cost > 0) {
    const victims = state.enemy
      .map((card, index) => ({ card, index }))
      .filter(item => item.card)
      .sort((a, b) => CARDS[a.card!.cardId].power - CARDS[b.card!.cardId].power)
      .slice(0, choice.def.cost)
    victims.forEach(({ index }) => { state.enemy[index] = null })
    const rewards = sacrificeRewards(victims.map(v => v.card!.cardId))
    state.enemyBones += rewards.bones
    const pool = state.stage >= 1 ? REWARD_POOL : DECK_RECIPE
    for (let i = 0; i < rewards.cards && state.enemyHand.length < 8; i++) state.enemyHand.push(shuffle(pool)[0])
    addLog(state, `守契人献祭了 ${victims.length} 张卡牌${rewards.cards ? `，墨迹回赠 ${rewards.cards} 张牌` : ''}。`)
  }

  state.enemy[lane] = makeBoardCard(choice.id)
  if (choice.def.sigil === 'harvest') state.enemyBones += 1
  state.message = `守契人将「${choice.def.name}」按在第 ${lane + 1} 条契线上。`
  addLog(state, `守契人召唤了 ${choice.def.name}。`)
  return state
}

export function nextPlayerTurn(source: GameState): GameState {
  return {
    ...source,
    turn: source.turn + 1,
    phase: 'player',
    hasDrawn: false,
    recycled: false,
    bones: source.bones + 1,
    log: ['骨碟里例行多了一根骨头。', ...source.log].slice(0, 8),
    message: '轮到你了。抽牌、取骨，或熔掉一张卡手的牌。',
  }
}
