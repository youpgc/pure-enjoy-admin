import React from 'react'
import { Tabs } from 'antd'
import OperationLogs from '../OperationLogs'
import ErrorLogs from '../ErrorLogs'
import { GAME_OP_MODULES, GAME_ERROR_MODULES } from '../../constants'

// 游戏模块日志：把游戏业务操作日志与模块异常日志集中到独立入口，
// 与系统设置下的系统级错误日志分开。两类日志共用各自的日志页组件，
// 通过 moduleScope 锁定在游戏模块值域内。
const GameModuleLogs: React.FC = () => (
  <Tabs
    defaultActiveKey="business"
    destroyInactiveTabPane
    items={[
      {
        key: 'business',
        label: '业务日志',
        children: <OperationLogs moduleScope={GAME_OP_MODULES} />,
      },
      {
        key: 'error',
        label: '异常记录',
        children: <ErrorLogs moduleScope={GAME_ERROR_MODULES} />,
      },
    ]}
  />
)

export default GameModuleLogs
