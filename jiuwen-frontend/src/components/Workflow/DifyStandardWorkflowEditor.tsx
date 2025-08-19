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
  Collapse,
  Avatar,
  Tabs,
  Tab,
  Breadcrumbs,
  Link,
  ButtonGroup,
  Badge,
  AppBar,
  Toolbar,
  useTheme,
  alpha,
  Slider,
  FormControlLabel,
  Checkbox,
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
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Search as SearchIcon,
  MoreVert as MoreVertIcon,
  Fullscreen as FullscreenIcon,
  FullscreenExit as FullscreenExitIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  CenterFocusStrong as CenterFocusIcon,
  GridOn as GridIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  Share as ShareIcon,
  BugReport as DebugIcon,
  Timeline as TimelineIcon,
  AccountTree as WorkflowIcon,
  DataObject as VariableIcon,
  History as HistoryIcon,
  Tune as TuneIcon,
  AutoAwesome as AutoIcon,
  Layers as LayersIcon,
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
  NodeProps,
  EdgeProps,
  useReactFlow,
} from 'reactflow';
import 'reactflow/dist/style.css';

// Dify 官方节点类型定义 - 完全按照官方规范
const DIFY_NODE_TYPES = {
  START: {
    type: 'start',
    label: 'Start',
    icon: <StartIcon sx={{ fontSize: 14 }} />,
    color: '#059669',
    category: 'basic',
    description: '工作流开始节点',
    maxTargets: 0,
    maxSources: 1,
  },
  END: {
    type: 'end', 
    label: 'End',
    icon: <EndIcon sx={{ fontSize: 14 }} />,
    color: '#dc2626',
    category: 'basic',
    description: '工作流结束节点',
    maxTargets: 1,
    maxSources: 0,
  },
  LLM: {
    type: 'llm',
    label: 'LLM',
    icon: <LLMIcon sx={{ fontSize: 14 }} />,
    color: '#1e293b',
    category: 'model',
    description: '大语言模型对话',
    maxTargets: 1,
    maxSources: 1,
  },
  KNOWLEDGE_RETRIEVAL: {
    type: 'knowledge-retrieval',
    label: 'Knowledge Retrieval', 
    icon: <KnowledgeIcon sx={{ fontSize: 14 }} />,
    color: '#64748b',
    category: 'model',
    description: '知识库检索',
    maxTargets: 1,
    maxSources: 1,
  },
  QUESTION_CLASSIFIER: {
    type: 'question-classifier',
    label: 'Question Classifier',
    icon: <QuestionClassifierIcon sx={{ fontSize: 14 }} />,
    color: '#7c2d12',
    category: 'model',
    description: '问题分类器',
    maxTargets: 1,
    maxSources: 1,
  },
  IF_ELSE: {
    type: 'if-else',
    label: 'If/Else',
    icon: <IfElseIcon sx={{ fontSize: 14 }} />,
    color: '#d97706',
    category: 'logic',
    description: '条件分支',
    maxTargets: 1,
    maxSources: 2,
  },
  CODE: {
    type: 'code',
    label: 'Code',
    icon: <CodeIcon sx={{ fontSize: 14 }} />,
    color: '#334155',
    category: 'logic',
    description: '代码执行',
    maxTargets: 1,
    maxSources: 1,
  },
  HTTP_REQUEST: {
    type: 'http-request',
    label: 'HTTP Request',
    icon: <HttpIcon sx={{ fontSize: 14 }} />,
    color: '#b91c1c',
    category: 'logic',
    description: 'HTTP 请求',
    maxTargets: 1,
    maxSources: 1,
  },
  VARIABLE_ASSIGNER: {
    type: 'variable-assigner',
    label: 'Variable Assigner',
    icon: <VariableAssignerIcon sx={{ fontSize: 14 }} />,
    color: '#581c87',
    category: 'transform',
    description: '变量赋值',
    maxTargets: 1,
    maxSources: 1,
  },
  TEMPLATE_TRANSFORM: {
    type: 'template-transform',
    label: 'Template Transform',
    icon: <TemplateTransformIcon sx={{ fontSize: 14 }} />,
    color: '#166534',
    category: 'transform',
    description: '模板转换',
    maxTargets: 1,
    maxSources: 1,
  },
  ITERATION: {
    type: 'iteration',
    label: 'Iteration',
    icon: <IterationIcon sx={{ fontSize: 14 }} />,
    color: '#0284c7',
    category: 'transform',
    description: '迭代循环',
    maxTargets: 1,
    maxSources: 1,
  },
};

// 节点分类
const NODE_CATEGORIES = {
  basic: { label: '基础节点', icon: '🎯' },
  model: { label: 'AI 模型', icon: '🤖' },
  logic: { label: '逻辑控制', icon: '🔧' },
  transform: { label: '数据处理', icon: '📊' },
};

