import { useEffect, useMemo, useState } from 'react'
import Header from './components/Header'
import MyStacks from './components/MyStacks'
import Editor from './components/Editor'
import CreateStackModal from './components/CreateStackModal'
import ChatModal from './components/ChatModal'
import './App.css'

const STACKS_KEY = 'genai-stacks'

function App() {
  const defaults = useMemo(() => ([
    { id: 1, name: 'Chat With AI', description: 'A conversational AI assistant that can help with various tasks and questions.' },
    { id: 2, name: 'Content Writer', description: 'AI-powered content generation tool for creating articles, blogs, and marketing copy.' },
    { id: 3, name: 'Content Summarizer', description: 'Automatically summarize long documents, articles, and texts into concise summaries.' },
    { id: 4, name: 'Information Finder', description: 'Search and extract relevant information from various sources and databases.' },
    { id: 5, name: 'Chat With PDF', description: 'Upload and interact with PDF documents through conversational AI interface.' },
    { id: 6, name: 'Multi Input Chat', description: 'Handle multiple input types including text, images, and files in one conversation.' },
    { id: 7, name: 'Multilingual Rag', description: 'Retrieval-augmented generation system supporting multiple languages.' },
    { id: 8, name: 'Youtube Chat', description: 'Interact with YouTube videos through AI-powered chat interface.' }
  ]), [])

  const [stacks, setStacks] = useState(() => {
    try {
      const raw = localStorage.getItem(STACKS_KEY)
      return raw ? JSON.parse(raw) : defaults
    } catch { return defaults }
  })

  useEffect(() => {
    try { localStorage.setItem(STACKS_KEY, JSON.stringify(stacks)) } catch {}
  }, [stacks])

  const [currentView, setCurrentView] = useState('stacks') // 'stacks' | 'editor'
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showChatModal, setShowChatModal] = useState(false)
  const [selectedStack, setSelectedStack] = useState(null)

  const handleCreateStack = (stackData) => {
    const nextId = (stacks.at(-1)?.id || 0) + 1
    const newStack = { id: nextId, ...stackData }
    setStacks(prev => [...prev, newStack])
    setShowCreateModal(false)
    setSelectedStack(newStack)
    setCurrentView('editor')
  }

  const handleEditStack = (stack) => {
    setSelectedStack(stack)
    setCurrentView('editor')
  }

  const handleBackToStacks = () => {
    setCurrentView('stacks')
    setSelectedStack(null)
  }

  const handleStartChat = () => setShowChatModal(true)

  // Button shown in Header only while on the editor view.
  const headerRightActions = currentView === 'editor' ? (
    <button
      className="btn btn-primary header-save-btn"
      onClick={() => window.dispatchEvent(new Event('editor:save'))}
      title="Save"
      style={{ marginRight: 12 }}
    >
      Save
    </button>
  ) : null

  return (
    <div className="app">
      <Header rightActions={headerRightActions} />
      
      <div className="app-container">
        {currentView === 'stacks' ? (
          <MyStacks
            stacks={stacks}
            onCreateStack={() => setShowCreateModal(true)}
            onEditStack={handleEditStack}
          />
        ) : (
          <Editor
            stack={selectedStack}
            onBack={handleBackToStacks}
            onStartChat={handleStartChat}
          />
        )}

        {showCreateModal && (
          <CreateStackModal
            onClose={() => setShowCreateModal(false)}
            onSubmit={handleCreateStack}
          />
        )}

        {showChatModal && (
          <ChatModal
            onClose={() => setShowChatModal(false)}
            stack={selectedStack}
          />
        )}
      </div>
    </div>
  )
}

export default App