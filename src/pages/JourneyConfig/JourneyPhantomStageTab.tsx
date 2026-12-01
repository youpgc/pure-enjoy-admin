import React, { useCallback, useEffect, useState } from 'react'
import {
  Alert,
  Button,
  Card,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
  Typography,
  message,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { handleApiError } from '../../utils/apiClient'
import { useMounted } from '../../hooks/useMounted'
import { usePermission } from '../../hooks/usePermission'
import { journeyPhantomStageService } from '../../services/gameService'
import type { DbJourneyPhantomStage } from '../../types/database'
import { JOURNEY_PHANTOM_NAME_MAP } from '../../constants/game'
import type { JourneyLookups } from './journeyTabSchema'
import common from '../../styles/common.module.css'

const { Text } = Typography

const phantomOptions = Object.entries(JOURNEY_PHANTOM_NAME_MAP).map(([value, label]) => ({
  value,
  label,
}))

const phantomLabel = (code: string | null | undefined) =>
  (code && JOURNEY_PHANTOM_NAME_MAP[code]) || code || '-'

/// 试炼幻影：每行一场，tier 决定解锁顺序，护卫怪池留空时由引擎回落到全怪池。
const JourneyPhantomStageTab: React.FC<{ lookups: JourneyLookups }> = ({ lookups }) => {
  const mountedRef = useMounted()
  const { hasPermission } = usePermission()
  const canWrite = hasPermission('games:write')
  const [form] = Form.useForm()
  const [rows, setRows] = useState<DbJourneyPhantomStage[]>([])
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState<DbJourneyPhantomStage | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await journeyPhantomStageService.findAll()
      if (!res.success) {
        handleApiError(res.errorMessage, 'JourneyPhantomStage-加载')
        return
      }
      if (!mountedRef.current) return
      const sorted = [...(res.data ?? [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      setRows(sorted)
    } catch (error) {
      handleApiError(error, 'JourneyPhantomStage-加载')
    } finally {
      if (mountedRef.current) setLoading(false)
    }
  }, [mountedRef])

  useEffect(() => { load() }, [load])

  const mobOptions = lookups.monsters.map((m) => ({ value: m.value, label: m.label }))

  const columns: ColumnsType<DbJourneyPhantomStage> = [
    { title: '层序', dataIndex: 'tier', key: 'tier', width: 70 },
    {
      title: '试炼',
      key: 'name',
      width: 170,
      render: (_: unknown, r) => (
        <Space>
          <Tag color="purple">幻影</Tag>
          <Text strong>{r.name}</Text>
          <Text type="secondary">（{r.code}）</Text>
        </Space>
      ),
    },
    {
      title: '神佛对手',
      dataIndex: 'phantom_code',
      key: 'phantom_code',
      width: 110,
      render: (v: string | null) => phantomLabel(v),
    },
    {
      title: '护卫怪池',
      key: 'monster_pool',
      width: 100,
      render: (_: unknown, r) => {
        const n = (r.monster_pool ?? '').split(',').map((s) => s.trim()).filter(Boolean).length
        return n > 0 ? <Tag color="blue">{n} 种</Tag> : <Text type="secondary">全怪池</Text>
      },
    },
    {
      title: '护卫 / 精英',
      key: 'guard',
      width: 110,
      render: (_: unknown, r) => `${r.guard_count ?? 0} / ${r.guard_elite_count ?? 0}`,
    },
    {
      title: (
        <Tooltip title="护卫全灭后可重召的次数上限，0=不重召；每次重召数量与间隔秒数均可配。">
          重召（次/只/秒）
        </Tooltip>
      ),
      key: 'guard_recall',
      width: 140,
      render: (_: unknown, r) => {
        const count = r.guard_recall_count ?? 0
        return count > 0
          ? `${count} / ${r.guard_recall_size ?? 0} / ${r.guard_recall_cd_sec ?? 0}`
          : <Text type="secondary">不重召</Text>
      },
    },
    {
      title: (
        <Tooltip title="进场属性提升比例，0~2；如 0.5=+50%。">属性提升</Tooltip>
      ),
      dataIndex: 'attr_boost_pct',
      key: 'attr_boost_pct',
      width: 100,
      render: (v: number | null) => `${Math.round((v ?? 0) * 100)}%`,
    },
    {
      title: '维度 / 法宝槽',
      key: 'pick',
      width: 110,
      render: (_: unknown, r) => `${r.slot_pick_count ?? 0} / ${r.weapon_pick_count ?? 0}`,
    },
    { title: '难度', dataIndex: 'difficulty', key: 'difficulty', width: 80 },
    { title: '强度倍率', dataIndex: 'buff_mult', key: 'buff_mult', width: 100 },
    {
      title: '功德 / 天赋',
      key: 'reward',
      width: 110,
      render: (_: unknown, r) => `${r.reward_merit ?? 0} / ${r.reward_talent ?? 0}`,
    },
    {
      title: '成就',
      dataIndex: 'achievement_code',
      key: 'achievement_code',
      width: 140,
      render: (v: string | null) => v || '-',
    },
    {
      title: '时长目标(s)',
      dataIndex: 'duration_target_sec',
      key: 'duration_target_sec',
      width: 110,
    },
    { title: '排序', dataIndex: 'sort_order', key: 'sort_order', width: 80 },
    {
      title: '启用',
      dataIndex: 'enabled',
      key: 'enabled',
      width: 80,
      render: (v: boolean | null) => (v !== false ? <Tag color="green">开放</Tag> : <Tag>禁用</Tag>),
    },
    {
      title: '操作',
      key: 'action',
      width: 90,
      render: (_: unknown, r) => (
        <Button
          size="small"
          disabled={!canWrite}
          onClick={() => {
            setEditing(r)
            setModalOpen(true)
          }}
        >
          编辑
        </Button>
      ),
    },
  ]

  const openAdd = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const handleSave = async () => {
    if (saving) return
    let values: Record<string, any>
    try {
      values = await form.validateFields()
    } catch {
      return
    }
    setSaving(true)
    try {
      const payload = {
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
        weapon_pick_count: values.weapon_pick_count ?? 0,
        difficulty: values.difficulty ?? 1,
        buff_mult: values.buff_mult ?? 1,
        reward_merit: values.reward_merit ?? 0,
        reward_talent: values.reward_talent ?? 0,
        achievement_code: values.achievement_code ?? '',
        duration_target_sec: values.duration_target_sec ?? 0,
        sort_order: values.sort_order ?? 0,
      }
      const res = editing
        ? await journeyPhantomStageService.update(editing.id, payload)
        : await journeyPhantomStageService.create(payload)
      if (!res.success) {
        handleApiError(res.errorMessage, 'JourneyPhantomStage-保存')
        return
      }
      message.success('试炼幻影已保存')
      setModalOpen(false)
      setEditing(null)
      form.resetFields()
      load()
    } catch (error) {
      handleApiError(error, 'JourneyPhantomStage-保存')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <Alert
        type="info"
        showIcon
        className={common.mb16}
        message="试炼幻影（独立模式，与八十一难主线无关）"
        description="一行一场，tier 1~11 决定每天解锁顺序，每场指定一位神佛对手；护卫怪池留空=引擎全怪池兜底。"
      />
      <Card>
        <div className={common.toolbar}>
          <Space wrap>
            <Button onClick={load} loading={loading}>刷新</Button>
            <Text type="secondary">共 {rows.length} 场</Text>
          </Space>
          <Button type="primary" disabled={!canWrite} onClick={openAdd}>新增</Button>
        </div>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={rows}
          loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: false }}
          scroll={{ x: 1700 }}
          size="small"
        />
      </Card>
      <Modal
        title={editing ? `试炼幻影 · ${editing.name}` : '新增试炼幻影'}
        open={modalOpen}
        onOk={handleSave}
        confirmLoading={saving}
        okButtonProps={{ disabled: !canWrite }}
        afterOpenChange={(open) => {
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
            weapon_pick_count: editing?.weapon_pick_count ?? 0,
            difficulty: editing?.difficulty ?? 1,
            buff_mult: editing?.buff_mult ?? 1,
            reward_merit: editing?.reward_merit ?? 0,
            reward_talent: editing?.reward_talent ?? 0,
            achievement_code: editing?.achievement_code ?? '',
            duration_target_sec: editing?.duration_target_sec ?? 0,
            sort_order: editing?.sort_order ?? 0,
          })
        }}
        onCancel={() => {
          setModalOpen(false)
          setEditing(null)
          form.resetFields()
        }}
        width={680}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="code" label="场次编码" rules={[{ required: true, message: '请填写场次编码' }]}>
            <Input placeholder="如 phantom_guanyin" disabled={!!editing} />
          </Form.Item>
          <Form.Item name="name" label="试炼名称" rules={[{ required: true, message: '请填写试炼名称' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="tier" label="层序（1~11，决定每天解锁顺序）" rules={[{ required: true, message: '请填写层序' }]}>
            <InputNumber min={1} max={11} className={common.fullWidth} />
          </Form.Item>
          <Form.Item name="phantom_code" label="神佛对手" rules={[{ required: true, message: '请选择神佛对手' }]}>
            <Select showSearch optionFilterProp="label" placeholder="选择本场对手" options={phantomOptions} />
          </Form.Item>
          <Form.Item name="monster_pool" label="护卫怪池（多选；空=全怪池兜底）">
            <Select
              mode="multiple"
              showSearch
              optionFilterProp="label"
              allowClear
              placeholder="不选=全怪池"
              options={mobOptions}
            />
          </Form.Item>
          <Form.Item name="guard_count" label="初始护卫数">
            <InputNumber min={0} className={common.fullWidth} />
          </Form.Item>
          <Form.Item name="guard_elite_count" label="精英护卫数">
            <InputNumber min={0} className={common.fullWidth} />
          </Form.Item>
          <Form.Item
            name="guard_recall_count"
            label="护卫全灭后可重召次数（0=不重召）"
          >
            <InputNumber min={0} className={common.fullWidth} />
          </Form.Item>
          <Form.Item name="guard_recall_size" label="每次重召数量">
            <InputNumber min={0} className={common.fullWidth} />
          </Form.Item>
          <Form.Item name="guard_recall_cd_sec" label="重召间隔（秒）">
            <InputNumber min={0} className={common.fullWidth} />
          </Form.Item>
          <Form.Item
            name="attr_boost_pct"
            label="进场属性提升（0~2，如 0.5=+50%）"
            tooltip="填 0~2 的小数；引擎按 1+该值 放大进场属性。"
          >
            <InputNumber min={0} max={2} step={0.01} className={common.fullWidth} />
          </Form.Item>
          <Form.Item name="slot_pick_count" label="进场可选维度槽数">
            <InputNumber min={0} className={common.fullWidth} />
          </Form.Item>
          <Form.Item name="weapon_pick_count" label="进场可选法宝数">
            <InputNumber min={0} className={common.fullWidth} />
          </Form.Item>
          <Form.Item name="difficulty" label="难度系数">
            <InputNumber min={0} step={0.1} className={common.fullWidth} />
          </Form.Item>
          <Form.Item name="buff_mult" label="幻影/护卫强度倍率">
            <InputNumber min={0} step={0.1} className={common.fullWidth} />
          </Form.Item>
          <Form.Item name="reward_merit" label="通关功德">
            <InputNumber min={0} className={common.fullWidth} />
          </Form.Item>
          <Form.Item name="reward_talent" label="通关天赋点">
            <InputNumber min={0} className={common.fullWidth} />
          </Form.Item>
          <Form.Item name="achievement_code" label="关联成就 code（可空）">
            <Input />
          </Form.Item>
          <Form.Item name="duration_target_sec" label="场次时长目标（秒）">
            <InputNumber min={0} className={common.fullWidth} />
          </Form.Item>
          <Form.Item name="sort_order" label="排序">
            <InputNumber min={0} className={common.fullWidth} />
          </Form.Item>
          <Form.Item name="enabled" label="启用" valuePropName="checked">
            <Switch checkedChildren="开放" unCheckedChildren="禁用" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default JourneyPhantomStageTab
