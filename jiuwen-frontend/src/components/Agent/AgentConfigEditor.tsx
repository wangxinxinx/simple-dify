import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  Paper,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Card,
  CardContent,
  Slider,
  Switch,
  FormControlLabel,
  Chip,
  Divider,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Grid,
  IconButton,
  Tooltip,
  LinearProgress,
} from '@mui/material';
import {
  ExpandMore as ExpandIcon,
  Save as SaveIcon,
  PlayArrow as TestIcon,
  Refresh as ResetIcon,
  Info as InfoIcon,
  SmartToy as BotIcon,
  AccountTree as WorkflowIcon,
  Settings as ConfigIcon,
  Psychology as PromptIcon,
  Add as AddWorkflowIcon,
} from '@mui/icons-material';
import AgentChatTest from '../Chat/AgentChatTest';

interface Agent {
  id: string;
  name: string;
  type: string;
  description: string;
  status: 'running' | 'stopped' | 'draft';
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
  boundWorkflows: string[];
}

interface Workflow {
  id: string;
  name: string;
  description: string;
  nodeCount: number;
  status: 'active' | 'draft';
}

interface AgentConfigEditorProps {
  agent?: Agent | null;
  workflows: Workflow[];
  onSave: (agent: Agent) => void;
  onCancel: () => void;
  isOpen: boolean;
}

