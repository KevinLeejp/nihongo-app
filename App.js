import React, { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, StatusBar, ActivityIndicator } from 'react-native'
import { supabase, getProfile } from './src/lib/supabase'
import AuthScreen from './src/screens/AuthScreen'
import HomeScreen from './src/screens/HomeScreen'
import FlashcardScreen from './src/screens/FlashcardScreen'
import QuizScreen from './src/screens/QuizScreen'
import { LeaderboardScreen, ProfileScreen } from './src/screens/LeaderboardAndProfile'
import AdminScreen from './src/screens/AdminScreen'

const TABS = [
  { id:'home', label:'Trang chủ', icon:'🏠' },
  { id:'leaderboard', label:'Xếp hạng', icon:'🏆' },
  { id:'profile', label:'Cá nhân', icon:'👤' },
]

export default function App() {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('home')
  const [activeLesson, setActiveLesson] = useState(null)
  const [lessonTab, setLessonTab] = useState('flashcard') // flashcard | quiz

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session) loadProfile(session.user.id)
      else setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session) loadProfile(session.user.id)
      else { setProfile(null); setLoading(false) }
    })
    return () => subscription.unsubscribe()
  }, [])

  const loadProfile = async (uid) => {
    const p = await getProfile(uid)
    setProfile(p)
    setLoading(false)
  }

  if (loading) return (
    <View style={s.center}><ActivityIndicator size="large" color="#0F2D5A" /></View>
  )

  if (!session) return <AuthScreen onAuth={() => {}} />

  const user = session.user
  const isAdmin = profile?.role === 'admin'
  const lang = profile?.language || 'vi'

  // ── Lesson detail view ──
  if (activeLesson) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.lessonHeader}>
          <TouchableOpacity onPress={() => setActiveLesson(null)} style={s.backBtn}>
            <Text style={s.backText}>← Quay lại</Text>
          </TouchableOpacity>
          <Text style={s.lessonHeaderTitle} numberOfLines={1}>{activeLesson.title_vi}</Text>
          <View style={{width:60}} />
        </View>
        <View style={s.lessonTabs}>
          {['flashcard','quiz'].map(t => (
            <TouchableOpacity key={t} style={[s.lessonTab, lessonTab===t && s.lessonTabActive]} onPress={() => setLessonTab(t)}>
              <Text style={[s.lessonTabText, lessonTab===t && s.lessonTabTextActive]}>
                {t === 'flashcard' ? '📖 Flashcard' : '📝 Kiểm tra'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {lessonTab === 'flashcard'
          ? <FlashcardScreen lesson={activeLesson} user={user} lang={lang} onDone={() => setActiveLesson(null)} />
          : <QuizScreen lesson={activeLesson} user={user} lang={lang} onDone={() => setActiveLesson(null)} />
        }
      </SafeAreaView>
    )
  }

  // ── Main tabs ──
  const allTabs = isAdmin ? [...TABS, { id:'admin', label:'Admin', icon:'👑' }] : TABS

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#0F2D5A" />
      <View style={s.content}>
        {tab === 'home' && <HomeScreen user={user} onSelectLesson={(lesson) => { setActiveLesson(lesson); setLessonTab('flashcard') }} />}
        {tab === 'leaderboard' && <LeaderboardScreen user={user} />}
        {tab === 'profile' && <ProfileScreen user={user} onSignOut={() => setSession(null)} />}
        {tab === 'admin' && isAdmin && <AdminScreen user={user} />}
      </View>
      <View style={s.bottomNav}>
        {allTabs.map(t => (
          <TouchableOpacity key={t.id} style={s.navItem} onPress={() => setTab(t.id)}>
            <Text style={s.navIcon}>{t.icon}</Text>
            <Text style={[s.navLabel, tab===t.id && s.navLabelActive]}>{t.label}</Text>
            {tab === t.id && <View style={s.navIndicator} />}
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  safe: { flex:1, backgroundColor:'#0F2D5A' },
  center: { flex:1, alignItems:'center', justifyContent:'center', backgroundColor:'#F8F9FB' },
  content: { flex:1, backgroundColor:'#F8F9FB' },
  bottomNav: { flexDirection:'row', backgroundColor:'#fff', borderTopWidth:0.5, borderTopColor:'#E5E7EB', paddingBottom:4 },
  navItem: { flex:1, alignItems:'center', paddingTop:10, paddingBottom:6, position:'relative' },
  navIcon: { fontSize:20, marginBottom:2 },
  navLabel: { fontSize:10, color:'#888' },
  navLabelActive: { color:'#0F2D5A', fontWeight:'600' },
  navIndicator: { position:'absolute', top:0, left:'25%', right:'25%', height:2, backgroundColor:'#0F2D5A', borderRadius:1 },
  lessonHeader: { backgroundColor:'#0F2D5A', flexDirection:'row', alignItems:'center', padding:14, justifyContent:'space-between' },
  backBtn: { width:60 },
  backText: { color:'#B5D4F4', fontSize:14 },
  lessonHeaderTitle: { color:'#fff', fontSize:15, fontWeight:'500', flex:1, textAlign:'center' },
  lessonTabs: { flexDirection:'row', backgroundColor:'#fff', borderBottomWidth:0.5, borderBottomColor:'#E5E7EB' },
  lessonTab: { flex:1, paddingVertical:12, alignItems:'center' },
  lessonTabActive: { borderBottomWidth:2, borderBottomColor:'#0F2D5A' },
  lessonTabText: { fontSize:14, color:'#888' },
  lessonTabTextActive: { color:'#0F2D5A', fontWeight:'500' },
})
