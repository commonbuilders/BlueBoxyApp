import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CreditCard, LogOut, ChevronRight, Shield } from "lucide-react";

export default function AccountSettings() {
  const [, setLocation] = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("userData");
    localStorage.removeItem("authToken");
    setLocation("/");
  };

  return (
    <div className="p-6 min-h-screen pb-24">
      <div className="flex items-center mb-6">
        <button 
          onClick={() => setLocation("/profile")}
          className="mr-4 p-2 rounded-full bg-secondary"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-semibold">Account Settings</h2>
      </div>

      <div className="space-y-3">
        <button 
          className="w-full control-btn p-4 rounded-2xl flex items-center justify-between border-0 hover:bg-[var(--hover-subtle)] hover:text-[var(--hover-text)] transition-colors"
          onClick={() => setLocation("/billing")}
          data-testid="button-billing"
        >
          <div className="flex items-center">
            <CreditCard className="w-5 h-5 mr-3" />
            <span>Billing</span>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </button>
        
        <button 
          className="w-full control-btn p-4 rounded-2xl flex items-center justify-between border-0 hover:bg-[var(--hover-subtle)] hover:text-[var(--hover-text)] transition-colors"
          onClick={() => setLocation("/privacy-security")}
          data-testid="button-privacy-security"
        >
          <div className="flex items-center">
            <Shield className="w-5 h-5 mr-3" />
            <span>Privacy & Security</span>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </button>
        
        <button 
          className="w-full control-btn p-4 rounded-2xl flex items-center justify-between border-0 hover:bg-red-500/10 hover:text-red-500 transition-colors"
          onClick={handleLogout}
          data-testid="button-logout"
        >
          <div className="flex items-center">
            <LogOut className="w-5 h-5 mr-3" />
            <span>Log Out</span>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>
    </div>
  );
}
