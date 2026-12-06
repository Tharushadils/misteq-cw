import { Ionicons } from '@expo/vector-icons';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import React, { useState } from 'react';
import {
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMistakes } from '../../src/context/MistakeContext';
import { Question } from '../../src/types/models';

export default function PracticeScreen() {
  const { subjects, questions, editQuestion } = useMistakes();

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentQuestion = quizQuestions[currentIndex];

  const player = useAudioPlayer(
    currentQuestion?.voiceNoteUri ? { uri: currentQuestion.voiceNoteUri } : null
  );
  const playerStatus = useAudioPlayerStatus(player);

  const startQuiz = () => {
    const pool = questions.filter((q) =>
      selectedSubjectId === 'all' ? true : q.subjectId === selectedSubjectId
    );
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 10);
    setQuizQuestions(shuffled);
    setCurrentIndex(0);
    setSelectedOptionId(null);
    setScore(0);
    setFinished(false);
  };

  const handleSelectOption = (optionId: string) => {
    if (selectedOptionId || !currentQuestion) return;
    setSelectedOptionId(optionId);
    if (optionId === currentQuestion.correctOptionId) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (playerStatus.playing) player.pause();
    if (currentIndex + 1 < quizQuestions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOptionId(null);
    } else {
      setFinished(true);
    }
  };

  const handleMarkMastered = async () => {
    if (!currentQuestion) return;
    await editQuestion(currentQuestion.id, { status: 'mastered' });
  };

  const toggleAudio = async () => {
    if (!currentQuestion?.voiceNoteUri) return;
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    if (playerStatus.playing) {
      player.pause();
    } else {
      player.seekTo(0);
      player.play();
    }
  };

  
  if (quizQuestions.length === 0) {
    const availableCount = questions.filter((q) =>
      selectedSubjectId === 'all' ? true : q.subjectId === selectedSubjectId
    ).length;

    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar barStyle="dark-content" backgroundColor="#FF7417" />

        <View style={styles.header}>
          <Text style={styles.screenTitle}>Practice</Text>
          <Text style={styles.screenSubtitle}>Daily mistake workout</Text>
        </View>

        <View style={styles.sheet}>
          <View style={styles.setupContainer}>
            <View style={styles.iconCircle}>
              <Ionicons name="flash" size={44} color="#FF7417" />
            </View>
            <Text style={styles.title}>Practice Workout</Text>
            <Text style={styles.subtitle}>
              Re-attempt up to 10 random mistakes from your bank to lock in the concepts.
            </Text>

            <Text style={styles.label}>Filter by Subject</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ flexGrow: 0, marginBottom: 28 }}
            >
              <TouchableOpacity
                style={[styles.chip, selectedSubjectId === 'all' && styles.chipActive]}
                onPress={() => setSelectedSubjectId('all')}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedSubjectId === 'all' && styles.chipTextActive,
                  ]}
                >
                  All ({questions.length})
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
                    onPress={() => setSelectedSubjectId(sub.id)}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {sub.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <TouchableOpacity
              style={[styles.primaryBtn, availableCount === 0 && { opacity: 0.45 }]}
              disabled={availableCount === 0}
              onPress={startQuiz}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryBtnText}>
                {availableCount === 0
                  ? 'No Questions Available'
                  : `Start Practice (${Math.min(availableCount, 10)} Qs)`}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }


  if (finished) {
    const pct = Math.round((score / quizQuestions.length) * 100);
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar barStyle="dark-content" backgroundColor="#FF7417" />

        <View style={styles.header}>
          <Text style={styles.screenTitle}>Results</Text>
          <Text style={styles.screenSubtitle}>Workout summary</Text>
        </View>

        <View style={styles.sheet}>
          <View style={styles.setupContainer}>
            <View style={styles.iconCircle}>
              <Ionicons name="trophy" size={48} color="#FF7417" />
            </View>
            <Text style={styles.title}>Workout Complete!</Text>
            <Text style={styles.scoreBig}>
              {score} / {quizQuestions.length} ({pct}%)
            </Text>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => setQuizQuestions([])}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryBtnText}>Back to Practice Menu</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#FF7417" />

      <View style={styles.quizHeaderBar}>
        <Text style={styles.progressText}>
          Question {currentIndex + 1} of {quizQuestions.length}
        </Text>
        <TouchableOpacity
          style={styles.quitBtn}
          onPress={() => {
            if (playerStatus.playing) player.pause();
            setQuizQuestions([]);
          }}
        >
          <Text style={styles.quitText}>Exit</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.sheet}>
        <ScrollView contentContainerStyle={styles.quizScroll}>
          <View style={styles.card}>
            <Text style={styles.questionText}>{currentQuestion.questionText}</Text>

            {currentQuestion.diagramUri && (
              <Image
                source={{ uri: currentQuestion.diagramUri }}
                style={styles.diagram}
                resizeMode="contain"
              />
            )}

            {currentQuestion.options.map((opt) => {
              const isSelected = selectedOptionId === opt.id;
              const isCorrect = opt.id === currentQuestion.correctOptionId;
              let borderColor = '#D6C7BE';
              let bgColor = '#FAF6F3';

              if (selectedOptionId) {
                if (isCorrect) {
                  borderColor = '#10B981';
                  bgColor = 'rgba(16, 185, 129, 0.14)';
                } else if (isSelected && !isCorrect) {
                  borderColor = '#EF4444';
                  bgColor = 'rgba(239, 68, 68, 0.12)';
                }
              }

              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[styles.optionBtn, { borderColor, backgroundColor: bgColor }]}
                  onPress={() => handleSelectOption(opt.id)}
                  disabled={!!selectedOptionId}
                  activeOpacity={0.8}
                >
                  <Text style={styles.optionLabel}>{opt.label}.</Text>
                  <Text style={styles.optionText}>{opt.text}</Text>
                </TouchableOpacity>
              );
            })}

            {selectedOptionId && (
              <View style={styles.feedbackBox}>
                {currentQuestion.notes && (
                  <View style={styles.notesBox}>
                    <Text style={styles.notesLabel}>Note:</Text>
                    <Text style={styles.notesText}>{currentQuestion.notes}</Text>
                  </View>
                )}

                {currentQuestion.voiceNoteUri && (
                  <TouchableOpacity style={styles.audioBtn} onPress={toggleAudio}>
                    <Ionicons
                      name={playerStatus.playing ? 'pause-circle' : 'play-circle'}
                      size={20}
                      color="#FFFFFF"
                    />
                    <Text style={styles.audioBtnText}>
                      {playerStatus.playing ? 'Pause Explanation' : 'Play Voice Explanation'}
                    </Text>
                  </TouchableOpacity>
                )}

                {currentQuestion.status !== 'mastered' && (
                  <TouchableOpacity style={styles.masterBtn} onPress={handleMarkMastered}>
                    <Ionicons name="checkmark-done" size={18} color="#10B981" />
                    <Text style={styles.masterBtnText}>Mark as Mastered</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={styles.nextBtn}
                  onPress={handleNext}
                  activeOpacity={0.85}
                >
                  <Text style={styles.primaryBtnText}>
                    {currentIndex + 1 === quizQuestions.length ? 'Finish' : 'Next Question'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FF7417' },
  header: {
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 18,
    backgroundColor: '#FF7417',
  },
  screenTitle: { fontSize: 28, fontWeight: '900', color: '#121212' },
  screenSubtitle: { fontSize: 13, color: '#3D1E08', fontWeight: '600', marginTop: 2 },
  sheet: {
    flex: 1,
    backgroundColor: '#F3E8E2',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
  },
  setupContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  title: { fontSize: 24, fontWeight: '900', color: '#121212', marginTop: 16 },
  subtitle: {
    fontSize: 14,
    color: '#5B7472',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
    lineHeight: 20,
  },
  label: { fontSize: 13, fontWeight: '700', color: '#2F4846', marginBottom: 10 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#D6C7BE',
    marginRight: 8,
  },
  chipActive: { backgroundColor: '#FF7417', borderColor: '#FF7417' },
  chipText: { color: '#3B5956', fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#FFFFFF', fontWeight: '700' },
  primaryBtn: {
    backgroundColor: '#FF7417',
    paddingHorizontal: 28,
    height: 54,
    borderRadius: 27,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  scoreBig: { fontSize: 34, fontWeight: '900', color: '#10B981', marginVertical: 20 },
  quizHeaderBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: '#FF7417',
  },
  progressText: { color: '#121212', fontWeight: '800', fontSize: 16 },
  quitBtn: {
    backgroundColor: '#F5C19E',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E0A47B',
  },
  quitText: { color: '#3B2314', fontWeight: '800', fontSize: 13 },
  quizScroll: { padding: 20, paddingBottom: 40 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5D6CE',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  questionText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E1E1E',
    lineHeight: 24,
    marginBottom: 14,
  },
  diagram: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    backgroundColor: '#F3E8E2',
    marginBottom: 14,
  },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    marginBottom: 10,
    gap: 10,
  },
  optionLabel: { color: '#FF7417', fontWeight: '800', fontSize: 14 },
  optionText: { flex: 1, color: '#1E1E1E', fontSize: 15, fontWeight: '500' },
  feedbackBox: { marginTop: 12, gap: 10 },
  notesBox: {
    backgroundColor: '#F3E8E2',
    padding: 12,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#FF7417',
  },
  notesLabel: { color: '#D95A00', fontSize: 11, fontWeight: '800', marginBottom: 2 },
  notesText: { color: '#2F4846', fontSize: 13, lineHeight: 18 },
  audioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF7417',
    paddingVertical: 11,
    borderRadius: 22,
    gap: 8,
  },
  audioBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  masterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    paddingVertical: 11,
    borderRadius: 22,
    gap: 6,
  },
  masterBtnText: { color: '#10B981', fontWeight: '700', fontSize: 13 },
  nextBtn: {
    backgroundColor: '#FF7417',
    paddingVertical: 14,
    borderRadius: 26,
    alignItems: 'center',
    marginTop: 4,
  },
});