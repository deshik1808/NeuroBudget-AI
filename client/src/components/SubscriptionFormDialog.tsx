import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import type { Subscription, InsertSubscription } from "@shared/schema";
import { insertSubscriptionSchema } from "@shared/schema";

// Form schema uses string for amount to avoid floating-point issues
const subscriptionFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  amount: z.string().min(1, "Amount is required"),
  frequency: z.enum(["monthly", "quarterly", "yearly"]),
  nextDue: z.string().min(1, "Next due date is required"),
  note: z.string().optional(),
  active: z.boolean(),
});

type SubscriptionFormData = {
  name: string;
  amount: string; // Keep as string to avoid precision issues
  frequency: "monthly" | "quarterly" | "yearly";
  nextDue: string;
  note?: string;
  active: boolean; // Form uses boolean
};

interface SubscriptionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "add" | "edit";
  subscription?: Subscription;
  onSubmit: (data: InsertSubscription) => void;
  isPending?: boolean;
}

export default function SubscriptionFormDialog({
  open,
  onOpenChange,
  mode,
  subscription,
  onSubmit,
  isPending = false,
}: SubscriptionFormDialogProps) {
  const form = useForm<SubscriptionFormData>({
    resolver: zodResolver(subscriptionFormSchema),
    defaultValues: {
      name: "",
      amount: "",
      frequency: "monthly",
      nextDue: new Date().toISOString().split("T")[0],
      note: "",
      active: true,
    },
  });

  // Reset form when dialog opens/closes or subscription changes
  useEffect(() => {
    if (open && subscription && mode === "edit") {
      form.reset({
        name: subscription.name,
        amount: subscription.amount, // Keep as string
        frequency: subscription.frequency as "monthly" | "quarterly" | "yearly",
        nextDue: subscription.nextDue,
        note: subscription.note || "",
        active: subscription.active === "true",
      });
    } else if (open && mode === "add") {
      form.reset({
        name: "",
        amount: "",
        frequency: "monthly",
        nextDue: new Date().toISOString().split("T")[0],
        note: "",
        active: true,
      });
    }
  }, [open, subscription, mode, form]);

  const handleSubmit = (data: SubscriptionFormData) => {
    // Parse and validate amount
    const amt = Number.parseFloat(data.amount || "0");
    if (!Number.isFinite(amt) || amt <= 0) {
      form.setError("amount", {
        type: "manual",
        message: "Enter a valid amount (> 0)",
      });
      return;
    }

    // Convert boolean active to "true"/"false" string for database
    const submissionData: InsertSubscription = {
      name: data.name,
      amount: amt, // Use parsed number
      frequency: data.frequency,
      nextDue: data.nextDue,
      note: data.note,
      active: data.active ? "true" : "false",
    };
    onSubmit(submissionData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]" data-testid="dialog-subscription-form">
        <DialogHeader>
          <DialogTitle data-testid="text-dialog-title">
            {mode === "add" ? "Add Subscription" : "Edit Subscription"}
          </DialogTitle>
          <DialogDescription>
            {mode === "add"
              ? "Add a new recurring subscription to track"
              : "Update subscription details"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subscription Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Netflix, Spotify, etc."
                      data-testid="input-subscription-name"
                      {...field}
                    />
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
                      data-testid="input-subscription-amount"
                      value={field.value}
                      onChange={(e) => {
                        let next = e.target.value;
                        // Keep only digits and optional dot
                        next = next.replace(/[^\d.]/g, "");
                        // Ensure at most one decimal point
                        const parts = next.split(".");
                        if (parts.length > 2) {
                          next = parts[0] + "." + parts.slice(1).join("");
                        }
                        // Strip leading zeros (but keep "0" or "0.")
                        next = next.replace(/^0+(?=\d)/, "");
                        field.onChange(next);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="frequency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Billing Frequency</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-subscription-frequency">
                        <SelectValue placeholder="Select frequency" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="yearly">Yearly</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="nextDue"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Next Due Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className="justify-start text-left font-normal"
                          data-testid="button-select-date"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {field.value ? (
                            format(new Date(field.value), "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value ? new Date(field.value) : undefined}
                        onSelect={(date) => {
                          if (date) {
                            field.onChange(date.toISOString().split("T")[0]);
                          }
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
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
                    <Textarea
                      placeholder="Additional details..."
                      className="resize-none"
                      data-testid="input-subscription-note"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="active"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <FormLabel>Active Subscription</FormLabel>
                    <div className="text-sm text-muted-foreground">
                      Track this subscription in your budget
                    </div>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      data-testid="switch-subscription-active"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
                data-testid="button-cancel-subscription-form"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                data-testid="button-submit-subscription-form"
              >
                {isPending ? "Saving..." : mode === "add" ? "Add Subscription" : "Save Changes"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
