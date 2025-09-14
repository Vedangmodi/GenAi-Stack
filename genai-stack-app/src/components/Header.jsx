import './Header.css'

function Header({ rightActions = null }) {
  return (
    <header className="header">
      <div className="header-content">
        <h1 className="header-title">GenAI Stack</h1>

        <div className="header-user">
          {rightActions /* 👈 anything passed from App (e.g., Save) shows here */}
          <div className="user-avatar" title="User">
            <span className="user-initial">S</span>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
