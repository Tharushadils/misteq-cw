import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { storageService } from '../services/storageService';
import { Module, Question, Subject } from '../types/models';
import { useAuth } from './AuthContext';

interface MistakeContextType {
  subjects: Subject[];
  modules: Module[];
  questions: Question[];
  loading: boolean;
  refreshData: () => Promise<void>;
  addSubject: (name: string, color: string) => Promise<void>;
  editSubject: (id: string, name: string, color: string) => Promise<void>;
  removeSubject: (id: string) => Promise<void>;
  addModule: (subjectId: string, name: string) => Promise<void>;
  removeModule: (id: string) => Promise<void>;
  addQuestion: (question: Omit<Question, 'id' | 'createdAt' | 'userId'>) => Promise<void>;
  editQuestion: (id: string, updates: Partial<Question>) => Promise<void>;
  removeQuestion: (id: string) => Promise<void>;
}

const MistakeContext = createContext<MistakeContextType | undefined>(undefined);

export const MistakeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshData = useCallback(async () => {
    if (!user) {
      setSubjects([]);
      setModules([]);
      setQuestions([]);
      return;
    }

    setLoading(true);
    try {
      const userSubjects = await storageService.getSubjects(user.uid);
      const subjectIds = userSubjects.map((s) => s.id);
      const [userModules, userQuestions] = await Promise.all([
        storageService.getModules(subjectIds),
        storageService.getQuestions(user.uid),
      ]);

      setSubjects(userSubjects);
      setModules(userModules);
      setQuestions(userQuestions);
    } catch (error) {
      console.error('Failed to load user data:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const addSubject = async (name: string, color: string) => {
    if (!user) return;
    const created = await storageService.createSubject(user.uid, name, color);
    setSubjects((prev) => [created, ...prev]);
  };

  const editSubject = async (id: string, name: string, color: string) => {
    const updated = await storageService.updateSubject(id, name, color);
    setSubjects((prev) => prev.map((s) => (s.id === id ? updated : s)));
  };

  const removeSubject = async (id: string) => {
    await storageService.deleteSubject(id);
    setSubjects((prev) => prev.filter((s) => s.id !== id));
    setModules((prev) => prev.filter((m) => m.subjectId !== id));
    setQuestions((prev) => prev.filter((q) => q.subjectId !== id));
  };

  const addModule = async (subjectId: string, name: string) => {
    const created = await storageService.createModule(subjectId, name);
    setModules((prev) => [...prev, created]);
  };

  const removeModule = async (id: string) => {
    await storageService.deleteModule(id);
    setModules((prev) => prev.filter((m) => m.id !== id));
    setQuestions((prev) => prev.filter((q) => q.moduleId !== id));
  };

  const addQuestion = async (question: Omit<Question, 'id' | 'createdAt' | 'userId'>) => {
    if (!user) return;
    const created = await storageService.createQuestion({ ...question, userId: user.uid });
    setQuestions((prev) => [created, ...prev]);
  };

  const editQuestion = async (id: string, updates: Partial<Question>) => {
    const updated = await storageService.updateQuestion(id, updates);
    setQuestions((prev) => prev.map((q) => (q.id === id ? updated : q)));
  };

  const removeQuestion = async (id: string) => {
    await storageService.deleteQuestion(id);
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  return (
    <MistakeContext.Provider
      value={{
        subjects,
        modules,
        questions,
        loading,
        refreshData,
        addSubject,
        editSubject,
        removeSubject,
        addModule,
        removeModule,
        addQuestion,
        editQuestion,
        removeQuestion,
      }}
    >
      {children}
    </MistakeContext.Provider>
  );
};

export const useMistakes = () => {
  const context = useContext(MistakeContext);
  if (!context) {
    throw new Error('useMistakes must be used within a MistakeProvider');
  }
  return context;
};