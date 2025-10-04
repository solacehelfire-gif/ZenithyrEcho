import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface DailyUsageChartProps {
  currentSpoons: number;
  dailySpoons: number;
  usedSpoons: number;
}

export function DailyUsageChart({ currentSpoons, dailySpoons, usedSpoons }: DailyUsageChartProps) {
  const usedPercentage = (usedSpoons / dailySpoons) * 100;
  const remainingPercentage = (currentSpoons / dailySpoons) * 100;
  
  // Calculate stroke-dashoffset for the progress circle
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (usedPercentage / 100) * circumference;

  return (
    <Card data-testid="card-daily-usage">
      <CardHeader>
        <CardTitle>Daily Usage</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center">
          <div className="relative w-40 h-40">
            <svg 
              className="w-full h-full transform -rotate-90" 
              viewBox="0 0 120 120"
              data-testid="progress-ring"
            >
              {/* Background circle */}
              <circle
                className="text-muted"
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                r={radius}
                cx="60"
                cy="60"
              />
              {/* Progress circle */}
              <circle
                className="text-primary transition-all duration-500 ease-out"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                fill="transparent"
                r={radius}
                cx="60"
                cy="60"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-foreground" data-testid="text-usage-percentage">
                {Math.round(remainingPercentage)}%
              </span>
              <span className="text-sm text-muted-foreground">remaining</span>
            </div>
          </div>
          
          <div className="mt-6 w-full space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Available</span>
              <span className="text-sm font-medium text-success" data-testid="text-available-spoons">
                {currentSpoons} spoons
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Used</span>
              <span className="text-sm font-medium text-secondary" data-testid="text-chart-used-spoons">
                {usedSpoons} spoons
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="text-sm font-medium text-foreground" data-testid="text-total-spoons">
                {dailySpoons} spoons
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
