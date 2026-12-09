import { Ionicons } from '@expo/vector-icons';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
} from 'expo-audio';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMistakes } from '../../src/context/MistakeContext';
import { mediaService } from '../../src/services/mediaService';
import { ocrService } from '../../src/services/ocrService';
import { MCQOption } from '../../src/types/models';
import { useAlert } from '../../src/context/AlertContext';


const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

const createInitialOptions = (): MCQOption[] => [
  { id: 'opt_0', label: 'A', text: '' },
  { id: 'opt_1', label: 'B', text: '' },
  { id: 'opt_2', label: 'C', text: '' },
  { id: 'opt_3', label: 'D', text: '' },
];

export default function AddQuestionScreen() {
  const router = useRouter();
  const { subjects, modules, addQuestion } = useMistakes();
  const { showAlert } = useAlert();

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [selectedModuleId, setSelectedModuleId] = useState<string>('');
  const [questionText, setQuestionText] = useState('');
  const [options, setOptions] = useState<MCQOption[]>(createInitialOptions());
  const [correctOptionId, setCorrectOptionId] = useState<string>('opt_0');
  const [notes, setNotes] = useState('');

  const [scanning, setScanning] = useState(false);
  const [diagramUri, setDiagramUri] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceUri, setVoiceUri] = useState<string | undefined>(undefined);
  const player = useAudioPlayer(voiceUri ? { uri: voiceUri } : null);
  const playerStatus = useAudioPlayerStatus(player);

  const filteredModules = modules.filter((m) => m.subjectId === selectedSubjectId);

  const pickImageForOCR = async (source: 'camera' | 'gallery') => {
    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      showAlert({
        title: 'Permission Needed',
        message: `Please allow ${source} access to scan questions.`,
        type: 'warning',
      });
      return;
    }

    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync({ allowsEditing: true, quality: 0.85 })
        : await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, quality: 0.85 });

    if (result.canceled || !result.assets[0]) return;

    const imageUri = result.assets[0].uri;
    setScanning(true);
    try {
      const ocr = await ocrService.scanQuestionImage(imageUri);

      if (ocr.isBlurry) {
        showAlert({
          title: 'Blurry Image Detected',
          message: 'The photo is too blurry to read clearly. Please retake a sharper photo.',
          type: 'warning',
        });
        return;
      }

      setQuestionText(ocr.questionText);
      if (ocr.options.length >= 2) {
        const mapped: MCQOption[] = ocr.options.slice(0, 6).map((text, idx) => ({
          id: `opt_${idx}`,
          label: OPTION_LABELS[idx],
          text,
        }));
        setOptions(mapped);
        setCorrectOptionId(mapped[0].id);
      }

      if (ocr.hasDiagram) {
        showAlert({
        title: 'Diagram Detected',
        message: 'We detected a diagram in this question. Would you like to attach this image as the diagram?',
        type: 'info',
        buttons: [
          { text: 'No', style: 'cancel' },
          { text: 'Attach Image', onPress: () => setDiagramUri(imageUri) },
        ],
      });
      }
    } catch (error: any) {
      showAlert({
        title: 'Scan Failed',
        message:  'Could not process image.',
        type: 'error',
      });
    } finally {
      setScanning(false);
    }
  };

  const pickDiagram = async (source: 'camera' | 'gallery') => {
    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      showAlert({
        title: 'Permission Needed',
        message: `Please allow ${source} access.`,
        type: 'warning',
      });
      return;
    }

    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync({ allowsEditing: true, quality: 0.9 })
        : await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, quality: 0.9 });

    if (!result.canceled && result.assets[0]) {
      setDiagramUri(result.assets[0].uri);
    }
  };

  const updateOptionText = (id: string, text: string) => {
    setOptions((prev) => prev.map((opt) => (opt.id === id ? { ...opt, text } : opt)));
  };

  const addOption = () => {
    if (options.length >= OPTION_LABELS.length) return;
    const nextIdx = options.length;
    setOptions((prev) => [
      ...prev,
      { id: `opt_${Date.now()}`, label: OPTION_LABELS[nextIdx], text: '' },
    ]);
  };

  const removeOption = (id: string) => {
    if (options.length <= 2) return;
    const next = options
      .filter((o) => o.id !== id)
      .map((o, idx) => ({ ...o, label: OPTION_LABELS[idx] }));
    setOptions(next);
    if (correctOptionId === id) {
      setCorrectOptionId(next[0].id);
    }
  };

  const startRecording = async () => {
    try {
      const status = await AudioModule.requestRecordingPermissionsAsync();
      if (!status.granted) {
        showAlert({
          title: 'Permission Needed',
          message: 'Please allow microphone access to record explanations.',
          type: 'warning',
        });
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
      setIsRecording(true);
    } catch {
      showAlert({
        title: 'Recording Error',
        message: 'Could not start voice recording.',
        type: 'error',
      });
    }
  };

  const stopRecording = async () => {
    try {
      await audioRecorder.stop();
      setIsRecording(false);
      if (audioRecorder.uri) {
        setVoiceUri(audioRecorder.uri);
      }
    } catch {
      showAlert({
        title: 'Recording Error',
        message: 'Could not save voice recording.',
        type: 'error',
      });
    }
  };

  const togglePlayVoice = async () => {
    if (!voiceUri) return;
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
        title: 'Playback Error',
        message: 'Could not play voice note.',
        type: 'error',
      });
    }
  };

  const handleSave = async () => {
    if (!selectedSubjectId || !selectedModuleId) {
      showAlert({
        title: 'Missing Category',
        message: 'Please select both a Subject and a Module.',
        type: 'warning',
      });
      return;
    }
    if (!questionText.trim()) {
      showAlert({
        title: 'Missing Question',
        message: 'Please enter or scan the question text.',
        type: 'warning',
      });
      return;
    }
    if (options.some((o) => !o.text.trim())) {
      showAlert({
        title: 'Incomplete Options',
        message: 'Please fill in all answer options.',
        type: 'warning',
      });
      return;
    }

    setSaving(true);
    try {
      const savedDiagramUri = diagramUri
        ? await mediaService.saveMediaLocally(diagramUri, 'diagram')
        : undefined;
      const savedVoiceUri = voiceUri
        ? await mediaService.saveMediaLocally(voiceUri, 'voice')
        : undefined;

      await addQuestion({
        subjectId: selectedSubjectId,
        moduleId: selectedModuleId,
        questionText: questionText.trim(),
        options,
        correctOptionId,
        diagramUri: savedDiagramUri,
        voiceNoteUri: savedVoiceUri,
        notes: notes.trim() || undefined,
        status: 'needs_review',
      });

      setQuestionText('');
      setOptions(createInitialOptions());
      setCorrectOptionId('opt_0');
      setDiagramUri(undefined);
      setVoiceUri(undefined);
      setNotes('');

      showAlert({
        title: 'Saved!',
        message: 'Mistake added to your bank.',
        type: 'success',
      });
    } catch {
      showAlert({
        title: 'Save Failed',
        message: 'Could not save the question.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#FF7417" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <Text style={styles.screenTitle}>Add Mistake</Text>
          <Text style={styles.screenSubtitle}>Scan via OCR or enter manually</Text>
        </View>

        <View style={styles.sheet}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <Text style={[styles.sectionLabel, { marginTop: 4 }]}>1. Select Subject</Text>
            {subjects.length === 0 ? (
              <TouchableOpacity
                style={styles.warningBox}
                onPress={() => router.push('/(tabs)/subjects')}
              >
                <Text style={styles.warningText}>
                  No subjects yet. Tap here to create a Subject & Module first.
                </Text>
              </TouchableOpacity>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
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
                        setSelectedModuleId('');
                      }}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {sub.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            {selectedSubjectId !== '' && (
              <>
                <Text style={styles.sectionLabel}>2. Select Module</Text>
                {filteredModules.length === 0 ? (
                  <Text style={styles.helperText}>
                    No modules in this subject. Add one in the Subjects tab.
                  </Text>
                ) : (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.chipScroll}
                  >
                    {filteredModules.map((mod) => {
                      const active = selectedModuleId === mod.id;
                      return (
                        <TouchableOpacity
                          key={mod.id}
                          style={[styles.chip, active && styles.chipActive]}
                          onPress={() => setSelectedModuleId(mod.id)}
                        >
                          <Text style={[styles.chipText, active && styles.chipTextActive]}>
                            {mod.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                )}
              </>
            )}

            <Text style={styles.sectionLabel}>3. Scan Question (OCR + Blur Check)</Text>
            <View style={styles.rowGap}>
              <TouchableOpacity
                style={styles.scanBtn}
                onPress={() => pickImageForOCR('camera')}
                disabled={scanning}
              >
                <Ionicons name="camera-outline" size={20} color="#FFFFFF" />
                <Text style={styles.scanBtnText}>Camera Scan</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.scanBtn, styles.scanBtnSecondary]}
                onPress={() => pickImageForOCR('gallery')}
                disabled={scanning}
              >
                <Ionicons name="images-outline" size={20} color="#3B5956" />
                <Text style={styles.scanBtnSecondaryText}>Gallery Scan</Text>
              </TouchableOpacity>
            </View>
            {scanning && (
              <View style={styles.scanningRow}>
                <ActivityIndicator size="small" color="#FF7417" />
                <Text style={styles.scanningText}>Checking clarity & extracting text...</Text>
              </View>
            )}

            <Text style={styles.sectionLabel}>4. Question Text</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Type or scan the MCQ question..."
              placeholderTextColor="#8E8680"
              multiline
              value={questionText}
              onChangeText={setQuestionText}
            />

            <Text style={styles.sectionLabel}>5. Question Diagram (Optional)</Text>
            {diagramUri ? (
              <View style={styles.diagramPreviewBox}>
                <Image source={{ uri: diagramUri }} style={styles.diagramImage} resizeMode="contain" />
                <TouchableOpacity
                  style={styles.removeMediaBtn}
                  onPress={() => setDiagramUri(undefined)}
                >
                  <Ionicons name="trash-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.removeMediaText}>Remove Diagram</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.rowGap}>
                <TouchableOpacity
                  style={styles.outlineBtn}
                  onPress={() => pickDiagram('camera')}
                >
                  <Ionicons name="crop-outline" size={18} color="#FF7417" />
                  <Text style={styles.outlineBtnText}>Snap & Crop</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.outlineBtn}
                  onPress={() => pickDiagram('gallery')}
                >
                  <Ionicons name="image-outline" size={18} color="#FF7417" />
                  <Text style={styles.outlineBtnText}>Pick & Crop</Text>
                </TouchableOpacity>
              </View>
            )}

            <View style={styles.optionsHeader}>
              <Text style={styles.sectionLabel}>6. Options (Tap letter for Correct Answer)</Text>
              {options.length < OPTION_LABELS.length && (
                <TouchableOpacity onPress={addOption}>
                  <Text style={styles.addOptionLink}>+ Add Option</Text>
                </TouchableOpacity>
              )}
            </View>

            {options.map((opt) => {
              const isCorrect = correctOptionId === opt.id;
              return (
                <View key={opt.id} style={styles.optionRow}>
                  <TouchableOpacity
                    style={[styles.optionBadge, isCorrect && styles.optionBadgeCorrect]}
                    onPress={() => setCorrectOptionId(opt.id)}
                  >
                    <Text
                      style={[
                        styles.optionBadgeText,
                        isCorrect && styles.optionBadgeTextCorrect,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                  <TextInput
                    style={styles.optionInput}
                    placeholder={`Option ${opt.label}`}
                    placeholderTextColor="#8E8680"
                    value={opt.text}
                    onChangeText={(val) => updateOptionText(opt.id, val)}
                  />
                  {options.length > 2 && (
                    <TouchableOpacity onPress={() => removeOption(opt.id)}>
                      <Ionicons name="close-circle-outline" size={22} color="#8E8680" />
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}

            <Text style={styles.sectionLabel}>7. Voice Note Explanation (Optional)</Text>
            <View style={styles.voiceBox}>
              {isRecording ? (
                <TouchableOpacity style={styles.stopRecBtn} onPress={stopRecording}>
                  <Ionicons name="stop-circle" size={22} color="#FFFFFF" />
                  <Text style={styles.voiceBtnText}>Stop Recording...</Text>
                </TouchableOpacity>
              ) : voiceUri ? (
                <View style={styles.voicePlaybackRow}>
                  <TouchableOpacity style={styles.playBtn} onPress={togglePlayVoice}>
                    <Ionicons
                      name={playerStatus.playing ? 'pause' : 'play'}
                      size={18}
                      color="#FFFFFF"
                    />
                    <Text style={styles.voiceBtnText}>
                      {playerStatus.playing ? 'Playing...' : 'Play Voice Note'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setVoiceUri(undefined)}>
                    <Ionicons name="trash-outline" size={22} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity style={styles.recBtn} onPress={startRecording}>
                  <Ionicons name="mic-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.voiceBtnText}>Record Voice Explanation</Text>
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.sectionLabel}>8. Short Note (Optional)</Text>
            <TextInput
              style={[styles.textArea, { minHeight: 74 }]}
              placeholder="Why did you miss this? Key formula or reminder..."
              placeholderTextColor="#8E8680"
              multiline
              value={notes}
              onChangeText={setNotes}
            />

            <TouchableOpacity
              style={[styles.saveBtn, saving && { opacity: 0.6 }]}
              onPress={handleSave}
              disabled={saving}
              activeOpacity={0.85}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveBtnText}>Save Mistake</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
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
  screenSubtitle: { fontSize: 13, color: '#3D1E08', fontWeight: '500', marginTop: 2 },
  sheet: {
    flex: 1,
    backgroundColor: '#F3E8E2',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
  },
  scroll: { padding: 20, paddingBottom: 60 },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2F4846',
    marginTop: 18,
    marginBottom: 8,
  },
  warningBox: {
    backgroundColor: '#F5C19E',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0A47B',
  },
  warningText: { color: '#3B2314', fontSize: 13, fontWeight: '700' },
  helperText: { color: '#5B7472', fontSize: 13 },
  chipScroll: { flexGrow: 0 },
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
  rowGap: { flexDirection: 'row', gap: 10 },
  scanBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF7417',
    paddingVertical: 13,
    borderRadius: 26,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
    elevation: 3,
  },
  scanBtnSecondary: {
    backgroundColor: '#F5C19E',
    borderWidth: 1,
    borderColor: '#D8A382',
  },
  scanBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  scanBtnSecondaryText: { color: '#3B5956', fontWeight: '700', fontSize: 14 },
  scanningRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  scanningText: { color: '#D95A00', fontSize: 13, fontWeight: '600' },
  textArea: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#2B2B2B',
    borderRadius: 18,
    padding: 14,
    color: '#1E1E1E',
    fontSize: 15,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  outlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#FF7417',
    borderStyle: 'dashed',
    borderRadius: 22,
    paddingVertical: 12,
    gap: 6,
  },
  outlineBtnText: { color: '#FF7417', fontWeight: '700', fontSize: 13 },
  diagramPreviewBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 10,
    borderWidth: 1.2,
    borderColor: '#D6C7BE',
  },
  diagramImage: { width: '100%', height: 180, borderRadius: 12, backgroundColor: '#F3E8E2' },
  removeMediaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EF4444',
    paddingVertical: 9,
    borderRadius: 18,
    marginTop: 10,
    gap: 6,
  },
  removeMediaText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  optionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addOptionLink: { color: '#FF7417', fontWeight: '800', fontSize: 13, marginTop: 10 },
  optionRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  optionBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F5C19E',
    borderWidth: 1,
    borderColor: '#D8A382',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionBadgeCorrect: { backgroundColor: '#10B981', borderColor: '#10B981' },
  optionBadgeText: { color: '#3B5956', fontWeight: '800', fontSize: 14 },
  optionBadgeTextCorrect: { color: '#FFFFFF' },
  optionInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#2B2B2B',
    borderRadius: 22,
    paddingHorizontal: 14,
    height: 44,
    color: '#1E1E1E',
    fontSize: 14,
  },
  voiceBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    borderWidth: 1.2,
    borderColor: '#D6C7BE',
  },
  recBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF7417',
    paddingVertical: 12,
    borderRadius: 22,
    gap: 8,
  },
  stopRecBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EF4444',
    paddingVertical: 12,
    borderRadius: 22,
    gap: 8,
  },
  voicePlaybackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  playBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 11,
    borderRadius: 22,
    gap: 8,
  },
  voiceBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  saveBtn: {
    backgroundColor: '#FF7417',
    height: 54,
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});