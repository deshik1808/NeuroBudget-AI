import { Download, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface HeaderProps {
  onMonthChange: (newMonth: Date) => void;
  currentMonth: string;
}

export default function Header({ onMonthChange, currentMonth }: HeaderProps) {
  const { toast } = useToast();
  const [year, month] = currentMonth.split("-").map(Number);
  const currentDate = new Date(year, month - 1, 1);

  const handlePreviousMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 1);
    onMonthChange(newDate);
  };

  const handleNextMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 1);
    onMonthChange(newDate);
  };

  const handleExport = async () => {
    try {
      const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
      const lastDay = new Date(year, month, 0).getDate();
      const endDate = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

      const response = await fetch(
        `/api/export/transactions?startDate=${startDate}&endDate=${endDate}`
      );
      
      if (!response.ok) throw new Error("Export failed");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `transactions-${currentMonth}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Export successful",
        description: "Your transactions have been exported to CSV",
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Failed to export transactions",
        variant: "destructive",
      });
    }
  };

  const monthYear = currentDate.toLocaleDateString("en-US", {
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
