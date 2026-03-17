import { Bell, Search } from "lucide-react";
import { useState } from "react";

export function AppHeader() {
  const [search, setSearch] = useState("");

  return (
    <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-card/20 backdrop-blur-xl z-10 flex-shrink-0">
      <div className="flex items-center gap-3 bg-secondary/50 border border-border px-3 py-1.5 rounded-md w-80">
        <Search size={16} className="text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search part codes, orders..."
          className="bg-transparent border-none outline-none text-sm w-full text-foreground placeholder:text-muted-foreground"
        />
      </div>
      <div className="flex items-center gap-4">
        <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-secondary">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full border-2 border-background" />
        </button>
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-muted to-muted-foreground/30 border border-border" />
      </div>
    </header>
  );
}
