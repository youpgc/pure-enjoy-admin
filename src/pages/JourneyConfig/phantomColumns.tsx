import { Button, Tag, Tooltip, Typography } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import type { DbJourneyPhantomStage } from '../../types/database'
import { JOURNEY_PHANTOM_NAME_MAP } from '../../constants/game'
import common from '../../styles/common.module.css'

const { Text } = Typography

export const PHANTOM_TABLE_PAGE_SIZE = 10
export const PHANTOM_TABLE_SCROLL_X = 1320

/// 幻影场次编辑后回传给容器页的字段集合，与场次表可编辑列一一对应。
export interface PhantomStagePayload {
  code: string
  name: string
  description: string
  tier: number
  phantom_code: string
  enabled: boolean
  monster_pool: string
  guard_count: number
  guard_elite_count: number
  guard_recall_count: number
  guard_recall_size: number
  guard_recall_cd_sec: number
  attr_boost_pct: number
  slot_pick_count: number
  slot_card_count: number
  base_card_count: number
  weapon_pick_count: number
  difficulty: number
  buff_mult: number
  reward_merit: number
  reward_talent: number
  achievement_code: string
  sort_order: number
}

const phantomLabel = (code: string | null | undefined) =>
  (code && JOURNEY_PHANTOM_NAME_MAP[code]) || code || '-'

const poolCodes = (pool: string | null | undefined) =>
  (pool ?? '').split(',').map((s) => s.trim()).filter(Boolean)

/// 列表列按业务聚合：层序与场次固定左侧，操作固定右侧，中间按对手/护卫/进场/奖励顺序排列。
export const buildPhantomColumns = (opts: {
  canWrite: boolean
  onEdit: (row: DbJourneyPhantomStage) => void
}): ColumnsType<DbJourneyPhantomStage> => [
  {
    title: '层序',
    dataIndex: 'tier',
    key: 'tier',
    width: 70,
    fixed: 'left',
    sorter: (a, b) => (a.tier ?? 0) - (b.tier ?? 0),
  },
  {
    title: '场次',
    key: 'name',
    width: 220,
    fixed: 'left',
    render: (_: unknown, r) => (
      <div style={{ lineHeight: 1.5 }}>
        <div>
          <Text strong>{phantomLabel(r.phantom_code)}</Text>
        </div>
        <Text type="secondary" className={common.smallText}>{r.code}</Text>
        {r.description ? (
          <div>
            <Tooltip title={r.description}>
              <Text type="secondary" className={common.smallText} ellipsis>
                {r.description}
              </Text>
            </Tooltip>
          </div>
        ) : null}
      </div>
    ),
  },
  {
    title: '试炼对手',
    dataIndex: 'phantom_code',
    key: 'phantom_code',
    width: 120,
    render: (v: string | null) =>
      v ? (
        <Tooltip title={v}>{phantomLabel(v)}</Tooltip>
      ) : (
        <Text type="secondary">-</Text>
      ),
  },
  {
    title: (
      <Tooltip title="不选护卫时，游戏会随机安排护卫；护卫清空后可按次数补充，等待时间到就再补一批。">
        护卫安排
      </Tooltip>
    ),
    key: 'guard',
    width: 180,
    render: (_: unknown, r) => {
      const pool = poolCodes(r.monster_pool)
      const recall = r.guard_recall_count ?? 0
      return (
        <div style={{ lineHeight: 1.5 }}>
          <div>护卫 {r.guard_count ?? 0} / 精英 {r.guard_elite_count ?? 0}</div>
          <Tooltip title={pool.length ? pool.join('、') : '未指定，随机安排'}>
            <Text type="secondary" className={common.smallText}>
              {pool.length ? `护卫 ${pool.length} 种` : '随机怪物'}
            </Text>
          </Tooltip>
          <div>
            {recall > 0 ? (
              <Tooltip title="护卫清空后补充：次数 / 每次数量 / 等待秒数">
                <Text type="secondary" className={common.smallText}>
                  可补充 {recall} 次 · 每次 {r.guard_recall_size ?? 0} 只 · 等待 {r.guard_recall_cd_sec ?? 0} 秒
                </Text>
              </Tooltip>
            ) : (
              <Text type="secondary" className={common.smallText}>不补充</Text>
            )}
          </div>
        </div>
      )
    },
  },
  {
    title: (
      <Tooltip title="进入本场时，玩家生命、护甲、攻击和伤害按此比例提升；槽位选卡是玩家可分配到维度槽的总等级数，每级消耗一次；基础属性次数是等级对应选卡扣除维度槽与法宝后的余量，由玩家在攻击/生命/移速/回复/拾取间自由分配；槽位数限制可选择的维度槽种类，法宝是进场可选数量。">
        进场加成
      </Tooltip>
    ),
    key: 'entry',
    width: 200,
    render: (_: unknown, r) => (
      <div style={{ lineHeight: 1.5 }}>
        <div>属性 +{Math.round((r.attr_boost_pct ?? 0) * 100)}%</div>
        <Text type="secondary" className={common.smallText}>
          槽位选卡 {r.slot_card_count ?? 0} 次（最多 {r.slot_pick_count ?? 0} 槽）
        </Text>
        <div>
          <Text type="secondary" className={common.smallText}>
            基础属性 {r.base_card_count ?? 0} 次 · 法宝 {r.weapon_pick_count ?? 0}
          </Text>
        </div>
      </div>
    ),
  },
  {
    title: (
      <Tooltip title="难度决定进场等级，难度越高幻影和护卫也越强；维度槽等级、基础属性与法宝由玩家在进场页用选卡次数自行分配，每完成一轮下一轮再强一档。等级换算系数与提升比例在「战斗参数 → 幻影试炼」统一调整。">
        挑战强度
      </Tooltip>
    ),
    key: 'challenge',
    width: 120,
    render: (_: unknown, r) => `难度 ${r.difficulty ?? 0} · 强度 ${r.buff_mult ?? 0} 倍`,
  },
  {
    title: '通关奖励',
    key: 'reward',
    width: 160,
    render: (_: unknown, r) => (
      <div style={{ lineHeight: 1.5 }}>
        <div>功德 {r.reward_merit ?? 0} · 天赋 {r.reward_talent ?? 0}</div>
        {r.achievement_code ? (
          <Tooltip title={r.achievement_code}>
            <Text type="secondary" className={common.smallText}>成就编号 {r.achievement_code}</Text>
          </Tooltip>
        ) : (
          <Text type="secondary" className={common.smallText}>无成就</Text>
        )}
      </div>
    ),
  },
  { title: '展示顺序', dataIndex: 'sort_order', key: 'sort_order', width: 80 },
  {
    title: '开放状态',
    dataIndex: 'enabled',
    key: 'enabled',
    width: 80,
    render: (v: boolean | null) => (v !== false ? <Tag color="green">开放</Tag> : <Tag>关闭</Tag>),
  },
  {
    title: '操作',
    key: 'action',
    width: 90,
    fixed: 'right',
    render: (_: unknown, r) => (
      <Button size="small" disabled={!opts.canWrite} onClick={() => opts.onEdit(r)}>
        编辑
      </Button>
    ),
  },
]
