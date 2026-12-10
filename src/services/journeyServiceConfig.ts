import { BaseService, successResponse, errorResponse, handleApiError } from '../utils/apiClient'
import type { ApiResponse } from '../utils/apiClient'
import type { EndlessRebuildRow } from '../utils/journeyExpPool'
import { supabase } from '../utils/supabase'
import type {
  DbJourneyRegion, DbJourneyMapObject, DbJourneyHeatZone, DbJourneyWave, DbJourneyMonster, DbJourneyWeapon, DbJourneyWeaponLevel, DbJourneyEvoRecipe, DbJourneyPickup, DbJourneyDrop, DbJourneyDailyMap, DbJourneyPhantomStage, DbJourneyEndlessWave, DbJourneyLevel, DbJourneyCharacterAuraParam, DbJourneyRealmTitle, DbJourneyManifestStage, DbJourneyCharacter, DbJourneyRelicUnlock,
} from '../types/database'

export const MAX_JOURNEY_MONSTER_ABILITIES = 16

// J1. 区域（关卡分组）
class JourneyRegionService extends BaseService<DbJourneyRegion> {
  constructor() {
    super('journey_regions', { defaultOrder: { column: 'seq', ascending: true } })
  }
}

// J3. 地图参照物（按关卡）
class JourneyMapObjectService extends BaseService<DbJourneyMapObject> {
  constructor() {
    super('journey_map_objects', { defaultOrder: { column: 'kind', ascending: true } })
  }
}

// J4. 密度热区（按关卡）
class JourneyHeatZoneService extends BaseService<DbJourneyHeatZone> {
  constructor() {
    super('journey_heat_zones', { defaultOrder: { column: 'kind', ascending: true } })
  }
}

// J5. 波次（按关卡时间轴）
class JourneyWaveService extends BaseService<DbJourneyWave> {
  constructor() {
    super('journey_waves', { defaultOrder: { column: 'seq', ascending: true } })
  }
}

// J6. 怪物静态属性
class JourneyMonsterService extends BaseService<DbJourneyMonster> {
  constructor() {
    super('journey_monsters', { defaultOrder: { column: 'code', ascending: true } })
  }
}

// J7. 法宝主表（三分类合一；被动加持数值在法宝参数页签配置，attr_key/value 已停用）
class JourneyWeaponService extends BaseService<DbJourneyWeapon> {
  constructor() {
    super('journey_weapons', { defaultOrder: { column: 'code', ascending: true } })
  }
}

// J8. 法宝分级数值（1~8 级）
class JourneyWeaponLevelService extends BaseService<DbJourneyWeaponLevel> {
  constructor() {
    super('journey_weapon_levels', { defaultOrder: { column: 'lv', ascending: true } })
  }

  findAllByWeapon(weaponId: string) {
    return this.findAll((q) => q.eq('weapon_id', weaponId))
  }
}

// J9. 炼化配方（表顺序=宝箱多命中优先级）
class JourneyEvoRecipeService extends BaseService<DbJourneyEvoRecipe> {
  constructor() {
    super('journey_evo_recipes', { defaultOrder: { column: 'seq', ascending: true } })
  }
}

// J10. 拾取物
class JourneyPickupService extends BaseService<DbJourneyPickup> {
  constructor() {
    super('journey_pickups', { defaultOrder: { column: 'code', ascending: true } })
  }
}

// J11. 掉落表（按 table_code 聚组）
class JourneyDropService extends BaseService<DbJourneyDrop> {
  constructor() {
    super('journey_drops', { defaultOrder: { column: 'table_code', ascending: true } })
  }
}

// J12. 角色（解锁=通关关卡号+功德门槛）
class JourneyCharacterService extends BaseService<DbJourneyCharacter> {
  constructor() {
    super('journey_characters', { defaultOrder: { column: 'unlock_level_no', ascending: true } })
  }
}

// J12a. 西行关卡专属属性（journey_levels：一行一关，由 config jsonb 拆列；
//       level_id=game_levels.id，后台关卡表单按关 upsert）
class JourneyLevelService extends BaseService<DbJourneyLevel> {
  constructor() {
    super('journey_levels', { defaultOrder: { column: 'level_id', ascending: true } })
  }

  /// 按西行分类筛选（region_code / level_kind）取匹配的 level_id 集合。
  /// 全表行数=关卡数（约 81），一次取回在内存过滤，避免 embedded join 的
  /// 复杂查询语法；返回值传给 gameLevelService.paginateByGame 作白名单。
  async filterLevelIds(
    filter: { key: 'region_code' | 'level_kind'; value: string } | undefined,
  ): Promise<ApiResponse<string[]>> {
    try {
      const res = await this.findAll()
      if (!res.success) return errorResponse<string[]>(res.errorMessage ?? 'journey_levels 查询失败')
      const rows = (res.data ?? []).filter(
        (row) => !filter || row[filter.key] === filter.value,
      )
      return successResponse(rows.map((row) => row.level_id))
    } catch (err) {
      return errorResponse<string[]>(handleApiError(err, 'journey_levels.filterLevelIds'))
    }
  }

