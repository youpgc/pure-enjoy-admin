/// 西行通用战斗参数字典（journey_battle_params）。
/// 一行一参数，按 group_code 分组、param_code 标识语义键；
/// default 与 App 端内置兜底常量一致：参数表未配置时 App 回落该值，行为不变。
/// 本字典是后台编辑界面的中文名/类型/取值范围单一真源。
/// 历史遗留键名以中文名为准：blind_damage 现表「致盲期对妖未命中率」，
/// 键名沿用旧称不改（改键需同步线上配置与 App 读取点），语义以 label 为准。

export type BattleParamKind = 'number' | 'percent' | 'duration' | 'integer'

export interface BattleParamDef {
  /// 参数键（对应 journey_battle_params.param_code）
  code: string
  /// 中文名
  label: string
  /// 值类型：决定输入控件与步进
  kind: BattleParamKind
  /// 缺省值（与 App 兜底一致，仅作输入框占位与"未配置"提示）
  default: number
  /// 允许范围
  min?: number
  max?: number
  step?: number
  /// 单位/口径说明
  hint?: string
}

export interface BattleParamGroupDef {
  /// 分组码（对应 journey_battle_params.group_code）
  code: string
  /// 分组中文名（二级 tab 标题）
  label: string
  /// 分组说明
  intro: string
  params: BattleParamDef[]
}

