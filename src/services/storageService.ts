import AsyncStorage from '@react-native-async-storage/async-storage';
import { Module, Question, Subject } from '../types/models';

const SUBJECTS_KEY = '@misteq_subjects';
const MODULES_KEY = '@misteq_modules';
const QUESTIONS_KEY = '@misteq_questions';

async function readList<T>(key: string): Promise<T[]> {
  const raw = await AsyncStorage.getItem(key);
  return raw ? JSON.parse(raw) : [];
}

async function writeList<T>(key: string, data: T[]): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(data));
}

export const storageService = {
  // --- SUBJECTS ---
  async getSubjects(userId: string): Promise<Subject[]> {
    const all = await readList<Subject>(SUBJECTS_KEY);
    return all
      .filter((s) => s.userId === userId)
      .sort((a, b) => b.createdAt - a.createdAt);
  },

  async createSubject(userId: string, name: string, color: string): Promise<Subject> {
    const all = await readList<Subject>(SUBJECTS_KEY);
    const newSubject: Subject = {
      id: `sub_${Date.now()}`,
      userId,
      name: name.trim(),
      color,
      createdAt: Date.now(),
    };
    await writeList(SUBJECTS_KEY, [newSubject, ...all]);
    return newSubject;
  },

  async updateSubject(id: string, name: string, color: string): Promise<Subject> {
    const all = await readList<Subject>(SUBJECTS_KEY);
    let updated: Subject | undefined;
    const next = all.map((s) => {
      if (s.id === id) {
        updated = { ...s, name: name.trim(), color };
        return updated;
      }
      return s;
    });
    if (!updated) throw new Error('Subject not found');
    await writeList(SUBJECTS_KEY, next);
    return updated;
  },

  async deleteSubject(subjectId: string): Promise<void> {
    const questions = await readList<Question>(QUESTIONS_KEY);
    const hasQuestions = questions.some((q) => q.subjectId === subjectId);

    if (hasQuestions) {
      throw new Error(
        'Cannot delete this subject because it has saved questions. Delete those questions first.'
      );
    }

    const subjects = await readList<Subject>(SUBJECTS_KEY);
    const modules = await readList<Module>(MODULES_KEY);

    await writeList(SUBJECTS_KEY, subjects.filter((s) => s.id !== subjectId));
    await writeList(MODULES_KEY, modules.filter((m) => m.subjectId !== subjectId));
  },

  // --- MODULES ---
  async getModules(subjectIds: string[]): Promise<Module[]> {
    const all = await readList<Module>(MODULES_KEY);
    return all
      .filter((m) => subjectIds.includes(m.subjectId))
      .sort((a, b) => a.createdAt - b.createdAt);
  },

  async createModule(subjectId: string, name: string): Promise<Module> {
    const all = await readList<Module>(MODULES_KEY);
    const newModule: Module = {
      id: `mod_${Date.now()}`,
      subjectId,
      name: name.trim(),
      createdAt: Date.now(),
    };
    await writeList(MODULES_KEY, [...all, newModule]);
    return newModule;
  },

  async deleteModule(moduleId: string): Promise<void> {
    const questions = await readList<Question>(QUESTIONS_KEY);
    const hasQuestions = questions.some((q) => q.moduleId === moduleId);

    if (hasQuestions) {
      throw new Error(
        'Cannot delete this module because it has saved questions. Delete those questions first.'
      );
    }

    const modules = await readList<Module>(MODULES_KEY);
    await writeList(MODULES_KEY, modules.filter((m) => m.id !== moduleId));
  },

  // --- QUESTIONS ---
  async getQuestions(userId: string): Promise<Question[]> {
    const all = await readList<Question>(QUESTIONS_KEY);
    return all
      .filter((q) => q.userId === userId)
      .sort((a, b) => b.createdAt - a.createdAt);
  },

  async createQuestion(question: Omit<Question, 'id' | 'createdAt'>): Promise<Question> {
    const all = await readList<Question>(QUESTIONS_KEY);
    const newQuestion: Question = {
      ...question,
      id: `q_${Date.now()}`,
      createdAt: Date.now(),
    };
    await writeList(QUESTIONS_KEY, [newQuestion, ...all]);
    return newQuestion;
  },

  async updateQuestion(id: string, updates: Partial<Question>): Promise<Question> {
    const all = await readList<Question>(QUESTIONS_KEY);
    let updated: Question | undefined;
    const next = all.map((q) => {
      if (q.id === id) {
        updated = { ...q, ...updates };
        return updated;
      }
      return q;
    });
    if (!updated) throw new Error('Question not found');
    await writeList(QUESTIONS_KEY, next);
    return updated;
  },

  async deleteQuestion(questionId: string): Promise<void> {
    const all = await readList<Question>(QUESTIONS_KEY);
    await writeList(QUESTIONS_KEY, all.filter((q) => q.id !== questionId));
  },
};