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
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/lib/api';
import { useAuth } from '@/context/auth-context';
import { PosterCard } from '@/components/ui/poster-card';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export default function HomeScreen() {
  const { user } = useAuth();
  const [posters, setPosters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPosters = useCallback(async () => {
    try {
      const result = await api.getPosters();
      setPosters(result.data ?? []);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchPosters(); }, [fetchPosters]);

  const handleDelete = async (id: string) => {
    Alert.alert('Delete Poster', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await api.deletePoster(id);
            setPosters(prev => prev.filter(p => p.id !== id));
          } catch (err: any) { Alert.alert('Error', err.message); }
        }
      },
    ]);
  };

  const handleDuplicate = async (id: string) => {
    try {
      const result = await api.duplicatePoster(id);
      setPosters(prev => [result.poster, ...prev]);
    } catch (err: any) { Alert.alert('Error', err.message); }
  };

  if (loading) return <LoadingSpinner message="Loading your posters..." />;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hi, {user?.name?.split(' ')[0]} 👋</Text>
          <Text style={styles.subtitle}>Your poster collection</Text>
        </View>
        <TouchableOpacity
          style={styles.createBtn}
          onPress={() => router.push('/(user)/create')}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {posters.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="images-outline" size={64} color="#C7C7CC" />
          <Text style={styles.emptyTitle}>No posters yet</Text>
          <Text style={styles.emptySub}>Tap + to generate your first poster with AI</Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            onPress={() => router.push('/(user)/create')}
          >
            <Text style={styles.emptyBtnText}>Create Poster</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={posters}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <PosterCard
              poster={item}
              onPress={() => router.push({ pathname: '/(user)/poster/[id]', params: { id: item.id } })}
              onDelete={() => handleDelete(item.id)}
              onDuplicate={() => handleDuplicate(item.id)}
            />
          )}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); fetchPosters(); }}
              tintColor="#6C47FF"
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F7FC' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F4F4F8',
  },
  greeting: { fontSize: 22, fontWeight: '800', color: '#11181C' },
  subtitle: { fontSize: 13, color: '#687076', marginTop: 2 },
  createBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#6C47FF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6C47FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  list: { padding: 16 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, gap: 12 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#11181C' },
  emptySub: { fontSize: 14, color: '#687076', textAlign: 'center' },
  emptyBtn: {
    marginTop: 8,
    backgroundColor: '#6C47FF',
    paddingHorizontal: 28,
    paddingVertical: 13,
    borderRadius: 14,
  },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
