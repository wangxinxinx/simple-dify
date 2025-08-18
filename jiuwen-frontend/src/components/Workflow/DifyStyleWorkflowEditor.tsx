import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  Typography,
  Box,
  Button,
  Paper,
  Card,
  CardContent,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  TextField,
  Chip,
  Tooltip,
  Divider,
  Avatar,
  Breadcrumbs,
  Link,
  Menu,
  MenuItem,
  Switch,
  FormControlLabel,
  Alert,
  Collapse,
} from '@mui/material';
import {
  Save as SaveIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Settings as SettingsIcon,
  MoreVert as MoreIcon,
  Input as InputIcon,
  Output as OutputIcon,
  SmartToy as LLMIcon,
  Code as CodeIcon,
  Http as HttpIcon,
  Storage as DatabaseIcon,
  Transform as TransformIcon,
  Psychology as KnowledgeIcon,
  QuestionAnswer as QAIcon,
  CallSplit as IfElseIcon,
  Repeat as IterationIcon,
  MergeType as MergeIcon,
  FolderOpen as FolderIcon,
  Timeline as TimelineIcon,
  NavigateNext as NextIcon,
  Close as CloseIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  ContentCopy as CopyIcon,
  Visibility as PreviewIcon,
  BugReport as DebugIcon,
  ExpandMore as ExpandIcon,
  ExpandLess as CollapseIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  ConnectionMode,
  Panel,
  ReactFlowProvider,
  MiniMap,
  useReactFlow,
  Handle,
  Position,
} from 'reactflow';
import 'reactflow/dist/style.css';

// Dify风格的节点类型定义
const DIFY_NODE_TYPES = {
  'start': {
    label: '开始',
    icon: <PlayIcon />,
    color: '#10B981',
    category: '基础',
    description: '工作流的起始节点',
    handles: { source: true, target: false },
  },
  'end': {
    label: '结束',
    icon: <OutputIcon />,
    color: '#EF4444',
    category: '基础',
    description: '工作流的结束节点',
    handles: { source: false, target: true },
  },
  'llm': {
    label: 'LLM',
    icon: <LLMIcon />,
    color: '#3B82F6',
    category: 'AI',
    description: '大语言模型处理节点',
    handles: { source: true, target: true },
  },
  'knowledge-retrieval': {
    label: '知识检索',
    icon: <KnowledgeIcon />,
    color: '#8B5CF6',
    category: 'AI',
    description: '从知识库检索相关信息',
    handles: { source: true, target: true },
  },
  'question-classifier': {
    label: '问题分类器',
    icon: <QAIcon />,
    color: '#06B6D4',
    category: 'AI',
    description: '分类用户问题类型',
    handles: { source: true, target: true },
  },
  'if-else': {
    label: '条件分支',
    icon: <IfElseIcon />,
    color: '#F59E0B',
    category: '逻辑',
    description: '根据条件进行分支处理',
    handles: { source: true, target: true, multiple: true },
  },
  'code': {
    label: '代码执行',
    icon: <CodeIcon />,
    color: '#EC4899',
    category: '工具',
    description: '执行自定义代码逻辑',
    handles: { source: true, target: true },
  },
  'http-request': {
    label: 'HTTP请求',
    icon: <HttpIcon />,
    color: '#84CC16',
    category: '工具',
    description: '发送HTTP请求到外部API',
    handles: { source: true, target: true },
  },
  'iteration': {
    label: '迭代',
    icon: <IterationIcon />,
    color: '#F97316',
    category: '逻辑',
    description: '循环处理数组或列表数据',
    handles: { source: true, target: true },
  },
  'variable-aggregator': {
    label: '变量聚合',
    icon: <MergeIcon />,
    color: '#6366F1',
    category: '工具',
    description: '聚合多个变量为一个输出',
    handles: { source: true, target: true, multiple: true },
  },
};

