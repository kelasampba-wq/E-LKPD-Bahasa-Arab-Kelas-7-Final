export type LevelId = 'LOW' | 'MIDDLE' | 'HIGH';

export type DarsId = 'dars1' | 'dars2' | 'dars3';

export type MaharahId = 'istima' | 'kalam' | 'qiraah' | 'kitabah';

export type ClassRoom =
  | 'VII A'
  | 'VII B'
  | 'VII C'
  | 'VII D'
  | 'VII E'
  | 'VII F'
  | 'VII G'
  | 'VII H'
  | 'VII I';

export interface StudentProfile {
  id: string;
  nama: string;
  kelas: ClassRoom;
  absen: string;
  assignedLevel: LevelId;
  levelAssignedByTeacher: boolean;
  createdAt: string;
}

export interface MaharahProgress {
  materialRead: boolean;
  exerciseCompleted: boolean;
  score: number;
  attempts: number;
  lastUpdated: string;
  answers?: Record<string, string>;
}

export interface DarsProgress {
  istima: MaharahProgress;
  kalam: MaharahProgress;
  qiraah: MaharahProgress;
  kitabah: MaharahProgress;
  evaluationScore?: number;
  evaluationCompleted?: boolean;
}

export interface LearningHistoryItem {
  id: string;
  timestamp: string;
  darsId: DarsId;
  maharah: MaharahId | 'evaluasi';
  level: LevelId;
  score: number;
  summary: string;
}

export interface StudentProgressRecord {
  student: StudentProfile;
  dars: Record<DarsId, DarsProgress>;
  darsByLevel?: Record<LevelId, Record<DarsId, DarsProgress>>;
  history: LearningHistoryItem[];
}

export interface TeacherConfig {
  defaultLevel: LevelId;
  studentLevels: Record<string, LevelId>;
}

export interface MufradatItem {
  id: string;
  arabic: string;
  transliteration?: string;
  indonesian: string;
  exampleArabic: string;
  exampleIndonesian: string;
  iconKey: string;
}

export interface IstimaQuestion {
  id: string;
  audioScriptArabic: string;
  promptArabic?: string;
  promptIndonesian?: string;
  type: 'mc' | 'short';
  optionsArabic?: string[];
  correctAnswer: string;
  acceptedKeywords?: string[];
  explanationIndonesian: string;
}

export interface HiwarLine {
  speaker: string;
  arabic: string;
  indonesian: string;
  gender: 'male' | 'female';
}

export interface KalamScenario {
  titleIndonesian: string;
  situationIndonesian: string;
  aiRoleArabic: string;
  aiOpeningArabic: string;
  aiOpeningIndonesian: string;
  helperPhrases: { arabic: string; indonesian: string }[];
  targetTopics: string[];
}

export interface QiraahMatchPair {
  id: string;
  promptArabic: string;
  answerArabic: string;
}

export interface QiraahTrueFalse {
  id: string;
  statementArabic: string;
  isTrue: boolean;
  explanationIndonesian: string;
}

export interface QiraahComprehension {
  id: string;
  questionArabic: string;
  questionIndonesian: string;
  type: 'mc' | 'short';
  optionsArabic?: string[];
  correctAnswer: string;
  acceptedKeywords?: string[];
  explanationIndonesian: string;
}

export interface KitabahTask {
  id: string;
  taskType:
    | 'copy'
    | 'fill_blank'
    | 'sentence_picture'
    | 'order_words'
    | 'complete_paragraph'
    | 'write_paragraph';
  instructionIndonesian: string;
  promptArabic?: string;
  scrambledWords?: string[];
  pictureIconKey?: string;
  pictureCaptionIndonesian?: string;
  sampleAnswerArabic: string;
  minWords?: number;
  requiredVocab?: string[];
}

export interface EvaluationQuestion {
  id: string;
  questionArabic: string;
  questionIndonesian: string;
  optionsArabic: string[];
  correctAnswer: string;
  explanationIndonesian: string;
}

export interface LevelContent {
  level: LevelId;
  summaryIndonesian: string;
  istima: {
    guideIndonesian: string;
    hideIndonesianInMaterial?: boolean;
    mufradat: MufradatItem[];
    storyAudioArabic?: string;
    storyTitleArabic?: string;
    questions: IstimaQuestion[];
  };
  kalam: {
    guideIndonesian: string;
    hiwarTitleArabic: string;
    hiwar: HiwarLine[];
    helperVocab: { arabic: string; indonesian: string }[];
    aiScenario: KalamScenario;
  };
  qiraah: {
    guideIndonesian: string;
    textTitleArabic: string;
    paragraphsArabic: string[];
    keyVocab: { arabic: string; indonesian: string }[];
    matchPairs?: QiraahMatchPair[];
    trueFalseQuestions?: QiraahTrueFalse[];
    comprehensionQuestions?: QiraahComprehension[];
  };
  kitabah: {
    guideIndonesian: string;
    examples: { arabic: string; indonesian: string; noteIndonesian: string }[];
    tasks: KitabahTask[];
  };
  evaluasi: EvaluationQuestion[];
}

