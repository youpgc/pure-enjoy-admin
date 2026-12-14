import React, { useEffect } from 'react'
import {
  Col,
  Divider,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Select,
  Switch,
} from 'antd'
import type { DbJourneyPhantomStage } from '../../types/database'
import { JOURNEY_PHANTOM_NAME_MAP } from '../../constants/game'
import common from '../../styles/common.module.css'
import type { PhantomStagePayload } from './phantomColumns'
import type { JourneyLookups } from './journeyTabSchema'

const phantomOptions = Object.entries(JOURNEY_PHANTOM_NAME_MAP).map(([value, label]) => ({
  value,
  label,
}))

interface Props {
  open: boolean
  editing: DbJourneyPhantomStage | null
  monsters: JourneyLookups['monsters']
  canWrite: boolean
  confirmLoading: boolean
  onOk: (payload: PhantomStagePayload) => void
  onCancel: () => void
}

/// 幻影场次编辑弹窗：基础信息、护卫安排、进场加成与通关奖励四组分区。
const JourneyPhantomStageFormModal: React.FC<Props> = ({
  open,
  editing,
  monsters,
  canWrite,
  confirmLoading,
  onOk,
  onCancel,
}) => {
  const [form] = Form.useForm<Record<string, any>>()

  useEffect(() => {
    if (!open) return
    form.resetFields()
    form.setFieldsValue({
      code: editing?.code ?? '',
      name: editing?.name ?? '',
      description: editing?.description ?? '',
      tier: editing?.tier ?? 1,
      phantom_code: editing?.phantom_code ?? '',
      enabled: editing?.enabled ?? true,
      monster_pool: (editing?.monster_pool ?? '').split(',').map((s) => s.trim()).filter(Boolean),
      guard_count: editing?.guard_count ?? 0,
      guard_elite_count: editing?.guard_elite_count ?? 0,
      guard_recall_count: editing?.guard_recall_count ?? 0,
      guard_recall_size: editing?.guard_recall_size ?? 0,
      guard_recall_cd_sec: editing?.guard_recall_cd_sec ?? 0,
      attr_boost_pct: editing?.attr_boost_pct ?? 0,
      slot_pick_count: editing?.slot_pick_count ?? 0,
      slot_card_count: editing?.slot_card_count ?? 10,
      base_card_count: editing?.base_card_count ?? 18,
      weapon_pick_count: editing?.weapon_pick_count ?? 0,
      difficulty: editing?.difficulty ?? 1,
      buff_mult: editing?.buff_mult ?? 1,
      reward_merit: editing?.reward_merit ?? 0,
      reward_talent: editing?.reward_talent ?? 0,
      achievement_code: editing?.achievement_code ?? '',
      sort_order: editing?.sort_order ?? 0,
    })
  }, [open, editing, form])

  const handleOk = async () => {
    let values: Record<string, any>
    try {
      values = await form.validateFields()
    } catch {
      return
    }
    onOk({
      code: values.code,
      name: values.name,
      description: values.description ?? '',
      tier: values.tier ?? 1,
      phantom_code: values.phantom_code,
      enabled: values.enabled ?? true,
      monster_pool: (values.monster_pool ?? []).join(','),
      guard_count: values.guard_count ?? 0,
      guard_elite_count: values.guard_elite_count ?? 0,
      guard_recall_count: values.guard_recall_count ?? 0,
      guard_recall_size: values.guard_recall_size ?? 0,
      guard_recall_cd_sec: values.guard_recall_cd_sec ?? 0,
      attr_boost_pct: values.attr_boost_pct ?? 0,
      slot_pick_count: values.slot_pick_count ?? 0,
      slot_card_count: values.slot_card_count ?? 10,
      base_card_count: values.base_card_count ?? 18,
      weapon_pick_count: values.weapon_pick_count ?? 0,
      difficulty: values.difficulty ?? 1,
      buff_mult: values.buff_mult ?? 1,
      reward_merit: values.reward_merit ?? 0,
      reward_talent: values.reward_talent ?? 0,
      achievement_code: values.achievement_code ?? '',
      sort_order: values.sort_order ?? 0,
    })
  }

  return (
    <Modal
      title={editing
        ? `幻影场次 · ${JOURNEY_PHANTOM_NAME_MAP[editing.phantom_code] || editing.name}`
        : '新增幻影场次'}
      open={open}
      onOk={handleOk}
      onCancel={onCancel}
      confirmLoading={confirmLoading}
      okButtonProps={{ disabled: !canWrite }}
      width={860}
      styles={{ body: { maxHeight: 'calc(100vh - 240px)', overflowY: 'auto' } }}
    >
      <Form form={form} layout="vertical">
        <Divider orientation="left" plain style={{ margin: '0 0 12px' }}>基础信息</Divider>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="code" label="场次标识（系统内部使用）" rules={[{ required: true, message: '请填写场次标识' }]}>
              <Input placeholder="如 phantom_guanyin，填写后不可修改" disabled={!!editing} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="name" label="试炼名称" rules={[{ required: true, message: '请填写试炼名称' }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="tier" label="开放顺序（1~11，数字越小越早开放）" rules={[{ required: true, message: '请填写开放顺序' }]}>
              <InputNumber min={1} max={11} className={common.fullWidth} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="phantom_code" label="试炼对手" rules={[{ required: true, message: '请选择试炼对手' }]}>
              <Select showSearch optionFilterProp="label" placeholder="选择本场对手" options={phantomOptions} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="description" label="场次介绍">
              <Input.TextArea rows={2} placeholder="一句话介绍本场玩法或氛围" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="sort_order" label="展示顺序">
              <InputNumber min={0} className={common.fullWidth} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="enabled" label="是否开放" valuePropName="checked">
              <Switch checkedChildren="开放" unCheckedChildren="禁用" />
            </Form.Item>
          </Col>
        </Row>

        <Divider orientation="left" plain style={{ margin: '4px 0 12px' }}>护卫安排</Divider>
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item name="monster_pool" label="护卫怪物（可多选）">
              <Select
                mode="multiple"
                showSearch
                optionFilterProp="label"
                allowClear
                placeholder="不选则随机安排"
                options={monsters.map((m) => ({ value: m.value, label: m.label }))}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="guard_count" label="开局护卫数量">
              <InputNumber min={0} className={common.fullWidth} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="guard_elite_count" label="其中精英数量">
              <InputNumber min={0} className={common.fullWidth} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="guard_recall_count" label="护卫清空后可补充次数（0=不补充）">
              <InputNumber min={0} className={common.fullWidth} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="guard_recall_size" label="每次补充数量">
              <InputNumber min={0} className={common.fullWidth} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="guard_recall_cd_sec" label="补充等待时间（秒）">
              <InputNumber min={0} className={common.fullWidth} />
            </Form.Item>
          </Col>
        </Row>

        <Divider orientation="left" plain style={{ margin: '4px 0 12px' }}>进场加成</Divider>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="attr_boost_pct"
              label="进场属性加成（0.5 = 提升 50%）"
              tooltip="进入本场时，玩家生命、护甲和伤害同时按此比例提升。"
            >
              <InputNumber min={0} max={2} step={0.01} className={common.fullWidth} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="slot_card_count"
              label="槽位选卡次数"
              tooltip="玩家可分配到维度槽的总等级数，每级消耗一次；各槽等级合计不能超过此值。"
            >
              <InputNumber min={0} className={common.fullWidth} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="base_card_count"
              label="基础属性选卡次数"
              tooltip="等级对应选卡扣除维度槽与法宝后的余量，玩家在攻击/生命/移速/回复/拾取间自由分配，每张卡消耗一次。"
            >
              <InputNumber min={0} className={common.fullWidth} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="slot_pick_count"
              label="最多可选槽位数"
              tooltip="进场前可选择的维度槽种类上限（武器最多装 6 个槽）。"
            >
              <InputNumber min={0} max={6} className={common.fullWidth} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="weapon_pick_count" label="进场可选法宝数">
              <InputNumber min={0} className={common.fullWidth} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="difficulty" label="挑战难度" tooltip="决定进场时的角色等级，难度越高对手也越强；等级换算系数在「战斗参数 → 幻影试炼」调整。槽位等级由玩家用选卡次数自行分配。">
              <InputNumber min={0} step={1} className={common.fullWidth} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="buff_mult" label="幻影与护卫强度">
              <InputNumber min={0} step={0.1} className={common.fullWidth} />
            </Form.Item>
          </Col>
        </Row>

        <Divider orientation="left" plain style={{ margin: '4px 0 12px' }}>通关奖励</Divider>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="reward_merit" label="通关奖励功德">
              <InputNumber min={0} className={common.fullWidth} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="reward_talent" label="通关奖励天赋点">
              <InputNumber min={0} className={common.fullWidth} />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="achievement_code" label="关联成就（选填）">
              <Input placeholder="留空表示不设置成就奖励" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  )
}

export default JourneyPhantomStageFormModal
