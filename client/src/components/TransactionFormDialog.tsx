import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Transaction, InsertTransaction } from "@shared/schema";

const formSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.string().min(1, "Amount is required"),
  category: z.string().min(1, "Category is required"),
  note: z.string().optional(),
  date: z.string().min(1, "Date is required"),
});

type FormData = z.infer<typeof formSchema>;

interface TransactionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: InsertTransaction) => void;
  transaction?: Transaction;
  mode: "add" | "edit";
  isPending: boolean;
}

const todayYMD = () => {
  const d = new Date();
  const tzFixed = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return tzFixed.toISOString().slice(0, 10);
};

export default function TransactionFormDialog({
  open,
  onOpenChange,
  onSubmit,
  transaction,
  mode,
  isPending,
}: TransactionFormDialogProps) {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: "expense",
      amount: "",
      category: "",
      note: "",
      date: todayYMD(),
    },
  });

  const selectedType = form.watch("type");

  useEffect(() => {
    if (open && transaction) {
      form.reset({
        type: transaction.type as "income" | "expense",
        amount: transaction.amount?.toString() || "",
        category: transaction.category || "",
        note: transaction.note || "",
        date: transaction.date?.split("T")[0] || todayYMD(),
      });
    } else if (open && !transaction) {
      form.reset({
        type: "expense",
        amount: "",
        category: "",
        note: "",
        date: todayYMD(),
      });
    }
  }, [open, transaction, form]);

  const handleFormSubmit = (data: FormData) => {
    const amountStr = data.amount?.trim() || "";
    
    if (!amountStr || !/^\d+(\.\d+)?$/.test(amountStr)) {
      form.setError("amount", {
        type: "manual",
        message: "Enter a valid amount (numbers only)",
      });
      return;
    }
    
    const amt = Number.parseFloat(amountStr);
    if (!Number.isFinite(amt) || amt <= 0) {
      form.setError("amount", {
        type: "manual",
        message: "Amount must be greater than 0",
      });
      return;
    }

    onSubmit({
      type: data.type,
      amount: amt,
      category: data.category,
      note: data.note || "",
      date: data.date,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle data-testid="dialog-title-transaction">
            {mode === "add" ? "Add Transaction" : "Edit Transaction"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <FormControl>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant={field.value === "income" ? "default" : "outline"}
                        onClick={() => field.onChange("income")}
                        className="flex-1"
                        data-testid="button-type-income"
                      >
                        Income
                      </Button>
                      <Button
                        type="button"
                        variant={field.value === "expense" ? "default" : "outline"}
                        onClick={() => field.onChange("expense")}
                        className="flex-1"
                        data-testid="button-type-expense"
                      >
                        Expense
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount (INR)</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      data-testid="input-transaction-amount"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-transaction-category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {selectedType === "income" ? (
                        <>
                          <SelectItem value="salary">Salary</SelectItem>
                          <SelectItem value="freelance">Freelance</SelectItem>
                          <SelectItem value="investments">Investments</SelectItem>
                          <SelectItem value="other-income">Other</SelectItem>
                        </>
                      ) : (
                        <>
                          <SelectItem value="rent">Rent</SelectItem>
                          <SelectItem value="groceries">Groceries</SelectItem>
                          <SelectItem value="transport">Transport</SelectItem>
                          <SelectItem value="utilities">Utilities</SelectItem>
                          <SelectItem value="entertainment">Entertainment</SelectItem>
                          <SelectItem value="misc">Misc</SelectItem>
                          <SelectItem value="subscriptions">Subscriptions</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Note (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="Brief note"
                      data-testid="input-transaction-note"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      data-testid="input-transaction-date"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
                data-testid="button-cancel-transaction-form"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                data-testid="button-submit-transaction-form"
              >
                {isPending ? "Saving..." : mode === "add" ? "Add Transaction" : "Save Changes"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
