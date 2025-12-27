import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Check, Crown, Sparkles } from "lucide-react";

export default function Billing() {
  const [, setLocation] = useLocation();
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "yearly">("monthly");

  const plans = {
    monthly: {
      price: "$3",
      period: "month",
      savings: null,
      total: "$3/month"
    },
    yearly: {
      price: "$30",
      period: "year",
      savings: "Save $6",
      total: "$2.50/month"
    }
  };

  const features = [
    "Unlimited AI-powered message suggestions",
    "Personalized activity recommendations",
    "Advanced personality insights",
    "Priority support",
    "Calendar integration",
    "Custom notification scheduling"
  ];

  return (
    <div className="p-6 min-h-screen pb-24">
      <div className="flex items-center mb-6">
        <button 
          onClick={() => setLocation("/account-settings")}
          className="mr-4 p-2 rounded-full bg-secondary"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-semibold">Billing</h2>
      </div>

      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary to-blue-500 rounded-full mb-4">
          <Crown className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-2xl font-bold mb-2">BlueBoxy Premium</h3>
        <p className="text-muted-foreground">Unlock the full potential of your relationship</p>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <button
          onClick={() => setSelectedPlan("monthly")}
          className={`p-4 rounded-2xl border-2 transition-all ${
            selectedPlan === "monthly"
              ? "border-primary bg-primary/10"
              : "border-muted bg-card"
          }`}
          data-testid="plan-monthly"
        >
          <div className="text-center">
            <p className="text-2xl font-bold">{plans.monthly.price}</p>
            <p className="text-muted-foreground text-sm">per {plans.monthly.period}</p>
          </div>
        </button>
        
        <button
          onClick={() => setSelectedPlan("yearly")}
          className={`p-4 rounded-2xl border-2 transition-all relative ${
            selectedPlan === "yearly"
              ? "border-primary bg-primary/10"
              : "border-muted bg-card"
          }`}
          data-testid="plan-yearly"
        >
          {plans.yearly.savings && (
            <div className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
              {plans.yearly.savings}
            </div>
          )}
          <div className="text-center">
            <p className="text-2xl font-bold">{plans.yearly.price}</p>
            <p className="text-muted-foreground text-sm">per {plans.yearly.period}</p>
          </div>
        </button>
      </div>

      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center">
            <Sparkles className="w-5 h-5 mr-2 text-primary" />
            What's included
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {features.map((feature, index) => (
            <div key={index} className="flex items-center">
              <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center mr-3">
                <Check className="w-3 h-3 text-green-500" />
              </div>
              <span className="text-sm">{feature}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="text-center mb-4">
        <p className="text-muted-foreground text-sm">
          {selectedPlan === "yearly" 
            ? `Billed annually at ${plans.yearly.price}` 
            : `Billed monthly at ${plans.monthly.price}`}
        </p>
      </div>

      <Button 
        className="w-full bg-gradient-to-r from-primary to-blue-500 h-12 text-lg"
        data-testid="button-subscribe"
      >
        Subscribe Now
      </Button>

      <p className="text-center text-muted-foreground text-xs mt-4">
        Cancel anytime. No hidden fees.
      </p>
    </div>
  );
}
