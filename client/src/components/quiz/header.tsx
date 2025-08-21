import { Brain, Settings } from "lucide-react";

export default function Header() {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
              <Brain className="text-white text-lg" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Трипо-говорки</h1>
              <p className="text-sm text-gray-500">Викторина русских наркоманских пословиц</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
              data-testid="button-settings"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
