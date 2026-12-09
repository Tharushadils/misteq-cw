import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Linking,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAlert } from '../../src/context/AlertContext';
import { useAuth } from '../../src/context/AuthContext';
import { useMistakes } from '../../src/context/MistakeContext';

const MISTEQ_WEB_URL = 'https://misteq.vercel.app/';
const SOFENGIEE_WEB_URL = 'https://sofengiee.vercel.app/';

export default function ProfileScreen() {
  const { user, logout, updateProfile } = useAuth();
  const { subjects, modules, questions } = useMistakes();
  const { showAlert } = useAlert();

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [aboutModalVisible, setAboutModalVisible] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);

  const totalQuestions = questions.length;
  const masteredCount = questions.filter((q) => q.status === 'mastered').length;
  const reviewCount = totalQuestions - masteredCount;
  const masteryPct =
    totalQuestions === 0 ? 0 : Math.round((masteredCount / totalQuestions) * 100);

  const initials = (user?.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleOpenEdit = () => {
    setNameInput(user?.name || '');
    setEditModalVisible(true);
  };

  const handleSaveName = async () => {
    if (!nameInput.trim()) {
      showAlert({
        title: 'Required',
        message: 'Please enter your name.',
        type: 'warning',
      });
      return;
    }
    setSaving(true);
    try {
      await updateProfile(nameInput.trim());
      setEditModalVisible(false);
    } catch (error: any) {
      showAlert({
        title: 'Update Failed',
        message: 'Could not update profile.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const confirmLogout = () => {
    showAlert({
      title: 'Log Out',
      message: 'Are you sure you want to log out of MisteQ?',
      type: 'warning',
      buttons: [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log Out', style: 'destructive', onPress: logout },
      ],
    });
  };

  const openLink = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      showAlert({
        title: 'Cannot Open Link',
        message: 'Could not open the website right now.',
        type: 'error',
      });
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#FF7417" />

      <View style={styles.header}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.userName}>{user?.name || 'Student'}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>

        <TouchableOpacity
          style={styles.editPill}
          onPress={handleOpenEdit}
          activeOpacity={0.85}
        >
          <Ionicons name="pencil" size={14} color="#121212" />
          <Text style={styles.editPillText}>Edit Profile</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.sheet}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.sectionTitle}>Study Progress</Text>
          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Mistake Mastery</Text>
              <Text style={styles.progressPct}>{masteryPct}%</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${masteryPct}%` }]} />
            </View>

            <View style={styles.statsGrid}>
              <View style={styles.statBox}>
                <Text style={styles.statNum}>{totalQuestions}</Text>
                <Text style={styles.statLabel}>Mistakes</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <Text style={[styles.statNum, { color: '#10B981' }]}>{masteredCount}</Text>
                <Text style={styles.statLabel}>Mastered</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <Text style={[styles.statNum, { color: '#FF7417' }]}>{reviewCount}</Text>
                <Text style={styles.statLabel}>To Review</Text>
              </View>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Library</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoLeft}>
                <View style={styles.iconBox}>
                  <Ionicons name="folder-open" size={18} color="#FF7417" />
                </View>
                <Text style={styles.infoLabel}>Subjects</Text>
              </View>
              <Text style={styles.infoValue}>{subjects.length}</Text>
            </View>

            <View style={styles.rowDivider} />

            <View style={styles.infoRow}>
              <View style={styles.infoLeft}>
                <View style={styles.iconBox}>
                  <Ionicons name="layers" size={18} color="#FF7417" />
                </View>
                <Text style={styles.infoLabel}>Modules</Text>
              </View>
              <Text style={styles.infoValue}>{modules.length}</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.infoCard}>
            <TouchableOpacity style={styles.infoRow} onPress={handleOpenEdit}>
              <View style={styles.infoLeft}>
                <View style={styles.iconBox}>
                  <Ionicons name="person-outline" size={18} color="#FF7417" />
                </View>
                <Text style={styles.infoLabel}>Change Display Name</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#8E8680" />
            </TouchableOpacity>

            <View style={styles.rowDivider} />

            <TouchableOpacity
              style={styles.infoRow}
              onPress={() => setAboutModalVisible(true)}
            >
              <View style={styles.infoLeft}>
                <View style={styles.iconBox}>
                  <Ionicons name="information-circle-outline" size={20} color="#FF7417" />
                </View>
                <Text style={styles.infoLabel}>About Us</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#8E8680" />
            </TouchableOpacity>

            <View style={styles.rowDivider} />

            <TouchableOpacity style={styles.infoRow} onPress={confirmLogout}>
              <View style={styles.infoLeft}>
                <View style={[styles.iconBox, { backgroundColor: 'rgba(239,68,68,0.12)' }]}>
                  <Ionicons name="log-out-outline" size={18} color="#EF4444" />
                </View>
                <Text style={[styles.infoLabel, { color: '#EF4444' }]}>Log Out</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#EF4444" />
            </TouchableOpacity>
          </View>

          <Text style={styles.footerCredit}>MisteQ by Sofengiee • v1.0.0</Text>
        </ScrollView>
      </View>

      {/* Edit Profile Modal */}
      <Modal visible={editModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit Profile</Text>

            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Your name"
              placeholderTextColor="#8E8680"
              value={nameInput}
              onChangeText={setNameInput}
              autoFocus
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, saving && { opacity: 0.6 }]}
                onPress={handleSaveName}
                disabled={saving}
              >
                <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* About Us Modal */}
      <Modal visible={aboutModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.aboutHeader}>
              <Text style={[styles.modalTitle, { marginBottom: 0 }]}>About MisteQ</Text>
              <TouchableOpacity onPress={() => setAboutModalVisible(false)} hitSlop={8}>
                <Ionicons name="close" size={24} color="#2F4846" />
              </TouchableOpacity>
            </View>

            <View style={styles.versionBadge}>
              <Ionicons name="school-outline" size={15} color="#FF7417" />
              <Text style={styles.versionBadgeText}>Educational Version • v1.0.0</Text>
            </View>

            <ScrollView style={styles.aboutScroll} showsVerticalScrollIndicator={false}>
              <Text style={styles.aboutText}>
                MisteQ is a smart mistake bank built to help students turn missed MCQs into
                mastered concepts. Capture questions via OCR or manual entry, attach diagrams
                and voice explanations, organize by subject and module, and practice with
                randomized daily workouts.
              </Text>

              <View style={styles.noticeBox}>
                <Ionicons name="logo-google-playstore" size={18} color="#FF7417" />
                <Text style={styles.noticeText}>
                  This release is strictly for educational purposes. The original full version
                  will be coming soon on the Google Play Store.
                </Text>
              </View>

              <View style={styles.studioCard}>
                <Text style={styles.studioLabel}>Developed by</Text>
                <Text style={styles.studioName}>Sofengiee</Text>
              </View>

              <View style={styles.linkGroup}>
                <TouchableOpacity
                  style={styles.linkBtn}
                  onPress={() => openLink(MISTEQ_WEB_URL)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="globe-outline" size={18} color="#FF7417" />
                  <Text style={styles.linkBtnText}>MisteQ Website</Text>
                  <Ionicons name="open-outline" size={16} color="#8E8680" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.linkBtn}
                  onPress={() => openLink(SOFENGIEE_WEB_URL)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="code-slash-outline" size={18} color="#FF7417" />
                  <Text style={styles.linkBtnText}>Sofengiee Website</Text>
                  <Ionicons name="open-outline" size={16} color="#8E8680" />
                </TouchableOpacity>
              </View>
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={() => setAboutModalVisible(false)}
              >
                <Text style={styles.saveBtnText}>Close</Text>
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
  header: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 22,
    backgroundColor: '#FF7417',
  },
  avatarCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 10,
  },
  avatarText: { fontSize: 28, fontWeight: '900', color: '#FF7417' },
  userName: { fontSize: 24, fontWeight: '900', color: '#121212' },
  userEmail: { fontSize: 13, color: '#3D1E08', fontWeight: '600', marginTop: 2 },
  editPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F5C19E',
    borderWidth: 1,
    borderColor: '#E0A47B',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 18,
    marginTop: 12,
  },
  editPillText: { fontSize: 12, fontWeight: '800', color: '#121212' },
  sheet: {
    flex: 1,
    backgroundColor: '#F3E8E2',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
  },
  scroll: { padding: 20, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#2F4846',
    marginTop: 14,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5D6CE',
    marginBottom: 6,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: { fontSize: 14, fontWeight: '700', color: '#1E1E1E' },
  progressPct: { fontSize: 16, fontWeight: '900', color: '#FF7417' },
  progressTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: '#F3E8E2',
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF7417',
    borderRadius: 5,
  },
  statsGrid: { flexDirection: 'row', alignItems: 'center' },
  statBox: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, height: 28, backgroundColor: '#EFE3DC' },
  statNum: { fontSize: 20, fontWeight: '900', color: '#121212' },
  statLabel: { fontSize: 11, color: '#5B7472', fontWeight: '700', marginTop: 2 },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E5D6CE',
    marginBottom: 6,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  infoLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 116, 23, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoLabel: { fontSize: 15, fontWeight: '600', color: '#1E1E1E' },
  infoValue: { fontSize: 15, fontWeight: '800', color: '#5B7472' },
  rowDivider: { height: 1, backgroundColor: '#EFE3DC' },
  footerCredit: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: '#7A8B89',
    marginTop: 26,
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
    maxHeight: '82%',
    borderWidth: 1,
    borderColor: '#E5D6CE',
  },
  modalTitle: { fontSize: 22, fontWeight: '900', color: '#121212', marginBottom: 16 },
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
    marginBottom: 20,
  },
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
  aboutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  versionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: 'rgba(255, 116, 23, 0.14)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 14,
  },
  versionBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#D95A00',
  },
  aboutScroll: {
    marginBottom: 18,
  },
  aboutText: {
    fontSize: 13.5,
    color: '#3B5956',
    lineHeight: 20,
    marginBottom: 14,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D6CE',
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
  },
  noticeText: {
    flex: 1,
    fontSize: 12.5,
    color: '#5B7472',
    lineHeight: 18,
    fontWeight: '600',
  },
  studioCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E5D6CE',
    alignItems: 'center',
  },
  studioLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#7A8B89',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  studioName: {
    fontSize: 18,
    fontWeight: '900',
    color: '#121212',
    marginTop: 2,
  },
  linkGroup: {
    marginTop: 12,
    gap: 10,
  },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D6CE',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  linkBtnText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    fontWeight: '700',
    color: '#1E1E1E',
  },
});