import React, { useState } from 'react';
import {
  Box,
  Typography,
  Chip,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Collapse,
  IconButton,
  TextField,
  Button,
  Divider,
} from '@mui/material';
import {
  ExpandMore as ExpandIcon,
  ExpandLess as CollapseIcon,
  Psychology as LLMIcon,
  Input as InputIcon,
  Output as OutputIcon,
  Code as CodeIcon,
  Http as HttpIcon,
  Add as AddIcon,
} from '@mui/icons-material';

interface Variable {
  name: string;
  type: 'string' | 'number' | 'array' | 'object' | 'file';
  nodeId: string;
  nodeName: string;
  path: string;
  description?: string;
}

interface VariableSystemProps {
  nodes: any[];
  onVariableSelect?: (variable: Variable) => void;
}

const DifyVariableSystem: React.FC<VariableSystemProps> = ({ nodes, onVariableSelect }) => {
  const [expandedNodes, setExpandedNodes] = useState<string[]>(['start-1']);
  const [searchTerm, setSearchTerm] = useState('');

  // 根据节点生成可用变量
  const generateVariables = (): Record<string, Variable[]> => {
    const variables: Record<string, Variable[]> = {};
    
    nodes.forEach(node => {
      const nodeVars: Variable[] = [];
      
      switch (node.data.type) {
        case 'START':
          nodeVars.push({
            name: 'query',
            type: 'string',
            nodeId: node.id,
            nodeName: node.data.title || 'Start',
            path: `{{#${node.id}.query#}}`,
            description: '用户输入的查询内容',
          });
          nodeVars.push({
            name: 'files',
            type: 'array',
            nodeId: node.id,
            nodeName: node.data.title || 'Start',
            path: `{{#${node.id}.files#}}`,
            description: '用户上传的文件',
          });
          break;
          
        case 'LLM':
          nodeVars.push({
            name: 'text',
            type: 'string',
            nodeId: node.id,
            nodeName: node.data.title || 'LLM',
            path: `{{#${node.id}.text#}}`,
            description: 'LLM生成的文本内容',
          });
          nodeVars.push({
            name: 'usage',
            type: 'object',
            nodeId: node.id,
            nodeName: node.data.title || 'LLM',
            path: `{{#${node.id}.usage#}}`,
            description: 'Token使用统计',
          });
          break;
          
        case 'CODE':
          nodeVars.push({
            name: 'result',
            type: 'object',
            nodeId: node.id,
            nodeName: node.data.title || 'Code',
            path: `{{#${node.id}.result#}}`,
            description: '代码执行结果',
          });
          break;
          
        case 'HTTP_REQUEST':
          nodeVars.push({
            name: 'body',
            type: 'string',
            nodeId: node.id,
            nodeName: node.data.title || 'HTTP Request',
            path: `{{#${node.id}.body#}}`,
            description: 'HTTP响应体',
          });
          nodeVars.push({
            name: 'status_code',
            type: 'number',
            nodeId: node.id,
            nodeName: node.data.title || 'HTTP Request',
            path: `{{#${node.id}.status_code#}}`,
            description: 'HTTP状态码',
          });
          break;
          
        case 'KNOWLEDGE_RETRIEVAL':
          nodeVars.push({
            name: 'result',
            type: 'array',
            nodeId: node.id,
            nodeName: node.data.title || 'Knowledge Retrieval',
            path: `{{#${node.id}.result#}}`,
            description: '检索到的知识片段',
          });
          break;
      }
      
      if (nodeVars.length > 0) {
        variables[node.id] = nodeVars;
      }
    });
    
    return variables;
  };

  const variables = generateVariables();
  const filteredVariables = Object.entries(variables).filter(([nodeId, vars]) =>
    vars.some(v => 
      v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.nodeName.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const toggleNodeExpansion = (nodeId: string) => {
    setExpandedNodes(prev => 
      prev.includes(nodeId) 
        ? prev.filter(id => id !== nodeId)
        : [...prev, nodeId]
    );
  };

  const getNodeIcon = (nodeType: string) => {
    switch (nodeType) {
      case 'START': return <InputIcon />;
      case 'LLM': return <LLMIcon />;
      case 'CODE': return <CodeIcon />;
      case 'HTTP_REQUEST': return <HttpIcon />;
      default: return <OutputIcon />;
    }
  };

  const getVariableTypeColor = (type: string) => {
    switch (type) {
      case 'string': return '#10B981';
      case 'number': return '#3B82F6';
      case 'array': return '#F59E0B';
      case 'object': return '#8B5CF6';
      case 'file': return '#EF4444';
      default: return '#6B7280';
    }
  };

  return (
    <Paper sx={{ width: 300, height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* 变量面板头部 */}
      <Box sx={{ p: 2, borderBottom: '1px solid #E5E7EB' }}>
        <Typography variant="h6" sx={{ fontWeight: 600, color: '#1F2937', mb: 1 }}>
          Variables
        </Typography>
        <TextField
          fullWidth
          size="small"
          placeholder="搜索变量..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </Box>

      {/* 变量列表 */}
      <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
        {filteredVariables.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              暂无可用变量
            </Typography>
            <Typography variant="caption" color="text.secondary">
              添加节点后将显示其输出变量
            </Typography>
          </Box>
        ) : (
          <List dense>
            {filteredVariables.map(([nodeId, nodeVariables]) => {
              const node = nodes.find(n => n.id === nodeId);
              const isExpanded = expandedNodes.includes(nodeId);
              
              return (
                <Box key={nodeId}>
                  <ListItem
                    button
                    onClick={() => toggleNodeExpansion(nodeId)}
                    sx={{ py: 1 }}
                  >
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      {getNodeIcon(node?.data.type)}
                    </ListItemIcon>
                    <ListItemText
                      primary={node?.data.title || node?.data.type}
                      primaryTypographyProps={{ 
                        fontSize: '14px', 
                        fontWeight: 500,
                        color: '#1F2937',
                      }}
                    />
                    <IconButton size="small">
                      {isExpanded ? <CollapseIcon /> : <ExpandIcon />}
                    </IconButton>
                  </ListItem>
                  
                  <Collapse in={isExpanded}>
                    <Box sx={{ pl: 4, pr: 1 }}>
                      {nodeVariables.map((variable) => (
                        <ListItem
                          key={variable.name}
                          button
                          onClick={() => onVariableSelect?.(variable)}
                          sx={{ 
                            py: 0.5,
                            borderRadius: 1,
                            '&:hover': { bgcolor: '#F3F4F6' },
                          }}
                        >
                          <Box sx={{ width: '100%' }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Typography 
                                variant="body2" 
                                sx={{ fontWeight: 500, color: '#374151' }}
                              >
                                {variable.name}
                              </Typography>
                              <Chip
                                label={variable.type}
                                size="small"
                                sx={{
                                  height: 18,
                                  fontSize: '10px',
                                  bgcolor: `${getVariableTypeColor(variable.type)}15`,
                                  color: getVariableTypeColor(variable.type),
                                }}
                              />
                            </Box>
                            {variable.description && (
                              <Typography 
                                variant="caption" 
                                sx={{ color: '#6B7280', display: 'block', mt: 0.5 }}
                              >
                                {variable.description}
                              </Typography>
                            )}
                            <Typography 
                              variant="caption" 
                              sx={{ 
                                color: '#9CA3AF', 
                                fontFamily: 'monospace',
                                fontSize: '10px',
                                display: 'block',
                                mt: 0.5,
                              }}
                            >
                              {variable.path}
                            </Typography>
                          </Box>
                        </ListItem>
                      ))}
                    </Box>
                  </Collapse>
                  
                  <Divider />
                </Box>
              );
            })}
          </List>
        )}
      </Box>

      {/* 添加自定义变量 */}
      <Box sx={{ p: 2, borderTop: '1px solid #E5E7EB' }}>
        <Button
          fullWidth
          startIcon={<AddIcon />}
          variant="outlined"
          size="small"
        >
          添加变量
        </Button>
      </Box>
    </Paper>
  );
};

export default DifyVariableSystem;