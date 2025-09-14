import { Handle, Position } from 'reactflow'
import '../Editor.css'

function InputNode({ id, data }) {
  return (
    <div className="canvas-component input">
      <div className="component-header">
        <span className="component-title">{data.name || 'User Input'}</span>
      </div>
      <div className="component-body">
        <p>Click to configure →</p>
        {data.query && (
          <div className="node-preview">
            <small>Query: {data.query.substring(0, 30)}...</small>
          </div>
        )}
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  )
}

export default InputNode