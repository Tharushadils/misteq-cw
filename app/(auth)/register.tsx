import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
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
              <TouchableOpacity onPress={() => setShowConfirmPassword((prev) => !prev)} hitSlop={8}>
                <Ionicons
                  name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color="#8E8680"
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.termsRow}
              onPress={() => setAgreed((prev) => !prev)}
              activeOpacity={0.7}
            >
              <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
                {agreed && <Ionicons name="checkmark" size={13} color="#FFFFFF" />}
              </View>
              <Text style={styles.termsText}>
                I agree to the <Text style={styles.termsBold}>Terms & Privacy</Text>
              </Text>
            </TouchableOpacity>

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
    color: '#2F4846',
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
});