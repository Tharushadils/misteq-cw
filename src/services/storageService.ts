import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Module, Question, Subject } from '../types/models';
import { db } from './firebaseConfig';

const SUBJECTS_COL = 'subjects';
const MODULES_COL = 'modules';
const QUESTIONS_COL = 'questions';

function stripUndefined<T extends Record<string, any>>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value !== undefined)
  ) as Partial<T>;
}

export const storageService = {
  //  SUBJECTS 
  async getSubjects(userId: string): Promise<Subject[]> {
    const q = query(collection(db, SUBJECTS_COL), where('userId', '==', userId));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Subject, 'id'>) }))
      .sort((a, b) => b.createdAt - a.createdAt);
  },

  async createSubject(userId: string, name: string, color: string): Promise<Subject> {
    const payload = {
      userId,
      name: name.trim(),
      color,
      createdAt: Date.now(),
    };
    const ref = await addDoc(collection(db, SUBJECTS_COL), payload);
    return { id: ref.id, ...payload };
  },

  async updateSubject(id: string, name: string, color: string): Promise<Subject> {
    const ref = doc(db, SUBJECTS_COL, id);
    await updateDoc(ref, { name: name.trim(), color });
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error('Subject not found');
    return { id: snap.id, ...(snap.data() as Omit<Subject, 'id'>) };
  },

  async deleteSubject(subjectId: string): Promise<void> {
    const qSnap = await getDocs(
      query(collection(db, QUESTIONS_COL), where('subjectId', '==', subjectId))
    );
    if (!qSnap.empty) {
      throw new Error(
        'Cannot delete this subject because it has saved questions. Delete those questions first.'
      );
    }

    const modSnap = await getDocs(
      query(collection(db, MODULES_COL), where('subjectId', '==', subjectId))
    );
    await Promise.all(modSnap.docs.map((m) => deleteDoc(m.ref)));
    await deleteDoc(doc(db, SUBJECTS_COL, subjectId));
  },

  //  MODULES 
  async getModules(subjectIds: string[]): Promise<Module[]> {
    if (subjectIds.length === 0) return [];
    const results: Module[] = [];

    // Firestore 
    for (let i = 0; i < subjectIds.length; i += 30) {
      const chunk = subjectIds.slice(i, i + 30);
      const snap = await getDocs(
        query(collection(db, MODULES_COL), where('subjectId', 'in', chunk))
      );
      snap.docs.forEach((d) => {
        results.push({ id: d.id, ...(d.data() as Omit<Module, 'id'>) });
      });
    }

    return results.sort((a, b) => a.createdAt - b.createdAt);
  },

  async createModule(subjectId: string, name: string): Promise<Module> {
    const payload = {
      subjectId,
      name: name.trim(),
      createdAt: Date.now(),
    };
    const ref = await addDoc(collection(db, MODULES_COL), payload);
    return { id: ref.id, ...payload };
  },

  async deleteModule(moduleId: string): Promise<void> {
    const qSnap = await getDocs(
      query(collection(db, QUESTIONS_COL), where('moduleId', '==', moduleId))
    );
    if (!qSnap.empty) {
      throw new Error(
        'Cannot delete this module because it has saved questions. Delete those questions first.'
      );
    }

    await deleteDoc(doc(db, MODULES_COL, moduleId));
  },

  //  QUESTIONS 
  async getQuestions(userId: string): Promise<Question[]> {
    const q = query(collection(db, QUESTIONS_COL), where('userId', '==', userId));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Question, 'id'>) }))
      .sort((a, b) => b.createdAt - a.createdAt);
  },

  async createQuestion(question: Omit<Question, 'id' | 'createdAt'>): Promise<Question> {
    const payload = stripUndefined({
      ...question,
      createdAt: Date.now(),
    }) as Omit<Question, 'id'>;

    const ref = await addDoc(collection(db, QUESTIONS_COL), payload);
    return { id: ref.id, ...payload };
  },

  async updateQuestion(id: string, updates: Partial<Question>): Promise<Question> {
    const ref = doc(db, QUESTIONS_COL, id);
    await updateDoc(ref, stripUndefined(updates));
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error('Question not found');
    return { id: snap.id, ...(snap.data() as Omit<Question, 'id'>) };
  },

  async deleteQuestion(questionId: string): Promise<void> {
    await deleteDoc(doc(db, QUESTIONS_COL, questionId));
  },
};