import { MAX_JOURNEY_MONSTER_ABILITIES } from './journeyServiceConfig'
import { BaseService, successResponse, errorResponse, handleApiError } from '../utils/apiClient'
import { supabase } from '../utils/supabase'
import type {
  DbJourneyWeaponParam, DbJourneyMonsterParam, DbJourneyMonsterAbility, DbJourneyMonsterAbilityParam, DbJourneyLevelBossFight,
} from '../types/database'

export interface DbJourneyBattleParam {
  id: string
  group_code: string
  param_code: string
  value_num: number | null
  value_text: string | null
  enabled: boolean
  remark: string | null
}

// J17. 法宝数值参数（journey_weapon_params：weapon_id+code 一行一键；
//      App 引擎按法宝 code+参数 code 读取，行缺失回落内置兜底）
class JourneyWeaponParamService extends BaseService<DbJourneyWeaponParam> {
  constructor() {
    super('journey_weapon_params', { defaultOrder: { column: 'weapon_id', ascending: true } })
  }
}

// J18. 妖王能力参数（journey_monster_params：monster_id+code 一行一键；
//      App 引擎按怪物 code+参数 code 读取，行缺失回落内置兜底）
class JourneyMonsterParamService extends BaseService<DbJourneyMonsterParam> {
  constructor() {
    super('journey_monster_params', { defaultOrder: { column: 'monster_id', ascending: true } })
  }

  /// 整包保存：有值行一次 upsert（单条语句，失败整批回滚），留空行一次删除。
  /// 先写后删：写失败不改动删行；删失败保留旧值，避免参数整包丢失。
  /// 两步不具备事务原子性，失败时通过阶段标记告知调用方已生效的部分。
  async saveBundle(
    upserts: { monster_id: string; code: string; value_num: number }[],
    deleteIds: string[],
  ) {
    try {
      if (upserts.length > 0) {
        const { error } = await (supabase.from('journey_monster_params') as any)
          .upsert(upserts, { onConflict: 'monster_id,code' })
        if (error) throw new Error(`写入 ${upserts.length} 项参数失败：${error.message}`)
      }
      if (deleteIds.length > 0) {
        const { error } = await (supabase.from('journey_monster_params') as any)
          .delete().in('id', deleteIds)
        if (error) {
          throw new Error(
            `清空 ${deleteIds.length} 项失败（已写入的 ${upserts.length} 项仍生效，刷新可见）：${error.message}`,
          )
        }
      }
      return successResponse(true)
    } catch (err) {
      return errorResponse<boolean>(handleApiError(err, 'journey_monster_params.saveBundle'))
    }
  }
}

// J28. 妖王能力行（journey_monster_abilities：一妖多能力承载）
class JourneyMonsterAbilityService extends BaseService<DbJourneyMonsterAbility> {
  constructor() {
    super('journey_monster_abilities', {
      defaultOrder: { column: 'monster_id', ascending: true },
    })
  }

