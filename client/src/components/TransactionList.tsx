import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Edit, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { Transaction, InsertTransaction } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { getTransactionsByDateRange, deleteTransaction as deleteTransactionDb, updateTransaction } from "@/lib/supabase-db";
import { startOfMonth, endOfMonth } from "@/utils/date";
import TransactionFormDialog from "./TransactionFormDialog";

interface TransactionListProps {
  currentMonth: string;
}

export default function TransactionList({ currentMonth }: TransactionListProps) {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | undefined>();
  const [isExpanded, setIsExpanded] = useState(false);
  const startDate = startOfMonth(currentMonth);
  const endDate = endOfMonth(currentMonth);
  const ITEMS_TO_SHOW = 4;

  const { data: transactions = [], isLoading, isError, error } = useQuery<Transaction[]>({
    queryKey: ["transactions", startDate, endDate],
    queryFn: () => getTransactionsByDateRange(startDate, endDate),
  });

  const deleteTransaction = useMutation({
    mutationFn: deleteTransactionDb,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast({
        title: "Transaction deleted",
        description: "The transaction has been removed",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete transaction",
        variant: "destructive",
      });
    },
  });

  const updateTransactionMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<InsertTransaction> }) =>
      updateTransaction(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast({
        title: "Transaction updated",
        description: "Your transaction has been updated successfully",
      });
      setDialogOpen(false);
      setSelectedTransaction(undefined);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update transaction",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (id: string) => {
    const transaction = transactions.find((t) => t.id === id);
    if (transaction) {
      setSelectedTransaction(transaction);
      setDialogOpen(true);
    }
  };

  const handleDelete = (id: string) => {
    deleteTransaction.mutate(id);
  };

  const handleFormSubmit = (data: InsertTransaction) => {
    if (selectedTransaction) {
      updateTransactionMutation.mutate({
        id: selectedTransaction.id,
        updates: data,
      });
    }
  };

  if (isLoading) {
    return (
      <Card className="p-6">
        <h2 className="mb-4 text-lg font-semibold">Recent Transactions</h2>
        <div className="py-8 text-center text-muted-foreground">
          <p>Loading transactions...</p>
        </div>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card className="p-6">
        <h2 className="mb-4 text-lg font-semibold">Recent Transactions</h2>
        <div className="py-8 text-center">
          <p className="text-destructive mb-2">Failed to load transactions</p>
          <p className="text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "Please try again later"}
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h2 className="mb-4 text-lg font-semibold">Recent Transactions</h2>
      
      {transactions.length === 0 ? (
        <div className="py-8 text-center text-muted-foreground">
          <p>No transactions yet. Add your first transaction above.</p>
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full" role="table" aria-label="Transaction list">
              <thead>
                <tr className="border-b text-left text-sm font-medium text-muted-foreground">
                  <th className="pb-3 pr-4">Type</th>
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 pr-4">Note</th>
                  <th className="pb-3 pr-4">Category</th>
                  <th className="pb-3 pr-4 text-right">Amount</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.slice(0, ITEMS_TO_SHOW).map((transaction, index) => (
                  <tr
                    key={transaction.id}
                    className={`border-b last:border-0 ${
                      index % 2 === 0 ? "bg-muted/30" : ""
                    }`}
                    data-testid={`row-transaction-${transaction.id}`}
                  >
                    <td className="py-3 pr-4" data-testid={`badge-type-${transaction.id}`}>
                      <Badge 
                        variant={transaction.type === "income" ? "default" : "secondary"}
                        className="text-xs"
                      >
                        {transaction.type}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 text-sm" data-testid={`text-date-${transaction.id}`}>
                      {new Date(transaction.date).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </td>
                    <td className="py-3 pr-4 text-sm font-medium" data-testid={`text-note-${transaction.id}`}>
                      {transaction.note || "-"}
                    </td>
                    <td className="py-3 pr-4 text-sm" data-testid={`text-category-${transaction.id}`}>
                      {transaction.category}
                    </td>
                    <td
                      className={`py-3 pr-4 text-right text-sm font-mono font-semibold ${
                        transaction.type === "income"
                          ? "text-primary"
                          : "text-foreground"
                      }`}
                      data-testid={`text-amount-${transaction.id}`}
                    >
                      {transaction.type === "income" ? "+" : ""}
                      {new Intl.NumberFormat("en-IN", {
                        style: "currency",
                        currency: "INR",
                      }).format(parseFloat(transaction.amount))}
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleEdit(transaction.id)}
                          aria-label={`Edit transaction`}
                          data-testid={`button-edit-${transaction.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDelete(transaction.id)}
                          aria-label={`Delete transaction`}
                          data-testid={`button-delete-${transaction.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {transactions.length > ITEMS_TO_SHOW && isExpanded && transactions.slice(ITEMS_TO_SHOW).map((transaction, index) => (
                        <tr
                          key={transaction.id}
                          className={`border-b last:border-0 ${
                            (index + ITEMS_TO_SHOW) % 2 === 0 ? "bg-muted/30" : ""
                          }`}
                          data-testid={`row-transaction-${transaction.id}`}
                        >
                          <td className="py-3 pr-4" data-testid={`badge-type-${transaction.id}`}>
                            <Badge 
                              variant={transaction.type === "income" ? "default" : "secondary"}
                              className="text-xs"
                            >
                              {transaction.type}
                            </Badge>
                          </td>
                          <td className="py-3 pr-4 text-sm" data-testid={`text-date-${transaction.id}`}>
                            {new Date(transaction.date).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                            })}
                          </td>
                          <td className="py-3 pr-4 text-sm font-medium" data-testid={`text-note-${transaction.id}`}>
                            {transaction.note || "-"}
                          </td>
                          <td className="py-3 pr-4 text-sm" data-testid={`text-category-${transaction.id}`}>
                            {transaction.category}
                          </td>
                          <td
                            className={`py-3 pr-4 text-right text-sm font-mono font-semibold ${
                              transaction.type === "income"
                                ? "text-primary"
                                : "text-foreground"
                            }`}
                            data-testid={`text-amount-${transaction.id}`}
                          >
                            {transaction.type === "income" ? "+" : ""}
                            {new Intl.NumberFormat("en-IN", {
                              style: "currency",
                              currency: "INR",
                            }).format(parseFloat(transaction.amount))}
                          </td>
                          <td className="py-3 text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => handleEdit(transaction.id)}
                                aria-label={`Edit transaction`}
                                data-testid={`button-edit-${transaction.id}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => handleDelete(transaction.id)}
                                aria-label={`Delete transaction`}
                                data-testid={`button-delete-${transaction.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden space-y-3">
            {transactions.slice(0, ITEMS_TO_SHOW).map((transaction) => (
              <Card
                key={transaction.id}
                className="p-4"
                data-testid={`card-transaction-${transaction.id}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge 
                        variant={transaction.type === "income" ? "default" : "secondary"}
                        className="text-xs"
                        data-testid={`badge-type-${transaction.id}`}
                      >
                        {transaction.type}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {new Date(transaction.date).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </span>
                    </div>
                    <p className="font-medium" data-testid={`text-note-${transaction.id}`}>
                      {transaction.note || "-"}
                    </p>
                    <p className="text-sm text-muted-foreground" data-testid={`text-category-${transaction.id}`}>
                      {transaction.category}
                    </p>
                  </div>
                  <div className="flex items-start gap-1">
                    <p
                      className={`font-mono font-semibold ${
                        transaction.type === "income"
                          ? "text-primary"
                          : "text-foreground"
                      }`}
                      data-testid={`text-amount-${transaction.id}`}
                    >
                      {transaction.type === "income" ? "+" : ""}
                      {new Intl.NumberFormat("en-IN", {
                        style: "currency",
                        currency: "INR",
                      }).format(parseFloat(transaction.amount))}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleEdit(transaction.id)}
                    data-testid={`button-edit-${transaction.id}`}
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(transaction.id)}
                    data-testid={`button-delete-${transaction.id}`}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
            {transactions.length > ITEMS_TO_SHOW && isExpanded && transactions.slice(ITEMS_TO_SHOW).map((transaction) => (
                    <Card
                      key={transaction.id}
                      className="p-4"
                      data-testid={`card-transaction-${transaction.id}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge 
                              variant={transaction.type === "income" ? "default" : "secondary"}
                              className="text-xs"
                              data-testid={`badge-type-${transaction.id}`}
                            >
                              {transaction.type}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              {new Date(transaction.date).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                              })}
                            </span>
                          </div>
                          <p className="font-medium" data-testid={`text-note-${transaction.id}`}>
                            {transaction.note || "-"}
                          </p>
                          <p className="text-sm text-muted-foreground" data-testid={`text-category-${transaction.id}`}>
                            {transaction.category}
                          </p>
                        </div>
                        <div className="flex items-start gap-1">
                          <p
                            className={`font-mono font-semibold ${
                              transaction.type === "income"
                                ? "text-primary"
                                : "text-foreground"
                            }`}
                            data-testid={`text-amount-${transaction.id}`}
                          >
                            {transaction.type === "income" ? "+" : ""}
                            {new Intl.NumberFormat("en-IN", {
                              style: "currency",
                              currency: "INR",
                            }).format(parseFloat(transaction.amount))}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(transaction.id)}
                          data-testid={`button-edit-${transaction.id}`}
                        >
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(transaction.id)}
                          data-testid={`button-delete-${transaction.id}`}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </Button>
                      </div>
                    </Card>
                  ))}
          </div>

          {transactions.length > ITEMS_TO_SHOW && (
            <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
              <CollapsibleTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full mt-4"
                  data-testid="button-toggle-transactions"
                >
                  {isExpanded ? (
                    <>
                      Show Less <ChevronUp className="ml-2 h-4 w-4" />
                    </>
                  ) : (
                    <>
                      See All ({transactions.length - ITEMS_TO_SHOW} more) <ChevronDown className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </CollapsibleTrigger>
            </Collapsible>
          )}
        </>
      )}

      <TransactionFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleFormSubmit}
        transaction={selectedTransaction}
        mode="edit"
        isPending={updateTransactionMutation.isPending}
      />
    </Card>
  );
}
