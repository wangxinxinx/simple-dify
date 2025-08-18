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
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  Divider,
} from '@mui/material';
import {
  Send as SendIcon,
  SmartToy as BotIcon,
  Person as PersonIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  agentName?: string;
}

interface Agent {
  id: string;
  name: string;
  type: string;
  status: 'running' | 'stopped';
}

const ChatTest: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: '你好！我是AI助手，有什么可以帮助您的吗？',
      sender: 'bot',
      timestamp: new Date(),
      agentName: '客服助手',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [selectedAgent, setSelectedAgent] = useState('1');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const agents: Agent[] = [
    { id: '1', name: '客服助手', type: '对话型', status: 'running' },
    { id: '2', name: '文档分析器', type: '分析型', status: 'running' },
    { id: '3', name: '代码生成器', type: '生成型', status: 'stopped' },
  ];

  const activeAgents = agents.filter(agent => agent.status === 'running');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (inputText.trim() === '') return;

    const selectedAgentData = agents.find(agent => agent.id === selectedAgent);
    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');

    // 模拟AI回复
    setTimeout(() => {
      const botResponse = generateBotResponse(inputText, selectedAgentData?.type || '对话型');
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: botResponse,
        sender: 'bot',
        timestamp: new Date(),
        agentName: selectedAgentData?.name,
      };
      setMessages(prev => [...prev, botMessage]);
    }, 1000 + Math.random() * 2000);
  };

  const generateBotResponse = (userInput: string, agentType: string): string => {
    const responses = {
      '对话型': [
        '我理解您的问题，让我来帮助您解决。',
        '这是一个很好的问题！根据我的了解...',
        '感谢您的询问，我建议您可以尝试以下方法...',
        '基于您提供的信息，我认为最佳的解决方案是...',
      ],
      '分析型': [
        '让我分析一下您提供的内容...\n\n根据分析结果，我发现以下几个关键点：\n1. 主要特征\n2. 潜在问题\n3. 改进建议',
        '经过深入分析，我可以为您提供以下洞察：\n• 数据趋势显示...\n• 关键指标表明...\n• 建议采取的行动...',
        '分析完成！以下是详细报告：\n\n📊 数据概览\n🔍 深度分析\n💡 优化建议',
      ],
      '生成型': [
        '基于您的要求，我为您生成了以下内容：\n\n```\n// 这里是生成的代码或内容\nfunction example() {\n  return "Hello World";\n}\n```',
        '我已经根据您的需求创建了相应的内容。请查看以下生成结果：\n\n[生成的内容将在这里显示]',
        '内容生成完成！以下是为您定制的结果：\n\n✨ 创意内容\n📝 详细说明\n🎯 使用建议',
      ],
    };

    const typeResponses = responses[agentType as keyof typeof responses] || responses['对话型'];
    return typeResponses[Math.floor(Math.random() * typeResponses.length)];
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: '1',
        text: '聊天记录已清空。有什么新的问题需要帮助吗？',
        sender: 'bot',
        timestamp: new Date(),
        agentName: agents.find(agent => agent.id === selectedAgent)?.name,
      },
    ]);
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <Box sx={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
          智能体测试
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>选择智能体</InputLabel>
            <Select
              value={selectedAgent}
              label="选择智能体"
              onChange={(e) => setSelectedAgent(e.target.value)}
            >
              {activeAgents.map((agent) => (
                <MenuItem key={agent.id} value={agent.id}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label={agent.type} size="small" color="primary" />
                    {agent.name}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <IconButton onClick={handleClearChat} color="primary">
            <ClearIcon />
          </IconButton>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, flexGrow: 1, minHeight: 0 }}>
        {/* 聊天区域 */}
        <Paper sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* 消息列表 */}
          <Box sx={{ flexGrow: 1, overflow: 'auto', p: 1 }}>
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
                      maxWidth: '70%',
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
                    <Box>
                      <Paper
                        sx={{
                          p: 2,
                          bgcolor: message.sender === 'user' ? '#e3f2fd' : '#f5f5f5',
                          borderRadius: 2,
                        }}
                      >
                        {message.agentName && message.sender === 'bot' && (
                          <Typography variant="caption" color="primary" sx={{ fontWeight: 'bold', mb: 0.5, display: 'block' }}>
                            {message.agentName}
                          </Typography>
                        )}
                        <Typography
                          variant="body1"
                          sx={{
                            whiteSpace: 'pre-wrap',
                            wordBreak: 'break-word',
                          }}
                        >
                          {message.text}
                        </Typography>
                      </Paper>
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                        {message.timestamp.toLocaleTimeString()}
                      </Typography>
                    </Box>
                  </Box>
                </ListItem>
              ))}
              <div ref={messagesEndRef} />
            </List>
          </Box>

          {/* 输入区域 */}
          <Divider />
          <Box sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <TextField
                fullWidth
                multiline
                maxRows={4}
                placeholder="输入您的消息..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={handleKeyPress}
                variant="outlined"
                size="small"
              />
              <IconButton
                color="primary"
                onClick={handleSendMessage}
                disabled={inputText.trim() === ''}
                sx={{ alignSelf: 'flex-end' }}
              >
                <SendIcon />
              </IconButton>
            </Box>
          </Box>
        </Paper>

        {/* 侧边栏信息 */}
        <Box sx={{ width: 280, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                当前智能体
              </Typography>
              {(() => {
                const agent = agents.find(a => a.id === selectedAgent);
                return agent ? (
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                      {agent.name}
                    </Typography>
                    <Chip label={agent.type} size="small" color="primary" sx={{ mt: 1 }} />
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      状态: {agent.status === 'running' ? '运行中' : '已停止'}
                    </Typography>
                  </Box>
                ) : null;
              })()}
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                会话统计
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">总消息数:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                    {messages.length}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">用户消息:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                    {messages.filter(m => m.sender === 'user').length}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">AI回复:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                    {messages.filter(m => m.sender === 'bot').length}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                快捷操作
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  • Enter: 发送消息
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  • Shift+Enter: 换行
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  • 点击清空按钮清除历史
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
};

export default ChatTest;