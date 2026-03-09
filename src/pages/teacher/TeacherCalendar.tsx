import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useClassrooms } from '@/hooks/useClassrooms';
import { useCalendarEvents, useCreateCalendarEvent, useDeleteCalendarEvent } from '@/hooks/useCalendarEvents';
import { CalendarDays, Plus, Trash2, Clock, MapPin, Loader2 } from 'lucide-react';
import { format, isPast, isToday, isTomorrow, addDays } from 'date-fns';
import { nb } from 'date-fns/locale';

const EVENT_TYPES = [
  { value: 'general', label: 'Generell' },
  { value: 'exam', label: 'Prøve' },
  { value: 'excursion', label: 'Utflukt' },
  { value: 'meeting', label: 'Møte' },
  { value: 'holiday', label: 'Fridag' },
  { value: 'deadline', label: 'Frist' },
  { value: 'activity', label: 'Aktivitet' },
];

const getEventTypeColor = (type: string) => {
  switch (type) {
    case 'exam': return 'bg-red-100 text-red-800 border-red-200';
    case 'excursion': return 'bg-green-100 text-green-800 border-green-200';
    case 'meeting': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'holiday': return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'deadline': return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'activity': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const TeacherCalendar = () => {
  const { classrooms, isLoading: classroomsLoading } = useClassrooms();
  const { data: events = [], isLoading: eventsLoading } = useCalendarEvents();
  const createEvent = useCreateCalendarEvent();
  const deleteEvent = useDeleteCalendarEvent();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedClassroom, setSelectedClassroom] = useState<string>('all');
  const [form, setForm] = useState({
    classroomId: '',
    title: '',
    description: '',
    eventType: 'general',
    startTime: format(addDays(new Date(), 1), "yyyy-MM-dd'T'09:00"),
    endTime: '',
    location: '',
  });

  const handleCreate = async () => {
    if (!form.title || !form.startTime) return;

    await createEvent.mutateAsync({
      classroomId: form.classroomId === 'none' ? null : (form.classroomId || null),
      title: form.title,
      description: form.description || undefined,
      eventType: form.eventType,
      startTime: new Date(form.startTime).toISOString(),
      endTime: form.endTime ? new Date(form.endTime).toISOString() : undefined,
      location: form.location || undefined,
    });

    setDialogOpen(false);
    setForm({
      classroomId: '',
      title: '',
      description: '',
      eventType: 'general',
      startTime: format(addDays(new Date(), 1), "yyyy-MM-dd'T'09:00"),
      endTime: '',
      location: '',
    });
  };

  const filteredEvents = selectedClassroom === 'all'
    ? events
    : events.filter(e => e.classroomId === selectedClassroom || e.classroomId === null);

  // Group events by date
  const groupedEvents = filteredEvents.reduce((acc, event) => {
    const dateKey = format(new Date(event.startTime), 'yyyy-MM-dd');
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(event);
    return acc;
  }, {} as Record<string, typeof events>);

  const sortedDates = Object.keys(groupedEvents).sort();

  const getDateLabel = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) return 'I dag';
    if (isTomorrow(date)) return 'I morgen';
    return format(date, 'EEEE d. MMMM', { locale: nb });
  };

  const isLoading = classroomsLoading || eventsLoading;

  return (
    <AppLayout requiredRole="teacher">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Kalender</h1>
            <p className="text-muted-foreground mt-1">
              Planlegg prøver, utflukter og andre hendelser
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="gold">
                <Plus className="w-4 h-4 mr-2" />
                Ny hendelse
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Opprett ny hendelse</DialogTitle>
                <DialogDescription>
                  Legg til en hendelse i kalenderen
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select
                      value={form.eventType}
                      onValueChange={(value) => setForm({ ...form, eventType: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {EVENT_TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>
                            {t.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Klasse (valgfritt)</Label>
                    <Select
                      value={form.classroomId}
                      onValueChange={(value) => setForm({ ...form, classroomId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Hele skolen" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Hele skolen</SelectItem>
                        {classrooms.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Tittel</Label>
                  <Input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="F.eks. Matematikkprøve"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Beskrivelse (valgfritt)</Label>
                  <Textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Legg til detaljer..."
                    rows={2}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Starttid</Label>
                    <Input
                      type="datetime-local"
                      value={form.startTime}
                      onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Sluttid (valgfritt)</Label>
                    <Input
                      type="datetime-local"
                      value={form.endTime}
                      onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Sted (valgfritt)</Label>
                  <Input
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="F.eks. Klasserom 3B"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Avbryt
                </Button>
                <Button
                  variant="gold"
                  onClick={handleCreate}
                  disabled={!form.title || !form.startTime || createEvent.isPending}
                >
                  {createEvent.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Opprett
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-4">
          <Label className="text-muted-foreground">Filtrer etter klasse:</Label>
          <Select value={selectedClassroom} onValueChange={setSelectedClassroom}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle klasser</SelectItem>
              {classrooms.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Events list */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-gold" />
              Kommende hendelser
            </CardTitle>
            <CardDescription>
              {filteredEvents.length} hendelse{filteredEvents.length !== 1 ? 'r' : ''}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-gold" />
              </div>
            ) : sortedDates.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <CalendarDays className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="font-medium">Ingen hendelser planlagt</p>
                <p className="text-sm">Klikk "Ny hendelse" for å legge til noe i kalenderen</p>
              </div>
            ) : (
              <div className="space-y-6">
                {sortedDates.map((dateStr) => {
                  const dateEvents = groupedEvents[dateStr];
                  const isPastDate = isPast(new Date(dateStr)) && !isToday(new Date(dateStr));

                  return (
                    <div key={dateStr} className={isPastDate ? 'opacity-60' : ''}>
                      <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-3">
                        {getDateLabel(dateStr)}
                      </h3>
                      <div className="space-y-2">
                        {dateEvents.map((event) => {
                          const typeLabel = EVENT_TYPES.find(t => t.value === event.eventType)?.label || event.eventType;
                          return (
                            <div
                              key={event.id}
                              className="p-4 border border-border hover:border-gold/30 transition-colors flex items-start justify-between gap-4"
                            >
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-semibold truncate">{event.title}</h4>
                                  <Badge className={getEventTypeColor(event.eventType)}>
                                    {typeLabel}
                                  </Badge>
                                  {event.classroomId === null && (
                                    <Badge variant="outline">Hele skolen</Badge>
                                  )}
                                </div>
                                {event.description && (
                                  <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                                    {event.description}
                                  </p>
                                )}
                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {format(new Date(event.startTime), 'HH:mm')}
                                    {event.endTime && ` - ${format(new Date(event.endTime), 'HH:mm')}`}
                                  </span>
                                  {event.location && (
                                    <span className="flex items-center gap-1">
                                      <MapPin className="w-3 h-3" />
                                      {event.location}
                                    </span>
                                  )}
                                  {event.classroomName && (
                                    <span>{event.classroomName}</span>
                                  )}
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => deleteEvent.mutate(event.id)}
                                disabled={deleteEvent.isPending}
                              >
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default TeacherCalendar;
