import React, { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  IconButton,
  TextField,
  Paper,
  Chip,
  Tooltip,
  Collapse,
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
  alpha,
} from '@mui/material';
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Search as SearchIcon,
  ExpandMore as ExpandMoreIcon,
  DataObject as VariableIcon,
  History as HistoryIcon,
  Layers as LayersIcon,
  AutoAwesome as AutoIcon,
  Timeline as TimelineIcon,
  Code as CodeExampleIcon,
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
} from '@mui/icons-material';

// 节点类型定义 (简化版)
const DIFY_NODE_TYPES = {
  START: {
    type: 'start',
    label: 'Start',
    icon: <StartIcon sx={{ fontSize: 14 }} />,
    color: '#06AED4',
    category: 'basic',
    description: '工作流开始节点',
  },
  END: {
    type: 'end', 
    label: 'End',
    icon: <EndIcon sx={{ fontSize: 14 }} />,
    color: '#F04438',
    category: 'basic',
    description: '工作流结束节点',
  },
  LLM: {
    type: 'llm',
    label: 'LLM',
    icon: <LLMIcon sx={{ fontSize: 14 }} />,
    color: '#7C3AED',
    category: 'model',
    description: '大语言模型对话',
  },
  KNOWLEDGE_RETRIEVAL: {
    type: 'knowledge-retrieval',
    label: 'Knowledge Retrieval', 
    icon: <KnowledgeIcon sx={{ fontSize: 14 }} />,
    color: '#0EA5E9',
    category: 'model',
    description: '知识库检索',
  },
  QUESTION_CLASSIFIER: {
    type: 'question-classifier',
    label: 'Question Classifier',
    icon: <QuestionClassifierIcon sx={{ fontSize: 14 }} />,
    color: '#EC4899',
    category: 'model',
    description: '问题分类器',
  },
  IF_ELSE: {
    type: 'if-else',
    label: 'If/Else',
    icon: <IfElseIcon sx={{ fontSize: 14 }} />,
    color: '#F59E0B',
    category: 'logic',
    description: '条件分支',
  },
  CODE: {
    type: 'code',
    label: 'Code',
    icon: <CodeIcon sx={{ fontSize: 14 }} />,
    color: '#10B981',
    category: 'logic',
    description: '代码执行',
  },
  HTTP_REQUEST: {
    type: 'http-request',
    label: 'HTTP Request',
    icon: <HttpIcon sx={{ fontSize: 14 }} />,
    color: '#EF4444',
    category: 'logic',
    description: 'HTTP 请求',
  },
  VARIABLE_ASSIGNER: {
    type: 'variable-assigner',
    label: 'Variable Assigner',
    icon: <VariableAssignerIcon sx={{ fontSize: 14 }} />,
    color: '#8B5CF6',
    category: 'transform',
    description: '变量赋值',
  },
  TEMPLATE_TRANSFORM: {
    type: 'template-transform',
    label: 'Template Transform',
    icon: <TemplateTransformIcon sx={{ fontSize: 14 }} />,
    color: '#F97316',
    category: 'transform',
    description: '模板转换',
  },
  ITERATION: {
    type: 'iteration',
    label: 'Iteration',
    icon: <IterationIcon sx={{ fontSize: 14 }} />,
    color: '#06B6D4',
    category: 'transform',
    description: '迭代循环',
  },
};

const NODE_CATEGORIES = {
  basic: { label: '基础节点', icon: '🎯' },
  model: { label: 'AI 模型', icon: '🤖' },
  logic: { label: '逻辑控制', icon: '🔧' },
  transform: { label: '数据处理', icon: '📊' },
};

