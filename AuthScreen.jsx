import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native'
import { signIn, signUp } from '../lib/supabase'

const LANGS = [
  { code: 'vi', label: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'ja', label: '日本語', flag: '🇯🇵' },
  { code: 'my', label: 'မြန်မာ', flag: '🇲🇲' },
  { code: 'ne', label: 'नेपाली', flag: '🇳🇵' },
]

export default function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [lang, setLang] = useState('vi')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!email || !password) return Alert.alert('Vui lòng điền đầy đủ thông tin')
    setLoading(true)
    try {
      if (mode === 'login') {
        const { error } = await signIn(email, password)
        if (error) throw error
      } else {
        if (!fullName) return Alert.alert('Vui lòng nhập họ tên')
        const { error } = await signUp(email, password, fullName, lang)
        if (error) throw error
        Alert.alert('Đăng ký thành công!', 'Vui lòng kiểm tra email để xác nhận tài khoản.')
      }
    } catch (e) {
      Alert.alert('Lỗi', e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
      <View style={s.logo}><Text style={s.logoText}>日</Text></View>
      <Text style={s.appName}>Nihongo Nội Bộ</Text>
      <Text style={s.sub}>Học tiếng Nhật cùng đồng nghiệp</Text>

      <View style={s.card}>
        <View style={s.tabs}>
          <TouchableOpacity style={[s.tab, mode==='login' && s.tabActive]} onPress={()=>setMode('login')}>
            <Text style={[s.tabText, mode==='login' && s.tabTextActive]}>Đăng nhập</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.tab, mode==='register' && s.tabActive]} onPress={()=>setMode('register')}>
            <Text style={[s.tabText, mode==='register' && s.tabTextActive]}>Đăng ký</Text>
          </TouchableOpacity>
        </View>

        {mode === 'register' && (
          <>
            <Text style={s.label}>Họ và tên</Text>
            <TextInput style={s.input} value={fullName} onChangeText={setFullName} placeholder="Nguyễn Văn A" />
            <Text style={s.label}>Ngôn ngữ giao diện</Text>
            <View style={s.langRow}>
              {LANGS.map(l => (
                <TouchableOpacity key={l.code} style={[s.langBtn, lang===l.code && s.langBtnActive]} onPress={()=>setLang(l.code)}>
                  <Text style={s.langFlag}>{l.flag}</Text>
                  <Text style={[s.langLabel, lang===l.code && s.langLabelActive]}>{l.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        <Text style={s.label}>Email</Text>
        <TextInput style={s.input} value={email} onChangeText={setEmail} placeholder="you@company.com" keyboardType="email-address" autoCapitalize="none" />

        <Text style={s.label}>Mật khẩu</Text>
        <TextInput style={s.input} value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry />

        <TouchableOpacity style={s.btn} onPress={handleSubmit} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>{mode==='login' ? 'Đăng nhập' : 'Tạo tài khoản'}</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

const s = StyleSheet.create({
  container: { flexGrow:1, padding:24, backgroundColor:'#F8F9FB', alignItems:'center', justifyContent:'center' },
  logo: { width:72, height:72, borderRadius:36, backgroundColor:'#0F2D5A', alignItems:'center', justifyContent:'center', marginBottom:12 },
  logoText: { color:'#fff', fontSize:32, fontWeight:'500' },
  appName: { fontSize:22, fontWeight:'600', color:'#0F2D5A', marginBottom:4 },
  sub: { fontSize:14, color:'#888', marginBottom:32 },
  card: { width:'100%', backgroundColor:'#fff', borderRadius:16, padding:20, shadowColor:'#000', shadowOpacity:0.06, shadowRadius:12, elevation:3 },
  tabs: { flexDirection:'row', backgroundColor:'#F1F5F9', borderRadius:8, padding:3, marginBottom:20 },
  tab: { flex:1, paddingVertical:8, alignItems:'center', borderRadius:6 },
  tabActive: { backgroundColor:'#fff', shadowColor:'#000', shadowOpacity:0.08, shadowRadius:4, elevation:2 },
  tabText: { fontSize:14, color:'#888' },
  tabTextActive: { color:'#0F2D5A', fontWeight:'500' },
  label: { fontSize:13, color:'#555', marginBottom:6, marginTop:12 },
  input: { borderWidth:0.5, borderColor:'#D1D5DB', borderRadius:8, padding:12, fontSize:14, color:'#111', backgroundColor:'#FAFAFA' },
  langRow: { flexDirection:'row', flexWrap:'wrap', gap:6 },
  langBtn: { paddingVertical:6, paddingHorizontal:10, borderRadius:8, borderWidth:0.5, borderColor:'#E5E7EB', flexDirection:'row', alignItems:'center', gap:4 },
  langBtnActive: { borderColor:'#0F2D5A', backgroundColor:'#EFF6FF' },
  langFlag: { fontSize:14 },
  langLabel: { fontSize:12, color:'#666' },
  langLabelActive: { color:'#0F2D5A', fontWeight:'500' },
  btn: { backgroundColor:'#0F2D5A', borderRadius:8, padding:14, alignItems:'center', marginTop:20 },
  btnText: { color:'#fff', fontSize:15, fontWeight:'500' },
})
