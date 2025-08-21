import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import Header from "@/components/quiz/header";
import ProgressSection from "@/components/quiz/progress-section";
import QuizQuestion from "@/components/quiz/quiz-question";
import QuizComplete from "@/components/quiz/quiz-complete";
import StatsSection from "@/components/quiz/stats-section";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Brain, AlertCircle } from "lucide-react";

export default function Home() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  // Start new quiz mutation
  const startQuizMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/quiz/start", {
        totalQuestions: 10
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
    queryClient.clear();
  };

  if (!sessionId) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center space-y-8">
            <div className="space-y-4">
              <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center mx-auto">
                <Brain className="h-10 w-10 text-white" />
              </div>
              <div className="space-y-2">
                <h1 className="text-4xl font-bold text-gray-900">Welcome to ProverbAI Quiz</h1>
                <p className="text-xl text-gray-600">Test your knowledge of proverbs with AI-generated images</p>
              </div>
            </div>

            <div className="max-w-2xl mx-auto space-y-6">
              <Card>
                <CardContent className="p-8">
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <h2 className="text-2xl font-semibold text-gray-900">How it works</h2>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                        <div className="space-y-2">
                          <div className="w-12 h-12 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center">
                            <span className="text-primary font-bold">1</span>
                          </div>
                          <h3 className="font-medium text-gray-900">AI Image Generation</h3>
                          <p className="text-sm text-gray-600">Our AI creates unique visual representations of famous proverbs</p>
                        </div>
                        <div className="space-y-2">
                          <div className="w-12 h-12 bg-secondary bg-opacity-10 rounded-lg flex items-center justify-center">
                            <span className="text-secondary font-bold">2</span>
                          </div>
                          <h3 className="font-medium text-gray-900">Text Input</h3>
                          <p className="text-sm text-gray-600">Type what proverb you think the AI image represents</p>
                        </div>
                        <div className="space-y-2">
                          <div className="w-12 h-12 bg-success bg-opacity-10 rounded-lg flex items-center justify-center">
                            <span className="text-success font-bold">3</span>
                          </div>
                          <h3 className="font-medium text-gray-900">Similarity Scoring</h3>
                          <p className="text-sm text-gray-600">Earn points based on how close your answer matches the proverb</p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 border-t">
                      <Button 
                        onClick={handleStartQuiz}
                        disabled={isStarting || startQuizMutation.isPending}
                        size="lg"
                        className="w-full sm:w-auto bg-primary hover:bg-primary-dark text-white font-medium px-8 py-3"
                        data-testid="button-start-quiz"
                      >
                        {isStarting || startQuizMutation.isPending ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                            Starting Quiz...
                          </>
                        ) : (
                          <>
                            <Brain className="h-4 w-4 mr-2" />
                            Start Quiz
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {startQuizMutation.error && (
                <Card className="border-error">
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-3">
                      <AlertCircle className="h-5 w-5 text-error flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-error font-semibold">Unable to Start Quiz</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          There was an issue connecting to the AI service. Please try again.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <StatsSection />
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

  const { session, currentQuestion } = quizData;

  if (session.isCompleted) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <QuizComplete session={session} onStartNewQuiz={handleStartNewQuiz} />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          <ProgressSection session={session} />
          <QuizQuestion 
            session={session} 
            question={currentQuestion} 
            sessionId={sessionId} 
          />
        </div>
        <StatsSection />
      </main>
    </div>
  );
}
