const API_BASE_URL = 'http://localhost:8000';

// Helper function for API calls
const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const apiService = {
  // Health check
  async healthCheck() {
    const response = await fetch(`${API_BASE_URL}/health`);
    return handleResponse(response);
  },

  // Workflow management
  async getWorkflows() {
    const response = await fetch(`${API_BASE_URL}/workflows`);
    return handleResponse(response);
  },

  async getWorkflow(id) {
    const response = await fetch(`${API_BASE_URL}/workflows/${id}`);
    return handleResponse(response);
  },

  async saveWorkflow(workflowData) {
    const response = await fetch(`${API_BASE_URL}/workflows`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(workflowData),
    });
    return handleResponse(response);
  },

  async updateWorkflow(id, workflowData) {
    const response = await fetch(`${API_BASE_URL}/workflows/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(workflowData),
    });
    return handleResponse(response);
  },

  async deleteWorkflow(id) {
    const response = await fetch(`${API_BASE_URL}/workflows/${id}`, {
      method: 'DELETE',
    });
    return handleResponse(response);
  },

  // File upload
  async uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      body: formData,
    });
    return handleResponse(response);
  },

  // Chat with workflow
  async sendChatMessage(message, workflowId, sessionId = null) {
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: message,
        workflow_id: workflowId,
        session_id: sessionId
      }),
    });
    return handleResponse(response);
  },

  // Test AI endpoints
  async testAI(prompt, model = 'gpt-3.5-turbo') {
    const response = await fetch(`${API_BASE_URL}/test/ai`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt, model }),
    });
    return handleResponse(response);
  },

  async testSearch(query, provider = 'serpapi') {
    const response = await fetch(`${API_BASE_URL}/test/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query, provider }),
    });
    return handleResponse(response);
  }
};