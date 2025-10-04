import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Minus } from "lucide-react";
import { authenticatedFetch } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

export function TaskLogger() {
  const [activityName, setActivityName] = useState("");
  const [spoonsUsed, setSpoonsUsed] = useState(1);
  const [activityTime, setActivityTime] = useState("");
  const [category, setCategory] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const logActivityMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await authenticatedFetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({
        title: "Activity logged",
        description: "Your activity has been recorded successfully.",
      });
      
      // Reset form
      setActivityName("");
      setSpoonsUsed(1);
      setActivityTime("");
      setCategory("");
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!activityName.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Activity name is required.",
      });
      return;
    }

    const now = new Date();
    const timeToUse = activityTime 
      ? new Date(`${now.toDateString()} ${activityTime}`)
      : now;

    logActivityMutation.mutate({
      name: activityName,
      spoonsUsed,
      category: category || null,
      activityTime: timeToUse.toISOString(),
    });
  };

  const adjustSpoons = (increment: boolean) => {
    if (increment) {
      setSpoonsUsed(Math.min(spoonsUsed + 1, 20));
    } else {
      setSpoonsUsed(Math.max(spoonsUsed - 1, 1));
    }
  };

  return (
    <Card data-testid="card-task-logger">
      <CardHeader>
        <CardTitle>Log Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="activity-name">Activity Name</Label>
            <Input
              id="activity-name"
              type="text"
              placeholder="e.g., Morning shower, Grocery shopping"
              value={activityName}
              onChange={(e) => setActivityName(e.target.value)}
              data-testid="input-activity-name"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="spoons-used">Spoons Used</Label>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-10 h-10 p-0"
                  onClick={() => adjustSpoons(false)}
                  data-testid="button-decrease-spoons"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <Input
                  id="spoons-used"
                  type="number"
                  min="1"
                  max="20"
                  value={spoonsUsed}
                  onChange={(e) => setSpoonsUsed(parseInt(e.target.value) || 1)}
                  className="text-center"
                  data-testid="input-spoons-used"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-10 h-10 p-0"
                  onClick={() => adjustSpoons(true)}
                  data-testid="button-increase-spoons"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div>
              <Label htmlFor="activity-time">Time</Label>
              <Input
                id="activity-time"
                type="time"
                value={activityTime}
                onChange={(e) => setActivityTime(e.target.value)}
                data-testid="input-activity-time"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="category">Category (Optional)</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger data-testid="select-category">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="self-care">Self-care</SelectItem>
                <SelectItem value="work">Work</SelectItem>
                <SelectItem value="social">Social</SelectItem>
                <SelectItem value="household">Household</SelectItem>
                <SelectItem value="health">Health</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <Button 
            type="submit" 
            className="w-full"
            disabled={logActivityMutation.isPending}
            data-testid="button-log-activity"
          >
            <Plus className="h-4 w-4 mr-2" />
            {logActivityMutation.isPending ? "Logging..." : "Log Activity"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
