import { motion } from 'framer-motion'
import { Check, X, Edit3, Send } from 'lucide-react'
import { useState } from 'react'

export default function FamilyCardDraft({ draft, onApprove, onSend, onCancel }) {
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')
  const [selectedIds, setSelectedIds] = useState(
    draft?.items?.map((i) => i.id) || []
  )

  if (!draft) return null

  const { items = [], recipient_name, status } = draft

  const toggleItem = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const typeLabels = {
    message: { label: '💬 想说的话', color: 'from-sunset-400 to-sunset-500' },
    happy_event: { label: '😊 开心的事', color: 'from-amber-400 to-orange-400' },
    reminder: { label: '📌 小提醒', color: 'from-sage-400 to-sage-500' },
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-3xl shadow-warm overflow-hidden mx-4 mb-4"
    >
      {/* 标题 */}
      <div className="bg-gradient-to-r from-sunset-400 to-sunset-300 p-4">
        <h3 className="text-white font-display text-lg font-semibold">
          家情卡草稿
        </h3>
        <p className="text-white/80 text-sm mt-1">
          发给{recipient_name} · 选择要发送的内容
        </p>
      </div>

      {/* 内容项 */}
      <div className="p-4 space-y-3">
        {items.map((item) => {
          const info = typeLabels[item.item_type] || typeLabels.message
          const selected = selectedIds.includes(item.id)

          return (
            <motion.div
              key={item.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => toggleItem(item.id)}
              className={`relative p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                selected
                  ? 'border-sunset-300 bg-sunset-50/50'
                  : 'border-warm-100 bg-warm-50/30'
              }`}
            >
              {/* 选中指示器 */}
              <div
                className={`absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                  selected
                    ? 'bg-gradient-to-br from-sunset-400 to-sunset-500 text-white'
                    : 'border-2 border-warm-200 bg-white'
                }`}
              >
                {selected && <Check size={14} />}
              </div>

              <span
                className={`inline-block text-xs px-2 py-0.5 rounded-full bg-gradient-to-r ${info.color} text-white mb-2`}
              >
                {info.label}
              </span>

              {editingId === item.id ? (
                <div className="flex gap-2">
                  <input
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="flex-1 text-base border border-sunset-200 rounded-xl px-3 py-1.5 focus:outline-none focus:border-sunset-400"
                    autoFocus
                    onClick={(e) => e.stopPropagation()}
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      item.content = editText
                      setEditingId(null)
                    }}
                    className="text-sage-500"
                  >
                    <Check size={18} />
                  </button>
                </div>
              ) : (
                <p className="text-base text-gray-800 pr-8">
                  「{item.content}」
                </p>
              )}

              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setEditingId(item.id)
                  setEditText(item.content)
                }}
                className="mt-2 text-xs text-warm-400 flex items-center gap-1 hover:text-sunset-500"
              >
                <Edit3 size={12} /> 修改措辞
              </button>
            </motion.div>
          )
        })}
      </div>

      {/* 操作按钮 */}
      <div className="p-4 pt-0 flex gap-3">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={onCancel}
          className="flex-1 py-3 rounded-2xl border-2 border-warm-200 text-warm-500 font-medium transition-colors hover:bg-warm-50"
        >
          不发了
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => onApprove(selectedIds)}
          disabled={selectedIds.length === 0}
          className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-sunset-400 to-sunset-500 text-white font-medium shadow-warm disabled:opacity-40 flex items-center justify-center gap-2"
        >
          <Send size={16} /> 确认发送
        </motion.button>
      </div>
    </motion.div>
  )
}