// Dify 标准节点组件 - 完全按照官方设计
const DifyStandardNode = ({ id, data, selected }: NodeProps) => {
  const nodeType = Object.values(DIFY_NODE_TYPES).find(type => type.type === data.type);
  const [isHovered, setIsHovered] = useState(false);

  if (!nodeType) return null;

  return (
    <Box
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      sx={{
        minWidth: 240,
        minHeight: 64,
        backgroundColor: '#ffffff',
        border: selected ? '1px solid #3b82f6' : '1px solid #e5e7eb',
        borderRadius: '8px',
        padding: '12px',
        position: 'relative',
        cursor: 'pointer',
        
        // Dify 标准阴影效果
        boxShadow: selected 
          ? '0 0 0 2px rgba(59, 130, 246, 0.2), 0 4px 12px rgba(0, 0, 0, 0.15)'
          : isHovered 
            ? '0 4px 12px rgba(0, 0, 0, 0.15)' 
            : '0 1px 3px rgba(0, 0, 0, 0.1)',
        
        // 流畅的动画过渡
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: isHovered && !selected ? 'translateY(-1px)' : 'translateY(0)',
        
        // 选中状态的特殊效果
        ...(selected && {
          '&::before': {
            content: '""',
            position: 'absolute',
            top: -2,
            left: -2,
            right: -2,
            bottom: -2,
            borderRadius: '10px',
            background: 'linear-gradient(45deg, #3b82f6, #06b6d4)',
            zIndex: -1,
            opacity: 0.1,
          }
        })
      }}
    >
      {/* 输入 Handle */}
      {nodeType.maxTargets > 0 && (
        <Handle
          type="target"
          position={Position.Left}
          style={{
            left: -6,
            width: 12,
            height: 12,
            background: '#ffffff',
            border: `2px solid ${nodeType.color}`,
            borderRadius: '50%',
            transition: 'all 0.2s ease-in-out',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.2)';
            e.currentTarget.style.boxShadow = `0 0 0 4px rgba(59, 130, 246, 0.2)`;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        />
      )}

      {/* 节点头部 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
        {/* 节点图标 */}
        <Box
          sx={{
            width: 24,
            height: 24,
            borderRadius: '6px',
            backgroundColor: nodeType.color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            boxShadow: `0 2px 4px ${nodeType.color}40`,
          }}
        >
          {nodeType.icon}
        </Box>
        
        {/* 节点标题 */}
        <Typography 
          variant="body2" 
          sx={{ 
            fontWeight: 600, 
            color: '#1f2937',
            fontSize: '14px',
            flex: 1,
          }}
        >
          {data.title || nodeType.label}
        </Typography>

        {/* 节点状态指示器 */}
        {data.status && (
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: 
                data.status === 'success' ? '#10b981' :
                data.status === 'error' ? '#ef4444' :
                data.status === 'running' ? '#f59e0b' : '#94a3b8',
              boxShadow: data.status === 'running' ? '0 0 8px rgba(245, 158, 11, 0.6)' : 'none',
              animation: data.status === 'running' ? 'pulse 2s infinite' : 'none',
            }}
          />
        )}

        {/* 更多操作按钮 */}
        <IconButton 
          size="small" 
          sx={{ 
            width: 20, 
            height: 20, 
            opacity: isHovered ? 1 : 0,
            transition: 'opacity 0.2s ease-in-out',
          }}
        >
          <MoreVertIcon sx={{ fontSize: 14 }} />
        </IconButton>
      </Box>

      {/* 节点描述 */}
      {(data.description || nodeType.description) && (
        <Typography 
          variant="caption" 
          sx={{ 
            display: 'block', 
            color: '#6b7280', 
            fontSize: '12px',
            lineHeight: 1.4,
            mb: 1,
          }}
        >
          {data.description || nodeType.description}
        </Typography>
      )}

      {/* 变量显示区域 */}
      {data.variables && data.variables.length > 0 && (
        <Box sx={{ mt: 1 }}>
          {data.variables.slice(0, 2).map((variable: string, index: number) => (
            <Chip
              key={index}
              label={variable}
              size="small"
              variant="outlined"
              sx={{
                height: 20,
                fontSize: '10px',
                mr: 0.5,
                mb: 0.5,
                '& .MuiChip-label': {
                  px: 0.5,
                },
              }}
            />
          ))}
          {data.variables.length > 2 && (
            <Chip
              label={`+${data.variables.length - 2}`}
              size="small"
              variant="outlined"
              sx={{
                height: 20,
                fontSize: '10px',
                '& .MuiChip-label': {
                  px: 0.5,
                },
              }}
            />
          )}
        </Box>
      )}

      {/* 输出 Handle */}
      {nodeType.maxSources > 0 && (
        <>
          <Handle
            type="source"
            position={Position.Right}
            style={{
              right: -6,
              width: 12,
              height: 12,
              background: '#ffffff',
              border: `2px solid ${nodeType.color}`,
              borderRadius: '50%',
              transition: 'all 0.2s ease-in-out',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.2)';
              e.currentTarget.style.boxShadow = `0 0 0 4px rgba(59, 130, 246, 0.2)`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          />
          
          {/* 如果有多个输出（如 If/Else 节点） */}
          {nodeType.maxSources > 1 && (
            <Handle
              id="false"
              type="source"
              position={Position.Right}
              style={{
                right: -6,
                top: '60%',
                width: 12,
                height: 12,
                background: '#ffffff',
                border: `2px solid ${nodeType.color}`,
                borderRadius: '50%',
                transition: 'all 0.2s ease-in-out',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.2)';
                e.currentTarget.style.boxShadow = `0 0 0 4px rgba(59, 130, 246, 0.2)`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
          )}
        </>
      )}

      {/* 添加 CSS 动画 */}
      <style>
        {`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
        `}
      </style>
    </Box>
  );
};

// Dify 标准连接线组件 - 高性能实时跟随版本
const DifyStandardEdge = React.memo(({ 
  id, 
  sourceX, 
  sourceY, 
  targetX, 
  targetY, 
  selected,
  animated,
  style,
  data,
  sourcePosition,
  targetPosition,
}: EdgeProps) => {
  const [isHovered, setIsHovered] = useState(false);
  
  // 优化的路径计算 - 提升性能和实时性
  const calculatePath = () => {
    const dx = targetX - sourceX;
    const dy = targetY - sourceY;
    
    // 简化的控制点计算，提升性能
    const controlOffset = Math.max(Math.abs(dx) * 0.5, 50);
    
    // 使用固定的贝塞尔曲线，减少计算复杂度
    return `M${sourceX},${sourceY}C${sourceX + controlOffset},${sourceY} ${targetX - controlOffset},${targetY} ${targetX},${targetY}`;
  };

  const path = useMemo(() => calculatePath(), [sourceX, sourceY, targetX, targetY]);
  
  // 连接状态颜色 - 商务风格
  const getEdgeColor = () => {
    if (data?.status === 'success') return '#059669';
    if (data?.status === 'error') return '#dc2626';
    if (data?.status === 'running') return '#d97706';
    if (selected) return '#1e293b';
    if (isHovered) return '#475569';
    return style?.stroke || '#64748b';
  };

  const getEdgeWidth = () => {
    if (data?.status === 'running') return 3;
    if (selected) return 3;
    if (isHovered) return 2.5;
    return 2;
  };

  // 数据流动动画
  const getAnimation = () => {
    if (data?.status === 'running') return 'dataFlow 2s linear infinite';
    if (animated) return 'dash 1s linear infinite';
    return 'none';
  };

  const getDashArray = () => {
    if (data?.status === 'running') return '12 8';
    if (animated) return '8 4';
    return '0';
  };
  
  return (
    <g onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
      {/* 背景线（用于更好的交互和发光效果） */}
      <path
        d={path}
        stroke="transparent"
        strokeWidth={24}
        fill="none"
        style={{ cursor: 'pointer' }}
      />
      
      {/* 发光效果（仅在运行状态） */}
      {data?.status === 'running' && (
        <path
          d={path}
          stroke={getEdgeColor()}
          strokeWidth={8}
          fill="none"
          opacity={0.3}
          style={{
            filter: 'blur(4px)',
            animation: 'pulse 2s ease-in-out infinite',
          }}
        />
      )}
      
      {/* 主连接线 */}
      <path
        id={id}
        d={path}
        stroke={getEdgeColor()}
        strokeWidth={getEdgeWidth()}
        fill="none"
        strokeDasharray={getDashArray()}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          animation: getAnimation(),
        }}
        markerEnd={`url(#arrowhead-${id})`}
      />
      
      {/* 连接线中点指示器 */}
      {(isHovered || selected) && (
        <circle
          cx={(sourceX + targetX) / 2}
          cy={(sourceY + targetY) / 2}
          r="4"
          fill={getEdgeColor()}
          stroke="#ffffff"
          strokeWidth="2"
          style={{
            cursor: 'pointer',
            transition: 'all 0.2s ease-in-out',
            animation: selected ? 'ping 2s infinite' : 'none',
          }}
        />
      )}
      
      {/* 连接线标签背景 */}
      {data?.label && (isHovered || data?.persistent) && (
        <>
          <rect
            x={(sourceX + targetX) / 2 - data.label.length * 3}
            y={(sourceY + targetY) / 2 - 20}
            width={data.label.length * 6}
            height="16"
            rx="8"
            fill="rgba(255, 255, 255, 0.95)"
            stroke="#e5e7eb"
            strokeWidth="1"
            style={{
              transition: 'all 0.2s ease-in-out',
            }}
          />
          <text
            x={(sourceX + targetX) / 2}
            y={(sourceY + targetY) / 2 - 8}
            textAnchor="middle"
            fontSize="11"
            fontWeight="500"
            fill="#374151"
            style={{
              transition: 'all 0.2s ease-in-out',
            }}
          >
            {data.label}
          </text>
        </>
      )}

      {/* 数据传输指示器 */}
      {data?.status === 'running' && (
        <circle
          r="3"
          fill="#f59e0b"
          style={{
            animation: 'moveAlongPath 2s linear infinite',
          }}
        >
          <animateMotion dur="2s" repeatCount="indefinite">
            <mpath href={`#${id}`} />
          </animateMotion>
        </circle>
      )}

      {/* 动态箭头标记 */}
      <defs>
        <style>
          {`
            @keyframes dash {
              to {
                stroke-dashoffset: -12;
              }
            }
            @keyframes dataFlow {
              to {
                stroke-dashoffset: -20;
              }
            }
            @keyframes pulse {
              0%, 100% { opacity: 0.3; }
              50% { opacity: 0.6; }
            }
            @keyframes ping {
              0% { transform: scale(1); opacity: 1; }
              75%, 100% { transform: scale(1.5); opacity: 0; }
            }
            @keyframes moveAlongPath {
              0% { offset-distance: 0%; }
              100% { offset-distance: 100%; }
            }
          `}
        </style>
        <marker
          id={`arrowhead-${id}`}
          markerWidth="6"
          markerHeight="4"
          refX="5"
          refY="2"
          orient="auto"
          markerUnits="strokeWidth"
        >
          {/* 小巧的大开口大于号 */}
          <path
            d="M1,0.5 L5,2 L1,3.5"
            fill="none"
            stroke={getEdgeColor()}
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </marker>
        
        {/* 特殊状态的箭头 - 现代化样式 */}
        {data?.status === 'success' && (
          <marker
            id={`arrowhead-success-${id}`}
            markerWidth="6"
            markerHeight="4"
            refX="5"
            refY="2"
            orient="auto"
          >
            <path
              d="M1,0.5 L5,2 L1,3.5"
              fill="none"
              stroke="#059669"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </marker>
        )}
        
        {data?.status === 'error' && (
          <marker
            id={`arrowhead-error-${id}`}
            markerWidth="6"
            markerHeight="4"
            refX="5"
            refY="2"
            orient="auto"
          >
            <path
              d="M1,0.5 L5,2 L1,3.5"
              fill="none"
              stroke="#dc2626"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </marker>
        )}
      </defs>
    </g>
  );
}, (prevProps, nextProps) => {
  // 优化比较函数，只在关键属性变化时重新渲染
  return (
    prevProps.sourceX === nextProps.sourceX &&
    prevProps.sourceY === nextProps.sourceY &&
    prevProps.targetX === nextProps.targetX &&
    prevProps.targetY === nextProps.targetY &&
    prevProps.selected === nextProps.selected &&
    prevProps.data?.status === nextProps.data?.status
  );
});

