import { Handle, Position } from 'reactflow'
import '../Editor.css'

function KnowledgeNode({ id, data }) {
  return (
    <div className="canvas-component knowledge">
      <div className="component-header">
        <span className="component-title">{data.name || 'Knowledge Base'}</span>
      </div>
      <div className="component-body">
        <p>Click to configure →</p>
        <div className="node-preview">
          <small>Files: {data.uploadedFiles || 0}</small>
          {data.useInContext && <small>✓ Use in context</small>}
        </div>
      </div>
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  )
}

export default KnowledgeNode