import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/lib/api';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export default function AdminAILogsScreen() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLogs = useCallback(async () => {
    try {
      const result = await api.adminGetAIRequests();
      setLogs(result.data ?? []);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  if (loading) return <LoadingSpinner message="Loading AI logs…" />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>AI Request Log</Text>
        <Text style={styles.headerCount}>{logs.length} entries</Text>
      </View>

      <FlatList
        data={logs}
        keyExtractor={(_, i) => String(i)}
        renderItem={({ item }) => <LogRow log={item} />}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchLogs(); }} tintColor="#FF6B35" />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="pulse-outline" size={48} color="#C7C7CC" />
            <Text style={styles.emptyText}>No AI requests yet</Text>
          </View>
        }
      />
    </View>
  );
}

function LogRow({ log }: { log: any }) {
  const isSuccess = log.status === 'success' || log.status === 'completed';
  const dateStr = log.createdAt
    ? new Date(log.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '–';

  return (
    <View style={styles.row}>
      <View style={[styles.dot, isSuccess ? styles.dotSuccess : styles.dotFail]} />
      <View style={styles.rowInfo}>
        <Text style={styles.rowUser} numberOfLines={1}>
          {log.user?.name ?? log.userId ?? 'Unknown User'}
        </Text>
        <Text style={styles.rowPrompt} numberOfLines={2}>
          {log.prompt ?? log.requestType ?? 'AI Generation'}
        </Text>
        <Text style={styles.rowDate}>{dateStr}</Text>
      </View>
      <View style={[styles.statusBadge, isSuccess ? styles.badgeSuccess : styles.badgeFail]}>
        <Text style={[styles.statusText, isSuccess ? styles.textSuccess : styles.textFail]}>
          {isSuccess ? 'OK' : 'Fail'}
        </Text>
      </View>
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
  dot: { width: 10, height: 10, borderRadius: 5, flexShrink: 0 },
  dotSuccess: { backgroundColor: '#2ECC71' },
  dotFail: { backgroundColor: '#FF4757' },
  rowInfo: { flex: 1 },
  rowUser: { fontSize: 13, fontWeight: '700', color: '#11181C' },
  rowPrompt: { fontSize: 12, color: '#687076', marginTop: 2 },
  rowDate: { fontSize: 11, color: '#9BA1A6', marginTop: 4 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeSuccess: { backgroundColor: '#E8F9F0' },
  badgeFail: { backgroundColor: '#FFF0F0' },
  statusText: { fontSize: 11, fontWeight: '700' },
  textSuccess: { color: '#2ECC71' },
  textFail: { color: '#FF4757' },
  empty: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyText: { color: '#9BA1A6', fontSize: 14 },
});
