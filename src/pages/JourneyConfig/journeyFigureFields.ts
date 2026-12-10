import {
  JOURNEY_AI_TIER_MAP,
  JOURNEY_BOSS_ABILITY_MAP,
  JOURNEY_FIGURE_TYPE_MAP,
} from '../../constants/game'
import type { JourneyFieldDef } from './journeyTabSchema'

// 人物字段：敌方角色（journey_monsters）与出战角色（journey_characters）
// 共用出身/形态/称谓三列，故与两表的完整字段清单一并聚合到本 part。

const opts = (
  map: Record<string, { color: string; label: string }>
): { value: string; label: string }[] =>
  Object.entries(map).map(([value, v]) => ({ value, label: v.label }))

const mapOf = (
  map: Record<string, { color: string; label: string }>
) => map

// 出身/形态/称谓：两表同构，按原著归类且后台可改。
export const figureTypeFields: JourneyFieldDef[] = [
  {
    name: 'origin_type', label: '出身', type: 'select', width: 90,
    options: opts(JOURNEY_FIGURE_TYPE_MAP), enumMap: mapOf(JOURNEY_FIGURE_TYPE_MAP),
    placeholder: '原本来历',
  },
  {
    name: 'manifest_type', label: '形态', type: 'select', width: 90,
    options: opts(JOURNEY_FIGURE_TYPE_MAP), enumMap: mapOf(JOURNEY_FIGURE_TYPE_MAP),
    placeholder: '当前身份',
  },
  { name: 'figure_title', label: '称谓', type: 'text', width: 200, placeholder: '如 圣婴大王·红孩儿' },
]

// ---- 敌方角色 ----
export const monsterFields: JourneyFieldDef[] = [
  { name: 'code', label: '编码', type: 'text', required: true, width: 140 },
  { name: 'name', label: '名称', type: 'text', required: true, width: 120 },
  {
    name: 'ai_tier', label: 'AI 档', type: 'select', required: true, width: 90,
    options: opts(JOURNEY_AI_TIER_MAP), enumMap: mapOf(JOURNEY_AI_TIER_MAP),
  },
  { name: 'base_hp', label: '基础血量', type: 'number', required: true, min: 1, width: 100 },
  { name: 'base_speed', label: '基础移速', type: 'number', required: true, step: 0.1, min: 0, width: 100 },
  { name: 'contact_damage', label: '接触伤害', type: 'number', required: true, min: 0, width: 100 },
  { name: 'size_scale', label: '体型缩放', type: 'number', step: 0.1, min: 0.1, width: 100 },
  { name: 'exp_drop', label: '经验掉落', type: 'number', min: 0, width: 100 },
  { name: 'merit_drop', label: '功德掉落', type: 'number', min: 0, width: 100 },
  { name: 'drop_table_code', label: '掉落表', type: 'text', width: 150, placeholder: '匹配掉落表 table_code（如 monster_normal_late）' },
  { name: 'behavior', label: '机制行为', type: 'text', placeholder: '如 charge 冲撞', width: 110 },
  {
    name: 'ability_key', label: '妖王能力', type: 'select', width: 200,
    options: opts(JOURNEY_BOSS_ABILITY_MAP), enumMap: mapOf(JOURNEY_BOSS_ABILITY_MAP),
    placeholder: '空=无特殊能力（仅妖王生效）',
  },
  { name: 'sprite_key', label: '资源键', type: 'text', hideInTable: true },
  ...figureTypeFields,
]

// ---- 出战角色 ----
export const characterFields: JourneyFieldDef[] = [
  { name: 'code', label: '编码', type: 'text', required: true, width: 110 },
  { name: 'name', label: '名称', type: 'text', required: true, width: 100 },
  { name: 'base_hp', label: '基础血量', type: 'number', required: true, min: 1, width: 100 },
  { name: 'base_attack', label: '基础攻击', type: 'number', min: 0, width: 100 },
  { name: 'armor', label: '初始护甲', type: 'number', min: 0, width: 100 },
  { name: 'aura_name', label: '光环名', type: 'text', width: 110 },
  { name: 'aura_desc', label: '光环说明', type: 'textarea', hideInTable: true },
  { name: 'weapon_code', label: '特性法宝', type: 'select', optionsFrom: 'weaponsByCode', width: 150 },
  { name: 'unlock_level_no', label: '解锁关卡号', type: 'number', required: true, min: 1, max: 81, width: 110 },
  { name: 'unlock_merit_cost', label: '解锁功德', type: 'number', required: true, min: 0, width: 100 },
  { name: 'enabled', label: '开放', type: 'switch', width: 80 },
  { name: 'sprite_key', label: '资源键', type: 'text', hideInTable: true },
  ...figureTypeFields,
]
