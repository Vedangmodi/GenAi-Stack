// Mock simulation service for demonstration
// In a real application, this would call your backend API

export const workflowSimulator = {
  async simulateWorkflow(nodes, edges, userQuery) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const executionSteps = [];
    
    // Find input node
    const inputNode = nodes.find(node => node.type === 'input');
    executionSteps.push({
      node: inputNode,
      action: 'Received user query',
      data: { query: userQuery },
      timestamp: new Date()
    });

    // Process through LLM
    const llmNode = nodes.find(node => node.type === 'llm');
    if (llmNode) {
      executionSteps.push({
        node: llmNode,
        action: 'Processing with LLM',
        data: { 
          model: llmNode.data.model,
          temperature: llmNode.data.temperature 
        },
        timestamp: new Date()
      });
    }

    // Check for knowledge base
    const knowledgeNode = nodes.find(node => node.type === 'knowledge');
    if (knowledgeNode && knowledgeNode.data.uploadedFiles > 0) {
      executionSteps.push({
        node: knowledgeNode,
        action: 'Retrieving knowledge context',
        data: { documents: knowledgeNode.data.uploadedFiles },
        timestamp: new Date()
      });
    }

    // Check for web search
    const webSearchNode = nodes.find(node => node.type === 'websearch');
    if (webSearchNode && webSearchNode.data.apiKey) {
      executionSteps.push({
        node: webSearchNode,
        action: 'Performing web search',
        data: { provider: webSearchNode.data.provider },
        timestamp: new Date()
      });
    }

    // Generate mock response based on components
    let response = `Processed your query: "${userQuery}"`;
    
    if (llmNode) {
      response += ` using ${llmNode.data.model}`;
    }
    
    if (knowledgeNode && knowledgeNode.data.uploadedFiles > 0) {
      response += ` with ${knowledgeNode.data.uploadedFiles} document(s)`;
    }
    
    if (webSearchNode && webSearchNode.data.apiKey) {
      response += ` and web search via ${webSearchNode.data.provider}`;
    }
    
    response += `. This is a simulated response.`;

    executionSteps.push({
      node: nodes.find(node => node.type === 'output'),
      action: 'Generated final output',
      data: { response },
      timestamp: new Date()
    });

    return {
      success: true,
      response,
      executionSteps,
      executionTime: Math.random() * 500 + 500 // Random time between 500-1000ms
    };
  },

  async validateApiKeys(nodes) {
    const validationResults = [];
    
    nodes.forEach(node => {
      if (node.type === 'websearch' && node.data.apiKey) {
        validationResults.push({
          nodeId: node.id,
          nodeName: node.data.name,
          type: 'websearch',
          isValid: node.data.apiKey.length > 10, // Simple validation
          message: node.data.apiKey.length > 10 ? 
            'API key looks valid' : 
            'API key appears to be invalid or too short'
        });
      }
    });

    await new Promise(resolve => setTimeout(resolve, 800));
    return validationResults;
  }
};