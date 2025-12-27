import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Send, MessageCircle, Sparkles, Loader2, Heart, Brain, Clock, Gift, Coffee, Star } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

const THINKING_TIPS = [
  { icon: Heart, text: "Analyzing her love language preferences..." },
  { icon: Brain, text: "Understanding her communication style..." },
  { icon: Clock, text: "Considering the best timing for connection..." },
  { icon: Gift, text: "Finding meaningful gesture ideas..." },
  { icon: Coffee, text: "Crafting personalized conversation starters..." },
  { icon: Star, text: "Tailoring advice to her personality..." },
  { icon: Heart, text: "Building emotional connection strategies..." },
  { icon: Brain, text: "Processing relationship dynamics..." },
  { icon: Sparkles, text: "Generating thoughtful recommendations..." },
];

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const PERSONALITY_QUESTIONS: Record<string, string[]> = {
  "Nurturing Connector": [
    "How can I better express appreciation in a way that resonates with her?",
    "What are the best ways to show emotional support during stressful times?",
    "How do I help her feel more secure in our relationship?",
    "What are thoughtful gestures that would mean the most to her?",
    "How can I improve our daily communication to feel more connected?"
  ],
  "Devoted Caregiver": [
    "How can I reciprocate her acts of service in meaningful ways?",
    "What can I do to help her feel appreciated for all she does?",
    "How do I encourage her to take time for self-care?",
    "What are ways to show I notice her efforts around the house?",
    "How can I be more helpful without overstepping?"
  ],
  "Thoughtful Analyst": [
    "What topics would make for deeper, more meaningful conversations?",
    "How can I engage her intellectually in our daily interactions?",
    "What are ways to show I value her opinions and insights?",
    "How do I give her space to process without seeming distant?",
    "What kind of surprises would she appreciate most?"
  ],
  "Practical Partner": [
    "How can I be more solution-focused in my support?",
    "What are practical ways to show reliability and commitment?",
    "How do I communicate more directly without being cold?",
    "What actions speak louder than words for her personality?",
    "How can we build more structure into our quality time?"
  ],
  "Independent Achiever": [
    "How can I support her goals without being overbearing?",
    "What are ways to celebrate her achievements appropriately?",
    "How do I give her independence while staying connected?",
    "What kind of encouragement resonates with her?",
    "How can we balance individual and couple time?"
  ],
  "Adventure Companion": [
    "What spontaneous activities would excite her most?",
    "How can I bring more fun and playfulness into our routine?",
    "What are creative date ideas that match her energy?",
    "How do I keep the relationship feeling fresh and exciting?",
    "What surprises would light up her day?"
  ],
  "Selective Intimate": [
    "How can I create more private, intimate moments together?",
    "What are ways to deepen our emotional bond gradually?",
    "How do I respect her need for privacy while staying close?",
    "What kind of vulnerability sharing would she appreciate?",
    "How can I be patient with her emotional opening up?"
  ],
  "Loyal Supporter": [
    "How can I show consistent appreciation for her steadiness?",
    "What are ways to reciprocate her unwavering support?",
    "How do I help her feel secure about our future together?",
    "What routines can we establish to strengthen our bond?",
    "How can I be more predictable in showing affection?"
  ],
  "Thoughtful Harmonizer": [
    "How can I create more peaceful moments in our relationship?",
    "What are ways to show appreciation for her thoughtfulness?",
    "How do I support her need for balance and harmony?",
    "What gestures would make her feel most valued?",
    "How can we improve our communication during disagreements?"
  ]
};

