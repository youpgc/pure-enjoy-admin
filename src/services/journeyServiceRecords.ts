import { BaseService } from '../utils/apiClient'
import type { SupabaseQuery } from '../utils/apiClient'
import type { DateRangeValue } from '../components/common/DateRangeFilter'
import type {
  DbJourneyMeritRecord, DbJourneyRun, DbJourneyProgress, DbJourneyTalentBranch,
} from '../types/database'

// J17. 功德流水（append-only 只读；source_type 三类，balance_after 余额快照）
class JourneyMeritRecordService extends BaseService<DbJourneyMeritRecord> {
  constructor() {
    super('journey_merit_records', {
      defaultOrder: { column: 'created_at', ascending: false },
      select: 'id,user_id,delta,balance_after,source_type,ref_type,ref_id,remark,created_at',
    })
  }

  paginateRecords(
    page: number,
    pageSize: number,
    options?: { sourceType?: string; userIds?: string[]; createdRange?: DateRangeValue | null }
  ) {
    return this.paginate(page, pageSize, (q) => {
      let builder = q
      if (options?.sourceType) builder = builder.eq('source_type', options.sourceType)
      if (options?.userIds && options.userIds.length > 0) {
        builder = builder.in('user_id', options.userIds)
      }
      if (options?.createdRange) {
        builder = builder
          .gte('created_at', options.createdRange.start)
          .lte('created_at', options.createdRange.end)
      }
      return builder
    })
  }
}

// J18. 对局流水（只读；一场对局一条）
class JourneyRunService extends BaseService<DbJourneyRun> {
  constructor() {
    super('journey_runs', {
      defaultOrder: { column: 'created_at', ascending: false },
      select: 'id,user_id,level_no,kills,merit_gained,duration_ms,cleared,type,name,created_at,run_detail',
    })
  }

  paginateRuns(
    page: number,
    pageSize: number,
    options?: { userIds?: string[]; levelNo?: number; cleared?: boolean }
  ) {
    return this.paginate(page, pageSize, (q) => {
      let builder = q
      if (options?.userIds && options.userIds.length > 0) {
        builder = builder.in('user_id', options.userIds)
      }
      if (options?.levelNo !== undefined) builder = builder.eq('level_no', options.levelNo)
      if (options?.cleared !== undefined) builder = builder.eq('cleared', options.cleared)
      return builder
    })
  }
}

// J19. 五行天赋分支静态配置（Admin 可编辑；v4 分支树制，character_code+element+branch_type 唯一）
class JourneyTalentBranchService extends BaseService<DbJourneyTalentBranch> {
  constructor() {
    super('journey_talent_branches', { defaultOrder: { column: 'seq', ascending: true } })
  }

  /// 双键排序：character_code asc → seq asc（查询链上先角色后 seq，
  /// BaseService defaultOrder 的 seq 排在其后属冗余、不影响结果）
  private ordered(query?: (q: SupabaseQuery) => SupabaseQuery): (q: SupabaseQuery) => SupabaseQuery {
    return (q) => {
      const builder = q
        .order('character_code', { ascending: true })
        .order('seq', { ascending: true })
      return query ? query(builder) : builder
    }
  }

  findAll(query?: (q: SupabaseQuery) => SupabaseQuery) {
    return super.findAll(this.ordered(query))
  }

  paginate(page: number, pageSize: number, query?: (q: SupabaseQuery) => SupabaseQuery) {
    return super.paginate(page, pageSize, this.ordered(query))
  }
}

// J20. 局外进度快照（服务端化：一行=一个用户，user_id 为主键；Admin 只读）
class JourneyProgressService extends BaseService<DbJourneyProgress> {
  constructor() {
    super('journey_progress', {
      defaultOrder: { column: 'updated_at', ascending: false },
      select:
        'user_id,merit_balance,farthest_level_no,total_kills,total_merit_earned,talent_pool,talent_levels,unlocked_characters,unlocked_weapons,unlocked_entries,selected_character,last_daily_date,updated_at',
    })
  }

  /// 分页拉取进度快照（updated_at desc）；表未建/查询失败时 BaseService 返回
  /// success=false，由页面兜底显示空态与提示
  listJourneyProgress(options: { page: number; pageSize: number }) {
    return this.paginate(options.page, options.pageSize)
  }
}

// 实例导出

export const journeyMeritRecordService = new JourneyMeritRecordService()

export const journeyRunService = new JourneyRunService()

export const journeyTalentBranchService = new JourneyTalentBranchService()

export const journeyProgressService = new JourneyProgressService()
