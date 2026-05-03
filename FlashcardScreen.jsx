import React, { useState, useEffect } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native'
import { saveVocabResult, addXP, upsertProgress } from '../lib/supabase'
import { t } from '../i18n/translations'

export default function FlashcardScreen({ lesson, user, lang = 'vi', onDone }) {
  const vocab = lesson?.vocabulary || []
  const [idx, setIdx] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [score, setScore] = useState({ right: 0, total: 0 })
  const [done, setDone] = useState(false)
  const [saving, setSaving] = useState(false)

  const current = vocab[idx]

  const reveal = () => setRevealed(true)

  const mark = async (remembered) => {
    if (!revealed) { reveal(); return }
    setSaving(true)
    await saveVocabResult(user.id, current.id, remembered)
    if (remembered) await addXP(user.id, 5)
    setSaving(false)
    const newScore = { right: score.right + (remembered ? 1 : 0), total: score.total + 1 }
    setScore(newScore)
    if (idx + 1 >= vocab.length) {
      await upsertProgress(user.id, lesson.id, { flashcard_done: vocab.length })
      setDone(true)
    } else {
      setIdx(idx + 1)
      setRevealed(false)
    }
  }

  const meaning = lang === 'my' ? current?.meaning_my : lang === 'ne' ? current?.meaning_ne : current?.meaning_vi

  if (!vocab.length) return (
    <View style={s.center}><Text style={s.empty}>Bài học chưa có từ vựng</Text></View>
  )

  if (done) return (
    <View style={s.center}>
      <Text style={s.doneIcon}>🎉</Text>
      <Text style={s.doneTitle}>Hoàn thành!</Text>
      <Text style={s.doneSub}>Đúng {score.right}/{score.total} từ · +{score.right * 5} XP</Text>
      <TouchableOpacity style={s.btn} onPress={onDone}><Text style={s.btnText}>Quay lại bài học</Text></TouchableOpacity>
    </View>
  )

  return (
    <View style={s.container}>
      <Text style={s.progress}>{t(lang,'flashcard')} · {idx + 1}/{vocab.length}</Text>
      <View style={s.progressBar}><View style={[s.progressFill, { width: `${((idx)/vocab.length)*100}%` }]} /></View>

      <TouchableOpacity style={s.card} onPress={reveal} activeOpacity={0.85}>
        <Text style={s.japanese}>{current?.japanese}</Text>
        {current?.romaji && <Text style={s.romaji}>{current.romaji}</Text>}
        {!revealed && <Text style={s.hint}>{t(lang,'tapToReveal')}</Text>}
        {revealed && <Text style={s.meaning}>{meaning}</Text>}
        {revealed && current?.example_sentence && (
          <Text style={s.example}>{current.example_sentence}</Text>
        )}
      </TouchableOpacity>

      <View style={s.btnRow}>
        <TouchableOpacity style={[s.actionBtn, s.wrongBtn]} onPress={() => mark(false)} disabled={saving}>
          <Text style={s.wrongText}>✗ {t(lang,'forgot')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.actionBtn, s.rightBtn]} onPress={() => mark(true)} disabled={saving}>
          {saving ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.rightText}>✓ {t(lang,'remembered')}</Text>}
        </TouchableOpacity>
      </View>
      <Text style={s.scoreText}>Đúng: {score.right}/{score.total}</Text>
    </View>
  )
}

const s = StyleSheet.create({
  container: { flex:1, backgroundColor:'#F8F9FB', padding:20 },
  center: { flex:1, alignItems:'center', justifyContent:'center', padding:24 },
  progress: { fontSize:13, color:'#888', marginBottom:6, textAlign:'center' },
  progressBar: { height:4, backgroundColor:'#E5E7EB', borderRadius:2, marginBottom:24 },
  progressFill: { height:4, backgroundColor:'#0F2D5A', borderRadius:2 },
  card: { flex:1, backgroundColor:'#fff', borderRadius:20, padding:28, alignItems:'center', justifyContent:'center', borderWidth:0.5, borderColor:'#E5E7EB', shadowColor:'#000', shadowOpacity:0.05, shadowRadius:10, elevation:2 },
  japanese: { fontSize:64, color:'#0F2D5A', marginBottom:8 },
  romaji: { fontSize:18, color:'#888', marginBottom:16 },
  hint: { fontSize:14, color:'#BDBDBD', fontStyle:'italic' },
  meaning: { fontSize:22, fontWeight:'600', color:'#1D4ED8', marginTop:12 },
  example: { fontSize:13, color:'#888', marginTop:12, textAlign:'center', fontStyle:'italic' },
  btnRow: { flexDirection:'row', gap:12, marginTop:20, marginBottom:8 },
  actionBtn: { flex:1, padding:14, borderRadius:12, alignItems:'center' },
  wrongBtn: { backgroundColor:'#FEE2E2', borderWidth:0.5, borderColor:'#FECACA' },
  rightBtn: { backgroundColor:'#0F2D5A' },
  wrongText: { color:'#991B1B', fontWeight:'500', fontSize:15 },
  rightText: { color:'#fff', fontWeight:'500', fontSize:15 },
  scoreText: { textAlign:'center', fontSize:13, color:'#888' },
  doneIcon: { fontSize:56, marginBottom:12 },
  doneTitle: { fontSize:24, fontWeight:'600', color:'#0F2D5A', marginBottom:8 },
  doneSub: { fontSize:15, color:'#888', marginBottom:24 },
  btn: { backgroundColor:'#0F2D5A', paddingVertical:12, paddingHorizontal:32, borderRadius:10 },
  btnText: { color:'#fff', fontSize:15, fontWeight:'500' },
  empty: { fontSize:15, color:'#888' },
})
