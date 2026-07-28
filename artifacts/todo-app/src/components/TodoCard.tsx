import { useState, useRef, useEffect } from "react";
import { Todo, useToggleTodoComplete, useDeleteTodo, useUpdateTodo, useGetTodo, getListTodosQueryKey, getGetTodoStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Trash2, Edit2, AlertCircle, Calendar, ChevronDown, ChevronUp } from "lucide-react";

export function TodoCard({ todo, index }: { todo: Todo, index: number }) {
  const queryClient = useQueryClient();
  const [isHovered, setIsHovered] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editDescription, setEditDescription] = useState(todo.description || "");
  const editInputRef = useRef<HTMLInputElement>(null);

  // Fetch full details when expanded
  const { data: fullTodo, isLoading: isLoadingDetails } = useGetTodo(todo.id, {
    query: { enabled: isExpanded }
  });

  const toggleComplete = useToggleTodoComplete({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTodosQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetTodoStatsQueryKey() });
      }
    }
  });

  const deleteTodo = useDeleteTodo({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTodosQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetTodoStatsQueryKey() });
      }
    }
  });

  const updateTodo = useUpdateTodo({
    mutation: {
      onSuccess: () => {
        setIsEditing(false);
        queryClient.invalidateQueries({ queryKey: getListTodosQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetTodoStatsQueryKey() });
      }
    }
  });

  useEffect(() => {
    if (isEditing && editInputRef.current) {
      editInputRef.current.focus();
    }
    if (fullTodo && fullTodo.description) {
      setEditDescription(fullTodo.description);
    }
  }, [isEditing, fullTodo]);

  const handleSave = () => {
    if ((editTitle.trim() !== todo.title && editTitle.trim() !== "") || editDescription !== (todo.description || "")) {
      updateTodo.mutate({ 
        id: todo.id, 
        data: { 
          title: editTitle.trim(),
          description: editDescription.trim() || undefined
        } 
      });
    } else {
      setEditTitle(todo.title);
      setEditDescription(todo.description || "");
      setIsEditing(false);
    }
  };

  const priorityLabels = {
    low: "Low",
    medium: "Med",
    high: "High",
    urgent: "Urgent"
  };

  const displayDescription = fullTodo?.description || todo.description;

  return (
    <div 
      className={`group flex flex-col p-4 rounded-xl transition-all duration-300 ${
        todo.completed 
          ? 'bg-background opacity-60 border border-transparent shadow-none' 
          : 'bg-card border border-card-border shadow-sm hover:shadow-md hover:border-primary/20'
      } animate-in fade-in slide-in-from-bottom-4`}
      style={{ animationFillMode: 'both', animationDelay: `${index * 40}ms`, animationDuration: '400ms' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-start sm:items-center gap-4 w-full">
        <div 
          className="cursor-pointer flex-shrink-0 mt-1 sm:mt-0"
          onClick={() => toggleComplete.mutate({ id: todo.id })}
        >
          <div className={`w-6 h-6 rounded-md border flex items-center justify-center transition-all duration-300 ${
            todo.completed 
              ? 'bg-primary border-primary text-primary-foreground scale-95' 
              : 'border-muted-foreground/40 hover:border-primary text-transparent hover:text-primary/30'
          }`}>
            <Check className={`w-4 h-4 transition-transform duration-300 ${todo.completed ? 'scale-100' : 'scale-50'}`} />
          </div>
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-center">
          {isEditing ? (
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSave(); }}
              className="flex items-center"
            >
              <input
                ref={editInputRef}
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full bg-transparent border-none focus:outline-none focus:ring-0 text-foreground text-[17px] font-medium px-0 py-0"
              />
            </form>
          ) : (
            <div className="flex items-center gap-2">
              <p 
                className={`text-[17px] font-medium leading-snug transition-colors duration-200 break-words ${
                  todo.completed ? 'completed-text' : 'text-foreground'
                }`}
                onDoubleClick={() => !todo.completed && setIsEditing(true)}
              >
                {todo.title}
              </p>
            </div>
          )}
          
          {!isEditing && todo.dueDate && (
            <div className="flex items-center gap-1.5 mt-1.5 text-xs font-medium text-muted-foreground">
              <Calendar className="w-3.5 h-3.5" />
              <span>Due: {new Date(todo.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0">
          <span className={`text-[11px] font-bold tracking-wide uppercase px-2.5 py-1 rounded-full flex items-center gap-1 transition-all ${
            `priority-${todo.priority}`
          } ${todo.completed ? 'opacity-40 grayscale' : ''}`}>
            {todo.priority === 'urgent' && <AlertCircle className="w-3 h-3" />}
            {priorityLabels[todo.priority]}
          </span>

          <div className={`flex flex-col sm:flex-row items-center gap-1 transition-opacity duration-200 ${
            isHovered || isEditing || isExpanded ? 'opacity-100' : 'sm:opacity-0 opacity-100'
          }`}>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-colors"
              title={isExpanded ? "Collapse details" : "Expand details"}
            >
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {!todo.completed && (
              <button 
                onClick={() => setIsEditing(!isEditing)}
                className={`p-1.5 rounded-lg transition-colors ${isEditing ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}
                title="Edit task"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}
            <button 
              onClick={() => {
                if (confirm('Are you sure you want to delete this task?')) {
                  deleteTodo.mutate({ id: todo.id });
                }
              }}
              className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
              title="Delete task"
              disabled={deleteTodo.isPending}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Expanded details section */}
      {(isExpanded || isEditing) && (
        <div className="mt-4 pl-10 pr-4 w-full animate-in fade-in slide-in-from-top-2 duration-300 border-t border-border/40 pt-4">
          {isEditing ? (
            <div className="flex flex-col gap-3">
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-1.5 block">Notes</label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="Add details, links, or notes..."
                  className="w-full min-h-[80px] bg-secondary/30 border border-border/50 rounded-xl focus:outline-none focus:border-primary/50 text-foreground text-sm p-3 resize-y"
                />
              </div>
              <div className="flex justify-end gap-2 mt-2">
                <button 
                  type="button" 
                  onClick={() => {
                    setEditTitle(todo.title);
                    setEditDescription(todo.description || "");
                    setIsEditing(false);
                  }}
                  className="px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSave}
                  className="px-4 py-1.5 text-xs font-medium bg-primary text-primary-foreground rounded-lg shadow-sm hover:opacity-90 transition-opacity"
                >
                  Save Changes
                </button>
              </div>
            </div>
          ) : (
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2 block">Notes</label>
              {isLoadingDetails ? (
                <div className="h-10 w-full animate-pulse bg-secondary/50 rounded-lg" />
              ) : displayDescription ? (
                <p className="text-sm text-foreground/80 whitespace-pre-wrap leading-relaxed">{displayDescription}</p>
              ) : (
                <p className="text-sm text-muted-foreground/60 italic">No additional notes.</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}