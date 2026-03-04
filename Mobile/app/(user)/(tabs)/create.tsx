import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/lib/api';

export default function CreatePosterScreen() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!prompt.trim()) {
      Alert.alert('Describe your poster', 'Tell the AI what kind of poster to create.');
      return;
    }
    setLoading(true);
    try {
      const result = await api.createPoster({ prompt: prompt.trim() });
      setPrompt('');
      router.push({ pathname: '/(user)/poster/[id]', params: { id: result.poster.id } });
    } catch (err: any) {
      Alert.alert('Generation Failed', err.message || 'Please try again');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.flex}>
        <View style={styles.generating}>
          <View style={styles.genGlow} />
          <Ionicons name="sparkles" size={64} color="#6C47FF" />
          <Text style={styles.genTitle}>Creating your poster…</Text>
          <Text style={styles.genSub}>Our AI is designing something beautiful for you</Text>
          <View style={styles.dotsRow}>
            {[0, 1, 2].map(i => (
              <View key={i} style={[styles.dot, { opacity: 1 - i * 0.3 }]} />
            ))}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.flex}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.inner}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerIcon}>
              <Ionicons name="sparkles" size={28} color="#fff" />
            </View>
            <Text style={styles.headerTitle}>Create with AI</Text>
            <Text style={styles.headerSub}>Describe the poster you need in plain words</Text>
          </View>

          {/* Prompt input */}
          <View style={styles.promptCard}>
            <TextInput
              style={styles.promptInput}
              placeholder="e.g. A bold summer sale poster for my clothing store with 50% off, vibrant colors…"
              placeholderTextColor="#9BA1A6"
              multiline
              value={prompt}
              onChangeText={setPrompt}
              textAlignVertical="top"
              maxLength={500}
            />
            <Text style={styles.charCount}>{prompt.length}/500</Text>
          </View>

          {/* Generate button */}
          <TouchableOpacity
            style={[styles.generateBtn, !prompt.trim() && styles.generateBtnDisabled]}
            onPress={handleCreate}
            activeOpacity={0.85}
            disabled={!prompt.trim()}
          >
            <Ionicons name="sparkles" size={20} color="#fff" />
            <Text style={styles.generateBtnText}>Generate Poster</Text>
          </TouchableOpacity>

          <Text style={styles.hint}>✨ Tip: Be specific — mention colors, business type, and offer</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#F7F7FC' },
  inner: { flex: 1, padding: 24, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 28, gap: 8 },
  headerIcon: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: '#6C47FF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6C47FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  headerTitle: { fontSize: 26, fontWeight: '800', color: '#11181C' },
  headerSub: { fontSize: 14, color: '#687076', textAlign: 'center' },
  promptCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 4,
    gap: 8,
  },
  promptInput: {
    fontSize: 16,
    color: '#11181C',
    minHeight: 140,
    lineHeight: 24,
  },
  charCount: { fontSize: 11, color: '#C7C7CC', textAlign: 'right' },
  generateBtn: {
    backgroundColor: '#6C47FF',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    shadowColor: '#6C47FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 6,
  },
  generateBtnDisabled: { backgroundColor: '#D1D5DB', shadowOpacity: 0, elevation: 0 },
  generateBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  hint: { marginTop: 16, fontSize: 13, color: '#9BA1A6', textAlign: 'center' },
  // Generating
  generating: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18, padding: 40 },
  genGlow: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#6C47FF',
    opacity: 0.07,
  },
  genTitle: { fontSize: 22, fontWeight: '800', color: '#11181C', textAlign: 'center' },
  genSub: { fontSize: 14, color: '#687076', textAlign: 'center', lineHeight: 22 },
  dotsRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#6C47FF' },
});
