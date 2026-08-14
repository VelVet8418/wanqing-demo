import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Sparkles, BookmarkPlus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import ChatBubble from '../components/ChatBubble'
import VoiceInput from '../components/VoiceInput'
import { sendMessage, addMemory, confirmMemory } from '../api/client'

export default function Chat({ userId }) {
  const navigate = useNavigate()
  const scrollRef = useRef(null)
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: '您好呀 😊 今天有什么想跟我聊的？',
      emotion: '平静',
    },
  ])
  const [loading, setLoading] = useState(false)
  const [memorySuggestions, setMemorySuggestions] = useState([])

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    })
  }, [messages])

  const handleSend = async (text) => {
    const userMsg = { role: 'user', content: text }
    setMessages((prev) => [...prev, userMsg])
    setLoading(true)

    try {
      const history = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }))

      const data = await sendMessage({
        user_id: userId,
        message: text,
        conversation_history: history,
      })

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.response,
          emotion: data.emotion_detected,
        },
      ])

      if (data.memory_suggestions?.length > 0) {
        setMemorySuggestions(data.memory_suggestions)
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: '哎呀，我好像走神了。您再说一遍好吗？',
          emotion: '平静',
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleSaveMemory = async (suggestion) => {
    try {
      const result = await addMemory(userId, {
        content: suggestion.content,
        source_type: '对话提取',
        confidence: 0.85,
        confirmed_by_user: false,
      })
      if (result.memory_id) {
        await confirmMemory(result.memory_id)
      }
      setMemorySuggestions((prev) =>
        prev.filter((s) => s.content !== suggestion.content)
      )
    } catch (err) {
      console.error('保存记忆失败', err)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col h-screen"
    >
      {/* 顶栏 */}
      <div className="bg-white/90 backdrop-blur-lg border-b border-sunset-100 px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => navigate('/')}
          className="w-9 h-9 rounded-full bg-warm-50 flex items-center justify-center"
        >
          <ArrowLeft size={18} className="text-warm-600" />
        </motion.button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sunset-300 to-sunset-500 flex items-center justify-center">
            <Sparkles size={14} className="text-white" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-800">晚晴</h2>
            <p className="text-xs text-warm-400">
              {loading ? '正在想...' : '在线'}
            </p>
          </div>
        </div>
      </div>

      {/* 消息列表 */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-1"
      >
        {messages.map((msg, i) => (
          <ChatBubble
            key={i}
            message={msg.content}
            isUser={msg.role === 'user'}
            emotion={msg.emotion}
            timestamp={
              i === messages.length - 1
                ? new Date().toLocaleTimeString('zh-CN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : undefined
            }
          />
        ))}

        {/* 加载动画 */}
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="bg-white shadow-card rounded-2xl rounded-bl-md px-4 py-3 border border-sunset-50">
              <div className="flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-2 h-2 bg-sunset-300 rounded-full"
                    animate={{ y: [0, -6, 0] }}
                    transition={{
                      repeat: Infinity,
                      duration: 0.8,
                      delay: i * 0.15,
                    }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* 记忆建议 */}
        <AnimatePresence>
          {memorySuggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-3 p-3 bg-sunset-50/80 rounded-2xl border border-sunset-100"
            >
              <p className="text-sm text-sunset-600 font-medium mb-2">
                💡 要记住这些吗？
              </p>
              {memorySuggestions.map((s, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-1.5"
                >
                  <span className="text-sm text-gray-700 flex-1">
                    「{s.content}」
                  </span>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleSaveMemory(s)}
                    className="ml-2 flex items-center gap-1 text-xs px-3 py-1.5 bg-sunset-400 text-white rounded-xl"
                  >
                    <BookmarkPlus size={12} /> 记住
                  </motion.button>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 输入区 */}
      <div className="mb-16">
        <VoiceInput onSend={handleSend} disabled={loading} />
      </div>
    </motion.div>
  )
}
