import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MessageCircle, Brain, Heart, BookOpen, Sparkles } from 'lucide-react'
import WakeupCard from '../components/WakeupCard'
import { getWakeup } from '../api/client'

const features = [
  {
    icon: MessageCircle,
    label: '陪您聊天',
    desc: '聊聊今天的事',
    to: '/chat',
    gradient: 'from-sunset-400 to-sunset-500',
  },
  {
    icon: Brain,
    label: '记忆管理',
    desc: '看看记住了什么',
    to: '/memory',
    gradient: 'from-sage-400 to-sage-500',
  },
  {
    icon: Heart,
    label: '家情卡',
    desc: '给家人发消息',
    to: '/family-card',
    gradient: 'from-pink-400 to-rose-400',
  },
  {
    icon: BookOpen,
    label: '我的故事',
    desc: '人生故事记录',
    to: '/story',
    gradient: 'from-amber-400 to-orange-400',
  },
]

export default function Home({ userId }) {
  const navigate = useNavigate()
  const [wakeup, setWakeup] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getWakeup(userId)
      .then(setWakeup)
      .catch(() => {
        setWakeup({
          wakeup_message: '早上好呀！今天又是美好的一天 ☀️',
          user_name: '王阿姨',
          time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
          reminders: [{ type: 'medication', content: '记得吃降压药', time: '08:00' }],
        })
      })
      .finally(() => setLoading(false))
  }, [userId])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pb-24 min-h-screen"
    >
      {/* 顶部 */}
      <div className="px-5 pt-12 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-3xl font-display font-bold text-gray-800"
            >
              晚晴
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="text-warm-500 text-sm mt-1"
            >
              您的 AI 家庭连接助手
            </motion.p>
          </div>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="w-12 h-12 rounded-full bg-gradient-to-br from-sunset-300 to-sunset-500 flex items-center justify-center shadow-warm"
          >
            <Sparkles className="text-white" size={22} />
          </motion.div>
        </div>
      </div>

      {/* 晨间唤醒卡 */}
      {!loading && (
        <WakeupCard
          data={wakeup}
          onStartChat={() => navigate('/chat')}
        />
      )}

      {/* 功能入口 */}
      <div className="px-4">
        <h2 className="text-lg font-semibold text-gray-700 mb-3 px-1">
          我能帮您做什么 ✨
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {features.map((f, i) => (
            <motion.button
              key={f.to}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i + 0.3 }}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(f.to)}
              className="bg-white rounded-2xl p-5 shadow-card hover:shadow-card-hover transition-all text-left group"
            >
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${f.gradient} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}
              >
                <f.icon className="text-white" size={20} />
              </div>
              <h3 className="text-base font-semibold text-gray-800">
                {f.label}
              </h3>
              <p className="text-sm text-warm-400 mt-0.5">{f.desc}</p>
            </motion.button>
          ))}
        </div>
      </div>

      {/* 安全提示 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mx-4 mt-6 p-4 bg-sage-50 rounded-2xl border border-sage-100"
      >
        <p className="text-sm text-sage-600 leading-relaxed">
          🔒 您的对话和记忆只属于您。未经您同意，不会发送给任何人。
        </p>
      </motion.div>
    </motion.div>
  )
}