// 增强的左侧面板组件
const EnhancedLeftPanel = ({ 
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
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['basic', 'model']);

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

  // 折叠状态渲染
  if (isCollapsed) {
    return (
      <Paper
        elevation={0}
        sx={{
          width: 48,
          height: '100%',
          backgroundColor: '#f8fafc',
          borderRight: '1px solid #e2e8f0',
          borderRadius: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          py: 2,
          transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <IconButton 
          onClick={onToggleCollapse}
          sx={{ 
            mb: 2,
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            '&:hover': {
              backgroundColor: 'rgba(59, 130, 246, 0.2)',
            },
          }}
        >
          <ChevronRightIcon />
        </IconButton>
        
        {panelTabs.map((tab, index) => (
          <Tooltip key={tab.id} title={tab.label} placement="right">
            <IconButton
              onClick={() => {
                setActiveTab(index);
                onToggleCollapse();
              }}
              sx={{
                mb: 1,
                color: activeTab === index ? '#3b82f6' : '#6b7280',
                backgroundColor: activeTab === index ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                '&:hover': {
                  backgroundColor: 'rgba(59, 130, 246, 0.1)',
                },
              }}
            >
              <Badge badgeContent={tab.badge} color="error" max={99}>
                {tab.icon}
              </Badge>
            </IconButton>
          </Tooltip>
        ))}
      </Paper>
    );
  }

  // 节点库标签页内容
  const NodeLibraryTab = () => {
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
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* 搜索框 */}
        <Box sx={{ p: 2 }}>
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
              <Accordion
                key={categoryKey}
                expanded={expandedCategories.includes(categoryKey)}
                onChange={() => {
                  setExpandedCategories(prev => 
                    prev.includes(categoryKey) 
                      ? prev.filter(c => c !== categoryKey)
                      : [...prev, categoryKey]
                  );
                }}
                sx={{
                  boxShadow: 'none',
                  '&:before': { display: 'none' },
                  '& .MuiAccordionSummary-root': {
                    minHeight: 48,
                    px: 2,
                  },
                  '& .MuiAccordionDetails-root': {
                    px: 1,
                  },
                }}
              >
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography sx={{ fontSize: '14px' }}>
                      {category.icon}
                    </Typography>
                    <Typography sx={{ fontSize: '13px', fontWeight: 600 }}>
                      {category.label}
                    </Typography>
                    <Chip
                      label={categoryNodes.length}
                      size="small"
                      sx={{ height: 20, fontSize: '10px', ml: 'auto' }}
                    />
                  </Box>
                </AccordionSummary>
                
                <AccordionDetails>
                  {categoryNodes.map(([nodeKey, nodeType]) => (
                    <Box
                      key={nodeKey}
                      draggable
                      onDragStart={(e) => onDragStart(e, nodeType.type)}
                      sx={{
                        p: 1.5,
                        m: 0.5,
                        borderRadius: '8px',
                        cursor: 'grab',
                        transition: 'all 0.2s ease-in-out',
                        border: '1px solid transparent',
                        '&:hover': {
                          backgroundColor: '#ffffff',
                          borderColor: alpha(nodeType.color, 0.2),
                          boxShadow: `0 2px 12px ${alpha(nodeType.color, 0.15)}`,
                          transform: 'translateY(-1px)',
                        },
                        '&:active': {
                          cursor: 'grabbing',
                          transform: 'scale(0.98)',
                        },
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box
                          sx={{
                            width: 24,
                            height: 24,
                            borderRadius: '6px',
                            background: `linear-gradient(135deg, ${nodeType.color}, ${alpha(nodeType.color, 0.8)})`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: '12px',
                          }}
                        >
                          {nodeType.icon}
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography sx={{ fontSize: '13px', fontWeight: 500, color: '#1f2937' }}>
                            {nodeType.label}
                          </Typography>
                          <Typography 
                            sx={{ 
                              fontSize: '11px', 
                              color: '#6b7280', 
                              lineHeight: 1.3,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {nodeType.description}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  ))}
                </AccordionDetails>
              </Accordion>
            );
          })}
        </Box>
      </Box>
    );
  };

  // 变量标签页内容
  const VariablesTab = () => {
    const variables = [
      { name: 'sys.query', type: 'string', description: '用户输入查询', value: '"Hello, world!"' },
      { name: 'start.input', type: 'object', description: '开始节点输入', value: '{ "user": "张三" }' },
      { name: 'llm.text', type: 'string', description: 'LLM 输出文本', value: '"AI 回复内容"' },
      { name: 'env.API_KEY', type: 'string', description: 'API 密钥', value: '"sk-***"' },
      { name: 'context.history', type: 'array', description: '对话历史', value: '[...]' },
    ];

    return (
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            全局变量
          </Typography>
          <Chip label={`${variables.length} 个`} size="small" />
        </Box>
        
        {variables.map((variable) => (
          <Card 
            key={variable.name} 
            sx={{ 
              mb: 1.5, 
              p: 1.5,
              border: '1px solid #e5e7eb',
              '&:hover': {
                borderColor: '#3b82f6',
                boxShadow: '0 2px 8px rgba(59, 130, 246, 0.1)',
              }
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography 
                sx={{ 
                  fontSize: '12px', 
                  fontWeight: 500, 
                  fontFamily: 'monospace',
                  color: '#3b82f6',
                }}
              >
                {`{{#${variable.name}#}}`}
              </Typography>
              <Chip 
                label={variable.type} 
                size="small" 
                sx={{ 
                  height: 18, 
                  fontSize: '10px',
                  backgroundColor: alpha('#3b82f6', 0.1),
                  color: '#3b82f6',
                }}
              />
            </Box>
            <Typography sx={{ fontSize: '11px', color: '#6b7280', mb: 0.5 }}>
              {variable.description}
            </Typography>
            <Typography 
              sx={{ 
                fontSize: '10px', 
                fontFamily: 'monospace',
                color: '#059669',
                backgroundColor: '#f0fdf4',
                padding: '2px 6px',
                borderRadius: '4px',
                border: '1px solid #bbf7d0',
              }}
            >
              {variable.value}
            </Typography>
          </Card>
        ))}
      </Box>
    );
  };

  // 历史标签页内容
  const HistoryTab = () => {
    const history = [
      { id: 1, action: '添加 LLM 节点', time: '2分钟前', type: 'add', icon: <LLMIcon /> },
      { id: 2, action: '连接开始节点', time: '5分钟前', type: 'connect', icon: <TimelineIcon /> },
      { id: 3, action: '修改节点配置', time: '8分钟前', type: 'edit', icon: <CodeExampleIcon /> },
      { id: 4, action: '保存工作流', time: '10分钟前', type: 'save', icon: <HistoryIcon /> },
      { id: 5, action: '运行测试', time: '15分钟前', type: 'run', icon: <StartIcon /> },
    ];

    return (
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            操作历史
          </Typography>
          <Chip label={`${history.length} 条`} size="small" />
        </Box>
        
        <List sx={{ p: 0 }}>
          {history.map((item) => (
            <ListItem
              key={item.id}
              sx={{
                p: 1.5,
                mb: 1,
                backgroundColor: '#f9fafb',
                borderRadius: '8px',
                border: '1px solid #f3f4f6',
                '&:hover': {
                  backgroundColor: '#ffffff',
                  borderColor: '#e5e7eb',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                },
              }}
            >
              <Box sx={{ mr: 1.5, color: '#6b7280' }}>
                {item.icon}
              </Box>
              <ListItemText
                primary={
                  <Typography sx={{ fontSize: '13px', fontWeight: 500, mb: 0.5 }}>
                    {item.action}
                  </Typography>
                }
                secondary={
                  <Typography sx={{ fontSize: '11px', color: '#6b7280' }}>
                    {item.time}
                  </Typography>
                }
              />
            </ListItem>
          ))}
        </List>
      </Box>
    );
  };

  // 模板标签页内容
  const TemplatesTab = () => {
    const templates = [
      { 
        id: 1, 
        name: '智能客服', 
        description: '自动回复客户问题',
        nodes: 5,
        category: '客服',
        icon: <LLMIcon />,
        color: '#7C3AED',
      },
      { 
        id: 2, 
        name: '内容审核', 
        description: '自动审核用户内容',
        nodes: 4,
        category: '审核',
        icon: <QuestionClassifierIcon />,
        color: '#EC4899',
      },
      { 
        id: 3, 
        name: '数据处理', 
        description: '批量数据转换处理',
        nodes: 6,
        category: '数据',
        icon: <CodeIcon />,
        color: '#10B981',
      },
    ];

    return (
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            工作流模板
          </Typography>
          <Chip label={`${templates.length} 个`} size="small" />
        </Box>
        
        {templates.map((template) => (
          <Card 
            key={template.id} 
            sx={{ 
              mb: 1.5, 
              p: 1.5,
              cursor: 'pointer',
              border: '1px solid #e5e7eb',
              '&:hover': {
                borderColor: template.color,
                boxShadow: `0 2px 12px ${alpha(template.color, 0.15)}`,
                transform: 'translateY(-1px)',
              },
              transition: 'all 0.2s ease-in-out',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
              <Box
                sx={{
                  width: 24,
                  height: 24,
                  borderRadius: '6px',
                  backgroundColor: template.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                }}
              >
                {template.icon}
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontSize: '13px', fontWeight: 600, color: '#1f2937' }}>
                  {template.name}
                </Typography>
                <Typography sx={{ fontSize: '11px', color: '#6b7280' }}>
                  {template.description}
                </Typography>
              </Box>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Chip 
                label={template.category} 
                size="small" 
                sx={{ 
                  height: 18, 
                  fontSize: '10px',
                  backgroundColor: alpha(template.color, 0.1),
                  color: template.color,
                }}
              />
              <Chip 
                label={`${template.nodes} 节点`} 
                size="small" 
                sx={{ height: 18, fontSize: '10px' }}
              />
            </Box>
          </Card>
        ))}
      </Box>
    );
  };

  // 主面板渲染
  return (
    <Paper
      elevation={0}
      sx={{
        width: 280,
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
      {/* 面板头部 */}
      <Box
        sx={{
          p: 2,
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: 64,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '16px' }}>
          工作流组件
        </Typography>
        
        <IconButton 
          size="small" 
          onClick={onToggleCollapse}
          sx={{
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            '&:hover': {
              backgroundColor: 'rgba(59, 130, 246, 0.2)',
            },
          }}
        >
          <ChevronLeftIcon />
        </IconButton>
      </Box>

      {/* 标签页 */}
      <Tabs
        value={activeTab}
        onChange={(_, newValue) => setActiveTab(newValue)}
        variant="fullWidth"
        sx={{
          borderBottom: '1px solid #e2e8f0',
          '& .MuiTab-root': {
            minHeight: 48,
            fontSize: '12px',
            fontWeight: 500,
            textTransform: 'none',
          },
        }}
      >
        {panelTabs.map((tab) => (
          <Tab
            key={tab.id}
            icon={
              <Badge badgeContent={tab.badge} color="error" max={99}>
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
        {activeTab === 0 && <NodeLibraryTab />}
        {activeTab === 1 && <VariablesTab />}
        {activeTab === 2 && <HistoryTab />}
        {activeTab === 3 && <TemplatesTab />}
      </Box>
    </Paper>
  );
};

export default EnhancedLeftPanel;