export const JOURNEY_BATTLE_PARAM_GROUPS: BattleParamGroupDef[] = [
  {
    code: 'damage',
    label: '伤害结算',
    intro: '伤害节拍、护甲与暴击口径、虚弱与增伤上限。参数未配置时回落 App 内置值。',
    params: [
      { code: 'hurt_interval', label: '接触伤害节拍(秒)', kind: 'duration', default: 0.5, min: 0.05, max: 5, step: 0.05 },
      { code: 'player_armor_cap', label: '玩家护甲减伤上限', kind: 'percent', default: 0.75, min: 0, max: 0.95, step: 0.01, hint: '保底承伤 1−该值；缺省 0.75 使袈裟+护甲槽叠加后护甲槽仍有收益（0.60 时 120 甲即触顶、维度槽失效）' },
      { code: 'weaken_mult', label: '虚弱期伤害系数', kind: 'number', default: 0.5, min: 0, max: 1, step: 0.05, hint: '金刚琢虚弱' },
      { code: 'amp_cap', label: '增伤合计上限', kind: 'number', default: 2.0, min: 0, max: 10, step: 0.1, hint: '对应 +200%' },
      { code: 'crit_rate_cap', label: '暴击率上限', kind: 'percent', default: 0.6, min: 0, max: 1, step: 0.01 },
      { code: 'crit_dmg_min', label: '暴击伤害下限', kind: 'number', default: 1.0, min: 1, max: 3, step: 0.05 },
      { code: 'crit_dmg_cap', label: '暴击伤害上限', kind: 'number', default: 2.0, min: 1, max: 5, step: 0.05 },
    ],
  },
  {
    code: 'weapon',
    label: '武器与汲取穿刺',
    intro: '命中豁免、穿刺与汲取基准/上限、领域脉冲周期/扩散半径/驻留递增封顶、灼烧等级成长与法宝灼烧比例/时长、弹道目标上限与弹体寿命，及生机/金刚/回元/护体/缚灵五槽的周期与上限；另含嗜血/背水的低血阈值、超音速的移速档距与档数上限、乾坤/淬毒的护盾基数与毒伤比例和持续时长。各槽每级增量仍在「武器维度槽」表配置。',
    params: [
      { code: 'hit_cd', label: '单扇叶命中豁免(秒)', kind: 'duration', default: 0.3, min: 0.05, max: 2, step: 0.05, hint: '同一扇叶命中后在该窗口内不再结算伤害与命中效果，扇叶之间互不共享' },
      { code: 'knockback_cd', label: '击退按目标冷却(秒)', kind: 'duration', default: 0.3, min: 0, max: 5, step: 0.05, hint: '仅环绕扇叶命中触发击退；同一目标在该窗口内只结算一次物理位移，与单扇叶命中豁免独立' },
      { code: 'burn_dwell_sec', label: '灼烧驻留触发(秒)', kind: 'duration', default: 1, min: 0.1, max: 30, step: 0.1, hint: '处于武器臂展圆内累计驻留满该时长即点燃全部灼烧，每满一次续燃；离开范围清零' },
      { code: 'field_pulse_period_sec', label: '领域脉冲周期(秒)', kind: 'duration', default: 1.5, min: 0.1, max: 60, step: 0.1, hint: '八卦炉真火/紫金葫芦每1.5秒触发一次范围真实伤害；领域内驻留怪另按每秒结算' },
      { code: 'field_pulse_radius_ratio', label: '脉冲扩散半径(臂长倍数)', kind: 'number', default: 0.3, min: 0.01, max: 5, step: 0.05, hint: '脉冲以领域内每只怪为起点向外扩散，半径=武器臂长×该倍数，可波及臂展外怪物' },
      { code: 'field_dwell_cap_mult', label: '领域驻留封顶倍率', kind: 'number', default: 6, min: 1, max: 20, step: 0.5, hint: '驻留越久伤害越高：伤害=分级数值×驻留倍率，倍率由1线性升到该封顶值' },
      { code: 'field_dwell_cap_sec', label: '驻留达封顶秒数', kind: 'duration', default: 6, min: 0.5, max: 60, step: 0.5, hint: '怪在领域内连续驻留满该秒数时倍率封顶；离开范围清零重新累计' },
      { code: 'burn_level_growth', label: '灼烧等级成长', kind: 'percent', default: 0.04, min: 0, max: 0.2, step: 0.01, hint: '武器灼烧槽增益=槽值×槽等级×(1+(角色等级−1)×该值)；灼烧不随驻留递增，只靠升级与角色等级提升' },
      { code: 'attack_burn_ratio', label: '法宝灼烧伤害比例', kind: 'percent', default: 0.25, min: 0, max: 2, step: 0.01, hint: '弹道灼烧=命中伤害×该比例；领域灼烧=领域每秒伤害基准×该比例。灼烧为固定伤害，不随驻留递增' },
      { code: 'attack_burn_sec', label: '法宝灼烧持续时间(秒)', kind: 'duration', default: 2, min: 0.1, max: 30, step: 0.1, hint: '弹道灼烧与领域灼烧各自的点燃时长；按来源独立计时，不同来源互不覆盖' },
      { code: 'attack_target_cap', label: '弹道单次目标上限', kind: 'number', default: 3, min: 1, max: 20, step: 1, hint: '每颗弹体或每次光束扫击最多命中几只怪' },
      { code: 'attack_shot_life_sec', label: '弹体存在时间(秒)', kind: 'duration', default: 8, min: 0.5, max: 60, step: 0.5, hint: '穿透弹/回旋弹飞行超时强制销毁，兜底异常射程或速度配置；正常按射程到头或返程销毁' },
      { code: 'pierce_base', label: '穿刺基准比例', kind: 'percent', default: 0.1, min: 0, max: 1, step: 0.01 },
      { code: 'pierce_cap', label: '穿刺比例上限', kind: 'percent', default: 0.3, min: 0, max: 1, step: 0.01 },
      { code: 'lifesteal_base', label: '汲取基准比例', kind: 'percent', default: 0.03, min: 0, max: 1, step: 0.005 },
      { code: 'lifesteal_cap', label: '汲取比例上限', kind: 'percent', default: 0.2, min: 0, max: 1, step: 0.01 },
      { code: 'lifesteal_floor', label: '汲取保底回血(点)', kind: 'number', default: 2, min: 0, max: 100, step: 1 },
      { code: 'lifesteal_sec_cap', label: '汲取秒窗上限(最大生命比例)', kind: 'percent', default: 0.1, min: 0, max: 1, step: 0.01 },
      { code: 'vitality_cap', label: '生机·生命上限加成上限', kind: 'percent', default: 0.6, min: 0, max: 0.95, step: 0.05 },
      { code: 'ward_cap', label: '金刚·受击减伤上限', kind: 'percent', default: 0.5, min: 0, max: 0.9, step: 0.05 },
      { code: 'recovery_period', label: '回元·触发周期(秒)', kind: 'duration', default: 4, min: 1, max: 60, step: 1 },
      { code: 'recovery_cap', label: '回元·单次回血上限', kind: 'percent', default: 0.5, min: 0, max: 1, step: 0.05 },
      { code: 'shield_period', label: '护体·触发周期(秒)', kind: 'duration', default: 4, min: 1, max: 60, step: 1 },
      { code: 'slow_cap', label: '缚灵·减速上限', kind: 'percent', default: 0.7, min: 0, max: 0.95, step: 0.05 },
      { code: 'slow_hold_sec', label: '缚灵·离圈减速保持(秒)', kind: 'duration', default: 0.6, min: 0, max: 5, step: 0.1 },
      { code: 'bloodlust_min_hp_ratio', label: '嗜血·最低血量阈值', kind: 'percent', default: 0.1, min: 0.01, max: 1, step: 0.01, hint: '血量降到该比例时嗜血攻速升满档；每缺失 10% 血量升 1 档，满血仍享基础加成' },
      { code: 'desperation_min_hp_ratio', label: '背水·最低血量阈值', kind: 'percent', default: 0.1, min: 0.01, max: 1, step: 0.01, hint: '血量降到该比例时背水增伤升满档；档位规则与嗜血相同' },
      { code: 'qiankun_base', label: '乾坤·命中护盾基数', kind: 'number', default: 20, min: 0, max: 500, step: 5, hint: '1 级命中获盾点数；每级增量在武器维度槽 qiankun 行的 value_per_level 配置，总上限=最大生命' },
      { code: 'qiankun_shield_cd', label: '乾坤·获盾冷却(秒)', kind: 'number', default: 0.5, min: 0, max: 10, step: 0.1, hint: '每次命中获盾后进入全局冷却，冷却内不再获盾；回盾速率=单次获盾点数÷冷却，与分身扇叶数无关。默认0.5秒（9级=100盾→200盾/秒）；0=不限制（回到按点数无冷却，可能站撸无敌）' },
      { code: 'poison_base', label: '淬毒·基础毒伤比例', kind: 'percent', default: 0.05, min: 0, max: 1, step: 0.005, hint: '1 级每秒毒伤=伤害基础值（武器伤害+等级攻击+角色基础攻击）×该比例；每级增量在武器维度槽 poison 行配置；真实伤害、不可叠加、二次命中重置时长' },
      { code: 'poison_sec', label: '淬毒·持续秒数', kind: 'duration', default: 5, min: 0.5, max: 30, step: 0.5, hint: '同一目标单次中毒持续时长；二次命中按该时长重置' },
      { code: 'supersonic_step_px', label: '超音速·每档移速(px/s)', kind: 'number', default: 30, min: 1, max: 1000, step: 5, hint: '静态移速超出基础移速多少 px/s 计一档；静态移速=基础移速×移速乘区，不含减速/定身' },
      { code: 'supersonic_tier_cap', label: '超音速·档数上限', kind: 'number', default: 10, min: 0, max: 100, step: 1, hint: '超出基准可计的档数上限；每级增伤在「武器维度槽」超音速行的 value_per_level 配置，该槽自身不加移速' },
      { code: 'heavy_strike_spin_floor', label: '重击·转速乘区下限', kind: 'percent', default: 0.55, min: 0, max: 1, step: 0.05, hint: '重击扣减后的环绕转速乘区不低于该值；每级降速 5%，每级增伤在「武器维度槽」重击行的 value_per_level 配置' },
      { code: 'burden_move_speed_floor', label: '负重·移速乘区下限', kind: 'percent', default: 0.35, min: 0, max: 1, step: 0.05, hint: '负重扣减后的移速乘区不低于该值，保留 35% 基础移速仍可走位；每级降速 5%，每级增伤在「武器维度槽」负重行的 value_per_level 配置；与超音速机制相反、选卡池互斥' },
    ],
  },
  {
    code: 'spawn',
    label: '刷怪生态',
    intro: '每日/无尽全场存活上限与关卡全图/近环分流（近环随时间外推）、波次关精英供给（循环层混入与精英波复刷）、无波次关兜底刷怪节奏与妖王据点守卫布置。有波次配置时波次优先。',
    params: [
      { code: 'interval_base', label: '兜底刷怪间隔基准(秒)', kind: 'duration', default: 0.8, min: 0.1, max: 5, step: 0.05 },
      { code: 'interval_tier', label: '密度档间隔缩减', kind: 'number', default: 0.1, min: 0, max: 1, step: 0.01 },
      { code: 'interval_minute', label: '每分钟间隔缩减', kind: 'number', default: 0.12, min: 0, max: 1, step: 0.01 },
      { code: 'interval_min', label: '间隔下限(秒)', kind: 'duration', default: 0.28, min: 0.05, max: 2, step: 0.01 },
      { code: 'batch_minutes', label: '批量递增分钟跨度', kind: 'number', default: 1.5, min: 0.5, max: 10, step: 0.5 },
      { code: 'loop_elite_ratio', label: '循环层精英混入比例', kind: 'percent', default: 0.18, min: 0, max: 1, step: 0.01, hint: '波次关循环层每次刷怪抽生态精英的概率；前期保护期内不生效' },
      { code: 'elite_wave_repeat_sec', label: '精英波复刷周期(秒)', kind: 'duration', default: 45, min: 0, max: 600, step: 5, hint: '时间轴精英波刷完后按该周期复刷；0=关闭（波次按完成处理，回落兜底刷怪）' },
      { code: 'boss_guard_count', label: '妖王据点守卫只数', kind: 'integer', default: 10, min: 0, max: 60, step: 1 },
      { code: 'boss_guard_ring_min', label: '守卫环带内径(px)', kind: 'number', default: 120, min: 20, max: 1000, step: 10 },
      { code: 'boss_guard_ring_span', label: '守卫环带宽度(px)', kind: 'number', default: 140, min: 20, max: 1000, step: 10 },
      { code: 'story_monster_cap', label: '关卡同屏怪基准上限', kind: 'integer', default: 320, min: 10, max: 500, step: 10, hint: '以首关地图为基准的全场存活上限；实际按地图面积放大并设封顶，让各关怪物密度接近首关' },
      { code: 'daily_monster_cap', label: '每日游历同屏怪上限', kind: 'integer', default: 120, min: 10, max: 500, step: 10, hint: '每日游历地图固定，进图即可结算，沿用原全局上限口径' },
      { code: 'endless_monster_cap', label: '无尽妖潮同屏怪上限', kind: 'integer', default: 120, min: 10, max: 500, step: 10, hint: '无尽妖潮全图均匀铺怪，沿用原全局上限口径' },
      { code: 'story_far_spawn_ratio', label: '关卡全图落点比例', kind: 'percent', default: 0.6, min: 0, max: 1, step: 0.05, hint: '关卡刷怪落点落在全图各处的比例；0=全部落玩家周边，1=全部全图均匀。比例过低会重现脚下与妖穴堆怪' },
      { code: 'local_spawn_cap', label: '玩家附近刷怪上限', kind: 'integer', default: 140, min: 10, max: 300, step: 10, hint: '仅关卡生效：计数半径内非妖王怪达到该数时，后续刷怪强制落全图远处，不再往脚下堆' },
      { code: 'local_spawn_radius', label: '局部计数半径(px)', kind: 'number', default: 1400, min: 400, max: 3000, step: 100, hint: '关卡局部计数半径，与离屏冻结距离对齐；半径内非妖王怪计入附近上限' },
      { code: 'story_ring_spread_sec', label: '近环外推时长(秒)', kind: 'duration', default: 120, min: 0, max: 600, step: 10, hint: '关卡开局怪聚集在角色近环，经该时长线性外推到终局内外径；0=不外推，始终聚集在身边' },
      { code: 'story_ring_inner_end', label: '近环外推终局内径(px)', kind: 'number', default: 1200, min: 420, max: 3000, step: 100, hint: '外推满时玩家环带的内半径；开局内径固定 420' },
      { code: 'story_ring_outer_end', label: '近环外推终局外径(px)', kind: 'number', default: 2760, min: 1200, max: 4000, step: 100, hint: '外推满时玩家环带的外半径；开局外径固定 1200' },
    ],
  },
  {
    code: 'monster',
    label: '怪物 AI',
    intro: '怪速/接触伤害成长乘区、索敌与脱战、离屏冻结与分裂阈值。',
    params: [
      { code: 'speed_base', label: '怪速基础乘区', kind: 'number', default: 0.9, min: 0, max: 3, step: 0.05 },
      { code: 'speed_per_buff', label: '怪速强度系数', kind: 'number', default: 0.12, min: 0, max: 1, step: 0.01 },
      { code: 'contact_base', label: '接触伤害基础乘区', kind: 'number', default: 0.85, min: 0, max: 3, step: 0.05 },
      { code: 'contact_per_buff', label: '接触伤害强度系数', kind: 'number', default: 0.2, min: 0, max: 1, step: 0.01 },
      { code: 'aggro_boss', label: '妖王侦测半径(px)', kind: 'number', default: 420, min: 50, max: 3000, step: 10 },
      { code: 'aggro_normal', label: '普通怪侦测半径(px)', kind: 'number', default: 260, min: 50, max: 3000, step: 10 },
      { code: 'leash_mult', label: '默认脱战倍率', kind: 'number', default: 1.5, min: 1, max: 5, step: 0.1 },
      { code: 'regen_per_sec', label: '脱战回血(最大生命/秒)', kind: 'percent', default: 0.4, min: 0, max: 1, step: 0.05 },
      { code: 'freeze_dist', label: '离屏冻结距离(px)', kind: 'number', default: 1400, min: 300, max: 5000, step: 100 },
      { code: 'split_hp_ratio', label: '分裂触发血量比例', kind: 'percent', default: 0.5, min: 0.05, max: 1, step: 0.05, hint: '白骨精分魂' },
      { code: 'split_hp_mult', label: '分身血量倍率', kind: 'number', default: 0.4, min: 0.05, max: 2, step: 0.05 },
    ],
  },
  {
    code: 'boss',
    label: '妖王冲撞',
    intro: '妖王降临预告时长、冲撞状态机的时序与距离、护罩上限与逐场递增；金角银角羁绊的救援窗口与配对间距、同场组相邻成员间距。冷却仍走「怪物参数」逐怪配置。',
    params: [
      { code: 'arrival_phantom_sec', label: '降临幻影预告(秒)', kind: 'duration', default: 5, min: 0, max: 20, step: 0.5, hint: '妖王降临前在落点显示半透明虚影与读秒，归零后原位替换为真身；0=关闭预告、按直接降临处理' },
      { code: 'charge_trigger_dist', label: '冲撞触发距离(px)', kind: 'number', default: 340, min: 50, max: 2000, step: 10 },
      { code: 'charge_windup_sec', label: '蓄力预警(秒)', kind: 'duration', default: 0.7, min: 0.1, max: 5, step: 0.1 },
      { code: 'charge_dash_sec', label: '突进时长(秒)', kind: 'duration', default: 0.55, min: 0.1, max: 5, step: 0.05 },
      { code: 'charge_speed_mult', label: '突进速度倍率', kind: 'number', default: 4.5, min: 1, max: 20, step: 0.5 },
      { code: 'charge_recover_sec', label: '收招时长(秒)', kind: 'duration', default: 1.0, min: 0.1, max: 5, step: 0.1 },
      { code: 'stage_damage_gain', label: '逐场伤害递增', kind: 'percent', default: 0.25, min: 0, max: 2, step: 0.05 },
      { code: 'stage_hp_gain', label: '逐场血量递增', kind: 'percent', default: 0.3, min: 0, max: 2, step: 0.05, hint: '多场妖王战后续场血量=基础血量×首场时间项×(1+场号×该值)；时间项锁定首场快照，不再随耗时叠加；金角银角羁绊复活也复用此值' },
      { code: 'bond_rescue_sec', label: '金角银角羁绊救援窗口(秒)', kind: 'duration', default: 10, min: 1, max: 60, step: 1, hint: '金角银角配对降临，击败其一后伙伴须在此时限内也被击败才算双杀成功；超时则先倒者原地复活并逐次增强' },
      { code: 'bond_pair_offset', label: '金角银角配对间距(px)', kind: 'number', default: 90, min: 20, max: 400, step: 10, hint: '伙伴妖王相对本体的水平落点偏移，使两只位置相近' },
      { code: 'triad_pair_offset', label: '同场组相邻间距(px)', kind: 'number', default: 120, min: 40, max: 500, step: 10, hint: '同场组绑定出场按正多边形顶点编排的相邻成员间距，本体占下方顶点、伙伴依序环绕，适用于车迟三仙/狮驼岭三妖/犀牛三兄弟' },
      { code: 'skill_gcd', label: '妖王主动技公共冷却(秒)', kind: 'duration', default: 3, min: 0, max: 30, step: 0.1, hint: '仅妖王参与；逐怪 journey_monster_params.skill_gcd 可覆盖；状态型被动不占冷却' },
      { code: 'blind_damage', label: '致盲期玩家对妖未命中率', kind: 'percent', default: 0.35, min: 0, max: 0.95, step: 0.01 },
      { code: 'drain_damage', label: '套取期玩家增伤削减', kind: 'percent', default: 0.25, min: 0, max: 0.95, step: 0.01, hint: '乘算削减，不受增伤合计上限影响' },
      { code: 'skill_dot_tick', label: '妖王持续伤害跳伤节拍(秒)', kind: 'duration', default: 1, min: 0.1, max: 60, step: 0.1, hint: '毒雾/灼烧领域对玩家的结算间隔' },
      { code: 'ward_cap', label: '妖王护罩上限(生命比例)', kind: 'percent', default: 0.35, min: 0, max: 0.9, step: 0.05, hint: '受击授予护罩的总量上限，按妖王最大生命比例计' },
    ],
  },
  {
    code: 'ability',
    label: '角色能力',
    intro: '各角色特殊能力的周期、窗口、倍率与时长。仅为数值；触发逻辑分支固化在 App。',
    params: [
      { code: 'bajie_guard_mult', label: '铜皮铁骨减伤系数', kind: 'number', default: 0.7, min: 0, max: 1, step: 0.05, hint: '八戒' },
      { code: 'bajie_knock_mult', label: '铜皮铁骨击退倍率', kind: 'number', default: 1.5, min: 1, max: 5, step: 0.1, hint: '八戒' },
      { code: 'fumo_charge_sec', label: '伏魔重击蓄力(秒)', kind: 'duration', default: 20, min: 1, max: 300, step: 1, hint: '沙僧' },
      { code: 'nezha_period_sec', label: '三头六臂周期(秒)', kind: 'duration', default: 30, min: 1, max: 300, step: 1, hint: '哪吒' },
      { code: 'nezha_window_sec', label: '三头六臂窗口(秒)', kind: 'duration', default: 6, min: 1, max: 60, step: 1 },
      { code: 'nezha_amp', label: '三头六臂增伤', kind: 'percent', default: 0.4, min: 0, max: 3, step: 0.05 },
      { code: 'laojun_period_sec', label: '兜率炉火周期(秒)', kind: 'duration', default: 30, min: 1, max: 300, step: 1, hint: '老君' },
      { code: 'laojun_window_sec', label: '兜率炉火窗口(秒)', kind: 'duration', default: 6, min: 1, max: 60, step: 1 },
      { code: 'laojun_burn_ratio', label: '炉火灼烧(武器伤害比例)', kind: 'percent', default: 0.4, min: 0, max: 3, step: 0.05 },
      { code: 'laojun_burn_sec', label: '炉火灼烧时长(秒)', kind: 'duration', default: 2, min: 0.5, max: 20, step: 0.5 },
      { code: 'tieshan_period_sec', label: '芭蕉罡风周期(秒)', kind: 'duration', default: 30, min: 1, max: 300, step: 1, hint: '铁扇' },
      { code: 'tieshan_knockback', label: '罡风击退距离(px)', kind: 'number', default: 240, min: 10, max: 2000, step: 10 },
      { code: 'tieshan_root_sec', label: '罡风定身(秒)', kind: 'duration', default: 1, min: 0.1, max: 10, step: 0.1 },
      { code: 'jinjiao_per_stack', label: '紫金宝葫每层增伤', kind: 'percent', default: 0.03, min: 0, max: 0.5, step: 0.005, hint: '金角' },
      { code: 'jinjiao_max_stacks', label: '紫金宝葫层数上限', kind: 'integer', default: 20, min: 1, max: 100, step: 1 },
      { code: 'jinjiao_heal_per_stack', label: '宝葫叠层回血(生命比例)', kind: 'percent', default: 0.15, min: 0, max: 1, step: 0.01 },
      { code: 'tang_heal_period_sec', label: '金身佛光周期(秒)', kind: 'duration', default: 10, min: 1, max: 300, step: 1, hint: '唐僧' },
      { code: 'tang_heal_ratio', label: '金身佛光回血(生命比例)', kind: 'percent', default: 0.08, min: 0, max: 1, step: 0.01 },
      { code: 'tang_fatal_heal_ratio', label: '金身佛光免死回血(比例)', kind: 'percent', default: 0.3, min: 0, max: 1, step: 0.05 },
      { code: 'honghaier_burn_mult', label: '三昧真火灼烧倍率', kind: 'number', default: 2.0, min: 1, max: 10, step: 0.5, hint: '红孩儿' },
      { code: 'honghaier_burn_sec', label: '三昧真火灼烧时长(秒)', kind: 'duration', default: 4, min: 0.5, max: 30, step: 0.5 },
    ],
  },
  {
    code: 'execute',
    label: '处决',
    intro: '武器维度槽「处决」的血线口径：普通怪按残血比例（下限+每级增量，钳上限），妖王按绝对血线（基准+每级增量，钳最大生命的比例上下限），均不随角色等级放大；处决只清血条，保命/还魂/击杀奖励走各自链路。',
    params: [
      { code: 'normal_floor', label: '普通怪血线下限', kind: 'percent', default: 0.01, min: 0, max: 1, step: 0.005, hint: '处决等级1的残血比例；每级增量在「武器维度槽」处决行的 value_per_level 配置' },
      { code: 'normal_cap', label: '普通怪血线上限', kind: 'percent', default: 0.15, min: 0, max: 1, step: 0.01, hint: '普通怪与精英残血处决的最高比例' },
      { code: 'boss_base', label: '妖王血线基准(点)', kind: 'number', default: 5000, min: 0, max: 100000, step: 500, hint: '处决等级1的妖王绝对血线；不乘角色等级项' },
      { code: 'boss_step', label: '妖王血线每级增量(点)', kind: 'number', default: 5625, min: 0, max: 100000, step: 125, hint: '每升一级处决增加的绝对血线；9级约达基准+8×增量' },
      { code: 'boss_floor_ratio', label: '妖王血线占命下限', kind: 'percent', default: 0.01, min: 0, max: 0.2, step: 0.005, hint: '防止低血妖王被过高绝对血线满血即斩' },
      { code: 'boss_cap_ratio', label: '妖王血线占命上限', kind: 'percent', default: 0.03, min: 0, max: 0.2, step: 0.005, hint: '远低于阶段技 40%~50% 血线，不跳过妖王阶段能力与多场推进' },
    ],
  },
  {
    code: 'economy',
    label: '经济与掉落',
    intro: '宝箱收益、还魂效果、掉落兜底与通关奖励系数。功德定价仍在对应配置表/后台参数。',
    params: [
      { code: 'chest_choice_rate', label: '宝箱额外三选一概率', kind: 'percent', default: 0.8, min: 0, max: 1, step: 0.05 },
      { code: 'chest_merit_base', label: '宝箱功德兜底枚数', kind: 'integer', default: 15, min: 0, max: 1000, step: 1 },
      { code: 'chest_merit_double', label: '宝箱翻倍枚数', kind: 'integer', default: 30, min: 0, max: 1000, step: 1 },
      { code: 'chest_merit_double_rate', label: '宝箱翻倍概率', kind: 'percent', default: 0.5, min: 0, max: 1, step: 0.05 },
      { code: 'revive_hp_ratio', label: '还魂回血(生命比例)', kind: 'percent', default: 0.6, min: 0, max: 1, step: 0.05 },
      { code: 'revive_push_from', label: '还魂推怪起始距离(px)', kind: 'number', default: 300, min: 0, max: 2000, step: 10 },
      { code: 'revive_push_to', label: '还魂推开目标距离(px)', kind: 'number', default: 420, min: 0, max: 2000, step: 10 },
      { code: 'drop_coin_fallback', label: '掉落表空兜底·铜钱概率', kind: 'percent', default: 0.35, min: 0, max: 1, step: 0.05 },
      { code: 'drop_peach_fallback', label: '掉落表空兜底·蟠桃概率', kind: 'percent', default: 0.04, min: 0, max: 1, step: 0.01 },
      { code: 'elite_chest_rate', label: '精英宝箱掉率', kind: 'percent', default: 0.01, min: 0, max: 1, step: 0.001, hint: '精英以经验为主，宝箱为惊喜彩蛋' },
      { code: 'daily_coin_period_sec', label: '每日铜钱雨周期(秒)', kind: 'duration', default: 4, min: 0.5, max: 60, step: 0.5 },
      { code: 'daily_coin_count', label: '每日铜钱雨每轮枚数', kind: 'integer', default: 4, min: 1, max: 50, step: 1 },
      { code: 'daily_coin_unit', label: '每日铜钱单价', kind: 'integer', default: 8, min: 1, max: 1000, step: 1 },
      { code: 'repeat_clear_ratio', label: '重复通关奖励(首通功德比例)', kind: 'percent', default: 0.3, min: 0, max: 1, step: 0.05 },
      { code: 'repeat_clear_flat', label: '普通关重复通关固定功德', kind: 'integer', default: 10, min: 0, max: 1000, step: 1 },
      { code: 'choice_weight_slot', label: '三选一·武器维度槽权重', kind: 'number', default: 1, min: 0, max: 100, step: 0.1, hint: '类别层权重：越小该类越少出现；该类无候选(槽满)时自动剔除' },
      { code: 'choice_weight_passive', label: '三选一·法宝(被动加持)权重', kind: 'number', default: 1, min: 0, max: 100, step: 0.1, hint: '类别层权重；无候选时自动剔除' },
      { code: 'choice_weight_effect', label: '三选一·触发效果权重', kind: 'number', default: 1, min: 0, max: 100, step: 0.1, hint: '类别层权重；无候选时自动剔除' },
      { code: 'choice_weight_base', label: '三选一·基础值权重', kind: 'number', default: 1, min: 0, max: 100, step: 0.1, hint: '类别层权重；五张卡的入池开关在「基础值成长卡」页配，类内均匀随机' },
      { code: 'choice_slot_learn_weight', label: '三选一·维度槽习得权重', kind: 'number', default: 2, min: 0, max: 100, step: 0.1, hint: '维度槽类内权重：「习得新维度」相对「顿悟升级」的倍数，越大越容易出未持有的新维度；1=两种卡均等，0=只出顿悟升级卡（仅在全是习得卡时兜底仍可习得）' },
    ],
  },
  {
    code: 'endless',
    label: '无尽妖潮',
    intro: '无尽波次节奏、妖王配额递增，以及经验池成长：三类怪共享波次经验成长系数、妖王经验走独立基准（脱离限血选怪锁死的低血档）。白骨精每次降临需分魂击败多场（baigu_fights）。升级需求曲线（exp_base/per_lv/pow）仍在「全局参数」。',
    params: [
      { code: 'wave_rest_sec', label: '波间休整(秒)', kind: 'duration', default: 1.2, min: 0, max: 30, step: 0.1 },
      { code: 'wave_spread_sec', label: '每波铺怪总时长(秒)', kind: 'duration', default: 18, min: 1, max: 120, step: 1 },
      { code: 'boss_quota_gain', label: '妖王配额递增系数', kind: 'number', default: 1.1, min: 0.1, max: 5, step: 0.1, hint: '配额≈(波号−起点+1)×该值' },
      { code: 'boss_leash_gain', label: '妖王软领地脱战倍率', kind: 'number', default: 1.3, min: 1, max: 5, step: 0.1 },
      { code: 'boss_batch_size', label: '妖潮单批降临数', kind: 'integer', default: 3, min: 1, max: 10, step: 1, hint: '同屏未满时一次降临的妖王数，每只各显示幻影预告、共用一次倒计时；受同屏并发上限钳制。调大=快速击杀时更少空屏' },
      { code: 'boss_pool_hp_base', label: '妖王候选·血量档基数', kind: 'number', default: 0, min: 0, max: 1000000, step: 1000, hint: '候选上限=基数+每级增量×等级×(1+(等级−1)×等级加速)+每波增量×(波号−1)；钳到池内最高血量×上限倍率' },
      { code: 'boss_pool_hp_per_lv', label: '妖王候选·每级血量增量', kind: 'number', default: 3000, min: 0, max: 100000, step: 500, hint: '与等级加速共同决定高档妖王何时入池' },
      { code: 'boss_pool_lv_accel', label: '妖王候选·等级加速系数', kind: 'number', default: 0.10, min: 0, max: 1, step: 0.01, hint: '等级项=(1+(等级−1)×该值)；越大则越早抬到高血档，后期妖王提前登场' },
      { code: 'boss_pool_wave_hp_gain', label: '妖王候选·每波血量增量', kind: 'number', default: 1000, min: 0, max: 20000, step: 500, hint: '波次进度同样抬升候选上限' },
      { code: 'boss_pool_floor_ratio', label: '妖王候选·下限比例', kind: 'percent', default: 0.35, min: 0, max: 1, step: 0.05, hint: '下限=上限×该比例×等级渐入系数；早期妖王随成长退出候选' },
      { code: 'boss_pool_floor_full_lv', label: '妖王候选·下限满档等级', kind: 'integer', default: 20, min: 1, max: 99, step: 1, hint: '下限比例自 1 级线性渐入，到该等级完整生效；低等级不淘汰早期妖王' },
      { code: 'boss_pool_cap_ceiling', label: '妖王候选·上限倍率', kind: 'number', default: 1.15, min: 1, max: 5, step: 0.05, hint: '上限钳到池内最高血量×该值；高等级稳定在顶档池不塌缩' },
      { code: 'tier_lv_gain', label: '换挡·每级档数', kind: 'number', default: 2.5, min: 0, max: 20, step: 0.1, hint: '换挡档=max(等级×该值, 波次×每波档数)' },
      { code: 'tier_wave_gain', label: '换挡·每波档数', kind: 'number', default: 1.0, min: 0, max: 20, step: 0.1, hint: '波次进度对换挡档的贡献系数' },
      { code: 'common_hp_gain', label: '普通怪·每档血量门槛增量', kind: 'number', default: 50, min: 0, max: 1000, step: 10, hint: '普通怪血量门槛=200+换挡档×该值' },
      { code: 'guard_elite_ratio_gain', label: '妖潮护卫·精英占比每档增量', kind: 'number', default: 0.002, min: 0, max: 0.1, step: 0.001, hint: '精英占比=基础占比+换挡档×该值，钳≤上限' },
      { code: 'guard_elite_ratio_cap', label: '妖潮护卫·精英占比上限', kind: 'percent', default: 0.96, min: 0, max: 1, step: 0.01, hint: '始终保留少量小怪维持割草节奏' },
      { code: 'develop_extra_count', label: '发育期每波追加怪数', kind: 'integer', default: 0, min: 0, max: 200, step: 5, hint: '妖潮起点前的发育波，撑起角色经验池' },
      { code: 'develop_exp_mult', label: '发育期经验倍率', kind: 'number', default: 1.0, min: 0, max: 10, step: 0.1, hint: '仅发育波的经验掉落；1=不加成' },
      { code: 'exp_wave_gain', label: '波次经验成长系数', kind: 'number', default: 0.02, min: 0, max: 0.2, step: 0.005, hint: '普通/精英/妖王三类怪经验共用乘区=1+该值×(波号−1)；0=不随波成长（会卡17波）' },
      { code: 'boss_exp_base', label: '妖王经验基准', kind: 'number', default: 200, min: 0, max: 5000, step: 10, hint: '妖王经验不再取限血选怪锁死的 exp_drop 低血档，改用该基准×强度×波次成长' },
      { code: 'auto_hunt_remain_count', label: '全图追猎·触发剩余数', kind: 'integer', default: 10, min: 1, max: 200, step: 1, hint: '本波怪铺完后，剩余普怪（妖王除外）降至该数以内才开启追踪；波末自动关闭' },
      { code: 'baigu_fights', label: '白骨精分魂场次', kind: 'integer', default: 3, min: 1, max: 9, step: 1, hint: '无尽妖潮每次降临的白骨精需击败该次数才伏诛；前 N-1 次原地分魂重生并逐场增强，每场重新化形出 2 只妖卫。每次击败照常结算功德/经验/掉落与击杀统计。1=击败一次即伏诛' },
      { code: 'auto_hunt_hp_ratio', label: '全图追猎·血量门槛', kind: 'percent', default: 0.5, min: 0, max: 1, step: 0.05, hint: '玩家血量比例高于此值才允许触发' },
      { code: 'spawn_edge_margin', label: '刷怪边界留白(px)', kind: 'number', default: 80, min: 40, max: 600, step: 10, hint: '铺怪/妖王降临点到地图四边的最小留白；越大越靠内、不贴墙' },
    ],
  },
  {
    code: 'phantom',
    label: '幻影试炼',
    intro: '进入幻影时的成型等级、场地与妖王降临节奏，以及每轮通关后的强度提升。',
    params: [
      { code: 'level_per_difficulty', label: '等级换算系数', kind: 'number', default: 1, min: 0.1, max: 5, step: 0.1, hint: '进场角色等级=场次挑战难度×该系数，最高不超过角色等级上限。' },
      { code: 'arena_size', label: '场地边长(px)', kind: 'number', default: 1600, min: 800, max: 4000, step: 100, hint: '幻影战斗场地为正方形，边长越小交战越紧凑。' },
      { code: 'boss_start_dist', label: '妖王初始距离(px)', kind: 'number', default: 480, min: 100, max: 2000, step: 20, hint: '妖王落点与玩家出生点的距离。' },
      { code: 'boss_spawn_delay_sec', label: '妖王降临倒计时(秒)', kind: 'duration', default: 10, min: 0, max: 60, step: 1, hint: '进场后的降临倒计时；末段显示降临虚影与读秒，归零后原位落真身。' },
      { code: 'cycle_buff_gain', label: '每完成一轮提升', kind: 'number', default: 0.25, min: 0, max: 2, step: 0.01, hint: '每完成一轮，下一轮幻影、护卫和通关功德按此比例提升。0.25 表示第 2 轮为 1.25 倍、第 3 轮为 1.5 倍。' },
    ],
  },
  {
    code: 'player',
    label: '玩家移动',
    intro: '基础移速与里程换算。无妖主线章回的通关里程目标=基础移速×关卡「里程锚点(秒)」÷每里世界单位；改动这里会同步改变关卡属性页显示的目标里数。移速加成来自基础成长卡（筋斗云气，按 px/s 换算）/维度槽/光环，此处仅基础值。',
    params: [
      { code: 'base_speed', label: '基础移速(px/s)', kind: 'number', default: 240, min: 50, max: 2000, step: 10 },
      { code: 'units_per_li', label: '1 里对应世界单位', kind: 'number', default: 25, min: 1, max: 500, step: 1 },
    ],
  },
  {
    code: 'fx',
    label: '特效表现',
    intro: '粒子特效的数量、尺寸、速度、寿命、烟量与发射间隔。默认值为贴身短焰的收敛口径；已落库的历史值不会随默认值变化，需在后台手动调整。参数在进关时读取一次，调整后下一局生效；App 侧另有安全钳制，极端值不会撑爆粒子池。',
    params: [
      { code: 'pool_slots', label: '粒子池槽位数', kind: 'integer', default: 64, min: 32, max: 512, step: 8, hint: '同屏最多并存的效果数；池满覆盖最早槽位。下一局生效' },
      { code: 'flame_life', label: '火焰寿命(秒)', kind: 'duration', default: 0.3, min: 0.1, max: 3, step: 0.02 },
      { code: 'flame_count', label: '每次发射焰舌条数', kind: 'integer', default: 2, min: 1, max: 12, step: 1 },
      { code: 'flame_height_ratio', label: '焰舌高度倍率', kind: 'number', default: 0.7, min: 0.5, max: 4, step: 0.1, hint: '相对怪物半径' },
      { code: 'flame_width_ratio', label: '焰舌宽度倍率', kind: 'number', default: 0.2, min: 0.05, max: 1, step: 0.05, hint: '相对怪物半径' },
      { code: 'flame_rise_speed', label: '焰舌上窜速度(px/s)', kind: 'number', default: 0, min: 0, max: 200, step: 1 },
      { code: 'flame_spread_speed', label: '焰舌横向扩散速度(px/s)', kind: 'number', default: 6, min: 0, max: 120, step: 1 },
      { code: 'flame_ember_count', label: '火焰余烬数量', kind: 'integer', default: 1, min: 0, max: 12, step: 1 },
      { code: 'flame_core_count', label: '火焰亮核数量', kind: 'integer', default: 0, min: 0, max: 8, step: 1 },
      { code: 'flame_smoke_alpha', label: '火焰烟尘浓度', kind: 'percent', default: 0.08, min: 0, max: 1, step: 0.01 },
      { code: 'flame_smoke_rise', label: '火焰烟上浮速度(px/s)', kind: 'number', default: 16, min: 0, max: 80, step: 1 },
      { code: 'flame_emit_interval', label: '按怪火焰发射间隔(秒)', kind: 'duration', default: 0.25, min: 0.02, max: 2, step: 0.01, hint: '同一只灼烧怪两次发射的间隔' },
      { code: 'arc_life', label: '电弧寿命(秒)', kind: 'duration', default: 0.2, min: 0.05, max: 1, step: 0.01 },
      { code: 'arc_thickness_ratio', label: '电弧粗细倍率', kind: 'number', default: 0.42, min: 0.1, max: 1.5, step: 0.05, hint: '相对雷链起止距离；受最小/最大厚度钳制' },
      { code: 'arc_min_thickness', label: '电弧最小厚度(px)', kind: 'number', default: 24, min: 8, max: 120, step: 2, hint: '短雷链保底可见厚度；最大厚度固定 160px' },
      { code: 'shock_life', label: '冲击环寿命(秒)', kind: 'duration', default: 0.42, min: 0.1, max: 2, step: 0.01 },
      { code: 'shock_spark_count', label: '冲击环火星数', kind: 'integer', default: 4, min: 0, max: 32, step: 1 },
      { code: 'shock_smoke_alpha', label: '冲击烟尘浓度', kind: 'percent', default: 0.08, min: 0, max: 1, step: 0.01 },
      { code: 'shock_smoke_ratio', label: '冲击烟半径倍率', kind: 'number', default: 0.18, min: 0.05, max: 1, step: 0.01, hint: '相对冲击环半径' },
      { code: 'debris_count', label: '破坏碎块数量', kind: 'integer', default: 6, min: 0, max: 20, step: 1 },
      { code: 'debris_life', label: '碎块寿命(秒)', kind: 'duration', default: 0.58, min: 0.1, max: 3, step: 0.02 },
      { code: 'debris_smoke_alpha', label: '碎块烟尘浓度', kind: 'percent', default: 0.3, min: 0, max: 1, step: 0.01 },
      { code: 'trail_interval', label: '弹体尾迹发射间隔(秒)', kind: 'duration', default: 0.12, min: 0.01, max: 1, step: 0.005 },
      { code: 'trail_life', label: '尾迹光粒寿命(秒)', kind: 'duration', default: 0.3, min: 0.05, max: 2, step: 0.01 },
      { code: 'beam_mote_count', label: '光束游离光粒数', kind: 'integer', default: 4, min: 0, max: 40, step: 1 },
      { code: 'field_emit_interval', label: '领域粒子发射间隔(秒)', kind: 'duration', default: 0.3, min: 0.02, max: 2, step: 0.01 },
      { code: 'field_life', label: '领域粒子寿命(秒)', kind: 'duration', default: 0.6, min: 0.1, max: 3, step: 0.05 },
      { code: 'field_smoke_alpha', label: '领域雾浓度', kind: 'percent', default: 0.26, min: 0, max: 1, step: 0.01, hint: '毒雾与灼烧领域的雾粒浓度' },
      { code: 'telegraph_interval', label: '预警火星发射间隔(秒)', kind: 'duration', default: 0.2, min: 0.02, max: 1, step: 0.01 },
      { code: 'telegraph_life', label: '预警火星寿命(秒)', kind: 'duration', default: 0.28, min: 0.05, max: 2, step: 0.01 },
    ],
  },
]

