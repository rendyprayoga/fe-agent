import { ChatInterface } from "../components/ChartInterface";

export default function Home() {
  return (
    <div className="w-full bg-background text-foreground">
      <div className="container mx-auto max-w-6xl h-screen flex flex-col">
        {/* Header */}
        <header className="py-6 px-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <span className="text-white font-bold text-lg">📈</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                StockAI Assistant
              </h1>
              <p className="text-muted-foreground text-sm">
                AI-powered stock analysis and insights
              </p>
            </div>
          </div>
        </header>

        {/* Chat Interface */}
        <ChatInterface />
      </div>
    </div>
  );
}
