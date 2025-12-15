import { Calendar, Plus } from "lucide-react";

interface EmptyStateProps {
  message: string;
  actionText?: string;
  onAction?: () => void;
}

export default function EmptyState({ message, actionText, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center mb-6">
        <Calendar className="h-12 w-12 text-primary/50" />
      </div>
      <p className="text-muted-foreground text-sm max-w-xs">{message}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="mt-6 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
          data-testid="button-empty-action"
        >
          <Plus className="h-4 w-4" />
          {actionText}
        </button>
      )}
    </div>
  );
}
