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
  Toolbar,
  IconButton,
  TextField,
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

const WorkflowEditorContent: React.FC = () => {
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
        x: event.clientX - reactFlowBounds.left - 60,
        y: event.clientY - reactFlowBounds.top - 20,
      };

      const newNode: Node = {
        id: `node_${Date.now()}`,
        type: 'default',
        position,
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
          minWidth: '120px',
          textAlign: 'center',
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [setNodes]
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
        <Box sx={{ px: 2, py: 1, bgcolor: '#e3f2fd' }}>
          <Typography variant="caption" color="primary" sx={{ fontWeight: 'bold' }}>
            💡 拖拽节点到画布或点击添加
          </Typography>
        </Box>
        <List>
          {nodeTypes.map((nodeType) => (
            <ListItem
              key={nodeType.type}
              sx={{
                cursor: 'grab',
                '&:active': { cursor: 'grabbing' },
                '&:hover': {
                  backgroundColor: `${nodeType.color}15`,
                  transform: 'translateX(4px)',
                },
                transition: 'all 0.2s ease',
                borderRadius: 2,
                mb: 0.5,
                mx: 1,
              }}
              draggable
              onDragStart={(event) => {
                event.dataTransfer.setData('application/reactflow', nodeType.type);
                event.dataTransfer.setData('application/json', JSON.stringify(nodeType));
                event.dataTransfer.effectAllowed = 'move';
              }}
              onClick={() => addNode(nodeType)}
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
            onDragOver={onDragOver}
            onDrop={onDrop}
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

const WorkflowEditor: React.FC = () => {
  return (
    <ReactFlowProvider>
      <WorkflowEditorContent />
    </ReactFlowProvider>
  );
};

export default WorkflowEditor;