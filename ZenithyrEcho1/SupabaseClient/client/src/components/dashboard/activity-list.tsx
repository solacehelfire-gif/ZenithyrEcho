import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { authenticatedFetch } from "@/lib/supabase";
import { Activity } from "@shared/schema";
import { 
  ShowerHead, 
  Laptop, 
  UtensilsCrossed, 
  Users, 
  Home, 
  Heart,
  Activity as ActivityIcon 
} from "lucide-react";

const categoryIcons = {
  'self-care': ShowerHead,
  'work': Laptop,
  'social': Users,
  'household': Home,
  'health': Heart,
  'default': UtensilsCrossed,
};

const categoryColors = {
  'self-care': 'bg-success/10 text-success',
  'work': 'bg-primary/10 text-primary',
  'social': 'bg-accent/10 text-accent',
  'household': 'bg-secondary/10 text-secondary',
  'health': 'bg-destructive/10 text-destructive',
  'default': 'bg-muted/50 text-muted-foreground',
};

export function ActivityList() {
  const today = new Date().toISOString().split('T')[0];
  
  const { data: activities = [], isLoading } = useQuery<Activity[]>({
    queryKey: ["/api/activities", { date: today }],
    queryFn: async () => {
      const response = await authenticatedFetch(`/api/activities?date=${today}`);
      if (!response.ok) {
        throw new Error('Failed to fetch activities');
      }
      return response.json();
    },
  });

  const formatTime = (dateString: string | Date) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  if (isLoading) {
    return (
      <Card data-testid="card-activity-list">
        <CardHeader>
          <CardTitle>Today's Activities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4 p-4">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-3 w-16" />
                </div>
                <Skeleton className="h-6 w-12" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-activity-list">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Today's Activities</CardTitle>
          <Button variant="ghost" size="sm" data-testid="button-view-all">
            View All
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <ActivityIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No activities logged today</p>
            <p className="text-sm">Start by logging your first activity!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {activities.map((activity) => {
              const IconComponent = categoryIcons[activity.category as keyof typeof categoryIcons] || categoryIcons.default;
              const colorClass = categoryColors[activity.category as keyof typeof categoryColors] || categoryColors.default;
              
              return (
                <div 
                  key={activity.id} 
                  className="flex items-center gap-4 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                  data-testid={`activity-item-${activity.id}`}
                >
                  <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${colorClass}`}>
                    <IconComponent className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground" data-testid={`activity-name-${activity.id}`}>
                      {activity.name}
                    </p>
                    <p className="text-sm text-muted-foreground" data-testid={`activity-time-${activity.id}`}>
                      {formatTime(activity.activityTime)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1 text-sm font-medium text-foreground">
                      <ActivityIcon className="h-3 w-3 text-secondary" />
                      <span data-testid={`activity-spoons-${activity.id}`}>{activity.spoonsUsed}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
