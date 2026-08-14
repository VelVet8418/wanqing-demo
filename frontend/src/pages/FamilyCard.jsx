import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Heart, Send, CheckCircle2, MessageCircle } from 'lucide-react'
import FamilyCardDraft from '../components/FamilyCardDraft'
import {
  createFamilyCardDraft,
  approveFamilyCard,
  sendFamilyCard,
  familyRespond,
} from '../api/client'

export default function FamilyCard({ userId }) {
  const navigate = useNavigate()
  const [step, setStep] = useState('input') // input | draft | preview | sent | responded
  const [intention, setIntention] = useState('')
  const [draft, setDraft] = useState(null)
  const [cardId, setCardId] = useState(null)
  const [preview, setPreview] = useState('')
  const [familyResponse, setFamilyResponse] = useState('')
  const [responseResult, setResponseResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const quickIntentions = [
    '想女儿了，跟她说说话',
    '今天做了好吃的，想分享',
    '身体不太舒服，想让她知道',
    '想问问她最近忙不忙',
  ]

  const handleCreateDraft = async (text) => {
    setLoading(true)
    try {
      const result = await createFamilyCardDraft({
        user_id: userId,
        recipient_name: '小红',
        conversation_snippet: text,
        intention: text,
      })
      setDraft(result.draft)
      setCardId(result.card_id)
      setStep('draft')
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (selectedIds) => {
    setLoading(true)
    try {
      const result = await approveFamilyCard(cardId, selectedIds)
      if (result.status === 'approved') {
        setPreview(result.preview)
        setStep('preview')
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSend = async () => {
    setLoading(true)
    try {
      await sendFamilyCard(cardId)
      setStep('sent')
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleFamilyRespond = async () => {
    if (!familyResponse.trim()) return
    setLoading(true)
    try {
      const result = await familyRespond(cardId, familyResponse.trim())
      setResponseResult(result)
      setStep('responded')
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pb-24 min-h-screen"
    >
      {/* 顶栏 */}
      <div className="bg-white/90 backdrop-blur-lg border-b border-sunset-100 px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => (step === 'input' ? navigate('/') : setStep('input'))}
          className="w-9 h-9 rounded-full bg-warm-50 flex items-center justify-center"
        >
          <ArrowLeft size={18} className="text-warm-600" />
        </motion.button>
        <div className="flex items-center gap-2">
          <Heart size={18} className="text-pink-400" />
          <h2 className="text-lg font-display font-semibold text-gray-800">
            家情卡
          </h2>
        </div>
      </div>

      <div className="px-4 py-4">
        <AnimatePresence mode="wait">
          {/* Step 1: 输入意图 */}
          {step === 'input' && (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="bg-gradient-to-br from-pink-50 to-sunset-50 rounded-3xl p-6 mb-4">
                <h3 className="text-xl font-display font-semibold text-gray-800 mb-2">
                  想跟小红说什么？
                </h3>
                <p className="text-sm text-warm-500 mb-4">
                  告诉晚晴，我帮您整理好再发
                </p>

                <textarea
                  value={intention}
                  onChange={(e) => setIntention(e.target.value)}
                  placeholder="比如：今天包了饺子，想让小红知道..."
                  rows={3}
                  className="w-full bg-white rounded-2xl p-4 text-base border border-pink-100 focus:outline-none focus:border-sunset-300 resize-none mb-3"
                />

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleCreateDraft(intention)}
                  disabled={!intention.trim() || loading}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-pink-400 to-sunset-400 text-white font-medium shadow-warm disabled:opacity-40"
                >
                  {loading ? '正在整理...' : '帮我整理 ✨'}
                </motion.button>
              </div>

              <p className="text-sm text-warm-400 mb-3 px-1">
                快速选择 👇
              </p>
              <div className="space-y-2">
                {quickIntentions.map((q, i) => (
                  <motion.button
                    key={i}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      setIntention(q)
                      handleCreateDraft(q)
                    }}
                    className="w-full text-left p-4 bg-white rounded-2xl shadow-card hover:shadow-card-hover transition-shadow text-base text-gray-700"
                  >
                    {q}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 2: 草稿确认 */}
          {step === 'draft' && draft && (
            <motion.div
              key="draft"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <FamilyCardDraft
                draft={draft}
                onApprove={handleApprove}
                onCancel={() => setStep('input')}
              />
            </motion.div>
          )}

          {/* Step 3: 预览 */}
          {step === 'preview' && (
            <motion.div
              key="preview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="bg-white rounded-3xl shadow-warm p-6 mb-4">
                <h3 className="text-lg font-display font-semibold text-gray-800 mb-3">
                  📋 发送预览
                </h3>
                <div className="bg-warm-50 rounded-2xl p-4 text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {preview}
                </div>
              </div>
              <div className="flex gap-3">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setStep('draft')}
                  className="flex-1 py-3 rounded-2xl border-2 border-warm-200 text-warm-500 font-medium"
                >
                  再改改
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSend}
                  disabled={loading}
                  className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-sunset-400 to-sunset-500 text-white font-medium shadow-warm flex items-center justify-center gap-2"
                >
                  <Send size={16} /> 发送
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Step 4: 已发送 */}
          {step === 'sent' && (
            <motion.div
              key="sent"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="w-20 h-20 rounded-full bg-gradient-to-br from-sage-400 to-sage-500 flex items-center justify-center mx-auto mb-4"
              >
                <CheckCircle2 size={36} className="text-white" />
              </motion.div>
              <h3 className="text-xl font-display font-semibold text-gray-800 mb-2">
                已发给小红 💝
              </h3>
              <p className="text-warm-500 mb-6">
                等她回复您，我会第一时间告诉您
              </p>

              {/* Demo: 模拟家人回复 */}
              <div className="bg-warm-50 rounded-2xl p-4 text-left">
                <p className="text-sm text-warm-500 mb-2">
                  [Demo] 模拟家人回复：
                </p>
                <textarea
                  value={familyResponse}
                  onChange={(e) => setFamilyResponse(e.target.value)}
                  placeholder="小红的回复..."
                  rows={2}
                  className="w-full bg-white rounded-xl p-3 text-sm border border-warm-200 focus:outline-none mb-2 resize-none"
                />
                <button
                  onClick={handleFamilyRespond}
                  disabled={loading}
                  className="w-full py-2 rounded-xl bg-pink-400 text-white text-sm"
                >
                  模拟回复
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 5: 收到回复 */}
          {step === 'responded' && responseResult && (
            <motion.div
              key="responded"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-8"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring' }}
                className="w-16 h-16 rounded-full bg-gradient-to-br from-pink-400 to-rose-400 flex items-center justify-center mx-auto mb-4"
              >
                <MessageCircle size={28} className="text-white" />
              </motion.div>
              <div className="bg-white rounded-3xl shadow-warm p-6 text-left">
                <p className="text-base text-gray-800 leading-relaxed whitespace-pre-wrap">
                  {responseResult.notify_elder}
                </p>
              </div>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/chat')}
                className="mt-4 px-6 py-3 rounded-2xl bg-gradient-to-r from-sunset-400 to-sunset-500 text-white font-medium shadow-warm"
              >
                继续聊天 💬
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
