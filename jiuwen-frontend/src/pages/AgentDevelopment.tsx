import React, { useState, useEffect } from 'react';
import {
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tab,
  Tabs,
  Paper,
  IconButton,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  PlayArrow as PlayIcon,
  Stop as StopIcon,
  AccountTree,
  Add as AddWorkflowIcon,
  Launch as LaunchIcon,
  Chat as TestIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import AgentChatTest from '../components/Chat/AgentChatTest';
import AgentConfigEditor from '../components/Agent/AgentConfigEditor';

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

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const AgentDevelopment: React.FC = () => {
  const navigate = useNavigate();
  const [selectedAgentForChat, setSelectedAgentForChat] = useState<Agent | null>(null);
  const [agents, setAgents] = useState<Agent[]>([
    {
      id: '1',
      name: '客服助手',
      type: '对话型',
      description: '专业的客户服务智能助手，能够回答常见问题并提供帮助',
      status: 'running',
      model: 'gpt-3.5-turbo',
      temperature: 0.7,
      maxTokens: 2048,
      systemPrompt: '你是一个专业的客服助手，请友善地回答用户的问题。',
      boundWorkflows: ['workflow-1'],
    },
    {
      id: '2',
      name: '文档分析器',
      type: '分析型',
      description: '能够分析和总结各种文档内容的智能助手',
      status: 'stopped',
      model: 'gpt-4',
      temperature: 0.3,
      maxTokens: 4096,
      systemPrompt: '你是一个文档分析专家，请仔细分析用户提供的文档内容。',
      boundWorkflows: ['workflow-2', 'workflow-3'],
    },
  ]);

  const [workflows] = useState<Workflow[]>([
    { id: 'workflow-1', name: '客服处理流程', description: '自动化客服问题处理', nodeCount: 6, status: 'active' },
    { id: 'workflow-2', name: '文档分析流程', description: '文档内容分析和总结', nodeCount: 8, status: 'active' },
    { id: 'workflow-3', name: '数据处理管道', description: '数据清洗和转换', nodeCount: 12, status: 'draft' },
    { id: 'workflow-4', name: '邮件自动化', description: '邮件发送和跟踪', nodeCount: 5, status: 'active' },
  ]);

  const [open, setOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const [formData, setFormData] = useState<Partial<Agent>>({
    name: '',
    type: '对话型',
    description: '',
    model: 'gpt-3.5-turbo',
    temperature: 0.7,
    maxTokens: 2048,
    systemPrompt: '',
    boundWorkflows: [],
  });

  // 监听创建事件
  useEffect(() => {
    const handleCreateEvent = (event: CustomEvent) => {
      if (event.detail.type === 'agent') {
        handleCreateAgent();
      }
    };

    window.addEventListener('openCreateDialog', handleCreateEvent);
    return () => {
      window.removeEventListener('openCreateDialog', handleCreateEvent);
    };
  }, []);

  const handleCreateAgent = () => {
    setEditingAgent(null);
    setFormData({
      name: '',
      type: '对话型',
      description: '',
      model: 'gpt-3.5-turbo',
      temperature: 0.7,
      maxTokens: 2048,
      systemPrompt: '',
      boundWorkflows: [],
    });
    setOpen(true);
  };

  const handleEditAgent = (agent: Agent) => {
    setEditingAgent(agent);
    setFormData(agent);
    setOpen(true);
  };

  const handleSaveAgent = () => {
    if (editingAgent) {
      setAgents(agents.map(agent => 
        agent.id === editingAgent.id 
          ? { ...agent, ...formData } as Agent
          : agent
      ));
    } else {
      const newAgent: Agent = {
        ...formData as Agent,
        id: Date.now().toString(),
        status: 'draft',
      };
      setAgents([...agents, newAgent]);
    }
    setOpen(false);
  };

  const handleDeleteAgent = (id: string) => {
    setAgents(agents.filter(agent => agent.id !== id));
  };

  const toggleAgentStatus = (id: string) => {
    setAgents(agents.map(agent => 
      agent.id === id 
        ? { ...agent, status: agent.status === 'running' ? 'stopped' : 'running' as 'running' | 'stopped' }
        : agent
    ));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'success';
      case 'stopped': return 'error';
      case 'draft': return 'default';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'running': return '运行中';
      case 'stopped': return '已停止';
      case 'draft': return '草稿';
      default: return '未知';
    }
  };

  return (
    <Box sx={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      {/* 页面头部 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, color: '#1e293b', letterSpacing: '-0.02em' }}>
          智能体开发与测试
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreateAgent}
          sx={{
            background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
            color: 'white',
            fontWeight: 600,
            borderRadius: '8px',
            textTransform: 'none',
            '&:hover': {
              background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
              boxShadow: '0 4px 12px rgba(30, 41, 59, 0.3)',
            },
          }}
        >
          创建智能体
        </Button>
      </Box>

      {/* 主要内容区域 - 左右分栏 */}
      <Box sx={{ flexGrow: 1, display: 'flex', gap: 3, minHeight: 0 }}>
        {/* 左侧：智能体列表 */}
        <Box sx={{ width: '50%', display: 'flex', flexDirection: 'column' }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
            智能体列表
          </Typography>
          <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
            <Grid container spacing={2}>
              {agents.map((agent) => (
                <Grid item xs={12} key={agent.id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {agent.name}
                  </Typography>
                  <Chip
                    label={getStatusText(agent.status)}
                    color={getStatusColor(agent.status) as any}
                    size="small"
                  />
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  类型: {agent.type}
                </Typography>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  {agent.description}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  模型: {agent.model}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  温度: {agent.temperature} | 最大令牌: {agent.maxTokens}
                </Typography>
                {agent.boundWorkflows && agent.boundWorkflows.length > 0 && (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ mr: 1, alignSelf: 'center' }}>
                      绑定工作流:
                    </Typography>
                    {agent.boundWorkflows.map(workflowId => {
                      const workflow = workflows.find(w => w.id === workflowId);
                      return workflow ? (
                        <Chip
                          key={workflowId}
                          label={workflow.name}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: '0.7rem', height: 20 }}
                        />
                      ) : null;
                    })}
                  </Box>
                )}
              </CardContent>
              <Box sx={{ p: 2, pt: 0, display: 'flex', gap: 1, justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <IconButton
                    onClick={() => toggleAgentStatus(agent.id)}
                    size="small"
                    sx={{
                      color: agent.status === 'running' ? '#dc2626' : '#059669',
                      '&:hover': {
                        backgroundColor: agent.status === 'running' ? 'rgba(220, 38, 38, 0.08)' : 'rgba(5, 150, 105, 0.08)',
                      },
                    }}
                  >
                    {agent.status === 'running' ? <StopIcon /> : <PlayIcon />}
                  </IconButton>
                  <IconButton
                    onClick={() => handleEditAgent(agent)}
                    size="small"
                    sx={{
                      color: '#1e293b',
                      '&:hover': {
                        backgroundColor: 'rgba(30, 41, 59, 0.08)',
                      },
                    }}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    color="error"
                    onClick={() => handleDeleteAgent(agent.id)}
                    size="small"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
                <Button
                  size="small"
                  variant={selectedAgentForChat?.id === agent.id ? "contained" : "outlined"}
                  onClick={() => setSelectedAgentForChat(agent)}
                  startIcon={<TestIcon />}
                  disabled={agent.status !== 'running'}
                  sx={{
                    ...(selectedAgentForChat?.id === agent.id ? {
                      background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
                      color: 'white',
                      borderColor: '#1e293b',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                      },
                    } : {
                      borderColor: '#e2e8f0',
                      color: '#334155',
                      '&:hover': {
                        borderColor: '#1e293b',
                        backgroundColor: 'rgba(30, 41, 59, 0.04)',
                      },
                    }),
                    textTransform: 'none',
                    fontWeight: 500,
                  }}
                >
                  {selectedAgentForChat?.id === agent.id ? '测试中' : '测试'}
                </Button>
              </Box>
            </Card>
          </Grid>
              ))}
            </Grid>
          </Box>
        </Box>

        {/* 右侧：聊天测试区域 */}
        <Box sx={{ width: '50%', display: 'flex', flexDirection: 'column' }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
            聊天测试
          </Typography>
          <Box sx={{ flexGrow: 1, minHeight: 0 }}>
            <AgentChatTest 
              agent={selectedAgentForChat} 
              workflows={workflows}
              onAgentUpdate={(updatedAgent) => {
                setAgents(agents.map(a => a.id === updatedAgent.id ? updatedAgent : a));
              }}
            />
          </Box>
        </Box>
      </Box>

      {/* 创建/编辑智能体配置编辑器 */}
      <AgentConfigEditor
        agent={editingAgent}
        workflows={workflows}
        isOpen={open}
        onSave={(savedAgent) => {
          if (editingAgent) {
            setAgents(agents.map(agent => 
              agent.id === editingAgent.id ? savedAgent : agent
            ));
          } else {
            setAgents([...agents, savedAgent]);
          }
          setOpen(false);
        }}
        onCancel={() => setOpen(false)}
      />

      {/* 原来的对话框保留作为备用 */}
      <Dialog open={false} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingAgent ? '编辑智能体' : '创建智能体'}
        </DialogTitle>
        <DialogContent>
          <Paper sx={{ width: '100%' }}>
            <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
              <Tab label="基本信息" />
              <Tab label="模型配置" />
              <Tab label="工作流绑定" />
              <Tab label="系统提示" />
            </Tabs>
            
            <TabPanel value={tabValue} index={0}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="智能体名称"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>智能体类型</InputLabel>
                    <Select
                      value={formData.type}
                      label="智能体类型"
                      onChange={(e) => setFormData({...formData, type: e.target.value})}
                    >
                      <MenuItem value="对话型">对话型</MenuItem>
                      <MenuItem value="分析型">分析型</MenuItem>
                      <MenuItem value="生成型">生成型</MenuItem>
                      <MenuItem value="工具型">工具型</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="描述"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                  />
                </Grid>
              </Grid>
            </TabPanel>
            
            <TabPanel value={tabValue} index={1}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>模型</InputLabel>
                    <Select
                      value={formData.model}
                      label="模型"
                      onChange={(e) => setFormData({...formData, model: e.target.value})}
                    >
                      <MenuItem value="gpt-3.5-turbo">GPT-3.5 Turbo</MenuItem>
                      <MenuItem value="gpt-4">GPT-4</MenuItem>
                      <MenuItem value="gpt-4-turbo">GPT-4 Turbo</MenuItem>
                      <MenuItem value="claude-3">Claude-3</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="温度"
                    value={formData.temperature}
                    onChange={(e) => setFormData({...formData, temperature: parseFloat(e.target.value)})}
                    inputProps={{ min: 0, max: 2, step: 0.1 }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="最大令牌数"
                    value={formData.maxTokens}
                    onChange={(e) => setFormData({...formData, maxTokens: parseInt(e.target.value)})}
                    inputProps={{ min: 1, max: 8192 }}
                  />
                </Grid>
              </Grid>
            </TabPanel>
            
            <TabPanel value={tabValue} index={2}>
              <Typography variant="h6" gutterBottom>
                绑定工作流
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  选择要绑定到此智能体的工作流，智能体可以调用这些工作流来执行复杂任务
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<AddWorkflowIcon />}
                  size="small"
                  onClick={() => {
                    // 跳转到工作流编辑器并传递agent信息
                    const agentName = formData.name || editingAgent?.name || '新智能体';
                    navigate('/workflows', { 
                      state: { 
                        createNew: true, 
                        agentId: editingAgent?.id,
                        agentName: agentName,
                        autoBindToAgent: true
                      } 
                    });
                  }}
                  sx={{ 
                    whiteSpace: 'nowrap',
                    borderColor: '#e2e8f0',
                    color: '#334155',
                    '&:hover': {
                      borderColor: '#1e293b',
                      backgroundColor: 'rgba(30, 41, 59, 0.04)',
                    },
                  }}
                >
                  新建工作流
                </Button>
              </Box>
              <Grid container spacing={2}>
                {workflows.map((workflow) => {
                  const isSelected = formData.boundWorkflows?.includes(workflow.id) || false;
                  return (
                    <Grid item xs={12} key={workflow.id}>
                      <Card
                        sx={{
                          cursor: 'pointer',
                          border: isSelected ? '2px solid #2196f3' : '2px solid transparent',
                          backgroundColor: isSelected ? '#e3f2fd' : 'transparent',
                          '&:hover': {
                            backgroundColor: isSelected ? '#e3f2fd' : '#f5f5f5',
                          },
                        }}
                        onClick={() => {
                          const currentWorkflows = formData.boundWorkflows || [];
                          const newWorkflows = isSelected
                            ? currentWorkflows.filter(id => id !== workflow.id)
                            : [...currentWorkflows, workflow.id];
                          setFormData({...formData, boundWorkflows: newWorkflows});
                        }}
                      >
                        <CardContent sx={{ py: 2 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <Box
                                sx={{
                                  width: 40,
                                  height: 40,
                                  borderRadius: '50%',
                                  backgroundColor: workflow.status === 'active' ? '#059669' : '#d97706',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  color: 'white',
                                }}
                              >
                                <AccountTree />
                              </Box>
                              <Box>
                                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                                  {workflow.name}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  {workflow.description}
                                </Typography>
                              </Box>
                            </Box>
                            <Box sx={{ textAlign: 'right' }}>
                              <Chip
                                label={workflow.status === 'active' ? '活跃' : '草稿'}
                                size="small"
                                sx={{ 
                                  mb: 0.5,
                                  backgroundColor: workflow.status === 'active' ? '#059669' : '#d97706',
                                  color: 'white',
                                  fontWeight: 500,
                                }}
                              />
                              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                {workflow.nodeCount} 个节点
                              </Typography>
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            </TabPanel>
            
            <TabPanel value={tabValue} index={3}>
              <TextField
                fullWidth
                multiline
                rows={8}
                label="系统提示词"
                value={formData.systemPrompt}
                onChange={(e) => setFormData({...formData, systemPrompt: e.target.value})}
                placeholder="请输入系统提示词，定义智能体的行为和角色..."
              />
            </TabPanel>
          </Paper>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setOpen(false)}
            sx={{
              color: '#64748b',
              '&:hover': {
                backgroundColor: 'rgba(100, 116, 139, 0.08)',
              },
            }}
          >
            取消
          </Button>
          <Button 
            onClick={handleSaveAgent} 
            variant="contained"
            sx={{
              background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
              color: 'white',
              fontWeight: 600,
              textTransform: 'none',
              '&:hover': {
                background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
              },
            }}
          >
            {editingAgent ? '更新' : '创建'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AgentDevelopment;