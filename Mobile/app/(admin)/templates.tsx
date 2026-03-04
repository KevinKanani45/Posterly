import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/lib/api';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function AdminTemplatesScreen() {
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchTemplates = useCallback(async () => {
    try {
      const data = await api.adminGetTemplates();
      setTemplates(Array.isArray(data) ? data : (data as any)?.data ?? []);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { fetchTemplates(); }, [fetchTemplates]);

  const openCreate = () => { setEditing(null); setName(''); setDesc(''); setShowModal(true); };
  const openEdit = (t: any) => { setEditing(t); setName(t.name); setDesc(t.description ?? ''); setShowModal(true); };

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Error', 'Template name is required'); return; }
    setSaving(true);
    try {
      if (editing) {
        const result = await api.adminUpdateTemplate(editing.id, { name, description: desc });
        setTemplates(prev => prev.map(t => t.id === editing.id ? result : t));
      } else {
        const result = await api.adminCreateTemplate({ name, description: desc });
        setTemplates(prev => [result, ...prev]);
      }
      setShowModal(false);
    } catch (err: any) { Alert.alert('Error', err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = (t: any) => {
    Alert.alert('Delete Template', `Delete "${t.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await api.adminDeleteTemplate(t.id);
            setTemplates(prev => prev.filter(x => x.id !== t.id));
          } catch (err: any) { Alert.alert('Error', err.message); }
        }
      }
    ]);
  };

  if (loading) return <LoadingSpinner message="Loading templates…" />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Templates</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openCreate}>
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={templates}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.rowIcon}>
              <Ionicons name="albums-outline" size={22} color="#2ECC71" />
            </View>
            <View style={styles.rowInfo}>
              <Text style={styles.rowName}>{item.name}</Text>
              {item.description && <Text style={styles.rowDesc} numberOfLines={1}>{item.description}</Text>}
            </View>
            <TouchableOpacity onPress={() => openEdit(item)} style={styles.iconBtn}>
              <Ionicons name="pencil-outline" size={18} color="#6C47FF" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDelete(item)} style={styles.iconBtn}>
              <Ionicons name="trash-outline" size={18} color="#FF4757" />
            </TouchableOpacity>
          </View>
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchTemplates(); }} tintColor="#FF6B35" />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="albums-outline" size={48} color="#C7C7CC" />
            <Text style={styles.emptyText}>No templates yet. Tap + to create one.</Text>
          </View>
        }
      />

      {/* Create/Edit Modal */}
      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView style={styles.modal} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{editing ? 'Edit Template' : 'New Template'}</Text>
            <TouchableOpacity onPress={() => setShowModal(false)}>
              <Ionicons name="close" size={26} color="#11181C" />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.modalBody}>
            <Input label="Template Name *" placeholder="Modern Sale" value={name} onChangeText={setName} />
            <Input label="Description" placeholder="Clean and vibrant layout for sales…" multiline numberOfLines={3} value={desc} onChangeText={setDesc} style={{ textAlignVertical: 'top' }} />
            <Button title={editing ? 'Save Changes' : 'Create Template'} loading={saving} onPress={handleSave} />
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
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
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FF6B35',
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  rowIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#E8F9F0', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  rowInfo: { flex: 1 },
  rowName: { fontSize: 14, fontWeight: '700', color: '#11181C' },
  rowDesc: { fontSize: 12, color: '#687076', marginTop: 2 },
  iconBtn: { padding: 6 },
  empty: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyText: { color: '#9BA1A6', fontSize: 14, textAlign: 'center' },
  modal: { flex: 1, backgroundColor: '#F7F7FC' },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 24,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F4F4F8',
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#11181C' },
  modalBody: { padding: 20, gap: 16 },
});
