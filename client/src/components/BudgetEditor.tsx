import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Plus, AlertCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Budget, Transaction } from "@shared/schema";
import { apiRequest } from "@/lib/api";

interface BudgetEditorProps {
  currentMonth: string;
}

export default function BudgetEditor({ currentMonth }: BudgetEditorProps) {
  // Fetch budgets for current month
  const { data: budgets = [] } = useQuery<Budget[]>({
    queryKey: ["/api/budgets", currentMonth],
    queryFn: () => apiRequest(`/api/budgets?month=${currentMonth}`),
  });

  // Fetch transactions for current month to calculate spending
  const [year, month] = currentMonth.split("-").map(Number);
  const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const endDate = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions", startDate, endDate],
    queryFn: () => apiRequest(`/api/transactions?startDate=${startDate}&endDate=${endDate}`),
  });

  // Calculate spent amount per category
  const getSpentAmount = (category: string) => {
    return transactions
      .filter(t => t.type === "expense" && t.category === category)
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
  };

  const handleAddCategory = () => {
    console.log("Add budget category triggered");
    // TODO: Implement add category functionality with modal
  };

  const handleEdit = (id: string) => {
    console.log("Edit budget category triggered", id);
    // TODO: Implement edit category functionality with modal
  };

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Budget Categories</h2>
        <Button
          size="sm"
          onClick={handleAddCategory}
          data-testid="button-add-category"
          aria-label="Add new budget category"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Category
        </Button>
      </div>

      {budgets.length === 0 ? (
        <div className="py-8 text-center text-muted-foreground">
          <p>No budgets set. Add your first budget category above.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {budgets.map((budget) => {
            const spent = getSpentAmount(budget.category);
            const allocated = parseFloat(budget.allocated);
            const percentage = (spent / allocated) * 100;
            const isOverBudget = spent > allocated;

            return (
              <div
                key={budget.id}
                className="space-y-2 hover-elevate rounded-lg border p-4 cursor-pointer"
                onClick={() => handleEdit(budget.id)}
                data-testid={`card-budget-${budget.id}`}
                role="button"
                tabIndex={0}
                aria-label={`Edit budget for ${budget.category}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium" data-testid={`text-category-name-${budget.id}`}>
                        {budget.category}
                      </h3>
                      {isOverBudget && (
                        <AlertCircle
                          className="h-4 w-4 text-destructive"
                          aria-label="Over budget"
                        />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground" data-testid={`text-budget-amounts-${budget.id}`}>
                      <span className="font-mono font-semibold">
                        ₹{spent.toFixed(2)}
                      </span>{" "}
                      of{" "}
                      <span className="font-mono">
                        ₹{allocated.toFixed(2)}
                      </span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-sm font-semibold ${
                        isOverBudget ? "text-destructive" : "text-muted-foreground"
                      }`}
                      data-testid={`text-percentage-${budget.id}`}
                    >
                      {percentage.toFixed(0)}%
                    </p>
                  </div>
                </div>
                <Progress
                  value={Math.min(percentage, 100)}
                  className="h-2"
                  aria-label={`Budget progress for ${budget.category}`}
                />
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
