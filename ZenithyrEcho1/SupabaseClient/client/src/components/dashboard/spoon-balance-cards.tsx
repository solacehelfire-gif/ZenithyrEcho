import { Card, CardContent } from "@/components/ui/card";
import { Calendar, TrendingUp } from "lucide-react";

interface SpoonBalanceCardsProps {
  currentSpoons: number;
  dailySpoons: number;
  usedSpoons: number;
  taskCount: number;
}

export function SpoonBalanceCards({ currentSpoons, dailySpoons, usedSpoons, taskCount }: SpoonBalanceCardsProps) {
  const remainingPercentage = Math.round((currentSpoons / dailySpoons) * 100);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card data-testid="card-current-balance">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-muted-foreground">Current Balance</h3>
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-xl">🌙☀️</span>
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-foreground" data-testid="text-current-spoons">{currentSpoons}</span>
            <span className="text-xl text-muted-foreground">/</span>
            <span className="text-xl text-muted-foreground" data-testid="text-daily-spoons">{dailySpoons}</span>
          </div>
          <p className="text-sm text-success mt-2">
            <TrendingUp className="inline h-4 w-4 mr-1" />
            {remainingPercentage}% remaining
          </p>
        </CardContent>
      </Card>
      
      <Card data-testid="card-daily-allocation">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-muted-foreground">Daily Allocation</h3>
            <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
              <Calendar className="text-secondary h-5 w-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-foreground" data-testid="text-allocation-spoons">{dailySpoons}</span>
            <span className="text-xl text-muted-foreground">spoons</span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">Your daily energy budget</p>
        </CardContent>
      </Card>
      
      <Card data-testid="card-used-today">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-muted-foreground">Used Today</h3>
            <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
              <TrendingUp className="text-accent h-5 w-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-foreground" data-testid="text-used-spoons">{usedSpoons}</span>
            <span className="text-xl text-muted-foreground">spoons</span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            <span data-testid="text-task-count">{taskCount}</span> tasks completed
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
