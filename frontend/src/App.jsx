import { Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Home from './pages/Home'
import Chat from './pages/Chat'
import Memory from './pages/Memory'
import FamilyCard from './pages/FamilyCard'
import Story from './pages/Story'
import NavBar from './components/NavBar'

const DEMO_USER_ID = 'demo_user_001'

function App() {
  return (
    <div className="min-h-screen max-w-md mx-auto relative bg-white/60 backdrop-blur-sm shadow-xl">
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/" element={<Home userId={DEMO_USER_ID} />} />
          <Route path="/chat" element={<Chat userId={DEMO_USER_ID} />} />
          <Route path="/memory" element={<Memory userId={DEMO_USER_ID} />} />
          <Route path="/family-card" element={<FamilyCard userId={DEMO_USER_ID} />} />
          <Route path="/story" element={<Story userId={DEMO_USER_ID} />} />
        </Routes>
      </AnimatePresence>
      <NavBar />
    </div>
  )
}

export default App
