import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { auth, authenticatedFetch } from "@/lib/supabase";
import { SpoonBalanceCards } from "@/components/dashboard/spoon-balance-cards";
import { TaskLogger } from "@/components/dashboard/task-logger";
import { ActivityList } from "@/components/dashboard/activity-list";
import { JournalModule } from "@/components/dashboard/journal-module";
import { DailyUsageChart } from "@/components/dashboard/daily-usage-chart";
import { WeeklyTrendsChart } from "@/components/dashboard/weekly-trends-chart";
import { SpoonSettingsModal } from "@/components/dashboard/spoon-settings-modal";
import { ShieldOfSupportModal } from "@/components/dashboard/shield-of-support-modal";
import { Activity } from "@shared/schema";
import { Settings, Bell, Lightbulb, History, Download, Shield } from "lucide-react";

export default function Dashboard() {
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isShieldModalOpen, setIsShieldModalOpen] = useState(false);
  const user = auth.getUser();
  const today = new Date().toISOString().split('T')[0];
  
  // Get user profile
  const { data: userProfile, refetch: refetchProfile } = useQuery({
    queryKey: ["/api/user/profile"],
    queryFn: async () => {
      const response = await authenticatedFetch("/api/user/profile");
      if (!response.ok) throw new Error('Failed to fetch profile');
      return response.json();
    },
  });

  // Get today's activities
  const { data: todayActivities = [] } = useQuery<Activity[]>({
    queryKey: ["/api/activities", { date: today }],
    queryFn: async () => {
      const response = await authenticatedFetch(`/api/activities?date=${today}`);
      if (!response.ok) throw new Error('Failed to fetch activities');
      return response.json();
    },
  });

  // Calculate spoon metrics
  const spoonMetrics = useMemo(() => {
    const dailySpoons = userProfile?.dailySpoons || 12;
    const usedSpoons = todayActivities.reduce((sum, activity) => sum + activity.spoonsUsed, 0);
    const currentSpoons = Math.max(0, dailySpoons - usedSpoons);
    const taskCount = todayActivities.length;

    return { dailySpoons, usedSpoons, currentSpoons, taskCount };
  }, [userProfile, todayActivities]);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const handleSpoonUpdate = (newAmount: number) => {
    refetchProfile();
  };

  const handleSignOut = () => {
    auth.signOut();
  };

  return (
    <div className="min-h-screen">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
                <span className="text-xl">🌙☀️</span>
              </div>
              <h1 className="text-xl font-bold text-foreground">ZenithyrEcho</h1>
            </div>
            
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setIsShieldModalOpen(true)}
                className="text-primary"
                data-testid="button-shield-support"
              >
                <Shield className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="sm" data-testid="button-notifications">
                <Bell className="h-5 w-5" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="flex items-center gap-2"
                onClick={handleSignOut}
                data-testid="button-user-menu"
              >
                <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
                  <span className="text-sm font-medium text-accent">
                    {user?.email?.substring(0, 2).toUpperCase() || 'U'}
                  </span>
                </div>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Today's Energy</h2>
              <p className="text-muted-foreground mt-1" data-testid="text-current-date">
                {formatDate(new Date())}
              </p>
            </div>
            <Button 
              variant="outline"
              onClick={() => setIsSettingsModalOpen(true)}
              data-testid="button-adjust-spoons"
            >
              <Settings className="h-4 w-4 mr-2" />
              Adjust Daily Spoons
            </Button>
          </div>
          
          {/* Spoon Balance Cards */}
          <SpoonBalanceCards
            currentSpoons={spoonMetrics.currentSpoons}
            dailySpoons={spoonMetrics.dailySpoons}
            usedSpoons={spoonMetrics.usedSpoons}
            taskCount={spoonMetrics.taskCount}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Task Logger & Journal */}
          <div className="lg:col-span-2 space-y-6">
            <TaskLogger />
            <ActivityList />
            <JournalModule />
          </div>

          {/* Right Column: Charts & Insights */}
          <div className="space-y-6">
            <DailyUsageChart
              currentSpoons={spoonMetrics.currentSpoons}
              dailySpoons={spoonMetrics.dailySpoons}
              usedSpoons={spoonMetrics.usedSpoons}
            />
            
            <WeeklyTrendsChart />
            
            {/* Insights Card */}
            <div className="bg-gradient-to-br from-accent/10 to-primary/10 rounded-xl p-6 border border-accent/20" data-testid="card-insights">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                  <Lightbulb className="text-accent h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Insight</h3>
                  <p className="text-sm text-muted-foreground mt-1">Based on your patterns</p>
                </div>
              </div>
              
              <p className="text-foreground mb-3">
                {spoonMetrics.usedSpoons > 0 
                  ? `You've used ${spoonMetrics.usedSpoons} spoons today. Great job tracking your energy!`
                  : "Start logging your activities to get personalized insights about your energy patterns."
                }
              </p>
              
              <div className="flex items-center gap-2 text-sm text-accent">
                <History className="h-4 w-4" />
                <span>Current balance: {spoonMetrics.currentSpoons} spoons</span>
              </div>
            </div>
            
            {/* Quick Actions */}
            <div className="bg-card rounded-xl p-6 border border-border shadow-sm" data-testid="card-quick-actions">
              <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
              
              <div className="space-y-2">
                <Button variant="ghost" className="w-full justify-start" data-testid="button-view-history">
                  <History className="h-4 w-4 mr-3 text-primary" />
                  View History
                </Button>
                <Button variant="ghost" className="w-full justify-start" data-testid="button-export-data">
                  <Download className="h-4 w-4 mr-3 text-success" />
                  Export Data
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start"
                  onClick={() => setIsSettingsModalOpen(true)}
                  data-testid="button-settings-quick"
                >
                  <Settings className="h-4 w-4 mr-3 text-muted-foreground" />
                  Settings
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Settings Modal */}
      <SpoonSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        currentDailySpoons={spoonMetrics.dailySpoons}
        onUpdate={handleSpoonUpdate}
      />

      {/* Shield of Support Modal */}
      <ShieldOfSupportModal
        isOpen={isShieldModalOpen}
        onClose={() => setIsShieldModalOpen(false)}
      />
    </div>
  );
}
