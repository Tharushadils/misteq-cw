import { Ionicons } from '@expo/vector-icons';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import React, { useState } from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Question } from '../types/models';
import { useAlert } from '../../src/context/AlertContext';


interface QuestionCardProps {
  question: Question;
  subjectName: string;
  subjectColor: string;
  moduleName: string;
  onToggleStatus: (question: Question) => void;
  onDelete: (question: Question) => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  subjectName,
  subjectColor,
  moduleName,
  onToggleStatus,
  onDelete,
}) => {
  const [showAnswer, setShowAnswer] = useState(false);
  const { showAlert } = useAlert();

  const player = useAudioPlayer(
    question.voiceNoteUri ? { uri: question.voiceNoteUri } : null
  );
  const playerStatus = useAudioPlayerStatus(player);

  const handleToggleAudio = async () => {
    if (!question.voiceNoteUri) return;
    try {
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });

      if (playerStatus.playing) {
        player.pause();
      } else {
        player.seekTo(0);
        player.play();
      }
    } catch {
      showAlert({
        title: 'Audio Error',
        message: 'Could not play voice note.',
        type: 'error',
      });
    }
  };

  const confirmDelete = () => {
    showAlert({
      title: 'Delete Mistake',
      message: 'Remove this question from your mistake bank?',
      type: 'warning',
      buttons: [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(question) },
      ],
    });
  };

  const isMastered = question.status === 'mastered';

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.tagRow}>
          <View style={[styles.subjectBadge, { backgroundColor: subjectColor }]}>
            <Text style={styles.badgeText}>{subjectName}</Text>
          </View>
          <View style={styles.moduleBadge}>
            <Text style={styles.moduleBadgeText}>{moduleName}</Text>
          </View>
        </View>

        <TouchableOpacity onPress={confirmDelete} style={styles.iconBtn}>
          <Ionicons name="trash-outline" size={18} color="#EF4444" />
        </TouchableOpacity>
      </View>

      <Text style={styles.questionText}>{question.questionText}</Text>

      {question.diagramUri && (
        <Image
          source={{ uri: question.diagramUri }}
          style={styles.diagram}
          resizeMode="contain"
        />
      )}

      <View style={styles.optionsList}>
        {question.options.map((opt) => {
          const isCorrect = opt.id === question.correctOptionId;
          const highlight = showAnswer && isCorrect;
          return (
            <View
              key={opt.id}
              style={[styles.optionItem, highlight && styles.optionCorrect]}
            >
              <Text style={[styles.optionLabel, highlight && styles.optionLabelCorrect]}>
                {opt.label}.
              </Text>
              <Text style={[styles.optionText, highlight && styles.optionTextCorrect]}>
                {opt.text}
              </Text>
              {highlight && (
                <Ionicons name="checkmark-circle" size={18} color="#10B981" />
              )}
            </View>
          );
        })}
      </View>

      {showAnswer && question.notes && (
        <View style={styles.notesBox}>
          <Text style={styles.notesLabel}>Note:</Text>
          <Text style={styles.notesText}>{question.notes}</Text>
        </View>
      )}

      {question.voiceNoteUri && (
        <TouchableOpacity style={styles.audioBtn} onPress={handleToggleAudio}>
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

      <View style={styles.footerRow}>
        <TouchableOpacity
          style={styles.revealBtn}
          onPress={() => setShowAnswer((prev) => !prev)}
        >
          <Ionicons
            name={showAnswer ? 'eye-off-outline' : 'eye-outline'}
            size={16}
            color="#FF7417"
          />
          <Text style={styles.revealBtnText}>
            {showAnswer ? 'Hide Answer' : 'Show Answer'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.statusBtn, isMastered && styles.statusBtnMastered]}
          onPress={() => onToggleStatus(question)}
        >
          <Ionicons
            name={isMastered ? 'checkmark-done-circle' : 'time-outline'}
            size={16}
            color={isMastered ? '#10B981' : '#D97706'}
          />
          <Text
            style={[
              styles.statusBtnText,
              { color: isMastered ? '#10B981' : '#D97706' },
            ]}
          >
            {isMastered ? 'Mastered' : 'Needs Review'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5D6CE',
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  subjectBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  moduleBadge: {
    backgroundColor: '#F3E8E2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5D6CE',
  },
  moduleBadgeText: { color: '#3B5956', fontSize: 11, fontWeight: '700' },
  iconBtn: { padding: 4 },
  questionText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E1E1E',
    lineHeight: 22,
    marginBottom: 12,
  },
  diagram: {
    width: '100%',
    height: 170,
    borderRadius: 12,
    backgroundColor: '#F3E8E2',
    marginBottom: 12,
  },
  optionsList: { gap: 6, marginBottom: 12 },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF6F3',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EFE3DC',
    gap: 8,
  },
  optionCorrect: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
  },
  optionLabel: { color: '#FF7417', fontWeight: '800', fontSize: 13 },
  optionLabelCorrect: { color: '#10B981' },
  optionText: { flex: 1, color: '#1E1E1E', fontSize: 14 },
  optionTextCorrect: { color: '#065F46', fontWeight: '700' },
  notesBox: {
    backgroundColor: '#F3E8E2',
    padding: 10,
    borderRadius: 12,
    marginBottom: 12,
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
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
    marginBottom: 12,
  },
  audioBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#EFE3DC',
    paddingTop: 12,
  },
  revealBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  revealBtnText: { color: '#FF7417', fontWeight: '800', fontSize: 13 },
  statusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  statusBtnMastered: { backgroundColor: 'rgba(16, 185, 129, 0.14)' },
  statusBtnText: { fontWeight: '700', fontSize: 12 },
});