import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, X } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { Subscription } from "@shared/schema";
import { getSubscriptions, deleteSubscription as deleteSubscriptionDb } from "@/lib/supabase-db";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Subscriptions() {
  const { toast } = useToast();

  const { data: subscriptions = [], isLoading } = useQuery<Subscription[]>({
    queryKey: ["subscriptions"],
    queryFn: getSubscriptions,
  });

  const deleteSubscription = useMutation({
    mutationFn: deleteSubscriptionDb,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
      toast({
        title: "Subscription cancelled",
        description: "The subscription has been removed",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to cancel subscription",
        variant: "destructive",
      });
    },
  });

  const handleAdd = () => {
    console.log("Add subscription triggered");
    // TODO: Implement add subscription functionality with modal
  };

  const handleEdit = (id: string) => {
    console.log("Edit subscription triggered", id);
    // TODO: Implement edit subscription functionality with modal
  };

  const handleCancel = (id: string) => {
    deleteSubscription.mutate(id);
  };

  if (isLoading) {
    return (
      <Card className="p-6">
        <h2 className="text-lg font-semibold">Subscriptions</h2>
        <div className="py-8 text-center text-muted-foreground">
          <p>Loading subscriptions...</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Subscriptions</h2>
        <Button
          size="sm"
          onClick={handleAdd}
          data-testid="button-add-subscription"
          aria-label="Add new subscription"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Subscription
        </Button>
      </div>

      {subscriptions.length === 0 ? (
        <div className="py-8 text-center text-muted-foreground">
          <p>No subscriptions yet. Add your first subscription above.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subscriptions.map((subscription) => (
            <Card
              key={subscription.id}
              className="p-4"
              data-testid={`card-subscription-${subscription.id}`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <h3 className="font-medium" data-testid={`text-subscription-name-${subscription.id}`}>
                    {subscription.name}
                  </h3>
                  <Badge
                    variant={subscription.active ? "default" : "secondary"}
                    data-testid={`badge-status-${subscription.id}`}
                  >
                    {subscription.active ? "active" : "inactive"}
                  </Badge>
                </div>

                <div>
                  <p className="text-2xl font-bold font-mono" data-testid={`text-amount-${subscription.id}`}>
                    ₹{parseFloat(subscription.amount).toFixed(2)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    per {subscription.frequency === "monthly" ? "month" : subscription.frequency === "quarterly" ? "quarter" : "year"}
                  </p>
                </div>

                <div className="text-sm text-muted-foreground" data-testid={`text-next-due-${subscription.id}`}>
                  <p>
                    Next due:{" "}
                    {new Date(subscription.nextDue).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                    })}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => handleEdit(subscription.id)}
                    data-testid={`button-edit-subscription-${subscription.id}`}
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleCancel(subscription.id)}
                    data-testid={`button-cancel-subscription-${subscription.id}`}
                    aria-label={`Cancel ${subscription.name} subscription`}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Card>
  );
}
