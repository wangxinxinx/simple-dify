import React, { useState, useCallback, useEffect } from 'react';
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
  Badge,
  Avatar,
  Tabs,
  Tab,
  Menu,
  MenuItem,
  Breadcrumbs,
  Link,
} from '@mui/material';
import {
  Save as SaveIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  Settings as SettingsIcon,
  MoreVert as MoreIcon,
  Input as InputIcon,
  Output as OutputIcon,
  SmartToy as AIIcon,
  Code as CodeIcon,
  Http as HttpIcon,
  Storage as DatabaseIcon,
  Transform as TransformIcon,
  FolderOpen as FolderIcon,
  Timeline as TimelineIcon,
  BugReport as DebugIcon,
  Visibility as PreviewIcon,
  CloudUpload as DeployIcon,
  History as HistoryIcon,
  Share as ShareIcon,
  NavigateNext as NextIcon,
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
} from 'reactflow';
import 'reactflow/dist/style.css';
import NodeConfigPanel from '../components/Workflow/NodeConfigPanel';

const nodeCategories = {
  '基础': [
    { type: 'input', label: '输入', icon: <InputIcon />, color: '#10B981', description: '工作流的起始点' },
    { type: 'output', label: '输出', icon: <OutputIcon />, color: '#EF4444', description: '工作流的结束点' },
  ],
  'AI处理': [
    { type: 'ai', label: 'AI对话', icon: <AIIcon />, color: '#3B82F6', description: '调用AI模型进行对话' },
    { type: 'ai-analyze', label: 'AI分析', icon: <AIIcon />, color: '#6366F1', description: '使用AI进行数据分析' },
    { type: 'ai-generate', label: 'AI生成', icon: <AIIcon />, color: '#8B5CF6', description: '使用AI生成内容' },
  ],
  '工具': [
    { type: 'code', label: '代码执行', icon: <CodeIcon />, color: '#F59E0B', description: '执行自定义代码' },
    { type: 'http', label: 'HTTP请求', icon: <HttpIcon />, color: '#EC4899', description: '发送HTTP请求' },
    { type: 'database', label: '数据库', icon: <DatabaseIcon />, color: '#6B7280', description: '数据库操作' },
  ],
  '数据处理': [
    { type: 'transform', label: '数据转换', icon: <TransformIcon />, color: '#84CC16', description: '转换数据格式' },
    { type: 'filter', label: '数据过滤', icon: <TransformIcon />, color: '#06B6D4', description: '过滤和筛选数据' },
  ],
};

const initialNodes: Node[] = [
  {
    id: 'start',
    type: 'default',
    position: { x: 250, y: 100 },
    data: { 
      label: '开始',
      type: 'input',
      config: {},
      description: '工作流起始点'
    },
    style: { 
      background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '16px',
      padding: '16px 24px',
      fontSize: '14px',
      fontWeight: '600',
      boxShadow: '0 4px 20px rgba(16, 185, 129, 0.25)',
      minWidth: '140px',
      textAlign: 'center',
    },
  },
];