  /// 按关卡 id 集合批量读取属性，返回 level_id→属性 映射（列表合并展示用）。
  async findMapByLevels(levelIds: string[]): Promise<Map<string, DbJourneyLevel>> {
    if (levelIds.length === 0) return new Map()
    const res = await this.findAll((q) => q.in('level_id', levelIds))
    return new Map((res.data ?? []).map((row) => [row.level_id, row]))
  }

  /// 按关卡 id upsert（level_id 为主键，冲突即更新）；行缺失字段不写，
  /// 由调用方组装完整属性对象。
  async saveByLevel(levelId: string, values: Partial<DbJourneyLevel>) {
    try {
      const { error } = await (supabase.from('journey_levels') as any)
        .upsert({ level_id: levelId, ...values, updated_at: new Date().toISOString() },
          { onConflict: 'level_id' })
      if (error) throw error
      return successResponse(true)
    } catch (err) {
      return errorResponse<boolean>(handleApiError(err, 'journey_levels.saveByLevel'))
    }
  }
}

// J12b. 角色光环参数（journey_character_aura_params：一行一键）
class JourneyCharacterAuraParamService extends BaseService<DbJourneyCharacterAuraParam> {
  constructor() {
    super('journey_character_aura_params', {
      defaultOrder: { column: 'character_code', ascending: true },
    })
  }
}

// J12c. 角色境界名号（journey_realm_titles：一行一档，tier 0~8）
class JourneyRealmTitleService extends BaseService<DbJourneyRealmTitle> {
  constructor() {
    super('journey_realm_titles', {
      defaultOrder: { column: 'character_code', ascending: true },
    })
  }
}

// J14. 图鉴解锁（达成资格+功德定价）
class JourneyRelicUnlockService extends BaseService<DbJourneyRelicUnlock> {
  constructor() {
    super('journey_relic_unlocks', { defaultOrder: { column: 'seq', ascending: true } })
  }
}

// J15. 每日游历地图（后台可配地图列表；App 端每日任选一图，进入即计次）
class JourneyDailyMapService extends BaseService<DbJourneyDailyMap> {
  constructor() {
    super('journey_daily_maps', { defaultOrder: { column: 'sort', ascending: true } })
  }
}

// J15a. 幻影试炼场次（一行一场，tier 决定解锁顺序）
class JourneyPhantomStageService extends BaseService<DbJourneyPhantomStage> {
  constructor() {
    super('journey_phantom_stages', { defaultOrder: { column: 'sort_order', ascending: true } })
  }

  /// 目标时长不参与幻影配置编辑，新增时由数据库默认值填充。
  async create(
    data: Omit<DbJourneyPhantomStage, 'id' | 'created_at' | 'duration_target_sec'>,
  ): Promise<ApiResponse<DbJourneyPhantomStage>> {
    return super.create(data as Omit<DbJourneyPhantomStage, 'id' | 'created_at'>)
  }
}

// J16. 无尽妖潮波次（独立表单；wave_no 1..99，boss_count>0 即妖王波，妖王种类引擎随机）
class JourneyEndlessWaveService extends BaseService<DbJourneyEndlessWave> {
  constructor() {
    super('journey_endless_waves', { defaultOrder: { column: 'wave_no', ascending: true } })
  }

  /// 按经验池曲线批量重算 99 波（只写数量/精英数/倍率，妖王波怪种保留）。
  async rebuildByExpPool(rows: EndlessRebuildRow[]) {
    try {
      const { error } = await (supabase.from('journey_endless_waves') as any)
        .upsert(rows, { onConflict: 'wave_no' })
      if (error) throw error
      return successResponse(true)
    } catch (err) {
      return errorResponse<boolean>(handleApiError(err, 'journey_endless_waves.rebuildByExpPool'))
    }
  }
}

// 实例导出

export const journeyRegionService = new JourneyRegionService()

export const journeyMapObjectService = new JourneyMapObjectService()

export const journeyHeatZoneService = new JourneyHeatZoneService()

export const journeyWaveService = new JourneyWaveService()

export const journeyMonsterService = new JourneyMonsterService()

export const journeyWeaponService = new JourneyWeaponService()

export const journeyWeaponLevelService = new JourneyWeaponLevelService()

export const journeyEvoRecipeService = new JourneyEvoRecipeService()

export const journeyPickupService = new JourneyPickupService()

export const journeyDropService = new JourneyDropService()

export const journeyCharacterService = new JourneyCharacterService()

export const journeyLevelService = new JourneyLevelService()

export const journeyCharacterAuraParamService = new JourneyCharacterAuraParamService()

export const journeyRealmTitleService = new JourneyRealmTitleService()

class JourneyManifestStageService extends BaseService<DbJourneyManifestStage> {
  constructor() {
    super('journey_manifest_stages', {
      defaultOrder: { column: 'character_code', ascending: true },
    })
  }
}

export const journeyManifestStageService = new JourneyManifestStageService()

export const journeyRelicUnlockService = new JourneyRelicUnlockService()

export const journeyDailyMapService = new JourneyDailyMapService()

export const journeyPhantomStageService = new JourneyPhantomStageService()

export const journeyEndlessWaveService = new JourneyEndlessWaveService()
