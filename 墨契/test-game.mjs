import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
const require = createRequire(import.meta.url)
const esbuild = require('esbuild')
esbuild.buildSync({ entryPoints: ['src/game.ts'], bundle: true, platform: 'node', format: 'cjs', outfile: '.game-rules-test.cjs', logLevel: 'silent' })
const game = require('./.game-rules-test.cjs')
const empty = () => [null, null, null, null]

{
  const state = { ...game.createGame(), player: empty(), enemy: empty(), bones: 0, score: 0 }
  state.player[0] = game.makeBoardCard('mangyWolf')
  state.enemy[0] = game.makeBoardCard('cinderRat')
  const result = game.resolveCombat(state, 'player')
  assert.equal(result.enemy[0], null)
  assert.equal(result.bones, 1)
}

{
  const state = { ...game.createGame(), player: empty(), enemy: empty(), score: 0 }
  state.player[0] = game.makeBoardCard('mireCrow')
  state.enemy[0] = game.makeBoardCard('shellTortoise')
  const result = game.resolveCombat(state, 'player')
  assert.equal(result.score, 1)
  assert.equal(result.enemy[0].health, 4)
}

{
  const state = { ...game.createGame(), player: empty(), enemy: empty(), enemyBones: 0, score: 0 }
  state.player[0] = game.makeBoardCard('mangyWolf')
  state.enemy[0] = game.makeBoardCard('shellTortoise')
  const result = game.resolveCombat(state, 'player')
  assert.equal(result.player[0], null)
  assert.equal(result.enemy[0].health, 2)
  assert.equal(result.enemyBones, 1)
}

{
  const state = { ...game.createGame(), player: empty(), enemy: empty(), bones: 0, score: 0 }
  state.player[0] = game.makeBoardCard('twinAdder')
  state.enemy[0] = game.makeBoardCard('cinderRat')
  const result = game.resolveCombat(state, 'player')
  assert.equal(result.enemy[0], null)
  assert.equal(result.score, 1)
  assert.equal(result.bones, 1)
}

{
  const board = empty()
  board[0] = game.makeBoardCard('candleIdol')
  board[1] = game.makeBoardCard('mangyWolf')
  assert.equal(game.getPower(board[1], board, 1), 3)
}

{
  const state = { ...game.createGame(), player: empty(), enemy: empty(), score: 5 }
  state.player[0] = game.makeBoardCard('mireCrow')
  const result = game.resolveCombat(state, 'player')
  assert.equal(result.winner, 'player')
  assert.equal(result.phase, 'reward')
  assert.equal(result.rewardChoices.length, 3)
}

{
  const state = { ...game.createGame(), enemy: empty(), enemyHand: Array(6).fill('bonePup'), enemyBones: 2 }
  state.enemy[0] = game.makeBoardCard('cinderRat')
  const result = game.enemyDrawAndPlay(state)
  assert.ok(result.enemy.some(card => card?.cardId === 'bonePup'))
  assert.equal(result.enemyBones, 2, '拾骨犬降为 1 骨且拾遗返 1 骨，骨头收支相抵')
}

{
  const state = { ...game.createBattle(2), player: empty(), enemy: empty(), score: 1, enemyBones: 0 }
  state.player[0] = game.makeBoardCard('throatFox')
  const result = game.resolveCombat(state, 'player')
  assert.equal(result.bossAwakened, true)
  assert.equal(result.score, 4)
  assert.equal(result.enemyBones, 3)
  assert.ok(result.enemy.some(card => card?.cardId === 'mireCrow'))
}

{
  const state = { ...game.createBattle(2), player: empty(), enemy: empty(), score: 5 }
  state.player[0] = game.makeBoardCard('mireCrow')
  const result = game.resolveCombat(state, 'player')
  assert.equal(result.phase, 'victory')
  assert.equal(result.winner, 'player')
}

{
  const state = { ...game.createGame(), player: empty(), enemy: empty(), score: 5, turn: 4, sacrifices: 3, summons: 5 }
  state.player[0] = game.makeBoardCard('mireCrow')
  const won = game.resolveCombat(state, 'player')
  const next = game.advanceStage(won, won.rewardChoices[0])
  assert.equal(next.stage, 1)
  assert.equal(next.phase, 'player')
  assert.equal(next.collection.length, won.collection.length + 1)
  assert.equal(next.totalTurns, 4)
  assert.equal(next.sacrifices, 3)
  assert.equal(next.summons, 5)
  assert.equal(next.score, 0)
}

