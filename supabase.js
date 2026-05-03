import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// Auth
export const signUp = async (email, password, fullName, language = 'vi') => {
  return supabase.auth.signUp({
    email, password,
    options: { data: { full_name: fullName, language } }
  })
}

export const signIn = (email, password) =>
  supabase.auth.signInWithPassword({ email, password })

export const signOut = () => supabase.auth.signOut()

export const getProfile = async (userId) => {
  const { data } = await supabase.from('profiles').select('*').eq('id', userId).single()
  return data
}

// Lessons
export const getLessons = () =>
  supabase.from('lessons').select('*').eq('is_published', true).order('order_index')

export const getLessonDetail = (lessonId) =>
  supabase.from('lessons').select(`
    *, vocabulary(*), dialogues(*), quizzes(*)
  `).eq('id', lessonId).single()

// Progress
export const getUserProgress = (userId) =>
  supabase.from('user_progress').select('*, lessons(title_vi)').eq('user_id', userId)

export const upsertProgress = (userId, lessonId, data) =>
  supabase.from('user_progress').upsert({ user_id: userId, lesson_id: lessonId, ...data, updated_at: new Date() })

export const saveVocabResult = (userId, vocabId, remembered) =>
  supabase.from('vocab_results').upsert({ user_id: userId, vocab_id: vocabId, remembered, reviewed_at: new Date() })

// Leaderboard
export const getLeaderboard = () =>
  supabase.from('profiles').select('full_name, xp, streak, avatar_url').order('xp', { ascending: false }).limit(20)

// XP update
export const addXP = async (userId, points) => {
  const { data: profile } = await supabase.from('profiles').select('xp').eq('id', userId).single()
  return supabase.from('profiles').update({ xp: (profile?.xp || 0) + points }).eq('id', userId)
}
