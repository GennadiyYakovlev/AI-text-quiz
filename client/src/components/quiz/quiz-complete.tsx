import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, RotateCcw, BarChart3 } from "lucide-react";
import type { QuizSession } from "@shared/schema";

interface QuizCompleteProps {
  session: QuizSession;
  onStartNewQuiz: () => void;
}

export default function QuizComplete({ session, onStartNewQuiz }: QuizCompleteProps) {
  const accuracy = Math.round((session.correctAnswers / session.totalQuestions) * 100);

  return (
    <Card>
      <CardContent className="p-8 text-center">
        <div className="mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-success to-success rounded-full mx-auto flex items-center justify-center mb-4">
            <Trophy className="text-white text-2xl" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Quiz Complete!</h2>
          <p className="text-gray-600 mt-2">Great job testing your proverb knowledge</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary" data-testid="text-final-score">
              {session.currentScore}
            </div>
            <div className="text-sm text-gray-500">Final Score</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-success" data-testid="text-correct-answers">
              {session.correctAnswers}
            </div>
            <div className="text-sm text-gray-500">Correct</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-success" data-testid="text-final-accuracy">
              {accuracy}%
            </div>
            <div className="text-sm text-gray-500">Accuracy</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button 
            onClick={onStartNewQuiz}
            className="bg-primary hover:bg-primary-dark text-white font-medium px-8"
            data-testid="button-start-new-quiz"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Start New Quiz
          </Button>
          <Button 
            variant="outline"
            className="bg-gray-100 text-gray-700 hover:bg-gray-200 font-medium px-8"
            data-testid="button-view-results"
          >
            <BarChart3 className="mr-2 h-4 w-4" />
            View Detailed Results
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
