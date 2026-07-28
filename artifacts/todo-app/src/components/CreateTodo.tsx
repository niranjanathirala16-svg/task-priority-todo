import { useState, useRef, useEffect } from "react";
import { useCreateTodo, getListTodosQueryKey, getGetTodoStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Flag } from "lucide-react";

export function CreateTodo() {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "urgent">("medium");
  const [isExpanded, setIsExpanded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const queryClient = useQueryClient();
  const createTodo = useCreateTodo({
  mutation: {
    onSuccess: () => {
      console.log("Todo created successfully");
      setTitle("");
      setIsExpanded(false);
      queryClient.invalidateQueries({ queryKey: getListTodosQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetTodoStatsQueryKey() });
    },
    onError: (error) => {
      console.log("Create Todo Error:", error);
    }
  }
});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createTodo.mutate({ data: { title: title.trim(), priority } });
  };

  useEffect(() => {
    if (isExpanded && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isExpanded]);

  return (
    <div className={`bg-card rounded-2xl transition-all duration-300 ${
      isExpanded 
        ? 'shadow-md border-primary/30 ring-4 ring-primary/5 border' 
        : 'shadow-sm border-card-border hover:shadow-md hover:border-primary/20 border'
    } p-2`}>
      <form onSubmit={handleSubmit} className="flex flex-col">
        <div className="flex items-center gap-3 px-3 py-2">
          <button 
            type="button"
            className={`transition-all duration-300 rounded-full flex items-center justify-center p-1 ${
              title.trim() 
                ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105' 
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            } disabled:opacity-50 disabled:hover:scale-100`}
            disabled={createTodo.isPending || !title.trim()}
            onClick={handleSubmit}
          >
            <Plus className="w-5 h-5" />
          </button>
          <input
            ref={inputRef}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onFocus={() => setIsExpanded(true)}
            placeholder="Write a new task..."
            className="flex-1 bg-transparent border-none text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-0 text-lg font-medium"
            disabled={createTodo.isPending}
          />
        </div>
        
        {isExpanded && (
          <div className="flex items-center justify-between px-4 pt-4 pb-2 mt-2 border-t border-border/50 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2 bg-secondary/50 px-3 py-1.5 rounded-lg border border-border/50 focus-within:border-primary/30 transition-colors">
                <Flag className="w-4 h-4 text-muted-foreground" />
                <select 
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="bg-transparent text-sm font-medium text-foreground focus:outline-none cursor-pointer border-none p-0"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button 
                type="button" 
                onClick={() => {
                  setIsExpanded(false);
                  setTitle("");
                }}
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors rounded-xl"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={!title.trim() || createTodo.isPending}
                className="px-5 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-xl shadow-sm shadow-primary/20 hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {createTodo.isPending ? "Adding..." : "Add Task"}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}