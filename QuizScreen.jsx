import React, { useState } from 'react'
import { View, Text, TouchableOpacity, TextInput, StyleSheet, ScrollView } from 'react-native'
import { addXP, upsertProgress } from '../lib/supabase'
import { t } from '../i18n/translations'

export default function QuizScreen({ lesson, user, lang = 'vi', onDone }) {
  const quizzes = lesson?.quizzes || []
  const [idx, setIdx] = useState(0)
  const [selected, setSelected] = useState(null)
  const [fillAnswer, setFillAnswer] = useState('')
  const [answered, setAnswered] = useState(false)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  const current = quizzes[idx]

  const checkAnswer = async (ans) => {
    if (answered) return
    const correct = ans.trim().toLowerCase() === current.correct_answer.trim().toLowerCase()
    setSelected(ans)
    setAnswered(true)
    if (correct) {
      setScore(s => s + 1)
      await addXP(user.id, 10)
    }
  }

  const next = async () => {
    if (idx + 1 >= quizzes.length) {
      await upsertProgress(user.id, lesson.id, { quiz_done: quizzes.length, completed: score + 1 >= quizzes.length * 0.7 })
      setDone(true)
    } else {
      setIdx(idx + 1)
      setSelected(null)
      setFillAnswer('')
      setAnswered(false)
    }
  }

  if (!quizzes.length) return (
    <View style={s.center}><Text style={s.empty}>Bài học chưa có câu hỏi</Text></View>
  )

  if (done) return (
    <View style={s.center}>
      <Text style={s.doneIcon}>{score >= quizzes.length * 0.7 ? '🏆' : '📚'}</Text>
      <Text style={s.doneTitle}>{score >= quizzes.length * 0.7 ? 'Xuất sắc!' : 'Cố lên!'}</Text>
      <Text style={s.doneSub}>{score}/{quizzes.length} câu đúng · +{score * 10} XP</Text>
      <TouchableOpacity style={s.btn} onPress={onDone}><Text style={s.btnText}>Hoàn thành</Text></TouchableOpacity>
    </View>
  )

  const isMultiple = current.question_type === 'multiple_choice'
  const options = current.options || []
  const qText = lang === 'vi' ? current.question_vi : current.question_ja
  const isCorrect = (ans) => ans.trim().toLowerCase() === current.correct_answer.trim().toLowerCase()

  return (
    <ScrollView style={s.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={s.header}>
        <Text style={s.progress}>Câu {idx + 1}/{quizzes.length}</Text>
        <Text style={s.xpHint}>+10 XP / câu đúng</Text>
      </View>
      <View style={s.progressBar}><View style={[s.fill, { width: `${(idx/quizzes.length)*100}%` }]} /></View>

      <View style={s.questionCard}>
        <Text style={s.qLabel}>Chọn nghĩa đúng:</Text>
        <Text style={s.qJa}>{current.question_ja}</Text>
        {qText && <Text style={s.qSub}>{qText}</Text>}
      </View>

      {isMultiple ? (
        <View style={s.optGrid}>
          {options.map((opt, i) => {
            let bg = '#fff', border = '#E5E7EB', textColor = '#111'
            if (answered) {
              if (isCorrect(opt)) { bg = '#DCFCE7'; border = '#16A34A'; textColor = '#166534' }
              else if (opt === selected) { bg = '#FEE2E2'; border = '#DC2626'; textColor = '#991B1B' }
            } else if (opt === selected) { bg = '#EFF6FF'; border = '#1D4ED8' }
            return (
              <TouchableOpacity key={i} style={[s.optBtn, { backgroundColor: bg, borderColor: border }]} onPress={() => checkAnswer(opt)}>
                <Text style={[s.optText, { color: textColor }]}>{opt}</Text>
              </TouchableOpacity>
            )
          })}
        </View>
      ) : (
        <View style={s.fillBox}>
          <TextInput
            style={[s.fillInput, answered && (isCorrect(fillAnswer) ? s.fillCorrect : s.fillWrong)]}
            value={fillAnswer}
            onChangeText={setFillAnswer}
            placeholder="Nhập câu trả lời..."
            editable={!answered}
            autoCapitalize="none"
          />
          {!answered && (
            <TouchableOpacity style={s.checkBtn} onPress={() => checkAnswer(fillAnswer)}>
              <Text style={s.checkBtnText}>Kiểm tra</Text>
            </TouchableOpacity>
          )}
          {answered && (
            <Text style={s.answerReveal}>Đáp án: {current.correct_answer}</Text>
          )}
        </View>
      )}

      {answered && (
        <TouchableOpacity style={s.nextBtn} onPress={next}>
          <Text style={s.nextText}>{idx + 1 >= quizzes.length ? 'Xem kết quả' : 'Câu tiếp →'}</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  )
}

const s = StyleSheet.create({
  container: { flex:1, backgroundColor:'#F8F9FB', padding:20 },
  center: { flex:1, alignItems:'center', justifyContent:'center', padding:24 },
  header: { flexDirection:'row', justifyContent:'space-between', marginBottom:6 },
  progress: { fontSize:13, color:'#888' },
  xpHint: { fontSize:12, color:'#EF9F27', fontWeight:'500' },
  progressBar: { height:4, backgroundColor:'#E5E7EB', borderRadius:2, marginBottom:20 },
  fill: { height:4, backgroundColor:'#0F2D5A', borderRadius:2 },
  questionCard: { backgroundColor:'#0F2D5A', borderRadius:16, padding:24, alignItems:'center', marginBottom:20 },
  qLabel: { color:'#7BA3D4', fontSize:12, marginBottom:8 },
  qJa: { color:'#fff', fontSize:48, fontWeight:'400' },
  qSub: { color:'#B5D4F4', fontSize:14, marginTop:6 },
  optGrid: { flexDirection:'row', flexWrap:'wrap', gap:10 },
  optBtn: { width:'47%', padding:14, borderRadius:12, borderWidth:0.5, alignItems:'center' },
  optText: { fontSize:14, fontWeight:'500', textAlign:'center' },
  fillBox: { gap:12 },
  fillInput: { borderWidth:0.5, borderColor:'#D1D5DB', borderRadius:10, padding:14, fontSize:15, backgroundColor:'#fff' },
  fillCorrect: { borderColor:'#16A34A', backgroundColor:'#DCFCE7' },
  fillWrong: { borderColor:'#DC2626', backgroundColor:'#FEE2E2' },
  checkBtn: { backgroundColor:'#0F2D5A', padding:14, borderRadius:10, alignItems:'center' },
  checkBtnText: { color:'#fff', fontWeight:'500', fontSize:15 },
  answerReveal: { textAlign:'center', fontSize:14, color:'#888', fontStyle:'italic' },
  nextBtn: { marginTop:20, backgroundColor:'#1D4ED8', padding:14, borderRadius:10, alignItems:'center' },
  nextText: { color:'#fff', fontWeight:'500', fontSize:15 },
  doneIcon: { fontSize:56, marginBottom:12 },
  doneTitle: { fontSize:24, fontWeight:'600', color:'#0F2D5A', marginBottom:8 },
  doneSub: { fontSize:15, color:'#888', marginBottom:24 },
  btn: { backgroundColor:'#0F2D5A', paddingVertical:12, paddingHorizontal:32, borderRadius:10 },
  btnText: { color:'#fff', fontSize:15, fontWeight:'500' },
  empty: { fontSize:15, color:'#888' },
})
