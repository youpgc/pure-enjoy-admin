import React, { useCallback, useEffect, useState } from 'react'
import { Button, Card, Form, Input, InputNumber, Modal, Select, Space, Switch, Table, Typography, message } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { handleApiError } from '../../utils/apiClient'
import { useMounted } from '../../hooks/useMounted'
import { usePermission } from '../../hooks/usePermission'
import { journeyBuildPresetService, journeyWeaponSlotService } from '../../services/journeyConfigService'
import { journeyWeaponService, journeyCharacterService } from '../../services/journeyServiceConfig'
import type { DbJourneyBuildPreset, DbJourneyWeapon, DbJourneyWeaponSlot, DbJourneyCharacter, JourneyBuildCondition } from '../../types/database'
import common from '../../styles/common.module.css'

const { Text } = Typography

/// 附加条件类型选项：与 App 判定 switch 同源；新增类型只需在此与 App 同补。
const CONDITION_TYPES = [
  { value: 'total_kills', label: '累计击败妖魔' },
  { value: 'boss_kills', label: '击败指定妖王' },
  { value: 'build_runs', label: '该组合通关局数' },
  { value: 'level_cleared', label: '最远通关关卡号' },
]

/// 编辑表单值：三类必带各自数组 + 可选出战角色；附加条件动态列表逐条录入。
interface FormValues {
  code: string
  name: string
  description?: string
  required_slots: string[]
  required_passives: string[]
  required_effects: string[]
  required_character?: string
  conditions: Array<{ type?: string; value?: number; code?: string }>
  achievement_code?: string
  merit_reward: number
  sort_order: number
  enabled: boolean
}