{
  const choices = game.makeRewardChoices()
  assert.equal(choices.length, 3)
  assert.equal(new Set(choices).size, 3)
  assert.equal(game.STAGES.length, 3)
}

// —— 旧物袋 / 道具系统 ——

{
  const state = game.createGame()
  assert.deepEqual(state.items, ['inkVial', 'boneKnife', 'waxSeal'])
  assert.equal(Object.keys(game.ITEMS).length, 3)
  for (const id of state.items) {
    assert.ok(game.ITEMS[id], `${id} 应当有道具定义`)
    assert.ok(game.ITEMS[id].name && game.ITEMS[id].icon && game.ITEMS[id].text)
  }
  assert.equal(game.ITEMS.waxSeal.targeted, true)
  assert.ok(!game.ITEMS.inkVial.targeted)
}

{
  for (let i = 0; i < 20; i++) {
    assert.ok(game.ITEMS[game.makeRewardItem()], '战后道具奖励必须是有效道具')
  }
  const state = { ...game.createGame(), player: empty(), enemy: empty(), score: 5 }
  state.player[0] = game.makeBoardCard('mireCrow')
  const result = game.resolveCombat(state, 'player')
  assert.equal(result.phase, 'reward')
  assert.ok(game.ITEMS[result.rewardItem], 'reward 阶段须生成一件旧物')
}

{
  const board = empty()
  board[0] = { ...game.makeBoardCard('cinderRat'), powerBonus: 1 }
  assert.equal(game.getPower(board[0], board, 0), 1)
  board[1] = game.makeBoardCard('candleIdol')
  board[2] = { ...game.makeBoardCard('mangyWolf'), powerBonus: 1 }
  assert.equal(game.getPower(board[2], board, 2), 4, 'powerBonus 应与烛辉光环叠加')
}

{
  // 蜡封加固后的牌应能打出更高伤害，并承受更多生命
  const state = { ...game.createGame(), player: empty(), enemy: empty(), score: 0 }
  state.player[0] = { ...game.makeBoardCard('mangyWolf'), health: 2, powerBonus: 1 }
  state.enemy[0] = game.makeBoardCard('shellTortoise')
  const result = game.resolveCombat(state, 'player')
  assert.equal(result.enemy[0].health, 1, '3 点攻击打在 4 血碑甲龟上应剩 1')
  assert.equal(result.player[0].health, 1, '棘甲反弹 1 点，加固后的 2 血应能存活')
  assert.equal(result.player[0].powerBonus, 1, '受伤后加固标记应保留')
}

{
  // 道具跨关继承，且战后选中的道具进入旧物袋
  const state = { ...game.createGame(), player: empty(), enemy: empty(), score: 5, turn: 4 }
  state.player[0] = game.makeBoardCard('mireCrow')
  const won = game.resolveCombat(state, 'player')
  const next = game.advanceStage(won, undefined, 'waxSeal')
  assert.equal(next.stage, 1)
  assert.equal(next.items.length, won.items.length + 1)
  assert.equal(next.items[next.items.length - 1], 'waxSeal')
  assert.equal(next.phase, 'player')
  assert.equal(next.totalTurns, 4)
}

{
  // 无效道具 ID 不应污染牌库或旧物袋，且可同时选牌与选道具
  const state = { ...game.createGame(), score: 5, turn: 1 }
  const next = game.advanceStage(state, 'throatFox', 'notAnItem')
  assert.equal(next.items.length, state.items.length)
  assert.equal(next.collection.length, state.collection.length + 1)
  const both = game.advanceStage(state, 'throatFox', 'boneKnife')
  assert.equal(both.collection.length, state.collection.length + 1)
  assert.equal(both.items.length, state.items.length + 1)
  const none = game.advanceStage(state)
  assert.equal(none.collection.length, state.collection.length)
  assert.equal(none.items.length, state.items.length)
}

