import React, { useState, useEffect } from 'react'
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, ActivityIndicator, Switch } from 'react-native'
import { supabase } from '../lib/supabase'

export default function AdminScreen({ user }) {
  const [tab, setTab] = useState('lessons')
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)

  // Form state
  const [lessonForm, setLessonForm] = useState({ title_vi:'', title_ja:'', description_vi:'', is_published: false })
  const [vocabForm, setVocabForm] = useState({ lesson_id:'', japanese:'', romaji:'', meaning_vi:'', meaning_my:'', meaning_ne:'', example_sentence:'' })
  const [quizForm, setQuizForm] = useState({ lesson_id:'', question_type:'multiple_choice', question_ja:'', question_vi:'', correct_answer:'', options:'' })
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadLessons() }, [])

  const loadLessons = async () => {
    const { data } = await supabase.from('lessons').select('*').order('order_index')
    setLessons(data || [])
    setLoading(false)
  }

  const saveLesson = async () => {
    if (!lessonForm.title_vi) return Alert.alert('Vui lòng nhập tên bài học (tiếng Việt)')
    setSaving(true)
    const { error } = await supabase.from('lessons').insert({
      ...lessonForm,
      order_index: lessons.length + 1
    })
    setSaving(false)
    if (error) return Alert.alert('Lỗi', error.message)
    Alert.alert('✅ Đã thêm bài học!')
    setLessonForm({ title_vi:'', title_ja:'', description_vi:'', is_published: false })
    loadLessons()
  }

  const togglePublish = async (lesson) => {
    await supabase.from('lessons').update({ is_published: !lesson.is_published }).eq('id', lesson.id)
    loadLessons()
  }

  const deleteLesson = (id) => {
    Alert.alert('Xóa bài học?', 'Hành động này không thể hoàn tác.', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Xóa', style: 'destructive', onPress: async () => {
        await supabase.from('lessons').delete().eq('id', id)
        loadLessons()
      }}
    ])
  }

  const saveVocab = async () => {
    if (!vocabForm.lesson_id || !vocabForm.japanese) return Alert.alert('Chọn bài học và nhập từ tiếng Nhật')
    setSaving(true)
    const { error } = await supabase.from('vocabulary').insert(vocabForm)
    setSaving(false)
    if (error) return Alert.alert('Lỗi', error.message)
    Alert.alert('✅ Đã thêm từ vựng!')
    setVocabForm(f => ({ ...f, japanese:'', romaji:'', meaning_vi:'', meaning_my:'', meaning_ne:'', example_sentence:'' }))
  }

  const saveQuiz = async () => {
    if (!quizForm.lesson_id || !quizForm.question_ja || !quizForm.correct_answer) return Alert.alert('Điền đầy đủ thông tin câu hỏi')
    setSaving(true)
    const opts = quizForm.question_type === 'multiple_choice'
      ? quizForm.options.split('\n').map(o => o.trim()).filter(Boolean)
      : null
    const { error } = await supabase.from('quizzes').insert({ ...quizForm, options: opts })
    setSaving(false)
    if (error) return Alert.alert('Lỗi', error.message)
    Alert.alert('✅ Đã thêm câu hỏi!')
    setQuizForm(f => ({ ...f, question_ja:'', question_vi:'', correct_answer:'', options:'' }))
  }

  const TABS = [{ id:'lessons', label:'📚 Bài học' }, { id:'vocab', label:'🔤 Từ vựng' }, { id:'quiz', label:'📝 Quiz' }]

  return (
    <ScrollView style={s.container}>
      <Text style={s.title}>👑 Trang Admin</Text>

      <View style={s.tabRow}>
        {TABS.map(t => (
          <TouchableOpacity key={t.id} style={[s.tabBtn, tab===t.id && s.tabActive]} onPress={() => setTab(t.id)}>
            <Text style={[s.tabText, tab===t.id && s.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── LESSONS TAB ── */}
      {tab === 'lessons' && (
        <>
          <Text style={s.sectionTitle}>Thêm bài học mới</Text>
          <View style={s.card}>
            <Field label="Tên bài (Tiếng Việt) *" value={lessonForm.title_vi} onChangeText={v => setLessonForm(f => ({...f, title_vi:v}))} placeholder="Chào hỏi cơ bản" />
            <Field label="Tên bài (Tiếng Nhật)" value={lessonForm.title_ja} onChangeText={v => setLessonForm(f => ({...f, title_ja:v}))} placeholder="基本的な挨拶" />
            <Field label="Mô tả" value={lessonForm.description_vi} onChangeText={v => setLessonForm(f => ({...f, description_vi:v}))} placeholder="Học các câu chào hỏi..." />
            <View style={s.switchRow}>
              <Text style={s.switchLabel}>Công khai ngay</Text>
              <Switch value={lessonForm.is_published} onValueChange={v => setLessonForm(f => ({...f, is_published:v}))} trackColor={{true:'#0F2D5A'}} />
            </View>
            <TouchableOpacity style={s.saveBtn} onPress={saveLesson} disabled={saving}>
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={s.saveBtnText}>+ Thêm bài học</Text>}
            </TouchableOpacity>
          </View>

          <Text style={s.sectionTitle}>Danh sách bài học ({lessons.length})</Text>
          {lessons.map(ls => (
            <View key={ls.id} style={s.lessonRow}>
              <View style={{flex:1}}>
                <Text style={s.lessonTitle}>{ls.title_vi}</Text>
                <Text style={s.lessonSub}>{ls.title_ja || 'Chưa có tên tiếng Nhật'}</Text>
              </View>
              <Switch value={ls.is_published} onValueChange={() => togglePublish(ls)} trackColor={{true:'#0F2D5A'}} />
              <TouchableOpacity onPress={() => deleteLesson(ls.id)} style={s.deleteBtn}>
                <Text style={s.deleteTxt}>🗑️</Text>
              </TouchableOpacity>
            </View>
          ))}
        </>
      )}

      {/* ── VOCAB TAB ── */}
      {tab === 'vocab' && (
        <>
          <Text style={s.sectionTitle}>Thêm từ vựng</Text>
          <View style={s.card}>
            <Text style={s.fieldLabel}>Chọn bài học *</Text>
            {lessons.map(ls => (
              <TouchableOpacity key={ls.id} style={[s.lessonPick, vocabForm.lesson_id===ls.id && s.lessonPickActive]} onPress={() => setVocabForm(f => ({...f, lesson_id: ls.id}))}>
                <Text style={[s.lessonPickText, vocabForm.lesson_id===ls.id && s.lessonPickTextActive]}>{ls.title_vi}</Text>
              </TouchableOpacity>
            ))}
            <Field label="Tiếng Nhật *" value={vocabForm.japanese} onChangeText={v => setVocabForm(f => ({...f, japanese:v}))} placeholder="おはようございます" />
            <Field label="Romaji" value={vocabForm.romaji} onChangeText={v => setVocabForm(f => ({...f, romaji:v}))} placeholder="Ohayou gozaimasu" />
            <Field label="Nghĩa (Tiếng Việt)" value={vocabForm.meaning_vi} onChangeText={v => setVocabForm(f => ({...f, meaning_vi:v}))} placeholder="Chào buổi sáng" />
            <Field label="Nghĩa (Myanmar)" value={vocabForm.meaning_my} onChangeText={v => setVocabForm(f => ({...f, meaning_my:v}))} placeholder="မင်္ဂလာနံနက်" />
            <Field label="Nghĩa (Nepal)" value={vocabForm.meaning_ne} onChangeText={v => setVocabForm(f => ({...f, meaning_ne:v}))} placeholder="शुभ बिहान" />
            <Field label="Ví dụ" value={vocabForm.example_sentence} onChangeText={v => setVocabForm(f => ({...f, example_sentence:v}))} placeholder="おはようございます、田中さん。" />
            <TouchableOpacity style={s.saveBtn} onPress={saveVocab} disabled={saving}>
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={s.saveBtnText}>+ Thêm từ vựng</Text>}
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* ── QUIZ TAB ── */}
      {tab === 'quiz' && (
        <>
          <Text style={s.sectionTitle}>Thêm câu hỏi</Text>
          <View style={s.card}>
            <Text style={s.fieldLabel}>Chọn bài học *</Text>
            {lessons.map(ls => (
              <TouchableOpacity key={ls.id} style={[s.lessonPick, quizForm.lesson_id===ls.id && s.lessonPickActive]} onPress={() => setQuizForm(f => ({...f, lesson_id: ls.id}))}>
                <Text style={[s.lessonPickText, quizForm.lesson_id===ls.id && s.lessonPickTextActive]}>{ls.title_vi}</Text>
              </TouchableOpacity>
            ))}
            <Text style={s.fieldLabel}>Loại câu hỏi</Text>
            <View style={s.typeRow}>
              {['multiple_choice','fill_blank'].map(type => (
                <TouchableOpacity key={type} style={[s.typeBtn, quizForm.question_type===type && s.typeBtnActive]} onPress={() => setQuizForm(f => ({...f, question_type: type}))}>
                  <Text style={[s.typeText, quizForm.question_type===type && s.typeTextActive]}>{type === 'multiple_choice' ? 'Trắc nghiệm' : 'Điền từ'}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Field label="Câu hỏi (Tiếng Nhật) *" value={quizForm.question_ja} onChangeText={v => setQuizForm(f => ({...f, question_ja:v}))} placeholder="ありがとう の意味は？" />
            <Field label="Câu hỏi (Tiếng Việt)" value={quizForm.question_vi} onChangeText={v => setQuizForm(f => ({...f, question_vi:v}))} placeholder="ありがとう nghĩa là gì?" />
            <Field label="Đáp án đúng *" value={quizForm.correct_answer} onChangeText={v => setQuizForm(f => ({...f, correct_answer:v}))} placeholder="Cảm ơn" />
            {quizForm.question_type === 'multiple_choice' && (
              <Field label="Các đáp án (mỗi dòng 1 đáp án, gồm cả đáp án đúng)" value={quizForm.options} onChangeText={v => setQuizForm(f => ({...f, options:v}))} placeholder={"Cảm ơn\nXin lỗi\nXin chào\nTạm biệt"} multiline />
            )}
            <TouchableOpacity style={s.saveBtn} onPress={saveQuiz} disabled={saving}>
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={s.saveBtnText}>+ Thêm câu hỏi</Text>}
            </TouchableOpacity>
          </View>
        </>
      )}
      <View style={{height:40}} />
    </ScrollView>
  )
}

const Field = ({ label, value, onChangeText, placeholder, multiline }) => (
  <>
    <Text style={s.fieldLabel}>{label}</Text>
    <TextInput style={[s.input, multiline && { height:100, textAlignVertical:'top' }]} value={value} onChangeText={onChangeText} placeholder={placeholder} multiline={multiline} />
  </>
)

const s = StyleSheet.create({
  container: { flex:1, backgroundColor:'#F8F9FB', padding:20 },
  title: { fontSize:20, fontWeight:'600', color:'#0F2D5A', marginBottom:16 },
  tabRow: { flexDirection:'row', gap:8, marginBottom:20 },
  tabBtn: { flex:1, padding:10, borderRadius:8, backgroundColor:'#fff', alignItems:'center', borderWidth:0.5, borderColor:'#E5E7EB' },
  tabActive: { backgroundColor:'#0F2D5A', borderColor:'#0F2D5A' },
  tabText: { fontSize:12, color:'#666' },
  tabTextActive: { color:'#fff', fontWeight:'500' },
  sectionTitle: { fontSize:15, fontWeight:'600', color:'#0F2D5A', marginBottom:10 },
  card: { backgroundColor:'#fff', borderRadius:16, padding:16, marginBottom:20, borderWidth:0.5, borderColor:'#E5E7EB' },
  fieldLabel: { fontSize:13, color:'#555', marginBottom:6, marginTop:12 },
  input: { borderWidth:0.5, borderColor:'#D1D5DB', borderRadius:8, padding:12, fontSize:14, color:'#111', backgroundColor:'#FAFAFA' },
  switchRow: { flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginTop:14 },
  switchLabel: { fontSize:14, color:'#333' },
  saveBtn: { backgroundColor:'#0F2D5A', borderRadius:10, padding:14, alignItems:'center', marginTop:16 },
  saveBtnText: { color:'#fff', fontWeight:'500', fontSize:15 },
  lessonRow: { flexDirection:'row', alignItems:'center', backgroundColor:'#fff', borderRadius:12, padding:12, marginBottom:8, borderWidth:0.5, borderColor:'#E5E7EB', gap:8 },
  lessonTitle: { fontSize:14, fontWeight:'500', color:'#111' },
  lessonSub: { fontSize:12, color:'#888', marginTop:2 },
  deleteBtn: { padding:4 },
  deleteTxt: { fontSize:18 },
  lessonPick: { padding:10, borderRadius:8, borderWidth:0.5, borderColor:'#E5E7EB', marginBottom:4 },
  lessonPickActive: { backgroundColor:'#EFF6FF', borderColor:'#1D4ED8' },
  lessonPickText: { fontSize:13, color:'#666' },
  lessonPickTextActive: { color:'#1D4ED8', fontWeight:'500' },
  typeRow: { flexDirection:'row', gap:8, marginBottom:4 },
  typeBtn: { flex:1, padding:10, borderRadius:8, borderWidth:0.5, borderColor:'#E5E7EB', alignItems:'center' },
  typeBtnActive: { backgroundColor:'#0F2D5A', borderColor:'#0F2D5A' },
  typeText: { fontSize:13, color:'#666' },
  typeTextActive: { color:'#fff', fontWeight:'500' },
})
