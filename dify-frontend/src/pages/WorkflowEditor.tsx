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
  MarkerType,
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
    id: '1',
    type: 'default',
    position: { x: 100, y: 100 },
    data: { 
      label: '开始',
      type: 'input',
      config: {}
    },
    style: { backgroundColor: '#4caf50', color: 'white' },
  },
];

const initialEdges: Edge[] = [];

const WorkflowEditor: React.FC = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [configPanelOpen, setConfigPanelOpen] = useState(false);
  const [workflowName, setWorkflowName] = useState('新工作流');

  // 监听创建事件
  useEffect(() => {
    const handleCreateEvent = (event: CustomEvent) => {
      if (event.detail.type === 'workflow') {
        // 重置工作流为新状态
        setNodes(initialNodes);
        setEdges(initialEdges);
        setWorkflowName('新工作流');
      }
    };

    window.addEventListener('openCreateDialog', handleCreateEvent as EventListener);
    return () => {
      window.removeEventListener('openCreateDialog', handleCreateEvent as EventListener);
    };
  }, [setNodes, setEdges]);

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
      style: { backgroundColor: nodeType.color, color: 'white' },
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
      createdAt: new Date().toISOString(),
    };
    console.log('保存工作流:', workflow);
    // 这里可以添加保存到后端的逻辑
  };

  const runWorkflow = () => {
    console.log('运行工作流:', { nodes, edges });
    // 这里可以添加运行工作流的逻辑
  };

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
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="请求头 (JSON)"
                defaultValue={selectedNode.data.config.headers || '{}'}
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
                defaultValue={selectedNode.data.config.code || '// 在这里编写代码\nfunction process(input) {\n  return input;\n}'}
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
          width: 280,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: 280,
            boxSizing: 'border-box',
            position: 'relative',
            height: '100%',
          },
        }}
      >
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            节点库
          </Typography>
          <IconButton onClick={() => setDrawerOpen(false)}>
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
                '&:hover': {
                  backgroundColor: 'rgba(0, 0, 0, 0.04)',
                },
              }}
            >
              <ListItemIcon sx={{ color: nodeType.color }}>
                {nodeType.icon}
              </ListItemIcon>
              <ListItemText primary={nodeType.label} />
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

      {/* 节点配置对话框 */}
      <Dialog
        open={configPanelOpen}
        onClose={() => setConfigPanelOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          节点配置 - {selectedNode?.data.label}
        </DialogTitle>
        <DialogContent>
          {renderNodeConfig()}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfigPanelOpen(false)}>取消</Button>
          <Button 
            onClick={() => updateNodeConfig({})} 
            variant="contained"
          >
            保存
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default WorkflowEditor;