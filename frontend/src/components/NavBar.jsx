import { NavLink } from 'react-router-dom'
import { Home, MessageCircle, Brain, Heart, BookOpen } from 'lucide-react'
import { motion } from 'framer-motion'

const tabs = [
  { to: '/', icon: Home, label: '首页' },
  { to: '/chat', icon: MessageCircle, label: '聊天' },
  { to: '/memory', icon: Brain, label: '记忆' },
  { to: '/family-card', icon: Heart, label: '家情卡' },
  { to: '/story', icon: BookOpen, label: '故事' },
]

export default function NavBar() {
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50">
      <div className="bg-white/90 backdrop-blur-xl border-t border-sunset-100 px-2 pb-[env(safe-area-inset-bottom)] shadow-warm">
        <div className="flex justify-around items-center h-16">
          {tabs.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className="flex-1"
            >
              {({ isActive }) => (
                <motion.div
                  className="flex flex-col items-center gap-0.5 py-1 relative"
                  whileTap={{ scale: 0.9 }}
                >
                  {isActive && (
                    <motion.div
                      layoutId="navIndicator"
                      className="absolute -top-1 w-8 h-1 rounded-full bg-gradient-to-r from-sunset-400 to-sunset-500"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                  <Icon
                    size={22}
                    className={isActive ? 'text-sunset-500' : 'text-warm-400'}
                    strokeWidth={isActive ? 2.5 : 1.8}
                  />
                  <span
                    className={`text-xs font-medium ${
                      isActive ? 'text-sunset-600' : 'text-warm-400'
                    }`}
                  >
                    {label}
                  </span>
                </motion.div>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  )
}
