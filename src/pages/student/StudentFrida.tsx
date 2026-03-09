import { useState, useRef, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, User, Sparkles, HelpCircle, AlertCircle } from 'lucide-react';
import fridaAvatar from '@/assets/frida-avatar.png';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useClassrooms } from '@/hooks/useClassrooms';
import { useAuth } from '@/contexts/AuthContext';
import { useStudentContext } from '@/hooks/useStudentContext';
import { supabase } from '@/integrations/supabase/client';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const FAQ_QUESTIONS = [
  { question: 'Hvordan tjener jeg coins?', icon: '🪙' },
  { question: 'Når har jeg lekser?', icon: '📚' },
  { question: 'Hvordan løser jeg inn belønninger?', icon: '🎁' },
  { question: 'Hva er timeplanen min i dag?', icon: '📅' },
  { question: 'Kan du hjelpe meg med matten?', icon: '🔢' },
];

const StudentFrida = () => {
  const { myClassroom, isLoadingMyClassroom } = useClassrooms();
  const { isDemoMode } = useAuth();
  const { data: studentContext } = useStudentContext();
  const fridaEnabled = myClassroom?.classroom?.fridaEnabled !== false;

  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Hei! 👋 Jeg er Frida, din skoleassistent! Jeg kan hjelpe deg med spørsmål om SkoleCoin, timeplan, lekser og andre skolerelaterte ting. Hva lurer du på?',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);


  const streamChat = async (userMessages: Message[], useDemoMode = false, currentContext?: typeof studentContext) => {
    // Get the user's session token for authenticated requests
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
    
    if (useDemoMode) {
      headers['X-Demo-Mode'] = 'true';
    }

    // Use passed context or fall back to hook data
    const contextToSend = currentContext || studentContext;
    console.log('[Frida] Sending studentContext:', JSON.stringify(contextToSend));
    
    const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/frida-chat`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ messages: userMessages, studentContext: contextToSend }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Kunne ikke koble til Frida');
    }

    return response;
  };

  const sendMessage = async (messageText?: string) => {
    const text = messageText || input.trim();
    if (!text || isLoading) return;

    const userMessage: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // In demo mode, use AI streaming with demo context (includes assignments from demo teacher)
    const useDemoMode = isDemoMode;

    let assistantContent = '';

    try {
      const allMessages = [...messages.filter(m => m.role !== 'assistant' || messages.indexOf(m) !== 0), userMessage];
      const response = await streamChat(allMessages, useDemoMode, studentContext);

      if (!response.body) throw new Error('No response body');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = '';

      // Add empty assistant message to update
      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf('\n')) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (line.startsWith(':') || line.trim() === '') continue;
          if (!line.startsWith('data: ')) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === '[DONE]') break;

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              assistantContent += content;
              setMessages(prev => {
                const newMessages = [...prev];
                newMessages[newMessages.length - 1] = { role: 'assistant', content: assistantContent };
                return newMessages;
              });
            }
          } catch {
            textBuffer = line + '\n' + textBuffer;
            break;
          }
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      toast({
        variant: 'destructive',
        title: 'Noe gikk galt',
        description: error instanceof Error ? error.message : 'Kunne ikke sende meldingen',
      });
      // Remove the empty assistant message if error
      if (!assistantContent) {
        setMessages(prev => prev.slice(0, -1));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Show disabled state if Frida is turned off
  if (!isLoadingMyClassroom && !fridaEnabled) {
    return (
      <AppLayout requiredRole="student">
        <div className="max-w-2xl mx-auto text-center py-16">
          <div className="w-20 h-20 mx-auto rounded-full bg-muted flex items-center justify-center mb-6">
            <AlertCircle className="w-10 h-10 text-muted-foreground" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Frida er ikke tilgjengelig</h1>
          <p className="text-muted-foreground">
            Læreren din har deaktivert Frida for klassen din. Kontakt læreren hvis du har spørsmål.
          </p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout requiredRole="student">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <img src={fridaAvatar} alt="Frida" className="w-12 h-12 rounded-full" />
          <div>
            <h1 className="text-2xl font-bold">Frida</h1>
            <p className="text-muted-foreground">Din personlige skoleassistent</p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Chat Section */}
          <Card className="flex flex-col h-[500px]">
            <CardHeader className="pb-3 border-b">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-gold" />
                <CardTitle className="text-lg">Chat med Frida</CardTitle>
              </div>
            </CardHeader>
            
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages.map((message, i) => (
                  <div
                    key={i}
                    className={cn(
                      'flex gap-3',
                      message.role === 'user' ? 'flex-row-reverse' : ''
                    )}
                  >
                    {message.role === 'user' ? (
                      <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0">
                        <User className="w-4 h-4" />
                      </div>
                    ) : (
                      <img src={fridaAvatar} alt="Frida" className="w-8 h-8 rounded-full flex-shrink-0" />
                    )}
                    <div
                      className={cn(
                        'max-w-[80%] rounded-2xl px-4 py-2.5',
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground rounded-tr-md'
                          : 'bg-muted rounded-tl-md'
                      )}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                ))}
                {isLoading && messages[messages.length - 1]?.role === 'user' && (
                  <div className="flex gap-3">
                    <img src={fridaAvatar} alt="Frida" className="w-8 h-8 rounded-full flex-shrink-0" />
                    <div className="bg-muted rounded-2xl rounded-tl-md px-4 py-2.5">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-foreground/30 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 bg-foreground/30 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 bg-foreground/30 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            <div className="p-4 border-t">
              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Skriv en melding til Frida..."
                  disabled={isLoading}
                  className="flex-1"
                />
                <Button onClick={() => sendMessage()} disabled={isLoading || !input.trim()}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
              <div className="text-xs text-muted-foreground mt-2 text-center space-y-1">
                <p>Frida hjelper kun med skolerelaterte spørsmål og gir aldri direkte svar på lekser</p>
                <p className="text-[10px] opacity-70">Frida er kunstig intelligens og kan ta feil</p>
              </div>
            </div>
          </Card>

          {/* FAQ Section - Horizontal below chat */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <HelpCircle className="w-4 h-4" />
                Ofte stilte spørsmål
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {FAQ_QUESTIONS.map((faq, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    className="h-auto py-2 px-4 text-sm"
                    onClick={() => sendMessage(faq.question)}
                    disabled={isLoading}
                  >
                    <span className="mr-2">{faq.icon}</span>
                    {faq.question}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
};

export default StudentFrida;
