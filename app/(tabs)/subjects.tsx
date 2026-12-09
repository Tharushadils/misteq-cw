import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMistakes } from '../../src/context/MistakeContext';
import { Subject } from '../../src/types/models';
import { useAlert } from '../../src/context/AlertContext';


const COLORS = ['#FF7417', '#EC4899', '#10B981', '#F59E0B', '#06B6D4', '#8B5CF6'];

export default function SubjectsScreen() {
  const {
    subjects,
    modules,
    questions,
    addSubject,
    editSubject,
    removeSubject,
    addModule,
    removeModule,
  } = useMistakes();

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [moduleInput, setModuleInput] = useState('');
  const { showAlert } = useAlert();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [subjectName, setSubjectName] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);

  const openCreateModal = () => {
    setEditingSubject(null);
    setSubjectName('');
    setSelectedColor(COLORS[0]);
    setModalVisible(true);
  };

  const openEditModal = (subject: Subject) => {
    setEditingSubject(subject);
    setSubjectName(subject.name);
    setSelectedColor(subject.color);
    setModalVisible(true);
  };

  const handleSaveSubject = async () => {
    const trimmedName = subjectName.trim();
    if (!trimmedName) {
      showAlert({
        title: 'Required',
        message: 'Please enter a subject name.',
        type: 'warning',
      });
      return;
    }

    const isDuplicate = subjects.some(
      (s) =>
        s.name.trim().toLowerCase() === trimmedName.toLowerCase() &&
        s.id !== editingSubject?.id
    );

    if (isDuplicate) {
      showAlert({
        title: 'Duplicate Subject',
        message: `A subject named "${trimmedName}" already exists.`,
        type: 'warning',
      });
      return;
    }

    if (editingSubject) {
      await editSubject(editingSubject.id, trimmedName, selectedColor);
    } else {
      await addSubject(trimmedName, selectedColor);
    }
    setModalVisible(false);
  };

  const confirmDeleteSubject = (subject: Subject) => {
    showAlert({
      title: 'Delete Subject',
      message: `Are you sure you want to delete "${subject.name}"?`,
      type: 'warning',
      buttons: [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeSubject(subject.id);
            } catch (error: any) {
              showAlert({
                title: 'Cannot Delete',
                message:  'Could not delete subject.',
                type: 'error',
              });
            }
          },
        },
      ],
    });
  };

  const handleDeleteModule = async (moduleId: string) => {
    try {
      await removeModule(moduleId);
    } catch (error: any) {
      showAlert({
        title: 'Cannot Delete',
        message: 'Could not delete module.',
        type: 'error',
      });
    }
  };

  const handleAddModule = async (subjectId: string) => {
    const trimmedName = moduleInput.trim();
    if (!trimmedName) return;

    const isDuplicate = modules.some(
      (m) =>
        m.subjectId === subjectId &&
        m.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );

    if (isDuplicate) {
      showAlert({
        title: 'Duplicate Module',
        message: `Module "${trimmedName}" already exists in this subject.`,
        type: 'warning',
      });
      return;
    }

    await addModule(subjectId, trimmedName);
    setModuleInput('');
  };

  const renderSubjectCard = ({ item }: { item: Subject }) => {
    const subjectModules = modules.filter((m) => m.subjectId === item.id);
    const questionCount = questions.filter((q) => q.subjectId === item.id).length;
    const isExpanded = expandedId === item.id;

    return (
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.cardHeader}
          onPress={() => setExpandedId(isExpanded ? null : item.id)}
          activeOpacity={0.8}
        >
          <View style={[styles.colorDot, { backgroundColor: item.color }]} />
          <View style={styles.cardTitleBlock}>
            <Text style={styles.subjectTitle}>{item.name}</Text>
            <Text style={styles.metaText}>
              {subjectModules.length} {subjectModules.length === 1 ? 'Module' : 'Modules'} •{' '}
              {questionCount} {questionCount === 1 ? 'Question' : 'Questions'}
            </Text>
          </View>

          <View style={styles.actionsRow}>
            <TouchableOpacity onPress={() => openEditModal(item)} style={styles.iconBtn}>
              <Ionicons name="pencil-outline" size={18} color="#5B7472" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => confirmDeleteSubject(item)} style={styles.iconBtn}>
              <Ionicons name="trash-outline" size={18} color="#EF4444" />
            </TouchableOpacity>
            <Ionicons
              name={isExpanded ? 'chevron-up' : 'chevron-down'}
              size={20}
              color="#5B7472"
            />
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.modulesSection}>
            <Text style={styles.sectionLabel}>Modules</Text>

            {subjectModules.length === 0 ? (
              <Text style={styles.emptyModulesText}>No modules yet. Add one below.</Text>
            ) : (
              subjectModules.map((mod) => (
                <View key={mod.id} style={styles.moduleRow}>
                  <View style={styles.moduleLeft}>
                    <Ionicons name="layers-outline" size={16} color={item.color} />
                    <Text style={styles.moduleName}>{mod.name}</Text>
                  </View>
                  <TouchableOpacity onPress={() => handleDeleteModule(mod.id)}>
                    <Ionicons name="close-circle-outline" size={20} color="#8E8680" />
                  </TouchableOpacity>
                </View>
              ))
            )}

            <View style={styles.addModuleRow}>
              <TextInput
                style={styles.moduleInput}
                placeholder="New module (e.g., Mechanics)"
                placeholderTextColor="#8E8680"
                value={moduleInput}
                onChangeText={setModuleInput}
              />
              <TouchableOpacity
                style={[styles.addModuleBtn, { backgroundColor: item.color }]}
                onPress={() => handleAddModule(item.id)}
              >
                <Ionicons name="add" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#FF7417" />

      <View style={styles.topBar}>
        <View>
          <Text style={styles.screenTitle}>Subjects</Text>
          <Text style={styles.screenSubtitle}>Organize your MCQ mistake bank</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={openCreateModal} activeOpacity={0.85}>
          <Ionicons name="add" size={20} color="#121212" />
          <Text style={styles.addBtnText}>Subject</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.sheet}>
        <FlatList
          data={subjects}
          keyExtractor={(item) => item.id}
          renderItem={renderSubjectCard}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="folder-open-outline" size={52} color="#B5A49B" />
              <Text style={styles.emptyTitle}>No Subjects Yet</Text>
              <Text style={styles.emptyDesc}>
                Tap "+ Subject" to add your first subject (e.g., Physics, Chemistry), then add modules inside it.
              </Text>
            </View>
          }
        />
      </View>

      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editingSubject ? 'Edit Subject' : 'New Subject'}
            </Text>

            <Text style={styles.label}>Subject Name</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g., Physics"
              placeholderTextColor="#8E8680"
              value={subjectName}
              onChangeText={setSubjectName}
              autoFocus
            />

            {/* <Text style={styles.label}>Badge Color</Text>
            <View style={styles.colorRow}>
              {COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorChoice,
                    { backgroundColor: color },
                    selectedColor === color && styles.colorChoiceActive,
                  ]}
                  onPress={() => setSelectedColor(color)}
                />
              ))}
            </View> */}

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveSubject}>
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FF7417' },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 18,
    backgroundColor: '#FF7417',
  },
  screenTitle: { fontSize: 28, fontWeight: '900', color: '#121212' },
  screenSubtitle: { fontSize: 13, color: '#3D1E08', fontWeight: '600', marginTop: 2 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  addBtnText: { color: '#121212', fontWeight: '800', fontSize: 14 },
  sheet: {
    flex: 1,
    backgroundColor: '#F3E8E2',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 18,
    overflow: 'hidden',
  },
  listContent: { paddingHorizontal: 20, paddingBottom: 40 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5D6CE',
    marginBottom: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  colorDot: { width: 14, height: 14, borderRadius: 7, marginRight: 12 },
  cardTitleBlock: { flex: 1 },
  subjectTitle: { fontSize: 17, fontWeight: '800', color: '#1E1E1E' },
  metaText: { fontSize: 12, color: '#5B7472', fontWeight: '600', marginTop: 3 },
  actionsRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBtn: { padding: 4 },
  modulesSection: {
    borderTopWidth: 1,
    borderTopColor: '#EFE3DC',
    padding: 16,
    backgroundColor: '#FAF6F3',
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#5B7472',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  emptyModulesText: { fontSize: 13, color: '#8E8680', marginBottom: 12 },
  moduleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D6CE',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    marginBottom: 8,
  },
  moduleLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  moduleName: { color: '#1E1E1E', fontSize: 14, fontWeight: '600' },
  addModuleRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
  moduleInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#2B2B2B',
    borderRadius: 21,
    paddingHorizontal: 14,
    height: 42,
    color: '#1E1E1E',
    fontSize: 14,
  },
  addModuleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: { alignItems: 'center', marginTop: 80, paddingHorizontal: 24 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: '#2F4846', marginTop: 14 },
  emptyDesc: {
    fontSize: 14,
    color: '#5B7472',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 18, 18, 0.55)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#F3E8E2',
    borderRadius: 26,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E5D6CE',
  },
  modalTitle: { fontSize: 22, fontWeight: '900', color: '#121212', marginBottom: 18 },
  label: { fontSize: 13, fontWeight: '700', color: '#2F4846', marginBottom: 8 },
  modalInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#2B2B2B',
    borderRadius: 24,
    paddingHorizontal: 16,
    height: 48,
    color: '#1E1E1E',
    fontSize: 15,
    marginBottom: 18,
  },
  colorRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  colorChoice: { width: 32, height: 32, borderRadius: 16 },
  colorChoiceActive: { borderWidth: 3, borderColor: '#121212' },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  cancelBtn: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 20,
    backgroundColor: '#F5C19E',
    borderWidth: 1,
    borderColor: '#D8A382',
  },
  cancelBtnText: { color: '#3B5956', fontWeight: '700' },
  saveBtn: {
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 20,
    backgroundColor: '#FF7417',
  },
  saveBtnText: { color: '#FFFFFF', fontWeight: '800' },
});