/// 玩法推荐方案管理页：列表 + 编辑弹窗。三类必带（武器维度槽/被动法宝/
/// 触发法宝）各自 0~6 自由组合，法宝候选按分类下拉，避免手输编码出错。
const JourneyBuildPresetTab: React.FC = () => {
  const mountedRef = useMounted()
  const { hasPermission } = usePermission()
  const canWrite = hasPermission('games:write')
  const [rows, setRows] = useState<DbJourneyBuildPreset[]>([])
  const [slotOptions, setSlotOptions] = useState<Array<{ value: string; label: string }>>([])
  const [weaponOptions, setWeaponOptions] = useState<Record<string, Array<{ value: string; label: string }>>>({ passive: [], effect: [] })
  const [characterOptions, setCharacterOptions] = useState<Array<{ value: string; label: string }>>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState<DbJourneyBuildPreset | null>(null)
  const [open, setOpen] = useState(false)
  const [form] = Form.useForm<FormValues>()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [res, weaponsRes, slotsRes, charsRes] = await Promise.all([
        journeyBuildPresetService.findAll(),
        journeyWeaponService.findAll(),
        journeyWeaponSlotService.findAll(),
        journeyCharacterService.findAll(),
      ])
      if (!res.success) {
        handleApiError(res.errorMessage, 'BuildPreset-加载')
        return
      }
      if (!mountedRef.current) return
      setRows(res.data ?? [])
      if (weaponsRes.success) {
        const weapons = (weaponsRes.data ?? []) as DbJourneyWeapon[]
        setWeaponOptions({
          passive: weapons.filter((w) => w.category === 'passive').map((w) => ({ value: w.code, label: `${w.name}（${w.code}）` })),
          effect: weapons.filter((w) => w.category === 'effect').map((w) => ({ value: w.code, label: `${w.name}（${w.code}）` })),
        })
      } else {
        handleApiError(weaponsRes.errorMessage, 'BuildPreset-法宝候选')
      }
      if (slotsRes.success) {
        const slots = (slotsRes.data ?? []) as DbJourneyWeaponSlot[]
        setSlotOptions(slots.map((s) => ({ value: s.code, label: `${s.name}（${s.code}）` })))
      } else {
        handleApiError(slotsRes.errorMessage, 'BuildPreset-维度槽候选')
      }
      if (charsRes.success) {
        const chars = (charsRes.data ?? []) as DbJourneyCharacter[]
        setCharacterOptions(chars.map((c) => ({ value: c.code, label: `${c.name}（${c.code}）` })))
      } else {
        handleApiError(charsRes.errorMessage, 'BuildPreset-出战角色候选')
      }
    } catch (error) {
      handleApiError(error, 'BuildPreset-加载')
    } finally {
      if (mountedRef.current) setLoading(false)
    }
  }, [mountedRef])

  useEffect(() => { load() }, [load])

  const openEditor = (row?: DbJourneyBuildPreset) => {
    setEditing(row ?? null)
    const conditions = row?.extra_conditions ?? []
    form.setFieldsValue({
      code: row?.code ?? '',
      name: row?.name ?? '',
      description: row?.description ?? '',
      required_slots: row?.required_slots ?? [],
      required_passives: row?.required_passives ?? [],
      required_effects: row?.required_effects ?? [],
      required_character: row?.required_character ?? undefined,
      conditions: conditions.map((c) => ({ type: c.type, value: c.value, code: c.code })),
      achievement_code: row?.achievement_code ?? '',
      merit_reward: row?.merit_reward ?? 2000,
      sort_order: row?.sort_order ?? 0,
      enabled: row?.enabled ?? true,
    })
    setOpen(true)
  }

  const handleSave = async () => {
    if (saving) return
    setSaving(true)
    try {
      const values = await form.validateFields()
      const conditions: JourneyBuildCondition[] = (values.conditions ?? [])
        .filter((c) => !!c.type)
        .map((c) => ({
          type: c.type as JourneyBuildCondition['type'],
          value: c.value || 0,
          ...(c.code ? { code: c.code } : {}),
        }))
      const payload = {
        code: values.code.trim(),
        name: values.name.trim(),
        description: values.description || null,
        required_slots: values.required_slots ?? [],
        required_passives: values.required_passives ?? [],
        required_effects: values.required_effects ?? [],
        required_character: values.required_character || null,
        extra_conditions: conditions,
        achievement_code: values.achievement_code || null,
        merit_reward: values.merit_reward,
        sort_order: values.sort_order,
        enabled: values.enabled,
      }
      const res = editing
        ? await journeyBuildPresetService.update(editing.id, payload)
        : await journeyBuildPresetService.create(payload as Omit<DbJourneyBuildPreset, 'id' | 'created_at' | 'updated_at'>)
      if (!res.success) {
        handleApiError(res.errorMessage, 'BuildPreset-保存')
        return
      }
      message.success('玩法推荐已保存')
      setOpen(false)
      setEditing(null)
      await load()
    } catch (error) {
      handleApiError(error, 'BuildPreset-保存')
    } finally {
      setSaving(false)
    }
  }

  /// 单类 0~6 数量校验；必带槽不能为空由整体规则约束。
  const arrayCountRule = { validator: (_: unknown, value: string[]) => (!value || value.length <= 6 ? Promise.resolve() : Promise.reject(new Error('每类最多 6 项')) ) }

  /// 列表编码按候选项映射为「名称（编码）」，未加载或未匹配时回退编码本身。
  const labelList = (
    v: string[] | null,
    options?: Array<{ value: string; label: string }>,
  ) => (v ?? []).map((code) => options?.find((o) => o.value === code)?.label ?? code).join('、') || '-'

  const columns: ColumnsType<DbJourneyBuildPreset> = [
    { title: '编码', dataIndex: 'code', width: 120 },
    { title: '名称', dataIndex: 'name', width: 100 },
    { title: '维度槽(≤6)', dataIndex: 'required_slots', render: (v: string[]) => labelList(v, slotOptions) },
    { title: '被动法宝(≤6)', dataIndex: 'required_passives', render: (v: string[]) => labelList(v, weaponOptions.passive) },
    { title: '触发法宝(≤6)', dataIndex: 'required_effects', render: (v: string[]) => labelList(v, weaponOptions.effect) },
    {
      title: '出战角色', dataIndex: 'required_character', width: 110,
      render: (v: string | null) => (v ? characterOptions.find((o) => o.value === v)?.label ?? v : '-'),
    },
    {
      title: '附加条件',
      dataIndex: 'extra_conditions',
      render: (v: JourneyBuildCondition[]) =>
        (v ?? []).map((c) => `${CONDITION_TYPES.find((t) => t.value === c.type)?.label ?? c.type} ${c.value}${c.code ? `(${c.code})` : ''}`).join('；') || '-',
    },
    { title: '功德', dataIndex: 'merit_reward', width: 70 },
    { title: '排序', dataIndex: 'sort_order', width: 65 },
    {
      title: '启用', dataIndex: 'enabled', width: 65,
      render: (v: boolean) => <Text type={v ? 'success' : 'secondary'}>{v ? '是' : '否'}</Text>,
    },
    ...(canWrite ? [{
      title: '操作', key: 'action', width: 70,
      render: (_: unknown, row: DbJourneyBuildPreset) => (
        <Button type="link" size="small" onClick={() => openEditor(row)}>编辑</Button>
      ),
    }] : []),
  ]

  return (
    <div className={common.page}>
      <Card
        title="玩法推荐方案（三类自由搭配，各 0~6）"
        extra={canWrite ? <Button type="primary" onClick={() => openEditor()}>新增方案</Button> : undefined}
      >
        <Table
          rowKey="id"
          size="small"
          loading={loading}
          dataSource={rows}
          columns={columns}
          pagination={false}
          scroll={{ x: 1300 }}
        />
      </Card>
      <Modal
        title={editing ? '编辑玩法推荐' : '新增玩法推荐'}
        open={open}
        onCancel={() => { setOpen(false); setEditing(null) }}
        onOk={handleSave}
        confirmLoading={saving}
        destroyOnClose
        width={680}
      >
        <Form form={form} layout="vertical">
          <Form.Item label="编码" name="code" rules={[{ required: true, message: '请输入编码' }]}>
            <Input disabled={!!editing} placeholder="build_petu" />
          </Form.Item>
          <Form.Item label="名称" name="name" rules={[{ required: true, message: '请输入名称' }]}>
            <Input placeholder="磐陀护身" />
          </Form.Item>
          <Form.Item label="说明" name="description">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item
            label="武器维度槽（0~6，必带；局内集齐全部才算达成）"
            name="required_slots"
            rules={[{ required: true, message: '请至少选择 1 个维度槽' }, arrayCountRule]}
          >
            <Select mode="multiple" allowClear options={slotOptions} placeholder="选择维度槽" />
          </Form.Item>
          <Form.Item
            label="加持法宝·被动（0~6；按玩法逻辑选，可含门控法宝）"
            name="required_passives"
            rules={[arrayCountRule]}
          >
            <Select mode="multiple" allowClear options={weaponOptions.passive} placeholder="选择被动法宝" />
          </Form.Item>
          <Form.Item
            label="触发法宝（0~6；按玩法逻辑选，可含门控法宝）"
            name="required_effects"
            rules={[arrayCountRule]}
          >
            <Select mode="multiple" allowClear options={weaponOptions.effect} placeholder="选择触发法宝" />
          </Form.Item>
          <Form.Item label="出战角色（可选；不选则不限制，选了要求本局以该角色出战）" name="required_character">
            <Select allowClear options={characterOptions} placeholder="不限角色" />
          </Form.Item>
          <Form.Item label="附加条件（可多条，全部满足才达成）" required={false}>
            <Form.List name="conditions">
              {(fields, { add, remove }) => (
                <Space direction="vertical" size={4} style={{ width: '100%' }}>
                  {fields.map((field) => (
                    <Space key={field.key} size={8} style={{ width: '100%' }} align="start">
                      <Form.Item
                        name={[field.name, 'type']}
                        rules={[{ required: true, message: '请选择条件类型' }]}
                        style={{ width: 180, marginBottom: 0 }}
                      >
                        <Select options={CONDITION_TYPES} placeholder="类型" />
                      </Form.Item>
                      <Form.Item name={[field.name, 'value']} style={{ width: 120, marginBottom: 0 }}>
                        <InputNumber min={0} placeholder="阈值" />
                      </Form.Item>
                      <Form.Item name={[field.name, 'code']} style={{ flex: 1, marginBottom: 0 }}>
                        <Input placeholder="妖王编码（击败妖王时填）" />
                      </Form.Item>
                      <Button type="text" danger onClick={() => remove(field.name)}>删除</Button>
                    </Space>
                  ))}
                  <Button type="dashed" onClick={() => add({ value: 0 })} block>
                    + 添加附加条件
                  </Button>
                </Space>
              )}
            </Form.List>
          </Form.Item>
          <Form.Item label="关联成就编码" name="achievement_code">
            <Input placeholder="journey_build_petu" />
          </Form.Item>
          <Space size={8}>
            <Form.Item label="功德奖励" name="merit_reward">
              <InputNumber min={0} />
            </Form.Item>
            <Form.Item label="排序" name="sort_order">
              <InputNumber min={0} />
            </Form.Item>
            <Form.Item label="启用" name="enabled" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Space>
        </Form>
      </Modal>
    </div>
  )
}

export default JourneyBuildPresetTab
