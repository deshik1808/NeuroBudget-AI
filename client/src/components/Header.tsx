import { Download, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function Header() {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const handlePreviousMonth = () => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() - 1);
    setCurrentMonth(newDate);
    console.log("Previous month triggered", newDate);
  };

  const handleNextMonth = () => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + 1);
    setCurrentMonth(newDate);
    console.log("Next month triggered", newDate);
  };

  const handleExport = () => {
    console.log("Export CSV triggered");
    // TODO: Implement CSV export functionality
  };

  const monthYear = currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <header
      className="sticky top-0 z-50 border-b bg-background px-4 py-4"
      aria-label="Application header"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold">SmartBudget.AI</h1>
          <div
            className="flex items-center gap-2"
            role="group"
            aria-label="Month selector"
          >
            <Button
              size="icon"
              variant="ghost"
              onClick={handlePreviousMonth}
              aria-label="Previous month"
              data-testid="button-previous-month"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span
              className="min-w-[140px] text-center text-base font-medium"
              data-testid="text-current-month"
            >
              {monthYear}
            </span>
            <Button
              size="icon"
              variant="ghost"
              onClick={handleNextMonth}
              aria-label="Next month"
              data-testid="button-next-month"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <Button
          onClick={handleExport}
          variant="outline"
          data-testid="button-export-csv"
          aria-label="Export transactions to CSV"
        >
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>
    </header>
  );
}
