import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  Paper,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Divider,
  Alert,
  Tabs,
  Tab,
} from '@mui/material';
import {
  ExpandMore as ExpandIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Code as CodeIcon,
  Psychology as LLMIcon,
  Quiz as QuestionIcon,
  Storage as KnowledgeIcon,
  Http as HttpIcon,
  CallSplit as IfElseIcon,
  Functions as VariableIcon,
  Transform as TemplateIcon,
} from '@mui/icons-material';
import { Node } from 'reactflow';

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
      {...other}
    >
      {value === index && <Box sx={{ p: 0 }}>{children}</Box>}
    </div>
  );
}

interface DifyNodeConfigProps {
  node: Node | null;
  onConfigChange: (nodeId: string, config: any) => void;
}

const DifyNodeConfig: React.FC<DifyNodeConfigProps> = ({ node, onConfigChange }) => {
  const [tabValue, setTabValue] = useState(0);
  const [config, setConfig] = useState<any>({});

  if (!node) return null;

  const updateConfig = (field: string, value: any) => {
    const newConfig = { ...config, [field]: value };
    setConfig(newConfig);
    onConfigChange(node.id, newConfig);
  };

  const renderStartNodeConfig = () => (
    <Box>
      <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
        输入变量
      </Typography>
      
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            变量列表
          </Typography>
          <Button startIcon={<AddIcon />} size="small" variant="outlined">
            添加变量
          </Button>
        </Box>
        
        {/* 默认变量 */}
        <Paper sx={{ p: 2, mb: 2, bgcolor: '#F8FAFC' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              sys.query
            </Typography>
            <Chip label="string" size="small" color="primary" />
          </Box>
          <Typography variant="caption" color="text.secondary">
            用户输入的查询内容
          </Typography>
        </Paper>

        <Paper sx={{ p: 2, bgcolor: '#F8FAFC' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              sys.files
            </Typography>
            <Chip label="array" size="small" color="secondary" />
          </Box>
          <Typography variant="caption" color="text.secondary">
            用户上传的文件列表
          </Typography>
        </Paper>
      </Box>
    </Box>
  );

  const renderLLMNodeConfig = () => (
    <Box>
      <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)} sx={{ mb: 2 }}>
        <Tab label="模型" />
        <Tab label="提示词" />
        <Tab label="变量" />
      </Tabs>

      <TabPanel value={tabValue} index={0}>
        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
          模型设置
        </Typography>
        
        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel>模型提供商</InputLabel>
          <Select defaultValue="openai" onChange={(e) => updateConfig('provider', e.target.value)}>
            <MenuItem value="openai">OpenAI</MenuItem>
            <MenuItem value="anthropic">Anthropic</MenuItem>
            <MenuItem value="azure">Azure OpenAI</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel>模型</InputLabel>
          <Select defaultValue="gpt-3.5-turbo" onChange={(e) => updateConfig('model', e.target.value)}>
            <MenuItem value="gpt-3.5-turbo">gpt-3.5-turbo</MenuItem>
            <MenuItem value="gpt-4">gpt-4</MenuItem>
            <MenuItem value="gpt-4-turbo">gpt-4-turbo</MenuItem>
          </Select>
        </FormControl>

        <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
          Temperature: {config.temperature || 0.7}
        </Typography>
        <Box sx={{ px: 1, mb: 2 }}>
          <input
            type="range"
            min="0"
            max="2"
            step="0.1"
            value={config.temperature || 0.7}
            onChange={(e) => updateConfig('temperature', parseFloat(e.target.value))}
            style={{ width: '100%' }}
          />
        </Box>

        <TextField
          fullWidth
          type="number"
          label="Max Tokens"
          value={config.maxTokens || 1024}
          onChange={(e) => updateConfig('maxTokens', parseInt(e.target.value))}
          inputProps={{ min: 1, max: 4096 }}
        />
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
          提示词编辑
        </Typography>
        
        <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
          System
        </Typography>
        <TextField
          fullWidth
          multiline
          rows={6}
          placeholder="你是一个有用的AI助手..."
          value={config.systemPrompt || ''}
          onChange={(e) => updateConfig('systemPrompt', e.target.value)}
          sx={{ mb: 2 }}
        />

        <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
          User
        </Typography>
        <TextField
          fullWidth
          multiline
          rows={4}
          placeholder="{{#sys.query#}}"
          value={config.userPrompt || ''}
          onChange={(e) => updateConfig('userPrompt', e.target.value)}
          sx={{ mb: 2 }}
        />

        <Alert severity="info" sx={{ fontSize: '12px' }}>
          使用 {`{{#变量名#}}`} 引用其他节点的输出变量
        </Alert>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
          输出变量
        </Typography>
        
        <Paper sx={{ p: 2, bgcolor: '#F8FAFC' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              text
            </Typography>
            <Chip label="string" size="small" color="primary" />
          </Box>
          <Typography variant="caption" color="text.secondary">
            LLM生成的文本内容
          </Typography>
          <Typography 
            variant="caption" 
            sx={{ 
              display: 'block', 
              mt: 1, 
              fontFamily: 'monospace',
              color: '#6B7280',
              fontSize: '10px',
            }}
          >
            {`{{#${node.id}.text#}}`}
          </Typography>
        </Paper>
      </TabPanel>
    </Box>
  );

  const renderCodeNodeConfig = () => (
    <Box>
      <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
        代码设置
      </Typography>
      
      <FormControl fullWidth sx={{ mb: 2 }}>
        <InputLabel>运行时</InputLabel>
        <Select defaultValue="python3" onChange={(e) => updateConfig('runtime', e.target.value)}>
          <MenuItem value="python3">Python 3</MenuItem>
          <MenuItem value="nodejs">Node.js 18</MenuItem>
        </Select>
      </FormControl>

      <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
        代码
      </Typography>
      <TextField
        fullWidth
        multiline
        rows={12}
        placeholder={`def main(arg1: str) -> dict:
    """
    主函数
    :param arg1: 输入参数
    :return: 输出字典
    """
    result = f"Hello {arg1}"
    return {
        "result": result
    }`}
        value={config.code || ''}
        onChange={(e) => updateConfig('code', e.target.value)}
        sx={{ 
          fontFamily: 'Consolas, Monaco, "Courier New", monospace',
          '& .MuiInputBase-input': {
            fontSize: '13px',
            lineHeight: 1.4,
          }
        }}
      />

      <Typography variant="subtitle2" sx={{ mt: 2, mb: 1, fontWeight: 600 }}>
        输入变量
      </Typography>
      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <Button startIcon={<AddIcon />} size="small" variant="outlined">
          添加变量
        </Button>
      </Box>

      <Paper sx={{ p: 2, bgcolor: '#F8FAFC' }}>
        <Typography variant="caption" color="text.secondary">
          在代码中可以通过参数访问输入变量，返回值将作为节点的输出
        </Typography>
      </Paper>
    </Box>
  );

  const renderHttpNodeConfig = () => (
    <Box>
      <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
        HTTP请求设置
      </Typography>
      
      <FormControl fullWidth sx={{ mb: 2 }}>
        <InputLabel>请求方法</InputLabel>
        <Select defaultValue="GET" onChange={(e) => updateConfig('method', e.target.value)}>
          <MenuItem value="GET">GET</MenuItem>
          <MenuItem value="POST">POST</MenuItem>
          <MenuItem value="PUT">PUT</MenuItem>
          <MenuItem value="DELETE">DELETE</MenuItem>
          <MenuItem value="PATCH">PATCH</MenuItem>
        </Select>
      </FormControl>

      <TextField
        fullWidth
        label="URL"
        placeholder="https://api.example.com/v1/endpoint"
        value={config.url || ''}
        onChange={(e) => updateConfig('url', e.target.value)}
        sx={{ mb: 2 }}
      />

      <Accordion sx={{ mb: 2 }}>
        <AccordionSummary expandIcon={<ExpandIcon />}>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            Headers
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <TextField
            fullWidth
            multiline
            rows={4}
            placeholder={`{
  "Authorization": "Bearer {{#env.API_KEY#}}",
  "Content-Type": "application/json"
}`}
            value={config.headers || ''}
            onChange={(e) => updateConfig('headers', e.target.value)}
            sx={{ fontFamily: 'monospace' }}
          />
        </AccordionDetails>
      </Accordion>

      <Accordion sx={{ mb: 2 }}>
        <AccordionSummary expandIcon={<ExpandIcon />}>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            Body
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <TextField
            fullWidth
            multiline
            rows={6}
            placeholder={`{
  "query": "{{#sys.query#}}",
  "context": "{{#knowledge-retrieval.result#}}"
}`}
            value={config.body || ''}
            onChange={(e) => updateConfig('body', e.target.value)}
            sx={{ fontFamily: 'monospace' }}
          />
        </AccordionDetails>
      </Accordion>

      <FormControlLabel
        control={
          <Switch 
            checked={config.timeout_enabled || false}
            onChange={(e) => updateConfig('timeout_enabled', e.target.checked)}
          />
        }
        label="启用超时设置"
      />
      
      {config.timeout_enabled && (
        <TextField
          fullWidth
          type="number"
          label="超时时间(秒)"
          value={config.timeout || 30}
          onChange={(e) => updateConfig('timeout', parseInt(e.target.value))}
          sx={{ mt: 2 }}
        />
      )}
    </Box>
  );

  const renderIfElseNodeConfig = () => (
    <Box>
      <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
        条件设置
      </Typography>
      
      <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
        IF条件
      </Typography>
      <TextField
        fullWidth
        label="变量"
        placeholder="{{#llm.text#}}"
        value={config.variable || ''}
        onChange={(e) => updateConfig('variable', e.target.value)}
        sx={{ mb: 2 }}
      />

      <FormControl fullWidth sx={{ mb: 2 }}>
        <InputLabel>条件</InputLabel>
        <Select 
          value={config.condition || 'contains'}
          onChange={(e) => updateConfig('condition', e.target.value)}
        >
          <MenuItem value="contains">包含</MenuItem>
          <MenuItem value="not contains">不包含</MenuItem>
          <MenuItem value="is">等于</MenuItem>
          <MenuItem value="is not">不等于</MenuItem>
          <MenuItem value="empty">为空</MenuItem>
          <MenuItem value="not empty">不为空</MenuItem>
        </Select>
      </FormControl>

      <TextField
        fullWidth
        label="比较值"
        placeholder="输入比较值"
        value={config.value || ''}
        onChange={(e) => updateConfig('value', e.target.value)}
        sx={{ mb: 2 }}
      />

      <Divider sx={{ my: 2 }} />

      <Typography variant="body2" sx={{ mb: 2, fontWeight: 500 }}>
        逻辑操作
      </Typography>
      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <Button 
          variant={config.logicalOperator === 'AND' ? 'contained' : 'outlined'}
          size="small"
          onClick={() => updateConfig('logicalOperator', 'AND')}
        >
          AND
        </Button>
        <Button 
          variant={config.logicalOperator === 'OR' ? 'contained' : 'outlined'}
          size="small"
          onClick={() => updateConfig('logicalOperator', 'OR')}
        >
          OR
        </Button>
      </Box>

      <Alert severity="info" sx={{ fontSize: '12px' }}>
        TRUE分支从右上角输出，FALSE分支从右下角输出
      </Alert>
    </Box>
  );

  const renderKnowledgeRetrievalConfig = () => (
    <Box>
      <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
        知识库设置
      </Typography>
      
      <FormControl fullWidth sx={{ mb: 2 }}>
        <InputLabel>知识库</InputLabel>
        <Select defaultValue="" onChange={(e) => updateConfig('dataset', e.target.value)}>
          <MenuItem value="kb-1">产品知识库</MenuItem>
          <MenuItem value="kb-2">技术文档</MenuItem>
          <MenuItem value="kb-3">FAQ知识库</MenuItem>
        </Select>
      </FormControl>

      <TextField
        fullWidth
        label="查询文本"
        placeholder="{{#sys.query#}}"
        value={config.query || ''}
        onChange={(e) => updateConfig('query', e.target.value)}
        sx={{ mb: 2 }}
      />

      <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
        检索设置
      </Typography>
      
      <TextField
        fullWidth
        type="number"
        label="Top K"
        value={config.top_k || 3}
        onChange={(e) => updateConfig('top_k', parseInt(e.target.value))}
        inputProps={{ min: 1, max: 10 }}
        sx={{ mb: 2 }}
      />

      <TextField
        fullWidth
        type="number"
        label="相似度阈值"
        value={config.score_threshold || 0.5}
        onChange={(e) => updateConfig('score_threshold', parseFloat(e.target.value))}
        inputProps={{ min: 0, max: 1, step: 0.1 }}
        sx={{ mb: 2 }}
      />

      <FormControlLabel
        control={
          <Switch 
            checked={config.reranking_enabled || false}
            onChange={(e) => updateConfig('reranking_enabled', e.target.checked)}
          />
        }
        label="启用重排序"
      />
    </Box>
  );

  const renderQuestionClassifierConfig = () => (
    <Box>
      <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
        问题分类设置
      </Typography>
      
      <TextField
        fullWidth
        label="输入变量"
        placeholder="{{#sys.query#}}"
        value={config.query_variable || ''}
        onChange={(e) => updateConfig('query_variable', e.target.value)}
        sx={{ mb: 2 }}
      />

      <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
        分类列表
      </Typography>
      
      <List sx={{ bgcolor: '#F8FAFC', borderRadius: 1, mb: 2 }}>
        {(config.classes || ['产品咨询', '技术支持', '投诉建议']).map((className: string, index: number) => (
          <ListItem key={index} sx={{ py: 1 }}>
            <ListItemText 
              primary={className}
              primaryTypographyProps={{ fontSize: '14px' }}
            />
            <IconButton size="small">
              <DeleteIcon fontSize="small" />
            </IconButton>
          </ListItem>
        ))}
      </List>

      <Button startIcon={<AddIcon />} size="small" variant="outlined" fullWidth>
        添加分类
      </Button>

      <Typography variant="body2" sx={{ mt: 2, mb: 1, fontWeight: 500 }}>
        模型设置
      </Typography>
      <TextField
        fullWidth
        multiline
        rows={4}
        label="分类指令"
        placeholder="请根据用户问题选择最合适的分类..."
        value={config.instruction || ''}
        onChange={(e) => updateConfig('instruction', e.target.value)}
      />
    </Box>
  );

  const renderNodeConfig = () => {
    switch (node.data.type) {
      case 'START':
        return renderStartNodeConfig();
      case 'LLM':
        return renderLLMNodeConfig();
      case 'CODE':
        return renderCodeNodeConfig();
      case 'HTTP_REQUEST':
        return renderHttpNodeConfig();
      case 'IF_ELSE':
        return renderIfElseNodeConfig();
      case 'KNOWLEDGE_RETRIEVAL':
        return renderKnowledgeRetrievalConfig();
      case 'QUESTION_CLASSIFIER':
        return renderQuestionClassifierConfig();
      default:
        return (
          <Box>
            <TextField
              fullWidth
              label="节点标题"
              value={node.data.title || ''}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              multiline
              rows={3}
              label="描述"
              value={node.data.description || ''}
            />
          </Box>
        );
    }
  };

  return (
    <Box sx={{ height: '100%', overflow: 'auto' }}>
      {renderNodeConfig()}
    </Box>
  );
};

export default DifyNodeConfig;