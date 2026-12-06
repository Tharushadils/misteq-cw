export interface User {
  uid: string;
  name: string;
  email: string;
  password?: string;
}

export interface Subject {
  id: string;
  userId: string;
  name: string;
  color: string;
  createdAt: number;
}

export interface Module {
  id: string;
  subjectId: string;
  name: string;
  createdAt: number;
}

export interface MCQOption {
  id: string;
  label: string;
  text: string;
}

export interface Question {
  id: string;
  userId: string;
  subjectId: string;
  moduleId: string;
  questionText: string;
  options: MCQOption[];
  correctOptionId: string;
  selectedWrongOptionId?: string;
  diagramUri?: string;
  voiceNoteUri?: string;
  notes?: string;
  status: 'needs_review' | 'mastered';
  createdAt: number;
}