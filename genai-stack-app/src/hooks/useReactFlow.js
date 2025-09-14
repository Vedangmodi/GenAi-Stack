import { useCallback, useState } from 'react';
import { useNodesState, useEdgesState, addEdge } from 'reactflow';

export const useReactFlow = (initialNodes = [], initialEdges = []) => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNode, setSelectedNode] = useState(null);

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(
      { ...params, type: 'bezier', markerEnd: { type: 'arrowclosed' } },
      eds
    )),
    [setEdges]
  );

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
  }, []);

  // FIXED: Proper node data update function
  const updateNodeData = useCallback((nodeId, newData) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, ...newData } }
          : node
      )
    );
  }, [setNodes]);

  const addNode = useCallback((type, position) => {
    const defaultConfigs = {
      input: { 
        query: '', 
        name: 'User Input',
        type: 'input'
      },
      llm: { 
        model: 'gpt-3.5-turbo', 
        temperature: 0.7, 
        name: 'LLM Engine',
        systemPrompt: '',
        type: 'llm'
      },
      output: { 
        outputText: '', 
        name: 'Output',
        displayType: 'text',
        type: 'output'
      },
      knowledge: { 
        uploadedFiles: 0, 
        name: 'Knowledge Base',
        useInContext: true,
        processedDocuments: [],
        type: 'knowledge'
      },
      websearch: { 
        provider: 'serpapi', 
        apiKey: '', 
        maxResults: 5, 
        name: 'Web Search',
        type: 'websearch'
      }
    };

    const nodeId = `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const newNode = {
      id: nodeId,
      type: type,
      position,
      data: {
        ...defaultConfigs[type],
        // Pass the update function to node data
        onUpdate: (field, value) => updateNodeData(nodeId, { [field]: value })
      }
    };

    setNodes((nds) => [...nds, newNode]);
    return newNode;
  }, [setNodes, updateNodeData]);

  const deleteNode = useCallback((nodeId) => {
    setNodes((nds) => nds.filter((node) => node.id !== nodeId));
    setEdges((eds) => eds.filter((edge) => 
      edge.source !== nodeId && edge.target !== nodeId
    ));
    if (selectedNode?.id === nodeId) {
      setSelectedNode(null);
    }
  }, [setNodes, setEdges, selectedNode]);

  return {
    nodes,
    edges,
    selectedNode,
    setSelectedNode,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onNodeClick,
    addNode,
    deleteNode,
    updateNodeData
  };
};