export default function Advice() {
  const [, setLocation] = useLocation();
  const userId = localStorage.getItem("userId");
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [thinkingTipIndex, setThinkingTipIndex] = useState(0);

  const { data: user } = useQuery({
    queryKey: [`/api/user/profile`, userId],
    queryFn: () => fetch(`/api/user/profile?userId=${userId}`).then(res => res.json()),
    enabled: !!userId,
  });

  const personalityType = user?.personalityType || "Thoughtful Harmonizer";
  const suggestedQuestions = PERSONALITY_QUESTIONS[personalityType] || PERSONALITY_QUESTIONS["Thoughtful Harmonizer"];

  const askAdviceMutation = useMutation({
    mutationFn: async (question: string) => {
      const response = await apiRequest("POST", "/api/ai/advice", {
        userId: parseInt(userId || "0"),
        topic: question,
        context: {
          partnerPersonalityType: personalityType,
          partnerName: user?.partnerName || "your partner"
        }
      });
      return response.json();
    },
    onSuccess: (data) => {
      const responseData = data.data || data;
      const recommendations = responseData.recommendations || [];
      
      let aiResponse = "";
      
      if (recommendations.length > 0) {
        aiResponse = recommendations.map((rec: any, index: number) => {
          const impactEmoji = rec.impact === 'high' ? '🎯' : rec.impact === 'medium' ? '💡' : '✨';
          return `${impactEmoji} **${rec.timing || 'Tip ' + (index + 1)}**\n${rec.content}\n\n*Why this works:* ${rec.reasoning || 'Based on her personality type.'}`;
        }).join('\n\n---\n\n');
        
        if (responseData.personalityInsights) {
          aiResponse += `\n\n---\n\n💭 **Personality Insight:** ${responseData.personalityInsights}`;
        }
      } else if (responseData.reasoning) {
        aiResponse = responseData.reasoning;
      } else {
        aiResponse = "I'd recommend focusing on understanding her communication style and love language preferences.";
      }
      
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: "assistant",
        content: aiResponse
      }]);
    },
    onError: () => {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: "assistant",
        content: "I'm having trouble connecting right now. Please try again in a moment."
      }]);
    }
  });

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (askAdviceMutation.isPending) {
      interval = setInterval(() => {
        setThinkingTipIndex(prev => (prev + 1) % THINKING_TIPS.length);
      }, 2000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [askAdviceMutation.isPending]);

  const handleSendMessage = (question: string) => {
    if (!question.trim()) return;
    
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: "user",
      content: question
    }]);
    
    setInputValue("");
    askAdviceMutation.mutate(question);
  };

  const handleQuestionClick = (question: string) => {
    handleSendMessage(question);
  };

  return (
    <div className="flex flex-col h-screen">
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <button 
          onClick={() => setLocation("/profile")}
          className="p-2 rounded-full hover:bg-white/10 transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-lg font-semibold">Relationship Advice</h1>
          <p className="text-sm text-muted-foreground">Personalized tips for {user?.partnerName || "your partner"}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="space-y-6">
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-xl font-semibold mb-2">Ask Me Anything</h2>
              <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                Get personalized advice based on {user?.partnerName || "your partner"}'s {personalityType} personality
              </p>
            </div>

            <div className="space-y-3">
              <p className="text-sm text-muted-foreground font-medium px-1">Suggested questions:</p>
              {suggestedQuestions.map((question, index) => (
                <button
                  key={index}
                  onClick={() => handleQuestionClick(question)}
                  className="w-full text-left p-4 glass-card rounded-xl hover:bg-white/10 transition-colors flex items-start gap-3"
                  data-testid={`button-question-${index}`}
                >
                  <MessageCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{question}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4 pb-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] p-4 rounded-2xl ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "glass-card"
                  }`}
                  data-testid={`message-${message.role}-${message.id}`}
                >
                  <div className="text-sm whitespace-pre-wrap space-y-2">
                    {message.content.split('\n').map((line, i) => {
                      if (line.startsWith('**') && line.includes('**')) {
                        const boldText = line.replace(/\*\*(.*?)\*\*/g, '$1');
                        return <p key={i} className="font-semibold text-primary">{boldText}</p>;
                      }
                      if (line.startsWith('*') && line.endsWith('*')) {
                        const italicText = line.replace(/\*(.*?)\*/g, '$1');
                        return <p key={i} className="text-muted-foreground italic text-xs">{italicText}</p>;
                      }
                      if (line === '---') {
                        return <hr key={i} className="border-white/10 my-3" />;
                      }
                      if (line.startsWith('🎯') || line.startsWith('💡') || line.startsWith('✨') || line.startsWith('💭')) {
                        return <p key={i} className="font-medium">{line}</p>;
                      }
                      return line ? <p key={i}>{line}</p> : null;
                    })}
                  </div>
                </div>
              </div>
            ))}
            
            {askAdviceMutation.isPending && (
              <div className="flex justify-start">
                <div className="glass-card p-4 rounded-2xl min-w-[280px]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/30 to-blue-500/30 flex items-center justify-center animate-pulse">
                      {(() => {
                        const CurrentIcon = THINKING_TIPS[thinkingTipIndex].icon;
                        return <CurrentIcon className="w-5 h-5 text-primary" />;
                      })()}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Loader2 className="w-3 h-3 animate-spin text-primary" />
                        <span className="text-xs font-medium text-primary">Thinking...</span>
                      </div>
                      <p 
                        key={thinkingTipIndex}
                        className="text-sm text-muted-foreground animate-fade-in"
                      >
                        {THINKING_TIPS[thinkingTipIndex].text}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-white/10">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSendMessage(inputValue)}
            placeholder="Ask for relationship advice..."
            className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            data-testid="input-advice"
          />
          <Button
            onClick={() => handleSendMessage(inputValue)}
            disabled={!inputValue.trim() || askAdviceMutation.isPending}
            className="rounded-full w-12 h-12 p-0"
            data-testid="button-send"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
        
        {messages.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestedQuestions.slice(0, 3).map((question, index) => (
              <button
                key={index}
                onClick={() => handleQuestionClick(question)}
                className="text-xs px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 transition-colors truncate max-w-[200px]"
                data-testid={`button-quick-question-${index}`}
              >
                {question.length > 40 ? question.substring(0, 40) + "..." : question}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
