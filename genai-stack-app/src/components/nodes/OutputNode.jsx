import { Handle, Position } from 'reactflow'
import '../Editor.css'

function OutputNode({ id, data }) {
  return (
    <div className="canvas-component output">
      <div className="component-header">
        <span className="component-title">{data.name || 'Output'}</span>
      </div>
      <div className="component-body">
        <p>Click to configure →</p>
        {data.outputText && (
          <div className="node-preview">
            <small>Output: {data.outputText.substring(0, 30)}...</small>
          </div>
        )}
      </div>
      <Handle type="target" position={Position.Left} />
    </div>
  )
}

export default OutputNode