// 左侧节点库组件 - 增强版多标签页设计
const DifyNodeLibrary = ({ 
  isCollapsed, 
  onToggleCollapse, 
  onDragStart 
}: {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onDragStart: (event: React.DragEvent, nodeType: string) => void;
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['basic', 'model', 'logic', 'transform']);

  const handleCategoryToggle = (category: string) => {
    setExpandedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  // 标签页定义
  const panelTabs = [
    {
      id: 'nodes',
      label: '节点库',
      icon: <LayersIcon />,
      badge: Object.keys(DIFY_NODE_TYPES).length,
    },
    {
      id: 'variables',
      label: '变量',
      icon: <VariableIcon />,
      badge: 5,
    },
    {
      id: 'history',
      label: '历史',
      icon: <HistoryIcon />,
      badge: null,
    },
    {
      id: 'templates',
      label: '模板',
      icon: <AutoIcon />,
      badge: 3,
    },
  ];

  const filteredNodes = useMemo(() => {
    const nodes = Object.entries(DIFY_NODE_TYPES);
    if (!searchTerm) return nodes;
    
    return nodes.filter(([key, nodeType]) => 
      nodeType.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      nodeType.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);

  const nodesByCategory = useMemo(() => {
    const categorized: Record<string, Array<[string, typeof DIFY_NODE_TYPES.START]>> = {};
    
    filteredNodes.forEach(([key, nodeType]) => {
      if (!categorized[nodeType.category]) {
        categorized[nodeType.category] = [];
      }
      categorized[nodeType.category].push([key, nodeType]);
    });
    
    return categorized;
  }, [filteredNodes]);

  return (
    <Paper
      elevation={0}
      sx={{
        width: isCollapsed ? 48 : 280,
        height: '100%',
        backgroundColor: '#f8fafc',
        borderRight: '1px solid #e2e8f0',
        borderRadius: 0,
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        overflow: 'hidden',
      }}
    >
      {/* 头部 */}
      <Box
        sx={{
          p: isCollapsed ? 1 : 2,
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          minHeight: 64,
        }}
      >
        {!isCollapsed && (
          <>
            <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '16px', flex: 1 }}>
              节点库
            </Typography>
          </>
        )}
        
        <IconButton 
          size="small" 
          onClick={onToggleCollapse}
          sx={{
            width: 32,
            height: 32,
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            '&:hover': {
              backgroundColor: 'rgba(59, 130, 246, 0.2)',
            },
          }}
        >
          {isCollapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
        </IconButton>
      </Box>

      {!isCollapsed && (
        <>
          {/* 搜索框 */}
          <Box sx={{ p: 2, pb: 1 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="搜索节点..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ fontSize: 16, color: '#9ca3af', mr: 1 }} />,
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  backgroundColor: '#ffffff',
                },
              }}
            />
          </Box>

          {/* 节点分类列表 */}
          <Box sx={{ flex: 1, overflow: 'auto', px: 1 }}>
            {Object.entries(NODE_CATEGORIES).map(([categoryKey, category]) => {
              const categoryNodes = nodesByCategory[categoryKey] || [];
              if (categoryNodes.length === 0) return null;

              return (
                <Box key={categoryKey} sx={{ mb: 1 }}>
                  {/* 分类标题 */}
                  <Button
                    fullWidth
                    onClick={() => handleCategoryToggle(categoryKey)}
                    sx={{
                      justifyContent: 'flex-start',
                      textTransform: 'none',
                      color: '#64748b',
                      fontSize: '12px',
                      fontWeight: 600,
                      py: 1,
                      px: 2,
                      '&:hover': {
                        backgroundColor: 'rgba(0, 0, 0, 0.04)',
                      },
                    }}
                  >
                    <Typography sx={{ fontSize: '14px', mr: 1 }}>
                      {category.icon}
                    </Typography>
                    <Typography sx={{ fontSize: '12px', fontWeight: 600, flex: 1, textAlign: 'left' }}>
                      {category.label}
                    </Typography>
                    <ExpandMoreIcon 
                      sx={{ 
                        fontSize: 16,
                        transform: expandedCategories.includes(categoryKey) ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease-in-out',
                      }} 
                    />
                  </Button>

                  {/* 节点列表 */}
                  <Collapse in={expandedCategories.includes(categoryKey)}>
                    <Box sx={{ ml: 1 }}>
                      {categoryNodes.map(([nodeKey, nodeType]) => (
                        <Box
                          key={nodeKey}
                          draggable
                          onDragStart={(e) => onDragStart(e, nodeType.type)}
                          sx={{
                            p: 1.5,
                            m: 0.5,
                            borderRadius: '6px',
                            cursor: 'grab',
                            transition: 'all 0.2s ease-in-out',
                            '&:hover': {
                              backgroundColor: '#ffffff',
                              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                              transform: 'translateY(-1px)',
                            },
                            '&:active': {
                              cursor: 'grabbing',
                              transform: 'scale(0.95)',
                            },
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Box
                              sx={{
                                width: 20,
                                height: 20,
                                borderRadius: '4px',
                                backgroundColor: nodeType.color,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                              }}
                            >
                              {nodeType.icon}
                            </Box>
                            <Box sx={{ flex: 1 }}>
                              <Typography sx={{ fontSize: '13px', fontWeight: 500, color: '#1f2937' }}>
                                {nodeType.label}
                              </Typography>
                              <Typography sx={{ fontSize: '11px', color: '#6b7280', lineHeight: 1.2 }}>
                                {nodeType.description}
                              </Typography>
                            </Box>
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  </Collapse>
                </Box>
              );
            })}
          </Box>
        </>
      )}
    </Paper>
  );
};

// 缩放监听组件 - 在ReactFlowProvider内部监听缩放变化和控制事件
const ZoomListener: React.FC = () => {
  const { getViewport, zoomIn, zoomOut, fitView, setViewport } = useReactFlow();

  useEffect(() => {
    const updateZoom = () => {
      const viewport = getViewport();
      // 通过自定义事件传递缩放值到外部组件
      const zoomChangeEvent = new CustomEvent('zoomChange', {
        detail: { zoom: viewport.zoom }
      });
      document.dispatchEvent(zoomChangeEvent);
    };

    // 初始化缩放值和fitView
    updateZoom();
    
    // 设置默认100%缩放，不自动fitView
    setTimeout(() => {
      setViewport({ x: 0, y: 0, zoom: 1 }, { duration: 0 });
    }, 100);

    // 监听缩放变化
    const interval = setInterval(updateZoom, 100);
    
    // 监听缩放控制事件
    const handleZoomControl = (event: CustomEvent) => {
      const { action } = event.detail;
      switch (action) {
        case 'zoomIn':
          zoomIn({ duration: 300 });
          break;
        case 'zoomOut':
          zoomOut({ duration: 300 });
          break;
        case 'fitView':
          fitView({ padding: 0.1, duration: 600 });
          break;
        case 'resetZoom':
          setViewport({ x: 0, y: 0, zoom: 1 }, { duration: 600 });
          break;
      }
    };

    document.addEventListener('zoomControl', handleZoomControl as EventListener);
    
    return () => {
      clearInterval(interval);
      document.removeEventListener('zoomControl', handleZoomControl as EventListener);
    };
  }, [getViewport, zoomIn, zoomOut, fitView, setViewport]);

  return null; // 这个组件不渲染任何内容
};

// 简洁缩放显示组件 - 只显示缩放比例
const ZoomDisplay: React.FC = () => {
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const handleZoomChange = (event: CustomEvent) => {
      setZoom(event.detail.zoom);
    };

    document.addEventListener('zoomChange', handleZoomChange as EventListener);
    return () => document.removeEventListener('zoomChange', handleZoomChange as EventListener);
  }, []);

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 16,
        right: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        border: '1px solid #e2e8f0',
        borderRadius: '4px',
        padding: '4px 8px',
        fontSize: '11px',
        fontWeight: 500,
        color: '#64748b',
        boxShadow: '0 1px 4px rgba(0, 0, 0, 0.08)',
        zIndex: 1300,
        minWidth: '40px',
        textAlign: 'center',
        pointerEvents: 'none',
      }}
    >
      {Math.round(zoom * 100)}%
    </Box>
  );
};

// 缩放控制按钮组件 - 通过事件与ReactFlow通信
const ZoomControlButtons: React.FC = () => {
  const handleZoomIn = () => {
    const zoomEvent = new CustomEvent('zoomControl', { detail: { action: 'zoomIn' } });
    document.dispatchEvent(zoomEvent);
  };

  const handleZoomOut = () => {
    const zoomEvent = new CustomEvent('zoomControl', { detail: { action: 'zoomOut' } });
    document.dispatchEvent(zoomEvent);
  };

  const handleFitView = () => {
    const zoomEvent = new CustomEvent('zoomControl', { detail: { action: 'fitView' } });
    document.dispatchEvent(zoomEvent);
  };

  const handleResetZoom = () => {
    const zoomEvent = new CustomEvent('zoomControl', { detail: { action: 'resetZoom' } });
    document.dispatchEvent(zoomEvent);
  };

  return (
    <Box sx={{ p: 1 }}>
      {/* 缩放按钮组 */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        <IconButton
          size="small"
          onClick={handleZoomIn}
          sx={{
            width: 32,
            height: 32,
            color: '#475569',
            backgroundColor: 'transparent',
            '&:hover': {
              backgroundColor: 'rgba(71, 85, 105, 0.08)',
              color: '#1e293b',
            },
          }}
        >
          <ZoomInIcon sx={{ fontSize: 16 }} />
        </IconButton>
        
        <IconButton
          size="small"
          onClick={handleZoomOut}
          sx={{
            width: 32,
            height: 32,
            color: '#475569',
            backgroundColor: 'transparent',
            '&:hover': {
              backgroundColor: 'rgba(71, 85, 105, 0.08)',
              color: '#1e293b',
            },
          }}
        >
          <ZoomOutIcon sx={{ fontSize: 16 }} />
        </IconButton>
        
        <Box sx={{ height: '1px', backgroundColor: '#f1f5f9', my: 0.5 }} />
        
        <IconButton
          size="small"
          onClick={handleFitView}
          sx={{
            width: 32,
            height: 32,
            color: '#475569',
            backgroundColor: 'transparent',
            '&:hover': {
              backgroundColor: 'rgba(71, 85, 105, 0.08)',
              color: '#1e293b',
            },
          }}
          title="适应视图"
        >
          <CenterFocusIcon sx={{ fontSize: 16 }} />
        </IconButton>
        
        <IconButton
          size="small"
          onClick={handleResetZoom}
          sx={{
            width: 32,
            height: 32,
            color: '#475569',
            backgroundColor: 'transparent',
            '&:hover': {
              backgroundColor: 'rgba(71, 85, 105, 0.08)',
              color: '#1e293b',
            },
          }}
          title="重置缩放"
        >
          <CenterFocusIcon sx={{ fontSize: 16 }} />
        </IconButton>
      </Box>
    </Box>
  );
};

// 自动布局处理组件 - 在ReactFlowProvider内部使用useReactFlow
const AutoLayoutHandler: React.FC<{ onAutoLayout: () => void }> = ({ onAutoLayout }) => {
  const { fitView, getViewport, setViewport } = useReactFlow();
  
  useEffect(() => {
    const handleAutoLayout = async (event: CustomEvent) => {
      const { bounds, nodeCount } = event.detail;
      
      if (nodeCount === 0) return;
      
      // 延迟执行fitView，等待节点位置更新完成
      setTimeout(() => {
        fitView({
          padding: 0.15,          // 15%的边距
          includeHiddenNodes: false,
          minZoom: 0.3,
          maxZoom: 1.2,
          duration: 1200,         // 1.2秒的平滑缩放动画
        });
      }, 400); // 等待节点移动动画完成
    };

    document.addEventListener('autoLayoutComplete', handleAutoLayout as EventListener);
    return () => document.removeEventListener('autoLayoutComplete', handleAutoLayout as EventListener);
  }, [fitView]);

  return null; // 这个组件不渲染任何内容
};

// 主组件
const DifyStandardWorkflowEditor: React.FC = () => {
  const [nodes, setNodes, defaultOnNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  
  // 优化的节点变化处理器 - 提升连接线实时跟随性能
  const onNodesChange = useCallback((changes: any) => {
    // 立即应用节点变化，不等待下一个渲染周期
    defaultOnNodesChange(changes);
    
    // 对于位置变化，强制更新边的渲染
    const hasPositionChange = changes.some((change: any) => change.type === 'position');
    if (hasPositionChange) {
      // 强制重新渲染边组件
      setEdges(edges => [...edges]);
    }
  }, [defaultOnNodesChange, setEdges]);
  
  // 自动布局算法
  const autoLayout = useCallback(() => {
    if (nodes.length === 0) return;
    
    // 分析节点连接关系，构建层级结构
    const nodeMap = new Map(nodes.map(node => [node.id, node]));
    const incomingEdges = new Map<string, string[]>();
    const outgoingEdges = new Map<string, string[]>();
    
    // 构建连接关系图
    edges.forEach(edge => {
      if (!incomingEdges.has(edge.target)) {
        incomingEdges.set(edge.target, []);
      }
      if (!outgoingEdges.has(edge.source)) {
        outgoingEdges.set(edge.source, []);
      }
      incomingEdges.get(edge.target)!.push(edge.source);
      outgoingEdges.get(edge.source)!.push(edge.target);
    });
    
    // 找到起始节点（没有输入的节点）
    const startNodes = nodes.filter(node => !incomingEdges.has(node.id) || incomingEdges.get(node.id)!.length === 0);
    
    // 层级布局算法
    const layers: string[][] = [];
    const visited = new Set<string>();
    const nodeToLayer = new Map<string, number>();
    
    // BFS遍历构建层级
    const queue = startNodes.map(node => ({ id: node.id, layer: 0 }));
    
    while (queue.length > 0) {
      const { id, layer } = queue.shift()!;
      
      if (visited.has(id)) continue;
      visited.add(id);
      
      if (!layers[layer]) layers[layer] = [];
      layers[layer].push(id);
      nodeToLayer.set(id, layer);
      
      // 添加子节点到下一层
      const children = outgoingEdges.get(id) || [];
      children.forEach(childId => {
        if (!visited.has(childId)) {
          queue.push({ id: childId, layer: layer + 1 });
        }
      });
    }
    
    // 防遮挡布局算法 - 确保节点不遮挡连线
    const layerSpacing = 400; // 进一步增加层间距
    const nodeSpacing = 200;  // 大幅增加节点间距
    const startX = 300;
    const startY = 300;
    
    // 分析连接关系，优化节点在层内的排列顺序
    const optimizeLayerOrder = (layerNodes: string[], layer: number) => {
      if (layerNodes.length <= 1) return layerNodes;
      
      // 获取前一层的节点位置信息
      const prevLayerNodes = layers[layer - 1] || [];
      if (prevLayerNodes.length === 0) return layerNodes;
      
      // 根据连接关系排序，让连线尽量直
      const sortedNodes = [...layerNodes].sort((a, b) => {
        const aConnections = edges.filter(e => e.target === a).map(e => e.source);
        const bConnections = edges.filter(e => e.target === b).map(e => e.source);
        
        const aAvgPos = aConnections.length > 0 
          ? aConnections.reduce((sum, sourceId) => {
              const sourceIndex = prevLayerNodes.indexOf(sourceId);
              return sum + (sourceIndex >= 0 ? sourceIndex : 0);
            }, 0) / aConnections.length
          : 0;
          
        const bAvgPos = bConnections.length > 0
          ? bConnections.reduce((sum, sourceId) => {
              const sourceIndex = prevLayerNodes.indexOf(sourceId);
              return sum + (sourceIndex >= 0 ? sourceIndex : 0);
            }, 0) / bConnections.length
          : 0;
        
        return aAvgPos - bAvgPos;
      });
      
      return sortedNodes;
    };
    
    // 优化每层的节点顺序
    const optimizedLayers = layers.map((layerNodes, layerIndex) => 
      optimizeLayerOrder(layerNodes, layerIndex)
    );
    
    const newNodes = nodes.map(node => {
      const layer = nodeToLayer.get(node.id) || 0;
      const layerNodes = optimizedLayers[layer] || [];
      const indexInLayer = layerNodes.indexOf(node.id);
      
      // 智能垂直分布 - 考虑连线路径
      const layerHeight = (layerNodes.length - 1) * nodeSpacing;
      let layerStartY = startY - layerHeight / 2;
      
      // 智能间距计算 - 根据连线数量动态调整
      if (layerNodes.length > 2) {
        const extraSpacing = 80; // 增加额外间距
        layerStartY = startY - (layerHeight + extraSpacing * (layerNodes.length - 1)) / 2;
      }
      
      // 计算该节点的Y位置，考虑连线避让
      let nodeY = layerStartY + indexInLayer * nodeSpacing;
      
      // 分析该节点的连线情况，进行智能避让
      const inputConnections = edges.filter(e => e.target === node.id);
      const outputConnections = edges.filter(e => e.source === node.id);
      
      // 如果是连接密集的节点，增加垂直偏移避免连线交叉
      const totalConnections = inputConnections.length + outputConnections.length;
      if (totalConnections > 2) {
        // 连接多的节点适当偏移，为连线让出空间
        const offsetMultiplier = Math.floor(totalConnections / 2);
        nodeY += (indexInLayer % 2 === 0 ? 1 : -1) * offsetMultiplier * 40;
      }
      
      // 特殊处理：如果节点在中间层且有多条连线穿过，额外偏移
      if (layer > 0 && layer < layers.length - 1 && totalConnections > 1) {
        nodeY += (indexInLayer % 3 - 1) * 60; // 三向偏移：-60, 0, +60
      }
      
      return {
        ...node,
        position: {
          x: startX + layer * layerSpacing,
          y: nodeY,
        },
      };
    });
    
    // 添加布局动画效果
    setNodes(newNodes);
    
    // 计算布局边界
    const bounds = {
      minX: Math.min(...newNodes.map(n => n.position.x)),
      maxX: Math.max(...newNodes.map(n => n.position.x)) + 240,
      minY: Math.min(...newNodes.map(n => n.position.y)),
      maxY: Math.max(...newNodes.map(n => n.position.y)) + 80,
    };
    
    // 触发自动居中和缩放事件
    setTimeout(() => {
      const autoLayoutEvent = new CustomEvent('autoLayoutComplete', {
        detail: { 
          bounds,
          layers: layers.length,
          nodeCount: newNodes.length,
        }
      });
      document.dispatchEvent(autoLayoutEvent);
      console.log(`自动布局完成：${layers.length}层，${newNodes.length}个节点`);
    }, 200);
  }, [nodes, edges, setNodes]);
  
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [configPanelOpen, setConfigPanelOpen] = useState(false);
  const [leftPanelCollapsed, setLeftPanelCollapsed] = useState(false);
  const [workflowName, setWorkflowName] = useState('未命名工作流');
  const [isRunning, setIsRunning] = useState(false);
  const [executionStep, setExecutionStep] = useState(0);
  const [dragPreview, setDragPreview] = useState<{ x: number; y: number; type: string } | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [layoutConfig, setLayoutConfig] = useState({
    leftPanelWidth: 280,
    rightPanelWidth: 400,
    leftPanelCollapsed: false,
    rightPanelCollapsed: true,
    fullscreen: false,
    showGrid: true,
    showMiniMap: true,
  });

  // 节点类型映射
  const nodeTypes = useMemo(() => ({
    'dify-node': DifyStandardNode,
  }), []);

  // 连接线类型映射
  const edgeTypes = useMemo(() => ({
    'dify-edge': DifyStandardEdge,
  }), []);

  // 处理连接
  const onConnect = useCallback((params: Connection) => {
    const newEdge = {
      ...params,
      type: 'dify-edge',
      animated: false,
      style: { stroke: '#94a3b8' },
    };
    setEdges((eds) => addEdge(newEdge, eds));
  }, [setEdges]);

  // 处理节点拖拽开始
  const onDragStart = useCallback((event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
    
    // 创建拖拽预览
    const nodeTypeConfig = Object.values(DIFY_NODE_TYPES).find(nt => nt.type === nodeType);
    if (nodeTypeConfig) {
      // 创建自定义拖拽图像
      const dragImage = document.createElement('div');
      dragImage.style.cssText = `
        position: absolute;
        top: -1000px;
        width: 240px;
        height: 64px;
        background: white;
        border: 2px solid ${nodeTypeConfig.color};
        border-radius: 8px;
        padding: 12px;
        display: flex;
        align-items: center;
        gap: 12px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        font-family: Inter, sans-serif;
      `;
      
      dragImage.innerHTML = `
        <div style="
          width: 24px;
          height: 24px;
          background: ${nodeTypeConfig.color};
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 14px;
        ">
          ${nodeTypeConfig.label.charAt(0)}
        </div>
        <div>
          <div style="font-size: 14px; font-weight: 600; color: #1f2937;">${nodeTypeConfig.label}</div>
          <div style="font-size: 12px; color: #6b7280;">${nodeTypeConfig.description}</div>
        </div>
      `;
      
      document.body.appendChild(dragImage);
      // 设置拖拽图像的偏移量，使鼠标位于节点中心
      event.dataTransfer.setDragImage(dragImage, 120, 40);
      
      setTimeout(() => document.body.removeChild(dragImage), 0);
    }
  }, []);

  // 处理画布拖放 - 优化位置计算
  const onDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    
    const type = event.dataTransfer.getData('application/reactflow');
    const nodeTypeConfig = Object.values(DIFY_NODE_TYPES).find(nt => nt.type === type);
    
    if (!nodeTypeConfig) return;

    // 获取ReactFlow画布的边界信息
    const reactFlowElement = event.currentTarget as HTMLElement;
    const reactFlowBounds = reactFlowElement.getBoundingClientRect();
    
    // 计算相对于画布的精确位置
    const position = {
      x: event.clientX - reactFlowBounds.left - 120, // 节点宽度240px的一半
      y: event.clientY - reactFlowBounds.top - 40,   // 节点高度80px的一半
    };
    
    // 确保节点不会被放置在画布边界外
    const minX = 10;
    const minY = 10;
    const maxX = reactFlowBounds.width - 250; // 考虑节点宽度
    const maxY = reactFlowBounds.height - 90; // 考虑节点高度
    
    position.x = Math.max(minX, Math.min(maxX, position.x));
    position.y = Math.max(minY, Math.min(maxY, position.y));

    const newNode: Node = {
      id: `${type}-${Date.now()}`,
      type: 'dify-node',
      position,
      data: { 
        type,
        title: nodeTypeConfig.label,
        description: nodeTypeConfig.description,
        status: 'idle',
      },
    };

    setNodes((nds) => nds.concat(newNode));
  }, [setNodes]);

  // 处理画布拖拽悬停
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  // 处理节点选择
  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
    setConfigPanelOpen(true);
  }, []);

  // 处理节点双击编辑
  const onNodeDoubleClick = useCallback((event: React.MouseEvent, node: Node) => {
    event.stopPropagation();
    setSelectedNode(node);
    setConfigPanelOpen(true);
    
    // 添加双击反馈动画
    const nodeElement = event.currentTarget as HTMLElement;
    nodeElement.style.animation = 'nodeDoubleClick 0.3s ease-out';
    setTimeout(() => {
      nodeElement.style.animation = '';
    }, 300);
  }, []);

  // 模拟工作流执行
  const simulateWorkflowExecution = useCallback(async () => {
    if (isRunning) {
      // 停止执行
      setIsRunning(false);
      setExecutionStep(0);
      
      // 重置所有状态
      setNodes(nodes => nodes.map(node => ({
        ...node,
        data: { ...node.data, status: 'idle' }
      })));
      setEdges(edges => edges.map(edge => ({
        ...edge,
        data: { ...edge.data, status: 'idle' }
      })));
      return;
    }

    setIsRunning(true);
    setExecutionStep(1);

    // 步骤 1: 开始节点执行
    setNodes(nodes => nodes.map(node => 
      node.id === 'start-1' 
        ? { ...node, data: { ...node.data, status: 'running' } }
        : node
    ));

    await new Promise(resolve => setTimeout(resolve, 1000));

    // 步骤 2: 开始节点完成，连接线激活
    setNodes(nodes => nodes.map(node => 
      node.id === 'start-1' 
        ? { ...node, data: { ...node.data, status: 'success' } }
        : node
    ));
    
    setEdges(edges => edges.map(edge => 
      edge.id === 'start-llm' 
        ? { ...edge, data: { ...edge.data, status: 'running' } }
        : edge
    ));

    await new Promise(resolve => setTimeout(resolve, 1500));

    // 步骤 3: LLM 节点开始执行
    setEdges(edges => edges.map(edge => 
      edge.id === 'start-llm' 
        ? { ...edge, data: { ...edge.data, status: 'success' } }
        : edge
    ));
    
    setNodes(nodes => nodes.map(node => 
      node.id === 'llm-1' 
        ? { ...node, data: { ...node.data, status: 'running' } }
        : node
    ));

    await new Promise(resolve => setTimeout(resolve, 2000));

    // 步骤 4: LLM 节点完成，输出连接线激活
    setNodes(nodes => nodes.map(node => 
      node.id === 'llm-1' 
        ? { ...node, data: { ...node.data, status: 'success' } }
        : node
    ));
    
    setEdges(edges => edges.map(edge => 
      edge.id === 'llm-end' 
        ? { ...edge, data: { ...edge.data, status: 'running' } }
        : edge
    ));

    await new Promise(resolve => setTimeout(resolve, 1000));

    // 步骤 5: 结束节点执行
    setEdges(edges => edges.map(edge => 
      edge.id === 'llm-end' 
        ? { ...edge, data: { ...edge.data, status: 'success' } }
        : edge
    ));
    
    setNodes(nodes => nodes.map(node => 
      node.id === 'end-1' 
        ? { ...node, data: { ...node.data, status: 'success' } }
        : node
    ));

    // 执行完成
    setIsRunning(false);
    setExecutionStep(0);
  }, [isRunning, setNodes, setEdges]);

  // 键盘快捷键处理
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ctrl/Cmd + S: 保存
      if ((event.ctrlKey || event.metaKey) && event.key === 's') {
        event.preventDefault();
        console.log('保存工作流');
      }
      
      // Space: 运行/停止
      if (event.code === 'Space' && (!event.target || (event.target as HTMLElement).tagName !== 'INPUT')) {
        event.preventDefault();
        simulateWorkflowExecution();
      }
      
      // Delete: 删除选中节点
      if (event.key === 'Delete' && selectedNode) {
        setNodes(nodes => nodes.filter(node => node.id !== selectedNode.id));
        setEdges(edges => edges.filter(edge => 
          edge.source !== selectedNode.id && edge.target !== selectedNode.id
        ));
        setSelectedNode(null);
        setConfigPanelOpen(false);
      }
      
      // Escape: 取消选择/关闭面板
      if (event.key === 'Escape') {
        setSelectedNode(null);
        setConfigPanelOpen(false);
      }
      
      // Ctrl/Cmd + D: 复制节点
      if ((event.ctrlKey || event.metaKey) && event.key === 'd' && selectedNode) {
        event.preventDefault();
        const newNode = {
          ...selectedNode,
          id: `${selectedNode.data.type}-${Date.now()}`,
          position: {
            x: selectedNode.position.x + 50,
            y: selectedNode.position.y + 50,
          },
        };
        setNodes(nodes => [...nodes, newNode]);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedNode, simulateWorkflowExecution, setNodes, setEdges]);

  // 初始化示例工作流
  useEffect(() => {
    const initialNodes: Node[] = [
      {
        id: 'start-1',
        type: 'dify-node',
        position: { x: 100, y: 200 },
        data: { 
          type: 'start',
          title: 'Start',
          description: '工作流开始',
          status: 'success',
        },
      },
      {
        id: 'llm-1',
        type: 'dify-node',
        position: { x: 400, y: 200 },
        data: { 
          type: 'llm',
          title: 'ChatGPT',
          description: '智能对话处理',
          status: 'idle',
          variables: ['{{#sys.query#}}', '{{#start.input#}}'],
        },
      },
      {
        id: 'end-1',
        type: 'dify-node',
        position: { x: 700, y: 200 },
        data: { 
          type: 'end',
          title: 'End',
          description: '工作流结束',
          status: 'idle',
        },
      },
    ];

    const initialEdges: Edge[] = [
      {
        id: 'start-llm',
        source: 'start-1',
        target: 'llm-1',
        type: 'dify-edge',
        animated: false,
        data: {
          label: '用户输入',
          status: 'success',
        },
      },
      {
        id: 'llm-end',
        source: 'llm-1',
        target: 'end-1',
        type: 'dify-edge',
        animated: false,
        data: {
          label: 'AI响应',
          status: 'idle',
        },
      },
    ];

    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [setNodes, setEdges]);

  // 禁用页面滚动
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  return (
    <Box sx={{ 
      height: 'calc(100vh - 64px)', // 减去Layout AppBar高度
      display: 'flex', 
      flexDirection: 'column',
      overflow: 'hidden',
      width: '100%',
    }}>
      {/* 工作流工具栏 - 普通Paper组件 */}
      <Paper 
        elevation={0}
        sx={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          borderRadius: 0,
        }}
      >
        <Toolbar sx={{ minHeight: '64px !important', px: 3 }}>
          {/* 工作流名称和面包屑 */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
            <WorkflowIcon sx={{ color: '#3b82f6' }} />
            
            <Breadcrumbs separator="›" sx={{ color: '#6b7280' }}>
              <Link color="inherit" href="#" sx={{ fontSize: '14px' }}>
                工作流
              </Link>
              <TextField
                value={workflowName}
                onChange={(e) => setWorkflowName(e.target.value)}
                variant="standard"
                sx={{
                  '& .MuiInput-input': {
                    fontSize: '16px',
                    fontWeight: 600,
                    color: '#1f2937',
                    py: 0,
                  },
                  '& .MuiInput-underline:before': {
                    borderBottom: 'none',
                  },
                  '& .MuiInput-underline:after': {
                    borderBottom: '2px solid #3b82f6',
                  },
                }}
              />
            </Breadcrumbs>

            {/* 状态指示 */}
            <Chip
              label={isRunning ? "运行中" : "已停止"}
              color={isRunning ? "warning" : "default"}
              size="small"
              icon={isRunning ? <RunIcon /> : undefined}
              sx={{
                height: 24,
                fontSize: '12px',
                animation: isRunning ? 'pulse 2s infinite' : 'none',
              }}
            />
          </Box>

          {/* 工具栏按钮组 */}
          <Box sx={{ display: 'flex', gap: 1 }}>
            {/* 文件操作组 */}
            <ButtonGroup size="small" variant="outlined">
              <Tooltip title="保存工作流 (Ctrl+S)">
                <Button
                  startIcon={<SaveIcon />}
                  sx={{ minWidth: 'auto', px: 2 }}
                >
                  保存
                </Button>
              </Tooltip>
              <Tooltip title="导入工作流">
                <Button
                  startIcon={<UploadIcon />}
                  sx={{ minWidth: 'auto', px: 1.5 }}
                />
              </Tooltip>
              <Tooltip title="导出工作流">
                <Button
                  startIcon={<DownloadIcon />}
                  sx={{ minWidth: 'auto', px: 1.5 }}
                />
              </Tooltip>
            </ButtonGroup>

            {/* 执行操作组 */}
            <ButtonGroup size="small" variant="outlined">
              <Tooltip title={isRunning ? "停止执行 (Space)" : "运行工作流 (Space)"}>
                <Button
                  startIcon={<RunIcon />}
                  onClick={simulateWorkflowExecution}
                  sx={{
                    minWidth: 'auto',
                    px: 2,
                    color: isRunning ? '#ef4444' : '#10b981',
                    borderColor: isRunning ? '#ef4444' : '#10b981',
                    '&:hover': {
                      borderColor: isRunning ? '#dc2626' : '#059669',
                      backgroundColor: isRunning ? alpha('#ef4444', 0.05) : alpha('#10b981', 0.05),
                    },
                  }}
                >
                  {isRunning ? '停止' : '运行'}
                </Button>
              </Tooltip>
              <Tooltip title="调试模式">
                <Button
                  startIcon={<DebugIcon />}
                  sx={{ minWidth: 'auto', px: 1.5 }}
                />
              </Tooltip>
            </ButtonGroup>

            {/* 视图操作组 */}
            <ButtonGroup size="small" variant="outlined">
              <Tooltip title={layoutConfig.fullscreen ? "退出全屏 (F11)" : "全屏模式 (F11)"}>
                <Button
                  startIcon={layoutConfig.fullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
                  onClick={() => setLayoutConfig(prev => ({ ...prev, fullscreen: !prev.fullscreen }))}
                  sx={{ minWidth: 'auto', px: 1.5 }}
                />
              </Tooltip>
              <Tooltip title="网格显示">
                <Button
                  startIcon={<GridIcon />}
                  onClick={() => setLayoutConfig(prev => ({ ...prev, showGrid: !prev.showGrid }))}
                  sx={{ 
                    minWidth: 'auto', 
                    px: 1.5,
                    color: layoutConfig.showGrid ? '#3b82f6' : '#6b7280',
                  }}
                />
              </Tooltip>
              <Tooltip title="小地图">
                <Button
                  startIcon={<CenterFocusIcon />}
                  onClick={() => setLayoutConfig(prev => ({ ...prev, showMiniMap: !prev.showMiniMap }))}
                  sx={{ 
                    minWidth: 'auto', 
                    px: 1.5,
                    color: layoutConfig.showMiniMap ? '#3b82f6' : '#6b7280',
                  }}
                />
              </Tooltip>
            </ButtonGroup>

            {/* 工具操作组 */}
            <ButtonGroup size="small" variant="outlined">
              <Tooltip title="自动布局">
                <Button
                  startIcon={<AutoIcon />}
                  onClick={autoLayout}
                  sx={{ 
                    minWidth: 'auto', 
                    px: 1.5,
                    color: '#1e293b',
                    '&:hover': {
                      backgroundColor: 'rgba(30, 41, 59, 0.08)',
                    },
                  }}
                />
              </Tooltip>
              <Tooltip title="分享工作流">
                <Button
                  startIcon={<ShareIcon />}
                  sx={{ minWidth: 'auto', px: 1.5 }}
                />
              </Tooltip>
            </ButtonGroup>



            {/* 设置按钮 */}
            <Tooltip title="设置">
              <IconButton sx={{ ml: 1 }}>
                <SettingsIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </Paper>

      {/* 主体区域 - 占满剩余空间 */}
      <Box sx={{ 
        flex: 1, 
        display: 'flex',
        overflow: 'hidden',
      }}>
        {/* 左侧节点库 */}
        <DifyNodeLibrary
          isCollapsed={layoutConfig.leftPanelCollapsed}
          onToggleCollapse={() => setLayoutConfig(prev => ({ ...prev, leftPanelCollapsed: !prev.leftPanelCollapsed }))}
          onDragStart={onDragStart}
        />

        {/* 中央画布 - 占满剩余空间，右侧面板覆盖 */}
        <Box sx={{ 
          flex: 1, 
          position: 'relative',
          height: '100%',
          overflow: 'hidden',
        }}>
          <ReactFlowProvider>
            <AutoLayoutHandler onAutoLayout={autoLayout} />
            <ZoomListener />
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onDrop={onDrop}
              onDragOver={onDragOver}
              onNodeClick={onNodeClick}
              onNodeDoubleClick={onNodeDoubleClick}
              onPaneClick={() => {
                setSelectedNode(null);
                setConfigPanelOpen(false);
              }}
              onPaneMouseDown={(event) => {
                // 确保可以拖动画布
                if (event.button === 0 || event.button === 1) { // 左键或中键
                  event.currentTarget.style.cursor = 'grabbing';
                }
              }}
              onPaneMouseUp={(event) => {
                event.currentTarget.style.cursor = 'default';
              }}
              onConnectStart={() => setIsConnecting(true)}
              onConnectEnd={() => setIsConnecting(false)}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              fitView
              attributionPosition="bottom-left"
              proOptions={{ hideAttribution: true }}
              elevateEdgesOnSelect={true}
              selectNodesOnDrag={false}
              nodesDraggable={true}
              nodesConnectable={true}
              elementsSelectable={true}
              panOnDrag={true}
              panActivationKeyCode={null}
              selectionOnDrag={false}
              selectionKeyCode={null}
              multiSelectionKeyCode={null}
              deleteKeyCode={null}
              onlyRenderVisibleElements={false}
              zoomOnScroll={true}
              zoomOnPinch={true}
              zoomOnDoubleClick={false}
              preventScrolling={true}
              panOnScrollMode="free"
              panOnScrollSpeed={1.5}
              disableKeyboardA11y={false}
              nodeOrigin={[0.5, 0.5]}
              minZoom={0.1}
              maxZoom={2.0}
              defaultViewport={{ x: 0, y: 0, zoom: 1 }}
              snapToGrid={false}
              snapGrid={[15, 15]}
              onlyRenderVisibleElements={false}
              nodeExtent={undefined}
              translateExtent={undefined}
              edgeUpdaterRadius={10}
              connectionRadius={20}
              style={{ 
                backgroundColor: '#f1f5f9',
                width: '100%',
                height: '100%',
                position: 'relative',
              }}
              connectionLineStyle={{
                stroke: '#1e293b',
                strokeWidth: 2,
                strokeDasharray: '5,5',
              }}
            >
              {/* 默认显示淡色网格点 - 密度和透明度优化 */}
              <Background 
                color="#cbd5e1" 
                gap={20} 
                size={1.5}
                style={{ opacity: 0.6 }}
                variant="dots"
              />
              
              {/* ReactFlow原生控制器 */}
              <Controls 
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                }}
                showZoom={true}
                showFitView={true}
                showInteractive={false}
              />
              
              {layoutConfig.showMiniMap && (
                <MiniMap 
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                  }}
                  nodeColor={() => '#cbd5e1'}
                  nodeStrokeColor={() => '#94a3b8'}
                  nodeStrokeWidth={1}
                />
              )}
            </ReactFlow>
          </ReactFlowProvider>
          
          {/* 简洁缩放显示 - 常驻右下角 */}
          <ZoomDisplay />
        </Box>

        {/* 节点配置面板 - 右下角悬浮 */}
        <Box
          sx={{
            position: 'fixed',
            bottom: 80, // 距离底部80px，为ZoomDisplay留空间
            right: 24,
            width: '380px', // 合适的宽度
            height: '480px', // 固定高度，合适大小
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
            transform: configPanelOpen ? 'scale(1) translateY(0)' : 'scale(0.95) translateY(20px)',
            opacity: configPanelOpen ? 1 : 0,
            visibility: configPanelOpen ? 'visible' : 'hidden',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            zIndex: 1200,
            overflow: 'hidden',
            backdropFilter: 'blur(8px)',
          }}
        >
          {/* 面板头部 */}
          <Box sx={{ 
            p: 2, 
            borderBottom: '1px solid #f1f5f9',
            backgroundColor: 'rgba(248, 250, 252, 0.5)',
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>
                节点配置
              </Typography>
              <IconButton 
                onClick={() => setConfigPanelOpen(false)}
                sx={{
                  color: '#64748b',
                  '&:hover': {
                    color: '#1e293b',
                    backgroundColor: 'rgba(30, 41, 59, 0.08)',
                  },
                }}
              >
                <CloseIcon />
              </IconButton>
            </Box>
          </Box>
          
          {/* 面板内容 */}
          <Box sx={{ p: 3, height: 'calc(100% - 64px)', overflow: 'auto' }}>
            
            {selectedNode && (
              <Box>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  配置 {selectedNode.data.title} 节点
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  节点配置功能正在开发中...
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default DifyStandardWorkflowEditor;