import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Plus, AlertCircle, Edit2, Trash2, X, Check } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import type { Budget, Transaction, InsertBudget } from "@shared/schema";
import { getBudgetsByMonth, getTransactionsByDateRange, createBudget, updateBudget } from "@/lib/supabase-db";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { startOfMonth, endOfMonth } from "@/utils/date";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BudgetEditorProps {
  currentMonth: string;
}

const EXPENSE_CATEGORIES = [
  { value: "groceries", label: "Groceries" },
  { value: "utilities", label: "Utilities" },
  { value: "transportation", label: "Transportation" },
  { value: "entertainment", label: "Entertainment" },
  { value: "healthcare", label: "Healthcare" },
  { value: "other-expense", label: "Other" },
];

export default function BudgetEditor({ currentMonth }: BudgetEditorProps) {
  const { toast } = useToast();
  const [isEditingTotal, setIsEditingTotal] = useState(false);
  const [totalBudgetInput, setTotalBudgetInput] = useState("");
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [newLimit, setNewLimit] = useState("");

  // Fetch budget for current month
  const { data: budgets = [], isLoading: budgetsLoading } = useQuery<Budget[]>({
    queryKey: ["budgets", currentMonth],
    queryFn: () => getBudgetsByMonth(currentMonth),
  });

  // Fetch transactions for current month to calculate spending
  const startDate = startOfMonth(currentMonth);
  const endDate = endOfMonth(currentMonth);

  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["transactions", startDate, endDate],
    queryFn: () => getTransactionsByDateRange(startDate, endDate),
  });

  const budget = budgets[0]; // One budget per month
  const categoryLimits: Record<string, number> = budget?.categoryLimits 
    ? (typeof budget.categoryLimits === 'string' ? JSON.parse(budget.categoryLimits) : budget.categoryLimits)
    : {};
  const totalBudget = parseFloat(budget?.totalBudget || "0");

  // Calculate spent amount per category
  const getSpentAmount = (category: string) => {
    return transactions
      .filter(t => t.type === "expense" && t.category === category)
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
  };

  // Calculate total spent and sum of category limits
  const totalSpent = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const sumOfLimits = Object.values(categoryLimits).reduce((sum, limit) => sum + limit, 0);

  const createBudgetMutation = useMutation({
    mutationFn: createBudget,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast({
        title: "Budget created",
        description: "Your monthly budget has been set",
      });
      setIsEditingTotal(false);
      setTotalBudgetInput("");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create budget",
        variant: "destructive",
      });
    },
  });

  const updateBudgetMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<InsertBudget> }) => updateBudget(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast({
        title: "Budget updated",
        description: "Your budget has been updated successfully",
      });
      setIsEditingTotal(false);
      setIsAddingCategory(false);
      setNewCategory("");
      setNewLimit("");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update budget",
        variant: "destructive",
      });
    },
  });

  const handleSaveTotalBudget = () => {
    const amount = parseFloat(totalBudgetInput);
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "Invalid amount",
        description: "Budget must be greater than 0",
        variant: "destructive",
      });
      return;
    }

    if (budget) {
      updateBudgetMutation.mutate({
        id: budget.id,
        updates: { totalBudget: amount, month: currentMonth },
      });
    } else {
      createBudgetMutation.mutate({
        month: currentMonth,
        totalBudget: amount,
        categoryLimits: {},
      });
    }
  };

  const handleAddCategory = () => {
    if (!budget) {
      toast({
        title: "Set total budget first",
        description: "Please set your total monthly budget before adding category limits",
        variant: "destructive",
      });
      return;
    }

    if (!newCategory) {
      toast({
        title: "Select category",
        description: "Please select a category",
        variant: "destructive",
      });
      return;
    }

    const amount = parseFloat(newLimit);
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "Invalid amount",
        description: "Limit must be greater than 0",
        variant: "destructive",
      });
      return;
    }

    const newCategoryLimits = { ...categoryLimits, [newCategory]: amount };
    const newSum = Object.values(newCategoryLimits).reduce((sum, limit) => sum + limit, 0);

    if (newSum > totalBudget) {
      toast({
        title: "Exceeds total budget",
        description: `Sum of category limits (₹${newSum.toFixed(2)}) cannot exceed total budget (₹${totalBudget.toFixed(2)})`,
        variant: "destructive",
      });
      return;
    }

    updateBudgetMutation.mutate({
      id: budget.id,
      updates: { categoryLimits: newCategoryLimits },
    });
  };

  const handleRemoveCategory = (category: string) => {
    if (!budget) return;
    
    const newCategoryLimits = { ...categoryLimits };
    delete newCategoryLimits[category];

    updateBudgetMutation.mutate({
      id: budget.id,
      updates: { categoryLimits: newCategoryLimits },
    });
  };

  if (budgetsLoading) {
    return (
      <Card className="p-6">
        <h2 className="mb-4 text-lg font-semibold">Budget</h2>
        <div className="py-8 text-center text-muted-foreground">
          <p>Loading budget...</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h2 className="mb-4 text-lg font-semibold">Budget</h2>

      {/* Total Budget Section */}
      <div className="mb-6 rounded-lg border p-4">
        <div className="flex items-center justify-between mb-2">
          <Label className="text-base font-medium">Total Monthly Budget</Label>
          {!isEditingTotal && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setIsEditingTotal(true);
                setTotalBudgetInput(totalBudget.toString());
              }}
              data-testid="button-edit-total-budget"
            >
              <Edit2 className="h-4 w-4" />
            </Button>
          )}
        </div>

        {isEditingTotal ? (
          <div className="flex gap-2">
            <Input
              type="number"
              step="0.01"
              min="0.01"
              placeholder="Enter total budget"
              value={totalBudgetInput}
              onChange={(e) => setTotalBudgetInput(e.target.value)}
              data-testid="input-total-budget"
            />
            <Button
              size="sm"
              onClick={handleSaveTotalBudget}
              data-testid="button-save-total-budget"
              disabled={createBudgetMutation.isPending || updateBudgetMutation.isPending}
            >
              <Check className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setIsEditingTotal(false);
                setTotalBudgetInput("");
              }}
              data-testid="button-cancel-total-budget"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div>
            <p className="text-3xl font-bold font-mono" data-testid="text-total-budget">
              ₹{totalBudget.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Spent: ₹{totalSpent.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} 
              {" • "}
              Remaining: ₹{(totalBudget - totalSpent).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        )}

        {sumOfLimits > totalBudget && (
          <div className="mt-2 flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" />
            <p>Category limits exceed total budget by ₹{(sumOfLimits - totalBudget).toFixed(2)}</p>
          </div>
        )}
      </div>

      {/* Category Limits Section - Only show if budget exists and has positive total */}
      {budget && totalBudget > 0 && (
        <>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-medium">Category Limits</h3>
            {!isAddingCategory && (
              <Button
                size="sm"
                onClick={() => setIsAddingCategory(true)}
                data-testid="button-add-category"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Category
              </Button>
            )}
          </div>

          {/* Add Category Form */}
          {isAddingCategory && (
            <div className="mb-4 rounded-lg border p-4 space-y-3">
              <div className="space-y-2">
                <Label htmlFor="new-category">Category</Label>
                <Select value={newCategory} onValueChange={setNewCategory}>
                  <SelectTrigger id="new-category" data-testid="select-new-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {EXPENSE_CATEGORIES.filter(cat => !categoryLimits[cat.value]).map(cat => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="new-limit">Limit</Label>
                <Input
                  id="new-limit"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={newLimit}
                  onChange={(e) => setNewLimit(e.target.value)}
                  data-testid="input-new-limit"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={handleAddCategory}
                  data-testid="button-save-category"
                  disabled={updateBudgetMutation.isPending || createBudgetMutation.isPending}
                >
                  <Check className="mr-2 h-4 w-4" />
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setIsAddingCategory(false);
                    setNewCategory("");
                    setNewLimit("");
                  }}
                  data-testid="button-cancel-category"
                >
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Category List */}
          {Object.keys(categoryLimits).length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              <p>No category limits set. Add your first category above.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {Object.entries(categoryLimits).map(([category, limit]) => {
                const spent = getSpentAmount(category);
                const percentage = (spent / limit) * 100;
                const isOverBudget = spent > limit;
                const categoryLabel = EXPENSE_CATEGORIES.find(c => c.value === category)?.label || category;

                return (
                  <div
                    key={category}
                    className="rounded-lg border p-4 space-y-2"
                    data-testid={`card-category-${category}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium" data-testid={`text-category-name-${category}`}>
                            {categoryLabel}
                          </h4>
                          {isOverBudget && (
                            <AlertCircle
                              className="h-4 w-4 text-destructive"
                              aria-label="Over budget"
                            />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground" data-testid={`text-category-amounts-${category}`}>
                          <span className="font-mono font-semibold">
                            ₹{spent.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>{" "}
                          of{" "}
                          <span className="font-mono">
                            ₹{limit.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </p>
                      </div>
                      <div className="flex items-start gap-2">
                        <p
                          className={`text-sm font-semibold ${
                            isOverBudget ? "text-destructive" : "text-muted-foreground"
                          }`}
                          data-testid={`text-percentage-${category}`}
                        >
                          {percentage.toFixed(0)}%
                        </p>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleRemoveCategory(category)}
                          data-testid={`button-remove-${category}`}
                          aria-label={`Remove ${categoryLabel} category`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <Progress
                      value={Math.min(percentage, 100)}
                      className="h-2"
                      aria-label={`Budget progress for ${categoryLabel}`}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Show message if no budget set */}
      {(!budget || totalBudget === 0) && (
        <div className="py-8 text-center text-muted-foreground">
          <p>Set your total monthly budget above to start tracking category limits.</p>
        </div>
      )}
    </Card>
  );
}
