import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { authenticatedFetch } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";
import { JournalEntry } from "@shared/schema";
import { Smile, Meh, Frown, Save } from "lucide-react";

const moodOptions = [
  { value: 'happy', icon: Smile, color: 'text-success hover:bg-success/5 border-success' },
  { value: 'neutral', icon: Meh, color: 'text-primary hover:bg-primary/5 border-primary' },
  { value: 'sad', icon: Frown, color: 'text-secondary hover:bg-secondary/5 border-secondary' },
];

export function JournalModule() {
  const [selectedMood, setSelectedMood] = useState<string>('');
  const [notes, setNotes] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split('T')[0];

  const { data: journalEntries } = useQuery<JournalEntry[]>({
    queryKey: ["/api/journal", { date: today }],
    queryFn: async () => {
      const response = await authenticatedFetch(`/api/journal?date=${today}`);
      if (!response.ok) {
        throw new Error('Failed to fetch journal entries');
      }
      return response.json();
    },
  });

  // Load existing entry if available
  const existingEntry = journalEntries?.[0];
  if (existingEntry && !selectedMood && !notes) {
    setSelectedMood(existingEntry.mood || '');
    setNotes(existingEntry.notes || '');
  }

  const saveJournalMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await authenticatedFetch("/api/journal", {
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
      queryClient.invalidateQueries({ queryKey: ["/api/journal"] });
      toast({
        title: "Journal entry saved",
        description: "Your reflection has been recorded successfully.",
      });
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
    
    if (!selectedMood && !notes.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please select a mood or add some notes.",
      });
      return;
    }

    saveJournalMutation.mutate({
      date: today,
      mood: selectedMood || null,
      notes: notes.trim() || null,
    });
  };

  return (
    <Card data-testid="card-journal">
      <CardHeader>
        <CardTitle>Energy Journal</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="text-sm font-medium text-foreground mb-2 block">
              How are you feeling today?
            </Label>
            <div className="flex gap-2 mb-3">
              {moodOptions.map((mood) => {
                const IconComponent = mood.icon;
                const isSelected = selectedMood === mood.value;
                
                return (
                  <Button
                    key={mood.value}
                    type="button"
                    variant="outline"
                    className={`flex-1 py-4 px-3 transition-all ${
                      isSelected 
                        ? `${mood.color} border-2` 
                        : `hover:${mood.color} border`
                    }`}
                    onClick={() => setSelectedMood(mood.value)}
                    data-testid={`button-mood-${mood.value}`}
                  >
                    <IconComponent className="h-6 w-6" />
                  </Button>
                );
              })}
            </div>
          </div>
          
          <div>
            <Label htmlFor="journal-notes">Notes & Reflections</Label>
            <Textarea
              id="journal-notes"
              rows={4}
              placeholder="How did your day go? Any patterns you noticed?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="resize-none"
              data-testid="textarea-journal-notes"
            />
          </div>
          
          <Button 
            type="submit" 
            className="w-full"
            disabled={saveJournalMutation.isPending}
            data-testid="button-save-journal"
          >
            <Save className="h-4 w-4 mr-2" />
            {saveJournalMutation.isPending ? "Saving..." : "Save Entry"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