const ModernWorkflowEditorContent: React.FC = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [configPanelOpen, setConfigPanelOpen] = useState(false);
  const [workflowName, setWorkflowName] = useState('新工作流');
  const [currentTab, setCurrentTab] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [agentInfo, setAgentInfo] = useState<{id?: string, name?: string} | null>(null);

  const location = useLocation();
  const navigate = useNavigate();
  const reactFlowInstance = useReactFlow();

  // 处理URL参数和创建事件
  useEffect(() => {
    const handleCreateEvent = (event: CustomEvent) => {
      if (event.detail.type === 'workflow') {
        setNodes(initialNodes);
        setEdges([]);
        setWorkflowName('新工作流');
        setAgentInfo(null);
      }
    };

    // 处理URL参数
    const urlParams = new URLSearchParams(location.search);
    if (urlParams.get('createNew') === 'true') {
      const agentName = urlParams.get('agentName');
      if (agentName) {
        setWorkflowName(`${decodeURIComponent(agentName)}的工作流`);
        setAgentInfo({ name: decodeURIComponent(agentName) });
      }
    }

    window.addEventListener('openCreateDialog', handleCreateEvent as EventListener);
    return () => {
      window.removeEventListener('openCreateDialog', handleCreateEvent as EventListener);
    };
  }, [location.search, setNodes, setEdges]);

  const onConnect = useCallback(
    (params: Connection) => {
      const edge = {
        ...params,
        animated: true,
        style: { 
          stroke: '#3B82F6', 
          strokeWidth: 2,
          strokeDasharray: '5,5',
        },
        markerEnd: { type: 'arrowclosed', color: '#3B82F6' },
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
      const position = {
        x: event.clientX - reactFlowBounds.left - 70,
        y: event.clientY - reactFlowBounds.top - 25,
      };

      const newNode: Node = {
        id: `node_${Date.now()}`,
        type: 'default',
        position,
        data: {
          label: nodeType.label,
          type: nodeType.type,
          config: {},
          description: nodeType.description,
        },
        style: {
          background: `linear-gradient(135deg, ${nodeType.color} 0%, ${nodeType.color}dd 100%)`,
          color: 'white',
          border: 'none',
          borderRadius: '16px',
          padding: '16px 24px',
          fontSize: '14px',
          fontWeight: '600',
          boxShadow: `0 4px 20px ${nodeType.color}40`,
          minWidth: '140px',
          textAlign: 'center',
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [setNodes]
  );

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
    setConfigPanelOpen(true);
  }, []);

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

  const saveWorkflow = () => {
    const workflow = {
      name: workflowName,
      nodes,
      edges,
      agentInfo,
      createdAt: new Date().toISOString(),
    };
    console.log('保存工作流:', workflow);
  };

  const runWorkflow = () => {
    setIsRunning(true);
    console.log('运行工作流:', { nodes, edges });
    // 模拟运行过程
    setTimeout(() => setIsRunning(false), 3000);
  };

  const renderNodeLibrary = () => (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* 节点库头部 */}
      <Box sx={{ 
        p: 2, 
        borderBottom: '1px solid #E5E7EB',
        background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)',
      }}>
        <Typography variant="h6" sx={{ fontWeight: '600', color: '#1F2937', mb: 1 }}>
          组件库
        </Typography>
        <Typography variant="body2" color="text.secondary">
          拖拽组件到画布或双击添加
        </Typography>
      </Box>

      {/* 节点分类 */}
      <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
        {Object.entries(nodeCategories).map(([category, nodes]) => (
          <Box key={category} sx={{ mb: 1 }}>
            <Typography 
              variant="subtitle2" 
              sx={{ 
                px: 2, 
                py: 1.5, 
                fontWeight: '600', 
                color: '#6B7280',
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              {category}
            </Typography>
            {nodes.map((nodeType) => (
              <ListItem
                key={nodeType.type}
                sx={{
                  mx: 1,
                  mb: 0.5,
                  borderRadius: '12px',
                  cursor: 'grab',
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    backgroundColor: `${nodeType.color}08`,
                    transform: 'translateX(4px) scale(1.02)',
                    boxShadow: `0 4px 12px ${nodeType.color}20`,
                  },
                  '&:active': { 
                    cursor: 'grabbing',
                    transform: 'translateX(4px) scale(0.98)',
                  },
                }}
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.setData('application/json', JSON.stringify(nodeType));
                  event.dataTransfer.effectAllowed = 'move';
                }}
                onDoubleClick={() => {
                  const newNode: Node = {
                    id: `node_${Date.now()}`,
                    type: 'default',
                    position: { x: Math.random() * 300 + 200, y: Math.random() * 300 + 150 },
                    data: {
                      label: nodeType.label,
                      type: nodeType.type,
                      config: {},
                      description: nodeType.description,
                    },
                    style: {
                      background: `linear-gradient(135deg, ${nodeType.color} 0%, ${nodeType.color}dd 100%)`,
                      color: 'white',
                      border: 'none',
                      borderRadius: '16px',
                      padding: '16px 24px',
                      fontSize: '14px',
                      fontWeight: '600',
                      boxShadow: `0 4px 20px ${nodeType.color}40`,
                      minWidth: '140px',
                      textAlign: 'center',
                    },
                  };
                  setNodes((nds) => [...nds, newNode]);
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  <Avatar
                    sx={{
                      width: 32,
                      height: 32,
                      backgroundColor: `${nodeType.color}15`,
                      color: nodeType.color,
                    }}
                  >
                    {nodeType.icon}
                  </Avatar>
                </ListItemIcon>
                <ListItemText 
                  primary={nodeType.label}
                  secondary={nodeType.description}
                  primaryTypographyProps={{ 
                    fontSize: '0.875rem', 
                    fontWeight: '500',
                    color: '#1F2937',
                  }}
                  secondaryTypographyProps={{
                    fontSize: '0.75rem',
                    color: '#6B7280',
                  }}
                />
              </ListItem>
            ))}
          </Box>
        ))}
      </Box>
    </Box>
  );

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: '#FAFBFC' }}>
      {/* IDE风格的顶部工具栏 */}
      <Paper 
        elevation={0}
        sx={{ 
          borderRadius: 0,
          borderBottom: '1px solid #E5E7EB',
          background: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFC 100%)',
          zIndex: 1000,
        }}
      >
        {/* 面包屑导航 */}
        <Box sx={{ px: 3, py: 1, borderBottom: '1px solid #F3F4F6' }}>
          <Breadcrumbs separator={<NextIcon fontSize="small" />}>
            <Link color="inherit" href="/" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <FolderIcon fontSize="small" />
              项目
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
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ 
                width: 40, 
                height: 40, 
                bgcolor: '#3B82F6',
                fontSize: '1.25rem',
                fontWeight: 'bold',
              }}>
                W
              </Avatar>
              <Box>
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
                    '& .MuiInput-underline:before': { borderBottom: 'none' },
                    '& .MuiInput-underline:after': { borderBottom: '2px solid #3B82F6' },
                  }}
                />
                {agentInfo && (
                  <Chip
                    label={`关联: ${agentInfo.name}`}
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{ mt: 0.5 }}
                  />
                )}
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {/* 状态指示 */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 2 }}>
                <Box sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: isRunning ? '#F59E0B' : '#10B981',
                  animation: isRunning ? 'pulse 2s infinite' : 'none',
                }} />
                <Typography variant="body2" color="text.secondary">
                  {isRunning ? '运行中' : '就绪'}
                </Typography>
              </Box>

              {/* 操作按钮 */}
              <Tooltip title="预览">
                <IconButton size="small" sx={{ color: '#6B7280' }}>
                  <PreviewIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="调试">
                <IconButton size="small" sx={{ color: '#6B7280' }}>
                  <DebugIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="历史">
                <IconButton size="small" sx={{ color: '#6B7280' }}>
                  <HistoryIcon />
                </IconButton>
              </Tooltip>
              
              <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
              
              <Button
                variant="outlined"
                startIcon={<SaveIcon />}
                onClick={saveWorkflow}
                sx={{ 
                  borderColor: '#D1D5DB',
                  color: '#374151',
                  '&:hover': { borderColor: '#9CA3AF' }
                }}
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
                  boxShadow: isRunning
                    ? '0 4px 12px rgba(245, 158, 11, 0.3)'
                    : '0 4px 12px rgba(16, 185, 129, 0.3)',
                  '&:hover': {
                    boxShadow: isRunning
                      ? '0 6px 16px rgba(245, 158, 11, 0.4)'
                      : '0 6px 16px rgba(16, 185, 129, 0.4)',
                  }
                }}
              >
                {isRunning ? '暂停' : '运行'}
              </Button>
              
              <IconButton 
                onClick={(e) => setMenuAnchor(e.currentTarget)}
                sx={{ color: '#6B7280' }}
              >
                <MoreIcon />
              </IconButton>
            </Box>
          </Box>
        </Box>
      </Paper>

      {/* 主要工作区域 */}
      <Box sx={{ flexGrow: 1, display: 'flex', minHeight: 0 }}>
        {/* 左侧节点库 */}
        <Drawer
          variant="permanent"
          sx={{
            width: 320,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: 320,
              position: 'relative',
              border: 'none',
              borderRight: '1px solid #E5E7EB',
              background: '#FFFFFF',
            },
          }}
        >
          {renderNodeLibrary()}
        </Drawer>

        {/* 中央画布区域 */}
        <Box sx={{ flexGrow: 1, position: 'relative', background: '#FAFBFC' }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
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
              animated: true,
              style: { 
                stroke: '#3B82F6', 
                strokeWidth: 2,
                strokeDasharray: '5,5',
              },
            }}
          >
            <Background 
              color="#CBD5E1" 
              gap={24} 
              size={1}
              style={{ opacity: 0.3 }}
            />
            
            <MiniMap 
              nodeColor={(node) => {
                const allNodes = Object.values(nodeCategories).flat();
                const nodeStyle = allNodes.find(nt => nt.type === node.data.type);
                return nodeStyle?.color || '#3B82F6';
              }}
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                border: '1px solid #E5E7EB',
                borderRadius: '12px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
              }}
            />
            
            <Controls 
              style={{
                background: 'rgba(255, 255, 255, 0.9)',
                border: '1px solid #E5E7EB',
                borderRadius: '12px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
              }}
            />

            {/* 底部状态栏 */}
            <Panel position="bottom-center">
              <Card sx={{ 
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                border: '1px solid #E5E7EB',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
              }}>
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Badge badgeContent={nodes.length} color="primary">
                      <Chip 
                        icon={<TimelineIcon />} 
                        label="节点" 
                        size="small" 
                        variant="outlined"
                      />
                    </Badge>
                    <Badge badgeContent={edges.length} color="secondary">
                      <Chip 
                        icon={<ShareIcon />} 
                        label="连接" 
                        size="small" 
                        variant="outlined"
                      />
                    </Badge>
                    {isRunning && (
                      <Chip 
                        icon={<PlayIcon />} 
                        label="执行中" 
                        size="small" 
                        color="warning"
                      />
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Panel>
          </ReactFlow>
        </Box>
      </Box>

      {/* 节点配置右侧面板 */}
      <NodeConfigPanel
        open={configPanelOpen}
        node={selectedNode}
        onClose={() => setConfigPanelOpen(false)}
        onSave={updateNodeConfig}
      />

      {/* 更多操作菜单 */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
      >
        <MenuItem onClick={() => setMenuAnchor(null)}>
          <DeployIcon sx={{ mr: 1 }} />
          部署工作流
        </MenuItem>
        <MenuItem onClick={() => setMenuAnchor(null)}>
          <ShareIcon sx={{ mr: 1 }} />
          分享工作流
        </MenuItem>
        <MenuItem onClick={() => setMenuAnchor(null)}>
          <HistoryIcon sx={{ mr: 1 }} />
          版本历史
        </MenuItem>
      </Menu>


    </Box>
  );
};

const ModernWorkflowEditor: React.FC = () => {
  return (
    <ReactFlowProvider>
      <ModernWorkflowEditorContent />
    </ReactFlowProvider>
  );
};

export default ModernWorkflowEditor;