import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  TextField,
  Paper,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Divider,
  Chip,
  Switch,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Tooltip,
  Card,
  CardContent,
} from '@mui/material';
import {
  PlayArrow as StartIcon,
  Stop as EndIcon,
  Psychology as LLMIcon,
  Quiz as QuestionClassifierIcon,
  Code as CodeIcon,
  Http as HttpIcon,
  Storage as KnowledgeIcon,
  CallSplit as IfElseIcon,
  Repeat as IterationIcon,
  Functions as VariableAssignerIcon,
  Transform as TemplateTransformIcon,
  Save as SaveIcon,
  PlayCircle as RunIcon,
  Settings as SettingsIcon,
  Close as CloseIcon,
  ExpandMore as ExpandMoreIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import ReactFlow, {
  Node,
  Edge,
  Handle,
  Position,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  ReactFlowProvider,
  Controls,
  Background,
  MiniMap,
} from 'reactflow';
import 'reactflow/dist/style.css';

// Dify官方节点类型定义
const DIFY_NODE_TYPES = {
  START: {
    type: 'start',
    label: 'Start',
    icon: <StartIcon />,
    color: '#06AED4',
    category: 'basic',
    maxTargets: 0,
    maxSources: 1,
  },
  END: {
    type: 'end', 
    label: 'End',
    icon: <EndIcon />,
    color: '#F04438',
    category: 'basic',
    maxTargets: 1,
    maxSources: 0,
  },
  LLM: {
    type: 'llm',
    label: 'LLM',
    icon: <LLMIcon />,
    color: '#7C3AED',
    category: 'model',
    maxTargets: 1,
    maxSources: 1,
  },
  KNOWLEDGE_RETRIEVAL: {
    type: 'knowledge-retrieval',
    label: 'Knowledge Retrieval', 
    icon: <KnowledgeIcon />,
    color: '#0EA5E9',
    category: 'model',
    maxTargets: 1,
    maxSources: 1,
  },
  QUESTION_CLASSIFIER: {
    type: 'question-classifier',
    label: 'Question Classifier',
    icon: <QuestionClassifierIcon />,
    color: '#EC4899',
    category: 'model', 
    maxTargets: 1,
    maxSources: 1,
  },
  IF_ELSE: {
    type: 'if-else',
    label: 'IF/ELSE',
    icon: <IfElseIcon />,
    color: '#F59E0B',
    category: 'logic',
    maxTargets: 1,
    maxSources: 2,
  },
  CODE: {
    type: 'code',
    label: 'Code',
    icon: <CodeIcon />,
    color: '#10B981',
    category: 'action',
    maxTargets: 1,
    maxSources: 1,
  },
  HTTP_REQUEST: {
    type: 'http-request',
    label: 'HTTP Request',
    icon: <HttpIcon />,
    color: '#8B5CF6',
    category: 'action',
    maxTargets: 1,
    maxSources: 1,
  },
  ITERATION: {
    type: 'iteration',
    label: 'Iteration',
    icon: <IterationIcon />,
    color: '#F97316',
    category: 'logic',
    maxTargets: 1,
    maxSources: 1,
  },
  VARIABLE_ASSIGNER: {
    type: 'variable-assigner',
    label: 'Variable Assigner',
    icon: <VariableAssignerIcon />,
    color: '#06B6D4',
    category: 'action',
    maxTargets: 1,
    maxSources: 1,
  },
  TEMPLATE_TRANSFORM: {
    type: 'template-transform',
    label: 'Template Transform',
    icon: <TemplateTransformIcon />,
    color: '#84CC16',
    category: 'action',
    maxTargets: 1,
    maxSources: 1,
  },
};

// Dify风格的自定义节点组件
const DifyNode = ({ data, selected }: { data: any; selected: boolean }) => {
  const nodeType = DIFY_NODE_TYPES[data.type as keyof typeof DIFY_NODE_TYPES];
  
  return (
    <Box
      sx={{
        position: 'relative',
        background: '#FFFFFF',
        border: selected ? `2px solid ${nodeType?.color}` : '1px solid #E5E7EB',
        borderRadius: '8px',
        padding: '12px',
        minWidth: '240px',
        boxShadow: selected 
          ? `0 4px 16px ${nodeType?.color}30`
          : '0 1px 3px rgba(0, 0, 0, 0.1)',
        '&:hover': {
          boxShadow: `0 4px 12px ${nodeType?.color}20`,
        },
      }}
    >
      {/* 输入Handle */}
      {nodeType?.maxTargets > 0 && (
        <Handle
          type="target"
          position={Position.Left}
          style={{
            left: -6,
            width: 12,
            height: 12,
            background: '#FFFFFF',
            border: `2px solid ${nodeType.color}`,
          }}
        />
      )}

      {/* 节点头部 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <Box
          sx={{
            width: 20,
            height: 20,
            borderRadius: '4px',
            backgroundColor: nodeType?.color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '12px',
          }}
        >
          {nodeType?.icon}
        </Box>
        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1F2937' }}>
          {nodeType?.label}
        </Typography>
        {data.status && (
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: 
                data.status === 'success' ? '#10B981' :
                data.status === 'error' ? '#EF4444' :
                data.status === 'running' ? '#F59E0B' : '#94A3B8',
            }}
          />
        )}
      </Box>

      {/* 节点内容 */}
      <Box sx={{ color: '#6B7280', fontSize: '12px' }}>
        {data.title && (
          <Typography variant="caption" sx={{ display: 'block', mb: 0.5, fontWeight: 500 }}>
            {data.title}
          </Typography>
        )}
        {data.description && (
          <Typography variant="caption" sx={{ display: 'block', color: '#9CA3AF' }}>
            {data.description}
          </Typography>
        )}
      </Box>

      {/* 输出Handle */}
      {nodeType?.maxSources > 0 && (
        <>
          <Handle
            type="source"
            position={Position.Right}
            style={{
              right: -6,
              width: 12,
              height: 12,
              background: '#FFFFFF',
              border: `2px solid ${nodeType.color}`,
            }}
          />
          {/* 如果有多个输出 */}
          {nodeType.maxSources > 1 && (
            <Handle
              id="false"
              type="source"
              position={Position.Right}
              style={{
                right: -6,
                top: 35,
                width: 12,
                height: 12,
                background: '#FFFFFF',
                border: `2px solid ${nodeType.color}`,
              }}
            />
          )}
        </>
      )}
    </Box>
  );
};

// Dify风格的连接线
const DifyEdge = ({ id, sourceX, sourceY, targetX, targetY, selected, style }: any) => {
  const path = `M${sourceX},${sourceY}C${sourceX + 50},${sourceY} ${targetX - 50},${targetY} ${targetX},${targetY}`;
  
  return (
    <>
      <path
        id={id}
        d={path}
        stroke={style?.stroke || '#94A3B8'}
        strokeWidth={selected ? 3 : 2}
        fill="none"
        strokeDasharray={selected ? '0' : ''}
        markerEnd="url(#arrowhead)"
      />
      <defs>
        <marker
          id="arrowhead"
          markerWidth="10"
          markerHeight="7"
          refX="9"
          refY="3.5"
          orient="auto"
        >
          <polygon
            points="0 0, 10 3.5, 0 7"
            fill={style?.stroke || '#94A3B8'}
          />
        </marker>
      </defs>
    </>
  );
};

const DifyWorkflowEditorContent: React.FC = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([
    {
      id: 'start-1',
      type: 'difyNode',
      position: { x: 100, y: 100 },
      data: { 
        type: 'START',
        title: '开始',
        description: '定义工作流输入变量',
      },
    },
  ]);
  
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [configPanelOpen, setConfigPanelOpen] = useState(false);
  const [workflowName, setWorkflowName] = useState('Untitled Workflow');
  const [isRunning, setIsRunning] = useState(false);

  // 自定义节点类型
  const nodeTypes = useMemo(() => ({
    difyNode: DifyNode,
  }), []);

  // 自定义边类型
  const edgeTypes = useMemo(() => ({
    difyEdge: DifyEdge,
  }), []);

  const onConnect = useCallback(
    (params: Connection) => {
      const edge = {
        ...params,
        id: `edge-${Date.now()}`,
        type: 'difyEdge',
        style: { stroke: '#3B82F6' },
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
      const nodeTypeKey = event.dataTransfer.getData('application/reactflow');
      
      if (!nodeTypeKey) return;

      const nodeType = DIFY_NODE_TYPES[nodeTypeKey as keyof typeof DIFY_NODE_TYPES];
      const position = {
        x: event.clientX - reactFlowBounds.left - 120,
        y: event.clientY - reactFlowBounds.top - 25,
      };

      const newNode: Node = {
        id: `${nodeType.type}-${Date.now()}`,
        type: 'difyNode',
        position,
        data: {
          type: nodeTypeKey,
          title: nodeType.label,
          description: `${nodeType.label} 节点`,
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

  // 节点库组件
  const NodeLibrary = () => {
    const categories = {
      basic: { label: '基础', items: ['START', 'END'] },
      model: { label: '模型', items: ['LLM', 'KNOWLEDGE_RETRIEVAL', 'QUESTION_CLASSIFIER'] },
      logic: { label: '逻辑', items: ['IF_ELSE', 'ITERATION'] },
      action: { label: '动作', items: ['CODE', 'HTTP_REQUEST', 'VARIABLE_ASSIGNER', 'TEMPLATE_TRANSFORM'] },
    };

    return (
      <Box sx={{ width: 280, height: '100%', bgcolor: '#FAFBFC', borderRight: '1px solid #E5E7EB' }}>
        <Box sx={{ p: 2, borderBottom: '1px solid #E5E7EB' }}>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#1F2937' }}>
            Nodes
          </Typography>
        </Box>
        
        <Box sx={{ p: 1, overflow: 'auto', height: 'calc(100% - 64px)' }}>
          {Object.entries(categories).map(([categoryKey, category]) => (
            <Accordion key={categoryKey} defaultExpanded sx={{ mb: 1, boxShadow: 'none' }}>
              <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                sx={{ 
                  minHeight: 40,
                  '&.Mui-expanded': { minHeight: 40 },
                  bgcolor: '#F8FAFC',
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#6B7280' }}>
                  {category.label}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ p: 1 }}>
                {category.items.map((nodeTypeKey) => {
                  const nodeType = DIFY_NODE_TYPES[nodeTypeKey as keyof typeof DIFY_NODE_TYPES];
                  return (
                    <Card
                      key={nodeTypeKey}
                      sx={{
                        mb: 1,
                        cursor: 'grab',
                        border: '1px solid #E5E7EB',
                        '&:hover': {
                          borderColor: nodeType.color,
                          boxShadow: `0 2px 8px ${nodeType.color}20`,
                        },
                        '&:active': {
                          cursor: 'grabbing',
                        },
                      }}
                      draggable
                      onDragStart={(event) => {
                        event.dataTransfer.setData('application/reactflow', nodeTypeKey);
                        event.dataTransfer.effectAllowed = 'move';
                      }}
                    >
                      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box
                            sx={{
                              width: 24,
                              height: 24,
                              borderRadius: '4px',
                              backgroundColor: nodeType.color,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              fontSize: '14px',
                            }}
                          >
                            {nodeType.icon}
                          </Box>
                          <Typography variant="body2" sx={{ fontWeight: 500, color: '#1F2937' }}>
                            {nodeType.label}
                          </Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  );
                })}
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      </Box>
    );
  };

  // 配置面板组件
  const ConfigPanel = () => {
    if (!selectedNode) return null;

    const nodeType = DIFY_NODE_TYPES[selectedNode.data.type as keyof typeof DIFY_NODE_TYPES];

    const renderNodeConfig = () => {
      switch (selectedNode.data.type) {
        case 'START':
          return (
            <Box>
              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                输入变量
              </Typography>
              <TextField
                fullWidth
                label="变量名"
                placeholder="输入变量名称"
                sx={{ mb: 2 }}
              />
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>变量类型</InputLabel>
                <Select defaultValue="text">
                  <MenuItem value="text">文本</MenuItem>
                  <MenuItem value="number">数字</MenuItem>
                  <MenuItem value="select">选择</MenuItem>
                  <MenuItem value="file">文件</MenuItem>
                </Select>
              </FormControl>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="描述"
                placeholder="变量描述"
              />
            </Box>
          );

        case 'LLM':
          return (
            <Box>
              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                模型设置
              </Typography>
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>模型</InputLabel>
                <Select defaultValue="gpt-3.5-turbo">
                  <MenuItem value="gpt-3.5-turbo">GPT-3.5 Turbo</MenuItem>
                  <MenuItem value="gpt-4">GPT-4</MenuItem>
                  <MenuItem value="claude-3">Claude-3</MenuItem>
                </Select>
              </FormControl>
              
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                提示词
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="System"
                placeholder="你是一个有用的AI助手..."
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                multiline
                rows={3}
                label="User"
                placeholder="{{#sys.query#}}"
                sx={{ mb: 2 }}
              />
              
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                模型参数
              </Typography>
              <TextField
                fullWidth
                type="number"
                label="Temperature"
                defaultValue={0.7}
                inputProps={{ min: 0, max: 2, step: 0.1 }}
                sx={{ mb: 1 }}
              />
              <TextField
                fullWidth
                type="number"
                label="Max Tokens"
                defaultValue={1024}
                inputProps={{ min: 1, max: 4096 }}
              />
            </Box>
          );

        case 'CODE':
          return (
            <Box>
              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                代码设置
              </Typography>
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>语言</InputLabel>
                <Select defaultValue="python3">
                  <MenuItem value="python3">Python 3</MenuItem>
                  <MenuItem value="nodejs">Node.js</MenuItem>
                </Select>
              </FormControl>
              <TextField
                fullWidth
                multiline
                rows={12}
                label="代码"
                placeholder="def main(arg1: str) -> dict:\n    return {\n        'result': f'Hello {arg1}'\n    }"
                sx={{ fontFamily: 'monospace' }}
              />
            </Box>
          );

        case 'HTTP_REQUEST':
          return (
            <Box>
              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                HTTP设置
              </Typography>
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>方法</InputLabel>
                <Select defaultValue="GET">
                  <MenuItem value="GET">GET</MenuItem>
                  <MenuItem value="POST">POST</MenuItem>
                  <MenuItem value="PUT">PUT</MenuItem>
                  <MenuItem value="DELETE">DELETE</MenuItem>
                </Select>
              </FormControl>
              <TextField
                fullWidth
                label="URL"
                placeholder="https://api.example.com/endpoint"
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Headers"
                placeholder='{\n  "Authorization": "Bearer {{#env.API_KEY#}}",\n  "Content-Type": "application/json"\n}'
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Body"
                placeholder='{\n  "query": "{{#sys.query#}}"\n}'
              />
            </Box>
          );

        case 'IF_ELSE':
          return (
            <Box>
              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                条件设置
              </Typography>
              <TextField
                fullWidth
                label="条件表达式"
                placeholder="{{#llm.text#}} contains 'hello'"
                sx={{ mb: 2 }}
              />
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                支持的操作符: contains, not contains, is, is not, empty, not empty
              </Typography>
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                逻辑操作符
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <Chip label="AND" size="small" variant="outlined" />
                <Chip label="OR" size="small" variant="outlined" />
              </Box>
            </Box>
          );

        default:
          return (
            <Box>
              <TextField
                fullWidth
                label="节点标题"
                value={selectedNode.data.title || ''}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                multiline
                rows={3}
                label="描述"
                value={selectedNode.data.description || ''}
              />
            </Box>
          );
      }
    };

    return (
      <Drawer
        anchor="right"
        open={configPanelOpen}
        onClose={() => setConfigPanelOpen(false)}
        sx={{
          '& .MuiDrawer-paper': {
            width: 400,
            bgcolor: '#FFFFFF',
            borderLeft: '1px solid #E5E7EB',
          },
        }}
      >
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          {/* 配置面板头部 */}
          <Box sx={{ p: 3, borderBottom: '1px solid #E5E7EB' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '6px',
                    backgroundColor: nodeType?.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                  }}
                >
                  {nodeType?.icon}
                </Box>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#1F2937' }}>
                    {nodeType?.label}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    节点配置
                  </Typography>
                </Box>
              </Box>
              <IconButton onClick={() => setConfigPanelOpen(false)}>
                <CloseIcon />
              </IconButton>
            </Box>
          </Box>

          {/* 配置内容 */}
          <Box sx={{ flexGrow: 1, overflow: 'auto', p: 3 }}>
            {renderNodeConfig()}
          </Box>

          {/* 底部操作 */}
          <Box sx={{ p: 3, borderTop: '1px solid #E5E7EB' }}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<SaveIcon />}
              sx={{
                bgcolor: nodeType?.color,
                '&:hover': { bgcolor: `${nodeType?.color}dd` },
              }}
            >
              保存
            </Button>
          </Box>
        </Box>
      </Drawer>
    );
  };

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Dify风格顶部工具栏 */}
      <Paper 
        elevation={0}
        sx={{ 
          borderRadius: 0,
          borderBottom: '1px solid #E5E7EB',
          bgcolor: '#FFFFFF',
          zIndex: 1000,
        }}
      >
        <Box sx={{ px: 3, py: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <TextField
                variant="standard"
                value={workflowName}
                onChange={(e) => setWorkflowName(e.target.value)}
                sx={{
                  '& .MuiInput-input': {
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#1F2937',
                  },
                }}
              />
              <Chip label={`${nodes.length} nodes`} size="small" />
              <Chip label={`${edges.length} edges`} size="small" />
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Switch
                checked={isRunning}
                onChange={(e) => setIsRunning(e.target.checked)}
                size="small"
              />
              <Typography variant="body2" color="text.secondary">
                {isRunning ? 'Running' : 'Stopped'}
              </Typography>
              
              <Button
                variant="outlined"
                startIcon={<SaveIcon />}
                sx={{ ml: 2 }}
              >
                Save
              </Button>
              <Button
                variant="contained"
                startIcon={<RunIcon />}
                sx={{ bgcolor: '#10B981' }}
              >
                Run
              </Button>
            </Box>
          </Box>
        </Box>
      </Paper>

      {/* 主工作区域 */}
      <Box sx={{ flexGrow: 1, display: 'flex' }}>
        {/* 左侧节点库 */}
        <NodeLibrary />

        {/* 中央画布 */}
        <Box sx={{ flexGrow: 1, bgcolor: '#FAFBFC' }}>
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
            fitView
            style={{ background: '#FAFBFC' }}
          >
            <Background color="#E5E7EB" gap={20} />
            <Controls 
              style={{
                background: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: '6px',
              }}
            />
            <MiniMap
              style={{
                background: '#FFFFFF',
                border: '1px solid #E5E7EB', 
                borderRadius: '6px',
              }}
            />
          </ReactFlow>
        </Box>
      </Box>

      {/* 配置面板 */}
      <ConfigPanel />
    </Box>
  );
};

const DifyWorkflowEditor: React.FC = () => {
  return (
    <ReactFlowProvider>
      <DifyWorkflowEditorContent />
    </ReactFlowProvider>
  );
};

export default DifyWorkflowEditor;