import React, { useEffect, useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native'
import { getLeaderboard, getProfile, signOut } from '../lib/supabase'

// ── LEADERBOARD ──────────────────────────────────
export function LeaderboardScreen({ user }) {
  const [board, setBoard] = useState([])
  const [loading, setLoading] = useState(true)
  const [myProfile, setMyProfile] = useState(null)

  useEffect(() => {
    Promise.all([getLeaderboard(), getProfile(user.id)]).then(([{ data }, p]) => {
      setBoard(data || [])
      setMyProfile(p)
      setLoading(false)
    })
  }, [])

  const myRank = board.findIndex(b => b.full_name === myProfile?.full_name) + 1
  const medals = ['🥇','🥈','🥉']

  if (loading) return <View style={s.center}><ActivityIndicator color="#0F2D5A" /></View>

  return (
    <ScrollView style={s.container}>
      <Text style={s.title}>🏆 Bảng xếp hạng</Text>
      {myRank > 0 && (
        <View style={s.myRank}>
          <Text style={s.myRankText}>Hạng của bạn: #{myRank}</Text>
          <Text style={s.myXP}>{myProfile?.xp || 0} XP</Text>
        </View>
      )}
      {board.map((item, i) => (
        <View key={i} style={[s.row, i < 3 && s.topRow]}>
          <Text style={s.rank}>{medals[i] || `#${i+1}`}</Text>
          <View style={s.avatar}>
            <Text style={s.avatarText}>{item.full_name?.[0] || '?'}</Text>
          </View>
          <Text style={s.name} numberOfLines={1}>{item.full_name}</Text>
          <View style={s.right}>
            <Text style={s.xp}>{item.xp} XP</Text>
            {item.streak > 0 && <Text style={s.streak}>{item.streak}🔥</Text>}
          </View>
        </View>
      ))}
      <View style={{height:32}} />
    </ScrollView>
  )
}

// ── PROFILE ──────────────────────────────────────
export function ProfileScreen({ user, onSignOut }) {
  const [profile, setProfile] = useState(null)

  useEffect(() => { getProfile(user.id).then(setProfile) }, [])

  const handleSignOut = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Đăng xuất', style: 'destructive', onPress: async () => { await signOut(); onSignOut() } }
    ])
  }

  const langLabel = { vi:'Tiếng Việt 🇻🇳', ja:'日本語 🇯🇵', my:'မြန်မာ 🇲🇲', ne:'नेपाली 🇳🇵' }

  return (
    <ScrollView style={s.container}>
      <View style={s.profileHeader}>
        <View style={s.bigAvatar}>
          <Text style={s.bigAvatarText}>{profile?.full_name?.[0] || '?'}</Text>
        </View>
        <Text style={s.profileName}>{profile?.full_name}</Text>
        <Text style={s.profileLang}>{langLabel[profile?.language] || ''}</Text>
      </View>

      <View style={s.statsGrid}>
        {[
          { label: 'Điểm XP', val: profile?.xp || 0 },
          { label: 'Streak', val: `${profile?.streak || 0} 🔥` },
          { label: 'Vai trò', val: profile?.role === 'admin' ? '👑 Admin' : '🎓 Học viên' },
        ].map((item, i) => (
          <View key={i} style={s.statBox}>
            <Text style={s.statVal}>{item.val}</Text>
            <Text style={s.statLabel}>{item.label}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity style={s.signOutBtn} onPress={handleSignOut}>
        <Text style={s.signOutText}>Đăng xuất</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const s = StyleSheet.create({
  container: { flex:1, backgroundColor:'#F8F9FB', padding:20 },
  center: { flex:1, alignItems:'center', justifyContent:'center' },
  title: { fontSize:20, fontWeight:'600', color:'#0F2D5A', marginBottom:16 },
  myRank: { backgroundColor:'#0F2D5A', borderRadius:12, padding:14, flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:16 },
  myRankText: { color:'#fff', fontSize:14, fontWeight:'500' },
  myXP: { color:'#EF9F27', fontSize:15, fontWeight:'600' },
  row: { flexDirection:'row', alignItems:'center', backgroundColor:'#fff', borderRadius:12, padding:12, marginBottom:8, borderWidth:0.5, borderColor:'#E5E7EB', gap:10 },
  topRow: { borderColor:'#EF9F27', borderWidth:1 },
  rank: { fontSize:20, width:30, textAlign:'center' },
  avatar: { width:36, height:36, borderRadius:18, backgroundColor:'#DBEAFE', alignItems:'center', justifyContent:'center' },
  avatarText: { color:'#1D4ED8', fontWeight:'600', fontSize:15 },
  name: { flex:1, fontSize:14, color:'#111' },
  right: { alignItems:'flex-end' },
  xp: { fontSize:14, fontWeight:'600', color:'#0F2D5A' },
  streak: { fontSize:12, color:'#BA7517' },
  profileHeader: { alignItems:'center', paddingVertical:24 },
  bigAvatar: { width:80, height:80, borderRadius:40, backgroundColor:'#0F2D5A', alignItems:'center', justifyContent:'center', marginBottom:12 },
  bigAvatarText: { color:'#fff', fontSize:32, fontWeight:'500' },
  profileName: { fontSize:20, fontWeight:'600', color:'#0F2D5A', marginBottom:4 },
  profileLang: { fontSize:14, color:'#888' },
  statsGrid: { flexDirection:'row', gap:10, marginBottom:24 },
  statBox: { flex:1, backgroundColor:'#fff', borderRadius:12, padding:14, alignItems:'center', borderWidth:0.5, borderColor:'#E5E7EB' },
  statVal: { fontSize:18, fontWeight:'600', color:'#0F2D5A', marginBottom:4 },
  statLabel: { fontSize:11, color:'#888' },
  signOutBtn: { backgroundColor:'#FEE2E2', borderRadius:12, padding:14, alignItems:'center', borderWidth:0.5, borderColor:'#FECACA' },
  signOutText: { color:'#991B1B', fontWeight:'500', fontSize:15 },
})
