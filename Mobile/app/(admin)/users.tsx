import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/lib/api';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export default function AdminUsersScreen() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      const result = await api.adminGetUsers();
      setUsers(result.data ?? []);
    } catch (err: any) { Alert.alert('Error', err.message); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const toggleStatus = (u: any) => {
    const newStatus = u.status === 'active' ? 'inactive' : 'active';
    Alert.alert(
      `${newStatus === 'active' ? 'Activate' : 'Deactivate'} User`,
      `Set ${u.name} as ${newStatus}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm', onPress: async () => {
            try {
              await api.adminUpdateUserStatus(u.id, newStatus);
              setUsers(prev => prev.map(x => x.id === u.id ? { ...x, status: newStatus } : x));
            } catch (err: any) { Alert.alert('Error', err.message); }
          }
        }
      ]
    );
  };

  if (loading) return <LoadingSpinner message="Loading users…" />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Users</Text>
        <Text style={styles.headerCount}>{users.length} total</Text>
      </View>
      <FlatList
        data={users}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <UserRow user={item} onToggle={toggleStatus} />}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchUsers(); }} tintColor="#FF6B35" />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="people-outline" size={48} color="#C7C7CC" />
            <Text style={styles.emptyText}>No users found</Text>
          </View>
        }
      />
    </View>
  );
}

function UserRow({ user, onToggle }: { user: any; onToggle: (u: any) => void }) {
  const isActive = user.status === 'active';
  const initials = (user.name ?? 'U').split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2);
  const isAdmin = user.role === 'admin';

  return (
    <View style={styles.row}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name}>{user.name}</Text>
          {isAdmin && (
            <View style={styles.adminBadge}>
              <Text style={styles.adminBadgeText}>Admin</Text>
            </View>
          )}
        </View>
        <Text style={styles.email}>{user.email}</Text>
      </View>
      <TouchableOpacity
        style={[styles.statusBtn, isActive ? styles.statusActive : styles.statusInactive]}
        onPress={() => onToggle(user)}
      >
        <Text style={[styles.statusText, !isActive && { color: '#FF4757' }]}>
          {isActive ? 'Active' : 'Inactive'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F7FC' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F4F4F8',
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#11181C' },
  headerCount: { fontSize: 13, color: '#687076' },
  list: { padding: 16, gap: 10 },
  row: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#6C47FF',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  info: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: 14, fontWeight: '700', color: '#11181C' },
  adminBadge: { backgroundColor: '#EEE9FF', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  adminBadgeText: { fontSize: 10, fontWeight: '700', color: '#6C47FF' },
  email: { fontSize: 12, color: '#687076', marginTop: 2 },
  statusBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  statusActive: { backgroundColor: '#E8F9F0' },
  statusInactive: { backgroundColor: '#FFF0F0' },
  statusText: { fontSize: 12, fontWeight: '700', color: '#2ECC71' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 12 },
  emptyText: { color: '#9BA1A6', fontSize: 15 },
});
