import { PackageFeed } from "@/components/package-feed";
import { ChatWidget } from "@/components/chat-widget";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-sm border-b">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold tracking-tight">Vacay</h1>
          <p className="text-sm text-muted-foreground">
            Discover your perfect vacation package
          </p>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6">
        <PackageFeed />
      </div>

      <ChatWidget />
    </main>
  );
}
