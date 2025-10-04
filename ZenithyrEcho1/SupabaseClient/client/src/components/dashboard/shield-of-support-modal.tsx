import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Phone, User, Trash2, Plus, Shield, AlertCircle } from "lucide-react";
import { authenticatedFetch } from "@/lib/supabase";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { TrustedContact } from "@shared/schema";

interface ShieldOfSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ShieldOfSupportModal({ isOpen, onClose }: ShieldOfSupportModalProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newContact, setNewContact] = useState({ name: "", phone: "", relationship: "" });
  const { toast } = useToast();

  const { data: trustedContacts = [] } = useQuery<TrustedContact[]>({
    queryKey: ["/api/trusted-contacts"],
    queryFn: async () => {
      const response = await authenticatedFetch("/api/trusted-contacts");
      if (!response.ok) throw new Error('Failed to fetch contacts');
      return response.json();
    },
    enabled: isOpen,
  });

  const addContactMutation = useMutation({
    mutationFn: async (contact: { name: string; phone: string; relationship: string }) => {
      return apiRequest("POST", "/api/trusted-contacts", contact);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trusted-contacts"] });
      setNewContact({ name: "", phone: "", relationship: "" });
      setShowAddForm(false);
      toast({ title: "Contact added", description: "Your trusted contact has been saved." });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Error", description: "Failed to add contact." });
    },
  });

  const deleteContactMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/trusted-contacts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trusted-contacts"] });
      toast({ title: "Contact removed", description: "Contact has been removed." });
    },
  });

  const handleAddContact = () => {
    if (!newContact.name.trim()) {
      toast({ variant: "destructive", title: "Name required", description: "Please enter a contact name." });
      return;
    }
    addContactMutation.mutate(newContact);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-shield-support">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Shield className="h-6 w-6 text-primary" />
            Shield of Support 🛡️
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Crisis Resources */}
          <Card className="border-destructive/50 bg-destructive/5">
            <CardContent className="p-6">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-destructive" />
                Crisis & Immediate Support
              </h3>
              
              <div className="space-y-4">
                <div className="bg-card p-4 rounded-lg">
                  <div className="font-medium text-foreground mb-1">Crisis & Suicide Prevention Lifeline</div>
                  <div className="flex items-center gap-2 text-xl font-bold text-destructive">
                    <Phone className="h-5 w-5" />
                    <a href="tel:988" className="hover:underline" data-testid="link-crisis-988">988</a>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">Available 24/7. Free and confidential. (U.S.)</p>
                </div>

                <div className="bg-card p-4 rounded-lg">
                  <div className="font-medium text-foreground mb-1">Local Emergency Services</div>
                  <div className="flex items-center gap-2 text-xl font-bold text-destructive">
                    <Phone className="h-5 w-5" />
                    <a href="tel:911" className="hover:underline" data-testid="link-emergency-911">911</a>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">For immediate emergencies</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Trusted Contacts */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">Your Trusted Contacts</h3>
              <Button
                size="sm"
                onClick={() => setShowAddForm(!showAddForm)}
                variant={showAddForm ? "outline" : "default"}
                data-testid="button-toggle-add-contact"
              >
                {showAddForm ? "Cancel" : <><Plus className="h-4 w-4 mr-1" /> Add Contact</>}
              </Button>
            </div>

            {showAddForm && (
              <Card className="mb-4">
                <CardContent className="p-4 space-y-3">
                  <div>
                    <Label htmlFor="contact-name">Name *</Label>
                    <Input
                      id="contact-name"
                      value={newContact.name}
                      onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                      placeholder="John Doe"
                      data-testid="input-contact-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contact-phone">Phone Number</Label>
                    <Input
                      id="contact-phone"
                      type="tel"
                      value={newContact.phone}
                      onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                      placeholder="+1 (555) 123-4567"
                      data-testid="input-contact-phone"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contact-relationship">Relationship</Label>
                    <Input
                      id="contact-relationship"
                      value={newContact.relationship}
                      onChange={(e) => setNewContact({ ...newContact, relationship: e.target.value })}
                      placeholder="Friend, Family, Therapist, etc."
                      data-testid="input-contact-relationship"
                    />
                  </div>
                  <Button
                    onClick={handleAddContact}
                    disabled={addContactMutation.isPending}
                    className="w-full"
                    data-testid="button-save-contact"
                  >
                    {addContactMutation.isPending ? "Adding..." : "Save Contact"}
                  </Button>
                </CardContent>
              </Card>
            )}

            <div className="space-y-2">
              {trustedContacts.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center text-muted-foreground">
                    <User className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No trusted contacts yet. Add someone you can reach out to in rough times.</p>
                  </CardContent>
                </Card>
              ) : (
                trustedContacts.map((contact) => (
                  <Card key={contact.id} data-testid={`card-contact-${contact.id}`}>
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex-1">
                        <div className="font-medium text-foreground">{contact.name}</div>
                        {contact.phone && (
                          <a
                            href={`tel:${contact.phone}`}
                            className="text-sm text-primary hover:underline flex items-center gap-1 mt-1"
                            data-testid={`link-contact-phone-${contact.id}`}
                          >
                            <Phone className="h-3 w-3" />
                            {contact.phone}
                          </a>
                        )}
                        {contact.relationship && (
                          <p className="text-sm text-muted-foreground mt-1">{contact.relationship}</p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteContactMutation.mutate(contact.id)}
                        disabled={deleteContactMutation.isPending}
                        data-testid={`button-delete-contact-${contact.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>

          {/* Disclaimer */}
          <Card className="bg-muted/50">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">
                <strong>Disclaimer:</strong> ZenithyrEcho is a self-management tool and does not replace professional medical advice, diagnosis, or treatment. Please consult with a healthcare professional for any health concerns.
              </p>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
