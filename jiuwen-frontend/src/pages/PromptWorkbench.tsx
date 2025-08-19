import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Paper,
  Tabs,
  Tab,
  TextField,
  CircularProgress,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Grid,
  Card,
  CardContent,
  Chip,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Avatar,
  List,
  ListItem,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stepper,
  Step,
  StepLabel,
  StepContent,
} from '@mui/material';
import {
  Replay as RollbackIcon,
  PlayArrow as TestIcon,
  ContentCopy as CopyIcon,
  Close as CloseIcon,
  Send as SendIcon,
  SmartToy as BotIcon,
  Person as PersonIcon,
  BugReport as DebugIcon,
  Clear as ClearIcon
} from '@mui/icons-material';
import Breadcrumb from '../components/Navigation/Breadcrumb';
import PromptToolbar from '../components/Prompt/PromptToolbar';

// 简化的变量结构
interface PromptVariable {
  name: string;
  value: string;
}

// 调试消息结构
interface DebugMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  debugInfo?: {
    model: string;
    temperature: number;
    maxTokens: number;
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    processedPrompt: string;
  };
}

interface PromptData {
  id: string;
  name: string;
  description: string;
  content: string;
  variables: PromptVariable[];
  model: string;
  temperature: number;
  maxTokens: number;
  updatedAt: string;
}

// mock接口
const mockFetchPrompt = (id: string) =>
  new Promise<PromptData>((resolve) =>
    setTimeout(() =>
      resolve({
        id,
        name: '客服问答助手',
        description: '专业的客服问答场景Prompt模板',
        content: `你是一个专业的客服助手。请根据以下信息回答用户问题：

公司名称：{{company_name}}
产品信息：{{product_info}}
用户问题：{{user_question}}

请用友善、专业的语气回答用户的问题。如果无法回答，请礼貌地告知用户联系人工客服。`,
        variables: [
          { name: 'company_name', value: 'ABC公司' },
          { name: 'product_info', value: '智能客服系统' },
          { name: 'user_question', value: '如何使用这个产品？' }
        ],
        model: 'gpt-3.5-turbo',
        temperature: 0.7,
        maxTokens: 2048,
        updatedAt: '2024-06-01 10:00',
      }), 500)
  );

const mockFetchVersions = (id: string) =>
  new Promise<any[]>((resolve) =>
    setTimeout(() =>
      resolve([
        { version: 3, content: '最新版本内容', updatedAt: '2024-06-03 12:00' },
        { version: 2, content: '第二版本内容', updatedAt: '2024-06-02 11:00' },
        { version: 1, content: '初始版本内容', updatedAt: '2024-06-01 10:00' },
      ]), 500)
  );

const mockTestPrompt = (content: string, variables: Record<string, string>) =>
  new Promise<string>((resolve) =>
    setTimeout(() => {
      let processedContent = content;
      Object.entries(variables).forEach(([key, value]) => {
        processedContent = processedContent.replace(new RegExp(`{{${key}}}`, 'g'), value);
      });
      resolve(`【AI回复示例】\n\n${processedContent}\n\n基于以上信息，我很乐意为您提供帮助。请问还有什么其他问题吗？`);
    }, 800)
  );

// 从 Prompt 内容中提取变量名
const extractVariablesFromPrompt = (content: string): string[] => {
  const variableRegex = /\{\{([^}]+)\}\}/g;
  const variables = new Set<string>();
  let match;
  
  while ((match = variableRegex.exec(content)) !== null) {
    const variableName = match[1].trim();
    if (variableName) {
      variables.add(variableName);
    }
  }
  
  return Array.from(variables);
};

