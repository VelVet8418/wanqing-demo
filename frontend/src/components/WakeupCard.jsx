import { motion } from 'framer-motion'
import { Sun, Pill, Cloud } from 'lucide-react'

export default function WakeupCard({ data, onStartChat }) {
  if (!data) return null

  const { wakeup_message, user_name, time, reminders = [] } = data

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-3xl mx-4 mb-6"
    >
      {/* 背景渐变 */}
      <div className="absolute inset-0 bg-gradient-to-br from-sunset-400 via-sunset-300 to-warm-200" />
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-6 -translate-x-6" />

      <div className="relative p-6">
        {/* 顶部信息 */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sun className="text-white/90" size={20} />
            <span className="text-white/80 text-sm font-medium">{time} · 早安</span>
          </div>
          <Cloud className="text-white/40" size={18} />
        </div>

        {/* 问候语 */}
        <h2 className="text-white text-xl font-display font-semibold leading-relaxed mb-4">
          {wakeup_message || `${user_name}，早上好呀 ☀️`}
        </h2>

        {/* 提醒事项 */}
        {reminders.length > 0 && (
          <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-3 mb-4">
            {reminders.map((r, i) => (
              <div key={i} className="flex items-center gap-2 text-white/90 text-sm">
                <Pill size={14} />
                <span>{r.content}</span>
                <span className="ml-auto text-white/60 text-xs">{r.time}</span>
              </div>
            ))}
          </div>
        )}

        {/* 开始聊天按钮 */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={onStartChat}
          className="w-full bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white font-medium py-3 rounded-2xl transition-colors duration-200"
        >
          和晚晴聊聊天 💬
        </motion.button>
      </div>
    </motion.div>
  )
}
