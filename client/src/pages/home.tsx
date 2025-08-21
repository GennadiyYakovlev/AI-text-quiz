import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import Header from "@/components/quiz/header";
import QuizQuestion from "@/components/quiz/quiz-question";
// import QuizComplete from "@/components/quiz/quiz-complete";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Brain, AlertCircle } from "lucide-react";

export default function Home() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [hasAutoStarted, setHasAutoStarted] = useState(false);

  // Start new quiz mutation
  const startQuizMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/quiz/start", {
        totalQuestions: 1
      });
      return response.json();
    },
    onSuccess: (data) => {
      setSessionId(data.sessionId);
      queryClient.invalidateQueries({ queryKey: ["/api/quiz", data.sessionId] });
    },
    onError: (error) => {
      console.error("Failed to start quiz:", error);
    }
  });

  // Get current quiz session
  const { data: quizData, isLoading, error } = useQuery({
    queryKey: ["/api/quiz", sessionId],
    enabled: !!sessionId,
    refetchOnWindowFocus: false
  });

  const handleStartQuiz = async () => {
    setIsStarting(true);
    try {
      await startQuizMutation.mutateAsync();
    } finally {
      setIsStarting(false);
    }
  };

  const handleStartNewQuiz = () => {
    setSessionId(null);
    setHasAutoStarted(false);
    queryClient.clear();
  };

  // Auto-start quiz on component mount
  React.useEffect(() => {
    if (!sessionId && !hasAutoStarted && !isStarting) {
      setHasAutoStarted(true);
      handleStartQuiz();
    }
  }, [sessionId, hasAutoStarted, isStarting]);

  if (!sessionId) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center space-y-8">
            <div className="space-y-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center mx-auto">
                <Brain className="h-8 w-8 text-white" />
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl font-bold text-gray-900">Викторина пословиц</h1>
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary" />
                  <p className="text-gray-600">Генерируем искаженную пословицу...</p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
            <p className="text-gray-600">Loading quiz...</p>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="border-error">
            <CardContent className="p-8 text-center">
              <AlertCircle className="h-12 w-12 text-error mx-auto mb-4" />
              <h2 className="text-xl font-bold text-gray-900 mb-2">Unable to Load Quiz</h2>
              <p className="text-gray-600 mb-4">There was an issue loading your quiz session.</p>
              <Button onClick={handleStartNewQuiz} className="bg-primary hover:bg-primary-dark text-white">
                Try Again
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const { session, currentQuestion } = quizData as { session: any, currentQuestion: any };

  if (session.isCompleted) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Викторина завершена!</h2>
            <p className="text-gray-600 mb-6">Финальный счёт: {session.currentScore} очков</p>
            <Button onClick={handleStartNewQuiz} className="bg-primary hover:bg-primary-dark text-white">
              Начать новую викторину
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          <QuizQuestion 
            session={session} 
            question={currentQuestion} 
            sessionId={sessionId} 
          />
        </div>

      </main>
    </div>
  );
}
