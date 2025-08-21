import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
      <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 relative">
        {question.imageUrl && !imageError ? (
          <img 
            src={question.imageUrl}
            alt="AI generated illustration of distorted proverb" 
            className="w-full h-full object-cover" 
            onError={handleImageError}
            data-testid="img-proverb"
          />
        ) : (
          <div className="absolute inset-0 bg-gray-100 flex items-center justify-center">
            <div className="text-center p-6">
              <AlertTriangle className="h-12 w-12 text-warning mx-auto mb-3" />
              <p className="text-gray-700 font-medium">Генерация изображения не удалась</p>
              <p className="text-sm text-gray-500 mt-1">Попробуйте угадать пословицу по описанию ниже</p>
              {!question.imageUrl && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                  <p className="text-gray-700 italic">"{question.distortedProverb}"</p>
                  <div className="mt-2 text-xs text-gray-600">
                    <span>🎮 {question.gamedevPosition} • 🔧 {question.randomObject}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <CardContent className="p-6">
        <div className="mb-6">
          <div className="flex items-center space-x-2 mb-3">
            <span className="px-2 py-1 bg-secondary bg-opacity-10 text-secondary text-xs font-medium rounded">
              Proverbs & Wisdom
            </span>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 leading-relaxed" data-testid="text-question-title">
            Какая искаженная пословица изображена на картинке?
          </h3>
          <p className="text-sm text-gray-600 mt-2">
            AI создал изображение по искаженной пословице, где два слова заменены на должность из геймдева и случайный предмет. Угадайте эту искаженную пословицу.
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
              placeholder="Введите искаженную пословицу..."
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

        {/* Results Dialog */}
        <Dialog open={showFeedback} onOpenChange={setShowFeedback}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center space-x-2">
                {feedbackData && feedbackData.similarityScore >= 70 ? (
                  <CheckCircle className="h-5 w-5 text-success" />
                ) : feedbackData && feedbackData.similarityScore >= 50 ? (
                  <AlertTriangle className="h-5 w-5 text-warning" />
                ) : (
                  <XCircle className="h-5 w-5 text-error" />
                )}
                <span className={feedbackData && feedbackData.similarityScore >= 70 ? 'text-success' : 
                    feedbackData && feedbackData.similarityScore >= 50 ? 'text-warning' : 'text-error'}>
                  {feedbackData && feedbackData.similarityScore >= 90 ? 'Отлично!' :
                   feedbackData && feedbackData.similarityScore >= 70 ? 'Хорошо!' :
                   feedbackData && feedbackData.similarityScore >= 50 ? 'Частично верно' : 'Неправильно'}
                </span>
              </DialogTitle>
            </DialogHeader>
            
            {feedbackData && (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">
                    +{feedbackData.pointsEarned} очков
                  </div>
                  <div className="text-sm text-gray-600">
                    Сходство: {feedbackData.similarityScore}%
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <span className="text-sm font-medium text-gray-700">Ваш ответ:</span>
                    <p className="text-sm text-gray-900 mt-1">{feedbackData.userAnswer}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-700">Правильный ответ:</span>
                    <p className="text-sm text-gray-900 mt-1">{feedbackData.correctAnswer}</p>
                  </div>
                  {feedbackData.explanation && (
                    <div>
                      <span className="text-sm font-medium text-gray-700">Объяснение:</span>
                      <p className="text-sm text-gray-600 mt-1">{feedbackData.explanation}</p>
                    </div>
                  )}
                </div>
                
                <Button 
                  onClick={handleNext}
                  disabled={nextQuestionMutation.isPending}
                  className="w-full bg-primary hover:bg-primary-dark text-white font-medium"
                  data-testid="button-next-question"
                >
                  {nextQuestionMutation.isPending ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Загрузка...
                    </>
                  ) : (
                    <>
                      Следующий вопрос
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
