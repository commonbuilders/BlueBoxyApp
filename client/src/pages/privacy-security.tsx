import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Shield, Lock, Eye, Database, FileText, UserCheck, Globe, Bell } from "lucide-react";

export default function PrivacySecurity() {
  const [, setLocation] = useLocation();

  const sections = [
    {
      icon: Shield,
      title: "Data Protection",
      content: "BlueBoxy employs industry-standard encryption (AES-256) to protect your personal information both in transit and at rest. All data transmissions are secured using TLS 1.3 encryption protocols."
    },
    {
      icon: Lock,
      title: "Account Security",
      content: "Your account is protected with secure password hashing using bcrypt. We never store plain-text passwords and implement rate limiting to prevent unauthorized access attempts."
    },
    {
      icon: Eye,
      title: "Privacy First Approach",
      content: "We collect only the minimum data necessary to provide our services. Your relationship insights and personal conversations are never shared with third parties or used for advertising purposes."
    },
    {
      icon: Database,
      title: "Data Storage & Retention",
      content: "Your data is stored on secure, SOC 2 compliant servers. You can request complete deletion of your account and all associated data at any time. We retain data only as long as necessary to provide our services."
    },
    {
      icon: UserCheck,
      title: "Your Rights (GDPR & CCPA)",
      content: "You have the right to access, correct, export, or delete your personal data. BlueBoxy complies with GDPR, CCPA, and other applicable privacy regulations. Submit requests through our support channel."
    },
    {
      icon: Globe,
      title: "International Data Transfers",
      content: "When data is transferred internationally, we ensure appropriate safeguards are in place, including Standard Contractual Clauses and adherence to Privacy Shield principles where applicable."
    },
    {
      icon: Bell,
      title: "Communication Preferences",
      content: "You control how we communicate with you. Manage notification preferences in your settings. We will never send unsolicited marketing without your explicit consent."
    },
    {
      icon: FileText,
      title: "Third-Party Services",
      content: "We use carefully vetted third-party services (OpenAI for AI features, secure payment processors) that adhere to strict data protection standards. These services only receive the minimum data required for their function."
    }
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
        <h2 className="text-xl font-semibold">Privacy & Security</h2>
      </div>

      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary to-blue-500 rounded-full mb-4">
          <Shield className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-lg font-semibold mb-2">Your Privacy Matters</h3>
        <p className="text-muted-foreground text-sm">
          BlueBoxy is committed to protecting your personal information and maintaining your trust.
        </p>
      </div>

      <div className="space-y-4">
        {sections.map((section, index) => {
          const IconComponent = section.icon;
          return (
            <Card key={index} className="overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mr-3">
                    <IconComponent className="w-4 h-4 text-primary" />
                  </div>
                  {section.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {section.content}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-8 p-4 bg-muted/50 rounded-2xl">
        <p className="text-xs text-muted-foreground text-center">
          Last updated: December 2024
        </p>
        <p className="text-xs text-muted-foreground text-center mt-2">
          For questions about our privacy practices, contact us at privacy@blueboxy.com
        </p>
      </div>
    </div>
  );
}
