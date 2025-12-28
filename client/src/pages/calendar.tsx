import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Clock, ChevronLeft, ChevronRight, Calendar as CalendarIcon, MapPin, Star, X, Loader2 } from "lucide-react";
import { CalendarProviders } from "@/components/calendar-providers";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { CalendarEvent } from "@shared/schema";

// Generate unique colors based on event ID
const eventColors = [
  'bg-rose-500', 'bg-orange-500', 'bg-amber-500', 'bg-lime-500', 
  'bg-emerald-500', 'bg-teal-500', 'bg-cyan-500', 'bg-sky-500',
  'bg-blue-500', 'bg-indigo-500', 'bg-violet-500', 'bg-purple-500',
  'bg-fuchsia-500', 'bg-pink-500'
];

const getEventColor = (eventId: number) => {
  return eventColors[eventId % eventColors.length];
};

export default function Calendar() {
  const [, setLocation] = useLocation();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showProviders, setShowProviders] = useState(false);
  const [deletingEventId, setDeletingEventId] = useState<number | null>(null);
  const userId = localStorage.getItem("userId");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: events = [], isLoading } = useQuery<CalendarEvent[]>({
    queryKey: [`/api/events/user/${userId}`],
    enabled: !!userId,
  });

  // Delete event mutation
  const deleteEventMutation = useMutation({
    mutationFn: async (eventId: number) => {
      setDeletingEventId(eventId);
      return await apiRequest("DELETE", `/api/events/${eventId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/events/user/${userId}`] });
      toast({
        title: "Event Deleted",
        description: "The event has been removed from your calendar.",
      });
      setDeletingEventId(null);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to delete event",
        description: error?.message || "Please try again.",
        variant: "destructive",
      });
      setDeletingEventId(null);
    },
  });

  const formatDate = (dateInput: string | Date) => {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const formatTime = (dateInput: string | Date) => {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const getRelativeDate = (dateInput: string | Date) => {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    const today = new Date();
    const diffTime = date.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return "Tomorrow";
    if (diffDays === 0) return "Today";
    if (diffDays > 1 && diffDays < 7) return `In ${diffDays} days`;
    return formatDate(dateInput);
  };

  const getEventTypeColor = (eventType: string) => {
    switch (eventType) {
      case 'date': return 'bg-pink-500';
      case 'activity': return 'bg-green-500';
      case 'special': return 'bg-purple-500';
      case 'reminder': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  // Simple calendar grid generation
  const generateCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const current = new Date(startDate);
    
    for (let i = 0; i < 42; i++) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    
    return days;
  };

  const calendarDays = generateCalendarDays();
  const monthYear = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="p-6 min-h-screen pb-24">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Relationship Calendar</h2>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowProviders(!showProviders)}
        >
          <CalendarIcon className="w-4 h-4 mr-2" />
          {showProviders ? 'Hide' : 'Connect'} Calendar
        </Button>
      </div>
      
      {/* Calendar Providers */}
      {showProviders && (
        <div className="mb-6">
          {userId && (
            <CalendarProviders 
              userId={userId} 
              onProviderConnected={() => setShowProviders(false)}
            />
          )}
        </div>
      )}
      
      {/* Calendar Header */}
      <div className="glass-card rounded-2xl p-4 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">{monthYear}</h3>
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
              className="control-btn p-2 rounded-full"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
              className="control-btn p-2 rounded-full"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
          
          {/* Mini Calendar Grid */}
          <div className="grid grid-cols-7 gap-1 text-center text-sm">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-muted-foreground py-2 font-medium">{day}</div>
            ))}
            
            {calendarDays.map((day, index) => {
              const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
              const isToday = day.toDateString() === new Date().toDateString();
              
              // Find all non-expired events for this day (exclude events ended 30+ mins ago)
              const cutoffTime = new Date(Date.now() - 30 * 60 * 1000);
              const dayEvents = events.filter((event) => 
                new Date(event.startTime).toDateString() === day.toDateString() &&
                new Date(event.endTime) >= cutoffTime
              );
              const hasEvent = dayEvents.length > 0;
              
              // Get unique color for the first event on this day
              const getEventIndicatorColor = () => {
                if (dayEvents.length === 0) return '';
                return getEventColor(dayEvents[0].id);
              };
              
              return (
                <div
                  key={index}
                  className={`py-2 relative ${
                    isCurrentMonth ? 'text-foreground' : 'text-muted-foreground'
                  } ${isToday ? 'bg-primary text-white rounded-full' : ''}`}
                >
                  {day.getDate()}
                  {/* Color indicator dot for events */}
                  {hasEvent && !isToday && (
                    <div className={`absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 ${getEventIndicatorColor()} rounded-full`}></div>
                  )}
                  {/* Multiple event indicator */}
                  {dayEvents.length > 1 && !isToday && (
                    <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-amber-500 rounded-full text-[8px] flex items-center justify-center text-white font-bold">
                      {dayEvents.length}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
      </div>
      
      {/* Upcoming Events */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-4">Upcoming Events</h3>
        <div className="space-y-3">
          {isLoading ? (
            <div className="glass-card rounded-2xl p-4">
              <div className="animate-pulse">
                <div className="h-4 bg-white/20 rounded mb-2"></div>
                <div className="h-3 bg-white/10 rounded mb-1"></div>
                <div className="h-3 bg-white/10 rounded w-3/4"></div>
              </div>
            </div>
          ) : events.length === 0 ? (
            <div className="glass-card rounded-2xl p-6 text-center">
              <CalendarIcon className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-60" />
              <p className="text-muted-foreground text-lg font-medium mb-2">No Upcoming Events</p>
              <p className="text-muted-foreground text-sm">Start planning your next date by scheduling an activity</p>
            </div>
          ) : (
            // Sort events by start time and filter out events that ended 30+ mins ago
            [...events]
              .filter(event => {
                const endTime = new Date(event.endTime);
                const cutoffTime = new Date(Date.now() - 30 * 60 * 1000);
                return endTime >= cutoffTime;
              })
              .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
              .map((event) => (
              <div key={event.id} className="glass-card rounded-2xl p-4 relative" data-testid={`event-card-${event.id}`}>
                {/* Delete button */}
                <button
                  onClick={() => deleteEventMutation.mutate(event.id)}
                  disabled={deletingEventId === event.id}
                  className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-red-500/20 text-muted-foreground hover:text-red-400 transition-colors"
                  data-testid={`delete-event-${event.id}`}
                >
                  {deletingEventId === event.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                </button>
                
                <div className="flex items-center mb-2 pr-8">
                  <div className="flex items-center flex-1">
                    <div className={`w-3 h-3 ${getEventColor(event.id)} rounded-full mr-3 shadow-lg`}></div>
                    <span className="font-semibold">{event.title}</span>
                  </div>
                  <span className="text-muted-foreground text-sm font-medium">{getRelativeDate(event.startTime)}</span>
                </div>
                <p className="text-muted-foreground text-sm mb-2">
                  <Clock className="w-3.5 h-3.5 inline mr-1" />
                  {formatDate(event.startTime)} at {formatTime(event.startTime)}
                </p>
                {event.location && (
                  <p className="text-muted-foreground text-sm mb-2">
                    <MapPin className="w-3.5 h-3.5 inline mr-1" />
                    {event.location}
                  </p>
                )}
                {event.eventType === 'activity' && (
                  <div className="mt-2 pt-2 border-t border-white/10">
                    <span className="inline-flex items-center text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400">
                      <Star className="w-3 h-3 mr-1" />
                      Scheduled Activity
                    </span>
                  </div>
                )}
                {event.description && (
                  <p className="text-muted-foreground text-xs mt-2 leading-relaxed line-clamp-2">{event.description}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
      
      
    </div>
  );
}
