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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  Fab,
  Tooltip,
  Divider,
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
  Add as AddIcon,
  Undo as UndoIcon,
  Redo as RedoIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  CenterFocusStrong as CenterIcon,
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
  MiniMap,
  ReactFlowProvider,
  useReactFlow,
} from 'reactflow';
import 'reactflow/dist/style.css';

// 自定义节点类型
const nodeTypes = [
  { type: 'input', label: '输入节点', icon: <InputIcon />, color: '#4caf50', category: '基础' },
  { type: 'ai', label: 'AI 处理', icon: <AIIcon />, color: '#2196f3', category: 'AI' },
  { type: 'code', label: '代码执行', icon: <CodeIcon />, color: '#ff9800', category: '工具' },
  { type: 'http', label: 'HTTP 请求', icon: <HttpIcon />, color: '#9c27b0', category: '工具' },
  { type: 'database', label: '数据库', icon: <DatabaseIcon />, color: '#607d8b', category: '数据' },
  { type: 'transform', label: '数据转换', icon: <TransformIcon />, color: '#795548', category: '数据' },
  { type: 'output', label: '输出节点', icon: <OutputIcon />, color: '#f44336', category: '基础' },
];

const initialNodes: Node[] = [
  {
    id: 'start',
    type: 'input',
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

// 自定义节点组件
const CustomNode = ({ data, selected }: any) => {
  const nodeStyle = nodeTypes.find(nt => nt.type === data.type);
  
  return (
    <Box
      sx={{
        background: `linear-gradient(135deg, ${nodeStyle?.color || '#2196f3'} 0%, ${nodeStyle?.color || '#2196f3'}dd 100%)`,
        color: 'white',
        border: selected ? '2px solid #ff6b35' : 'none',
        borderRadius: '12px',
        padding: '12px 16px',
        minWidth: '120px',
        textAlign: 'center',
        boxShadow: selected 
          ? '0 8px 24px rgba(255, 107, 53, 0.4)' 
          : `0 4px 12px ${nodeStyle?.color || '#2196f3'}40`,
        transition: 'all 0.2s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: `0 8px 20px ${nodeStyle?.color || '#2196f3'}50`,
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
        {nodeStyle?.icon}
        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
          {data.label}
        </Typography>
      </Box>
      {data.description && (
        <Typography variant="caption" sx={{ opacity: 0.9 }}>
          {data.description}
        </Typography>
      )}
    </Box>
  );
};

const WorkflowEditorContent: React.FC = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [configOpen, setConfigOpen] = useState(false);
  const [workflowName, setWorkflowName] = useState('新工作流');
  const [agentInfo, setAgentInfo] = useState<{id?: string, name?: string} | null>(null);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  
  const location = useLocation();
  const navigate = useNavigate();
  const reactFlowInstance = useReactFlow();

  // 处理来自agent页面的参数
  useEffect(() => {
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
        setSaveStatus('unsaved');
      }
    }
  }, [location.state, setNodes, setEdges]);

  const onConnect = useCallback(
    (params: Connection) => {
      const edge = {
        ...params,
        animated: true,
        style: { stroke: '#2196f3', strokeWidth: 2 },
        markerEnd: { type: 'arrowclosed', color: '#2196f3' },
      };
      setEdges((eds) => addEdge(edge, eds));
      setSaveStatus('unsaved');
    },
    [setEdges]
  );

  const addNode = (nodeType: any) => {
    const newNode: Node = {
      id: `node_${Date.now()}`,
      type: 'default',
      position: { 
        x: Math.random() * 400 + 200, 
        y: Math.random() * 400 + 200 
      },
      data: {
        label: nodeType.label,
        type: nodeType.type,
        config: {},
        description: `${nodeType.label}节点`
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
    setSaveStatus('unsaved');
  };

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
    setConfigOpen(true);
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
      setSaveStatus('unsaved');
    }
    setConfigOpen(false);
  };

  const saveWorkflow = () => {
    setSaveStatus('saving');
    const workflow = {
      name: workflowName,
      nodes,
      edges,
      agentInfo,
      createdAt: new Date().toISOString(),
    };
    console.log('保存工作流:', workflow);
    
    // 模拟保存过程
    setTimeout(() => {
      setSaveStatus('saved');
      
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
    }, 1500);
  };

  const runWorkflow = () => {
    console.log('运行工作流:', { nodes, edges });
    // 这里可以添加运行工作流的逻辑
  };

  const fitView = () => {
    reactFlowInstance.fitView({ padding: 0.2 });
  };

  const zoomIn = () => {
    reactFlowInstance.zoomIn();
  };

  const zoomOut = () => {
    reactFlowInstance.zoomOut();
  };

  // 按类别分组节点
  const nodesByCategory = nodeTypes.reduce((acc, nodeType) => {
    if (!acc[nodeType.category]) {
      acc[nodeType.category] = [];
    }
    acc[nodeType.category].push(nodeType);
    return acc;
  }, {} as Record<string, typeof nodeTypes>);

  const renderNodeConfig = () => {
    if (!selectedNode) return null;

    const nodeType = selectedNode.data.type;

    switch (nodeType) {
      case 'ai':
        return (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>AI 模型</InputLabel>
                <Select
                  value={selectedNode.data.config.model || 'gpt-3.5-turbo'}
                  label="AI 模型"
                >
                  <MenuItem value="gpt-3.5-turbo">GPT-3.5 Turbo</MenuItem>
                  <MenuItem value="gpt-4">GPT-4</MenuItem>
                  <MenuItem value="claude-3">Claude-3</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="提示词"
                defaultValue={selectedNode.data.config.prompt || ''}
                placeholder="请输入AI处理的提示词..."
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="number"
                label="温度"
                defaultValue={selectedNode.data.config.temperature || 0.7}
                inputProps={{ min: 0, max: 2, step: 0.1 }}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="number"
                label="最大令牌"
                defaultValue={selectedNode.data.config.maxTokens || 2048}
              />
            </Grid>
          </Grid>
        );
      case 'http':
        return (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>请求方法</InputLabel>
                <Select
                  value={selectedNode.data.config.method || 'GET'}
                  label="请求方法"
                >
                  <MenuItem value="GET">GET</MenuItem>
                  <MenuItem value="POST">POST</MenuItem>
                  <MenuItem value="PUT">PUT</MenuItem>
                  <MenuItem value="DELETE">DELETE</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="URL"
                defaultValue={selectedNode.data.config.url || ''}
                placeholder="https://api.example.com/endpoint"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="请求头 (JSON)"
                defaultValue={selectedNode.data.config.headers || '{\n  "Content-Type": "application/json"\n}'}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="请求体 (JSON)"
                defaultValue={selectedNode.data.config.body || '{}'}
              />
            </Grid>
          </Grid>
        );
      case 'code':
        return (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>编程语言</InputLabel>
                <Select
                  value={selectedNode.data.config.language || 'javascript'}
                  label="编程语言"
                >
                  <MenuItem value="javascript">JavaScript</MenuItem>
                  <MenuItem value="python">Python</MenuItem>
                  <MenuItem value="sql">SQL</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={8}
                label="代码"
                defaultValue={selectedNode.data.config.code || '// 在这里编写代码\nfunction process(input) {\n  // 处理输入数据\n  return input;\n}'}
                sx={{ fontFamily: 'monospace' }}
              />
            </Grid>
          </Grid>
        );
      default:
        return (
          <TextField
            fullWidth
            label="节点名称"
            defaultValue={selectedNode.data.label}
            placeholder="输入节点名称"
          />
        );
    }
  };

  return (
    <Box sx={{ height: '100vh', display: 'flex' }}>
      {/* 侧边栏 */}
      <Drawer
        variant="persistent"
        anchor="left"
        open={drawerOpen}
        sx={{
          width: 300,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: 300,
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
        
        {Object.entries(nodesByCategory).map(([category, nodes]) => (
          <Box key={category} sx={{ mb: 2 }}>
            <Typography variant="subtitle2" sx={{ px: 2, py: 1, fontWeight: 'bold', color: 'text.secondary' }}>
              {category}
            </Typography>
            <List dense>
              {nodes.map((nodeType) => (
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
            <Divider sx={{ mx: 2 }} />
          </Box>
        ))}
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
              onChange={(e) => {
                setWorkflowName(e.target.value);
                setSaveStatus('unsaved');
              }}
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
            
            {/* 工具按钮 */}
            <Tooltip title="撤销">
              <IconButton size="small" sx={{ mr: 1 }}>
                <UndoIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="重做">
              <IconButton size="small" sx={{ mr: 1 }}>
                <RedoIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="放大">
              <IconButton size="small" onClick={zoomIn} sx={{ mr: 1 }}>
                <ZoomInIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="缩小">
              <IconButton size="small" onClick={zoomOut} sx={{ mr: 1 }}>
                <ZoomOutIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="适应视图">
              <IconButton size="small" onClick={fitView} sx={{ mr: 2 }}>
                <CenterIcon />
              </IconButton>
            </Tooltip>
            
            <Button
              variant="outlined"
              startIcon={<SaveIcon />}
              onClick={saveWorkflow}
              disabled={saveStatus === 'saving'}
              sx={{ mr: 1 }}
            >
              {saveStatus === 'saving' ? '保存中...' : '保存'}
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
              markerEnd: { type: 'arrowclosed', color: '#2196f3' },
            }}
          >
            <Background 
              color="#e0e7ff" 
              gap={20} 
              size={1}
              style={{ opacity: 0.5 }}
            />
            <MiniMap 
              nodeColor={(node) => {
                const nodeStyle = nodeTypes.find(nt => nt.type === node.data.type);
                return nodeStyle?.color || '#2196f3';
              }}
              maskColor="rgba(0, 0, 0, 0.1)"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
              }}
            />
            <Controls 
              style={{
                background: 'rgba(255, 255, 255, 0.9)',
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
              }}
            />
            
            {/* 状态面板 */}
            <Panel position="bottom-right">
              <Card sx={{ minWidth: 200, background: 'rgba(255, 255, 255, 0.9)' }}>
                <CardContent sx={{ p: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    工作流统计
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
                    <Chip label={`节点: ${nodes.length}`} size="small" color="primary" />
                    <Chip label={`连接: ${edges.length}`} size="small" color="secondary" />
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: saveStatus === 'saved' ? '#4caf50' : saveStatus === 'saving' ? '#ff9800' : '#f44336',
                    }} />
                    <Typography variant="caption" color="text.secondary">
                      {saveStatus === 'saved' ? '已保存' : saveStatus === 'saving' ? '保存中' : '未保存'}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Panel>
          </ReactFlow>
        </Box>
      </Box>

      {/* 节点配置对话框 */}
      <Dialog
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{ 
          background: 'linear-gradient(135deg, #2196F3 0%, #21CBF3 100%)',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          {selectedNode && (
            <>
              {nodeTypes.find(nt => nt.type === selectedNode.data.type)?.icon}
              节点配置 - {selectedNode.data.label}
            </>
          )}
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          {renderNodeConfig()}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfigOpen(false)}>取消</Button>
          <Button 
            onClick={() => updateNodeConfig({})} 
            variant="contained"
          >
            保存
          </Button>
        </DialogActions>
      </Dialog>

      {/* 悬浮添加按钮 */}
      {!drawerOpen && (
        <Fab
          color="primary"
          aria-label="add node"
          sx={{ 
            position: 'fixed', 
            bottom: 80, 
            right: 24,
            background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
          }}
          onClick={() => setDrawerOpen(true)}
        >
          <AddIcon />
        </Fab>
      )}
    </Box>
  );
};

const WorkflowEditorV2: React.FC = () => {
  return (
    <ReactFlowProvider>
      <WorkflowEditorContent />
    </ReactFlowProvider>
  );
};

export default WorkflowEditorV2;