// 自定义节点组件
const CustomDifyNode = ({ data, selected }: any) => {
  const nodeConfig = DIFY_NODE_TYPES[data.type as keyof typeof DIFY_NODE_TYPES];
  
  return (
    <Box
      sx={{
        background: selected 
          ? `linear-gradient(135deg, ${nodeConfig?.color} 0%, ${nodeConfig?.color}dd 100%)`
          : '#FFFFFF',
        border: selected 
          ? `2px solid ${nodeConfig?.color}` 
          : '1px solid #E5E7EB',
        borderRadius: '12px',
        padding: '12px 16px',
        minWidth: '160px',
        boxShadow: selected 
          ? `0 8px 24px ${nodeConfig?.color}30`
          : '0 2px 8px rgba(0, 0, 0, 0.06)',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          boxShadow: `0 4px 16px ${nodeConfig?.color}20`,
          transform: 'translateY(-1px)',
        },
      }}
    >
      {/* 节点连接点 */}
      {nodeConfig?.handles.target && (
        <Handle
          type="target"
          position={Position.Left}
          style={{
            background: nodeConfig.color,
            border: '2px solid white',
            width: '12px',
            height: '12px',
          }}
        />
      )}
      
      {/* 节点内容 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar
          sx={{
            width: 32,
            height: 32,
            bgcolor: selected ? 'rgba(255, 255, 255, 0.2)' : `${nodeConfig?.color}15`,
            color: selected ? 'white' : nodeConfig?.color,
          }}
        >
          {nodeConfig?.icon}
        </Avatar>
        <Box sx={{ flexGrow: 1 }}>
          <Typography 
            variant="body2" 
            sx={{ 
              fontWeight: '600',
              color: selected ? 'white' : '#1F2937',
              fontSize: '0.875rem',
            }}
          >
            {data.label || nodeConfig?.label}
          </Typography>
          {data.description && (
            <Typography 
              variant="caption" 
              sx={{ 
                color: selected ? 'rgba(255, 255, 255, 0.8)' : '#6B7280',
                fontSize: '0.75rem',
              }}
            >
              {data.description}
            </Typography>
          )}
        </Box>
      </Box>
      
      {/* 节点状态指示器 */}
      {data.status && (
        <Box sx={{ 
          position: 'absolute', 
          top: -4, 
          right: -4,
          width: 12,
          height: 12,
          borderRadius: '50%',
          bgcolor: data.status === 'success' ? '#10B981' : data.status === 'error' ? '#EF4444' : '#F59E0B',
          border: '2px solid white',
        }} />
      )}

      {/* 输出连接点 */}
      {nodeConfig?.handles.source && (
        <Handle
          type="source"
          position={Position.Right}
          style={{
            background: nodeConfig.color,
            border: '2px solid white',
            width: '12px',
            height: '12px',
          }}
        />
      )}
    </Box>
  );
};

// 自定义边组件
const CustomEdge = ({ id, sourceX, sourceY, targetX, targetY, selected }: any) => {
  const path = `M${sourceX},${sourceY} C${sourceX + 50},${sourceY} ${targetX - 50},${targetY} ${targetX},${targetY}`;
  
  return (
    <g>
      <path
        d={path}
        stroke={selected ? '#1D4ED8' : '#94A3B8'}
        strokeWidth={selected ? 3 : 2}
        fill="none"
        strokeDasharray={selected ? '0' : '4,4'}
        style={{
          animation: selected ? 'dash 1s linear infinite' : 'none',
        }}
      />
      <path
        d={path}
        stroke="transparent"
        strokeWidth={20}
        fill="none"
        style={{ cursor: 'pointer' }}
      />
    </g>
  );
};

