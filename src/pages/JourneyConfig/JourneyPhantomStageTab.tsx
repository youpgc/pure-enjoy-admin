import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Alert, Button, Card, Space, Table, Typography, message } from 'antd'
import { handleApiError } from '../../utils/apiClient'
import { useMounted } from '../../hooks/useMounted'
import { usePermission } from '../../hooks/usePermission'
import { journeyPhantomStageService } from '../../services/gameService'
import type { DbJourneyPhantomStage } from '../../types/database'
import type { JourneyLookups } from './journeyTabSchema'
import {
  buildPhantomColumns,
  PHANTOM_TABLE_PAGE_SIZE,
  PHANTOM_TABLE_SCROLL_X,
} from './phantomColumns'
import type { PhantomStagePayload } from './phantomColumns'
import JourneyPhantomStageFormModal from './JourneyPhantomStageFormModal'
import common from '../../styles/common.module.css'

const { Text } = Typography

/// 试炼幻影场次列表：按开放顺序展示，可编辑每场配置。
const JourneyPhantomStageTab: React.FC<{ lookups: JourneyLookups }> = ({ lookups }) => {
  const mountedRef = useMounted()
  const { hasPermission } = usePermission()
  const canWrite = hasPermission('games:write')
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
      const sorted = [...(res.data ?? [])].sort((a, b) =>
        (a.tier ?? 0) - (b.tier ?? 0) || (a.sort_order ?? 0) - (b.sort_order ?? 0),
      )
      setRows(sorted)
    } catch (error) {
      handleApiError(error, 'JourneyPhantomStage-加载')
    } finally {
      if (mountedRef.current) setLoading(false)
    }
  }, [mountedRef])

  useEffect(() => { load() }, [load])

  const columns = useMemo(
    () => buildPhantomColumns({
      canWrite,
      onEdit: (row) => {
        setEditing(row)
        setModalOpen(true)
      },
    }),
    [canWrite],
  )

  const closeModal = () => {
    setModalOpen(false)
    setEditing(null)
  }

  const handleSave = async (payload: PhantomStagePayload) => {
    if (saving) return
    setSaving(true)
    try {
      const res = editing
        ? await journeyPhantomStageService.update(editing.id, payload)
        : await journeyPhantomStageService.create(payload)
      if (!res.success) {
        handleApiError(res.errorMessage, 'JourneyPhantomStage-保存')
        return
      }
      message.success('试炼幻影已保存')
      closeModal()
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
        message="试炼幻影 · 场次编排"
        description="一行一场，开放顺序 1~11 决定每天解锁顺序；不选护卫怪物时随机安排。"
      />
      <Card>
        <div className={common.toolbar}>
          <Space wrap>
            <Button onClick={load} loading={loading}>刷新</Button>
            <Text type="secondary">共 {rows.length} 场</Text>
          </Space>
          <Button
            type="primary"
            disabled={!canWrite}
            onClick={() => {
              setEditing(null)
              setModalOpen(true)
            }}
          >
            新增
          </Button>
        </div>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={rows}
          loading={loading}
          pagination={{ pageSize: PHANTOM_TABLE_PAGE_SIZE, showSizeChanger: false }}
          scroll={{ x: PHANTOM_TABLE_SCROLL_X }}
          size="small"
        />
      </Card>
      <JourneyPhantomStageFormModal
        open={modalOpen}
        editing={editing}
        monsters={lookups.monsters}
        canWrite={canWrite}
        confirmLoading={saving}
        onOk={handleSave}
        onCancel={closeModal}
      />
    </div>
  )
}

export default JourneyPhantomStageTab
