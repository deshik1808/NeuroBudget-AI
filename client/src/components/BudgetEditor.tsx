import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { AlertCircle, Edit2, X, Check, ChevronDown, ChevronUp } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import type { Budget, Transaction, InsertBudget, Category } from "@shared/schema";
import { getBudgetsByMonth, getTransactionsByDateRange, createBudget, updateBudget, getCategories } from "@/lib/supabase-db";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { startOfMonth, endOfMonth } from "@/utils/date";

interface BudgetEditorProps {
  currentMonth: string;
}

export default function BudgetEditor({ currentMonth }: BudgetEditorProps) {
  const { toast } = useToast();
  const [isEditingTotal, setIsEditingTotal] = useState(false);
  const [totalBudgetInput, setTotalBudgetInput] = useState("");
  const [editingLimits, setEditingLimits] = useState<Record<string, string>>({});
  const [isExpanded, setIsExpanded] = useState(false);
  const ITEMS_TO_SHOW = 4;

  // Fetch expense categories
  const { data: expenseCategories = [] } = useQuery<Category[]>({
    queryKey: ["categories", "expense"],
    queryFn: () => getCategories("expense"),
  });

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
      .filter(t => t.type === "expense" && t.category.toLowerCase() === category.toLowerCase())
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
  };

  // Calculate total spent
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
      setEditingLimits({});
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
      // Initialize all expense categories with 0
      const initialLimits: Record<string, number> = {};
      expenseCategories.forEach(cat => {
        initialLimits[cat.name] = 0;
      });
      
      createBudgetMutation.mutate({
        month: currentMonth,
        totalBudget: amount,
        categoryLimits: initialLimits,
      });
    }
  };

  const handleUpdateCategoryLimit = (category: string) => {
    if (!budget) return;
    
    const newLimit = parseFloat(editingLimits[category] || "0");
    if (isNaN(newLimit) || newLimit < 0) {
      toast({
        title: "Invalid amount",
        description: "Limit must be 0 or greater",
        variant: "destructive",
      });
      return;
    }

    const newCategoryLimits = { ...categoryLimits, [category]: newLimit };
    const newSum = Object.values(newCategoryLimits).reduce((sum, limit) => sum + limit, 0);

    if (newSum > totalBudget) {
      toast({
        title: "Warning: Exceeds total budget",
        description: `Sum of category limits (₹${newSum.toFixed(2)}) exceeds total budget (₹${totalBudget.toFixed(2)})`,
        variant: "default",
      });
    }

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
      {budget && totalBudget > 0 ? (
        <>
          <h3 className="text-base font-medium mb-4">Category Limits</h3>
          <div className="space-y-3">
            {expenseCategories.slice(0, ITEMS_TO_SHOW).map((cat) => {
              const category = cat.name;
              const limit = categoryLimits[category] || 0;
              const spent = getSpentAmount(category);
              const percentage = limit > 0 ? (spent / limit) * 100 : 0;
              const isOverBudget = spent > limit && limit > 0;
              const isEditing = category in editingLimits;

              return (
                <div
                  key={category}
                  className="rounded-lg border p-4 space-y-2"
                  data-testid={`card-category-${category.toLowerCase()}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium" data-testid={`text-category-name-${category.toLowerCase()}`}>
                          {category}
                        </h4>
                        {isOverBudget && (
                          <AlertCircle
                            className="h-4 w-4 text-destructive"
                            aria-label="Over budget"
                          />
                        )}
                      </div>
                      {isEditing ? (
                        <div className="flex gap-2 mt-2">
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="0.00"
                            value={editingLimits[category]}
                            onChange={(e) => setEditingLimits(prev => ({ ...prev, [category]: e.target.value }))}
                            data-testid={`input-limit-${category.toLowerCase()}`}
                            className="w-32"
                          />
                          <Button
                            size="sm"
                            onClick={() => handleUpdateCategoryLimit(category)}
                            data-testid={`button-save-limit-${category.toLowerCase()}`}
                            disabled={updateBudgetMutation.isPending}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditingLimits(prev => {
                              const newLimits = { ...prev };
                              delete newLimits[category];
                              return newLimits;
                            })}
                            data-testid={`button-cancel-limit-${category.toLowerCase()}`}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground" data-testid={`text-category-amounts-${category.toLowerCase()}`}>
                          <span className="font-mono font-semibold">
                            ₹{spent.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>{" "}
                          of{" "}
                          <span className="font-mono">
                            ₹{limit.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </p>
                      )}
                    </div>
                    {!isEditing && (
                      <div className="flex items-start gap-2">
                        <p
                          className={`text-sm font-semibold ${
                            isOverBudget ? "text-destructive" : "text-muted-foreground"
                          }`}
                          data-testid={`text-percentage-${category.toLowerCase()}`}
                        >
                          {percentage.toFixed(0)}%
                        </p>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingLimits(prev => ({ ...prev, [category]: limit.toString() }))}
                          data-testid={`button-edit-${category.toLowerCase()}`}
                          aria-label={`Edit ${category} limit`}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                  {!isEditing && limit > 0 && (
                    <Progress
                      value={Math.min(percentage, 100)}
                      className="h-2"
                      aria-label={`Budget progress for ${category}`}
                    />
                  )}
                </div>
              );
            })}
            {expenseCategories.length > ITEMS_TO_SHOW && (
              <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
                <CollapsibleContent className="space-y-3">
                  {expenseCategories.slice(ITEMS_TO_SHOW).map((cat) => {
                    const category = cat.name;
                    const limit = categoryLimits[category] || 0;
                    const spent = getSpentAmount(category);
                    const percentage = limit > 0 ? (spent / limit) * 100 : 0;
                    const isOverBudget = spent > limit && limit > 0;
                    const isEditing = category in editingLimits;

                    return (
                      <div
                        key={category}
                        className="rounded-lg border p-4 space-y-2"
                        data-testid={`card-category-${category.toLowerCase()}`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium" data-testid={`text-category-name-${category.toLowerCase()}`}>
                                {category}
                              </h4>
                              {isOverBudget && (
                                <AlertCircle
                                  className="h-4 w-4 text-destructive"
                                  aria-label="Over budget"
                                />
                              )}
                            </div>
                            {isEditing ? (
                              <div className="flex gap-2 mt-2">
                                <Input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  placeholder="0.00"
                                  value={editingLimits[category]}
                                  onChange={(e) => setEditingLimits(prev => ({ ...prev, [category]: e.target.value }))}
                                  data-testid={`input-limit-${category.toLowerCase()}`}
                                  className="w-32"
                                />
                                <Button
                                  size="sm"
                                  onClick={() => handleUpdateCategoryLimit(category)}
                                  data-testid={`button-save-limit-${category.toLowerCase()}`}
                                  disabled={updateBudgetMutation.isPending}
                                >
                                  <Check className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setEditingLimits(prev => {
                                    const newLimits = { ...prev };
                                    delete newLimits[category];
                                    return newLimits;
                                  })}
                                  data-testid={`button-cancel-limit-${category.toLowerCase()}`}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            ) : (
                              <p className="text-sm text-muted-foreground" data-testid={`text-category-amounts-${category.toLowerCase()}`}>
                                <span className="font-mono font-semibold">
                                  ₹{spent.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>{" "}
                                of{" "}
                                <span className="font-mono">
                                  ₹{limit.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                              </p>
                            )}
                          </div>
                          {!isEditing && (
                            <div className="flex items-start gap-2">
                              <p
                                className={`text-sm font-semibold ${
                                  isOverBudget ? "text-destructive" : "text-muted-foreground"
                                }`}
                                data-testid={`text-percentage-${category.toLowerCase()}`}
                              >
                                {percentage.toFixed(0)}%
                              </p>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setEditingLimits(prev => ({ ...prev, [category]: limit.toString() }))}
                                data-testid={`button-edit-${category.toLowerCase()}`}
                                aria-label={`Edit ${category} limit`}
                              >
                                <Edit2 className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                        {!isEditing && limit > 0 && (
                          <Progress
                            value={Math.min(percentage, 100)}
                            className="h-2"
                            aria-label={`Budget progress for ${category}`}
                          />
                        )}
                      </div>
                    );
                  })}
                </CollapsibleContent>
              </Collapsible>
            )}
          </div>
          {expenseCategories.length > ITEMS_TO_SHOW && (
            <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
              <CollapsibleTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full mt-4"
                  data-testid="button-toggle-categories"
                >
                  {isExpanded ? (
                    <>
                      Show Less <ChevronUp className="ml-2 h-4 w-4" />
                    </>
                  ) : (
                    <>
                      See All ({expenseCategories.length - ITEMS_TO_SHOW} more) <ChevronDown className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </CollapsibleTrigger>
            </Collapsible>
          )}
        </>
      ) : (
        <div className="py-8 text-center text-muted-foreground">
          <p>Set your total monthly budget above to start tracking category limits.</p>
        </div>
      )}
    </Card>
  );
}
