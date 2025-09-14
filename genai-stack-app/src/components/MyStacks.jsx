import addIcon from '../assets/add-icon.svg'
import openOutlineIcon from '../assets/open-outline-icon.svg'
import './MyStacks.css'

function MyStacks({ stacks, onCreateStack, onEditStack }) {
  return (
    <div className="my-stacks">
      <div className="my-stacks-content">
        <div className="my-stacks-header">
          <div className="title-wrap">
            <h2 className="my-stacks-title">My Stacks</h2>
            <div className="my-stacks-divider" />
          </div>

          <button className="btn btn-primary new-stack-btn" onClick={onCreateStack}>
            <img src={addIcon} alt="" className="icon icon-sm" />
            New Stack
          </button>
        </div>

        <div className="stacks-grid">
          {stacks.slice(0, 4).map((stack) => (
            <div key={stack.id} className="stack-card">
              <div className="stack-card-content">
                <h3 className="stack-card-title">{stack.name}</h3>
                <p className="stack-card-description">{stack.description}</p>
              </div>

              <div className="stack-card-actions">
                <button
                  className="btn btn-secondary edit-stack-btn"
                  onClick={() => onEditStack(stack)}
                >
                  Edit Stack
                  <img src={openOutlineIcon} alt="" className="icon icon-sm" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default MyStacks
