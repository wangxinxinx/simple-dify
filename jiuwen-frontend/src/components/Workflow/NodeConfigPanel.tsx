import React from 'react';
import {
  Drawer,
  Typography,
  Box,
  IconButton,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Grid,
  Paper,
  Divider,
  Chip,
} from '@mui/material';
import {
  Close as CloseIcon,
  Save as SaveIcon,
  Settings as SettingsIcon,
  SmartToy as AIIcon,
  Code as CodeIcon,
  Http as HttpIcon,
  Storage as DatabaseIcon,
  Transform as TransformIcon,
  Input as InputIcon,
  Output as OutputIcon,
} from '@mui/icons-material';
import { Node } from 'reactflow';

interface NodeConfigPanelProps {
  open: boolean;
  node: Node | null;
  onClose: () => void;
  onSave: (config: any) => void;
}

const NodeConfigPanel: React.FC<NodeConfigPanelProps> = ({
  open,
  node,
  onClose,
  onSave,
}) => {
  const [config, setConfig] = React.useState<any>({});

  React.useEffect(() => {
    if (node) {
      setConfig(node.data.config || {});
    }
  }, [node]);

  const handleConfigChange = (field: string, value: any) => {
    setConfig((prev: any) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = () => {
    onSave(config);
    onClose();
  };

  const getNodeIcon = (nodeType: string) => {
    switch (nodeType) {
      case 'input': return <InputIcon />;
      case 'ai': return <AIIcon />;
      case 'code': return <CodeIcon />;
      case 'http': return <HttpIcon />;
      case 'database': return <DatabaseIcon />;
      case 'transform': return <TransformIcon />;
      case 'output': return <OutputIcon />;
      default: return <SettingsIcon />;
    }
  };

  const getNodeColor = (nodeType: string) => {
    switch (nodeType) {
      case 'input': return '#4caf50';
      case 'ai': return '#2196f3';
      case 'code': return '#ff9800';
      case 'http': return '#9c27b0';
      case 'database': return '#607d8b';
      case 'transform': return '#795548';
      case 'output': return '#f44336';
      default: return '#666';
    }
  };

  const renderConfigFields = () => {
    if (!node) return null;

    const nodeType = node.data.type;

    switch (nodeType) {
      case 'ai':
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>AI 模型</InputLabel>
                <Select
                  value={config.model || 'gpt-3.5-turbo'}
                  label="AI 模型"
                  onChange={(e) => handleConfigChange('model', e.target.value)}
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
                rows={6}
                label="提示词"
                value={config.prompt || ''}
                onChange={(e) => handleConfigChange('prompt', e.target.value)}
                placeholder="请输入AI处理的提示词..."
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="number"
                label="温度"
                value={config.temperature || 0.7}
                onChange={(e) => handleConfigChange('temperature', parseFloat(e.target.value))}
                inputProps={{ min: 0, max: 2, step: 0.1 }}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                type="number"
                label="最大令牌"
                value={config.maxTokens || 2048}
                onChange={(e) => handleConfigChange('maxTokens', parseInt(e.target.value))}
                inputProps={{ min: 1, max: 8192 }}
              />
            </Grid>
          </Grid>
        );

      case 'http':
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>请求方法</InputLabel>
                <Select
                  value={config.method || 'GET'}
                  label="请求方法"
                  onChange={(e) => handleConfigChange('method', e.target.value)}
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
                value={config.url || ''}
                onChange={(e) => handleConfigChange('url', e.target.value)}
                placeholder="https://api.example.com/endpoint"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="请求头 (JSON)"
                value={config.headers || '{\n  "Content-Type": "application/json"\n}'}
                onChange={(e) => handleConfigChange('headers', e.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="请求体 (JSON)"
                value={config.body || '{}'}
                onChange={(e) => handleConfigChange('body', e.target.value)}
              />
            </Grid>
          </Grid>
        );

      case 'code':
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>编程语言</InputLabel>
                <Select
                  value={config.language || 'javascript'}
                  label="编程语言"
                  onChange={(e) => handleConfigChange('language', e.target.value)}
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
                rows={12}
                label="代码"
                value={config.code || '// 在这里编写代码\nfunction process(input) {\n  // 处理输入数据\n  return input;\n}'}
                onChange={(e) => handleConfigChange('code', e.target.value)}
                sx={{ fontFamily: 'monospace' }}
              />
            </Grid>
          </Grid>
        );

      case 'database':
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="数据库连接"
                value={config.connection || ''}
                onChange={(e) => handleConfigChange('connection', e.target.value)}
                placeholder="数据库连接字符串"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={6}
                label="SQL 查询"
                value={config.query || ''}
                onChange={(e) => handleConfigChange('query', e.target.value)}
                placeholder="SELECT * FROM table_name WHERE ..."
                sx={{ fontFamily: 'monospace' }}
              />
            </Grid>
          </Grid>
        );

      case 'transform':
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>转换类型</InputLabel>
                <Select
                  value={config.transformType || 'json'}
                  label="转换类型"
                  onChange={(e) => handleConfigChange('transformType', e.target.value)}
                >
                  <MenuItem value="json">JSON 转换</MenuItem>
                  <MenuItem value="text">文本处理</MenuItem>
                  <MenuItem value="csv">CSV 处理</MenuItem>
                  <MenuItem value="xml">XML 转换</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={8}
                label="转换规则"
                value={config.rules || ''}
                onChange={(e) => handleConfigChange('rules', e.target.value)}
                placeholder="定义数据转换规则..."
              />
            </Grid>
          </Grid>
        );

      default:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="节点名称"
                value={config.name || node.data.label}
                onChange={(e) => handleConfigChange('name', e.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="描述"
                value={config.description || ''}
                onChange={(e) => handleConfigChange('description', e.target.value)}
                placeholder="请描述此节点的功能..."
              />
            </Grid>
          </Grid>
        );
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      sx={{
        '& .MuiDrawer-paper': {
          width: 480,
          boxSizing: 'border-box',
          background: '#FFFFFF',
          borderLeft: '1px solid #E5E7EB',
          boxShadow: '-4px 0 24px rgba(0, 0, 0, 0.05)',
        },
      }}
    >
      {node && (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          {/* 头部 */}
          <Box sx={{ 
            p: 3, 
            borderBottom: '1px solid #F3F4F6',
            background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)',
          }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{
                  width: 48,
                  height: 48,
                  borderRadius: '12px',
                  background: `linear-gradient(135deg, ${getNodeColor(node.data.type)} 0%, ${getNodeColor(node.data.type)}dd 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  boxShadow: `0 4px 12px ${getNodeColor(node.data.type)}30`,
                }}>
                  {getNodeIcon(node.data.type)}
                </Box>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: '600', color: '#1F2937', mb: 0.5 }}>
                    {node.data.label}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    节点配置
                  </Typography>
                </Box>
              </Box>
              <IconButton 
                onClick={onClose} 
                sx={{ 
                  color: '#6B7280',
                  '&:hover': { bgcolor: '#F3F4F6' }
                }}
              >
                <CloseIcon />
              </IconButton>
            </Box>
          </Box>

          {/* 节点类型信息 */}
          <Box sx={{ p: 2, bgcolor: '#f8f9fa' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Chip 
                label={node.data.type} 
                size="small" 
                sx={{ 
                  bgcolor: getNodeColor(node.data.type),
                  color: 'white',
                  fontWeight: 'bold'
                }} 
              />
              <Typography variant="body2" color="text.secondary">
                节点ID: {node.id}
              </Typography>
            </Box>
          </Box>

          <Divider />

          {/* 配置内容 */}
          <Box sx={{ flexGrow: 1, overflow: 'auto', p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: '600', color: '#1F2937' }}>
              配置参数
            </Typography>
            <Box sx={{ 
              '& .MuiTextField-root': { mb: 2 },
              '& .MuiFormControl-root': { mb: 2 },
            }}>
              {renderConfigFields()}
            </Box>
          </Box>

          {/* 底部操作栏 */}
          <Box sx={{ 
            p: 3, 
            borderTop: '1px solid #F3F4F6',
            background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)',
          }}>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button 
                variant="outlined" 
                onClick={onClose}
                sx={{
                  borderColor: '#D1D5DB',
                  color: '#6B7280',
                  '&:hover': { borderColor: '#9CA3AF', bgcolor: '#F9FAFB' }
                }}
              >
                取消
              </Button>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={handleSave}
                sx={{
                  background: `linear-gradient(135deg, ${getNodeColor(node.data.type)} 0%, ${getNodeColor(node.data.type)}dd 100%)`,
                  boxShadow: `0 4px 12px ${getNodeColor(node.data.type)}30`,
                  '&:hover': {
                    boxShadow: `0 6px 16px ${getNodeColor(node.data.type)}40`,
                  }
                }}
              >
                保存配置
              </Button>
            </Box>
          </Box>
        </Box>
      )}
    </Drawer>
  );
};

export default NodeConfigPanel;