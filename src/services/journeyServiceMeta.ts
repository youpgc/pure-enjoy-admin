import { BaseService } from '../utils/apiClient'
import type { ApiResponse } from '../utils/apiClient'
import type {
  DbJourneyUnlockEntry, DbJourneyGlobals, DbJourneyWeaponSlot, DbJourneyUpgradeCard, DbJourneyBuildPreset,
} from '../types/database'

export interface DbJourneySlotExclusiveGroup {
  id: string
  code: string
  name: string
  slot_codes: string
  sort_order: number
  enabled: boolean
  remark: string | null
}

// J15. 全局参数（单行表：id 恒为 1；同屏怪上限等运营参数）
class JourneyGlobalsService extends BaseService<DbJourneyGlobals> {
  constructor() {
    super('journey_globals', { defaultOrder: { column: 'id', ascending: true } })
  }

  /// 读取单行（表未就绪/行缺失时返回 null，不抛异常）
  async findSingleton(): Promise<DbJourneyGlobals | null> {
    const res = await this.findAll()
    return res.data?.[0] ?? null
  }
}

// J3. 武器维度槽定义（6 主动槽=维度槽：属性/特效，等级上限后台可调）
class JourneyWeaponSlotService extends BaseService<DbJourneyWeaponSlot> {
  constructor() {
    super('journey_weapon_slots', {
      defaultOrder: { column: 'sort_order', ascending: true },
    })
  }
}

class JourneySlotExclusiveGroupService extends BaseService<DbJourneySlotExclusiveGroup> {
  constructor() {
    super('journey_slot_exclusive_groups', {
      defaultOrder: { column: 'sort_order', ascending: true },
    })
  }
}

// 基础值成长卡（三选一五张常驻成长项：名称/数值/权重/入池后台可配）
class JourneyUpgradeCardService extends BaseService<DbJourneyUpgradeCard> {
  constructor() {
    super('journey_upgrade_cards', {
      defaultOrder: { column: 'sort_order', ascending: true },
    })
  }
}

// 统一解锁规则（维度槽/法宝/被动/能力）：一行一目标的条件与功德定价
class JourneyUnlockEntryService extends BaseService<DbJourneyUnlockEntry> {
  constructor() {
    super('journey_unlock_entries', {
      defaultOrder: { column: 'code', ascending: true },
    })
  }
}

// J17. 推荐组合方案（一行一套，必带槽位与附加条件由后台配置）
class JourneyBuildPresetService extends BaseService<DbJourneyBuildPreset> {
  constructor() {
    super('journey_build_presets', {
      defaultOrder: { column: 'sort_order', ascending: true },
    })
  }

  /// 新增时不传服务端生成的 id/时间戳，由数据库默认值填充。
  async create(
    data: Omit<DbJourneyBuildPreset, 'id' | 'created_at' | 'updated_at'>,
  ): Promise<ApiResponse<DbJourneyBuildPreset>> {
    return super.create(data as Omit<DbJourneyBuildPreset, 'id' | 'created_at'>)
  }
}

// 实例导出

export const journeyGlobalsService = new JourneyGlobalsService()

export const journeyWeaponSlotService = new JourneyWeaponSlotService()

export const journeySlotExclusiveGroupService = new JourneySlotExclusiveGroupService()

export const journeyUpgradeCardService = new JourneyUpgradeCardService()

export const journeyUnlockEntryService = new JourneyUnlockEntryService()

export const journeyBuildPresetService = new JourneyBuildPresetService()
