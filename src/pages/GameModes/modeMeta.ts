/**
 * 游戏模式管理 · 玩法语义与配置模板常量
 *
 * play_kind = 模式 ↔ 引擎行为的唯一链接（见《游戏模块配置参考文档》§3.2）；
 * 本文件同时约束「play_kind 按所属游戏过滤」与「config 推荐参数模板」，
 * 防止跨游戏错配（历史 match3 配置键错配事故的防再犯措施）。
 */

export interface PlayKindOption {
  value: string
  label: string
}

/** 全量 play_kind（引擎行为码） */
export const PLAY_KIND_OPTIONS: PlayKindOption[] = [
  { value: '2048', label: '2048 · 经典/挑战/限时' },
  { value: '2048_timed', label: '2048 · 限时' },
  { value: '2048_challenge', label: '2048 · 挑战' },
  { value: '2048_endless', label: '2048 · 无尽' },
  { value: 'score', label: '消消乐 · 计分' },
  { value: 'clear', label: '消消乐 · 消除' },
  { value: 'collect', label: '消消乐 · 收集' },
  { value: 'obstacle', label: '消消乐 · 破冰' },
  { value: 'timed', label: '消消乐 · 限时' },
  { value: 'boss', label: '消消乐 · Boss' },
  { value: 'brawl', label: '消消乐 · 乱斗' },
  { value: 'merge', label: '羊了个羊 · 合成' },
  // 俄罗斯方块（2026-10-09）
  { value: 'tetris', label: '俄罗斯方块 · 马拉松' },
  { value: 'tetris_sprint', label: '俄罗斯方块 · 竞速' },
  { value: 'tetris_blitz', label: '俄罗斯方块 · 闪电' },
  { value: 'tetris_challenge', label: '俄罗斯方块 · 挑战' },
  // 俄罗斯方块二期（2026-10-10）
  { value: 'tetris_dig', label: '俄罗斯方块 · 挖掘' },
  { value: 'tetris_survival', label: '俄罗斯方块 · 生存' },
  { value: 'tetris_daily', label: '俄罗斯方块 · 每日挑战' },
  { value: 'tetris_boss', label: '俄罗斯方块 · Boss' },
  { value: 'link', label: '连连看 · 经典/自由' },
  { value: 'link_timed', label: '连连看 · 限时' },
  { value: 'link_challenge', label: '连连看 · 限步' },
]

/** 各游戏允许的 play_kind（与 App 引擎分支一一对应，跨游戏不可混用） */
export const PLAY_KINDS_BY_GAME: Record<string, string[]> = {
  g2048: ['2048', '2048_timed', '2048_challenge', '2048_endless'],
  match3: ['score', 'clear', 'collect', 'obstacle', 'timed', 'boss', 'brawl'],
  sheep: ['merge'],
  tetris: [
    'tetris',
    'tetris_sprint',
    'tetris_blitz',
    'tetris_challenge',
    'tetris_dig',
    'tetris_survival',
    'tetris_daily',
    'tetris_boss',
  ],
  link: ['link', 'link_timed', 'link_challenge'],
}

/** 按游戏编码过滤 play_kind 选项；gameCode 未知（未选游戏）时返回全量 */
export function playKindOptionsFor(gameCode: string | undefined): PlayKindOption[] {
  if (!gameCode) return PLAY_KIND_OPTIONS
  const allowed = PLAY_KINDS_BY_GAME[gameCode]
  if (!allowed) return PLAY_KIND_OPTIONS
  return PLAY_KIND_OPTIONS.filter((o) => allowed.includes(o.value))
}

/**
 * config 推荐参数模板（键名 = App 引擎读取键，见参考文档 §3.3 与 §9 D 表）。
 *
 * 消消乐「方块类型 types」（2026-09-07）：关键难度维度，阈值 4..6
 * （仅 6 种糖果图标）；4 时其他目标指数向上补偿。全模板必带 types。
 * 收集目标 collect 支持 1..N 种类型：[{"type":T,"count":N},...]（type < types）。
 * 破冰附加颜色目标用 iceCollect（同结构）。
 */
export const CONFIG_TEMPLATES: Record<string, Record<string, unknown>> = {
  '2048': { size: 4, target: 2048 },
  '2048_timed': { size: 4, target: 300, time_limit: 90 },
  '2048_challenge': { size: 4, target: 300, max_moves: 100 },
  '2048_endless': { size: 4, target: 2000, noClear: true },
  merge: { types: 6, layers: 2, perType: 3, overlap: 0.7 },
  score: { types: 4, steps: 25, goal: 13800 },
  clear: { types: 4, steps: 30, jelly: 12 },
  collect: {
    types: 4,
    steps: 30,
    collect: [
      { type: 0, count: 30 },
    ],
  },
  obstacle: { types: 4, steps: 40, ice: 20, iceCollect: [{ type: 0, count: 15 }] },
  timed: { types: 4, goal: 16560, time_limit: 90 },
  boss: { types: 4, steps: 30, bossHp: 220 },
  // 俄罗斯方块（2026-10-09，曲线初稿见参考文档 §6.5）
  tetris: {
    lines: 10,
    fall_ms: 1000,
    fall_min: 60,
    level_up_lines: 10,
    speed_factor: 0.85,
  },
  tetris_sprint: { lines: 40, fall_ms: 800, fall_min: 800, level_up_lines: 0 },
  tetris_blitz: {
    score_target: 8000,
    time_limit: 150,
    fall_ms: 900,
    fall_min: 80,
    level_up_lines: 0,
    frenzy: true,
  },
  tetris_challenge: {
    score_target: 5000,
    max_pieces: 60,
    fall_ms: 900,
    fall_min: 900,
    level_up_lines: 0,
  },
  // 俄罗斯方块二期（2026-10-10，曲线初稿见参考文档二期节）
  tetris_dig: { dig_rows: 3, fall_ms: 800, fall_min: 800, level_up_lines: 0 },
  tetris_survival: {
    lines: 10,
    garbage_interval: 20,
    fall_ms: 1000,
    fall_min: 60,
    level_up_lines: 10,
    speed_factor: 0.85,
  },
  tetris_daily: {
    lines: 40,
    fall_ms: 700,
    fall_min: 60,
    level_up_lines: 10,
    speed_factor: 0.85,
    seed_daily: true,
  },
  // 俄罗斯方块三期（2026-10-10，Boss 战）
  tetris_boss: {
    boss_hp: 30,
    garbage_interval: 15,
    fall_ms: 1000,
    fall_min: 80,
    level_up_lines: 10,
    speed_factor: 0.88,
    special_chance: 0.05,
  },
  link: { rows: 15, cols: 8, types: 6 },
  link_timed: { rows: 15, cols: 8, types: 6, time_limit: 110, goal_score: 3600 },
  link_challenge: { rows: 15, cols: 8, types: 6, max_moves: 60 },
}
