import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle, XCircle, AlertTriangle, ArrowRight, Star, Brain } from "lucide-react";
import type { QuizSession, QuizQuestion } from "@shared/schema";

interface QuizQuestionProps {
  session: QuizSession;
  question: QuizQuestion;
  sessionId: string;
}

export default function QuizQuestion({ session, question, sessionId }: QuizQuestionProps) {
  const [userAnswer, setUserAnswer] = useState<string>("");
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackData, setFeedbackData] = useState<any>(null);
  const [imageError, setImageError] = useState(false);

  const answerMutation = useMutation({
    mutationFn: async (answer: string) => {
      const response = await apiRequest("POST", `/api/quiz/${sessionId}/answer/${question.id}`, {
        userAnswer: answer
      });
      return response.json();
    },
    onSuccess: (data) => {
      setFeedbackData(data);
      setShowFeedback(true);
    }
  });

  const nextQuestionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/quiz/${sessionId}/next`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quiz", sessionId] });
      setUserAnswer("");
      setShowFeedback(false);
      setFeedbackData(null);
    }
  });

  const handleSubmitAnswer = () => {
    if (showFeedback || !userAnswer.trim()) return;
    answerMutation.mutate(userAnswer.trim());
  };

  const handleNext = () => {
    nextQuestionMutation.mutate();
  };

  const handleImageError = () => {
    setImageError(true);
  };

  if (!question) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-gray-600">Generating AI image...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Brain className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Искаженная пословица:</h2>
          <p className="text-xl text-gray-700 italic font-medium" data-testid="text-distorted-proverb">
            "{question.distortedProverb}"
          </p>
          <div className="mt-4 text-sm text-gray-600">
            <p>🎮 Должность: <span className="font-medium">{question.gamedevPosition}</span></p>
            <p>🔧 Предмет: <span className="font-medium">{question.randomObject}</span></p>
          </div>
        </div>
      </div>

      <CardContent className="p-6">
        <div className="mb-6">
          <div className="flex items-center space-x-2 mb-3">
            <span className="px-2 py-1 bg-secondary bg-opacity-10 text-secondary text-xs font-medium rounded">
              Proverbs & Wisdom
            </span>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 leading-relaxed" data-testid="text-question-title">
            Какая оригинальная пословица была искажена?
          </h3>
          <p className="text-sm text-gray-600 mt-2">
            Выше показана искаженная версия пословицы, где два слова заменены на должность из геймдева и случайный предмет. Угадайте оригинальную пословицу.
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="proverb-answer" className="text-sm font-medium text-gray-700">
              Ваш ответ:
            </label>
            <Input
              id="proverb-answer"
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Введите оригинальную пословицу..."
              disabled={showFeedback || answerMutation.isPending}
              className="w-full text-lg"
              data-testid="input-user-answer"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !showFeedback && userAnswer.trim()) {
                  handleSubmitAnswer();
                }
              }}
            />
          </div>
          
          {!showFeedback && (
            <Button
              onClick={handleSubmitAnswer}
              disabled={!userAnswer.trim() || answerMutation.isPending}
              className="w-full bg-primary hover:bg-primary-dark text-white font-medium"
              data-testid="button-submit-answer"
            >
              {answerMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Проверяем ответ...
                </>
              ) : (
                <>
                  Отправить ответ
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          )}
        </div>

        {showFeedback && feedbackData && (
          <div className={`mt-6 p-4 rounded-xl border ${
            feedbackData.similarityScore >= 70
              ? 'bg-success bg-opacity-10 border-success border-opacity-30' 
              : feedbackData.similarityScore >= 50
              ? 'bg-warning bg-opacity-10 border-warning border-opacity-30'
              : 'bg-error bg-opacity-10 border-error border-opacity-30'
          }`}>
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                {feedbackData.similarityScore >= 90 ? (
                  <CheckCircle className="h-5 w-5 text-success" />
                ) : feedbackData.similarityScore >= 70 ? (
                  <Star className="h-5 w-5 text-warning" />
                ) : feedbackData.similarityScore >= 50 ? (
                  <AlertTriangle className="h-5 w-5 text-warning" />
                ) : (
                  <XCircle className="h-5 w-5 text-error" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <h4 className={`font-semibold ${
                    feedbackData.similarityScore >= 70 ? 'text-success' : 
                    feedbackData.similarityScore >= 50 ? 'text-warning' : 'text-error'
                  }`}>
                    {feedbackData.similarityScore >= 90 ? 'Excellent!' :
                     feedbackData.similarityScore >= 70 ? 'Good Match!' :
                     feedbackData.similarityScore >= 50 ? 'Partial Match' : 'Not Quite Right'}
                  </h4>
                  <span className="text-sm font-medium text-gray-600">
                    {feedbackData.similarityScore}% similarity
                  </span>
                </div>
                
                <div className="space-y-2">
                  <div>
                    <span className="text-sm text-gray-600">Your answer: </span>
                    <span className="text-sm font-medium text-gray-900">{feedbackData.userAnswer}</span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Correct proverb: </span>
                    <span className="text-sm font-medium text-gray-900">{feedbackData.correctAnswer}</span>
                  </div>
                </div>
                
                <p className="text-sm text-gray-600 mt-3" data-testid="text-explanation">
                  {feedbackData.explanation}
                </p>
                
                <div className="mt-3 flex items-center space-x-4 text-xs text-gray-600">
                  <span>+{feedbackData.pointsEarned} points earned</span>
                  {feedbackData.similarityScore >= 70 && (
                    <span className="text-success">✓ Counted as correct</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <Button 
            onClick={handleNext}
            disabled={!showFeedback || nextQuestionMutation.isPending}
            className="flex-1 bg-primary hover:bg-primary-dark text-white font-medium"
            data-testid="button-next-question"
          >
            {nextQuestionMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Loading...
              </>
            ) : (
              <>
                Посмотреть результат
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
