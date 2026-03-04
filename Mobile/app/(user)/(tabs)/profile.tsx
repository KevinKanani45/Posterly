import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/auth-context';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ProfileScreen() {
  const { user, logout, refreshUser } = useAuth();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Sync name whenever user data arrives or changes
  useEffect(() => {
    if (user?.name) setName(user.name);
  }, [user?.name]);

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Error', 'Name cannot be empty'); return; }
    setSaving(true);
    try {
      await api.updateProfile({ name: name.trim() });
      await refreshUser();
      setEditing(false);
      Alert.alert('✅ Saved', 'Profile updated successfully.');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out', style: 'destructive', onPress: async () => {
          setLoggingOut(true);
          await logout();
        }
      }
    ]);
  };

  // Guard: show spinner if user not yet loaded
  if (!user) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#6C47FF" />
        <Text style={styles.loadText}>Loading profile…</Text>
      </SafeAreaView>
    );
  }

  const initials = (user?.name ?? '').split(' ').map((w: string) => w?.[0] ?? '').join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.fullName}>{user?.name ?? '–'}</Text>
          <View style={styles.roleBadge}>
            <Ionicons name="shield-checkmark-outline" size={13} color="#6C47FF" />
            <Text style={styles.roleText}>{(user?.role ?? 'user').toUpperCase()}</Text>
          </View>
        </View>

        {/* Info Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Account Details</Text>
            {!editing && (
              <TouchableOpacity onPress={() => { setName(user.name); setEditing(true); }}>
                <Ionicons name="pencil-outline" size={20} color="#6C47FF" />
              </TouchableOpacity>
            )}
          </View>

          {editing ? (
            <View style={styles.editForm}>
              <Input label="Full Name" value={name} onChangeText={setName} />
              <Input label="Email" value={user?.email ?? ''} editable={false} containerStyle={{ opacity: 0.55 }} />
              <View style={styles.editActions}>
                <Button title="Save" loading={saving} onPress={handleSave} style={styles.halfBtn} />
                <Button title="Cancel" variant="secondary" onPress={() => setEditing(false)} style={styles.halfBtn} />
              </View>
            </View>
          ) : (
            <View style={styles.fields}>
              <ProfileRow icon="person-outline" label="Name" value={user?.name ?? '–'} />
              <View style={styles.divider} />
              <ProfileRow icon="mail-outline" label="Email" value={user?.email ?? '–'} />
              <View style={styles.divider} />
              <ProfileRow
                icon="ellipse"
                label="Status"
                value={user?.status ?? 'active'}
                valueColor={(user?.status ?? 'active') === 'inactive' ? '#FF4757' : '#2ECC71'}
                iconColor={(user?.status ?? 'active') === 'inactive' ? '#FF4757' : '#2ECC71'}
              />
            </View>
          )}
        </View>

        {/* Sign Out */}
        <Button
          title="Sign Out"
          variant="danger"
          loading={loggingOut}
          onPress={handleLogout}
          style={styles.logoutBtn}
        />

        <Text style={styles.version}>Posterly v1.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function ProfileRow({
  icon, label, value, valueColor, iconColor
}: { icon: any; label: string; value: string; valueColor?: string; iconColor?: string }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={16} color={iconColor ?? '#9BA1A6'} />
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, valueColor ? { color: valueColor } : {}]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F7FC' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: '#F7F7FC' },
  loadText: { color: '#687076', fontSize: 14 },
  header: {
    paddingTop: 16,
    paddingBottom: 16,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F4F4F8',
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#11181C' },
  scroll: { padding: 20, gap: 16, paddingBottom: 40 },
  avatarSection: { alignItems: 'center', paddingVertical: 20, gap: 10 },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#6C47FF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6C47FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  avatarText: { color: '#fff', fontSize: 34, fontWeight: '800' },
  fullName: { fontSize: 20, fontWeight: '700', color: '#11181C' },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EEE9FF',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
  },
  roleText: { fontSize: 11, fontWeight: '700', color: '#6C47FF', letterSpacing: 0.8 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#11181C' },
  fields: { gap: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 10,
  },
  rowLabel: { fontSize: 14, color: '#687076', flex: 1 },
  rowValue: { fontSize: 14, fontWeight: '600', color: '#11181C', maxWidth: '55%', textAlign: 'right' },
  divider: { height: 1, backgroundColor: '#F4F4F8', marginLeft: 26 },
  editForm: { gap: 14 },
  editActions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  halfBtn: { flex: 1 },
  logoutBtn: { marginTop: 4 },
  version: { textAlign: 'center', fontSize: 11, color: '#C7C7CC', marginTop: 8 },
});
