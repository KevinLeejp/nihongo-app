import React, { useEffect, useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { getLessons, getUserProgress, getProfile } from '../lib/supabase'
import { t } from '../i18n/translations'

const greet = () => {
  const h = new Date().getHours()
  if (h < 12) return '☀️'
  if (h < 18) return '🌤️'
  return '🌙'
}

export default function HomeScreen({ user, onSelectLesson }) {
  const [profile, setProfile] = useState(null)
  const [lessons, setLessons] = useState([])
  const [progress, setProgress] = useState([])
  const [loading, setLoading] = useState(true)
  const lang = profile?.language || 'vi'

  useEffect(() => {
    const load = async () => {
      const [p, { data: ls }, { data: pr }] = await Promise.all([
        getProfile(user.id),
        getLessons(),
        getUserProgress(user.id),
      ])
      setProfile(p)
      setLessons(ls || [])
      setProgress(pr || [])
      setLoading(false)
    }
    load()
  }, [])

  const getProgressForLesson = (lessonId) => progress.find(p => p.lesson_id === lessonId)
  const totalDone = progress.filter(p => p.completed).length
  const totalWords = progress.reduce((sum, p) => sum + (p.flashcard_done || 0), 0)

  if (loading) return <View style={s.center}><ActivityIndicator color="#0F2D5A" size="large" /></View>

  return (
    <ScrollView style={s.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={s.header}>
        <View>
          <Text style={s.greeting}>{greet()} Xin chào, {profile?.full_name?.split(' ').pop()}!</Text>
          <Text style={s.sub}>Hôm nay học được gì?</Text>
        </View>
        <View style={s.avatar}><Text style={s.avatarText}>{profile?.full_name?.[0] || 'U'}</Text></View>
      </View>

      {/* Stats */}
      <View style={s.statsRow}>
        <View style={s.stat}>
          <Text style={s.statN}>{totalWords}</Text>
          <Text style={s.statL}>{t(lang,'wordsLearned')}</Text>
        </View>
        <View style={s.stat}>
          <Text style={[s.statN, {color:'#BA7517'}]}>{profile?.streak || 0} 🔥</Text>
          <Text style={s.statL}>{t(lang,'dayStreak')}</Text>
        </View>
        <View style={s.stat}>
          <Text style={s.statN}>{profile?.xp || 0}</Text>
          <Text style={s.statL}>{t(lang,'xp')}</Text>
        </View>
      </View>

      {/* Lessons */}
      <Text style={s.sectionTitle}>{t(lang,'allLessons')}</Text>
      {lessons.map(lesson => {
        const prog = getProgressForLesson(lesson.id)
        const pct = prog?.completed ? 100 : prog ? 50 : 0
        const statusLabel = prog?.completed ? t(lang,'completed') : prog ? t(lang,'inProgress') : t(lang,'notStarted')
        const statusColor = prog?.completed ? '#166534' : prog ? '#854D0E' : '#1E40AF'
        const statusBg = prog?.completed ? '#DCFCE7' : prog ? '#FEF9C3' : '#DBEAFE'
        const titleKey = `title_${lang}`
        const title = lesson[titleKey] || lesson.title_vi

        return (
          <TouchableOpacity key={lesson.id} style={s.lessonCard} onPress={() => onSelectLesson(lesson)}>
            <View style={s.lessonTop}>
              <Text style={s.lessonTitle}>{title}</Text>
              <View style={[s.badge, {backgroundColor: statusBg}]}>
                <Text style={[s.badgeText, {color: statusColor}]}>{statusLabel}</Text>
              </View>
            </View>
            {lesson.description_vi && <Text style={s.lessonDesc}>{lesson.description_vi}</Text>}
            <View style={s.progressBar}>
              <View style={[s.progressFill, {width: `${pct}%`}]} />
            </View>
          </TouchableOpacity>
        )
      })}
      <View style={{height:32}} />
    </ScrollView>
  )
}

const s = StyleSheet.create({
  container: { flex:1, backgroundColor:'#F8F9FB', padding:20 },
  center: { flex:1, alignItems:'center', justifyContent:'center' },
  header: { flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:20 },
  greeting: { fontSize:18, fontWeight:'600', color:'#0F2D5A' },
  sub: { fontSize:13, color:'#888', marginTop:2 },
  avatar: { width:40, height:40, borderRadius:20, backgroundColor:'#1D4ED8', alignItems:'center', justifyContent:'center' },
  avatarText: { color:'#fff', fontSize:16, fontWeight:'500' },
  statsRow: { flexDirection:'row', gap:10, marginBottom:24 },
  stat: { flex:1, backgroundColor:'#fff', borderRadius:12, padding:12, alignItems:'center', borderWidth:0.5, borderColor:'#E5E7EB' },
  statN: { fontSize:20, fontWeight:'600', color:'#0F2D5A' },
  statL: { fontSize:11, color:'#888', marginTop:2, textAlign:'center' },
  sectionTitle: { fontSize:15, fontWeight:'600', color:'#0F2D5A', marginBottom:10 },
  lessonCard: { backgroundColor:'#fff', borderRadius:12, padding:14, marginBottom:10, borderWidth:0.5, borderColor:'#E5E7EB' },
  lessonTop: { flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:4 },
  lessonTitle: { fontSize:14, fontWeight:'500', color:'#111', flex:1, marginRight:8 },
  lessonDesc: { fontSize:12, color:'#888', marginBottom:8 },
  badge: { paddingHorizontal:8, paddingVertical:3, borderRadius:10 },
  badgeText: { fontSize:11, fontWeight:'500' },
  progressBar: { height:4, backgroundColor:'#F1F5F9', borderRadius:2, marginTop:6 },
  progressFill: { height:4, backgroundColor:'#0F2D5A', borderRadius:2 },
})
