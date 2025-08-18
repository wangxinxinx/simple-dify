import React, { useState } from 'react';
import {
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Switch,
  FormControlLabel,

  Alert,
  Tab,
  Tabs,
  Paper,
} from '@mui/material';
import {
  Save as SaveIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';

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
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const Settings: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [settings, setSettings] = useState({
    // 模型设置
    defaultModel: 'gpt-3.5-turbo',
    apiKey: '',
    maxTokens: 2048,
    temperature: 0.7,
    
    // 系统设置
    autoSave: true,
    debugMode: false,
    darkMode: false,
    language: 'zh-CN',
    
    // 工作流设置
    maxWorkflowNodes: 50,
    workflowTimeout: 300,
    enableParallelExecution: true,
  });

  const [saveMessage, setSaveMessage] = useState('');

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSave = () => {
    // 这里可以添加保存到后端的逻辑
    console.log('保存设置:', settings);
    setSaveMessage('设置已保存');
    setTimeout(() => setSaveMessage(''), 3000);
  };

  const handleReset = () => {
    // 重置为默认设置
    setSettings({
      defaultModel: 'gpt-3.5-turbo',
      apiKey: '',
      maxTokens: 2048,
      temperature: 0.7,
      autoSave: true,
      debugMode: false,
      darkMode: false,
      language: 'zh-CN',
      maxWorkflowNodes: 50,
      workflowTimeout: 300,
      enableParallelExecution: true,
    });
    setSaveMessage('设置已重置为默认值');
    setTimeout(() => setSaveMessage(''), 3000);
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: '#1976d2' }}>
        系统设置
      </Typography>

      {saveMessage && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {saveMessage}
        </Alert>
      )}

      <Paper sx={{ width: '100%' }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="模型配置" />
          <Tab label="系统设置" />
          <Tab label="工作流设置" />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    默认模型设置
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="默认模型"
                        value={settings.defaultModel}
                        onChange={(e) => handleSettingChange('defaultModel', e.target.value)}
                        select
                        SelectProps={{
                          native: true,
                        }}
                      >
                        <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                        <option value="gpt-4">GPT-4</option>
                        <option value="gpt-4-turbo">GPT-4 Turbo</option>
                        <option value="claude-3">Claude-3</option>
                      </TextField>
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="API 密钥"
                        type="password"
                        value={settings.apiKey}
                        onChange={(e) => handleSettingChange('apiKey', e.target.value)}
                        placeholder="输入您的 API 密钥"
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        label="最大令牌数"
                        type="number"
                        value={settings.maxTokens}
                        onChange={(e) => handleSettingChange('maxTokens', parseInt(e.target.value))}
                        inputProps={{ min: 1, max: 8192 }}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        label="温度"
                        type="number"
                        value={settings.temperature}
                        onChange={(e) => handleSettingChange('temperature', parseFloat(e.target.value))}
                        inputProps={{ min: 0, max: 2, step: 0.1 }}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    界面设置
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={settings.autoSave}
                            onChange={(e) => handleSettingChange('autoSave', e.target.checked)}
                          />
                        }
                        label="自动保存"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={settings.debugMode}
                            onChange={(e) => handleSettingChange('debugMode', e.target.checked)}
                          />
                        }
                        label="调试模式"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={settings.darkMode}
                            onChange={(e) => handleSettingChange('darkMode', e.target.checked)}
                          />
                        }
                        label="深色模式"
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="语言"
                        value={settings.language}
                        onChange={(e) => handleSettingChange('language', e.target.value)}
                        select
                        SelectProps={{
                          native: true,
                        }}
                      >
                        <option value="zh-CN">简体中文</option>
                        <option value="en-US">English</option>
                        <option value="ja-JP">日本語</option>
                      </TextField>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    工作流执行设置
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="最大节点数"
                        type="number"
                        value={settings.maxWorkflowNodes}
                        onChange={(e) => handleSettingChange('maxWorkflowNodes', parseInt(e.target.value))}
                        inputProps={{ min: 1, max: 100 }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="执行超时 (秒)"
                        type="number"
                        value={settings.workflowTimeout}
                        onChange={(e) => handleSettingChange('workflowTimeout', parseInt(e.target.value))}
                        inputProps={{ min: 30, max: 3600 }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={settings.enableParallelExecution}
                            onChange={(e) => handleSettingChange('enableParallelExecution', e.target.checked)}
                          />
                        }
                        label="启用并行执行"
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
      </Paper>

      <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={handleSave}
        >
          保存设置
        </Button>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={handleReset}
        >
          重置为默认
        </Button>
      </Box>
    </Box>
  );
};

export default Settings;