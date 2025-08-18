import React, { useState } from 'react';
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

} from '@mui/icons-material';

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
    },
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
  });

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
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
          智能体开发
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreateAgent}
        >
          创建智能体
        </Button>
      </Box>

      <Grid container spacing={3}>
        {agents.map((agent) => (
          <Grid item xs={12} md={6} lg={4} key={agent.id}>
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
                <Typography variant="body2" color="text.secondary">
                  温度: {agent.temperature} | 最大令牌: {agent.maxTokens}
                </Typography>
              </CardContent>
              <Box sx={{ p: 2, pt: 0, display: 'flex', gap: 1 }}>
                <IconButton
                  color="primary"
                  onClick={() => toggleAgentStatus(agent.id)}
                  size="small"
                >
                  {agent.status === 'running' ? <StopIcon /> : <PlayIcon />}
                </IconButton>
                <IconButton
                  color="primary"
                  onClick={() => handleEditAgent(agent)}
                  size="small"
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
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* 创建/编辑智能体对话框 */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingAgent ? '编辑智能体' : '创建智能体'}
        </DialogTitle>
        <DialogContent>
          <Paper sx={{ width: '100%' }}>
            <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
              <Tab label="基本信息" />
              <Tab label="模型配置" />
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
          <Button onClick={() => setOpen(false)}>取消</Button>
          <Button onClick={handleSaveAgent} variant="contained">
            {editingAgent ? '更新' : '创建'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AgentDevelopment;