import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import logoIcon from "@assets/gradient_1766562608093.png";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface Step {
  title: string;
  description: string;
  field: string;
  placeholder: string;
  type: "text" | "email" | "password" | "boolean" | "date";
  options?: { value: string; label: string }[];
  condition?: (formData: FormData) => boolean;
}

interface FormData {
  name: string;
  partnerName: string;
  relationshipDuration: string;
  isMarried: string;
  relationshipStartDate: string;
  marriageDate: string;
  email: string;
  password: string;
}

export default function Onboarding() {
  const [currentStep, setCurrentStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState<FormData>({
    name: "",
    partnerName: "",
    relationshipDuration: "",
    isMarried: "",
    relationshipStartDate: "",
    marriageDate: "",
    email: "",
    password: ""
  });

  const allSteps: Step[] = [
    {
      title: "What's your name?",
      description: "Let's start by getting to know you better",
      field: "name",
      placeholder: "Enter your first name",
      type: "text"
    },
    {
      title: "What's your partner's name?",
      description: "This helps us personalize your experience",
      field: "partnerName",
      placeholder: "Enter your partner's name",
      type: "text"
    },
    {
      title: "How long have you been together?",
      description: "This helps us understand your relationship stage",
      field: "relationshipDuration",
      placeholder: "e.g., 6 months, 2 years, etc.",
      type: "text"
    },
    {
      title: "Are you married?",
      description: "This helps us personalize your relationship milestones",
      field: "isMarried",
      placeholder: "",
      type: "boolean",
      options: [
        { value: "yes", label: "Yes, we're married" },
        { value: "no", label: "No, not married" }
      ]
    },
    {
      title: "When did you start dating?",
      description: "Help us remember your special day",
      field: "relationshipStartDate",
      placeholder: "Select date",
      type: "date",
      condition: (data) => data.isMarried === "no"
    },
    {
      title: "When did you get married?",
      description: "Help us remember your anniversary",
      field: "marriageDate",
      placeholder: "Select date",
      type: "date",
      condition: (data) => data.isMarried === "yes"
    },
    {
      title: "What's your email address?",
      description: "We'll use this to save your account and send recommendations",
      field: "email",
      placeholder: "Enter your email address",
      type: "email"
    },
    {
      title: "Create a password",
      description: "Choose a secure password for your account",
      field: "password",
      placeholder: "Enter a secure password",
      type: "password"
    }
  ];

  const steps = useMemo(() => {
    return allSteps.filter(step => {
      if (!step.condition) return true;
      return step.condition(formData);
    });
  }, [formData.isMarried]);

  const currentStepData = steps[currentStep];

  const handleInputChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      [currentStepData.field]: value
    }));
  };

  const createAccountMutation = useMutation({
    mutationFn: async (userData: any) => {
      const response = await apiRequest("POST", "/api/auth/register", userData);
      return response.json();
    },
    onSuccess: (data) => {
      // Save authentication data
      localStorage.setItem("userId", data.user.id.toString());
      localStorage.setItem("isAuthenticated", "true");
      localStorage.setItem("userData", JSON.stringify(data.user));
      
      // Clear onboarding data since account is created
      localStorage.removeItem("onboardingData");
      
      toast({
        title: "Account Created!",
        description: "Welcome to BlueBoxy! Let's start your personality assessment.",
      });
      
      // Navigate to assessment
      setLocation("/assessment");
    },
    onError: (error: any) => {
      toast({
        title: "Account Creation Failed",
        description: error.message || "Please try again or use a different email.",
        variant: "destructive",
      });
    },
  });

  const handleNext = () => {
    const currentValue = formData[currentStepData.field as keyof typeof formData];
    if (!currentValue.trim()) {
      toast({
        title: "Please fill in this field",
        description: "This information helps us personalize your experience.",
        variant: "destructive",
      });
      return;
    }

    // Additional validation for email and password
    if (currentStepData.field === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(currentValue)) {
        toast({
          title: "Invalid email",
          description: "Please enter a valid email address.",
          variant: "destructive",
        });
        return;
      }
    }

    if (currentStepData.field === "password") {
      if (currentValue.length < 6) {
        toast({
          title: "Password too short",
          description: "Password must be at least 6 characters long.",
          variant: "destructive",
        });
        return;
      }
    }

    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      // Create account with all collected data
      createAccountMutation.mutate({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        partnerName: formData.partnerName,
        relationshipDuration: formData.relationshipDuration,
        isMarried: formData.isMarried === "yes",
        relationshipStartDate: formData.relationshipStartDate || null,
        marriageDate: formData.marriageDate || null
      });
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    } else {
      setLocation("/");
    }
  };

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-blue-50/20 p-6">
      {/* Back Button */}
      <div className="absolute top-6 left-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={handlePrevious}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
      </div>

      {/* Progress Bar */}
      <div className="max-w-md mx-auto pt-16">
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-muted-foreground">Step {currentStep + 1} of {steps.length}</span>
            <span className="text-sm font-semibold text-primary">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div
              className="bg-gradient-to-r from-primary to-blue-400 h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mb-4 mx-auto animate-float">
            <img src={logoIcon} alt="BlueBoxy Logo" className="w-full h-full object-contain" />
          </div>
        </div>

        {/* Form Card */}
        <Card className="backdrop-blur-sm bg-card/50 border-muted">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">
              {currentStepData.title}
            </CardTitle>
            <p className="text-muted-foreground">
              {currentStepData.description}
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor={currentStepData.field} className="text-sm font-medium">
                {currentStepData.title}
              </Label>
              {currentStepData.type === "boolean" && currentStepData.options ? (
                <div className="flex flex-col space-y-3">
                  {currentStepData.options.map((option) => (
                    <Button
                      key={option.value}
                      type="button"
                      variant={formData[currentStepData.field as keyof typeof formData] === option.value ? "default" : "outline"}
                      className={`h-14 text-lg justify-start px-6 ${
                        formData[currentStepData.field as keyof typeof formData] === option.value
                          ? "bg-gradient-to-r from-primary to-blue-400 text-white"
                          : "bg-[#ffffff24]"
                      }`}
                      onClick={() => handleInputChange(option.value)}
                      data-testid={`option-${option.value}`}
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
              ) : currentStepData.type === "date" ? (
                <Input
                  id={currentStepData.field}
                  type="date"
                  placeholder={currentStepData.placeholder}
                  value={formData[currentStepData.field as keyof typeof formData]}
                  onChange={(e) => handleInputChange(e.target.value)}
                  className="h-12 bg-[#ffffff24]"
                  autoFocus
                  data-testid={`input-${currentStepData.field}`}
                />
              ) : currentStepData.type === "password" ? (
                <div className="relative">
                  <Input
                    id={currentStepData.field}
                    type={showPassword ? "text" : "password"}
                    placeholder={currentStepData.placeholder}
                    value={formData[currentStepData.field as keyof typeof formData]}
                    onChange={(e) => handleInputChange(e.target.value)}
                    className="h-12 pr-12 bg-[#ffffff24]"
                    autoFocus
                    data-testid={`input-${currentStepData.field}`}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              ) : (
                <Input
                  id={currentStepData.field}
                  type={currentStepData.type}
                  placeholder={currentStepData.placeholder}
                  value={formData[currentStepData.field as keyof typeof formData]}
                  onChange={(e) => handleInputChange(e.target.value)}
                  className="h-12 bg-[#ffffff24]"
                  autoFocus
                  data-testid={`input-${currentStepData.field}`}
                />
              )}
            </div>

            <div className="flex space-x-4">
              <Button
                onClick={handlePrevious}
                variant="outline"
                className="flex-1"
                disabled={currentStep === 0}
              >
                Previous
              </Button>
              <Button
                onClick={handleNext}
                className="flex-1 bg-gradient-to-r from-primary to-blue-400 text-white"
                disabled={!formData[currentStepData.field as keyof typeof formData].trim() || createAccountMutation.isPending}
              >
                {createAccountMutation.isPending 
                  ? "Creating Account..." 
                  : currentStep === steps.length - 1 
                    ? "Create Account" 
                    : "Next"
                }
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}