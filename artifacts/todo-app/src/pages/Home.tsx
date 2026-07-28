import { useState } from "react";
import { useListTodos } from "@workspace/api-client-react";
import { Loader2, CheckSquare } from "lucide-react";
import { TodoCard } from "@/components/TodoCard";
import { CreateTodo } from "@/components/CreateTodo";

export default function Home() {
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");

  const queryParams: Parameters<typeof useListTodos>[0] = {};
  if (filter === "completed") queryParams.completed = "true";
  if (filter === "active") queryParams.completed = "false";
  if (priorityFilter !== "all") queryParams.priority = priorityFilter as any;

  const { data, isLoading } = useListTodos(queryParams);

const todos = Array.isArray(data) ? data : data?.todos ?? [];

  return (
    <div className="px-6 md:px-12 py-10 md:py-16 max-w-4xl w-full mx-auto">
      <header className="mb-10 md:mb-14">
        <h1 className="text-4xl md:text-5xl font-serif text-foreground mb-4 tracking-tight">Your Tasks</h1>
        <p className="text-muted-foreground text-lg max-w-xl">Clear your mind. What needs your attention today?</p>
      </header>

      <div className="mb-12">
        <CreateTodo />
      </div>

      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex bg-secondary/40 p-1 rounded-xl w-fit border border-border/40">
            <FilterButton active={filter === "all"} onClick={() => setFilter("all")}>All</FilterButton>
            <FilterButton active={filter === "active"} onClick={() => setFilter("active")}>Active</FilterButton>
            <FilterButton active={filter === "completed"} onClick={() => setFilter("completed")}>Completed</FilterButton>
          </div>
          
          <div className="flex items-center gap-2 bg-secondary/40 px-3 py-1.5 rounded-xl border border-border/40">
            <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider text-[11px]">Priority</span>
            <select 
              className="bg-transparent border-none text-sm font-medium text-foreground focus:ring-0 cursor-pointer py-0 pl-1 pr-6"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="all">Any</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-primary/40" />
          </div>
        ) : !todos || todos.length === 0 ? (
          <div className="text-center py-24 px-4 rounded-3xl border border-dashed border-border/60 bg-card/30 animate-in fade-in duration-500">
            <div className="w-16 h-16 bg-secondary/80 rounded-2xl flex items-center justify-center mx-auto mb-6 transform rotate-3 shadow-sm border border-border/50">
              <CheckSquare className="text-primary/70 w-8 h-8 -rotate-3" />
            </div>
            <h3 className="text-2xl font-serif text-foreground mb-3">Nothing here</h3>
            <p className="text-muted-foreground text-lg max-w-md mx-auto">
              {filter !== "all" || priorityFilter !== "all" 
                ? "No tasks match your current view. Try adjusting your filters." 
                : "Your list is completely clear. Enjoy the peace or write down something new."}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3 pb-8">
            {todos.map((todo, i) => (
              <TodoCard key={todo.id} todo={todo} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function FilterButton({ active, onClick, children }: { active: boolean, onClick: () => void, children: React.ReactNode }) {
  return (
    <button 
      onClick={onClick}
      className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
        active 
          ? "bg-card text-foreground shadow-sm border border-card-border scale-100" 
          : "text-muted-foreground hover:text-foreground scale-95 hover:scale-100 border border-transparent"
      }`}
    >
      {children}
    </button>
  );
}