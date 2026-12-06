import { Ionicons } from '@expo/vector-icons';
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
import { useAuth } from '../../src/context/AuthContext';

const HERO_IMAGE = require('../../assets/images/login-boy.png');

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Fields', 'Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (error: any) {
      Alert.alert('Login Failed', error.message || 'Invalid credentials.');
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
            <Text style={styles.watermark} pointerEvents="none">
              ?
            </Text>

            <Text style={styles.brandTitle}>MisteQ</Text>

            <Image source={HERO_IMAGE} style={styles.heroImage} resizeMode="contain" />

            <View style={styles.inputGroup}>
              <View style={styles.inputWrapper}>
                <Ionicons name="person" size={18} color="#FFE0C8" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Email"
                  placeholderTextColor="#FFE0C8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>

              <View style={styles.inputWrapper}>
                <Ionicons name="lock-closed" size={18} color="#FFE0C8" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  placeholderTextColor="#FFE0C8"
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />
              </View>
            </View>
          </View>

          <View style={styles.bottomCard}>
            <TouchableOpacity
              onPress={() =>
                Alert.alert('Reset Password', 'Password reset is available once cloud auth is enabled.')
              }
            >
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.loginBtn, loading && { opacity: 0.7 }]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.loginBtnText}>Login</Text>
              )}
            </TouchableOpacity>

            <Text style={styles.orText}>or</Text>

            <TouchableOpacity
              style={styles.createBtn}
              onPress={() => router.push('/(auth)/register')}
              activeOpacity={0.85}
            >
              <Text style={styles.createBtnText}>Create an account</Text>
            </TouchableOpacity>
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
  topSection: {
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingTop: 12,
    paddingBottom: 24,
    position: 'relative',
    overflow: 'hidden',
  },
  watermark: {
    position: 'absolute',
    top: -40,
    fontSize: 420,
    fontWeight: '900',
    color: 'rgba(180, 75, 10, 0.25)',
    includeFontPadding: false,
  },
  brandTitle: {
    fontSize: 44,
    fontWeight: '900',
    color: '#121212',
    letterSpacing: 0.5,
    marginBottom: 4,
    zIndex: 2,
  },
  heroImage: {
    width: '500%',
    height: 310,
    marginTop: -50,
    marginBottom: -26,
    zIndex: 2,
  },
  inputGroup: {
    width: '100%',
    gap: 14,
    zIndex: 3,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    backgroundColor: 'rgba(255, 116, 23, 0.35)',
    paddingHorizontal: 18,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
  },
  bottomCard: {
    backgroundColor: '#F3E8E2',
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    paddingHorizontal: 28,
    paddingTop: 22,
    paddingBottom: 38,
    alignItems: 'center',
  },
  forgotText: {
    fontSize: 12,
    color: '#5B7472',
    fontWeight: '500',
    marginBottom: 18,
  },
  loginBtn: {
    width: '100%',
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FF7417',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 5,
  },
  loginBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  orText: {
    color: '#5B7472',
    fontSize: 13,
    marginVertical: 14,
  },
  createBtn: {
    width: '100%',
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F5C19E',
    borderWidth: 1,
    borderColor: '#A8B7B4',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  createBtnText: {
    color: '#3B5956',
    fontSize: 15,
    fontWeight: '600',
  },
  footerCredit: {
    marginTop: 22,
    fontSize: 12,
    fontWeight: '600',
    color: '#7A8B89',
    letterSpacing: 0.4,
  },
});