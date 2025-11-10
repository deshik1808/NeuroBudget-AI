import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Plus, AlertCircle } from "lucide-react";

interface BudgetCategory {
  id: string;
  name: string;
  allocated: number;
  spent: number;
}

export default function BudgetEditor() {
  // TODO: Remove mock data - replace with real data from API
  const budgetCategories: BudgetCategory[] = [
    { id: "1", name: "Groceries", allocated: 500, spent: 320 },
    { id: "2", name: "Utilities", allocated: 200, spent: 185 },
    { id: "3", name: "Transportation", allocated: 150, spent: 95 },
    { id: "4", name: "Entertainment", allocated: 200, spent: 220 },
    { id: "5", name: "Healthcare", allocated: 100, spent: 45 },
  ];

  const handleAddCategory = () => {
    console.log("Add budget category triggered");
    // TODO: Implement add category functionality
  };

  const handleEdit = (id: string) => {
    console.log("Edit budget category triggered", id);
    // TODO: Implement edit category functionality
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

      <div className="space-y-4">
        {budgetCategories.map((category) => {
          const percentage = (category.spent / category.allocated) * 100;
          const isOverBudget = category.spent > category.allocated;

          return (
            <div
              key={category.id}
              className="space-y-2 hover-elevate rounded-lg border p-4 cursor-pointer"
              onClick={() => handleEdit(category.id)}
              data-testid={`card-budget-${category.id}`}
              role="button"
              tabIndex={0}
              aria-label={`Edit budget for ${category.name}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium" data-testid={`text-category-name-${category.id}`}>
                      {category.name}
                    </h3>
                    {isOverBudget && (
                      <AlertCircle
                        className="h-4 w-4 text-destructive"
                        aria-label="Over budget"
                      />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground" data-testid={`text-budget-amounts-${category.id}`}>
                    <span className="font-mono font-semibold">
                      ${category.spent.toFixed(2)}
                    </span>{" "}
                    of{" "}
                    <span className="font-mono">
                      ${category.allocated.toFixed(2)}
                    </span>
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className={`text-sm font-semibold ${
                      isOverBudget ? "text-destructive" : "text-muted-foreground"
                    }`}
                    data-testid={`text-percentage-${category.id}`}
                  >
                    {percentage.toFixed(0)}%
                  </p>
                </div>
              </div>
              <Progress
                value={Math.min(percentage, 100)}
                className="h-2"
                aria-label={`Budget progress for ${category.name}`}
              />
            </div>
          );
        })}
      </div>
    </Card>
  );
}
