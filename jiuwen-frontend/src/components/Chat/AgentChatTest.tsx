import React, { useState, useRef, useEffect } from 'react';
import {
  Typography,
  Box,
  Paper,
  TextField,
  IconButton,
  List,
  ListItem,
  Avatar,
  Card,
  CardContent,
  Chip,
  Divider,
  Button,
  Alert,
  Collapse,
  LinearProgress,
} from '@mui/material';
import {
  Send as SendIcon,
  SmartToy as BotIcon,
  Person as PersonIcon,
  Clear as ClearIcon,
  PlayArrow as TestIcon,
  BugReport as DebugIcon,
  Visibility as PreviewIcon,
  ExpandMore as ExpandIcon,
  ExpandLess as CollapseIcon,
} from '@mui/icons-material';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  workflowTrace?: WorkflowStep[];
  debugInfo?: any;
}

interface WorkflowStep {
  nodeId: string;
  nodeName: string;
  nodeType: string;
  input: any;
  output: any;
  duration: number;
  status: 'success' | 'error' | 'running';
}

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

interface AgentChatTestProps {
  agent: Agent | null;
  workflows: any[];
  onAgentUpdate?: (agent: Agent) => void;
}

const AgentChatTest: React.FC<AgentChatTestProps> = ({ agent, workflows, onAgentUpdate }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [debugMode, setDebugMode] = useState(false);
  const [expandedTrace, setExpandedTrace] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 初始化欢迎消息
  useEffect(() => {
    if (agent && messages.length === 0) {
      const welcomeMessage: Message = {
        id: 'welcome',
        text: `你好！我是 ${agent.name}。${getAgentDescription(agent.type)}`,
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages([welcomeMessage]);
    }
  }, [agent, messages.length]);

  const getAgentDescription = (type: string) => {
    switch (type) {
      case '对话型':
        return '我可以与您进行自然对话，回答问题并提供帮助。';
      case '分析型':
        return '我专门用于分析和处理数据，可以为您提供深入的洞察。';
      case '生成型':
        return '我可以为您生成各种内容，包括文本、代码等。';
      case '工具型':
        return '我可以调用各种工具和工作流来完成复杂任务。';
      default:
        return '有什么可以帮助您的吗？';
    }
  };

  const simulateWorkflowExecution = (workflowIds: string[]): WorkflowStep[] => {
    const steps: WorkflowStep[] = [];
    
    workflowIds.forEach(workflowId => {
      const workflow = workflows.find(w => w.id === workflowId);
      if (workflow) {
        // 模拟工作流步骤
        steps.push({
          nodeId: 'input_1',
          nodeName: '输入处理',
          nodeType: 'input',
          input: { text: inputText },
          output: { processedText: inputText.trim() },
          duration: 50,
          status: 'success',
        });

        steps.push({
          nodeId: 'ai_1',
          nodeName: 'AI 分析',
          nodeType: 'ai',
          input: { prompt: agent?.systemPrompt, text: inputText },
          output: { analysis: '用户询问已分析完成' },
          duration: 1200,
          status: 'success',
        });

        if (workflow.nodeCount > 6) {
          steps.push({
            nodeId: 'transform_1',
            nodeName: '数据转换',
            nodeType: 'transform',
            input: { rawData: '分析结果' },
            output: { formattedData: '格式化的响应' },
            duration: 200,
            status: 'success',
          });
        }

        steps.push({
          nodeId: 'output_1',
          nodeName: '输出生成',
          nodeType: 'output',
          input: { data: '处理结果' },
          output: { response: '最终回复' },
          duration: 100,
          status: 'success',
        });
      }
    });

    return steps;
  };

  const generateBotResponse = (userInput: string): string => {
    if (!agent) return '请先配置智能体。';

    const responses = {
      '对话型': [
        '我理解您的问题。基于我的配置，我建议您可以尝试以下方法...',
        '根据我的分析，这个问题的关键在于...',
        '让我为您详细解释一下这个概念...',
      ],
      '分析型': [
        `分析完成！根据您的输入"${userInput}"，我发现以下关键信息：\n\n📊 数据特征：主要包含查询意图\n🔍 深度分析：用户关注点集中在...\n💡 建议：基于分析结果，推荐采取...`,
        `经过深入分析，您的问题涉及多个维度：\n• 技术层面：需要考虑...\n• 业务层面：建议关注...\n• 实施层面：可以采用...`,
      ],
      '生成型': [
        `基于您的需求，我为您生成了以下内容：\n\n\`\`\`\n// 示例代码\nfunction handleUserQuery(input) {\n  return processQuery(input);\n}\n\`\`\`\n\n这个解决方案考虑了...`,
        `我已经为您创建了定制化的内容。以下是生成结果：\n\n✨ 创意方案\n📝 详细说明\n🎯 实施建议`,
      ],
      '工具型': [
        agent.boundWorkflows.length > 0 
          ? `正在调用绑定的工作流处理您的请求...\n\n🔧 已启动工作流：${workflows.filter(w => agent.boundWorkflows.includes(w.id)).map(w => w.name).join('、')}\n⚡ 预计处理时间：2-3秒\n\n处理完成！根据工作流执行结果：${userInput.includes('分析') ? '数据分析已完成' : '任务处理成功'}。`
          : '我是一个工具型智能体，但当前没有绑定任何工作流。请先在工作流绑定页面配置相关工作流。',
      ],
    };

    const typeResponses = responses[agent.type as keyof typeof responses] || responses['对话型'];
    return typeResponses[Math.floor(Math.random() * typeResponses.length)];
  };

  const handleSendMessage = () => {
    if (inputText.trim() === '' || !agent) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // 模拟AI处理时间
    setTimeout(() => {
      const botResponse = generateBotResponse(inputText);
      const workflowTrace = agent.boundWorkflows.length > 0 ? simulateWorkflowExecution(agent.boundWorkflows) : undefined;
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: botResponse,
        sender: 'bot',
        timestamp: new Date(),
        workflowTrace,
        debugInfo: debugMode ? {
          model: agent.model,
          temperature: agent.temperature,
          promptTokens: Math.floor(Math.random() * 100) + 50,
          completionTokens: Math.floor(Math.random() * 200) + 100,
          totalTokens: Math.floor(Math.random() * 300) + 150,
        } : undefined,
      };
      
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1000 + Math.random() * 2000);
  };

  const handleClearChat = () => {
    setMessages(agent ? [{
      id: 'welcome',
      text: `聊天记录已清空。我是 ${agent.name}，有什么新的问题需要帮助吗？`,
      sender: 'bot',
      timestamp: new Date(),
    }] : []);
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  const renderWorkflowTrace = (trace: WorkflowStep[], messageId: string) => {
    const isExpanded = expandedTrace === messageId;
    
    return (
      <Box sx={{ mt: 2 }}>
        <Button
          size="small"
          onClick={() => setExpandedTrace(isExpanded ? null : messageId)}
          startIcon={isExpanded ? <CollapseIcon /> : <ExpandIcon />}
          sx={{ mb: 1 }}
        >
          工作流执行轨迹 ({trace.length} 步骤)
        </Button>
        <Collapse in={isExpanded}>
          <Box sx={{ border: '1px solid #e0e0e0', borderRadius: 1, p: 1, bgcolor: '#f8f9fa' }}>
            {trace.map((step, index) => (
              <Box key={step.nodeId} sx={{ mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                  <Chip 
                    label={`${index + 1}`} 
                    size="small" 
                    color="primary" 
                    sx={{ minWidth: 24, height: 20 }}
                  />
                  <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                    {step.nodeName}
                  </Typography>
                  <Chip 
                    label={step.nodeType} 
                    size="small" 
                    variant="outlined"
                    sx={{ fontSize: '0.7rem', height: 18 }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {step.duration}ms
                  </Typography>
                </Box>
                {debugMode && (
                  <Box sx={{ ml: 4, fontSize: '0.75rem', color: 'text.secondary' }}>
                    <Typography variant="caption">
                      输入: {JSON.stringify(step.input).substring(0, 50)}...
                    </Typography>
                    <br />
                    <Typography variant="caption">
                      输出: {JSON.stringify(step.output).substring(0, 50)}...
                    </Typography>
                  </Box>
                )}
              </Box>
            ))}
          </Box>
        </Collapse>
      </Box>
    );
  };

  if (!agent) {
    return (
      <Card sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CardContent sx={{ textAlign: 'center' }}>
          <BotIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            请先配置智能体
          </Typography>
          <Typography variant="body2" color="text.secondary">
            完成智能体配置后即可开始聊天测试
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* 头部工具栏 */}
      <Paper sx={{ p: 2, borderRadius: '12px 12px 0 0' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: '#2196f3' }}>
              <BotIcon />
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                {agent.name}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Chip label={agent.type} size="small" color="primary" />
                <Chip label={agent.model} size="small" variant="outlined" />
                {agent.boundWorkflows.length > 0 && (
                  <Chip 
                    label={`${agent.boundWorkflows.length} 工作流`} 
                    size="small" 
                    color="secondary" 
                  />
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
              调试模式
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<ClearIcon />}
              onClick={handleClearChat}
            >
              清空
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* 消息列表 */}
      <Box sx={{ flexGrow: 1, overflow: 'auto', p: 1, bgcolor: '#f8f9fa' }}>
        <List>
          {messages.map((message) => (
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
                  maxWidth: '80%',
                  flexDirection: message.sender === 'user' ? 'row-reverse' : 'row',
                }}
              >
                <Avatar
                  sx={{
                    bgcolor: message.sender === 'user' ? '#1976d2' : '#4caf50',
                    width: 32,
                    height: 32,
                  }}
                >
                  {message.sender === 'user' ? <PersonIcon /> : <BotIcon />}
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
                      variant="body1"
                      sx={{
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                      }}
                    >
                      {message.text}
                    </Typography>
                    
                    {/* 调试信息 */}
                    {message.debugInfo && (
                      <Alert severity="info" sx={{ mt: 1, fontSize: '0.8rem' }}>
                        <Typography variant="caption">
                          模型: {message.debugInfo.model} | 
                          温度: {agent.temperature} | 
                          令牌: {message.debugInfo.totalTokens}
                        </Typography>
                      </Alert>
                    )}
                    
                    {/* 工作流轨迹 */}
                    {message.workflowTrace && renderWorkflowTrace(message.workflowTrace, message.id)}
                  </Paper>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                    {message.timestamp.toLocaleTimeString()}
                  </Typography>
                </Box>
              </Box>
            </ListItem>
          ))}
          
          {/* 正在输入指示器 */}
          {isTyping && (
            <ListItem sx={{ justifyContent: 'flex-start' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Avatar sx={{ bgcolor: '#4caf50', width: 32, height: 32 }}>
                  <BotIcon />
                </Avatar>
                <Paper sx={{ p: 2, borderRadius: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2">正在思考</Typography>
                    <LinearProgress sx={{ width: 60, height: 2 }} />
                  </Box>
                </Paper>
              </Box>
            </ListItem>
          )}
          
          <div ref={messagesEndRef} />
        </List>
      </Box>

      {/* 输入区域 */}
      <Paper sx={{ p: 2, borderRadius: '0 0 12px 12px', borderTop: '1px solid #e0e0e0' }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            fullWidth
            multiline
            maxRows={3}
            placeholder={`与 ${agent.name} 对话...`}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={handleKeyPress}
            variant="outlined"
            size="small"
            disabled={isTyping}
          />
          <IconButton
            color="primary"
            onClick={handleSendMessage}
            disabled={inputText.trim() === '' || isTyping}
            sx={{ 
              alignSelf: 'flex-end',
              bgcolor: 'primary.main',
              color: 'white',
              '&:hover': { bgcolor: 'primary.dark' },
              '&:disabled': { bgcolor: 'grey.300' }
            }}
          >
            <SendIcon />
          </IconButton>
        </Box>
      </Paper>
    </Box>
  );
};

export default AgentChatTest;