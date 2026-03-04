import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api, resolveImageUrl } from '@/lib/api';

export default function PosterDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [poster, setPoster] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.getPoster(id as string)
      .then(r => setPoster(r.poster))
      .catch(err => {
        Alert.alert('Error', err.message || 'Could not load poster');
        router.back();
      })
      .finally(() => setLoading(false));
  }, [id]);

  // Share the direct download URL — on Android this opens the share sheet
  // so users can "Save image" or send to WhatsApp / Gallery / Drive etc.
  const handleSave = async () => {
    const rawUrl = poster?.fileUrl || poster?.thumbnailUrl;
    if (!rawUrl) { Alert.alert('No image', 'Poster has no image yet.'); return; }
    const fullUrl = resolveImageUrl(rawUrl)!;
    try {
      await Share.share({
        message: fullUrl,
        url: fullUrl, // iOS uses this field
        title: 'Save Poster',
      });
    } catch (err: any) {
      if (err.message !== 'User did not share') {
        Alert.alert('Error', err.message);
      }
    }
  };

  const handleRegenerate = () => {
    Alert.alert('Regenerate?', 'This will create a fresh AI design for this poster.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Regenerate', onPress: async () => {
          setRegenerating(true);
          try {
            const result = await api.regeneratePoster(id as string);
            setPoster(result.poster);
            Alert.alert('✨ Done!', 'A fresh design has been created.');
          } catch (err: any) { Alert.alert('Error', err.message); }
          finally { setRegenerating(false); }
        }
      }
    ]);
  };

  const handleDelete = () => {
    Alert.alert('Delete Poster', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          setDeleting(true);
          try {
            await api.deletePoster(id as string);
            router.back();
          } catch (err: any) {
            Alert.alert('Error', err.message);
            setDeleting(false);
          }
        }
      }
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#6C47FF" />
        <Text style={styles.loadingText}>Loading poster…</Text>
      </SafeAreaView>
    );
  }

  if (!poster) return null;

  const imageUrl = resolveImageUrl(poster.thumbnailUrl || poster.fileUrl);
  const dateStr = poster.createdAt
    ? new Date(poster.createdAt).toLocaleDateString('en-US', {
        month: 'long', day: 'numeric', year: 'numeric',
      })
    : '';

  return (
    <SafeAreaView style={styles.container}>
      {/* Nav */}
      <View style={styles.nav}>
        <TouchableOpacity onPress={() => router.back()} style={styles.navBtn}>
          <Ionicons name="chevron-back" size={26} color="#11181C" />
        </TouchableOpacity>
        <Text style={styles.navTitle} numberOfLines={1}>
          {poster.title ?? 'Your Poster'}
        </Text>
        <TouchableOpacity onPress={handleDelete} style={styles.navBtn} disabled={deleting}>
          {deleting
            ? <ActivityIndicator size="small" color="#FF4757" />
            : <Ionicons name="trash-outline" size={22} color="#FF4757" />}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Poster image */}
        <View style={styles.imageCard}>
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.image}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <ActivityIndicator size="large" color="#6C47FF" />
              <Text style={styles.imagePlaceholderText}>Image rendering…</Text>
            </View>
          )}
        </View>

        {dateStr ? <Text style={styles.date}>Created {dateStr}</Text> : null}

        {/* Primary: Save / Share */}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85}>
          <Ionicons name="share-outline" size={22} color="#fff" />
          <Text style={styles.saveBtnText}>Save / Share Poster</Text>
        </TouchableOpacity>

        {/* Secondary: Regenerate */}
        <TouchableOpacity
          style={[styles.regenBtn, regenerating && styles.disabledBtn]}
          onPress={handleRegenerate}
          disabled={regenerating}
          activeOpacity={0.8}
        >
          {regenerating
            ? <ActivityIndicator size="small" color="#6C47FF" />
            : <Ionicons name="sparkles-outline" size={20} color="#6C47FF" />}
          <Text style={styles.regenBtnText}>
            {regenerating ? 'Regenerating…' : 'Regenerate Design'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F7FC' },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    backgroundColor: '#F7F7FC',
  },
  loadingText: { color: '#687076', fontSize: 15 },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F4F4F8',
  },
  navBtn: { padding: 6, minWidth: 36 },
  navTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#11181C',
    marginHorizontal: 12,
    textAlign: 'center',
  },
  scroll: { padding: 20, gap: 16, paddingBottom: 40 },
  imageCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6,
  },
  image: { width: '100%', aspectRatio: 1 },
  imagePlaceholder: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#F4F4F8',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  imagePlaceholderText: { color: '#9BA1A6', fontSize: 14 },
  date: { fontSize: 13, color: '#9BA1A6', textAlign: 'center' },
  saveBtn: {
    backgroundColor: '#6C47FF',
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: '#6C47FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  saveBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  regenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: '#6C47FF',
  },
  regenBtnText: { color: '#6C47FF', fontWeight: '700', fontSize: 15 },
  disabledBtn: { opacity: 0.6 },
});
