import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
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
import { useAlert } from '../../src/context/AlertContext';
import { useAuth } from '../../src/context/AuthContext';

const HERO_IMAGE = require('../../assets/images/register-girl.png');

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const { showAlert } = useAlert();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [termsModalVisible, setTermsModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!fullName.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      showAlert({
        title: 'Missing Fields',
        message: 'Please fill in all fields.',
        type: 'warning',
      });
      return;
    }
    if (password !== confirmPassword) {
      showAlert({
        title: 'Password Mismatch',
        message: 'Passwords do not match.',
        type: 'warning',
      });
      return;
    }
    if (password.length < 6) {
      showAlert({
        title: 'Weak Password',
        message: 'Password must be at least 6 characters.',
        type: 'warning',
      });
      return;
    }
    if (!agreed) {
      showAlert({
        title: 'Terms & Privacy',
        message: 'Please agree to the Terms & Privacy policy to continue.',
        type: 'warning',
      });
      return;
    }

    setLoading(true);
    try {
      await register(fullName.trim(), email.trim(), password);
    } catch (error: any) {
      showAlert({
        title: 'Registration Failed',
        message: 'Could not create account.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#FF7417" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          <View style={styles.topSection}>
            <Text style={styles.joinTitle}>Join</Text>
            <Text style={styles.brandTitle}>MisteQ</Text>

            <Image source={HERO_IMAGE} style={styles.heroImage} resizeMode="contain" />
          </View>

          <View style={styles.bottomCard}>
            <View style={styles.inputWrapper}>
              <Ionicons name="person" size={18} color="#8E8680" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Full Name"
                placeholderTextColor="#8E8680"
                value={fullName}
                onChangeText={setFullName}
              />
            </View>

            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={18} color="#8E8680" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Email Address"
                placeholderTextColor="#8E8680"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed" size={18} color="#8E8680" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#8E8680"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword((prev) => !prev)} hitSlop={8}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color="#8E8680"
                />
              </TouchableOpacity>
            </View>

            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed" size={18} color="#8E8680" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Confirm Password"
                placeholderTextColor="#8E8680"
                secureTextEntry={!showConfirmPassword}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
              <TouchableOpacity
                onPress={() => setShowConfirmPassword((prev) => !prev)}
                hitSlop={8}
              >
                <Ionicons
                  name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color="#8E8680"
                />
              </TouchableOpacity>
            </View>

            <View style={styles.termsRow}>
              <TouchableOpacity
                onPress={() => setAgreed((prev) => !prev)}
                activeOpacity={0.7}
                hitSlop={8}
              >
                <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
                  {agreed && <Ionicons name="checkmark" size={13} color="#FFFFFF" />}
                </View>
              </TouchableOpacity>
              <Text style={styles.termsText}>
                I agree to the{' '}
                <Text
                  style={styles.termsBold}
                  onPress={() => setTermsModalVisible(true)}
                >
                  Terms & Privacy
                </Text>
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.signUpBtn, loading && { opacity: 0.7 }]}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#1A1A1A" />
              ) : (
                <Text style={styles.signUpBtnText}>Sign Up</Text>
              )}
            </TouchableOpacity>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Have an account? </Text>
              <TouchableOpacity onPress={() => router.replace('/(auth)/login')}>
                <Text style={styles.footerLink}>Sign In</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.footerCredit}>MisteQ by Sofengiee</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Terms & Privacy Modal */}
      <Modal visible={termsModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Terms & Privacy</Text>
              <TouchableOpacity onPress={() => setTermsModalVisible(false)} hitSlop={8}>
                <Ionicons name="close" size={24} color="#2F4846" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={true}>
              <Text style={styles.policyHeading}>1. Educational Version</Text>
<Text style={styles.policyText}>
  This is an educational version of MisteQ by Sofengiee, developed as part of the developer's learning journey and for personal educational purposes. It serves as a study project designed to help students organize, review, and learn from their missed multiple-choice questions.

The complete version of MisteQ is currently in development and is planned for release on the Google Play Store soon.
</Text>

              <Text style={styles.policyHeading}>2. Account & Data Storage</Text>
              <Text style={styles.policyText}>
                Your name, email address, subjects, modules, and saved MCQ text are securely stored
                using Google Firebase Authentication and Cloud Firestore. We do not sell or share
                your personal information with third parties.
              </Text>

              <Text style={styles.policyHeading}>3. Camera, Microphone & OCR</Text>
              <Text style={styles.policyText}>
                Camera and gallery permissions are used only when you choose to scan questions or
                attach diagrams. Scanned images are temporarily sent to an OCR service to extract
                question text. Diagrams and voice explanations are stored locally on your device.
              </Text>

              <Text style={styles.policyHeading}>4. User Responsibility</Text>
              <Text style={styles.policyText}>
                You are responsible for keeping your account credentials secure and ensuring that
                any study material you upload is for your personal educational use.
              </Text>
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setTermsModalVisible(false)}
              >
                <Text style={styles.closeBtnText}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.acceptBtn}
                onPress={() => {
                  setAgreed(true);
                  setTermsModalVisible(false);
                }}
              >
                <Text style={styles.acceptBtnText}>Accept</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FF7417',
  },
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: '#FF7417',
    justifyContent: 'space-between',
  },
  joinTitle: {
    fontSize: 38,
    fontWeight: '900',
    color: '#0D0D0D',
    lineHeight: 42,
  },
  brandTitle: {
    fontSize: 40,
    fontWeight: '400',
    color: '#0D0D0D',
    lineHeight: 44,
    marginBottom: 4,
  },
  topSection: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
    zIndex: 2,
  },
  heroImage: {
    width: '350%',
    height: 250,
    alignSelf: 'center',
    marginTop: -20,
    marginBottom: -20,
    zIndex: 3,
  },
  bottomCard: {
    flex: 1,
    backgroundColor: '#F3E8E2',
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    paddingHorizontal: 28,
    paddingTop: 28,
    paddingBottom: 30,
    alignItems: 'center',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: 50,
    borderRadius: 25,
    borderWidth: 1.2,
    borderColor: '#2B2B2B',
    backgroundColor: 'transparent',
    paddingHorizontal: 18,
    marginBottom: 14,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#1E1E1E',
    fontSize: 14,
    fontWeight: '500',
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 2,
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.3,
    borderColor: '#4A5D5B',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checkboxChecked: {
    backgroundColor: '#FF7417',
    borderColor: '#FF7417',
  },
  termsText: {
    fontSize: 12,
    color: '#5B7472',
  },
  termsBold: {
    fontWeight: '700',
    color: '#FF7417',
    textDecorationLine: 'underline',
  },
  signUpBtn: {
    width: '100%',
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FF7417',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 4,
  },
  signUpBtnText: {
    color: '#1A1A1A',
    fontSize: 16,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
  },
  footerText: {
    fontSize: 12,
    color: '#5B7472',
  },
  footerLink: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2F4846',
  },
  footerCredit: {
    marginTop: 22,
    fontSize: 12,
    fontWeight: '600',
    color: '#7A8B89',
    letterSpacing: 0.4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 18, 18, 0.55)',
    justifyContent: 'center',
    padding: 22,
  },
  modalCard: {
    backgroundColor: '#F3E8E2',
    borderRadius: 26,
    padding: 22,
    maxHeight: '78%',
    borderWidth: 1,
    borderColor: '#E5D6CE',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#121212',
  },
  modalScroll: {
    marginBottom: 18,
  },
  policyHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: '#2F4846',
    marginTop: 10,
    marginBottom: 4,
  },
  policyText: {
    fontSize: 13,
    color: '#5B7472',
    lineHeight: 19,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  closeBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F5C19E',
    borderWidth: 1,
    borderColor: '#D8A382',
  },
  closeBtnText: {
    color: '#3B5956',
    fontWeight: '700',
  },
  acceptBtn: {
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#FF7417',
    minWidth: 96,
    alignItems: 'center',
  },
  acceptBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
});