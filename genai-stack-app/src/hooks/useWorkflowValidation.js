import { useCallback } from 'react';

export const useWorkflowValidation = () => {
  const validateWorkflow = useCallback((nodes, edges) => {
    const errors = [];
    const warnings = [];

    // 1. Check for required components
    const hasInput = nodes.some(node => node.type === 'input');
    const hasOutput = nodes.some(node => node.type === 'output');
    const hasLLM = nodes.some(node => node.type === 'llm');

    if (!hasInput) {
      errors.push('Workflow must have at least one Input component');
    }

    if (!hasOutput) {
      errors.push('Workflow must have at least one Output component');
    }

    if (!hasLLM) {
      errors.push('Workflow must have at least one LLM component');
    }

    // 2. Check connections
    nodes.forEach(node => {
      const incomingEdges = edges.filter(edge => edge.target === node.id);
      const outgoingEdges = edges.filter(edge => edge.source === node.id);

      // Input nodes should only have outgoing connections
      if (node.type === 'input' && incomingEdges.length > 0) {
        errors.push(`Input node "${node.data.name}" should not have incoming connections`);
      }

      // Output nodes should only have incoming connections
      if (node.type === 'output' && outgoingEdges.length > 0) {
        errors.push(`Output node "${node.data.name}" should not have outgoing connections`);
      }

      // LLM nodes should have both incoming and outgoing connections
      if (node.type === 'llm' && (incomingEdges.length === 0 || outgoingEdges.length === 0)) {
        errors.push(`LLM node "${node.data.name}" must have both incoming and outgoing connections`);
      }

      // Check for disconnected nodes
      if (incomingEdges.length === 0 && outgoingEdges.length === 0 && node.type !== 'input') {
        warnings.push(`Node "${node.data.name}" is not connected to the workflow`);
      }
    });

    // 3. Check for cycles (basic check)
    const hasCycles = checkForCycles(nodes, edges);
    if (hasCycles) {
      errors.push('Workflow contains cycles which are not supported');
    }

    // 4. Check configuration completeness
    nodes.forEach(node => {
      if (node.type === 'websearch' && !node.data.apiKey) {
        warnings.push(`Web Search node "${node.data.name}" requires an API key`);
      }
      
      if (node.type === 'knowledge' && node.data.uploadedFiles === 0) {
        warnings.push(`Knowledge Base node "${node.data.name}" has no documents uploaded`);
      }
    });

    return { isValid: errors.length === 0, errors, warnings };
  }, []);

  const checkForCycles = (nodes, edges) => {
    // Simple cycle detection - for complex graphs you might need a more sophisticated algorithm
    const visited = new Set();
    
    const hasCycle = (nodeId, path = new Set()) => {
      if (path.has(nodeId)) return true;
      if (visited.has(nodeId)) return false;
      
      visited.add(nodeId);
      path.add(nodeId);
      
      const outgoingEdges = edges.filter(edge => edge.source === nodeId);
      for (const edge of outgoingEdges) {
        if (hasCycle(edge.target, new Set(path))) {
          return true;
        }
      }
      
      return false;
    };
    
    return nodes.some(node => hasCycle(node.id));
  };

  const getExecutionOrder = useCallback((nodes, edges) => {
    if (!validateWorkflow(nodes, edges).isValid) {
      return null;
    }

    const executionOrder = [];
    const visited = new Set();
    
    // Find starting nodes (input nodes with no incoming edges)
    const startingNodes = nodes.filter(node => 
      node.type === 'input' && 
      edges.filter(edge => edge.target === node.id).length === 0
    );

    const traverse = (nodeId) => {
      if (visited.has(nodeId)) return;
      
      const node = nodes.find(n => n.id === nodeId);
      if (node) {
        executionOrder.push(node);
        visited.add(nodeId);
        
        // Process outgoing connections
        const outgoingEdges = edges.filter(edge => edge.source === nodeId);
        outgoingEdges.forEach(edge => {
          traverse(edge.target);
        });
      }
    };

    startingNodes.forEach(node => traverse(node.id));
    
    return executionOrder;
  }, [validateWorkflow]);

  return {
    validateWorkflow,
    getExecutionOrder
  };
};