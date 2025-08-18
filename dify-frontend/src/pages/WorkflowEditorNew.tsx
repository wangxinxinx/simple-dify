import React, { useState, useCallback, useEffect } from 'react';
import {
  Typography,
  Box,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Toolbar,
  IconButton,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
} from '@mui/material';
import {
  Save as SaveIcon,
  PlayArrow as PlayIcon,
  Settings as SettingsIcon,
  Close as CloseIcon,
  Input as InputIcon,
  Output as OutputIcon,
  SmartToy as AIIcon,
  Code as CodeIcon,
  Http as HttpIcon,
  Storage as DatabaseIcon,
  Transform as TransformIcon,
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
} from 'reactflow';
import 'reactflow/dist/style.css';
import NodeConfigPanel from '../components/Workflow/NodeConfigPanel';

const nodeTypes = [
  { type: 'input', label: '输入节点', icon: <InputIcon />, color: '#4caf50' },
  { type: 'ai', label: 'AI 处理', icon: <AIIcon />, color: '#2196f3' },
  { type: 'code', label: '代码执行', icon: <CodeIcon />, color: '#ff9800' },
  { type: 'http', label: 'HTTP 请求', icon: <HttpIcon />, color: '#9c27b0' },
  { type: 'database', label: '数据库', icon: <DatabaseIcon />, color: '#607d8b' },
  { type: 'transform', label: '数据转换', icon: <TransformIcon />, color: '#795548' },
  { type: 'output', label: '输出节点', icon: <OutputIcon />, color: '#f44336' },
];

const initialNodes: Node[] = [
  {
    id: 'start',
    type: 'default',
    position: { x: 100, y: 100 },
    data: { 
      label: '开始',
      type: 'input',
      config: {}
    },
    style: { 
      background: 'linear-gradient(135deg, #4caf50 0%, #66bb6a 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '12px',
      padding: '10px 20px',
      fontSize: '14px',
      fontWeight: 'bold',
      boxShadow: '0 4px 12px rgba(76, 175, 80, 0.3)',
    },
  },
];

const initialEdges: Edge[] = [];

