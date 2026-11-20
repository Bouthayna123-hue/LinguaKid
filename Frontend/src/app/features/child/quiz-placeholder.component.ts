import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AnswerReview, QuizQuestion, QuizResult } from '../../core/quiz-models';
import { QuizService } from '../../core/quiz.service';
import { UserService } from '../../core/user.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './quiz-placeholder.component.html',
  styleUrl: './quiz-placeholder.component.scss'
})
export class QuizPlaceholderComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly quizService = inject(QuizService);
  private readonly users = inject(UserService);

  readonly themeId = this.route.snapshot.paramMap.get('themeId') ?? 'animals';
  readonly theme = this.quizService.getTheme(this.themeId);
  readonly questions: QuizQuestion[];

  currentIndex = 0;
  score = 0;
  selectedOptionId = '';
  validated = false;
  answerWasCorrect = false;
  answers: AnswerReview[] = [];
  unfinishedThemeProgress = false;

  constructor() {
    const currentUser = this.users.getCurrentUser();
    const allThemeQuestions = this.quizService.generateQuiz(this.themeId);
    const saved = currentUser ? this.users.getThemeProgress(currentUser.id, this.themeId) : null;

    if (saved && !saved.completed) {
      this.unfinishedThemeProgress = true;
      this.score = saved.score;
      const answeredIds = new Set(saved.answers.map(answer => answer.questionId));
      this.questions = allThemeQuestions.filter(question => !answeredIds.has(question.id));
      this.answers = saved.answers.map(answer => {
        const original = allThemeQuestions.find(question => question.id === answer.questionId);
        return {
          questionId: answer.questionId,
          emoji: original?.emoji ?? '⭐',
          questionText: original?.questionText ?? '',
          selectedAnswer: answer.selectedAnswer,
          correctAnswer: answer.correctAnswer,
          isCorrect: answer.isCorrect,
          frenchWord: original?.frenchWord ?? '',
          arabicWord: original?.arabicWord ?? '',
          englishWord: original?.englishWord ?? ''
        };
      });
    } else {
      if (saved?.completed && currentUser) this.users.clearThemeProgress(currentUser.id, this.themeId);
      this.questions = allThemeQuestions;
      this.score = 0;
      this.answers = [];
    }

    if (!this.theme || this.questions.length === 0) {
      void this.router.navigate(['/home']);
    }
  }

  get currentQuestion(): QuizQuestion {
    return this.questions[this.currentIndex];
  }

  get progress(): number {
    const totalAnswered = this.answers.length;
    return Math.min(100, (totalAnswered / 10) * 100);
  }

  get progressPercent(): number {
    const answered = this.answers.length;
    return Math.min(100, Math.round((answered / 10) * 100));
  }

  get answeredCount(): number {
    return this.answers.length;
  }

  selectAnswer(optionId: string): void {
    if (!this.validated) this.selectedOptionId = optionId;
  }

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
      arabicWord: this.currentQuestion.arabicWord,
      englishWord: this.currentQuestion.englishWord
    });

    const currentUser = this.users.getCurrentUser();
    if (currentUser) {
      this.users.saveThemeAnswer(currentUser.id, this.themeId, this.currentQuestion.id, selected?.text ?? '', correct?.text ?? '', this.answerWasCorrect);
    }
  }

  nextQuestion(): void {
    if (!this.validated) return;

    if (this.currentIndex === this.questions.length - 1 || this.answers.length >= 10) {
      const correctAnswers = this.answers.filter(answer => answer.isCorrect).length;
      const currentUser = this.users.getCurrentUser();
      const result: QuizResult = {
        quizId: `quiz-${Date.now()}`,
        userId: currentUser?.id,
        themeId: this.themeId,
        themeName: this.theme?.name ?? 'Language Quiz',
        themeIcon: this.theme?.icon ?? '⭐',
        score: this.score,
        correctAnswers,
        incorrectAnswers: this.questions.length - correctAnswers,
        percentage: Math.round((correctAnswers / this.questions.length) * 100),
        stars: this.quizService.calculateStars(correctAnswers),
        answers: this.answers,
        completedAt: Date.now()
      };
      this.quizService.saveResult(result);
      if (currentUser) this.users.clearThemeProgress(currentUser.id, this.themeId);
      if (currentUser && result.quizId) {
        this.users.addQuizResult(currentUser.id, {
          quizId: result.quizId,
          userId: currentUser.id,
          themeId: result.themeId,
          themeName: result.themeName,
          score: result.score,
          correctAnswers: result.correctAnswers,
          incorrectAnswers: result.incorrectAnswers,
          percentage: result.percentage,
          stars: result.stars,
          completedAt: result.completedAt,
          answers: result.answers
        });
      }
      this.router.navigate(['/results'], { state: { result } });
      return;
    }

    this.currentIndex += 1;
    this.selectedOptionId = '';
    this.validated = false;
    this.answerWasCorrect = false;
  }

  exitQuiz(): void {
    if (window.confirm('Save your progress and exit this quiz?')) {
      void this.router.navigate(['/home']);
    }
  }
}
