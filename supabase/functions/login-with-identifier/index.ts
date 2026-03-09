import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface LoginRequest {
  identifier: string
  password: string
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    const { identifier, password }: LoginRequest = await req.json()

    if (!identifier || !password) {
      return new Response(
        JSON.stringify({ error: 'Mangler e-post/brukernavn eller passord' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Determine if identifier is email or username
    const isEmail = identifier.includes('@')
    
    let email: string | null = null

    if (isEmail) {
      // Direct email login
      email = identifier.toLowerCase()
    } else {
      // Lookup email by username using the helper function
      const { data: userData, error: lookupError } = await supabaseAdmin
        .rpc('get_user_by_identifier', { identifier: identifier.toLowerCase() })

      if (lookupError) {
        console.error('Lookup error:', lookupError)
        return new Response(
          JSON.stringify({ error: 'Feil e-post/brukernavn eller passord' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      if (!userData || userData.length === 0) {
        return new Response(
          JSON.stringify({ error: 'Feil e-post/brukernavn eller passord' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      email = userData[0].email
    }

    if (!email) {
      return new Response(
        JSON.stringify({ error: 'Feil e-post/brukernavn eller passord' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Now authenticate with Supabase Auth using the found email
    // We create a temporary client with anon key for proper auth flow
    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    const { data: authData, error: authError } = await supabaseAuth.auth.signInWithPassword({
      email,
      password,
    })

    if (authError) {
      console.error('Auth error:', authError)
      return new Response(
        JSON.stringify({ error: 'Feil e-post/brukernavn eller passord' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Return session data
    return new Response(
      JSON.stringify({
        session: authData.session,
        user: authData.user,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Login error:', error)
    return new Response(
      JSON.stringify({ error: 'En feil oppstod under innlogging' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
