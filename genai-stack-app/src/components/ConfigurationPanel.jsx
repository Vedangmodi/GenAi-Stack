import './ConfigurationPanel.css'
import { useState } from 'react'

function ConfigurationPanel({ selectedNode, onClose }) {
  const [localData, setLocalData] = useState(selectedNode?.data || {})

  // Update local data when selected node changes
  useState(() => {
    if (selectedNode) {
      setLocalData(selectedNode.data || {})
    }
  }, [selectedNode])

  if (!selectedNode) {
    return (
      <div className="configuration-panel">
        <div className="no-selection">
          <div className="no-selection-icon">⚙️</div>
          <p>Select a component to configure</p>
        </div>
      </div>
    )
  }

  const handleChange = (field, value) => {
    const updatedData = {
      ...localData,
      [field]: value
    }
    setLocalData(updatedData)
    
    // Call the original onChange if it exists
    if (selectedNode.data.onChange) {
      selectedNode.data.onChange(selectedNode.id, updatedData)
    }
  }

  const handleFileUpload = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      alert(`Selected ${files.length} files for processing`);
      handleChange('uploadedFiles', files.length)
      
      // Reset the file input
      e.target.value = ''
    }
  }

  const renderConfigForm = () => {
    switch (selectedNode.type) {
      case 'websearch':
        return (
          <div className="config-form">
            <div className="config-field">
              <label>Component Name</label>
              <input
                type="text"
                value={localData.name || 'Web Search'}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Web Search"
              />
            </div>
            <div className="config-field">
              <label>Search Provider</label>
              <select
                value={localData.provider || 'serpapi'}
                onChange={(e) => handleChange('provider', e.target.value)}
              >
                <option value="serpapi">SerpAPI</option>
                <option value="brave">Brave Search</option>
                <option value="mock">Mock (Testing)</option>
              </select>
            </div>
            <div className="config-field">
              <label>API Key</label>
              <input
                type="password"
                value={localData.apiKey || ''}
                onChange={(e) => handleChange('apiKey', e.target.value)}
                placeholder="Enter API key"
              />
              <small>Leave empty for mock/testing mode</small>
            </div>
            <div className="config-field">
              <label>Max Results</label>
              <input
                type="number"
                min="1"
                max="10"
                value={localData.maxResults || 5}
                onChange={(e) => handleChange('maxResults', parseInt(e.target.value))}
              />
            </div>
          </div>
        )
      
      case 'input':
        return (
          <div className="config-form">
            <div className="config-field">
              <label>Component Name</label>
              <input
                type="text"
                value={localData.name || 'User Input'}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="User Input"
              />
            </div>
            <div className="config-field">
              <label>Default Query</label>
              <input
                type="text"
                value={localData.query || ''}
                onChange={(e) => handleChange('query', e.target.value)}
                placeholder="Enter default user query"
              />
            </div>
          </div>
        )
      
      case 'llm':
        return (
          <div className="config-form">
            <div className="config-field">
              <label>Component Name</label>
              <input
                type="text"
                value={localData.name || 'LLM'}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="LLM"
              />
            </div>
            <div className="config-field">
              <label>Model</label>
              <select
                value={localData.model || 'gpt-3.5-turbo'}
                onChange={(e) => handleChange('model', e.target.value)}
              >
                <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                <option value="gpt-4">GPT-4</option>
                <option value="gemini-pro">Gemini Pro</option>
                <option value="claude-2">Claude 2</option>
              </select>
            </div>
            <div className="config-field">
              <label>Temperature: {localData.temperature || 0.7}</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={localData.temperature || 0.7}
                onChange={(e) => handleChange('temperature', parseFloat(e.target.value))}
              />
              <div className="slider-value-display">
                {localData.temperature || 0.7} (0 = deterministic, 1 = creative)
              </div>
            </div>
            <div className="config-field">
              <label>System Prompt (Optional)</label>
              <textarea
                value={localData.systemPrompt || ''}
                onChange={(e) => handleChange('systemPrompt', e.target.value)}
                placeholder="Enter system prompt to guide the AI behavior..."
                rows="4"
              />
            </div>
          </div>
        )
      
      case 'knowledge':
        return (
          <div className="config-form">
            <div className="config-field">
              <label>Component Name</label>
              <input
                type="text"
                value={localData.name || 'Knowledge Base'}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Knowledge Base"
              />
            </div>
            
            <div className="config-field">
              <label>Upload Status</label>
              <div className="upload-status">
                {localData.uploadedFiles 
                  ? `📄 ${localData.uploadedFiles} files uploaded` 
                  : '📄 No files uploaded yet'
                }
              </div>
            </div>
            
            <div className="config-field">
              <label>Upload Documents</label>
              <input
                type="file"
                accept=".pdf,.txt,.docx"
                multiple
                onChange={handleFileUpload}
              />
              <small>Supported formats: PDF, TXT, DOCX. Max 10MB per file.</small>
            </div>
            
            <div className="config-field">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={localData.useInContext || false}
                  onChange={(e) => handleChange('useInContext', e.target.checked)}
                />
                Use knowledge in LLM context
              </label>
              <small>When enabled, uploaded documents will be used to provide context to the LLM</small>
            </div>

            <div className="config-field">
              <label>Context Priority</label>
              <select
                value={localData.priority || 'medium'}
                onChange={(e) => handleChange('priority', e.target.value)}
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
              <small>How much weight to give to knowledge context vs web search</small>
            </div>
          </div>
        )
      
      case 'output':
        return (
          <div className="config-form">
            <div className="config-field">
              <label>Component Name</label>
              <input
                type="text"
                value={localData.name || 'Output'}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Output"
              />
            </div>
            
            <div className="config-field">
              <label>Output Format</label>
              <select
                value={localData.format || 'text'}
                onChange={(e) => handleChange('format', e.target.value)}
              >
                <option value="text">Plain Text</option>
                <option value="markdown">Markdown</option>
                <option value="json">JSON</option>
                <option value="html">HTML</option>
              </select>
            </div>
            
            <div className="config-field">
              <label>Output Preview</label>
              <textarea
                value={localData.outputText || ''}
                onChange={(e) => handleChange('outputText', e.target.value)}
                placeholder="Output will appear here after execution..."
                rows="6"
                readOnly
                className="output-preview"
              />
            </div>
          </div>
        )
      
      default:
        return (
          <div className="no-configuration">
            <div className="no-config-icon">ℹ️</div>
            <p>No configuration available for this component type.</p>
          </div>
        )
    }
  }

  return (
    <div className="configuration-panel">
      <div className="config-panel-header">
        <div className="config-panel-title-row">
          <h3 className="config-panel-title">{localData.name || selectedNode.type}</h3>
          <button className="btn-icon config-close" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
        <p className="config-panel-subtitle">{selectedNode.type} component</p>
      </div>
      
      <div className="config-content">
        {renderConfigForm()}
      </div>

      <div className="config-actions">
        <button className="btn btn-secondary" onClick={onClose}>
          Close
        </button>
        <div className="config-help">
          <small>Changes are saved automatically</small>
        </div>
      </div>
    </div>
  )
}

export default ConfigurationPanel