import { Card, CardContent } from "@/components/ui/card";
import type { QuizSession } from "@shared/schema";

interface ProgressSectionProps {
  session: QuizSession;
}

export default function ProgressSection({ session }: ProgressSectionProps) {
  const progressPercent = Math.round((session.currentQuestion / session.totalQuestions) * 100);
  const accuracy = session.currentQuestion > 1 
    ? Math.round((session.correctAnswers / (session.currentQuestion - 1)) * 100) 
    : 0;

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Quiz Progress</h2>
            <p className="text-sm text-gray-600">Test your knowledge of proverbs with AI-generated images</p>
          </div>
          <div className="flex items-center space-x-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary" data-testid="text-current-score">
                {session.currentScore}
              </div>
              <div className="text-xs text-gray-500">Score</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-700" data-testid="text-current-question">
                {session.currentQuestion}
              </div>
              <div className="text-xs text-gray-500">
                of <span data-testid="text-total-questions">{session.totalQuestions}</span>
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-success" data-testid="text-accuracy">
                {accuracy}%
              </div>
              <div className="text-xs text-gray-500">Accuracy</div>
            </div>
          </div>
        </div>
        
        <div className="mt-4">
          <div className="flex items-center space-x-2 text-sm text-gray-600 mb-2">
            <span>Progress</span>
            <span data-testid="text-progress-percent">{progressPercent}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-primary to-secondary h-2 rounded-full transition-all duration-500" 
              style={{ width: `${progressPercent}%` }}
              data-testid="progress-bar"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