export interface DarsDefinition {
  id: DarsId;
  numberArabic: string;
  titleArabic: string;
  titleIndonesian: string;
  subtitleIndonesian: string;
  bannerImage: string;
  mahfudzat: {
    arabic: string;
    transliteration: string;
    indonesian: string;
    reflectionIndonesian: string;
  };
  levels: Record<LevelId, LevelContent>;
}

export interface KalamTurn {
  role: 'ai' | 'student';
  arabic: string;
  indonesian?: string;
  correction?: string | null;
  praise?: string;
  evaluation?: {
    vocabScore: number;
    grammarScore: number;
    fluencyScore: number;
    notes: string;
  };
}

// === NEW 14-QUESTION COMPREHENSIVE EVALUATION TYPES ===

export interface EvalIstimaItem {
  id: string;
  audioScriptArabic: string; // played by audio player, NEVER shown as question text
  optionsArabic: string[]; // Arabic only, NO Indonesian translation
}

export interface EvalQiraahItem {
  id: string;
  questionArabic: string;
  questionIndonesian?: string;
  optionsArabic: string[]; // MC or ['صَحِيحٌ', 'خَطَأٌ']
}

export interface EvalKalamItem {
  id: string;
  promptArabic: string;
  instructionIndonesian: string;
  expectedContext: string;
}

export interface EvalKitabahItem {
  id: string;
  instructionIndonesian: string;
  promptArabic?: string;
  expectedContext: string;
}

export interface DarsLevelEvaluationSpec {
  darsId: DarsId;
  level: LevelId;
  istima: EvalIstimaItem[]; // 5 items
  qiraah: {
    titleArabic: string;
    paragraphsArabic: string[];
    questions: EvalQiraahItem[]; // 5 items
  };
  kalam: EvalKalamItem[]; // 2 items
  kitabah: EvalKitabahItem[]; // 2 items
}

export interface KalamEvalResponseItem {
  questionId: string;
  responseArabic: string;
  method: 'speech' | 'text_fallback';
}

export interface KitabahEvalResponseItem {
  questionId: string;
  responseArabic: string;
}

export interface EvaluationDraftPayload {
  darsId: DarsId;
  level: LevelId;
  istimaAnswers: Record<string, string>;
  qiraahAnswers: Record<string, string>;
  kalamAnswers: Record<string, KalamEvalResponseItem>;
  kitabahAnswers: Record<string, KitabahEvalResponseItem>;
  updatedAt: string;
}

export interface KalamRubricDetail {
  questionId: string;
  responseArabic: string;
  method: 'speech' | 'text_fallback';
  score: number;
  answerAccuracy: number;
  vocabAccuracy: number;
  sentenceStructure: number;
  pronunciation: number;
  fluency: number;
  feedbackIndonesian: string;
}

export interface KitabahRubricDetail {
  questionId: string;
  responseArabic: string;
  score: number;
  contentRelevance: number;
  vocabAccuracy: number;
  sentenceStructure: number;
  nahwuSharaf: number;
  legibility: number;
  correctedArabic: string;
  feedbackIndonesian: string;
}

export interface ObjectiveItemResult {
  questionId: string;
  studentAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanationIndonesian: string;
}

export type SpreadsheetSyncState = 'connected' | 'sending' | 'saved' | 'pending_complete' | 'failed';

export interface AccumulatedEvaluationSummary {
  studentId: string;
  studentName: string;
  studentClass: ClassRoom;
  attendanceNumber: string;
  level: LevelId;
  completedDarsCount: number;
  completedDarsIds: DarsId[];
  allCompleted: boolean;
  istimaAccum: number | null;
  kalamAccum: number | null;
  qiraahAccum: number | null;
  kitabahAccum: number | null;
  accumulatedFinalScore: number | null;
  spreadsheetSync: {
    state: 'saved' | 'pending_complete' | 'failed';
    httpStatus?: number;
    message: string;
    lastAttemptAt?: string;
  };
}

export interface EvaluationSubmissionRecord {
  submissionId: string;
  studentId: string;
  studentName: string;
  studentClass: ClassRoom;
  attendanceNumber: string;
  darsId: DarsId;
  darsLabel: string;
  level: LevelId;
  status: 'COMPLETED' | 'IN_PROGRESS';
  scores: {
    istima: number;
    kalam: number;
    qiraah: number;
    kitabah: number;
    finalScore: number;
  };
  gradingMethod: string;
  evaluationNotes: string;
  details: {
    istima: ObjectiveItemResult[];
    qiraah: ObjectiveItemResult[];
    kalam: KalamRubricDetail[];
    kitabah: KitabahRubricDetail[];
  };
  submittedAt: string;
  spreadsheetSync: {
    state: 'saved' | 'pending_complete' | 'failed';
    httpStatus?: number;
    message: string;
    lastAttemptAt: string;
    attempts: number;
  };
}