  /// 整包保存某妖王的能力行：按 slot 做差异写（新增/更新/删除），
  /// 不整表先删后插——能力专属参数以 ability_id 外键级联，删行会连带清掉
  /// 后台已配好的参数，且插入失败时旧配置不可恢复。
  /// 未显式传 enabled 的行沿用旧值，避免保存名单时把停用状态改回启用。
  async saveForMonster(
    monsterId: string,
    abilities: { slot: number; ability_key: string; enabled?: boolean }[],
  ) {
    if (abilities.length > MAX_JOURNEY_MONSTER_ABILITIES) {
      return errorResponse<boolean>(`每只妖王最多 ${MAX_JOURNEY_MONSTER_ABILITIES} 项能力`)
    }
    if (abilities.some((a) => a.slot < 0 || a.slot >= MAX_JOURNEY_MONSTER_ABILITIES)) {
      return errorResponse<boolean>(`能力槽位必须在 0~${MAX_JOURNEY_MONSTER_ABILITIES - 1} 之间`)
    }
    if (new Set(abilities.map((a) => a.slot)).size !== abilities.length) {
      return errorResponse<boolean>('同一妖王的能力槽位不可重复')
    }
    try {
      const existingRes = await this.findAll((q) => q.eq('monster_id', monsterId))
      if (!existingRes.success) {
        return errorResponse<boolean>(existingRes.errorMessage ?? '读取妖王能力失败')
      }
      const bySlot = new Map((existingRes.data ?? []).map((row) => [row.slot, row]))
      const wanted = new Set(abilities.map((a) => a.slot))
      const removes = (existingRes.data ?? [])
        .filter((row) => !wanted.has(row.slot))
        .map((row) => row.id)
      const inserts = abilities
        .filter((a) => !bySlot.has(a.slot))
        .map((a) => ({
          monster_id: monsterId,
          slot: a.slot,
          ability_key: a.ability_key,
          enabled: a.enabled ?? true,
        }))
      const updates = abilities
        .filter((a) => bySlot.has(a.slot))
        .map((a) => {
          const row = bySlot.get(a.slot)!
          return {
            id: row.id,
            slot: a.slot,
            ability_key: a.ability_key,
            enabled: a.enabled ?? row.enabled,
          }
        })
        .filter((row) => {
          const old = bySlot.get(row.slot)!
          return old.ability_key !== row.ability_key || old.enabled !== row.enabled
        })
      if (removes.length > 0) {
        const { error } = await (supabase.from('journey_monster_abilities') as any)
          .delete().in('id', removes)
        if (error) throw new Error(`移除妖王能力失败：${error.message}`)
      }
      if (inserts.length > 0) {
        const { error } = await (supabase.from('journey_monster_abilities') as any)
          .insert(inserts)
        if (error) throw new Error(`写入妖王能力失败：${error.message}`)
      }
      if (updates.length > 0) {
        const { error } = await (supabase.from('journey_monster_abilities') as any)
          .upsert(updates, { onConflict: 'id' })
        if (error) throw new Error(`更新妖王能力失败：${error.message}`)
      }
      return successResponse(true)
    } catch (err) {
      return errorResponse<boolean>(handleApiError(err, 'journey_monster_abilities.saveForMonster'))
    }
  }
}

// J29. 能力专属参数（journey_monster_ability_params：能力行×参数键）
class JourneyMonsterAbilityParamService extends BaseService<DbJourneyMonsterAbilityParam> {
  constructor() {
    super('journey_monster_ability_params', {
      defaultOrder: { column: 'ability_id', ascending: true },
    })
  }

  /// 整包保存某能力行的参数：有值行 upsert、留空行删除，与怪物参数抽屉同范式。
  async saveBundle(
    upserts: { ability_id: string; code: string; value_num: number }[],
    deleteIds: string[],
  ) {
    try {
      if (upserts.length > 0) {
        const { error } = await (supabase.from('journey_monster_ability_params') as any)
          .upsert(upserts, { onConflict: 'ability_id,code' })
        if (error) throw new Error(`写入 ${upserts.length} 项能力参数失败：${error.message}`)
      }
      if (deleteIds.length > 0) {
        const { error } = await (supabase.from('journey_monster_ability_params') as any)
          .delete().in('id', deleteIds)
        if (error) throw new Error(`清空 ${deleteIds.length} 项能力参数失败：${error.message}`)
      }
      return successResponse(true)
    } catch (err) {
      return errorResponse<boolean>(handleApiError(err, 'journey_monster_ability_params.saveBundle'))
    }
  }
}

// J30. 同关逐战妖王编排（journey_level_boss_fights：一行一场）
class JourneyLevelBossFightService extends BaseService<DbJourneyLevelBossFight> {
  constructor() {
    super('journey_level_boss_fights', {
      defaultOrder: { column: 'fight_no', ascending: true },
    })
  }
}

// J19. 通用战斗参数（group_code+param_code 一行一参数；
//      App 引擎按分组+语义键读取，行缺失/停用回落内置常量）
class JourneyBattleParamService extends BaseService<DbJourneyBattleParam> {
  constructor() {
    super('journey_battle_params', {
      defaultOrder: { column: 'group_code', ascending: true },
    })
  }
}

// 实例导出

export const journeyWeaponParamService = new JourneyWeaponParamService()

export const journeyMonsterParamService = new JourneyMonsterParamService()

export const journeyMonsterAbilityService = new JourneyMonsterAbilityService()

export const journeyMonsterAbilityParamService = new JourneyMonsterAbilityParamService()

export const journeyLevelBossFightService = new JourneyLevelBossFightService()

export const journeyBattleParamService = new JourneyBattleParamService()
