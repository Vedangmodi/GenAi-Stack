import { Handle, Position } from 'reactflow'
import '../Editor.css'

function LLMNode({ id, data }) {
  return (
    <div className="canvas-component llm">
      <div className="component-header">
        <span className="component-title">{data.name || 'LLM'}</span>
      </div>
      <div className="component-body">
        <p>Click to configure →</p>
        <div className="node-preview">
          <small>Model: {data.model || 'gpt-3.5-turbo'}</small>
          <small>Temp: {data.temperature || 0.7}</small>
        </div>
      </div>
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  )
}

export default LLMNode