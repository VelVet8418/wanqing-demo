import { motion } from 'framer-motion'
import { Check, X, Eye, EyeOff, Share2 } from 'lucide-react'
import clsx from 'clsx'

const SENSITIVITY_COLORS = {
  '普通': 'bg-sage-100 text-sage-600',
  '敏感': 'bg-amber-50 text-amber-600',
  '私密': 'bg-red-50 text-red-500',
}

export default function MemoryCard({
  memory,
  onConfirm,
  onDelete,
  onToggleVisibility,
  compact = false,
}) {
  const { id, content, confirmed, sensitivity = '普通', source_date } = memory

  const dateStr = source_date
    ? new Date(source_date).toLocaleDateString('zh-CN', {
        month: 'short',
        day: 'numeric',
      })
    : ''

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      className={clsx(
        'bg-white rounded-2xl border shadow-card overflow-hidden transition-shadow hover:shadow-card-hover',
        confirmed ? 'border-sage-200' : 'border-sunset-200'
      )}
    >
      <div className="p-4">
        {/* 标签行 */}
        <div className="flex items-center gap-2 mb-2">
          <span
            className={clsx(
              'text-xs px-2 py-0.5 rounded-full font-medium',
              SENSITIVITY_COLORS[sensitivity]
            )}
          >
            {sensitivity}
          </span>
          {confirmed && (
            <span className="text-xs px-2 py-0.5 bg-sage-50 text-sage-600 rounded-full">
              ✓ 已确认
            </span>
          )}
          {dateStr && (
            <span className="text-xs text-warm-400 ml-auto">{dateStr}</span>
          )}
        </div>

        {/* 内容 */}
        <p className="text-base text-gray-800 leading-relaxed">{content}</p>

        {/* 操作按钮 */}
        {!compact && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-warm-100">
            {!confirmed && onConfirm && (
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => onConfirm(id)}
                className="flex items-center gap-1 text-sm px-3 py-1.5 bg-sage-50 text-sage-600 rounded-xl hover:bg-sage-100 transition-colors"
              >
                <Check size={14} /> 确认
              </motion.button>
            )}
            {onDelete && (
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => onDelete(id)}
                className="flex items-center gap-1 text-sm px-3 py-1.5 bg-red-50 text-red-400 rounded-xl hover:bg-red-100 transition-colors"
              >
                <X size={14} /> 删除
              </motion.button>
            )}
            {onToggleVisibility && (
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => onToggleVisibility(id)}
                className="flex items-center gap-1 text-sm px-3 py-1.5 bg-warm-50 text-warm-500 rounded-xl hover:bg-warm-100 transition-colors ml-auto"
              >
                <EyeOff size={14} /> 不再提起
              </motion.button>
            )}
          </div>
        )}
      </div>
    </motion.div>
  )
}
