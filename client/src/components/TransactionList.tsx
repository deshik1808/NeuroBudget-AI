import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";

interface Transaction {
  id: string;
  date: string;
  description: string;
  category: string;
  amount: number;
  type: "income" | "expense";
}

export default function TransactionList() {
  // TODO: Remove mock data - replace with real data from API
  const transactions: Transaction[] = [
    {
      id: "1",
      date: "2024-11-08",
      description: "Monthly Salary",
      category: "Salary",
      amount: 5000,
      type: "income",
    },
    {
      id: "2",
      date: "2024-11-07",
      description: "Grocery Shopping",
      category: "Groceries",
      amount: -120.5,
      type: "expense",
    },
    {
      id: "3",
      date: "2024-11-05",
      description: "Electric Bill",
      category: "Utilities",
      amount: -85.0,
      type: "expense",
    },
    {
      id: "4",
      date: "2024-11-03",
      description: "Freelance Project",
      category: "Freelance",
      amount: 800,
      type: "income",
    },
  ];

  const handleEdit = (id: string) => {
    console.log("Edit transaction triggered", id);
    // TODO: Implement edit transaction functionality
  };

  const handleDelete = (id: string) => {
    console.log("Delete transaction triggered", id);
    // TODO: Implement delete transaction functionality
  };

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
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 pr-4">Description</th>
                  <th className="pb-3 pr-4">Category</th>
                  <th className="pb-3 pr-4 text-right">Amount</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction, index) => (
                  <tr
                    key={transaction.id}
                    className={`border-b last:border-0 ${
                      index % 2 === 0 ? "bg-muted/30" : ""
                    }`}
                    data-testid={`row-transaction-${transaction.id}`}
                  >
                    <td className="py-3 pr-4 text-sm" data-testid={`text-date-${transaction.id}`}>
                      {new Date(transaction.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td className="py-3 pr-4 text-sm font-medium" data-testid={`text-description-${transaction.id}`}>
                      {transaction.description}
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
                      }).format(Math.abs(transaction.amount))}
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleEdit(transaction.id)}
                          aria-label={`Edit transaction ${transaction.description}`}
                          data-testid={`button-edit-${transaction.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDelete(transaction.id)}
                          aria-label={`Delete transaction ${transaction.description}`}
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
            {transactions.map((transaction) => (
              <Card
                key={transaction.id}
                className="p-4"
                data-testid={`card-transaction-${transaction.id}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-medium" data-testid={`text-description-${transaction.id}`}>
                      {transaction.description}
                    </p>
                    <p className="text-sm text-muted-foreground" data-testid={`text-category-${transaction.id}`}>
                      {transaction.category} •{" "}
                      {new Date(transaction.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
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
                      }).format(Math.abs(transaction.amount))}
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
        </>
      )}
    </Card>
  );
}
