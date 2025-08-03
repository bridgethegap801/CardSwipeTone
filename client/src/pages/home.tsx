import { CreditCard, HelpCircle } from "lucide-react";
import AudioGenerator from "../components/audio-generator";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-material-blue rounded-lg flex items-center justify-center">
                <CreditCard className="text-white text-lg w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-medium text-gray-900">MagStripe Audio Generator</h1>
                <p className="text-sm text-material-grey-light">Create magnetic stripe card swipe audio files</p>
              </div>
            </div>
            <button className="bg-material-blue hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center space-x-2">
              <HelpCircle className="w-4 h-4" />
              <span>Help</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AudioGenerator />
      </div>
    </div>
  );
}
