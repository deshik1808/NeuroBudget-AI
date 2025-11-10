import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, X } from "lucide-react";

interface Subscription {
  id: string;
  name: string;
  amount: number;
  billingCycle: "monthly" | "yearly";
  nextDueDate: string;
  status: "active" | "paused";
}

export default function Subscriptions() {
  // TODO: Remove mock data - replace with real data from API
  const subscriptions: Subscription[] = [
    {
      id: "1",
      name: "Netflix",
      amount: 15.99,
      billingCycle: "monthly",
      nextDueDate: "2024-11-15",
      status: "active",
    },
    {
      id: "2",
      name: "Spotify Premium",
      amount: 9.99,
      billingCycle: "monthly",
      nextDueDate: "2024-11-20",
      status: "active",
    },
    {
      id: "3",
      name: "Adobe Creative Cloud",
      amount: 54.99,
      billingCycle: "monthly",
      nextDueDate: "2024-11-12",
      status: "active",
    },
    {
      id: "4",
      name: "Gym Membership",
      amount: 45.0,
      billingCycle: "monthly",
      nextDueDate: "2024-11-01",
      status: "paused",
    },
  ];

  const handleAdd = () => {
    console.log("Add subscription triggered");
    // TODO: Implement add subscription functionality
  };

  const handleEdit = (id: string) => {
    console.log("Edit subscription triggered", id);
    // TODO: Implement edit subscription functionality
  };

  const handleCancel = (id: string) => {
    console.log("Cancel subscription triggered", id);
    // TODO: Implement cancel subscription functionality
  };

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
                  variant={subscription.status === "active" ? "default" : "secondary"}
                  data-testid={`badge-status-${subscription.id}`}
                >
                  {subscription.status}
                </Badge>
              </div>

              <div>
                <p className="text-2xl font-bold font-mono" data-testid={`text-amount-${subscription.id}`}>
                  ${subscription.amount.toFixed(2)}
                </p>
                <p className="text-sm text-muted-foreground">
                  per {subscription.billingCycle === "monthly" ? "month" : "year"}
                </p>
              </div>

              <div className="text-sm text-muted-foreground" data-testid={`text-next-due-${subscription.id}`}>
                <p>
                  Next due:{" "}
                  {new Date(subscription.nextDueDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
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
    </Card>
  );
}
