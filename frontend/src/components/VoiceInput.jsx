import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Mic, MicOff, Send } from 'lucide-react'

export default function VoiceInput({ onSend, disabled }) {
  const [text, setText] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const inputRef = useRef(null)

  const handleSend = () => {
    const msg = text.trim()
    if (!msg || disabled) return
    onSend(msg)
    setText('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false)
      // Demo: 模拟语音识别结果
      setText('今天天气真好，出去走了一圈')
    } else {
      setIsRecording(true)
    }
  }

  return (
    <div className="flex items-end gap-2 p-3 bg-white/80 backdrop-blur-lg border-t border-sunset-100">
      {/* 语音按钮 */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={toggleRecording}
        className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
          isRecording
            ? 'bg-red-500 text-white animate-pulse'
            : 'bg-sunset-50 text-sunset-500 hover:bg-sunset-100'
        }`}
      >
        {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
      </motion.button>

      {/* 文字输入 */}
      <div className="flex-1 relative">
        <textarea
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isRecording ? '正在听您说...' : '说点什么吧...'}
          disabled={disabled || isRecording}
          rows={1}
          className="w-full resize-none bg-warm-50 border border-warm-200 rounded-2xl px-4 py-2.5 text-base text-gray-800 placeholder-warm-400 focus:outline-none focus:border-sunset-300 focus:ring-2 focus:ring-sunset-100 transition-all disabled:opacity-50"
          style={{ maxHeight: '120px' }}
        />
      </div>

      {/* 发送按钮 */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={handleSend}
        disabled={!text.trim() || disabled}
        className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-sunset-400 to-sunset-500 text-white flex items-center justify-center shadow-warm disabled:opacity-40 disabled:shadow-none transition-all"
      >
        <Send size={17} />
      </motion.button>
    </div>
  )
}
