import { Handle, Position } from 'reactflow'
import '../Editor.css'

function WebSearchNode({ id, data }) {
  return (
    <div className="canvas-component websearch">
      <div className="component-header">
        <span className="component-title">{data.name || 'Web Search'}</span>
      </div>
      <div className="component-body">
        <p>Click to configure →</p>
        <div className="node-preview">
          <small>Provider: {data.provider || 'serpapi'}</small>
          <small>Results: {data.maxResults || 5}</small>
        </div>
      </div>
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  )
}

export default WebSearchNode