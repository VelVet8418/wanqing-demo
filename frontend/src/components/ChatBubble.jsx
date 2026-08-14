import { motion } from 'framer-motion'
import clsx from 'clsx'

export default function ChatBubble({ message, isUser, emotion, timestamp }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={clsx('flex mb-3', isUser ? 'justify-end' : 'justify-start')}
    >
      <div className={clsx('max-w-[80%]', isUser ? 'order-1' : 'order-1')}>
        {/* 气泡 */}
        <div
          className={clsx(
            'px-4 py-3 rounded-2xl text-base leading-relaxed whitespace-pre-wrap',
            isUser
              ? 'bg-gradient-to-br from-sunset-400 to-sunset-500 text-white rounded-br-md'
              : 'bg-white shadow-card text-gray-800 rounded-bl-md border border-sunset-50'
          )}
        >
          {message}
        </div>

        {/* 底部信息 */}
        <div
          className={clsx(
            'flex items-center gap-2 mt-1 px-1',
            isUser ? 'justify-end' : 'justify-start'
          )}
        >
          {timestamp && (
            <span className="text-xs text-warm-400">{timestamp}</span>
          )}
          {!isUser && emotion && emotion !== '平静' && (
            <span className="text-xs px-2 py-0.5 bg-sunset-50 text-sunset-600 rounded-full">
              {emotion === '开心' && '😊'}
              {emotion === '低落' && '😔'}
              {emotion === '担忧' && '😟'}
              {emotion === '悲伤' && '😢'}
              {emotion === '危机' && '⚠️'}
              {' '}{emotion}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  )
}
