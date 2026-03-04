import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { resolveImageUrl } from '@/lib/api';

interface PosterCardProps {
  poster: {
    id: string;
    title: string;
    businessName?: string;
    thumbnailUrl?: string;
    status: string;
    createdAt: string;
  };
  onPress?: () => void;
  onDelete?: () => void;
  onDuplicate?: () => void;
}

export function PosterCard({ poster, onPress, onDelete, onDuplicate }: PosterCardProps) {
  const handleMore = () => {
    Alert.alert(poster.title, 'Choose an action', [
      { text: 'Duplicate', onPress: onDuplicate },
      { text: 'Delete', style: 'destructive', onPress: onDelete },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const dateStr = new Date(poster.createdAt).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.imageWrapper}>
        {poster.thumbnailUrl ? (
          <Image
            source={{ uri: resolveImageUrl(poster.thumbnailUrl) }}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons name="image-outline" size={40} color="#C7C7CC" />
          </View>
        )}
        <View style={[styles.statusBadge, poster.status === 'completed' ? styles.statusDone : styles.statusPending]}>
          <Text style={styles.statusText}>
            {poster.status === 'completed' ? '✓' : '…'}
          </Text>
        </View>
      </View>
      <View style={styles.info}>
        <View style={styles.row}>
          <Text style={styles.title} numberOfLines={1}>{poster.title}</Text>
          <TouchableOpacity onPress={handleMore} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="ellipsis-horizontal" size={20} color="#9BA1A6" />
          </TouchableOpacity>
        </View>
        {poster.businessName && (
          <Text style={styles.sub} numberOfLines={1}>{poster.businessName}</Text>
        )}
        <Text style={styles.date}>{dateStr}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  imageWrapper: { position: 'relative' },
  image: { width: '100%', height: 180 },
  imagePlaceholder: {
    width: '100%',
    height: 180,
    backgroundColor: '#F4F4F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusDone: { backgroundColor: '#2ECC71' },
  statusPending: { backgroundColor: '#F39C12' },
  statusText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  info: { padding: 14 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  title: { fontSize: 15, fontWeight: '700', color: '#11181C', flex: 1, marginRight: 8 },
  sub: { fontSize: 13, color: '#687076', marginBottom: 4 },
  date: { fontSize: 12, color: '#9BA1A6' },
});