const DifyStyleWorkflowEditorContent: React.FC = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([
    {
      id: 'start-1',
      type: 'custom',
      position: { x: 100, y: 100 },
      data: { 
        label: '开始',
        type: 'start',
        config: {},
        description: '工作流入口'
      },
    },
  ]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [configPanelOpen, setConfigPanelOpen] = useState(false);
  const [workflowName, setWorkflowName] = useState('未命名工作流');
  const [isRunning, setIsRunning] = useState(false);
  const [debugMode, setDebugMode] = useState(false);
  const [nodeLibraryCollapsed, setNodeLibraryCollapsed] = useState(false);
  const [executionLogs, setExecutionLogs] = useState<any[]>([]);

  const location = useLocation();
  const navigate = useNavigate();
  const reactFlowInstance = useReactFlow();

  // 自定义节点类型映射
  const nodeTypes = useMemo(() => ({
    custom: CustomDifyNode,
  }), []);

  // 自定义边类型映射
  const edgeTypes = useMemo(() => ({
    custom: CustomEdge,
  }), []);

  // 处理URL参数
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    if (urlParams.get('createNew') === 'true') {
      const agentName = urlParams.get('agentName');
      if (agentName) {
        setWorkflowName(`${decodeURIComponent(agentName)}的工作流`);
      }
    }
  }, [location.search]);

  const onConnect = useCallback(
    (params: Connection) => {
      const edge = {
        ...params,
        id: `edge-${Date.now()}`,
        type: 'custom',
        animated: true,
        style: { stroke: '#3B82F6', strokeWidth: 2 },
      };
      setEdges((eds) => addEdge(edge, eds));
    },
    [setEdges]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const reactFlowBounds = (event.target as Element).getBoundingClientRect();
      const nodeTypeData = event.dataTransfer.getData('application/json');
      
      if (!nodeTypeData) return;

      const nodeType = JSON.parse(nodeTypeData);
      const position = reactFlowInstance.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      const newNode: Node = {
        id: `${nodeType.type}-${Date.now()}`,
        type: 'custom',
        position,
        data: {
          label: nodeType.label,
          type: nodeType.type,
          config: {},
          description: nodeType.description,
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [setNodes, reactFlowInstance]
  );

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
    setConfigPanelOpen(true);
  }, []);

  const onNodeDelete = useCallback((nodeId: string) => {
    setNodes((nds) => nds.filter(n => n.id !== nodeId));
    setEdges((eds) => eds.filter(e => e.source !== nodeId && e.target !== nodeId));
  }, [setNodes, setEdges]);

  const onNodeDuplicate = useCallback((node: Node) => {
    const newNode = {
      ...node,
      id: `${node.data.type}-${Date.now()}`,
      position: {
        x: node.position.x + 20,
        y: node.position.y + 20,
      },
    };
    setNodes((nds) => [...nds, newNode]);
  }, [setNodes]);

  const updateNodeConfig = (config: any) => {
    if (selectedNode) {
      setNodes((nds) =>
        nds.map((node) =>
          node.id === selectedNode.id
            ? { ...node, data: { ...node.data, config } }
            : node
        )
      );
    }
  };

  const runWorkflow = async () => {
    setIsRunning(true);
    setExecutionLogs([]);
    
    // 模拟工作流执行
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      setExecutionLogs(prev => [...prev, {
        nodeId: node.id,
        nodeName: node.data.label,
        status: 'running',
        timestamp: new Date(),
      }]);
      
      // 模拟节点执行时间
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
      
      setExecutionLogs(prev => prev.map(log => 
        log.nodeId === node.id 
          ? { ...log, status: 'completed', duration: Math.random() * 2000 + 500 }
          : log
      ));
    }
    
    setIsRunning(false);
  };

  const renderNodeLibrary = () => (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* 节点库头部 */}
      <Box sx={{ 
        p: 2, 
        borderBottom: '1px solid #E5E7EB',
        background: '#FFFFFF',
      }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ fontWeight: '600', color: '#1F2937' }}>
            节点
          </Typography>
          <IconButton 
            size="small" 
            onClick={() => setNodeLibraryCollapsed(!nodeLibraryCollapsed)}
          >
            {nodeLibraryCollapsed ? <ExpandIcon /> : <CollapseIcon />}
          </IconButton>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          拖拽节点到画布创建工作流
        </Typography>
      </Box>

      <Collapse in={!nodeLibraryCollapsed}>
        <Box sx={{ flexGrow: 1, overflow: 'auto', p: 1 }}>
          {Object.entries(
            Object.entries(DIFY_NODE_TYPES).reduce((acc, [type, config]) => {
              if (!acc[config.category]) acc[config.category] = [];
              acc[config.category].push({ type, ...config });
              return acc;
            }, {} as Record<string, any[]>)
          ).map(([category, nodes]) => (
            <Box key={category} sx={{ mb: 2 }}>
              <Typography 
                variant="overline" 
                sx={{ 
                  px: 1, 
                  color: '#6B7280',
                  fontWeight: '600',
                  fontSize: '0.75rem',
                }}
              >
                {category}
              </Typography>
              {nodes.map((nodeType) => (
                <Card
                  key={nodeType.type}
                  sx={{
                    mb: 1,
                    cursor: 'grab',
                    transition: 'all 0.2s ease',
                    border: '1px solid #F3F4F6',
                    '&:hover': {
                      borderColor: nodeType.color,
                      boxShadow: `0 4px 12px ${nodeType.color}20`,
                      transform: 'translateY(-2px)',
                    },
                    '&:active': {
                      cursor: 'grabbing',
                      transform: 'translateY(0px) scale(0.98)',
                    },
                  }}
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.setData('application/json', JSON.stringify(nodeType));
                    event.dataTransfer.effectAllowed = 'move';
                  }}
                >
                  <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar
                        sx={{
                          width: 28,
                          height: 28,
                          bgcolor: `${nodeType.color}15`,
                          color: nodeType.color,
                        }}
                      >
                        {nodeType.icon}
                      </Avatar>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography 
                          variant="body2" 
                          sx={{ fontWeight: '600', color: '#1F2937', fontSize: '0.875rem' }}
                        >
                          {nodeType.label}
                        </Typography>
                        <Typography 
                          variant="caption" 
                          sx={{ color: '#6B7280', fontSize: '0.75rem' }}
                        >
                          {nodeType.description}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>
          ))}
        </Box>
      </Collapse>
    </Box>
  );

  const renderConfigPanel = () => (
    <Drawer
      anchor="right"
      open={configPanelOpen}
      onClose={() => setConfigPanelOpen(false)}
      sx={{
        '& .MuiDrawer-paper': {
          width: 400,
          background: '#FFFFFF',
          borderLeft: '1px solid #E5E7EB',
        },
      }}
    >
      {selectedNode && (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          {/* 配置面板头部 */}
          <Box sx={{ p: 3, borderBottom: '1px solid #F3F4F6' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar
                  sx={{
                    width: 40,
                    height: 40,
                    bgcolor: `${DIFY_NODE_TYPES[selectedNode.data.type as keyof typeof DIFY_NODE_TYPES]?.color}15`,
                    color: DIFY_NODE_TYPES[selectedNode.data.type as keyof typeof DIFY_NODE_TYPES]?.color,
                  }}
                >
                  {DIFY_NODE_TYPES[selectedNode.data.type as keyof typeof DIFY_NODE_TYPES]?.icon}
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: '600', color: '#1F2937' }}>
                    {selectedNode.data.label}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    节点配置
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Tooltip title="复制节点">
                  <IconButton size="small" onClick={() => onNodeDuplicate(selectedNode)}>
                    <CopyIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="删除节点">
                  <IconButton size="small" onClick={() => onNodeDelete(selectedNode.id)}>
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
                <IconButton size="small" onClick={() => setConfigPanelOpen(false)}>
                  <CloseIcon />
                </IconButton>
              </Box>
            </Box>
          </Box>

          {/* 配置内容 */}
          <Box sx={{ flexGrow: 1, overflow: 'auto', p: 3 }}>
            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: '600' }}>
              基本设置
            </Typography>
            
            <TextField
              fullWidth
              label="节点名称"
              value={selectedNode.data.label}
              onChange={(e) => {
                setNodes(nds => nds.map(n => 
                  n.id === selectedNode.id 
                    ? { ...n, data: { ...n.data, label: e.target.value } }
                    : n
                ));
                setSelectedNode({ ...selectedNode, data: { ...selectedNode.data, label: e.target.value } });
              }}
              sx={{ mb: 2 }}
            />
            
            <TextField
              fullWidth
              multiline
              rows={2}
              label="节点描述"
              value={selectedNode.data.description || ''}
              onChange={(e) => {
                setNodes(nds => nds.map(n => 
                  n.id === selectedNode.id 
                    ? { ...n, data: { ...n.data, description: e.target.value } }
                    : n
                ));
                setSelectedNode({ ...selectedNode, data: { ...selectedNode.data, description: e.target.value } });
              }}
              sx={{ mb: 3 }}
            />

            <Divider sx={{ my: 2 }} />

            {/* 根据节点类型显示不同配置 */}
            {selectedNode.data.type === 'llm' && (
              <Box>
                <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: '600' }}>
                  LLM设置
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={6}
                  label="系统提示"
                  placeholder="定义AI的角色和行为..."
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="用户提示"
                  placeholder="用户输入的处理模板..."
                  sx={{ mb: 2 }}
                />
              </Box>
            )}

            {selectedNode.data.type === 'code' && (
              <Box>
                <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: '600' }}>
                  代码设置
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={8}
                  label="Python代码"
                  placeholder="def main(inputs):\n    # 在这里编写代码\n    return {'result': inputs}"
                  sx={{ fontFamily: 'monospace', mb: 2 }}
                />
              </Box>
            )}

            {selectedNode.data.type === 'http-request' && (
              <Box>
                <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: '600' }}>
                  HTTP设置
                </Typography>
                <TextField
                  fullWidth
                  label="请求URL"
                  placeholder="https://api.example.com/endpoint"
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="请求体"
                  placeholder='{"key": "value"}'
                  sx={{ mb: 2 }}
                />
              </Box>
            )}
          </Box>

          {/* 配置面板底部 */}
          <Box sx={{ p: 3, borderTop: '1px solid #F3F4F6' }}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={() => {
                updateNodeConfig({});
                setConfigPanelOpen(false);
              }}
              sx={{
                background: `linear-gradient(135deg, ${DIFY_NODE_TYPES[selectedNode.data.type as keyof typeof DIFY_NODE_TYPES]?.color} 0%, ${DIFY_NODE_TYPES[selectedNode.data.type as keyof typeof DIFY_NODE_TYPES]?.color}dd 100%)`,
              }}
            >
              保存配置
            </Button>
          </Box>
        </Box>
      )}
    </Drawer>
  );

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: '#F9FAFB' }}>
      {/* Dify风格的顶部工具栏 */}
      <Paper 
        elevation={0}
        sx={{ 
          borderRadius: 0,
          borderBottom: '1px solid #E5E7EB',
          background: '#FFFFFF',
          zIndex: 1000,
        }}
      >
        {/* 面包屑导航 */}
        <Box sx={{ px: 3, py: 1.5, borderBottom: '1px solid #F3F4F6' }}>
          <Breadcrumbs separator={<NextIcon fontSize="small" />}>
            <Link color="inherit" href="/" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <FolderIcon fontSize="small" />
              应用
            </Link>
            <Link color="inherit" href="/workflows" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <TimelineIcon fontSize="small" />
              工作流
            </Link>
            <Typography color="text.primary" sx={{ fontWeight: '600' }}>
              {workflowName}
            </Typography>
          </Breadcrumbs>
        </Box>

        {/* 主工具栏 */}
        <Box sx={{ px: 3, py: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <TextField
                variant="standard"
                value={workflowName}
                onChange={(e) => setWorkflowName(e.target.value)}
                sx={{ 
                  '& .MuiInput-input': { 
                    fontSize: '1.25rem', 
                    fontWeight: '600',
                    color: '#1F2937',
                  },
                }}
              />
              
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Chip 
                  label={`${nodes.length} 节点`} 
                  size="small" 
                  variant="outlined"
                />
                <Chip 
                  label={`${edges.length} 连接`} 
                  size="small" 
                  variant="outlined"
                />
                <Chip 
                  label={isRunning ? '运行中' : '就绪'} 
                  size="small" 
                  color={isRunning ? 'warning' : 'success'}
                />
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={debugMode}
                    onChange={(e) => setDebugMode(e.target.checked)}
                    size="small"
                  />
                }
                label="调试模式"
                sx={{ mr: 2 }}
              />
              
              <Tooltip title="预览">
                <IconButton size="small">
                  <PreviewIcon />
                </IconButton>
              </Tooltip>
              
              <Button
                variant="outlined"
                startIcon={<SaveIcon />}
                onClick={() => console.log('保存工作流')}
                sx={{ mr: 1 }}
              >
                保存
              </Button>
              
              <Button
                variant="contained"
                startIcon={isRunning ? <PauseIcon /> : <PlayIcon />}
                onClick={runWorkflow}
                disabled={nodes.length < 2}
                sx={{
                  background: isRunning 
                    ? 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)'
                    : 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                }}
              >
                {isRunning ? '暂停' : '运行'}
              </Button>
            </Box>
          </Box>
        </Box>
      </Paper>

      {/* 主工作区域 */}
      <Box sx={{ flexGrow: 1, display: 'flex', minHeight: 0 }}>
        {/* 左侧节点库 */}
        <Box sx={{ 
          width: nodeLibraryCollapsed ? 60 : 300, 
          borderRight: '1px solid #E5E7EB',
          background: '#FFFFFF',
          transition: 'width 0.3s ease',
        }}>
          {renderNodeLibrary()}
        </Box>

        {/* 中央画布 */}
        <Box sx={{ flexGrow: 1, position: 'relative' }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onDragOver={onDragOver}
            onDrop={onDrop}
            connectionMode={ConnectionMode.Loose}
            fitView
            style={{ 
              background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)',
            }}
            connectionLineStyle={{ 
              stroke: '#3B82F6', 
              strokeWidth: 2,
              strokeDasharray: '5,5',
            }}
            defaultEdgeOptions={{
              type: 'custom',
              animated: true,
            }}
          >
            <Background 
              color="#CBD5E1" 
              gap={20} 
              size={1}
              style={{ opacity: 0.3 }}
            />
            
            <MiniMap 
              nodeColor={(node) => {
                const nodeConfig = DIFY_NODE_TYPES[node.data.type as keyof typeof DIFY_NODE_TYPES];
                return nodeConfig?.color || '#3B82F6';
              }}
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                border: '1px solid #E5E7EB',
                borderRadius: '8px',
              }}
            />
            
            <Controls 
              style={{
                background: 'rgba(255, 255, 255, 0.9)',
                border: '1px solid #E5E7EB',
                borderRadius: '8px',
              }}
            />

            {/* 执行日志面板 */}
            {debugMode && executionLogs.length > 0 && (
              <Panel position="bottom-left">
                <Card sx={{ width: 300, maxHeight: 200, overflow: 'auto' }}>
                  <CardContent sx={{ p: 2 }}>
                    <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: '600' }}>
                      执行日志
                    </Typography>
                    {executionLogs.map((log, index) => (
                      <Box key={index} sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          bgcolor: log.status === 'completed' ? '#10B981' : '#F59E0B',
                        }} />
                        <Typography variant="caption">
                          {log.nodeName} - {log.status}
                          {log.duration && ` (${Math.round(log.duration)}ms)`}
                        </Typography>
                      </Box>
                    ))}
                  </CardContent>
                </Card>
              </Panel>
            )}
          </ReactFlow>
        </Box>
      </Box>

      {/* 配置面板 */}
      {renderConfigPanel()}

      {/* 全局样式 */}
      <style>{`
        @keyframes dash {
          to { stroke-dashoffset: -8; }
        }
      `}</style>
    </Box>
  );
};

const DifyStyleWorkflowEditor: React.FC = () => {
  return (
    <ReactFlowProvider>
      <DifyStyleWorkflowEditorContent />
    </ReactFlowProvider>
  );
};

export default DifyStyleWorkflowEditor;