const AgentConfigEditor: React.FC<AgentConfigEditorProps> = ({
  agent,
  workflows,
  onSave,
  onCancel,
  isOpen,
}) => {
  const [formData, setFormData] = useState<Partial<Agent>>({
    name: '',
    type: '对话型',
    description: '',
    status: 'draft',
    model: 'gpt-3.5-turbo',
    temperature: 0.7,
    maxTokens: 2048,
    systemPrompt: '',
    boundWorkflows: [],
  });

  const [testAgent, setTestAgent] = useState<Agent | null>(null);
  const [isTestMode, setIsTestMode] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [expandedSections, setExpandedSections] = useState({
    basic: true,
    model: false,
    workflows: false,
    prompt: false,
  });

  // 初始化表单数据
  useEffect(() => {
    if (agent) {
      setFormData(agent);
      setTestAgent({ ...agent, status: 'running' });
    } else {
      const defaultAgent = {
        name: '',
        type: '对话型',
        description: '',
        status: 'draft' as const,
        model: 'gpt-3.5-turbo',
        temperature: 0.7,
        maxTokens: 2048,
        systemPrompt: '',
        boundWorkflows: [],
      };
      setFormData(defaultAgent);
      setTestAgent(null);
    }
  }, [agent]);

  // 实时同步配置到测试智能体
  useEffect(() => {
    if (isTestMode && formData.name?.trim()) {
      setTestAgent({
        id: agent?.id || 'preview',
        name: formData.name || '',
        type: formData.type || '对话型',
        description: formData.description || '',
        status: 'running',
        model: formData.model || 'gpt-3.5-turbo',
        temperature: formData.temperature || 0.7,
        maxTokens: formData.maxTokens || 2048,
        systemPrompt: formData.systemPrompt || '',
        boundWorkflows: formData.boundWorkflows || [],
      });
    }
  }, [formData, isTestMode, agent?.id]);

  const handleFieldChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    setSaveStatus('saving');
    
    // 模拟保存过程
    setTimeout(() => {
      const savedAgent: Agent = {
        id: agent?.id || `agent_${Date.now()}`,
        name: formData.name || '',
        type: formData.type || '对话型',
        description: formData.description || '',
        status: 'running',
        model: formData.model || 'gpt-3.5-turbo',
        temperature: formData.temperature || 0.7,
        maxTokens: formData.maxTokens || 2048,
        systemPrompt: formData.systemPrompt || '',
        boundWorkflows: formData.boundWorkflows || [],
      };
      onSave(savedAgent);
      setSaveStatus('saved');
      
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, 1000);
  };

  const handleStartTest = () => {
    if (formData.name?.trim()) {
      setIsTestMode(true);
      setTestAgent({
        id: agent?.id || 'preview',
        name: formData.name || '',
        type: formData.type || '对话型',
        description: formData.description || '',
        status: 'running',
        model: formData.model || 'gpt-3.5-turbo',
        temperature: formData.temperature || 0.7,
        maxTokens: formData.maxTokens || 2048,
        systemPrompt: formData.systemPrompt || '',
        boundWorkflows: formData.boundWorkflows || [],
      });
    }
  };

  const handleToggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const getAgentTypeDescription = (type: string) => {
    const descriptions = {
      '对话型': '适用于客服、问答、日常交流等场景',
      '分析型': '专门用于数据分析、报告生成、洞察提取',
      '生成型': '擅长内容创作、代码生成、文案写作',
      '工具型': '可以调用工作流和外部工具执行复杂任务',
    };
    return descriptions[type as keyof typeof descriptions] || '';
  };

  const modelOptions = [
    { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo', description: '快速、经济的选择' },
    { value: 'gpt-4', label: 'GPT-4', description: '更强的推理能力' },
    { value: 'gpt-4-turbo', label: 'GPT-4 Turbo', description: '最新的高性能模型' },
    { value: 'claude-3', label: 'Claude-3', description: 'Anthropic的先进模型' },
  ];

  if (!isOpen) return null;

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        bgcolor: 'rgba(0, 0, 0, 0.5)',
        zIndex: 1300,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Paper
        sx={{
          width: '95vw',
          height: '90vh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 3,
          overflow: 'hidden',
        }}
      >
        {/* 头部 */}
        <Box
          sx={{
            background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
            color: 'white',
            p: 3,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <BotIcon sx={{ fontSize: 32 }} />
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                {agent ? '编辑智能体' : '创建智能体'}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {formData.name || '未命名智能体'} - {formData.type}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            {saveStatus === 'saving' && <LinearProgress sx={{ width: 100 }} />}
            <Button
              variant="outlined"
              sx={{ color: 'white', borderColor: 'white' }}
              onClick={onCancel}
            >
              取消
            </Button>
            <Button
              variant="contained"
              sx={{ bgcolor: 'white', color: 'primary.main' }}
              startIcon={<SaveIcon />}
              onClick={handleSave}
                                  disabled={!formData.name?.trim() || saveStatus === 'saving'}
            >
              {saveStatus === 'saving' ? '保存中...' : saveStatus === 'saved' ? '已保存' : '保存'}
            </Button>
          </Box>
        </Box>

        {/* 主要内容区域 */}
        <Box sx={{ flexGrow: 1, display: 'flex', minHeight: 0 }}>
          {/* 左侧配置面板 */}
          <Box sx={{ width: '50%', p: 3, overflow: 'auto', bgcolor: '#f8f9fa' }}>
            <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <ConfigIcon color="primary" />
              智能体配置
            </Typography>

            {/* 基本信息 */}
            <Accordion 
              expanded={expandedSections.basic} 
              onChange={() => handleToggleSection('basic')}
              sx={{ mb: 2 }}
            >
              <AccordionSummary expandIcon={<ExpandIcon />}>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                  基本信息
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="智能体名称"
                      value={formData.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      placeholder="请输入智能体名称"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel>智能体类型</InputLabel>
                      <Select
                        value={formData.type}
                        label="智能体类型"
                        onChange={(e) => handleFieldChange('type', e.target.value)}
                      >
                        <MenuItem value="对话型">对话型</MenuItem>
                        <MenuItem value="分析型">分析型</MenuItem>
                        <MenuItem value="生成型">生成型</MenuItem>
                        <MenuItem value="工具型">工具型</MenuItem>
                      </Select>
                    </FormControl>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                      {getAgentTypeDescription(formData.type || '对话型')}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      label="描述"
                      value={formData.description}
                      onChange={(e) => handleFieldChange('description', e.target.value)}
                      placeholder="请描述智能体的功能和用途"
                    />
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>

            {/* 模型配置 */}
            <Accordion 
              expanded={expandedSections.model} 
              onChange={() => handleToggleSection('model')}
              sx={{ mb: 2 }}
            >
              <AccordionSummary expandIcon={<ExpandIcon />}>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                  模型配置
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel>AI 模型</InputLabel>
                      <Select
                        value={formData.model}
                        label="AI 模型"
                        onChange={(e) => handleFieldChange('model', e.target.value)}
                      >
                        {modelOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            <Box>
                              <Typography variant="body1">{option.label}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                {option.description}
                              </Typography>
                            </Box>
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" gutterBottom>
                      温度: {formData.temperature}
                      <Tooltip title="控制回答的随机性，0为确定性回答，1为更有创造性">
                        <IconButton size="small">
                          <InfoIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Typography>
                    <Slider
                      value={formData.temperature || 0.7}
                      onChange={(_, value) => handleFieldChange('temperature', value)}
                      min={0}
                      max={2}
                      step={0.1}
                      marks={[
                        { value: 0, label: '0' },
                        { value: 1, label: '1' },
                        { value: 2, label: '2' },
                      ]}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      type="number"
                      label="最大令牌数"
                      value={formData.maxTokens || 2048}
                      onChange={(e) => handleFieldChange('maxTokens', parseInt(e.target.value))}
                      inputProps={{ min: 1, max: 8192 }}
                    />
                    <Typography variant="caption" color="text.secondary">
                      控制回答的最大长度，建议1024-4096之间
                    </Typography>
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>

            {/* 工作流绑定 */}
            <Accordion 
              expanded={expandedSections.workflows} 
              onChange={() => handleToggleSection('workflows')}
              sx={{ mb: 2 }}
            >
              <AccordionSummary expandIcon={<ExpandIcon />}>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                  工作流绑定 ({formData.boundWorkflows?.length || 0})
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    绑定工作流后，智能体可以调用这些工作流执行复杂任务
                  </Typography>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<AddWorkflowIcon />}
                    onClick={() => {
                      // 跳转到工作流编辑器创建新工作流
                      const agentName = formData.name || '新智能体';
                      window.open(`/workflows?createNew=true&agentName=${encodeURIComponent(agentName)}&returnTo=agent`, '_blank');
                    }}
                  >
                    创建工作流
                  </Button>
                </Box>
                {workflows.map((workflow) => {
                  const isSelected = formData.boundWorkflows?.includes(workflow.id) || false;
                  return (
                    <Card
                      key={workflow.id}
                      sx={{
                        mb: 1,
                        cursor: 'pointer',
                        border: isSelected ? '2px solid #2196f3' : '1px solid #e0e0e0',
                        backgroundColor: isSelected ? '#e3f2fd' : 'transparent',
                      }}
                      onClick={() => {
                        const currentWorkflows = formData.boundWorkflows || [];
                        const newWorkflows = isSelected
                          ? currentWorkflows.filter(id => id !== workflow.id)
                          : [...currentWorkflows, workflow.id];
                        handleFieldChange('boundWorkflows', newWorkflows);
                      }}
                    >
                      <CardContent sx={{ py: 1.5 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <WorkflowIcon color={isSelected ? 'primary' : 'disabled'} />
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                {workflow.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {workflow.description}
                              </Typography>
                            </Box>
                          </Box>
                          <Box>
                            <Chip
                              label={workflow.status === 'active' ? '活跃' : '草稿'}
                              color={workflow.status === 'active' ? 'success' : 'warning'}
                              size="small"
                            />
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  );
                })}
              </AccordionDetails>
            </Accordion>

            {/* 系统提示词 */}
            <Accordion 
              expanded={expandedSections.prompt} 
              onChange={() => handleToggleSection('prompt')}
              sx={{ mb: 2 }}
            >
              <AccordionSummary expandIcon={<ExpandIcon />}>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                  系统提示词
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    定义智能体的角色、行为和回答风格
                  </Typography>
                </Box>
                <TextField
                  fullWidth
                  multiline
                  rows={8}
                  label="系统提示词"
                  value={formData.systemPrompt}
                  onChange={(e) => handleFieldChange('systemPrompt', e.target.value)}
                  placeholder="例如：你是一个专业的客服助手，请友善、耐心地回答用户的问题..."
                />
                <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Chip
                    label="友善助手"
                    size="small"
                    variant="outlined"
                    onClick={() => handleFieldChange('systemPrompt', '你是一个友善的AI助手，请用温和、礼貌的语气回答用户的问题。')}
                  />
                  <Chip
                    label="专业顾问"
                    size="small"
                    variant="outlined"
                    onClick={() => handleFieldChange('systemPrompt', '你是一个专业的顾问，请基于专业知识为用户提供准确、详细的建议。')}
                  />
                  <Chip
                    label="创意伙伴"
                    size="small"
                    variant="outlined"
                    onClick={() => handleFieldChange('systemPrompt', '你是一个富有创意的伙伴，请用创新的思维帮助用户解决问题。')}
                  />
                </Box>
              </AccordionDetails>
            </Accordion>
          </Box>

          {/* 右侧测试面板 */}
          <Box sx={{ width: '50%', display: 'flex', flexDirection: 'column', borderLeft: '1px solid #e0e0e0' }}>
            <Box sx={{ p: 2, bgcolor: 'white', borderBottom: '1px solid #e0e0e0' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <TestIcon color="primary" />
                  实时测试
                </Typography>
                {!isTestMode ? (
                  <Button
                    variant="contained"
                    startIcon={<TestIcon />}
                    onClick={handleStartTest}
                    disabled={!formData.name?.trim()}
                  >
                    开始测试
                  </Button>
                ) : (
                  <Button
                    variant="outlined"
                    startIcon={<ResetIcon />}
                    onClick={() => setIsTestMode(false)}
                  >
                    停止测试
                  </Button>
                )}
              </Box>
              {!isTestMode && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  配置完基本信息后可开始实时测试
                </Alert>
              )}
            </Box>
            
            <Box sx={{ flexGrow: 1, minHeight: 0 }}>
              {isTestMode && testAgent ? (
                <AgentChatTest
                  agent={testAgent}
                  workflows={workflows}
                  onAgentUpdate={() => {}}
                />
              ) : (
                <Box
                  sx={{
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: '#f8f9fa',
                  }}
                >
                  <Box sx={{ textAlign: 'center' }}>
                    <BotIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary">
                      配置智能体后开始测试
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      实时预览智能体的对话效果
                    </Typography>
                  </Box>
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default AgentConfigEditor;