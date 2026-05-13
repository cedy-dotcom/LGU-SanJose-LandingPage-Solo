import { Send } from 'lucide-react';
import { Button } from '../ui/button';

/**
 * Reusable Comment Input component
 * Features an auto-expanding textarea and a send button
 */
export const CommentInput = ({ 
  value, 
  onChange, 
  onSubmit, 
  isLoading = false,
  placeholder = "Write a reply...",
  disabled = false
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (value.trim() && !isLoading && !disabled) {
      onSubmit();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-3">
      <div className="flex-1 min-w-0">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={isLoading || disabled}
          rows={1}
          className="w-full min-h-[44px] max-h-[120px] px-4 py-3 border border-slate-200 rounded-2xl bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all resize-none shadow-sm"
        />
      </div>
      <Button
        type="submit"
        disabled={isLoading || disabled || !value.trim()}
        className="rounded-2xl h-11 w-11 flex items-center justify-center p-0 flex-shrink-0 shadow-md hover:shadow-lg transition-all"
      >
        <Send className="w-5 h-5" />
      </Button>
    </form>
  );
};
