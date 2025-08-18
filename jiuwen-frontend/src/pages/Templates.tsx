import React, { useState } from 'react';
import {
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  Avatar,
  Tab,
  Tabs,
  Paper,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Search as SearchIcon,
  GetApp as DownloadIcon,
  Visibility as PreviewIcon,
  Star as StarIcon,
  SmartToy as AgentIcon,
  AccountTree as WorkflowIcon,
} from '@mui/icons-material';

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  type: 'agent' | 'workflow';
  author: string;
  downloads: number;
  rating: number;
  tags: string[];
  preview?: string;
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
      id={`templates-tabpanel-${index}`}
      aria-labelledby={`templates-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const Templates: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const templates: Template[] = [
    // 智能体模板
    {
      id: '1',
      name: '客服助手',
      description: '专业的客户服务智能体，能够处理常见问题、投诉处理和用户咨询',
      category: '客户服务',
      type: 'agent',
      author: 'Jiuwen Team',
      downloads: 1250,
      rating: 4.8,
      tags: ['客服', '对话', '问答'],
      preview: '系统提示：你是一个专业的客服助手，请友善、耐心地回答用户的问题...',
    },
    {
      id: '2',
      name: '代码审查助手',
      description: '帮助开发者进行代码审查，发现潜在问题并提供改进建议',
      category: '开发工具',
      type: 'agent',
      author: 'DevCommunity',
      downloads: 890,
      rating: 4.6,
      tags: ['代码', '审查', '开发'],
      preview: '系统提示：你是一个经验丰富的代码审查专家，请仔细分析代码质量...',
    },
    {
      id: '3',
      name: '文档总结器',
      description: '快速提取和总结长文档的关键信息',
      category: '文档处理',
      type: 'agent',
      author: 'AI Tools Inc',
      downloads: 2100,
      rating: 4.9,
      tags: ['文档', '总结', '分析'],
      preview: '系统提示：你是一个文档分析专家，擅长提取关键信息并进行总结...',
    },
    // 工作流模板
    {
      id: '4',
      name: '内容审核流程',
      description: '自动化内容审核工作流，包括文本检测、图片识别和人工复审',
      category: '内容管理',
      type: 'workflow',
      author: 'Content Team',
      downloads: 670,
      rating: 4.5,
      tags: ['审核', '自动化', '内容'],
      preview: '工作流包含：文本分析 → 敏感词检测 → 图片识别 → 人工审核 → 发布',
    },
    {
      id: '5',
      name: '数据处理管道',
      description: '完整的数据ETL流程，从数据提取到清洗再到加载',
      category: '数据处理',
      type: 'workflow',
      author: 'Data Science',
      downloads: 1340,
      rating: 4.7,
      tags: ['ETL', '数据', '处理'],
      preview: '工作流包含：数据提取 → 数据清洗 → 数据转换 → 质量检查 → 数据加载',
    },
    {
      id: '6',
      name: '邮件营销自动化',
      description: '自动化邮件营销流程，包括用户分群、邮件生成和发送',
      category: '营销自动化',
      type: 'workflow',
      author: 'Marketing Pro',
      downloads: 920,
      rating: 4.4,
      tags: ['邮件', '营销', '自动化'],
      preview: '工作流包含：用户分群 → 内容生成 → 邮件发送 → 效果跟踪 → 优化调整',
    },
  ];

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesTab = tabValue === 0 || 
                      (tabValue === 1 && template.type === 'agent') ||
                      (tabValue === 2 && template.type === 'workflow');
    
    return matchesSearch && matchesTab;
  });

  const handleUseTemplate = (template: Template) => {
    console.log('使用模板:', template);
    // 这里可以添加使用模板的逻辑
    alert(`开始使用模板: ${template.name}`);
  };

  const handlePreview = (template: Template) => {
    setSelectedTemplate(template);
    setPreviewOpen(true);
  };

  const renderTemplateCard = (template: Template) => (
    <Grid item xs={12} sm={6} md={4} key={template.id}>
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flexGrow: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Avatar sx={{ bgcolor: template.type === 'agent' ? '#2196f3' : '#4caf50', mr: 1 }}>
              {template.type === 'agent' ? <AgentIcon /> : <WorkflowIcon />}
            </Avatar>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                {template.name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                by {template.author}
              </Typography>
            </Box>
          </Box>
          
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {template.description}
          </Typography>
          
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
            {template.tags.map((tag) => (
              <Chip key={tag} label={tag} size="small" variant="outlined" />
            ))}
          </Box>
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <StarIcon sx={{ color: '#ffc107', fontSize: 16 }} />
              <Typography variant="body2">{template.rating}</Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              {template.downloads} 下载
            </Typography>
          </Box>
        </CardContent>
        
        <CardActions>
          <Button
            size="small"
            startIcon={<PreviewIcon />}
            onClick={() => handlePreview(template)}
          >
            预览
          </Button>
          <Button
            size="small"
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={() => handleUseTemplate(template)}
          >
            使用
          </Button>
        </CardActions>
      </Card>
    </Grid>
  );

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: '#1976d2' }}>
        模板中心
      </Typography>
      
      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          placeholder="搜索模板..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{ maxWidth: 400 }}
        />
      </Box>

      <Paper sx={{ width: '100%' }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="全部" />
          <Tab label="智能体模板" />
          <Tab label="工作流模板" />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            {filteredTemplates.map(renderTemplateCard)}
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Grid container spacing={3}>
            {filteredTemplates.filter(t => t.type === 'agent').map(renderTemplateCard)}
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Grid container spacing={3}>
            {filteredTemplates.filter(t => t.type === 'workflow').map(renderTemplateCard)}
          </Grid>
        </TabPanel>
      </Paper>

      {/* 预览对话框 */}
      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {selectedTemplate?.name} - 预览
        </DialogTitle>
        <DialogContent>
          {selectedTemplate && (
            <Box>
              <Typography variant="h6" gutterBottom>
                描述
              </Typography>
              <Typography variant="body1" paragraph>
                {selectedTemplate.description}
              </Typography>
              
              <Typography variant="h6" gutterBottom>
                分类
              </Typography>
              <Typography variant="body1" paragraph>
                {selectedTemplate.category}
              </Typography>
              
              <Typography variant="h6" gutterBottom>
                标签
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                {selectedTemplate.tags.map((tag) => (
                  <Chip key={tag} label={tag} size="small" color="primary" />
                ))}
              </Box>
              
              {selectedTemplate.preview && (
                <>
                  <Typography variant="h6" gutterBottom>
                    预览内容
                  </Typography>
                  <Paper sx={{ p: 2, bgcolor: '#f5f5f5' }}>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                      {selectedTemplate.preview}
                    </Typography>
                  </Paper>
                </>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewOpen(false)}>
            关闭
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              if (selectedTemplate) {
                handleUseTemplate(selectedTemplate);
                setPreviewOpen(false);
              }
            }}
          >
            使用此模板
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Templates;