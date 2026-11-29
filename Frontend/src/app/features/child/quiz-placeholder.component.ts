import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AnswerReview, QuizQuestion, QuizResult } from '../../core/quiz-models';
import { LevelService } from '../../core/services/level.service';
import { SessionService } from '../../core/services/session.service';

type PlayState = { levelId?: number; sessionId?: number; levelTitle?: string; categoryName?: string; passScore?: number; wordCount?: number; gameType?: string };

type SpeechAlternative = { transcript: string; confidence: number };
type SpeechRecognitionResult = ArrayLike<SpeechAlternative> & { isFinal: boolean };
type SpeechRecognitionResultEvent = { results: ArrayLike<SpeechRecognitionResult> };
type SpeechRecognitionLike = { lang: string; interimResults: boolean; maxAlternatives: number; onresult: ((event: SpeechRecognitionResultEvent) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; start(): void; stop(): void };
type SpeechWindow = Window & { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike };

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './quiz-placeholder.component.html',
  styleUrl: './quiz-placeholder.component.scss'
})
export class QuizPlaceholderComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly levelsApi = inject(LevelService);
  private readonly sessions = inject(SessionService);
  readonly play = history.state as PlayState;
  readonly themeId = this.route.snapshot.paramMap.get('themeId') ?? '';
  get theme(): { name: string; icon: string } {
    return { name: this.play.levelTitle ?? this.play.categoryName ?? 'Level', icon: '📚' };
  }

  questions: QuizQuestion[] = [];
  loadingLevel = true;
  attemptError = '';
  submitted = false;
  savingAttempt = false;
  private pendingResult: QuizResult | null = null;
  currentIndex = 0;
  score = 0;
  selectedOptionId = '';
  validated = false;
  answerWasCorrect = false;
  answers: AnswerReview[] = [];
  listening = false;
  speechMessage = '';
  private spokenText = '';
  private recognition?: SpeechRecognitionLike;
  private speechTimeout?: number;

  get isSayIt(): boolean { return this.play.gameType === 'SayIt'; }

  constructor() {
    if (!this.play.levelId || !this.play.sessionId) {
      void this.router.navigate(['/home']);
      return;
    }
    this.levelsApi.getLevelWords(this.play.levelId).subscribe({
      next: words => {
        this.questions = this.makeLevelQuestions(words);
        this.loadingLevel = false;
        if (!this.questions.length) this.attemptError = 'This level has no words yet. Please tell an adult.';
      },
      error: () => {
        this.loadingLevel = false;
        this.attemptError = 'Could not load this level. Please return to the map.';
      }
    });
  }

  get currentQuestion(): QuizQuestion { return this.questions[this.currentIndex]; }
  get progress(): number { return this.questions.length ? this.answers.length / this.questions.length * 100 : 0; }
  get progressPercent(): number { return Math.round(this.progress); }
  get answeredCount(): number { return this.answers.length; }

  selectAnswer(optionId: string): void { if (!this.validated) this.selectedOptionId = optionId; }

  checkAnswer(): void {
    if (!this.selectedOptionId || this.validated) return;
    this.validated = true;
    this.answerWasCorrect = this.selectedOptionId === this.currentQuestion.correctAnswerId;
    if (this.answerWasCorrect) this.score += 10;
    const selected = this.currentQuestion.options.find(option => option.id === this.selectedOptionId);
    const correct = this.currentQuestion.options.find(option => option.id === this.currentQuestion.correctAnswerId);
    this.answers.push({
      questionId: this.currentQuestion.id,
      emoji: this.currentQuestion.emoji,
      questionText: this.currentQuestion.questionText,
      selectedAnswer: selected?.text ?? '',
      correctAnswer: correct?.text ?? '',
      isCorrect: this.answerWasCorrect,
      frenchWord: this.currentQuestion.frenchWord,
      arabicWord: '',
      englishWord: this.currentQuestion.englishWord
    });
    this.saveCurrentAttempt();
  }

  startSpeaking(): void {
    if (this.listening || this.validated) return;
    const SpeechApi = (window as SpeechWindow).SpeechRecognition ?? (window as SpeechWindow).webkitSpeechRecognition;
    if (!SpeechApi) { this.speechMessage = 'Voice recognition is not available in this browser. Try Chrome or Edge.'; return; }
    this.speechMessage = 'Listening… say what you see, then tap Check my answer.';
    this.listening = true;
    this.recognition = new SpeechApi();
    this.recognition.lang = 'fr-FR';
    this.recognition.interimResults = true;
    this.recognition.maxAlternatives = 5;
    this.spokenText = '';
    this.recognition.onresult = event => {
      const result = event.results[event.results.length - 1];
      if (!result) return;
      const alternatives = Array.from(result).filter(item => item.transcript.trim());
      const exactMatch = alternatives.find(item => this.isExactSpeechMatch(item.transcript));
      const match = result.isFinal ? alternatives.find(item => this.isPronunciationMatch(item.transcript)) : exactMatch;
      const best = match ?? alternatives.sort((a, b) => b.confidence - a.confidence)[0];
      if (best) {
        this.spokenText = best.transcript.trim();
        this.speechMessage = `I heard: “${this.spokenText}”`;
      }
      // Verify as soon as the browser has a usable transcript. Waiting for a
      // long silence timeout was leaving some browser sessions unverified.
      if (exactMatch || result.isFinal) this.evaluateSpeech(match?.transcript ?? this.spokenText);
    };
    this.recognition.onerror = () => {
      this.clearSpeechTimeout();
      this.listening = false;
      this.speechMessage = 'I could not hear that. Tap the microphone and try again.';
    };
    this.recognition.onend = () => {
      this.clearSpeechTimeout();
      this.listening = false;
      if (!this.validated && this.spokenText.trim()) this.evaluateSpeech(this.spokenText);
      else if (!this.validated && !this.speechMessage.startsWith('I could not hear'))
        this.speechMessage = 'I did not hear a word. Tap the microphone and try again.';
    };
    try {
      this.recognition.start();
      this.speechTimeout = window.setTimeout(() => {
        if (this.spokenText.trim()) this.evaluateSpeech(this.spokenText);
        else {
          this.listening = false;
          this.speechMessage = 'I could not hear a word. Tap the microphone and try again.';
          this.recognition?.stop();
        }
      }, 6000);
    } catch {
      this.clearSpeechTimeout();
      this.listening = false;
      this.speechMessage = 'The microphone could not start. Check microphone permission and try again.';
    }
  }

  finishSpeaking(): void {
    if (!this.listening || this.validated) return;
    if (!this.spokenText.trim()) {
      this.recognition?.stop();
      this.listening = false;
      this.speechMessage = 'I did not hear a word. Tap the microphone and try again.';
      return;
    }
    this.recognition?.stop();
    this.evaluateSpeech(this.spokenText);
  }

  private evaluateSpeech(transcript: string): void {
    if (this.validated || !transcript.trim() || !this.currentQuestion) return;
    this.clearSpeechTimeout();
    this.recognition?.stop();
    this.listening = false;
    this.spokenText = transcript.trim();
    this.validated = true;
    this.answerWasCorrect = this.isPronunciationMatch(this.spokenText);
    this.speechMessage = this.answerWasCorrect ? 'Great pronunciation!' : 'Good try! Listen carefully and try again next time.';
    this.answers.push({ questionId: this.currentQuestion.id, emoji: this.currentQuestion.emoji, questionText: 'Say the word you see', selectedAnswer: this.spokenText, correctAnswer: this.currentQuestion.frenchWord, isCorrect: this.answerWasCorrect, frenchWord: this.currentQuestion.frenchWord, arabicWord: '', englishWord: this.currentQuestion.englishWord });
    if (this.answerWasCorrect) this.score += 10;
    this.saveCurrentAttempt();
  }

  private isPronunciationMatch(transcript: string): boolean {
    const target = this.normalize(this.currentQuestion.frenchWord);
    const heard = this.normalize(transcript).replace(/^(le|la|les|un|une|des|du|de)\s+/, '');
    if (heard === target || heard.split(' ').includes(target)) return true;
    if (target.length < 4 || heard.length < 3) return false;
    return this.editDistance(heard, target) / Math.max(heard.length, target.length) <= 0.25;
  }

  private isExactSpeechMatch(transcript: string): boolean {
    const target = this.normalize(this.currentQuestion.frenchWord);
    const heard = this.normalize(transcript).replace(/^(le|la|les|un|une|des|du|de)\s+/, '');
    return heard === target || heard.split(' ').includes(target);
  }

  private editDistance(a: string, b: string): number {
    const row = Array.from({ length: b.length + 1 }, (_, index) => index);
    for (let i = 1; i <= a.length; i++) {
      let diagonal = row[0];
      row[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const above = row[j];
        row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
        diagonal = above;
      }
    }
    return row[b.length];
  }

  private clearSpeechTimeout(): void {
    if (this.speechTimeout !== undefined) window.clearTimeout(this.speechTimeout);
    this.speechTimeout = undefined;
  }

  private normalize(value: string): string {
    return value.toLocaleLowerCase('fr-FR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z\s]/g, '').trim().replace(/\s+/g, ' ');
  }

  nextQuestion(): void {
    if (!this.validated || !this.submitted) return;
    if (this.currentIndex === this.questions.length - 1) {
      this.finishGame();
      return;
    }
    this.currentIndex++;
    this.selectedOptionId = '';
    this.validated = false;
    this.answerWasCorrect = false;
    this.submitted = false;
    this.spokenText = '';
    this.speechMessage = '';
    this.clearSpeechTimeout();
  }

  private makeLevelQuestions(words: { id: number; textFr: string; textEn: string; imageUrl: string }[]): QuizQuestion[] {
    return words.map(word => {
      const choices = [...words.filter(candidate => candidate.id !== word.id).slice(0, 2), word];
      const options = choices.map(candidate => ({ id: `${word.id}-${candidate.id}`, text: candidate.textFr }));
      const shuffled = this.shuffle(options);
      return {
        id: String(word.id),
        themeId: this.themeId,
        emoji: '📚',
        imageUrl: word.imageUrl,
        frenchWord: word.textFr,
        arabicWord: '',
        englishWord: word.textEn,
        questionLanguage: 'fr',
        questionText: `Comment dit-on « ${word.textEn} » en français ?`,
        correctAnswerId: `${word.id}-${word.id}`,
        options: shuffled
      };
    });
  }

  private shuffle<T>(items: T[]): T[] {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  saveCurrentAttempt(): void {
    if (!this.play.sessionId || this.savingAttempt || this.submitted) return;
    this.savingAttempt = true;
    this.attemptError = '';
    this.sessions.submitAttempt(this.play.sessionId, {
      wordId: Number(this.currentQuestion.id),
      isCorrect: this.answerWasCorrect,
      spokenText: this.spokenText
    }).subscribe({
      next: () => { this.submitted = true; this.savingAttempt = false; },
      error: () => { this.savingAttempt = false; this.attemptError = 'Your answer could not be saved. Check the connection, then retry.'; }
    });
  }

  private finishGame(): void {
    const correctAnswers = this.answers.filter(answer => answer.isCorrect).length;
    const percentage = Math.round(correctAnswers / this.questions.length * 100);
    const passScore = this.play.passScore ?? 1;
    this.pendingResult = {
      quizId: `level-${this.play.levelId}-${Date.now()}`,
      levelId: this.play.levelId,
      themeId: this.themeId,
      themeName: this.theme.name,
      themeIcon: this.theme.icon,
      score: percentage,
      correctAnswers,
      incorrectAnswers: this.questions.length - correctAnswers,
      percentage,
      stars: correctAnswers >= (this.play.wordCount ?? this.questions.length) ? 3 : correctAnswers > passScore ? 2 : correctAnswers >= passScore ? 1 : 0,
      answers: this.answers,
      completedAt: Date.now()
    };
    this.finishBackendSession();
  }

  retryFinish(): void { if (this.pendingResult) this.finishBackendSession(); }

  private finishBackendSession(): void {
    if (!this.play.sessionId || !this.pendingResult) return;
    this.sessions.finishSession(this.play.sessionId).subscribe({
      next: () => void this.router.navigate(['/results'], { state: { result: this.pendingResult } }),
      error: () => { this.attemptError = 'Your result could not be saved. Please retry.'; }
    });
  }

  exitQuiz(): void {
    this.clearSpeechTimeout();
    this.recognition?.stop();
    void this.router.navigate(['/home']);
  }
}
