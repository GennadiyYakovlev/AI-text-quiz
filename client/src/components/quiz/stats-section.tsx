import { Card, CardContent } from "@/components/ui/card";
import { Brain, Trophy, Star } from "lucide-react";

export default function StatsSection() {
  return (
    <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center">
              <Brain className="text-primary text-sm" />
            </div>
            <div>
              <div className="text-sm text-gray-500">Quizzes Taken</div>
              <div className="font-semibold text-gray-900" data-testid="text-total-quizzes">-</div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-success bg-opacity-10 rounded-lg flex items-center justify-center">
              <Trophy className="text-success text-sm" />
            </div>
            <div>
              <div className="text-sm text-gray-500">Best Score</div>
              <div className="font-semibold text-gray-900" data-testid="text-best-score">-</div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-secondary bg-opacity-10 rounded-lg flex items-center justify-center">
              <Star className="text-secondary text-sm" />
            </div>
            <div>
              <div className="text-sm text-gray-500">Average Score</div>
              <div className="font-semibold text-gray-900" data-testid="text-average-score">-</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
