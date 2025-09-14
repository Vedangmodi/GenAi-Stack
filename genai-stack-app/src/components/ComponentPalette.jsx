import './ComponentPalette.css';

const PALETTE = [
  { id: 'input', name: 'User Query', type: 'input', icon: '📥' },
  { id: 'llm', name: 'LLM (OpenAI)', type: 'llm', icon: '🧠' },
  { id: 'knowledge', name: 'Knowledge Base', type: 'knowledge', icon: '📚' },
  { id: 'websearch', name: 'Web Search', type: 'websearch', icon: '🌐' },
  { id: 'output', name: 'Output', type: 'output', icon: '📤' }
];

function ComponentPalette({ onAddNode }) {
  const handleDragStart = (event, nodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const handleClick = (type) => {
    // Add node at a default position (center of viewport)
    const position = { x: window.innerWidth / 2 - 100, y: window.innerHeight / 2 - 50 };
    onAddNode(type, position);
  };

  return (
    <div className="components-palette">
      <h3 className="palette-title">Components</h3>
      <div className="components-list">
        {PALETTE.map((component) => (
          <div
            key={component.id}
            className="palette-item"
            draggable
            onDragStart={(e) => handleDragStart(e, component.type)}
            onClick={() => handleClick(component.type)}
          >
            <span className="component-icon">{component.icon}</span>
            <span className="component-name">{component.name}</span>
            <span className="drag-handle">≡</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ComponentPalette;