/// 参数键反查（group.param → 定义），供编辑器按现有行取元数据。
export const JOURNEY_BATTLE_PARAM_INDEX: Record<string, BattleParamDef> =
  Object.fromEntries(
    JOURNEY_BATTLE_PARAM_GROUPS.flatMap((g) =>
      g.params.map((p) => [`${g.code}.${p.code}`, p]),
    ),
  )

export interface BattleParamSubGroupDef {
  /// 子分类码，组内唯一
  code: string
  /// 子分类中文名（卡片标题）
  label: string
  /// 子分类口径说明
  intro?: string
  /// 该子分类包含的参数键，顺序即展示顺序
  params: string[]
}

/// 分组内的子分类：每组参数按语义聚合成卡片，与全局参数的信息卡形态一致。
/// params 必须覆盖所属分组的全部参数键且不重不漏，未列入的参数不会展示。
export const JOURNEY_BATTLE_PARAM_SUBGROUPS: Record<string, BattleParamSubGroupDef[]> = {
  execute: [
    { code: 'normal', label: '普通怪与精英', params: ['normal_floor', 'normal_cap'] },
    { code: 'boss', label: '妖王绝对血线', params: ['boss_base', 'boss_step', 'boss_floor_ratio', 'boss_cap_ratio'] },
  ],
  damage: [
    { code: 'rhythm', label: '伤害节拍', params: ['hurt_interval'] },
    { code: 'defense', label: '护甲与虚弱', params: ['player_armor_cap', 'weaken_mult'] },
    { code: 'crit', label: '增伤与暴击', params: ['amp_cap', 'crit_rate_cap', 'crit_dmg_min', 'crit_dmg_cap'] },
  ],
  weapon: [
    { code: 'hit', label: '命中冷却与灼烧驻留', params: ['hit_cd', 'knockback_cd', 'burn_dwell_sec'] },
    { code: 'parallel', label: '并行法宝攻击', params: ['field_pulse_period_sec', 'field_pulse_radius_ratio', 'field_dwell_cap_mult', 'field_dwell_cap_sec', 'burn_level_growth', 'attack_burn_ratio', 'attack_burn_sec', 'attack_target_cap', 'attack_shot_life_sec'] },
    { code: 'pierce', label: '穿刺', params: ['pierce_base', 'pierce_cap'] },
    { code: 'lifesteal', label: '汲取', params: ['lifesteal_base', 'lifesteal_cap', 'lifesteal_floor', 'lifesteal_sec_cap'] },
    { code: 'defense', label: '生机与金刚', params: ['vitality_cap', 'ward_cap'] },
    { code: 'sustain', label: '回元与护体', params: ['recovery_period', 'recovery_cap', 'shield_period'] },
    { code: 'control', label: '缚灵', params: ['slow_cap', 'slow_hold_sec'] },
    { code: 'low_hp', label: '嗜血与背水', params: ['bloodlust_min_hp_ratio', 'desperation_min_hp_ratio'] },
    {
      code: 'supersonic',
      label: '超音速',
      intro: '静态移速超出基础移速后按档距折算档数，乘槽等级增伤；该槽自身不加移速，取数不含减速/定身。每级增伤在「武器维度槽」超音速行配置。',
      params: ['supersonic_step_px', 'supersonic_tier_cap'],
    },
    {
      code: 'heavy_strike',
      label: '重击',
      intro: '按槽等级扣减环绕转速乘区，扣减后不低于下限；每级降速固定 5%，每级增伤在「武器维度槽」重击行的 value_per_level 配置。',
      params: ['heavy_strike_spin_floor'],
    },
    {
      code: 'burden',
      label: '负重',
      intro: '按槽等级扣减移速乘区，扣减后不低于下限；每级降速固定 5%，每级增伤在「武器维度槽」负重行的 value_per_level 配置。与超音速机制相反，选卡池内同组只能习得其一。',
      params: ['burden_move_speed_floor'],
    },
    { code: 'hit_slots', label: '乾坤与淬毒', params: ['qiankun_base', 'qiankun_shield_cd', 'poison_base', 'poison_sec'] },
  ],
  spawn: [
    { code: 'cadence', label: '兜底刷怪节奏', params: ['interval_base', 'interval_tier', 'interval_minute', 'interval_min', 'batch_minutes'] },
    {
      code: 'elite',
      label: '精英供给',
      intro: '循环层按概率混入精英；时间轴精英波按周期复刷，周期填 0 视为该波已完成。',
      params: ['loop_elite_ratio', 'elite_wave_repeat_sec'],
    },
    {
      code: 'cap',
      label: '刷怪上限与门控',
      intro: '每日/无尽按全场存活数停刷；关卡上限随地图边长放大、近环随时间外推铺向外圈，玩家附近满时改落远处而非停刷。',
      params: ['story_monster_cap', 'daily_monster_cap', 'endless_monster_cap', 'story_far_spawn_ratio', 'local_spawn_cap', 'local_spawn_radius', 'story_ring_spread_sec', 'story_ring_inner_end', 'story_ring_outer_end'],
    },
    { code: 'guard', label: '妖王据点守卫', params: ['boss_guard_count', 'boss_guard_ring_min', 'boss_guard_ring_span'] },
  ],
  monster: [
    { code: 'growth', label: '怪速与接触成长', params: ['speed_base', 'speed_per_buff', 'contact_base', 'contact_per_buff'] },
    { code: 'aggro', label: '索敌与脱战', params: ['aggro_boss', 'aggro_normal', 'leash_mult', 'regen_per_sec'] },
    { code: 'freeze', label: '离屏冻结', params: ['freeze_dist'] },
    { code: 'split', label: '分裂阈值', params: ['split_hp_ratio', 'split_hp_mult'] },
  ],
  boss: [
    { code: 'arrival', label: '降临预告', params: ['arrival_phantom_sec'] },
    { code: 'charge', label: '冲撞时序', params: ['charge_trigger_dist', 'charge_windup_sec', 'charge_dash_sec', 'charge_speed_mult', 'charge_recover_sec'] },
    { code: 'stage', label: '逐场递增', params: ['stage_damage_gain', 'stage_hp_gain'] },
    { code: 'debuff', label: '技能冷却与负面态', params: ['skill_gcd', 'blind_damage', 'drain_damage', 'skill_dot_tick'] },
    { code: 'ward', label: '护罩', params: ['ward_cap'] },
  ],
  ability: [
    { code: 'bajie', label: '八戒', params: ['bajie_guard_mult', 'bajie_knock_mult'] },
    { code: 'sha', label: '沙僧', params: ['fumo_charge_sec'] },
    { code: 'nezha', label: '哪吒', params: ['nezha_period_sec', 'nezha_window_sec', 'nezha_amp'] },
    { code: 'laojun', label: '老君', params: ['laojun_period_sec', 'laojun_window_sec', 'laojun_burn_ratio', 'laojun_burn_sec'] },
    { code: 'tieshan', label: '铁扇', params: ['tieshan_period_sec', 'tieshan_knockback', 'tieshan_root_sec'] },
    { code: 'jinjiao', label: '金角', params: ['jinjiao_per_stack', 'jinjiao_max_stacks', 'jinjiao_heal_per_stack'] },
    { code: 'tang', label: '唐僧', params: ['tang_heal_period_sec', 'tang_heal_ratio', 'tang_fatal_heal_ratio'] },
    { code: 'honghaier', label: '红孩儿', params: ['honghaier_burn_mult', 'honghaier_burn_sec'] },
  ],
  economy: [
    { code: 'chest', label: '宝箱收益', params: ['chest_choice_rate', 'chest_merit_base', 'chest_merit_double', 'chest_merit_double_rate'] },
    { code: 'revive', label: '还魂', params: ['revive_hp_ratio', 'revive_push_from', 'revive_push_to'] },
    {
      code: 'drop',
      label: '掉落表',
      intro: '这两项仅为掉落表为空时的兜底概率。护心丹等具体道具的掉落概率在「基础数据 → 掉落表」按拾取物 huxin_dan 的权重配置；本卡片不控制它。',
      params: ['drop_coin_fallback', 'drop_peach_fallback'],
    },
    { code: 'elite_chest', label: '精英宝箱', params: ['elite_chest_rate'] },
    { code: 'daily_coin', label: '每日铜钱雨', params: ['daily_coin_period_sec', 'daily_coin_count', 'daily_coin_unit'] },
    { code: 'repeat_clear', label: '通关奖励', params: ['repeat_clear_ratio', 'repeat_clear_flat'] },
    { code: 'choice_weight', label: '三选一·抽卡权重', params: ['choice_weight_slot', 'choice_weight_passive', 'choice_weight_effect', 'choice_weight_base', 'choice_slot_learn_weight'] },
  ],
  endless: [
    { code: 'rhythm', label: '波次节奏', params: ['wave_rest_sec', 'wave_spread_sec'] },
    { code: 'boss', label: '妖王配额与领地', params: ['boss_quota_gain', 'boss_leash_gain', 'boss_batch_size'] },
    { code: 'pool', label: '妖王候选池', params: ['boss_pool_hp_base', 'boss_pool_hp_per_lv', 'boss_pool_lv_accel', 'boss_pool_wave_hp_gain', 'boss_pool_floor_ratio', 'boss_pool_floor_full_lv', 'boss_pool_cap_ceiling'] },
    { code: 'tier', label: '换挡分档', params: ['tier_lv_gain', 'tier_wave_gain', 'common_hp_gain', 'guard_elite_ratio_gain', 'guard_elite_ratio_cap'] },
    { code: 'develop', label: '发育期', params: ['develop_extra_count', 'develop_exp_mult'] },
    { code: 'exp_pool', label: '经验池成长', params: ['exp_wave_gain', 'boss_exp_base'] },
    { code: 'auto_hunt', label: '全图追猎', params: ['auto_hunt_remain_count', 'auto_hunt_hp_ratio'] },
    { code: 'spawn', label: '刷怪分布', params: ['spawn_edge_margin'] },
  ],
  phantom: [
    {
      code: 'entry',
      label: '入场成型',
      params: ['level_per_difficulty', 'arena_size', 'boss_start_dist', 'boss_spawn_delay_sec'],
    },
    { code: 'cycle', label: '每轮递增', params: ['cycle_buff_gain'] },
  ],
  player: [
    {
      code: 'move',
      label: '基础移动',
      intro: '两参数参与无妖主线章回的通关里程换算：目标里数=基础移速×关卡里程锚点÷每里世界单位。',
      params: ['base_speed', 'units_per_li'],
    },
  ],
  fx: [
    { code: 'pool', label: '对象池', params: ['pool_slots'] },
    {
      code: 'flame',
      label: '火焰与灼烧',
      params: ['flame_life', 'flame_count', 'flame_height_ratio', 'flame_width_ratio', 'flame_rise_speed', 'flame_spread_speed', 'flame_ember_count', 'flame_core_count', 'flame_smoke_alpha', 'flame_smoke_rise', 'flame_emit_interval'],
    },
    { code: 'arc', label: '雷法电弧', params: ['arc_life', 'arc_thickness_ratio', 'arc_min_thickness'] },
    {
      code: 'impact',
      label: '冲击与残屑',
      params: ['shock_life', 'shock_spark_count', 'shock_smoke_alpha', 'shock_smoke_ratio', 'debris_count', 'debris_life', 'debris_smoke_alpha'],
    },
    {
      code: 'motion',
      label: '尾迹与光束',
      params: ['trail_interval', 'trail_life', 'beam_mote_count'],
    },
    {
      code: 'boss_fx',
      label: '妖王领域与预警',
      params: ['field_emit_interval', 'field_life', 'field_smoke_alpha', 'telegraph_interval', 'telegraph_life'],
    },
  ],
}
