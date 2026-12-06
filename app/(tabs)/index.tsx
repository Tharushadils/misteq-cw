import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { QuestionCard } from '../../src/components/QuestionCard';
import { useAuth } from '../../src/context/AuthContext';
import { useMistakes } from '../../src/context/MistakeContext';
import { mediaService } from '../../src/services/mediaService';
import { Question } from '../../src/types/models';

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const { subjects, modules, questions, editQuestion, removeQuestion } = useMistakes();

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [selectedModuleId, setSelectedModuleId] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'needs_review' | 'mastered'>('all');

  const availableModules = useMemo(() => {
    if (selectedSubjectId === 'all') return [];
    return modules.filter((m) => m.subjectId === selectedSubjectId);
  }, [modules, selectedSubjectId]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (selectedSubjectId !== 'all' && q.subjectId !== selectedSubjectId) return false;
      if (selectedModuleId !== 'all' && q.moduleId !== selectedModuleId) return false;
      if (statusFilter !== 'all' && q.status !== statusFilter) return false;
      return true;
    });
  }, [questions, selectedSubjectId, selectedModuleId, statusFilter]);

  const totalCount = questions.length;
  const masteredCount = questions.filter((q) => q.status === 'mastered').length;
  const reviewCount = totalCount - masteredCount;

  const handleToggleStatus = async (q: Question) => {
    const nextStatus = q.status === 'mastered' ? 'needs_review' : 'mastered';
    await editQuestion(q.id, { status: nextStatus });
  };

  const handleDelete = async (q: Question) => {
    await mediaService.deleteLocalMedia(q.diagramUri);
    await mediaService.deleteLocalMedia(q.voiceNoteUri);
    await removeQuestion(q.id);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#FF7417" />

      <View style={styles.topSection}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hi, {user?.name}</Text>
            <Text style={styles.subtitle}>MisteQ Mistake Bank</Text>
          </View>
          <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.8}>
            <Ionicons name="log-out-outline" size={20} color="#121212" />
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{totalCount}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNum, { color: '#FF7417' }]}>{reviewCount}</Text>
            <Text style={styles.statLabel}>To Review</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNum, { color: '#10B981' }]}>{masteredCount}</Text>
            <Text style={styles.statLabel}>Mastered</Text>
          </View>
        </View>
      </View>

      <View style={styles.sheet}>
        <View style={styles.filterBlock}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity
              style={[styles.chip, selectedSubjectId === 'all' && styles.chipActive]}
              onPress={() => {
                setSelectedSubjectId('all');
                setSelectedModuleId('all');
              }}
            >
              <Text
                style={[
                  styles.chipText,
                  selectedSubjectId === 'all' && styles.chipTextActive,
                ]}
              >
                All Subjects
              </Text>
            </TouchableOpacity>

            {subjects.map((sub) => {
              const active = selectedSubjectId === sub.id;
              return (
                <TouchableOpacity
                  key={sub.id}
                  style={[
                    styles.chip,
                    active && { backgroundColor: sub.color, borderColor: sub.color },
                  ]}
                  onPress={() => {
                    setSelectedSubjectId(sub.id);
                    setSelectedModuleId('all');
                  }}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {sub.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {availableModules.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginTop: 8 }}
            >
              <TouchableOpacity
                style={[styles.chipSmall, selectedModuleId === 'all' && styles.chipActive]}
                onPress={() => setSelectedModuleId('all')}
              >
                <Text
                  style={[
                    styles.chipTextSmall,
                    selectedModuleId === 'all' && styles.chipTextActive,
                  ]}
                >
                  All Modules
                </Text>
              </TouchableOpacity>
              {availableModules.map((mod) => {
                const active = selectedModuleId === mod.id;
                return (
                  <TouchableOpacity
                    key={mod.id}
                    style={[styles.chipSmall, active && styles.chipActive]}
                    onPress={() => setSelectedModuleId(mod.id)}
                  >
                    <Text style={[styles.chipTextSmall, active && styles.chipTextActive]}>
                      {mod.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}

          <View style={styles.statusRow}>
            {(['all', 'needs_review', 'mastered'] as const).map((status) => (
              <TouchableOpacity
                key={status}
                style={[styles.statusTab, statusFilter === status && styles.statusTabActive]}
                onPress={() => setStatusFilter(status)}
              >
                <Text
                  style={[
                    styles.statusTabText,
                    statusFilter === status && styles.statusTabTextActive,
                  ]}
                >
                  {status === 'all'
                    ? 'All'
                    : status === 'needs_review'
                    ? 'Needs Review'
                    : 'Mastered'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <FlatList
          data={filteredQuestions}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const sub = subjects.find((s) => s.id === item.subjectId);
            const mod = modules.find((m) => m.id === item.moduleId);
            return (
              <QuestionCard
                question={item}
                subjectName={sub?.name || 'Subject'}
                subjectColor={sub?.color || '#FF7417'}
                moduleName={mod?.name || 'Module'}
                onToggleStatus={handleToggleStatus}
                onDelete={handleDelete}
              />
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="document-text-outline" size={48} color="#B5A49B" />
              <Text style={styles.emptyTitle}>No Mistakes Found</Text>
              <Text style={styles.emptyDesc}>
                Add your first MCQ mistake from the "Add MCQ" tab, or adjust your filters.
              </Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FF7417' },
  topSection: {
    backgroundColor: '#FF7417',
    paddingBottom: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 14,
  },
  greeting: { fontSize: 26, fontWeight: '900', color: '#121212' },
  subtitle: { fontSize: 13, color: '#3D1E08', fontWeight: '600', marginTop: 2 },
  logoutBtn: {
    backgroundColor: '#F5C19E',
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E0A47B',
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 22,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 2,
  },
  statNum: { fontSize: 20, fontWeight: '900', color: '#121212' },
  statLabel: { fontSize: 11, color: '#5B7472', marginTop: 2, fontWeight: '700' },
  sheet: {
    flex: 1,
    backgroundColor: '#F3E8E2',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 18,
    overflow: 'hidden',
  },
  filterBlock: { paddingHorizontal: 20, marginBottom: 12 },
  chip: {
    paddingHorizontal: 15,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#D6C7BE',
    marginRight: 8,
  },
  chipSmall: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#D6C7BE',
    marginRight: 8,
  },
  chipActive: { backgroundColor: '#FF7417', borderColor: '#FF7417' },
  chipText: { color: '#3B5956', fontSize: 13, fontWeight: '600' },
  chipTextSmall: { color: '#3B5956', fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: '#FFFFFF', fontWeight: '700' },
  statusRow: {
    flexDirection: 'row',
    backgroundColor: '#E8D9D0',
    borderRadius: 14,
    padding: 4,
    marginTop: 10,
  },
  statusTab: { flex: 1, paddingVertical: 7, alignItems: 'center', borderRadius: 10 },
  statusTabActive: { backgroundColor: '#FFFFFF' },
  statusTabText: { color: '#5B7472', fontSize: 12, fontWeight: '600' },
  statusTabTextActive: { color: '#FF7417', fontWeight: '800' },
  listContent: { paddingHorizontal: 20, paddingBottom: 40 },
  emptyState: { alignItems: 'center', marginTop: 60, paddingHorizontal: 24 },
  emptyTitle: { fontSize: 17, fontWeight: '800', color: '#2F4846', marginTop: 12 },
  emptyDesc: {
    fontSize: 13,
    color: '#5B7472',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
});