const WorkflowEditorContent: React.FC = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [configPanelOpen, setConfigPanelOpen] = useState(false);
  const [workflowName, setWorkflowName] = useState('新工作流');
  const [agentInfo, setAgentInfo] = useState<{id?: string, name?: string} | null>(null);

  const location = useLocation();
  const navigate = useNavigate();

  // 处理URL参数和监听创建事件
  useEffect(() => {
    const handleCreateEvent = (event: CustomEvent) => {
      if (event.detail.type === 'workflow') {
        setNodes(initialNodes);
        setEdges(initialEdges);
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

    // 处理从agent页面传递的参数
    if (location.state) {
      const state = location.state as any;
      if (state.createNew) {
        setNodes(initialNodes);
        setEdges(initialEdges);
        if (state.agentName) {
          setWorkflowName(`${state.agentName}的工作流`);
        }
        if (state.agentId && state.agentName) {
          setAgentInfo({ id: state.agentId, name: state.agentName });
        }
      }
    }

    window.addEventListener('openCreateDialog', handleCreateEvent as EventListener);
    return () => {
      window.removeEventListener('openCreateDialog', handleCreateEvent as EventListener);
    };
  }, [location.search, location.state, setNodes, setEdges]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const addNode = (nodeType: any) => {
    const newNode: Node = {
      id: `node_${Date.now()}`,
      type: 'default',
      position: { x: Math.random() * 400 + 200, y: Math.random() * 400 + 200 },
      data: {
        label: nodeType.label,
        type: nodeType.type,
        config: {}
      },
      style: {
        background: `linear-gradient(135deg, ${nodeType.color} 0%, ${nodeType.color}dd 100%)`,
        color: 'white',
        border: 'none',
        borderRadius: '12px',
        padding: '12px 16px',
        fontSize: '14px',
        fontWeight: 'bold',
        boxShadow: `0 4px 12px ${nodeType.color}40`,
      },
    };
    setNodes((nds) => [...nds, newNode]);
  };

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
    
    // 如果是从agent页面创建的，询问是否返回并绑定
    if (agentInfo) {
      if (window.confirm(`工作流已保存！是否返回到智能体"${agentInfo.name}"并自动绑定此工作流？`)) {
        navigate('/agents', { 
          state: { 
            bindWorkflow: true, 
            agentId: agentInfo.id,
            workflowId: `workflow_${Date.now()}`,
            workflowName: workflowName
          } 
        });
      }
    }
  };

  const runWorkflow = () => {
    console.log('运行工作流:', { nodes, edges });
  };

  return (
    <Box sx={{ height: '100vh', display: 'flex' }}>
      {/* 侧边栏 */}
      <Drawer
        variant="persistent"
        anchor="left"
        open={drawerOpen}
        sx={{
          width: 280,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: 280,
            boxSizing: 'border-box',
            position: 'relative',
            height: '100%',
            background: 'linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%)',
          },
        }}
      >
        <Toolbar sx={{ 
          background: 'linear-gradient(135deg, #2196F3 0%, #21CBF3 100%)',
          color: 'white',
          mb: 1,
        }}>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
            节点库
          </Typography>
          <IconButton onClick={() => setDrawerOpen(false)} sx={{ color: 'white' }}>
            <CloseIcon />
          </IconButton>
        </Toolbar>
        <List>
          {nodeTypes.map((nodeType) => (
            <ListItem
              button
              key={nodeType.type}
              onClick={() => addNode(nodeType)}
              sx={{
                mx: 1,
                borderRadius: 2,
                mb: 0.5,
                '&:hover': {
                  backgroundColor: `${nodeType.color}15`,
                  transform: 'translateX(4px)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              <ListItemIcon sx={{ color: nodeType.color, minWidth: 36 }}>
                {nodeType.icon}
              </ListItemIcon>
              <ListItemText 
                primary={nodeType.label}
                primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 500 }}
              />
            </ListItem>
          ))}
        </List>
      </Drawer>

      {/* 主编辑区域 */}
      <Box sx={{ flexGrow: 1, height: '100%', position: 'relative' }}>
        {/* 工具栏 */}
        <Paper 
          sx={{ 
            position: 'absolute', 
            top: 0, 
            left: 0, 
            right: 0, 
            zIndex: 1000,
            borderRadius: 0,
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            borderBottom: '1px solid rgba(0, 0, 0, 0.1)',
          }}
        >
          <Toolbar>
            <TextField
              variant="outlined"
              size="small"
              value={workflowName}
              onChange={(e) => setWorkflowName(e.target.value)}
              sx={{ mr: 2, minWidth: 200 }}
            />
            
            {agentInfo && (
              <Chip
                label={`为 ${agentInfo.name} 创建`}
                color="primary"
                size="small"
                sx={{ mr: 2 }}
              />
            )}
            
            <Box sx={{ flexGrow: 1 }} />
            
            <Button
              variant="outlined"
              startIcon={<SaveIcon />}
              onClick={saveWorkflow}
              sx={{ mr: 1 }}
            >
              保存
            </Button>
            <Button
              variant="contained"
              startIcon={<PlayIcon />}
              onClick={runWorkflow}
              sx={{ mr: 1 }}
            >
              运行
            </Button>
            {!drawerOpen && (
              <IconButton onClick={() => setDrawerOpen(true)}>
                <SettingsIcon />
              </IconButton>
            )}
          </Toolbar>
        </Paper>

        {/* React Flow 画布 */}
        <Box sx={{ height: '100%', pt: 8 }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            connectionMode={ConnectionMode.Loose}
            fitView
            style={{ background: '#fafafa' }}
            connectionLineStyle={{ stroke: '#2196f3', strokeWidth: 2 }}
            defaultEdgeOptions={{
              animated: true,
              style: { stroke: '#2196f3', strokeWidth: 2 },
            }}
          >
            <Background />
            <Controls />
            <Panel position="bottom-right">
              <Card sx={{ minWidth: 200 }}>
                <CardContent sx={{ p: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    工作流统计
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Chip label={`节点: ${nodes.length}`} size="small" />
                    <Chip label={`连接: ${edges.length}`} size="small" />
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
    </Box>
  );
};

const WorkflowEditorNew: React.FC = () => {
  return (
    <ReactFlowProvider>
      <WorkflowEditorContent />
    </ReactFlowProvider>
  );
};

export default WorkflowEditorNew;