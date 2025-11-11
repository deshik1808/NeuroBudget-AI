import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { createTransaction as createTransactionDb, getCategories } from "@/lib/supabase-db";
import type { Category } from "@shared/schema";

export default function AddTransactionForm() {
  const { toast } = useToast();
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  // Fetch categories from database
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["categories", type],
    queryFn: () => getCategories(type),
  });

  const createTransaction = useMutation({
    mutationFn: createTransactionDb,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast({
        title: "Transaction added",
        description: "Your transaction has been recorded successfully",
      });
      setAmount("");
      setCategory("");
      setNote("");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add transaction",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      toast({
        title: "Invalid amount",
        description: "Amount must be greater than 0",
        variant: "destructive",
      });
      return;
    }
    
    createTransaction.mutate({
      amount: numAmount,
      type,
      category,
      note,
      date,
    });
  };

  return (
    <Card className="p-6">
      <h2 className="mb-4 text-lg font-semibold">Add Transaction</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex gap-2">
          <Button
            type="button"
            variant={type === "income" ? "default" : "outline"}
            onClick={() => {
              setType("income");
              setCategory(""); // Reset category when switching type
            }}
            className="flex-1"
            data-testid="button-type-income"
          >
            Income
          </Button>
          <Button
            type="button"
            variant={type === "expense" ? "default" : "outline"}
            onClick={() => {
              setType("expense");
              setCategory(""); // Reset category when switching type
            }}
            className="flex-1"
            data-testid="button-type-expense"
          >
            Expense
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              data-testid="input-amount"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={category} onValueChange={setCategory} required>
              <SelectTrigger id="category" data-testid="select-category">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.name.toLowerCase()} data-testid={`category-${cat.name.toLowerCase()}`}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">Note</Label>
            <Input
              id="note"
              type="text"
              placeholder="Brief note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              data-testid="input-note"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              data-testid="input-date"
            />
          </div>
        </div>

        <Button 
          type="submit" 
          className="w-full sm:w-auto" 
          data-testid="button-submit-transaction"
          disabled={createTransaction.isPending}
        >
          <Plus className="mr-2 h-4 w-4" />
          {createTransaction.isPending ? "Adding..." : "Add Transaction"}
        </Button>
      </form>
    </Card>
  );
}
