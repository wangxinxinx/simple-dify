import React, { useState } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Paper,
  Chip,
  Tabs,
  Tab,
  Badge,
  List,
  ListItem,
  ListItemText,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  Collapse,
  alpha,
} from '@mui/material';
import {
  KeyboardArrowUp as CollapseIcon,
  KeyboardArrowDown as ExpandIcon,
  Terminal as ConsoleIcon,
  Speed as PerformanceIcon,
  BugReport as DebugIcon,
  Timeline as ExecutionIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  CheckCircle as SuccessIcon,
  PlayArrow as RunIcon,
  Pause as PauseIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';

interface LogEntry {
  id: number;
  level: 'info' | 'warning' | 'error' | 'success';
  message: string;
  timestamp: string;
  nodeId?: string;
  duration?: number;
}

interface PerformanceMetric {
  nodeId: string;
  nodeName: string;
  executions: number;
  avgDuration: number;
  successRate: number;
  lastExecution: string;
}

const BottomStatusPanel = ({
  isVisible,
  onToggle,
  height = 200,
}: {
  isVisible: boolean;
  onToggle: () => void;
  height?: number;
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [autoScroll, setAutoScroll] = useState(true);

  // 模拟执行日志
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 1,
      level: 'info',
      message: '工作流开始执行',
      timestamp: '14:32:15.123',
      nodeId: 'start-1',
    },
    {
      id: 2,
      level: 'success',
      message: '开始节点执行完成',
      timestamp: '14:32:15.234',
      nodeId: 'start-1',
      duration: 111,
    },
    {
      id: 3,
      level: 'info',
      message: 'LLM 节点开始处理',
      timestamp: '14:32:15.345',
      nodeId: 'llm-1',
    },
    {
      id: 4,
      level: 'warning',
      message: 'API 调用延迟较高',
      timestamp: '14:32:17.456',
      nodeId: 'llm-1',
    },
    {
      id: 5,
      level: 'success',
      message: 'LLM 节点执行完成',
      timestamp: '14:32:18.567',
      nodeId: 'llm-1',
      duration: 3222,
    },
  ]);

  // 模拟性能数据
  const performanceMetrics: PerformanceMetric[] = [
    {
      nodeId: 'start-1',
      nodeName: '开始节点',
      executions: 1247,
      avgDuration: 0.1,
      successRate: 100,
      lastExecution: '14:32:15',
    },
    {
      nodeId: 'llm-1',
      nodeName: 'GPT-4 对话',
      executions: 1247,
      avgDuration: 2.3,
      successRate: 98.5,
      lastExecution: '14:32:18',
    },
    {
      nodeId: 'end-1',
      nodeName: '结束节点',
      executions: 1225,
      avgDuration: 0.05,
      successRate: 100,
      lastExecution: '14:32:19',
    },
  ];

  // 获取日志级别的图标和颜色
  const getLogLevelInfo = (level: LogEntry['level']) => {
    switch (level) {
      case 'success':
        return { icon: <SuccessIcon />, color: '#10b981', bg: '#f0fdf4' };
      case 'error':
        return { icon: <ErrorIcon />, color: '#ef4444', bg: '#fef2f2' };
      case 'warning':
        return { icon: <WarningIcon />, color: '#f59e0b', bg: '#fffbeb' };
      default:
        return { icon: <InfoIcon />, color: '#3b82f6', bg: '#eff6ff' };
    }
  };

  // 标签页定义
  const statusTabs = [
    {
      id: 'logs',
      label: '执行日志',
      icon: <ConsoleIcon />,
      badge: logs.filter(log => log.level === 'error').length || null,
    },
    {
      id: 'performance',
      label: '性能监控',
      icon: <PerformanceIcon />,
      badge: null,
    },
    {
      id: 'debug',
      label: '调试信息',
      icon: <DebugIcon />,
      badge: null,
    },
    {
      id: 'execution',
      label: '执行轨迹',
      icon: <ExecutionIcon />,
      badge: null,
    },
  ];

  // 执行日志标签页
  const LogsTab = () => (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* 日志控制栏 */}
      <Box sx={{ p: 2, pb: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Chip
          icon={<RunIcon />}
          label="实时日志"
          size="small"
          color={autoScroll ? "success" : "default"}
          onClick={() => setAutoScroll(!autoScroll)}
        />
        <Chip
          icon={<ClearIcon />}
          label="清空"
          size="small"
          variant="outlined"
          onClick={() => setLogs([])}
        />
        <Box sx={{ flex: 1 }} />
        <Typography variant="caption" sx={{ color: '#6b7280' }}>
          {logs.length} 条日志
        </Typography>
      </Box>

      {/* 日志列表 */}
      <Box sx={{ flex: 1, overflow: 'auto', px: 2 }}>
        <List sx={{ p: 0 }}>
          {logs.map((log) => {
            const levelInfo = getLogLevelInfo(log.level);
            return (
              <ListItem
                key={log.id}
                sx={{
                  p: 1,
                  mb: 0.5,
                  borderRadius: '6px',
                  backgroundColor: levelInfo.bg,
                  border: `1px solid ${alpha(levelInfo.color, 0.2)}`,
                }}
              >
                <Box sx={{ mr: 1, color: levelInfo.color }}>
                  {levelInfo.icon}
                </Box>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography sx={{ fontSize: '12px', flex: 1 }}>
                        {log.message}
                      </Typography>
                      {log.nodeId && (
                        <Chip
                          label={log.nodeId}
                          size="small"
                          sx={{ 
                            height: 16, 
                            fontSize: '9px',
                            fontFamily: 'monospace',
                          }}
                        />
                      )}
                    </Box>
                  }
                  secondary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                      <Typography sx={{ fontSize: '10px', color: '#6b7280' }}>
                        {log.timestamp}
                      </Typography>
                      {log.duration && (
                        <Typography sx={{ fontSize: '10px', color: '#6b7280' }}>
                          • {log.duration}ms
                        </Typography>
                      )}
                    </Box>
                  }
                />
              </ListItem>
            );
          })}
        </List>
      </Box>
    </Box>
  );

  // 性能监控标签页
  const PerformanceTab = () => (
    <Box sx={{ p: 2 }}>
      <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
        节点性能统计
      </Typography>
      
      <TableContainer component={Paper} sx={{ maxHeight: height - 100 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>节点</TableCell>
              <TableCell align="right">执行次数</TableCell>
              <TableCell align="right">平均耗时</TableCell>
              <TableCell align="right">成功率</TableCell>
              <TableCell align="right">最后执行</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {performanceMetrics.map((metric) => (
              <TableRow
                key={metric.nodeId}
                sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
              >
                <TableCell component="th" scope="row">
                  <Typography sx={{ fontSize: '12px', fontWeight: 500 }}>
                    {metric.nodeName}
                  </Typography>
                  <Typography sx={{ fontSize: '10px', color: '#6b7280', fontFamily: 'monospace' }}>
                    {metric.nodeId}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography sx={{ fontSize: '12px' }}>
                    {metric.executions.toLocaleString()}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography sx={{ fontSize: '12px' }}>
                    {metric.avgDuration.toFixed(1)}s
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1 }}>
                    <LinearProgress
                      variant="determinate"
                      value={metric.successRate}
                      sx={{ 
                        width: 40, 
                        height: 4,
                        backgroundColor: '#f3f4f6',
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: metric.successRate > 95 ? '#10b981' : 
                                          metric.successRate > 90 ? '#f59e0b' : '#ef4444',
                        }
                      }}
                    />
                    <Typography sx={{ fontSize: '12px', minWidth: 35 }}>
                      {metric.successRate}%
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell align="right">
                  <Typography sx={{ fontSize: '11px', color: '#6b7280' }}>
                    {metric.lastExecution}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  // 调试信息标签页
  const DebugTab = () => (
    <Box sx={{ p: 2 }}>
      <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
        调试工具
      </Typography>
      
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <Chip
          icon={<PauseIcon />}
          label="断点调试"
          size="small"
          variant="outlined"
          onClick={() => console.log('断点调试')}
        />
        <Chip
          icon={<RunIcon />}
          label="步进执行"
          size="small"
          variant="outlined"
          onClick={() => console.log('步进执行')}
        />
        <Chip
          icon={<ClearIcon />}
          label="重置状态"
          size="small"
          variant="outlined"
          onClick={() => console.log('重置状态')}
        />
      </Box>

      <Alert severity="info" sx={{ mb: 2 }}>
        调试模式已启用，工作流执行将显示详细信息
      </Alert>

      <Typography variant="body2" sx={{ color: '#6b7280' }}>
        调试功能正在开发中...
      </Typography>
    </Box>
  );

  // 执行轨迹标签页
  const ExecutionTab = () => (
    <Box sx={{ p: 2 }}>
      <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
        执行轨迹
      </Typography>
      
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {[
          { step: 1, node: 'start-1', name: '开始节点', status: 'completed', duration: '111ms' },
          { step: 2, node: 'llm-1', name: 'GPT-4 对话', status: 'completed', duration: '3.2s' },
          { step: 3, node: 'end-1', name: '结束节点', status: 'completed', duration: '45ms' },
        ].map((trace) => (
          <Box
            key={trace.step}
            sx={{
              p: 1.5,
              borderRadius: '8px',
              backgroundColor: '#f9fafb',
              border: '1px solid #e5e7eb',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <Box
              sx={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                backgroundColor: '#10b981',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 'bold',
              }}
            >
              {trace.step}
            </Box>
            
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 500 }}>
                {trace.name}
              </Typography>
              <Typography sx={{ fontSize: '11px', color: '#6b7280', fontFamily: 'monospace' }}>
                {trace.node}
              </Typography>
            </Box>
            
            <Chip
              label={trace.status}
              size="small"
              color="success"
              sx={{ height: 18, fontSize: '10px' }}
            />
            
            <Typography sx={{ fontSize: '11px', color: '#6b7280', minWidth: 40 }}>
              {trace.duration}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );

  // 如果面板不可见，只显示折叠按钮
  if (!isVisible) {
    return (
      <Box
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: 32,
          backgroundColor: '#f8fafc',
          borderTop: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10,
        }}
      >
        <IconButton
          size="small"
          onClick={onToggle}
          sx={{
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            '&:hover': {
              backgroundColor: 'rgba(59, 130, 246, 0.2)',
            },
          }}
        >
          <ExpandIcon />
        </IconButton>
        
        {/* 状态指示器 */}
        <Box sx={{ ml: 2, display: 'flex', gap: 1 }}>
          <Chip
            icon={<SuccessIcon />}
            label="就绪"
            size="small"
            color="success"
            sx={{ height: 20, fontSize: '10px' }}
          />
          <Badge badgeContent={logs.filter(log => log.level === 'error').length} color="error">
            <Chip
              icon={<ConsoleIcon />}
              label="日志"
              size="small"
              sx={{ height: 20, fontSize: '10px' }}
            />
          </Badge>
        </Box>
      </Box>
    );
  }

  // 完整面板渲染
  return (
    <Paper
      elevation={0}
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: height + 32,
        backgroundColor: '#ffffff',
        borderTop: '1px solid #e2e8f0',
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* 面板头部 */}
      <Box
        sx={{
          height: 32,
          px: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#f8fafc',
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: '13px' }}>
          状态面板
        </Typography>
        
        <IconButton
          size="small"
          onClick={onToggle}
          sx={{
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            '&:hover': {
              backgroundColor: 'rgba(59, 130, 246, 0.2)',
            },
          }}
        >
          <CollapseIcon />
        </IconButton>
      </Box>

      {/* 标签页 */}
      <Tabs
        value={activeTab}
        onChange={(_, newValue) => setActiveTab(newValue)}
        sx={{
          borderBottom: '1px solid #e2e8f0',
          '& .MuiTab-root': {
            minHeight: 40,
            fontSize: '12px',
            fontWeight: 500,
            textTransform: 'none',
          },
        }}
      >
        {statusTabs.map((tab) => (
          <Tab
            key={tab.id}
            icon={
              <Badge badgeContent={tab.badge} color="error">
                {tab.icon}
              </Badge>
            }
            label={tab.label}
            iconPosition="start"
          />
        ))}
      </Tabs>

      {/* 标签页内容 */}
      <Box sx={{ flex: 1, overflow: 'hidden' }}>
        {activeTab === 0 && <LogsTab />}
        {activeTab === 1 && <PerformanceTab />}
        {activeTab === 2 && <DebugTab />}
        {activeTab === 3 && <ExecutionTab />}
      </Box>
    </Paper>
  );
};

export default BottomStatusPanel;