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

// Extend schema to handle form-specific validation and transformations
const subscriptionFormSchema = insertSubscriptionSchema.extend({
  amount: z.number().positive("Amount must be greater than 0"),
  name: z.string().min(1, "Name is required"),
  nextDue: z.string().min(1, "Next due date is required"),
  note: z.string().optional(),
});

type SubscriptionFormData = {
  name: string;
  amount: number;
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
      amount: 0,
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
        amount: parseFloat(subscription.amount),
        frequency: subscription.frequency as "monthly" | "quarterly" | "yearly",
        nextDue: subscription.nextDue,
        note: subscription.note || "",
        active: subscription.active === "true",
      });
    } else if (open && mode === "add") {
      form.reset({
        name: "",
        amount: 0,
        frequency: "monthly",
        nextDue: new Date().toISOString().split("T")[0],
        note: "",
        active: true,
      });
    }
  }, [open, subscription, mode, form]);

  const handleSubmit = (data: SubscriptionFormData) => {
    // Convert boolean active to "true"/"false" string for database
    const submissionData: InsertSubscription = {
      ...data,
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
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="0.00"
                      data-testid="input-subscription-amount"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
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
