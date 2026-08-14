import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  BookOpen,
  Home,
  Briefcase,
  MapPin,
  Star,
  MessageSquare,
  Heart,
  Plus,
} from 'lucide-react'
import { getStories, generateStory, confirmStory } from '../api/client'

const CATEGORIES = [
  { key: 'family', label: '家的故事', icon: Home, color: 'from-pink-400 to-rose-400' },
  { key: 'youth', label: '年轻时候', icon: Star, color: 'from-amber-400 to-orange-400' },
  { key: 'work', label: '工作那些年', icon: Briefcase, color: 'from-blue-400 to-indigo-400' },
  { key: 'travel', label: '去过的地方', icon: MapPin, color: 'from-sage-400 to-emerald-400' },
  { key: 'life', label: '难忘的事', icon: Heart, color: 'from-purple-400 to-violet-400' },
  { key: 'message', label: '给孩子们的话', icon: MessageSquare, color: 'from-sunset-400 to-sunset-500' },
]

export default function Story({ userId }) {
  const navigate = useNavigate()
  const [stories, setStories] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState(null)
  const [showCreate, setShowCreate] = useState(false)
  const [createCategory, setCreateCategory] = useState('life')
  const [storyInput, setStoryInput] = useState('')
  const [generating, setGenerating] = useState(false)
  const [generatedStory, setGeneratedStory] = useState(null)

  const loadStories = () => {
    setLoading(true)
    getStories(userId)
      .then(setStories)
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadStories()
  }, [userId])

  const handleGenerate = async () => {
    if (!storyInput.trim()) return
    setGenerating(true)
    try {
      const result = await generateStory({
        user_id: userId,
        category: createCategory,
        conversation_snippet: storyInput.trim(),
      })
      setGeneratedStory(result)
    } catch (err) {
      console.error(err)
    } finally {
      setGenerating(false)
    }
  }

  const handleConfirm = async () => {
    if (!generatedStory) return
    try {
      await confirmStory(generatedStory.story_id)
      setGeneratedStory(null)
      setShowCreate(false)
      setStoryInput('')
      loadStories()
    } catch (err) {
      console.error(err)
    }
  }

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
          <div className="flex items-center gap-2">
            <BookOpen size={18} className="text-sunset-500" />
            <h2 className="text-lg font-display font-semibold text-gray-800">
              我的故事
            </h2>
          </div>
        </div>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => setShowCreate(!showCreate)}
          className="w-9 h-9 rounded-full bg-sunset-50 flex items-center justify-center"
        >
          <Plus size={18} className="text-sunset-500" />
        </motion.button>
      </div>

      {/* 分类入口 */}
      {!activeCategory && !showCreate && (
        <div className="px-4 py-4">
          <h3 className="text-base font-semibold text-gray-700 mb-3">
            故事分类 📖
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {CATEGORIES.map((cat, i) => {
              const count =
                stories?.grouped?.[cat.key]?.length || 0
              return (
                <motion.button
                  key={cat.key}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setActiveCategory(cat.key)}
                  className="bg-white rounded-2xl p-4 shadow-card hover:shadow-card-hover transition-all text-left"
                >
                  <div
                    className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center mb-2`}
                  >
                    <cat.icon size={20} className="text-white" />
                  </div>
                  <h4 className="text-base font-semibold text-gray-800">
                    {cat.label}
                  </h4>
                  <p className="text-sm text-warm-400 mt-0.5">
                    {count} 个故事
                  </p>
                </motion.button>
              )
            })}
          </div>
        </div>
      )}

      {/* 分类详情 */}
      {activeCategory && !showCreate && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="px-4 py-4"
        >
          <button
            onClick={() => setActiveCategory(null)}
            className="text-sm text-sunset-500 mb-3 flex items-center gap-1"
          >
            <ArrowLeft size={14} /> 返回分类
          </button>

          <h3 className="text-xl font-display font-semibold text-gray-800 mb-4">
            {CATEGORIES.find((c) => c.key === activeCategory)?.label}
          </h3>

          {(stories?.grouped?.[activeCategory] || []).length === 0 ? (
            <div className="text-center py-12 text-warm-400">
              <BookOpen size={40} className="mx-auto mb-3 text-warm-300" />
              <p>这里还没有故事</p>
              <p className="text-sm mt-1">和晚晴聊聊天，记录人生故事</p>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setCreateCategory(activeCategory)
                  setShowCreate(true)
                }}
                className="mt-4 px-6 py-2 rounded-xl bg-sunset-500 text-white text-sm"
              >
                创建故事
              </motion.button>
            </div>
          ) : (
            <div className="space-y-4">
              {stories.grouped[activeCategory].map((story) => (
                <motion.div
                  key={story.story_id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl shadow-card p-5"
                >
                  <h4 className="text-lg font-display font-semibold text-gray-800 mb-2">
                    {story.title}
                  </h4>
                  <p className="text-base text-gray-700 leading-relaxed mb-3">
                    {story.content}
                  </p>
                  {story.memorable_quote && (
                    <div className="bg-sunset-50 rounded-xl p-3 border-l-4 border-sunset-300">
                      <p className="text-sm text-sunset-700 italic">
                        「{story.memorable_quote}」
                      </p>
                    </div>
                  )}
                  <p className="text-xs text-warm-400 mt-3">
                    {new Date(story.created_at).toLocaleDateString('zh-CN')}
                  </p>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* 创建故事 */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="px-4 py-4"
          >
            <div className="bg-gradient-to-br from-warm-50 to-sunset-50 rounded-3xl p-6">
              <h3 className="text-xl font-display font-semibold text-gray-800 mb-2">
                记录一个故事 ✍️
              </h3>
              <p className="text-sm text-warm-500 mb-4">
                把您想记录的事情说出来，晚晴帮您整理成故事
              </p>

              {/* 分类选择 */}
              <div className="flex flex-wrap gap-2 mb-4">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.key}
                    onClick={() => setCreateCategory(cat.key)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                      createCategory === cat.key
                        ? 'bg-sunset-500 text-white'
                        : 'bg-white text-warm-500'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <textarea
                value={storyInput}
                onChange={(e) => setStoryInput(e.target.value)}
                placeholder="说说那个故事...比如：我年轻时候在工厂工作，认识了你们爸..."
                rows={4}
                className="w-full bg-white rounded-2xl p-4 text-base border border-warm-200 focus:outline-none focus:border-sunset-300 resize-none mb-3"
              />

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowCreate(false)
                    setGeneratedStory(null)
                  }}
                  className="flex-1 py-3 rounded-2xl border-2 border-warm-200 text-warm-500"
                >
                  取消
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={!storyInput.trim() || generating}
                  className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-sunset-400 to-sunset-500 text-white font-medium shadow-warm disabled:opacity-40"
                >
                  {generating ? '正在创作...' : '生成故事 ✨'}
                </button>
              </div>
            </div>

            {/* 生成结果 */}
            {generatedStory && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 bg-white rounded-3xl shadow-warm p-6"
              >
                <h4 className="text-lg font-display font-semibold text-gray-800 mb-3">
                  {generatedStory.title}
                </h4>
                <p className="text-base text-gray-700 leading-relaxed mb-3">
                  {generatedStory.content}
                </p>
                {generatedStory.memorable_quote && (
                  <div className="bg-sunset-50 rounded-xl p-3 border-l-4 border-sunset-300 mb-4">
                    <p className="text-sm text-sunset-700 italic">
                      「{generatedStory.memorable_quote}」
                    </p>
                  </div>
                )}
                <div className="flex gap-3">
                  <button
                    onClick={() => setGeneratedStory(null)}
                    className="flex-1 py-2 rounded-xl border border-warm-200 text-warm-500 text-sm"
                  >
                    重新生成
                  </button>
                  <button
                    onClick={handleConfirm}
                    className="flex-1 py-2 rounded-xl bg-sage-500 text-white text-sm"
                  >
                    ✓ 收入故事库
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
