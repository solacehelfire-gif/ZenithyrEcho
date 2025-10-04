import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { authenticatedFetch } from "@/lib/supabase";

interface WeeklyData {
  date: string;
  day: string;
  totalSpoons: number;
  activityCount: number;
}

export function WeeklyTrendsChart() {
  // Get the current week range
  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay());
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);

  const { data: weeklyData = [], isLoading } = useQuery<WeeklyData[]>({
    queryKey: ["/api/analytics/weekly", { 
      startDate: startOfWeek.toISOString().split('T')[0], 
      endDate: endOfWeek.toISOString().split('T')[0] 
    }],
    queryFn: async () => {
      const startDate = startOfWeek.toISOString().split('T')[0];
      const endDate = endOfWeek.toISOString().split('T')[0];
      
      const response = await authenticatedFetch(
        `/api/analytics/weekly?startDate=${startDate}&endDate=${endDate}`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch weekly data');
      }
      
      return response.json();
    },
  });

  const maxSpoons = Math.max(...weeklyData.map(d => d.totalSpoons), 1);

  const getBarColor = (day: string) => {
    const dayLower = day.toLowerCase();
    if (dayLower === 'sat') return 'bg-secondary';
    if (dayLower === 'sun') return 'bg-accent';
    return 'bg-primary';
  };

  if (isLoading) {
    return (
      <Card data-testid="card-weekly-trends">
        <CardHeader>
          <CardTitle>Weekly Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48 flex items-end justify-between gap-2 mb-4">
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <Skeleton className="w-full h-24 rounded-t-md" />
                <Skeleton className="h-4 w-8" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-weekly-trends">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Weekly Trends</CardTitle>
          <Button variant="ghost" size="sm" data-testid="button-view-details">
            View Details
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-48 flex items-end justify-between gap-2 mb-4">
          {weeklyData.map((dayData) => {
            const barHeight = maxSpoons > 0 ? (dayData.totalSpoons / maxSpoons) * 100 : 0;
            
            return (
              <div 
                key={dayData.date} 
                className="flex-1 flex flex-col items-center gap-2"
                data-testid={`weekly-bar-${dayData.day.toLowerCase()}`}
              >
                <div className="w-full bg-muted rounded-t-md relative h-32">
                  <div 
                    className={`absolute bottom-0 w-full rounded-t-md transition-all duration-300 ${getBarColor(dayData.day)}`}
                    style={{ height: `${barHeight}%` }}
                    data-testid={`bar-height-${dayData.day.toLowerCase()}`}
                  />
                </div>
                <span className="text-xs text-muted-foreground" data-testid={`day-label-${dayData.day.toLowerCase()}`}>
                  {dayData.day}
                </span>
              </div>
            );
          })}
        </div>
        
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm bg-primary"></div>
            <span className="text-muted-foreground">Weekday</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm bg-secondary"></div>
            <span className="text-muted-foreground">Saturday</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm bg-accent"></div>
            <span className="text-muted-foreground">Sunday</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
