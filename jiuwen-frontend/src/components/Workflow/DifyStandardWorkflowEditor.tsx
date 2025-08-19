import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  TextField,
  Paper,
  Drawer,
  Chip,
  Tooltip,
  Collapse,
  Breadcrumbs,
  Link,
  ButtonGroup,
  AppBar,
  Toolbar,
  alpha,
  Tabs,
  Tab,
  Badge,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  Menu,
  MenuItem,
  MenuList,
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
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Search as SearchIcon,
  MoreVert as MoreVertIcon,
  Fullscreen as FullscreenIcon,
  FullscreenExit as FullscreenExitIcon,
  CenterFocusStrong as CenterFocusIcon,
  GridOn as GridIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  Share as ShareIcon,
  BugReport as DebugIcon,
  AccountTree as WorkflowIcon,
  AutoAwesome as AutoIcon,
  DataObject as VariableIcon,
  History as HistoryIcon,
  Layers as LayersIcon,
  Timeline as TimelineIcon,
  Code as CodeExampleIcon,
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
} from 'reactflow';
import 'reactflow/dist/style.css';
import EnhancedLeftPanel from './EnhancedLeftPanel';
import BottomStatusPanel from './BottomStatusPanel';

// Dify 官方节点类型定义 - 完全按照官方规范
const DIFY_NODE_TYPES = {
  START: {
    type: 'start',
    label: 'Start',
    icon: <StartIcon sx={{ fontSize: 14 }} />,
    color: '#06AED4',
    category: 'basic',
    description: '工作流开始节点',
    maxTargets: 0,
    maxSources: 1,
  },
  END: {
    type: 'end', 
    label: 'End',
    icon: <EndIcon sx={{ fontSize: 14 }} />,
    color: '#F04438',
    category: 'basic',
    description: '工作流结束节点',
    maxTargets: 1,
    maxSources: 0,
  },
  LLM: {
    type: 'llm',
    label: 'LLM',
    icon: <LLMIcon sx={{ fontSize: 14 }} />,
    color: '#7C3AED',
    category: 'model',
    description: '大语言模型对话',
    maxTargets: 1,
    maxSources: 1,
  },
  KNOWLEDGE_RETRIEVAL: {
    type: 'knowledge-retrieval',
    label: 'Knowledge Retrieval', 
    icon: <KnowledgeIcon sx={{ fontSize: 14 }} />,
    color: '#0EA5E9',
    category: 'model',
    description: '知识库检索',
    maxTargets: 1,
    maxSources: 1,
  },
  QUESTION_CLASSIFIER: {
    type: 'question-classifier',
    label: 'Question Classifier',
    icon: <QuestionClassifierIcon sx={{ fontSize: 14 }} />,
    color: '#EC4899',
    category: 'model',
    description: '问题分类器',
    maxTargets: 1,
    maxSources: 1,
  },
  IF_ELSE: {
    type: 'if-else',
    label: 'If/Else',
    icon: <IfElseIcon sx={{ fontSize: 14 }} />,
    color: '#F59E0B',
    category: 'logic',
    description: '条件分支',
    maxTargets: 1,
    maxSources: 2,
  },
  CODE: {
    type: 'code',
    label: 'Code',
    icon: <CodeIcon sx={{ fontSize: 14 }} />,
    color: '#10B981',
    category: 'logic',
    description: '代码执行',
    maxTargets: 1,
    maxSources: 1,
  },
  HTTP_REQUEST: {
    type: 'http-request',
    label: 'HTTP Request',
    icon: <HttpIcon sx={{ fontSize: 14 }} />,
    color: '#EF4444',
    category: 'logic',
    description: 'HTTP 请求',
    maxTargets: 1,
    maxSources: 1,
  },
  VARIABLE_ASSIGNER: {
    type: 'variable-assigner',
    label: 'Variable Assigner',
    icon: <VariableAssignerIcon sx={{ fontSize: 14 }} />,
    color: '#8B5CF6',
    category: 'transform',
    description: '变量赋值',
    maxTargets: 1,
    maxSources: 1,
  },
  TEMPLATE_TRANSFORM: {
    type: 'template-transform',
    label: 'Template Transform',
    icon: <TemplateTransformIcon sx={{ fontSize: 14 }} />,
    color: '#F97316',
    category: 'transform',
    description: '模板转换',
    maxTargets: 1,
    maxSources: 1,
  },
  ITERATION: {
    type: 'iteration',
    label: 'Iteration',
    icon: <IterationIcon sx={{ fontSize: 14 }} />,
    color: '#06B6D4',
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

// 扩展的节点属性接口
interface ExtendedNodeProps extends NodeProps {
  onConnectionPointClick?: (nodeId: string, handleId?: string, event?: React.MouseEvent, isHold?: boolean) => void;
}

// Dify 标准节点组件 - 完全按照官方设计
const DifyStandardNode = ({ id, data, selected, onConnectionPointClick }: ExtendedNodeProps) => {
  const nodeType = Object.values(DIFY_NODE_TYPES).find(type => type.type === data.type);
  const [isHovered, setIsHovered] = useState(false);

  if (!nodeType) return null;

  // 连接点双击处理 - 添加节点
  const handleConnectionPointDoubleClick = (handleId?: string) => (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    onConnectionPointClick?.(id, handleId, event, false);
  };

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
      {/* 输入 Handle - 增强版 */}
      {nodeType.maxTargets > 0 && (
        <Box
          sx={{
            position: 'absolute',
            left: -8,
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 10,
          }}
        >
          <Handle
              type="target"
              position={Position.Left}
              onDoubleClick={handleConnectionPointDoubleClick('target')}
              style={{
                position: 'relative',
                left: 0,
                top: 0,
                width: 16,
                height: 16,
                background: '#ffffff',
                border: `2px solid ${nodeType.color}`,
                borderRadius: '50%',
                transition: 'all 0.2s ease-in-out',
                cursor: 'crosshair',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.5)';
                e.currentTarget.style.boxShadow = `0 0 0 6px ${alpha(nodeType.color, 0.2)}`;
                e.currentTarget.style.zIndex = '20';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.zIndex = '10';
              }}
            />
          
          {/* + 号指示器 */}
          <Box
            sx={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              width: 12,
              height: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '10px',
              fontWeight: 'bold',
              color: nodeType.color,
              pointerEvents: 'none',
              opacity: isHovered ? 1 : 0,
              transition: 'opacity 0.2s ease-in-out',
            }}
          >
            +
          </Box>
        </Box>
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

      {/* 输出 Handle - 增强版 */}
      {nodeType.maxSources > 0 && (
        <>
          <Box
            sx={{
              position: 'absolute',
              right: -8,
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 10,
            }}
          >
            <Handle
              type="source"
              position={Position.Right}
              onDoubleClick={handleConnectionPointDoubleClick(undefined)}
              style={{
                position: 'relative',
                right: 0,
                top: 0,
                width: 16,
                height: 16,
                background: '#ffffff',
                border: `2px solid ${nodeType.color}`,
                borderRadius: '50%',
                transition: 'all 0.2s ease-in-out',
                cursor: 'crosshair',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.5)';
                e.currentTarget.style.boxShadow = `0 0 0 6px ${alpha(nodeType.color, 0.2)}`;
                e.currentTarget.style.zIndex = '20';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.zIndex = '10';
              }}
            />
            
            {/* + 号指示器 */}
            <Box
              sx={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                width: 12,
                height: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '10px',
                fontWeight: 'bold',
                color: nodeType.color,
                pointerEvents: 'none',
                opacity: isHovered ? 1 : 0,
                transition: 'opacity 0.2s ease-in-out',
              }}
            >
              +
            </Box>
          </Box>
          
          {/* 多输出节点的第二个 Handle */}
          {nodeType.maxSources > 1 && (
            <Box
              sx={{
                position: 'absolute',
                right: -8,
                top: '70%',
                transform: 'translateY(-50%)',
                zIndex: 10,
              }}
            >
              <Handle
                id="false"
                type="source"
                position={Position.Right}
                onDoubleClick={handleConnectionPointDoubleClick('false')}
                style={{
                  position: 'relative',
                  right: 0,
                  top: 0,
                  width: 16,
                  height: 16,
                  background: '#ffffff',
                  border: `2px solid ${nodeType.color}`,
                  borderRadius: '50%',
                  transition: 'all 0.2s ease-in-out',
                  cursor: 'crosshair',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.5)';
                  e.currentTarget.style.boxShadow = `0 0 0 6px ${alpha(nodeType.color, 0.2)}`;
                  e.currentTarget.style.zIndex = '20';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.zIndex = '10';
                }}
              />
              
              {/* + 号指示器 */}
              <Box
                sx={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: 12,
                  height: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  color: nodeType.color,
                  pointerEvents: 'none',
                  opacity: isHovered ? 1 : 0,
                  transition: 'opacity 0.2s ease-in-out',
                }}
              >
                +
              </Box>
            </Box>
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

// Dify 标准连接线组件 - 增强版动画效果
const DifyStandardEdge = ({ 
  id, 
  sourceX, 
  sourceY, 
  targetX, 
  targetY, 
  selected,
  animated,
  style,
  data,
  sourcePosition: _sourcePosition,
  targetPosition: _targetPosition,
}: EdgeProps) => {
  const [isHovered, setIsHovered] = useState(false);
  
  // 智能路径计算 - 根据节点位置优化连接线形状
  const calculatePath = () => {
    const dx = targetX - sourceX;
    const dy = targetY - sourceY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // 根据距离调整控制点
    const controlOffset = Math.min(distance * 0.3, 100);
    
    // 水平连接优化
    if (Math.abs(dy) < 50) {
      return `M${sourceX},${sourceY}C${sourceX + controlOffset},${sourceY} ${targetX - controlOffset},${targetY} ${targetX},${targetY}`;
    }
    
    // 垂直连接优化
    if (Math.abs(dx) < 50) {
      return `M${sourceX},${sourceY}C${sourceX},${sourceY + controlOffset} ${targetX},${targetY - controlOffset} ${targetX},${targetY}`;
    }
    
    // 标准贝塞尔曲线
    return `M${sourceX},${sourceY}C${sourceX + controlOffset},${sourceY} ${targetX - controlOffset},${targetY} ${targetX},${targetY}`;
  };

  const path = calculatePath();
  
  // 连接状态颜色
  const getEdgeColor = () => {
    if (data?.status === 'success') return '#10b981';
    if (data?.status === 'error') return '#ef4444';
    if (data?.status === 'running') return '#f59e0b';
    if (selected) return '#3b82f6';
    if (isHovered) return '#6b7280';
    return style?.stroke || '#94a3b8';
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
          <path
            d="M0,0 L0,4 L6,2 z"
            fill={getEdgeColor()}
            style={{ 
              transition: 'fill 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          />
        </marker>
        
        {/* 特殊状态的箭头 */}
        {data?.status === 'success' && (
          <marker
            id={`arrowhead-success-${id}`}
            markerWidth="14"
            markerHeight="10"
            refX="12"
            refY="5"
            orient="auto"
          >
            <path
              d="M0,0 L0,10 L14,5 z"
              fill="#10b981"
              stroke="#ffffff"
              strokeWidth="1"
            />
          </marker>
        )}
        
        {data?.status === 'error' && (
          <marker
            id={`arrowhead-error-${id}`}
            markerWidth="14"
            markerHeight="10"
            refX="12"
            refY="5"
            orient="auto"
          >
            <path
              d="M0,0 L0,10 L14,5 z"
              fill="#ef4444"
              stroke="#ffffff"
              strokeWidth="1"
            />
            <circle
              cx="7"
              cy="5"
              r="2"
              fill="#ffffff"
            />
            <text
              x="7"
              y="7"
              textAnchor="middle"
              fontSize="8"
              fill="#ef4444"
              fontWeight="bold"
            >
              !
            </text>
          </marker>
        )}
      </defs>
    </g>
  );
};

// 左侧节点库组件 - 完整多标签页设计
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
    
    return nodes.filter(([_key, nodeType]) => 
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

// 主组件
const DifyStandardWorkflowEditor: React.FC = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [configPanelOpen, setConfigPanelOpen] = useState(false);
  const [leftPanelCollapsed, setLeftPanelCollapsed] = useState(false);
  const [workflowName, setWorkflowName] = useState('未命名工作流');
  const [isRunning, setIsRunning] = useState(false);
  const [_executionStep, _setExecutionStep] = useState(0);
  const [_isConnecting, _setIsConnecting] = useState(false);
  const [layoutConfig, setLayoutConfig] = useState({
    leftPanelWidth: 280,
    rightPanelWidth: 320,
    leftPanelCollapsed: false,
    rightPanelCollapsed: true,
    fullscreen: false,
    showGrid: true,
    showMiniMap: true,
    bottomPanelVisible: false,
    bottomPanelHeight: 200,
  });
  const [pendingConnection, setPendingConnection] = useState<{
    sourceNodeId: string;
    sourceHandleId?: string;
    position: { x: number; y: number };
  } | null>(null);
  const [nodeSelectionMenu, setNodeSelectionMenu] = useState<{
    open: boolean;
    position: { x: number; y: number };
    sourceNodeId: string;
    sourceHandleId?: string;
  }>({
    open: false,
    position: { x: 0, y: 0 },
    sourceNodeId: '',
    sourceHandleId: undefined,
  });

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

  // 处理连接点双击 - 添加节点
  const handleConnectionPointInteraction = useCallback((nodeId: string, handleId?: string, event?: React.MouseEvent) => {
    if (!event) return;
    
    event.preventDefault();
    event.stopPropagation();
    
    // 弹出节点选择菜单
    const rect = (event.target as Element).getBoundingClientRect();
    
    setNodeSelectionMenu({
      open: true,
      position: {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      },
      sourceNodeId: nodeId,
      sourceHandleId: handleId,
    });
  }, []);

  // 处理从菜单添加节点
  const handleAddNodeFromMenu = useCallback((nodeType: string) => {
    if (!nodeSelectionMenu.open) return;

    const nodeTypeConfig = Object.values(DIFY_NODE_TYPES).find(nt => nt.type === nodeType);
    if (!nodeTypeConfig) return;

    // 计算新节点位置 (相对于画布)
    const canvasRect = document.querySelector('.react-flow__renderer')?.getBoundingClientRect();
    if (!canvasRect) {
      console.warn('无法找到画布元素');
      return;
    }

    const position = {
      x: nodeSelectionMenu.position.x - canvasRect.left + 80,  // 向右偏移
      y: nodeSelectionMenu.position.y - canvasRect.top - 32,   // 调整垂直位置
    };

    // 创建新节点
    const newNode: Node = {
      id: `${nodeType}-${Date.now()}`,
      type: 'dify-node',
      position,
      data: { 
        type: nodeType,
        title: nodeTypeConfig.label,
        description: nodeTypeConfig.description,
        status: 'idle',
        variables: nodeType === 'llm' ? ['{{#sys.query#}}'] : undefined,
      },
    };

    setNodes((nds) => nds.concat(newNode));

    // 自动连接到源节点 (修复连接逻辑)
    const sourceNode = nodes.find(n => n.id === nodeSelectionMenu.sourceNodeId);
    if (sourceNode) {
      const newEdge = {
        id: `${nodeSelectionMenu.sourceNodeId}-${newNode.id}`,
        source: nodeSelectionMenu.sourceNodeId,
        sourceHandle: nodeSelectionMenu.sourceHandleId === 'target' ? undefined : nodeSelectionMenu.sourceHandleId,
        target: newNode.id,
        targetHandle: undefined,
        type: 'dify-edge',
        animated: false,
        data: {
          label: nodeSelectionMenu.sourceHandleId === 'false' ? 'False' : 'True',
        },
      };

      setEdges((eds) => addEdge(newEdge, eds));
    }

    // 关闭菜单
    setNodeSelectionMenu(prev => ({ ...prev, open: false }));
  }, [nodeSelectionMenu, nodes, setNodes, setEdges]);

  // 节点类型映射 (移到函数定义之后)
  const nodeTypes = useMemo(() => ({
    'dify-node': (props: NodeProps) => (
      <DifyStandardNode 
        {...props} 
        onConnectionPointClick={handleConnectionPointInteraction}
      />
    ),
  }), [handleConnectionPointInteraction]);

  // 连接线类型映射
  const edgeTypes = useMemo(() => ({
    'dify-edge': DifyStandardEdge,
  }), []);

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
      event.dataTransfer.setDragImage(dragImage, 120, 32);
      
      setTimeout(() => document.body.removeChild(dragImage), 0);
    }
  }, []);

  // 处理画布拖放
  const onDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    
    const type = event.dataTransfer.getData('application/reactflow');
    const nodeTypeConfig = Object.values(DIFY_NODE_TYPES).find(nt => nt.type === type);
    
    if (!nodeTypeConfig) return;

    const reactFlowBounds = (event.target as Element).getBoundingClientRect();
    const position = {
      x: event.clientX - reactFlowBounds.left - 120, // 节点宽度的一半
      y: event.clientY - reactFlowBounds.top - 32,   // 节点高度的一半
    };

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
        if (configPanelOpen) {
          setConfigPanelOpen(false);
          setSelectedNode(null);
          event.preventDefault();
        }
      }
      
      // Enter: 打开选中节点的配置
      if (event.key === 'Enter' && selectedNode && !configPanelOpen) {
        setConfigPanelOpen(true);
        event.preventDefault();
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
  }, [selectedNode, configPanelOpen, simulateWorkflowExecution, setNodes, setEdges]);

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

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* 增强的顶部工具栏 */}
      <AppBar 
        position="static" 
        elevation={0}
        sx={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e5e7eb',
          color: '#1f2937',
          height: 64,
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
                  onClick={() => setLayoutConfig(prev => ({ ...prev, bottomPanelVisible: !prev.bottomPanelVisible }))}
                  sx={{ 
                    minWidth: 'auto', 
                    px: 1.5,
                    color: layoutConfig.bottomPanelVisible ? '#3b82f6' : '#6b7280',
                  }}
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
                  sx={{ minWidth: 'auto', px: 1.5 }}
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
      </AppBar>

      {/* 主体区域 */}
      <Box sx={{ flex: 1, display: 'flex' }}>
        {/* 左侧节点库 */}
        <EnhancedLeftPanel
          isCollapsed={layoutConfig.leftPanelCollapsed}
          onToggleCollapse={() => setLayoutConfig(prev => ({ ...prev, leftPanelCollapsed: !prev.leftPanelCollapsed }))}
          onDragStart={onDragStart}
        />

        {/* 中央画布 */}
        <Box sx={{ flex: 1, position: 'relative' }}>
          <ReactFlowProvider>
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
                setNodeSelectionMenu(prev => ({ ...prev, open: false }));
              }}
              onConnectStart={() => setIsConnecting(true)}
              onConnectEnd={() => setIsConnecting(false)}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              fitView
              style={{ backgroundColor: '#f8fafc' }}
              connectionLineStyle={{
                stroke: '#3b82f6',
                strokeWidth: 2,
                strokeDasharray: '5,5',
              }}
            >
              {layoutConfig.showGrid && (
                <Background 
                  color="#e2e8f0" 
                  gap={24} 
                  size={1}
                  style={{ opacity: 0.5 }}
                />
              )}
              
              <Controls 
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                }}
              />
              
              {layoutConfig.showMiniMap && (
                <MiniMap 
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                  }}
                  nodeColor={(node) => {
                    const nodeType = Object.values(DIFY_NODE_TYPES).find(type => type.type === node.data.type);
                    return nodeType?.color || '#94a3b8';
                  }}
                />
              )}

              {/* 操作提示 */}
              <Box
                sx={{
                  position: 'absolute',
                  top: 16,
                  left: 16,
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  fontSize: '12px',
                  color: '#6b7280',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                  zIndex: 1000,
                }}
              >
                <Typography sx={{ fontSize: '11px', fontWeight: 500, mb: 0.5 }}>
                  连接操作提示:
                </Typography>
                <Typography sx={{ fontSize: '10px' }}>
                  • 拖拽连接点 = 创建连线
                </Typography>
                <Typography sx={{ fontSize: '10px' }}>
                  • 双击连接点 = 添加节点
                </Typography>
              </Box>
            </ReactFlow>
          </ReactFlowProvider>
        </Box>

        {/* 右侧配置面板 */}
        <Drawer
          anchor="right"
          open={configPanelOpen && selectedNode !== null}
          onClose={() => {
            setConfigPanelOpen(false);
            setSelectedNode(null);
          }}
          variant="temporary"
          sx={{
            '& .MuiDrawer-paper': {
              width: 320,
              borderLeft: '1px solid #e2e8f0',
              boxShadow: '-4px 0 12px rgba(0, 0, 0, 0.1)',
            },
          }}
        >
          <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                节点配置
              </Typography>
              <IconButton 
                onClick={() => {
                  setConfigPanelOpen(false);
                  setSelectedNode(null);
                }}
                sx={{
                  backgroundColor: 'rgba(0, 0, 0, 0.04)',
                  '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.08)',
                  }
                }}
              >
                <CloseIcon />
              </IconButton>
            </Box>
            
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
        </Drawer>
      </Box>

      {/* 底部状态面板 */}
      <BottomStatusPanel
        isVisible={layoutConfig.bottomPanelVisible}
        onToggle={() => setLayoutConfig(prev => ({ ...prev, bottomPanelVisible: !prev.bottomPanelVisible }))}
        height={layoutConfig.bottomPanelHeight}
      />

      {/* 节点选择菜单 */}
      <Menu
        open={nodeSelectionMenu.open}
        onClose={() => setNodeSelectionMenu(prev => ({ ...prev, open: false }))}
        anchorReference="anchorPosition"
        anchorPosition={{
          top: nodeSelectionMenu.position.y,
          left: nodeSelectionMenu.position.x,
        }}
        sx={{
          '& .MuiPaper-root': {
            borderRadius: '12px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
            border: '1px solid #e5e7eb',
            minWidth: 200,
          },
        }}
      >
        <Box sx={{ p: 1 }}>
          <Typography variant="subtitle2" sx={{ px: 2, py: 1, fontWeight: 600, color: '#374151' }}>
            选择要添加的节点
          </Typography>
          
          {Object.entries(NODE_CATEGORIES).map(([categoryKey, category]) => {
            const categoryNodes = Object.entries(DIFY_NODE_TYPES).filter(([_, nodeType]) => 
              nodeType.category === categoryKey
            );
            
            return (
              <Box key={categoryKey} sx={{ mb: 1 }}>
                <Typography 
                  variant="caption" 
                  sx={{ 
                    px: 2, 
                    py: 0.5, 
                    display: 'block',
                    color: '#6b7280',
                    fontSize: '11px',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                  }}
                >
                  {category.icon} {category.label}
                </Typography>
                
                {categoryNodes.slice(0, 2).map(([nodeKey, nodeType]) => (
                  <MenuItem
                    key={nodeKey}
                    onClick={() => handleAddNodeFromMenu(nodeType.type)}
                    sx={{
                      py: 1,
                      px: 2,
                      borderRadius: '8px',
                      mx: 1,
                      '&:hover': {
                        backgroundColor: alpha(nodeType.color, 0.1),
                      },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%' }}>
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
                        <Typography sx={{ fontSize: '13px', fontWeight: 500 }}>
                          {nodeType.label}
                        </Typography>
                        <Typography sx={{ fontSize: '11px', color: '#6b7280' }}>
                          {nodeType.description}
                        </Typography>
                      </Box>
                    </Box>
                  </MenuItem>
                ))}
              </Box>
            );
          })}
        </Box>
      </Menu>
    </Box>
  );
};

export default DifyStandardWorkflowEditor;