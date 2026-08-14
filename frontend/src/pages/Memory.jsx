import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Plus, Search, Download } from 'lucide-react'
import MemoryCard from '../components/MemoryCard'
import {
  getMemories,
  addMemory,
  confirmMemory,
  deleteMemory,
} from '../api/client'

const GROUP_LABELS = {
  family: { label: '👨‍👩‍👧 家人', color: 'bg-pink-50 text-pink-600' },
  preferences: { label: '❤️ 喜好', color: 'bg-amber-50 text-amber-600' },
  events: { label: '📅 事件', color: 'bg-blue-50 text-blue-600' },
  health: { label: '🏥 健康', color: 'bg-green-50 text-green-600' },
  others: { label: '📝 其他', color: 'bg-warm-50 text-warm-600' },
}

export default function Memory({ userId }) {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [newContent, setNewContent] = useState('')
  const [activeGroup, setActiveGroup] = useState('all')

  const loadData = () => {
    setLoading(true)
    getMemories(userId)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadData()
  }, [userId])

  const handleConfirm = async (memoryId) => {
    await confirmMemory(memoryId)
    loadData()
  }

  const handleDelete = async (memoryId) => {
    await deleteMemory(memoryId)
    loadData()
  }

  const handleAdd = async () => {
    if (!newContent.trim()) return
    await addMemory(userId, { content: newContent.trim() })
    setNewContent('')
    setShowAdd(false)
    loadData()
  }

  const memories =
    activeGroup === 'all'
      ? data?.all || []
      : data?.grouped?.[activeGroup] || []

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pb-24 min-h-screen"
    >
      {/* 顶栏 */}
      <div className="bg-white/90 backdrop-blur-lg border-b border-sunset-100 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate('/')}
            className="w-9 h-9 rounded-full bg-warm-50 flex items-center justify-center"
          >
            <ArrowLeft size={18} className="text-warm-600" />
          </motion.button>
          <h2 className="text-lg font-display font-semibold text-gray-800">
            记忆管理
          </h2>
        </div>
        <div className="flex gap-2">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowAdd(!showAdd)}
            className="w-9 h-9 rounded-full bg-sunset-50 flex items-center justify-center"
          >
            <Plus size={18} className="text-sunset-500" />
          </motion.button>
        </div>
      </div>

      {/* 统计 */}
      {data && (
        <div className="px-4 py-3">
          <div className="bg-gradient-to-r from-sage-50 to-warm-50 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold text-gray-800">{data.total}</p>
              <p className="text-sm text-warm-500">条记忆</p>
            </div>
            <div className="text-right text-sm text-warm-400">
              <p>
                已确认{' '}
                {data.all?.filter((m) => m.confirmed).length || 0} 条
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 分类标签 */}
      <div className="px-4 pb-2 flex gap-2 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveGroup('all')}
          className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
            activeGroup === 'all'
              ? 'bg-sunset-500 text-white shadow-warm'
              : 'bg-warm-50 text-warm-500'
          }`}
        >
          全部
        </button>
        {Object.entries(GROUP_LABELS).map(([key, { label }]) => (
          <button
            key={key}
            onClick={() => setActiveGroup(key)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              activeGroup === key
                ? 'bg-sunset-500 text-white shadow-warm'
                : 'bg-warm-50 text-warm-500'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 添加新记忆 */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 overflow-hidden"
          >
            <div className="bg-sunset-50 rounded-2xl p-4 mb-3 border border-sunset-100">
              <textarea
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="写下您想记住的事..."
                rows={3}
                className="w-full bg-white rounded-xl p-3 text-base border border-sunset-200 focus:outline-none focus:border-sunset-400 resize-none"
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => setShowAdd(false)}
                  className="flex-1 py-2 rounded-xl border border-warm-200 text-warm-500 text-sm"
                >
                  取消
                </button>
                <button
                  onClick={handleAdd}
                  className="flex-1 py-2 rounded-xl bg-sunset-500 text-white text-sm shadow-warm"
                >
                  记住它
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 记忆列表 */}
      <div className="px-4 space-y-3">
        {loading ? (
          <div className="text-center py-12 text-warm-400">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
              className="w-8 h-8 border-2 border-sunset-300 border-t-transparent rounded-full mx-auto mb-3"
            />
            正在回忆...
          </div>
        ) : memories.length === 0 ? (
          <div className="text-center py-12 text-warm-400">
            <p className="text-lg mb-2">还没有记忆呢</p>
            <p className="text-sm">和晚晴聊聊天，或者手动添加</p>
          </div>
        ) : (
          <AnimatePresence>
            {memories.map((m) => (
              <MemoryCard
                key={m.id}
                memory={m}
                onConfirm={handleConfirm}
                onDelete={handleDelete}
                onToggleVisibility={(id) =>
                  handleDelete(id) // simplified for demo
                }
              />
            ))}
          </AnimatePresence>
        )}
      </div>
    </motion.div>
  )
}
