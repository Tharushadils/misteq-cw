import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile as firebaseUpdateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import { User } from '../types/models';
import { auth } from './firebaseConfig';

function mapFirebaseUser(fbUser: FirebaseUser): User {
  return {
    uid: fbUser.uid,
    name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Student',
    email: fbUser.email || '',
  };
}

export const authService = {
  subscribeToAuthChanges(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, (fbUser) => {
      callback(fbUser ? mapFirebaseUser(fbUser) : null);
    });
  },

  async register(name: string, email: string, password: string): Promise<User> {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email.trim().toLowerCase(),
      password
    );
    await firebaseUpdateProfile(credential.user, { displayName: name.trim() });
    return {
      uid: credential.user.uid,
      name: name.trim(),
      email: credential.user.email || email.trim().toLowerCase(),
    };
  },

  async resetPassword(email: string): Promise<void> {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      throw new Error('Please enter your email address.');
    }
    await sendPasswordResetEmail(auth, normalizedEmail);
  },

  async login(email: string, password: string): Promise<User> {
    const credential = await signInWithEmailAndPassword(
      auth,
      email.trim().toLowerCase(),
      password
    );
    return mapFirebaseUser(credential.user);
  },

  async updateProfile(newName: string): Promise<User> {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error('No authenticated user found.');

    const trimmed = newName.trim();
    if (!trimmed) throw new Error('Name cannot be empty.');

    await firebaseUpdateProfile(currentUser, { displayName: trimmed });
    return {
      uid: currentUser.uid,
      name: trimmed,
      email: currentUser.email || '',
    };
  },

  async logout(): Promise<void> {
    await signOut(auth);
  },
};