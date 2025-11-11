import { Download, ChevronLeft, ChevronRight, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { signOut } from "@/lib/supabase";
import { exportTransactionsByDateRange } from "@/lib/supabase-db";
import { useLocation } from "wouter";
import { startOfMonth, endOfMonth } from "@/utils/date";
import { createCSVBlob, downloadBlob, type CSVRow } from "@/utils/csv";
import { useState } from "react";
import logoImage from "@assets/Web_Logo_Neuro Budget_1762882991804.jpg";

interface HeaderProps {
  onMonthChange: (newMonth: Date) => void;
  currentMonth: string;
}

export default function Header({ onMonthChange, currentMonth }: HeaderProps) {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isExporting, setIsExporting] = useState(false);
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
    setIsExporting(true);
    
    try {
      // Calculate date range for the selected month
      const startDate = startOfMonth(currentMonth);
      const endDate = endOfMonth(currentMonth);

      // Fetch transactions using the typed data access layer
      // This handles auth, RLS, pagination (1000 rows per batch), and proper typing
      const transactions = await exportTransactionsByDateRange(startDate, endDate);

      // Check if there are any transactions to export
      if (transactions.length === 0) {
        toast({
          title: "No transactions found",
          description: `No transactions to export for ${currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}`,
        });
        setIsExporting(false);
        return;
      }

      // Convert to CSV format (data is already properly typed)
      const csvRows: CSVRow[] = transactions.map(t => ({
        date: t.date,
        type: t.type,
        category: t.category,
        amount: t.amount,
        note: t.note || '',
      }));

      // Create CSV blob and download
      const blob = createCSVBlob(csvRows);
      downloadBlob(blob, `transactions-${currentMonth}.csv`);

      toast({
        title: "Export successful",
        description: `Exported ${transactions.length} transaction${transactions.length === 1 ? '' : 's'} to CSV`,
      });
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "Export failed",
        description: error instanceof Error ? error.message : "Failed to export transactions",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      toast({
        title: "Logged out",
        description: "You've been successfully logged out",
      });
      setLocation("/login");
    } catch (error) {
      toast({
        title: "Logout failed",
        description: "Failed to log out",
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
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-full bg-gradient-to-br from-primary/10 to-primary/5 p-1 ring-2 ring-primary/20">
              <img 
                src={logoImage} 
                alt="NeuroBudget AI Logo" 
                className="h-full w-full rounded-full object-contain"
              />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
              NeuroBudget AI
            </h1>
          </div>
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
        <div className="flex items-center gap-2">
          <Button
            onClick={handleExport}
            variant="outline"
            disabled={isExporting}
            data-testid="button-export-csv"
            aria-label="Export transactions to CSV"
          >
            <Download className="mr-2 h-4 w-4" />
            {isExporting ? "Exporting..." : "Export CSV"}
          </Button>
          <Button
            onClick={handleLogout}
            variant="ghost"
            data-testid="button-logout"
            aria-label="Logout"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
