import { useCallback, useState } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  ReactFlowProvider
} from 'reactflow';
import 'reactflow/dist/style.css';

import { useReactFlow } from '../hooks/useReactFlow';
import { useWorkflowValidation } from '../hooks/useWorkflowValidation';
import { workflowSimulator } from '../services/workflowSimulator';
import ComponentPalette from './ComponentPalette';
import ConfigurationPanel from './ConfigurationPanel';
import ValidationPanel from './ValidationPanel';
import InputNode from './nodes/InputNode';
import LLMNode from './nodes/LLMNode';
import OutputNode from './nodes/OutputNode';
import KnowledgeNode from './nodes/KnowledgeNode';
import WebSearchNode from './nodes/WebSearchNode';

import arrowBackIcon from '../assets/arrow-back-icon.svg';
import fullscreenIcon from '../assets/fullscreen-icon.svg';
import deleteIcon from '../assets/delete-icon.svg';
import validateIcon from '../assets/open-outline-icon.svg';
import './Editor.css';

const nodeTypes = {
  input: InputNode,
  llm: LLMNode,
  output: OutputNode,
  knowledge: KnowledgeNode,
  websearch: WebSearchNode
};

function Editor({ stack, onBack, onStartChat }) {
  // FIXED: Initial nodes with proper editable configuration
  const initialNodes = [
    {
      id: 'input-1',
      type: 'input',
      position: { x: 120, y: 240 },
      data: { 
        query: '', 
        name: 'User Input',
        onChange: () => {} 
      }
    },
    {
      id: 'llm-1',
      type: 'llm',
      position: { x: 360, y: 240 },
      data: { 
        model: 'gpt-3.5-turbo', 
        temperature: 0.7, 
        name: 'LLM',
        systemPrompt: '',
        onChange: () => {} 
      }
    },
    {
      id: 'output-1',
      type: 'output',
      position: { x: 620, y: 240 },
      data: { 
        outputText: '', 
        name: 'Output',
        displayType: 'text',
        onChange: () => {} 
      }
    }
  ];

  const initialEdges = [
    { id: 'input-1-llm-1', source: 'input-1', target: 'llm-1', type: 'bezier' },
    { id: 'llm-1-output-1', source: 'llm-1', target: 'output-1', type: 'bezier' }
  ];

  const {
    nodes,
    edges,
    selectedNode,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onNodeClick,
    addNode,
    deleteNode,
    setSelectedNode
  } = useReactFlow(initialNodes, initialEdges);

  const { validateWorkflow, getExecutionOrder } = useWorkflowValidation();
  const [validationResult, setValidationResult] = useState(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState(null);
  const [showValidationPanel, setShowValidationPanel] = useState(false);

  const onDrop = useCallback((event) => {
    event.preventDefault();
    
    const type = event.dataTransfer.getData('application/reactflow');
    if (!type) return;

    const position = {
      x: event.clientX,
      y: event.clientY
    };

    addNode(type, position);
  }, [addNode]);

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const handleValidateWorkflow = useCallback(async () => {
    setIsValidating(true);
    try {
      const result = validateWorkflow(nodes, edges);
      setValidationResult(result);
      setShowValidationPanel(true);
      
      // Simulate API key validation
      if (result.isValid) {
        const apiValidation = await workflowSimulator.validateApiKeys(nodes);
        setValidationResult(prev => ({
          ...prev,
          apiValidation
        }));
      }
    } catch (error) {
      console.error('Validation error:', error);
      setValidationResult({
        isValid: false,
        errors: ['Validation failed: ' + error.message],
        warnings: []
      });
    } finally {
      setIsValidating(false);
    }
  }, [validateWorkflow, nodes, edges]);

  const handleExecuteWorkflow = useCallback(async () => {
    if (!validationResult?.isValid) {
      await handleValidateWorkflow();
      if (!validationResult?.isValid) return;
    }

    setIsExecuting(true);
    setExecutionResult(null);
    
    try {
      // For demo purposes, use a sample query
      const sampleQuery = "Explain how this workflow processes queries";
      const result = await workflowSimulator.simulateWorkflow(nodes, edges, sampleQuery);
      setExecutionResult(result);
      
      // Update output node with the result
      const outputNode = nodes.find(node => node.type === 'output');
      if (outputNode && outputNode.data.onChange) {
        outputNode.data.onChange(outputNode.id, {
          ...outputNode.data,
          outputText: result.response
        });
      }
    } catch (error) {
      console.error('Execution error:', error);
      setExecutionResult({
        success: false,
        error: 'Execution failed: ' + error.message
      });
    } finally {
      setIsExecuting(false);
    }
  }, [validationResult, nodes, edges, handleValidateWorkflow]);

  const toggleFullscreen = () => {
    const el = document.documentElement;
    if (!document.fullscreenElement) el.requestFullscreen();
    else document.exitFullscreen();
  };

  const handleDeleteSelected = () => {
    if (selectedNode) {
      deleteNode(selectedNode.id);
    }
  };

  return (
    <div className="editor">
      <div className="editor-header">
        <div className="editor-header-left">
          <button className="btn-icon" onClick={onBack} aria-label="Back">
            <img src={arrowBackIcon} alt="Back" className="icon" />
          </button>
          <h2 className="editor-title">{stack?.name || 'Editor'}</h2>
        </div>

        <div className="editor-header-center">
          <div className="editor-toolbar">
            <button
              className="btn-icon toolbar-btn"
              onClick={handleDeleteSelected}
              disabled={!selectedNode}
              title="Delete selected node"
            >
              <img src={deleteIcon} alt="Delete" className="icon" />
            </button>
            <button 
              className="btn-icon toolbar-btn" 
              onClick={toggleFullscreen}
              title="Toggle fullscreen"
            >
              <img src={fullscreenIcon} alt="Fullscreen" className="icon" />
            </button>
          </div>
        </div>

        <div className="editor-header-right">
          <button
            className="btn btn-primary"
            onClick={handleValidateWorkflow}
            disabled={isValidating}
            style={{ padding: '10px 16px', fontSize: '14px' }}
          >
            <img src={validateIcon} alt="Validate" className="icon icon-sm" />
            {isValidating ? 'Validating...' : 'Validate Workflow'}
          </button>
        </div>
      </div>

      <div className="editor-content">
        <ComponentPalette onAddNode={addNode} />
        
        <div className="canvas-container" onDrop={onDrop} onDragOver={onDragOver}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
            deleteKeyCode={null}
            defaultEdgeOptions={{ 
              type: 'bezier', 
              style: { stroke: '#94A3B8', strokeWidth: 2 },
              markerEnd: { type: 'arrowclosed' }
            }}
          >
            <Background variant="dots" gap={20} size={1} color="#CBD5E1" />
            <MiniMap />
            <Controls />
          </ReactFlow>
        </div>

        <ConfigurationPanel 
          selectedNode={selectedNode} 
          onClose={() => setSelectedNode(null)}
        />

        {showValidationPanel && (
          <ValidationPanel
            validationResult={validationResult}
            onClose={() => setShowValidationPanel(false)}
            onExecute={handleExecuteWorkflow}
            isExecuting={isExecuting}
            executionResult={executionResult}
          />
        )}
      </div>

      <div className="editor-actions">
        <button
          className="action-btn play-btn"
          title="Run Stack"
          onClick={handleExecuteWorkflow}
          disabled={isExecuting}
        >
          {isExecuting ? '⏳' : '▶'}
        </button>
        <button
          className="action-btn chat-btn"
          onClick={() => validationResult?.isValid ? onStartChat() : alert('Please validate workflow before chatting')}
          title="Chat with Stack"
        >
          💬
        </button>
      </div>
    </div>
  );
}

export default function EditorWrapper(props) {
  return (
    <ReactFlowProvider>
      <Editor {...props} />
    </ReactFlowProvider>
  );
}