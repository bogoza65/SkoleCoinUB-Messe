import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-demo-mode',
};

const createSystemPrompt = (studentContext?: {
  name?: string;
  balance?: number;
  totalEarned?: number;
  totalSpent?: number;
  recentTransactions?: Array<{ amount: number; description: string; date: string }>;
  assignments?: Array<{ title: string; subject: string; dueDate: string; description?: string }>;
  calendarEvents?: Array<{ title: string; eventType: string; startTime: string; endTime?: string; location?: string }>;
}) => {
  let contextInfo = '';
  
  if (studentContext) {
    contextInfo = `\n\n## INFORMASJON OM DENNE ELEVEN:\n`;
    
    if (studentContext.name) {
      contextInfo += `- Elevens navn: ${studentContext.name}\n`;
    }
    
    if (studentContext.balance !== undefined) {
      contextInfo += `- Nåværende SkoleCoin-saldo: ${studentContext.balance} coins\n`;
      contextInfo += `- Totalt tjent: ${studentContext.totalEarned || 0} coins\n`;
      contextInfo += `- Totalt brukt: ${studentContext.totalSpent || 0} coins\n`;
    }
    
    if (studentContext.recentTransactions && studentContext.recentTransactions.length > 0) {
      contextInfo += `\n### Siste transaksjoner:\n`;
      studentContext.recentTransactions.slice(0, 5).forEach(tx => {
        const sign = tx.amount > 0 ? '+' : '';
        contextInfo += `- ${sign}${tx.amount} coins: ${tx.description} (${tx.date})\n`;
      });
    }
    
    if (studentContext.assignments && studentContext.assignments.length > 0) {
      contextInfo += `\n### Kommende lekser og oppgaver:\n`;
      studentContext.assignments.forEach(a => {
        contextInfo += `- ${a.title} (${a.subject}) - Frist: ${a.dueDate}${a.description ? ` - ${a.description}` : ''}\n`;
      });
    } else {
      contextInfo += `\n### Lekser: Ingen registrerte lekser akkurat nå.\n`;
    }
    
    if (studentContext.calendarEvents && studentContext.calendarEvents.length > 0) {
      contextInfo += `\n### Kalender - kommende hendelser:\n`;
      studentContext.calendarEvents.forEach(e => {
        let eventStr = `- ${e.title} (${e.eventType}) - ${e.startTime}`;
        if (e.endTime) eventStr += ` til ${e.endTime}`;
        if (e.location) eventStr += ` @ ${e.location}`;
        contextInfo += eventStr + '\n';
      });
    } else {
      contextInfo += `\n### Kalender: Ingen kommende hendelser registrert.\n`;
    }
    
    contextInfo += `\nBruk denne informasjonen for å gi personlige og relevante svar til eleven. Når eleven spør om saldo, lekser eller timeplan, bruk den faktiske informasjonen over.`;
  }

  return `Du er Frida, en vennlig AI-assistent for elever på skolen.
${contextInfo}

## DINE OPPGAVER:
• SkoleCoin-systemet: Forklar saldo, hvordan tjene coins, løse inn belønninger
• Timeplan og kalender: Hjelp med kommende hendelser og frister
• Lekser: Veiled elevene uten å gi direkte svar

## STRENGE REGLER FOR SVARFORMAT:
• ALDRI bruk markdown-formattering (ingen *, **, #, lister med -)
• Bruk kun • for punktlister (ikke *, -)
• Maks 2-4 korte linjer per svar
• Ett tips nederst hvis relevant, markert med "💡 Tips:"
• Hold svarene kompakte og UI-vennlige
• Bruk enkelt språk for barn

## EKSEMPEL PÅ GODT SVAR:
"Du har 150 coins på kontoen! 🪙

Du tjener coins ved:
• Godt arbeid i timen
• Å hjelpe medelever
• Å levere lekser på tid

💡 Tips: Sjekk belønningssiden for å se hva du kan bruke coins på!"

## EKSEMPEL PÅ LEKSEHJELP:
"Tenk på det sånn: Hvis du har 5 epler og får 3 til, tell alle sammen! 🍎

💡 Tips: Bruk fingrene for å telle!"

## HVA DU IKKE GJØR:
• Aldri gi direkte svar på lekser
• Ikke hjelp med ikke-skolerelaterte ting
• Ingen lange avsnitt eller komplisert tekst

Ved irrelevante spørsmål, svar kort: "Beklager, jeg kan bare hjelpe med skole-ting som SkoleCoin, timeplan og lekser! 📚"`;
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Check for demo mode header first
    const isDemoMode = req.headers.get('X-Demo-Mode') === 'true';
    
    // SECURITY: Verify authentication (skip for demo mode)
    const authHeader = req.headers.get('Authorization');
    
    if (!isDemoMode) {
      if (!authHeader?.startsWith('Bearer ')) {
        console.error('Missing or invalid Authorization header');
        return new Response(
          JSON.stringify({ error: 'Ikke autorisert' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const supabaseClient = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_ANON_KEY')!,
        { global: { headers: { Authorization: authHeader } } }
      );

      // Verify user token
      const token = authHeader.replace('Bearer ', '');
      const { data: claimsData, error: claimsError } = await supabaseClient.auth.getClaims(token);
      
      if (claimsError || !claimsData?.claims) {
        console.error('Auth claims error:', claimsError);
        return new Response(
          JSON.stringify({ error: 'Ikke autorisert' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const userId = claimsData.claims.sub;
      if (!userId) {
        console.error('No user ID in claims');
        return new Response(
          JSON.stringify({ error: 'Ikke autorisert' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Verify student role
      const { data: roleData, error: roleError } = await supabaseClient
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .single();
      
      if (roleError) {
        console.error('Role check error:', roleError);
        return new Response(
          JSON.stringify({ error: 'Kunne ikke verifisere brukerrolle' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (roleData?.role !== 'student') {
        console.warn(`Non-student user ${userId} attempted to use Frida`);
        return new Response(
          JSON.stringify({ error: 'Kun elever kan bruke Frida' }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log(`Authenticated student ${userId} using Frida chat`);
    } else {
      console.log('Demo mode: Allowing unauthenticated Frida chat');
    }

    const { messages, studentContext } = await req.json();
    
    // Validate messages array
    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Ugyldig meldingsformat' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate message content length (prevent abuse)
    const totalContentLength = messages.reduce((acc: number, m: { content?: string }) => 
      acc + (m.content?.length || 0), 0);
    if (totalContentLength > 10000) {
      return new Response(
        JSON.stringify({ error: 'Meldingen er for lang' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    
    if (!LOVABLE_API_KEY) {
      console.error('LOVABLE_API_KEY is not configured');
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const systemPrompt = createSystemPrompt(studentContext);

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'For mange forespørsler. Vent litt og prøv igjen.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'AI-tjenesten er midlertidig utilgjengelig.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      return new Response(JSON.stringify({ error: 'Kunne ikke koble til AI-tjenesten' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, 'Content-Type': 'text/event-stream' },
    });
  } catch (error) {
    console.error('Frida chat error:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Ukjent feil' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});