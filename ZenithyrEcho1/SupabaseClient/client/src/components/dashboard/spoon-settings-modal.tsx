import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { authenticatedFetch } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";
import { Minus, Plus, Info } from "lucide-react";

interface SpoonSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentDailySpoons: number;
  onUpdate: (newAmount: number) => void;
}

export function SpoonSettingsModal({ 
  isOpen, 
  onClose, 
  currentDailySpoons,
  onUpdate 
}: SpoonSettingsModalProps) {
  const [dailySpoons, setDailySpoons] = useState(currentDailySpoons);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    setDailySpoons(currentDailySpoons);
  }, [currentDailySpoons]);

  const updateSpoonsMutation = useMutation({
    mutationFn: async (spoons: number) => {
      const response = await authenticatedFetch("/api/user/daily-spoons", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailySpoons: spoons }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      onUpdate(dailySpoons);
      toast({
        title: "Settings updated",
        description: `Daily spoon allocation set to ${dailySpoons}.`,
      });
      onClose();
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
    updateSpoonsMutation.mutate(dailySpoons);
  };

  const adjustSpoons = (increment: boolean) => {
    if (increment) {
      setDailySpoons(Math.min(dailySpoons + 1, 50));
    } else {
      setDailySpoons(Math.max(dailySpoons - 1, 1));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="modal-spoon-settings">
        <DialogHeader>
          <DialogTitle>Daily Spoon Allocation</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label className="block text-sm font-medium text-foreground mb-3">
              How many spoons do you typically have per day?
            </Label>
            
            <div className="flex items-center gap-4">
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-12 h-12 p-0"
                onClick={() => adjustSpoons(false)}
                data-testid="button-decrease-daily-spoons"
              >
                <Minus className="h-5 w-5" />
              </Button>
              
              <div className="flex-1 text-center">
                <div className="text-5xl font-bold text-primary" data-testid="text-daily-spoons-input">
                  {dailySpoons}
                </div>
                <p className="text-sm text-muted-foreground mt-1">spoons</p>
              </div>
              
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-12 h-12 p-0"
                onClick={() => adjustSpoons(true)}
                data-testid="button-increase-daily-spoons"
              >
                <Plus className="h-5 w-5" />
              </Button>
            </div>
            
            <div className="mt-4">
              <Slider
                value={[dailySpoons]}
                onValueChange={(value) => setDailySpoons(value[0])}
                max={50}
                min={1}
                step={1}
                className="w-full"
                data-testid="slider-daily-spoons"
              />
            </div>
          </div>
          
          <div className="bg-muted/50 rounded-lg p-4">
            <p className="text-sm text-muted-foreground">
              <Info className="inline h-4 w-4 text-primary mr-2" />
              This represents your typical daily energy capacity. You can adjust it anytime based on how you're feeling.
            </p>
          </div>
          
          <div className="flex gap-3">
            <Button 
              type="button"
              variant="outline"
              className="flex-1"
              onClick={onClose}
              data-testid="button-cancel-settings"
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              className="flex-1"
              disabled={updateSpoonsMutation.isPending}
              data-testid="button-save-settings"
            >
              {updateSpoonsMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
