interface AiStatusProps {
  isReady: boolean;
}

export default function AiStatus({ isReady }: AiStatusProps) {
  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-muted rounded-lg">
      <div className={`w-2 h-2 rounded-full pulse-dot ${isReady ? 'bg-accent' : 'bg-destructive'}`}></div>
      <span className="text-sm text-muted-foreground">Ollama AI</span>
      <span className={`text-xs px-2 py-1 rounded ${
        isReady 
          ? 'bg-accent text-accent-foreground' 
          : 'bg-destructive text-destructive-foreground'
      }`}>
        {isReady ? 'Connected' : 'Offline'}
      </span>
    </div>
  );
}