const PromptWorkbench: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const debugMessagesEndRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [prompt, setPrompt] = useState<PromptData | null>(null);
  const [editMode, setEditMode] = useState(true); // 默认进入编辑模式
  const [form, setForm] = useState({
    name: '',
    description: '',
    content: '',
    model: 'gpt-3.5-turbo',
    temperature: 0.7,
    maxTokens: 2048
  });
  const [variables, setVariables] = useState<PromptVariable[]>([]);
  const [testVariables, setTestVariables] = useState<Record<string, string>>({});
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string }>({ open: false, message: '' });
  const [versions, setVersions] = useState<any[]>([]);
  // 调试窗口状态
  const [debugMessages, setDebugMessages] = useState<DebugMessage[]>([]);
  const [debugInput, setDebugInput] = useState('');
  const [isDebugTyping, setIsDebugTyping] = useState(false);
  const [debugMode, setDebugMode] = useState(false);
  // 工作栏相关状态
  const [isSubmitted, setIsSubmitted] = useState(true);
  const [lastSavedTime, setLastSavedTime] = useState('');
  // 版本面板状态
  const [versionPanelOpen, setVersionPanelOpen] = useState(false);
  // 提交新版本对话框状态
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [submitActiveStep, setSubmitActiveStep] = useState(0);
  const [versionInfo, setVersionInfo] = useState({
    version: '',
    description: '',
    changelog: ''
  });
  // 自由对比模式状态
  const [freeCompareMode, setFreeCompareMode] = useState(false);
  // 同步滚动的 ref
  const leftPanelRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);

  // 滚动到消息底部
  const scrollToBottom = () => {
    debugMessagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // 当消息更新时自动滚动
  useEffect(() => {
    scrollToBottom();
  }, [debugMessages]);

  useEffect(() => {
    setLoading(true);
    mockFetchPrompt(id!).then((data) => {
      setPrompt(data);
      setForm({
        name: data.name,
        description: data.description,
        content: data.content,
        model: data.model,
        temperature: data.temperature,
        maxTokens: data.maxTokens
      });
      setVariables(data.variables);
      // 初始化测试变量
      const initialTestVars: Record<string, string> = {};
      data.variables.forEach(v => {
        initialTestVars[v.name] = v.value;
      });
      setTestVariables(initialTestVars);
      setLastSavedTime(data.updatedAt);
      setLoading(false);
    });
    mockFetchVersions(id!).then(setVersions);
  }, [id]);

  // 监听 Prompt 内容变化，自动同步变量
  useEffect(() => {
    if (form.content) {
      const extractedVariableNames = extractVariablesFromPrompt(form.content);
      
      // 创建新的变量数组，保持现有变量的值，新变量使用空值
      const newVariables: PromptVariable[] = extractedVariableNames.map(name => {
        const existingVariable = variables.find(v => v.name === name);
        return {
          name,
          value: existingVariable ? existingVariable.value : ''
        };
      });
      
      // 只有当变量发生变化时才更新
      if (JSON.stringify(newVariables) !== JSON.stringify(variables)) {
        setVariables(newVariables);
        
        // 同步更新测试变量
        const newTestVars: Record<string, string> = {};
        newVariables.forEach(v => {
          newTestVars[v.name] = testVariables[v.name] || v.value;
        });
        setTestVariables(newTestVars);
      }
    }
  }, [form.content]); // 只依赖 form.content

  // 监听表单变化，自动更新提交状态
  useEffect(() => {
    if (prompt) {
      const hasChanges = 
        form.name !== prompt.name ||
        form.description !== prompt.description ||
        form.content !== prompt.content ||
        form.model !== prompt.model ||
        form.temperature !== prompt.temperature ||
        form.maxTokens !== prompt.maxTokens ||
        JSON.stringify(variables) !== JSON.stringify(prompt.variables);
      
      if (hasChanges && isSubmitted) {
        setIsSubmitted(false); // 有修改时变为未提交状态
      }
    }
  }, [form, variables, prompt, isSubmitted]);

  // 保留 handleSave 以防其他地方使用，但简化逻辑
  const handleSave = () => {
    if (prompt) {
      const currentTime = new Date().toLocaleString();
      setLastSavedTime(currentTime);
      setSnackbar({ open: true, message: '草稿已保存（mock）' });
    }
  };

  const handleRollback = (version: any) => {
    if (prompt) {
      setPrompt({ ...prompt, content: version.content, updatedAt: version.updatedAt });
      setForm((f) => ({ ...f, content: version.content }));
      setSnackbar({ open: true, message: `已回滚到版本${version.version}（mock）` });
    }
  };

  // 处理调试消息发送
  const handleDebugSend = () => {
    if (debugInput.trim() === '') return;

    const userMessage: DebugMessage = {
      id: Date.now().toString(),
      text: debugInput,
      sender: 'user',
      timestamp: new Date(),
    };

    setDebugMessages(prev => [...prev, userMessage]);
    setDebugInput('');
    setIsDebugTyping(true);

    // 模拟 AI 处理时间
    setTimeout(() => {
      // 处理 Prompt 内容，替换变量
      let processedPrompt = form.content;
      variables.forEach(variable => {
        const regex = new RegExp(`\\{\\{${variable.name}\\}\\}`, 'g');
        processedPrompt = processedPrompt.replace(regex, variable.value || `{{${variable.name}}}`);
      });

      // 生成 AI 回复
      const botResponse = `基于当前 Prompt 配置的回复：

${processedPrompt}

用户输入：${debugInput}

AI 回复：根据上述 Prompt 和用户输入，我会这样回复...`;

      const botMessage: DebugMessage = {
        id: (Date.now() + 1).toString(),
        text: botResponse,
        sender: 'bot',
        timestamp: new Date(),
        debugInfo: debugMode ? {
          model: form.model,
          temperature: form.temperature,
          maxTokens: form.maxTokens,
          promptTokens: Math.floor(Math.random() * 100) + 50,
          completionTokens: Math.floor(Math.random() * 200) + 100,
          totalTokens: Math.floor(Math.random() * 300) + 150,
          processedPrompt: processedPrompt,
        } : undefined,
      };

      setDebugMessages(prev => [...prev, botMessage]);
      setIsDebugTyping(false);
    }, 1000 + Math.random() * 2000);
  };

  // 清空调试对话
  const handleClearDebug = () => {
    setDebugMessages([]);
  };

  // 处理键盘事件
  const handleDebugKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleDebugSend();
    }
  };

  // 只允许更新变量值
  const handleUpdateVariableValue = (index: number, value: string) => {
    const updated = [...variables];
    updated[index] = { ...updated[index], value };
    setVariables(updated);
    
    // 同步更新测试变量
    setTestVariables(prev => ({
      ...prev,
      [updated[index].name]: value
    }));
  };

  // 工作栏功能处理函数
  const handleBackToPromptList = () => {
    navigate('/prompt');
  };

  const handleEnterFreeCompareMode = () => {
    setFreeCompareMode(!freeCompareMode);
  };

  // 同步滚动处理函数
  const handleSyncScroll = (sourcePanel: 'left' | 'right') => {
    return (event: React.UIEvent<HTMLDivElement>) => {
      const source = event.target as HTMLDivElement;
      const target = sourcePanel === 'left' ? rightPanelRef.current : leftPanelRef.current;
      
      if (target && source.scrollTop !== target.scrollTop) {
        target.scrollTop = source.scrollTop;
      }
    };
  };

  const handleViewVersionHistory = () => {
    setVersionPanelOpen(true);
  };

  const handleSubmitNewVersion = () => {
    // 打开提交确认对话框
    setSubmitDialogOpen(true);
    setSubmitActiveStep(0);
    // 重置版本信息
    setVersionInfo({
      version: `v${versions.length + 1}`,
      description: '',
      changelog: ''
    });
  };

  // 实际提交新版本
  const handleConfirmSubmit = () => {
    if (prompt) {
      // 执行保存逻辑
      const currentTime = new Date().toLocaleString();
      const updatedPrompt = {
        ...prompt,
        ...form,
        variables,
        updatedAt: currentTime
      };
      setPrompt(updatedPrompt);
      setLastSavedTime(currentTime);
      setIsSubmitted(true); // 提交后状态变为已提交
      
      // 添加新版本到历史记录
      const newVersion = {
        version: versions.length + 1,
        content: form.content,
        updatedAt: currentTime,
        description: versionInfo.description,
        changelog: versionInfo.changelog
      };
      setVersions(prev => [newVersion, ...prev]);
      
      // 关闭对话框
      setSubmitDialogOpen(false);
      setSubmitActiveStep(0);
      setSnackbar({ open: true, message: '新版本提交成功（mock）' });
    }
  };

  // 处理步骤导航
  const handleNext = () => {
    setSubmitActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setSubmitActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleCloseSubmitDialog = () => {
    setSubmitDialogOpen(false);
    setSubmitActiveStep(0);
  };

  // 简单的文本差异算法
  const generateTextDiff = (oldText: string, newText: string) => {
    const oldLines = oldText.split('\n');
    const newLines = newText.split('\n');
    const diffResult = [];
    
    let oldIndex = 0;
    let newIndex = 0;
    
    while (oldIndex < oldLines.length || newIndex < newLines.length) {
      const oldLine = oldLines[oldIndex];
      const newLine = newLines[newIndex];
      
      if (oldIndex >= oldLines.length) {
        // 只剩新行
        diffResult.push({ type: 'added', content: newLine, newLineNumber: newIndex + 1 });
        newIndex++;
      } else if (newIndex >= newLines.length) {
        // 只剩旧行
        diffResult.push({ type: 'removed', content: oldLine, oldLineNumber: oldIndex + 1 });
        oldIndex++;
      } else if (oldLine === newLine) {
        // 相同行
        diffResult.push({ 
          type: 'unchanged', 
          content: oldLine, 
          oldLineNumber: oldIndex + 1, 
          newLineNumber: newIndex + 1 
        });
        oldIndex++;
        newIndex++;
      } else {
        // 查找下一个匹配的行
        let foundMatch = false;
        
        // 简单策略：检查接下来的几行
        for (let i = 1; i <= Math.min(3, newLines.length - newIndex); i++) {
          if (oldLine === newLines[newIndex + i]) {
            // 新增了几行
            for (let j = 0; j < i; j++) {
              diffResult.push({ 
                type: 'added', 
                content: newLines[newIndex + j], 
                newLineNumber: newIndex + j + 1 
              });
            }
            newIndex += i;
            foundMatch = true;
            break;
          }
        }
        
        if (!foundMatch) {
          for (let i = 1; i <= Math.min(3, oldLines.length - oldIndex); i++) {
            if (newLine === oldLines[oldIndex + i]) {
              // 删除了几行
              for (let j = 0; j < i; j++) {
                diffResult.push({ 
                  type: 'removed', 
                  content: oldLines[oldIndex + j], 
                  oldLineNumber: oldIndex + j + 1 
                });
              }
              oldIndex += i;
              foundMatch = true;
              break;
            }
          }
        }
        
        if (!foundMatch) {
          // 修改的行
          diffResult.push({ type: 'removed', content: oldLine, oldLineNumber: oldIndex + 1 });
          diffResult.push({ type: 'added', content: newLine, newLineNumber: newIndex + 1 });
          oldIndex++;
          newIndex++;
        }
      }
    }
    
    return diffResult;
  };

  // GitHub 风格的差异展示组件
  const renderGitHubStyleDiff = (oldText: string, newText: string) => {
    const diffLines = generateTextDiff(oldText, newText);
    
    return (
      <Box sx={{ 
        border: '1px solid #d1d9e0',
        borderRadius: 1,
        overflow: 'hidden',
        fontFamily: '"SF Mono", Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
        fontSize: '12px',
        lineHeight: '20px'
      }}>
        {/* 差异统计头部 */}
        <Box sx={{ 
          bgcolor: '#f6f8fa',
          px: 2,
          py: 1,
          borderBottom: '1px solid #d1d9e0',
          display: 'flex',
          alignItems: 'center',
          gap: 2
        }}>
          <Typography variant="body2" sx={{ fontWeight: 'bold', fontSize: '14px' }}>
            Prompt 内容对比
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, fontSize: '12px' }}>
            <Chip 
              label={`+${diffLines.filter(line => line.type === 'added').length}`}
              size="small"
              sx={{ 
                bgcolor: '#ccfdf7', 
                color: '#065f46',
                fontSize: '11px',
                height: '20px'
              }}
            />
            <Chip 
              label={`-${diffLines.filter(line => line.type === 'removed').length}`}
              size="small"
              sx={{ 
                bgcolor: '#fef2f2', 
                color: '#dc2626',
                fontSize: '11px',
                height: '20px'
              }}
            />
          </Box>
        </Box>
        
        {/* 差异内容 */}
        <Box sx={{ maxHeight: '400px', overflow: 'auto' }}>
          {diffLines.map((line, index) => (
            <Box
              key={index}
              sx={{
                display: 'flex',
                minHeight: '20px',
                bgcolor: 
                  line.type === 'added' ? '#f0fff4' :
                  line.type === 'removed' ? '#fef2f2' : 
                  'transparent',
                borderLeft: line.type === 'added' ? '3px solid #22c55e' :
                           line.type === 'removed' ? '3px solid #ef4444' :
                           '3px solid transparent',
                '&:hover': {
                  bgcolor: line.type === 'added' ? '#ecfdf5' :
                           line.type === 'removed' ? '#fef2f2' :
                           '#f8fafc'
                }
              }}
            >
              {/* 行号区域 */}
              <Box sx={{ 
                display: 'flex',
                minWidth: '80px',
                bgcolor: line.type === 'added' ? '#dcfce7' :
                         line.type === 'removed' ? '#fee2e2' :
                         '#f6f8fa',
                borderRight: '1px solid #d1d9e0'
              }}>
                {/* 旧行号 */}
                <Box sx={{ 
                  width: '40px', 
                  px: 1, 
                  textAlign: 'right',
                  color: line.type === 'added' ? 'transparent' : '#656d76',
                  userSelect: 'none'
                }}>
                  {line.oldLineNumber || ''}
                </Box>
                {/* 新行号 */}
                <Box sx={{ 
                  width: '40px', 
                  px: 1, 
                  textAlign: 'right',
                  color: line.type === 'removed' ? 'transparent' : '#656d76',
                  borderLeft: '1px solid #d1d9e0',
                  userSelect: 'none'
                }}>
                  {line.newLineNumber || ''}
                </Box>
              </Box>
              
              {/* 差异标记 */}
              <Box sx={{ 
                width: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: line.type === 'added' ? '#22c55e' :
                       line.type === 'removed' ? '#ef4444' :
                       'transparent',
                fontWeight: 'bold',
                userSelect: 'none'
              }}>
                {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ''}
              </Box>
              
              {/* 内容 */}
              <Box sx={{ 
                flex: 1, 
                px: 1,
                whiteSpace: 'pre',
                wordBreak: 'break-all',
                color: '#24292f'
              }}>
                {line.content}
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    );
  };

  // 生成版本差异
  const generateVersionDiff = () => {
    if (!prompt) return [];

    const modules = [];
    
    // 检查 Prompt 内容变化
    if (form.content !== prompt.content) {
      modules.push({
        moduleName: 'Prompt内容',
        changes: [{
          field: 'Prompt内容',
          oldValue: prompt.content,
          newValue: form.content,
          type: 'modified'
        }]
      });
    }

    // 检查变量变化
    const oldVariables = prompt.variables || [];
    const newVariables = variables;
    
    if (JSON.stringify(oldVariables) !== JSON.stringify(newVariables)) {
      const variableChanges = [];
      
      // 检查变量数量变化
      if (oldVariables.length !== newVariables.length) {
        variableChanges.push({
          field: '变量数量',
          oldValue: `${oldVariables.length} 个`,
          newValue: `${newVariables.length} 个`,
          type: 'modified'
        });
      }

      // 检查具体变量变化
      const oldVarNames = oldVariables.map(v => v.name).sort();
      const newVarNames = newVariables.map(v => v.name).sort();
      
      if (JSON.stringify(oldVarNames) !== JSON.stringify(newVarNames)) {
        variableChanges.push({
          field: '变量名称',
          oldValue: oldVarNames.join(', '),
          newValue: newVarNames.join(', '),
          type: 'modified'
        });
      }

      // 检查变量值变化
      newVariables.forEach(newVar => {
        const oldVar = oldVariables.find(v => v.name === newVar.name);
        if (oldVar && oldVar.value !== newVar.value) {
          variableChanges.push({
            field: `变量"${newVar.name}"的值`,
            oldValue: oldVar.value || '(空)',
            newValue: newVar.value || '(空)',
            type: 'modified'
          });
        }
      });

      if (variableChanges.length > 0) {
        modules.push({
          moduleName: '变量定义',
          changes: variableChanges
        });
      }
    }

    // 检查模型配置变化
    const modelChanges = [];
    
    if (form.model !== prompt.model) {
      modelChanges.push({
        field: '模型',
        oldValue: prompt.model,
        newValue: form.model,
        type: 'modified'
      });
    }

    if (form.temperature !== prompt.temperature) {
      modelChanges.push({
        field: '温度',
        oldValue: prompt.temperature.toString(),
        newValue: form.temperature.toString(),
        type: 'modified'
      });
    }

    if (form.maxTokens !== prompt.maxTokens) {
      modelChanges.push({
        field: '最大Token',
        oldValue: prompt.maxTokens.toString(),
        newValue: form.maxTokens.toString(),
        type: 'modified'
      });
    }

    if (modelChanges.length > 0) {
      modules.push({
        moduleName: '模型配置',
        changes: modelChanges
      });
    }

    return modules;
  };

  if (loading) {
    return <Box sx={{ p: 6, textAlign: 'center' }}><CircularProgress /></Box>;
  }

  return (
    <Box sx={{ p: 4 }}>
      {/* 面包屑导航 */}
      <Breadcrumb 
        items={[
          { label: 'Prompt 开发', path: '/prompt' },
          { label: prompt?.name || 'Loading...' }
        ]}
      />

      {/* 工作栏 */}
      <PromptToolbar
        promptName={prompt?.name || 'Loading...'}
        isSubmitted={isSubmitted}
        lastSavedTime={lastSavedTime}
        freeCompareMode={freeCompareMode}
        onBack={handleBackToPromptList}
        onEnterFreeCompareMode={handleEnterFreeCompareMode}
        onViewVersionHistory={handleViewVersionHistory}
        onSubmitNewVersion={handleSubmitNewVersion}
      />



      {/* 主体内容区 */}
      {freeCompareMode ? (
        // 自由对比模式：左右对比布局
        <Grid container spacing={2}>
          {/* 左侧面板 */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ height: 'calc(100vh - 200px)', display: 'flex', flexDirection: 'column' }}>
              {/* 头部 */}
              <Box sx={{ 
                p: 2, 
                borderBottom: '1px solid #e0e0e0',
                bgcolor: '#f8f9fa',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', fontSize: '1rem' }}>
                  Prompt 模版
                </Typography>
                <Chip label="DeepSeek-R1/250528" size="small" variant="outlined" />
              </Box>
              
              {/* 内容区 */}
              <Box 
                ref={leftPanelRef}
                sx={{ flex: 1, overflow: 'auto', p: 2 }}
                onScroll={handleSyncScroll('left')}
              >
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="primary" sx={{ fontWeight: 'bold', mb: 1 }}>
                    ### 角色
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    {prompt?.content?.split('\n').slice(0, 3).join('\n') || '加载中...'}
                  </Typography>
                </Box>
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="primary" sx={{ fontWeight: 'bold', mb: 1 }}>
                    ### 目标
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    根据用户输入的内容进行分析和回复
                  </Typography>
                </Box>
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="primary" sx={{ fontWeight: 'bold', mb: 1 }}>
                    ### 技能
                  </Typography>
                  <Typography variant="body2">
                    1. 理解用户意图并提供准确的回复<br/>
                    2. 保持专业和友善的语气<br/>
                    3. 根据上下文提供相关建议
                  </Typography>
                </Box>
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="primary" sx={{ fontWeight: 'bold', mb: 1 }}>
                    ### 限制
                  </Typography>
                  <Typography variant="body2">
                    - 请勿: -2<br/>
                    1. 不要提供不准确或误导性的信息<br/>
                    2. 不要偏离主题或提供无关内容
                  </Typography>
                </Box>
                
                <Typography variant="body2" color="text.secondary">
                  预览与调试
                </Typography>
              </Box>
            </Paper>
          </Grid>

          {/* 右侧面板 */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ height: 'calc(100vh - 200px)', display: 'flex', flexDirection: 'column' }}>
              {/* 头部 */}
              <Box sx={{ 
                p: 2, 
                borderBottom: '1px solid #e0e0e0',
                bgcolor: '#f8f9fa',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', fontSize: '1rem' }}>
                  Prompt 模版
                </Typography>
                <Chip label="DeepSeek-R1/250528" size="small" variant="outlined" />
              </Box>
              
              {/* 内容区 */}
              <Box 
                ref={rightPanelRef}
                sx={{ flex: 1, overflow: 'auto', p: 2 }}
                onScroll={handleSyncScroll('right')}
              >
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="primary" sx={{ fontWeight: 'bold', mb: 1 }}>
                    ### 角色
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    {form.content?.split('\n').slice(0, 3).join('\n') || '当前编辑内容...'}
                  </Typography>
                </Box>
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="primary" sx={{ fontWeight: 'bold', mb: 1 }}>
                    ### 目标
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    根据用户输入的内容进行分析和回复
                  </Typography>
                </Box>
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="primary" sx={{ fontWeight: 'bold', mb: 1 }}>
                    ### 技能
                  </Typography>
                  <Typography variant="body2">
                    1. 理解用户意图并提供准确的回复<br/>
                    2. 保持专业和友善的语气<br/>
                    3. 根据上下文提供相关建议
                  </Typography>
                </Box>
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="primary" sx={{ fontWeight: 'bold', mb: 1 }}>
                    ### 限制
                  </Typography>
                  <Typography variant="body2">
                    - 请勿: -2<br/>
                    1. 不要提供不准确或误导性的信息<br/>
                    2. 不要偏离主题或提供无关内容
                  </Typography>
                </Box>
                
                <Typography variant="body2" color="text.secondary">
                  预览与调试
                </Typography>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      ) : (
        // 正常模式：三列布局
        <Grid container spacing={3}>
          {/* 左侧编排区 */}
          <Grid item xs={12} md={6} lg={4}>
            <Paper sx={{ p: 3, height: 'calc(100vh - 300px)', overflow: 'auto' }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>编排</Typography>

              {/* Prompt内容编辑 */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1" sx={{ mb: 1 }}>Prompt内容</Typography>
                <TextField
                  value={form.content}
                  onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                  fullWidth
                  multiline
                  minRows={12}
                  disabled={!editMode}
                  placeholder="请输入Prompt内容，使用 {{variable_name}} 格式定义变量"
                  sx={{ mb: 2 }}
                />
              </Box>
            </Paper>
          </Grid>

          {/* 中间高级配置区 */}
          <Grid item xs={12} md={6} lg={4}>
            <Paper sx={{ p: 3, height: 'calc(100vh - 300px)', overflow: 'auto' }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>高级配置</Typography>

              {/* 变量管理 */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2 }}>变量定义</Typography>
                {variables.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                    在 Prompt 中使用 {'{{'} variable_name {'}}'}  格式定义变量
                  </Typography>
                ) : (
                  variables.map((variable, index) => (
                    <Card key={variable.name} sx={{ mb: 2, p: 2 }}>
                      <Grid container spacing={2} alignItems="center">
                        <Grid item xs={4}>
                          <Typography variant="body2" sx={{ fontWeight: 500, color: '#1e293b' }}>
                            {variable.name}
                          </Typography>
                        </Grid>
                        <Grid item xs={8}>
                          <TextField
                            label="变量值"
                            size="small"
                            value={variable.value}
                            onChange={(e) => handleUpdateVariableValue(index, e.target.value)}
                            disabled={!editMode}
                            fullWidth
                            placeholder="请输入变量值"
                          />
                        </Grid>
                      </Grid>
                    </Card>
                  ))
                )}
              </Box>

              {/* 模型配置 */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 'bold' }}>模型配置</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <FormControl fullWidth size="small">
                      <InputLabel>模型</InputLabel>
                      <Select
                        value={form.model}
                        onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))}
                        disabled={!editMode}
                      >
                        <MenuItem value="gpt-3.5-turbo">GPT-3.5 Turbo</MenuItem>
                        <MenuItem value="gpt-4">GPT-4</MenuItem>
                        <MenuItem value="gpt-4-turbo">GPT-4 Turbo</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      label="温度"
                      type="number"
                      size="small"
                      value={form.temperature}
                      onChange={(e) => setForm((f) => ({ ...f, temperature: parseFloat(e.target.value) }))}
                      disabled={!editMode}
                      inputProps={{ min: 0, max: 2, step: 0.1 }}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      label="最大Token"
                      type="number"
                      size="small"
                      value={form.maxTokens}
                      onChange={(e) => setForm((f) => ({ ...f, maxTokens: parseInt(e.target.value) }))}
                      disabled={!editMode}
                      fullWidth
                    />
                  </Grid>
                </Grid>
              </Box>
            </Paper>
          </Grid>

          {/* 右侧预览与调试区 */}
          <Grid item xs={12} md={12} lg={4}>
          <Paper sx={{ height: 'calc(100vh - 300px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* 调试窗口头部 */}
            <Box sx={{ 
              p: 2, 
              borderBottom: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: '#1e293b', width: 32, height: 32 }}>
                  <BotIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', fontSize: '1rem' }}>
                    Prompt 调试
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Chip label={form.model} size="small" variant="outlined" />
                    {variables.length > 0 && (
                      <Chip label={`${variables.length} 变量`} size="small" color="secondary" />
                    )}
                  </Box>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  size="small"
                  variant={debugMode ? "contained" : "outlined"}
                  startIcon={<DebugIcon />}
                  onClick={() => setDebugMode(!debugMode)}
                >
                  调试
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<ClearIcon />}
                  onClick={handleClearDebug}
                >
                  清空
                </Button>
              </Box>
            </Box>

            {/* 消息列表 */}
            <Box sx={{ flexGrow: 1, overflow: 'auto', bgcolor: '#f8f9fa' }}>
              {debugMessages.length === 0 ? (
                <Box sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  flexDirection: 'column',
                  p: 3,
                  textAlign: 'center'
                }}>
                  <BotIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                    开始调试 Prompt
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    输入测试消息，查看基于当前 Prompt 配置的 AI 回复
                  </Typography>
                </Box>
              ) : (
                <List sx={{ p: 1 }}>
                  {debugMessages.map((message) => (
                    <ListItem
                      key={message.id}
                      sx={{
                        display: 'flex',
                        justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start',
                        alignItems: 'flex-start',
                        mb: 1,
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 1,
                          maxWidth: '85%',
                          flexDirection: message.sender === 'user' ? 'row-reverse' : 'row',
                        }}
                      >
                        <Avatar
                          sx={{
                            bgcolor: message.sender === 'user' ? '#1976d2' : '#4caf50',
                            width: 28,
                            height: 28,
                          }}
                        >
                          {message.sender === 'user' ? <PersonIcon sx={{ fontSize: 16 }} /> : <BotIcon sx={{ fontSize: 16 }} />}
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                          <Paper
                            sx={{
                              p: 2,
                              bgcolor: message.sender === 'user' ? '#e3f2fd' : '#ffffff',
                              borderRadius: 2,
                              border: message.sender === 'bot' ? '1px solid #e0e0e0' : 'none',
                            }}
                          >
                            <Typography
                              variant="body2"
                              sx={{
                                whiteSpace: 'pre-wrap',
                                wordBreak: 'break-word',
                                fontSize: '0.875rem',
                              }}
                            >
                              {message.text}
                            </Typography>
                            
                            {/* 调试信息 */}
                            {message.debugInfo && (
                              <Alert severity="info" sx={{ mt: 1, fontSize: '0.75rem' }}>
                                <Typography variant="caption" sx={{ display: 'block', mb: 0.5 }}>
                                  模型: {message.debugInfo.model} | 温度: {message.debugInfo.temperature} | Token: {message.debugInfo.totalTokens}
                                </Typography>
                                <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>
                                  处理后的 Prompt: {message.debugInfo.processedPrompt.substring(0, 100)}...
                                </Typography>
                              </Alert>
                            )}
                          </Paper>
                          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                            {message.timestamp.toLocaleTimeString()}
                          </Typography>
                        </Box>
                      </Box>
                    </ListItem>
                  ))}
                  
                  {/* 正在输入指示器 */}
                  {isDebugTyping && (
                    <ListItem sx={{ justifyContent: 'flex-start' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ bgcolor: '#4caf50', width: 28, height: 28 }}>
                          <BotIcon sx={{ fontSize: 16 }} />
                        </Avatar>
                        <Paper sx={{ p: 2, borderRadius: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>正在思考</Typography>
                            <LinearProgress sx={{ width: 60, height: 2 }} />
                          </Box>
                        </Paper>
                      </Box>
                    </ListItem>
                  )}
                  
                  <div ref={debugMessagesEndRef} />
                </List>
              )}
            </Box>

            {/* 输入区域 */}
            <Box sx={{ p: 2, borderTop: '1px solid #e2e8f0' }}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  fullWidth
                  multiline
                  maxRows={3}
                  placeholder="输入测试消息..."
                  value={debugInput}
                  onChange={(e) => setDebugInput(e.target.value)}
                  onKeyPress={handleDebugKeyPress}
                  variant="outlined"
                  size="small"
                  disabled={isDebugTyping}
                />
                <IconButton
                  color="primary"
                  onClick={handleDebugSend}
                  disabled={debugInput.trim() === '' || isDebugTyping}
                  sx={{ 
                    alignSelf: 'flex-end',
                    bgcolor: 'primary.main',
                    color: 'white',
                    '&:hover': { bgcolor: 'primary.dark' },
                    '&:disabled': { bgcolor: 'grey.300', color: 'grey.500' }
                  }}
                >
                  <SendIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Box>
            </Box>
          </Paper>
          </Grid>
        </Grid>
      )}

      {/* 版本记录面板 */}
      {versionPanelOpen && (
        <Paper
          sx={{
            position: 'fixed',
            top: 0,
            right: 0,
            width: 400,
            height: '100vh',
            zIndex: 1300,
            overflow: 'auto',
            boxShadow: '0 0 20px rgba(0, 0, 0, 0.15)',
            borderLeft: '1px solid #e2e8f0',
          }}
        >
          {/* 面板头部 */}
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between', 
            p: 3,
            borderBottom: '1px solid #e2e8f0',
            position: 'sticky',
            top: 0,
            backgroundColor: 'white',
            zIndex: 1
          }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              版本记录
            </Typography>
            <IconButton
              onClick={() => setVersionPanelOpen(false)}
              size="small"
              sx={{
                color: '#6b7280',
                '&:hover': {
                  backgroundColor: 'rgba(107, 114, 128, 0.1)',
                },
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>

          {/* 版本列表 */}
          <Box sx={{ p: 3 }}>
            {versions.map((version) => (
              <Card key={version.version} sx={{ mb: 2 }}>
                <CardContent sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Chip label={`v${version.version}`} size="small" color="primary" />
                    <Typography variant="caption" color="text.secondary">
                      {version.updatedAt}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ mb: 2, whiteSpace: 'pre-wrap' }}>
                    {version.content}
                  </Typography>
                  <Button
                    size="small"
                    startIcon={<RollbackIcon />}
                    onClick={() => handleRollback(version)}
                    color="warning"
                    variant="outlined"
                  >
                    回滚到此版本
                  </Button>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Paper>
      )}

      {/* 提交新版本确认对话框 */}
      <Dialog
        open={submitDialogOpen}
        onClose={handleCloseSubmitDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          提交新版本
        </DialogTitle>
        <DialogContent>
          <Stepper activeStep={submitActiveStep} orientation="vertical">
            {/* 步骤1: 确认版本差异 */}
            <Step>
              <StepLabel>确认版本差异</StepLabel>
              <StepContent>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  请确认以下变更内容：
                </Typography>
                {(() => {
                  const modules = generateVersionDiff();
                  if (modules.length === 0) {
                    return (
                      <Alert severity="info" sx={{ mb: 2 }}>
                        未检测到任何变更
                      </Alert>
                    );
                  }
                  return (
                    <Box sx={{ mb: 2 }}>
                      {modules.map((module, moduleIndex) => (
                        <Card key={moduleIndex} sx={{ mb: 2 }}>
                          <CardContent sx={{ p: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                              <Chip 
                                label="修改" 
                                size="small" 
                                color="warning" 
                                sx={{ fontSize: '0.7rem' }}
                              />
                              <Typography variant="subtitle2" sx={{ fontWeight: 'bold', color: '#1e293b' }}>
                                {module.moduleName}
                              </Typography>
                            </Box>
                            
                            {module.moduleName === 'Prompt内容' ? (
                              // Prompt内容使用GitHub风格差异展示
                              renderGitHubStyleDiff(module.changes[0].oldValue, module.changes[0].newValue)
                            ) : (
                              // 其他模块按小项目展示
                              <Box>
                                {module.changes.map((change, changeIndex) => (
                                  <Box key={changeIndex} sx={{ mb: 1 }}>
                                    <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                                      <Box component="span" sx={{ fontWeight: 500, color: '#374151' }}>
                                        {change.field}：
                                      </Box>
                                      <Box component="span" sx={{ 
                                        color: '#dc2626', 
                                        textDecoration: 'line-through',
                                        backgroundColor: '#fef2f2',
                                        px: 0.5,
                                        borderRadius: 0.5,
                                        mr: 0.5
                                      }}>
                                        {change.oldValue}
                                      </Box>
                                      <Box component="span" sx={{ mx: 0.5, color: '#6b7280', fontWeight: 'bold' }}>
                                        →
                                      </Box>
                                      <Box component="span" sx={{ 
                                        color: '#16a34a',
                                        backgroundColor: '#f0fdf4',
                                        px: 0.5,
                                        borderRadius: 0.5
                                      }}>
                                        {change.newValue}
                                      </Box>
                                    </Typography>
                                  </Box>
                                ))}
                              </Box>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </Box>
                  );
                })()}
                <Box sx={{ mt: 2 }}>
                  <Button
                    variant="contained"
                    onClick={handleNext}
                    sx={{ mr: 1 }}
                  >
                    下一步
                  </Button>
                  <Button onClick={handleCloseSubmitDialog}>
                    取消
                  </Button>
                </Box>
              </StepContent>
            </Step>

            {/* 步骤2: 确认版本信息 */}
            <Step>
              <StepLabel>确认版本信息</StepLabel>
              <StepContent>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  请填写新版本的相关信息：
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 2 }}>
                  <TextField
                    label="版本号"
                    value={versionInfo.version}
                    onChange={(e) => setVersionInfo(prev => ({ ...prev, version: e.target.value }))}
                    size="small"
                    fullWidth
                  />
                  <TextField
                    label="版本描述"
                    value={versionInfo.description}
                    onChange={(e) => setVersionInfo(prev => ({ ...prev, description: e.target.value }))}
                    size="small"
                    fullWidth
                    placeholder="简要描述本次版本的主要变更..."
                  />
                  <TextField
                    label="更新日志"
                    value={versionInfo.changelog}
                    onChange={(e) => setVersionInfo(prev => ({ ...prev, changelog: e.target.value }))}
                    multiline
                    rows={3}
                    fullWidth
                    placeholder="详细记录本次更新的具体内容..."
                  />
                </Box>
                <Box sx={{ mt: 2 }}>
                  <Button
                    variant="contained"
                    onClick={handleConfirmSubmit}
                    sx={{ mr: 1 }}
                    color="success"
                  >
                    确认提交
                  </Button>
                  <Button onClick={handleBack} sx={{ mr: 1 }}>
                    上一步
                  </Button>
                  <Button onClick={handleCloseSubmitDialog}>
                    取消
                  </Button>
                </Box>
              </StepContent>
            </Step>
          </Stepper>
        </DialogContent>
      </Dialog>

      {/* 遮罩层 */}
      {versionPanelOpen && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            zIndex: 1200,
          }}
          onClick={() => setVersionPanelOpen(false)}
        />
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2000}
        onClose={() => setSnackbar({ open: false, message: '' })}
        message={snackbar.message}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
    </Box>
  );
};

export default PromptWorkbench;
