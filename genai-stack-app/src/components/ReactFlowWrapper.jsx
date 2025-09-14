import React, { useCallback } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge
} from 'reactflow';
import 'reactflow/dist/style.css';

import InputNode from './nodes/InputNode';
import LLMNode from './nodes/LLMNode';
import OutputNode from './nodes/OutputNode';
import KnowledgeNode from './nodes/KnowledgeNode';
import WebSearchNode from './nodes/WebSearchNode';

import './ReactFlowWrapper.css';

const nodeTypes = {
  input: InputNode,
  llm: LLMNode,
  output: OutputNode,
  knowledge: KnowledgeNode,
  websearch: WebSearchNode
};

const defaultNodes = [
  {
    id: 'input-1',
    type: 'input',
    position: { x: 100, y: 250 },
    data: { name: 'User Input', query: '' }
  },
  {
    id: 'llm-1',
    type: 'llm',
    position: { x: 400, y: 250 },
    data: { name: 'LLM', model: 'gpt-3.5-turbo', temperature: 0.7 }
  },
  {
    id: 'output-1',
    type: 'output',
    position: { x: 700, y: 250 },
    data: { name: 'Output', outputText: '' }
  }
];

const defaultEdges = [
  {
    id: 'input-llm',
    source: 'input-1',
    target: 'llm-1',
    type: 'smoothstep',
    style: { strokeWidth: 2 }
  },
  {
    id: 'llm-output',
    source: 'llm-1',
    target: 'output-1',
    type: 'smoothstep',
    style: { strokeWidth: 2 }
  }
];

function Flow({ nodes: initialNodes, edges: initialEdges, onNodesChange, onEdgesChange, onConnect, onNodeClick }) {
  const [nodes, , onNodesChangeInternal] = useNodesState(initialNodes || defaultNodes);
  const [edges, , onEdgesChangeInternal] = useEdgesState(initialEdges || defaultEdges);

  const handleNodesChange = useCallback(
    (changes) => {
      onNodesChangeInternal(changes);
      onNodesChange?.(changes);
    },
    [onNodesChangeInternal, onNodesChange]
  );

  const handleEdgesChange = useCallback(
    (changes) => {
      onEdgesChangeInternal(changes);
      onEdgesChange?.(changes);
    },
    [onEdgesChangeInternal, onEdgesChange]
  );

  const handleConnect = useCallback(
    (params) => {
      const newEdge = {
        ...params,
        type: 'smoothstep',
        style: { strokeWidth: 2 },
        markerEnd: { type: 'arrowclosed' }
      };
      onEdgesChangeInternal((eds) => addEdge(newEdge, eds));
      onConnect?.(params);
    },
    [onEdgesChangeInternal, onConnect]
  );

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={handleNodesChange}
      onEdgesChange={handleEdgesChange}
      onConnect={handleConnect}
      onNodeClick={onNodeClick}
      nodeTypes={nodeTypes}
      fitView
      minZoom={0.2}
      maxZoom={2}
      defaultEdgeOptions={{
        type: 'smoothstep',
        style: { strokeWidth: 2 },
        markerEnd: { type: 'arrowclosed' }
      }}
      connectionLineStyle={{ strokeWidth: 2 }}
      deleteKeyCode={null}
    >
      <Background 
        variant="dots" 
        gap={30} 
        size={1} 
        color="#E2E8F0"
      />
      <Controls />
      <MiniMap 
        nodeStrokeWidth={3}
        zoomable
        pannable
      />
    </ReactFlow>
  );
}

function ReactFlowWrapper(props) {
  return (
    <div className="reactflow-wrapper">
      <div className="reactflow-container">
        <Flow {...props} />
      </div>
    </div>
  );
}

export default ReactFlowWrapper;