// —— 起手调度 / 熔牌 / 印记联动 ——

{
  // 起手保底：多局抽样都必须有两张零费牌和一张可衔接的一费血契
  for (let i = 0; i < 200; i++) {
    const deck = game.shuffle(game.createGame().collection)
    const hand = game.makeOpeningHand(deck)
    assert.equal(hand.length, 4)
    assert.equal(deck.length, game.createGame().collection.length - 4)
    const free = hand.filter(id => game.CARDS[id].costType === 'blood' && game.CARDS[id].cost === 0)
    const one = hand.filter(id => game.CARDS[id].costType === 'blood' && game.CARDS[id].cost === 1)
    assert.ok(free.length >= 2, '起手至少两张能立刻落下的零费牌')
    assert.ok(one.length >= 1, '起手至少一张可衔接献祭的一费血契')
  }
}

{
  const state = game.createGame()
  const before = state.hand.length
  const melted = state.hand[2]
  const result = game.recycleCard(state, 2)
  assert.equal(result.hand.length, before, '熔掉一张并补抽一张，手牌总数不变')
  assert.equal(result.bones, state.bones + 1)
  assert.equal(result.recycled, true)
  assert.equal(result.deck[result.deck.length - 1], melted, '被熔的牌回到牌库底')
  assert.equal(result.deck.length, state.deck.length, '弃一张又抽一张，牌库总量不变')
  assert.equal(game.recycleCard(result, 0), result, '每回合只能熔一次')
}

{
  const state = { ...game.createGame(), recycled: true, bones: 4 }
  const result = game.nextPlayerTurn(state)
  assert.equal(result.bones, 5, '每回合例行 +1 骨')
  assert.equal(result.recycled, false)
  assert.equal(result.hasDrawn, false)
  assert.equal(result.turn, state.turn + 1)
}

{
  assert.deepEqual(game.sacrificeRewards(['cinderRat']), { cards: 1, bones: 1 }, '燃墨回赠一张牌')
  assert.deepEqual(game.sacrificeRewards(['mangyWolf']), { cards: 0, bones: 1 })
  assert.deepEqual(game.sacrificeRewards(['cinderRat', 'inkColossus']), { cards: 2, bones: 3 }, '燃墨 + 大额献祭 + 髓契')
}

{
  const board = empty()
  board[0] = game.makeBoardCard('mangyWolf')
  board[1] = game.makeBoardCard('throatFox')
  assert.equal(game.getPower(board[1], board, 1), 4, '同契：相邻同为血契时 +1')
  board[0] = game.makeBoardCard('bonePup')
  assert.equal(game.getPower(board[1], board, 1), 3, '相邻是骨契则不加成')
  board[0] = game.makeBoardCard('candleIdol')
  assert.equal(game.getPower(board[1], board, 1), 5, '烛辉与同契可叠算')
}

{
  const state = { ...game.createGame(), player: empty(), enemy: empty(), bones: 0, enemyBones: 0, score: 0 }
  state.player[0] = game.makeBoardCard('mangyWolf')
  state.enemy[0] = { ...game.makeBoardCard('inkColossus'), health: 1 }
  const result = game.resolveCombat(state, 'player')
  assert.equal(result.enemy[0], null)
  assert.equal(result.bones, 1, '击杀者得骨')
  assert.equal(result.enemyBones, 1, '髓契给死者主人额外留骨')
}

{
  // 费用曲线：不再有开局完全打不出的 3 血 / 4 骨死牌
  for (const [id, def] of Object.entries(game.CARDS)) {
    const ceiling = def.costType === 'blood' ? 2 : 3
    assert.ok(def.cost <= ceiling, `${id} 费用 ${def.cost} 超过曲线上限 ${ceiling}`)
  }
  const recipe = game.createGame().collection
  assert.ok(recipe.filter(id => game.CARDS[id].costType === 'blood' && game.CARDS[id].cost === 0).length >= 4)
  assert.equal(Object.keys(game.SIGILS).length, 8)
}

console.log('24 组测试全部通过：近战、骨头、飞行、反伤、连击、光环、选牌、关卡推进、最终形态、通关结算、旧物袋道具、起手调度、熔牌与印记联动。')
