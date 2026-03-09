import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

interface CreateUserRequest {
  email?: string           // Optional - can be null if only username provided
  username?: string        // Optional - can be provided instead of email
  password: string
  name: string
  role: 'student' | 'teacher' | 'admin'
  schoolId?: string
}

// Super admin e-poster som kan opprette brukere på tvers av skoler
const SUPER_ADMIN_EMAILS = [
  'admin@skolecoin.no',
  'super@skolecoin.no',
  'sanderlarsen07@gmail.com',
]

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

    // Create admin client with service role key
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    // Create regular client for auth validation
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      console.log('No authorization header provided')
      return new Response(
        JSON.stringify({ error: 'Ikke autorisert' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseClient = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: authHeader } },
    })

    // Get the calling user
    const { data: { user: callingUser }, error: authError } = await supabaseClient.auth.getUser()
    
    if (authError || !callingUser) {
      console.log('Auth error:', authError)
      return new Response(
        JSON.stringify({ error: 'Ikke autorisert' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('Calling user:', callingUser.id, 'email:', callingUser.email)

    // Check if user is super admin
    const isSuperAdmin = callingUser.email && SUPER_ADMIN_EMAILS.includes(callingUser.email.toLowerCase())

    // Check if calling user is admin using has_role function
    const { data: isAdmin, error: roleCheckError } = await supabaseAdmin.rpc('has_role', {
      _user_id: callingUser.id,
      _role: 'admin'
    })

    if (roleCheckError) {
      console.log('Role check error:', roleCheckError)
      return new Response(
        JSON.stringify({ error: 'Kunne ikke verifisere rolle' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Allow super admins or regular admins
    if (!isAdmin && !isSuperAdmin) {
      console.log('User is not admin or super admin')
      return new Response(
        JSON.stringify({ error: 'Kun administratorer kan opprette brukere' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Parse request body
    const body: CreateUserRequest = await req.json()
    let { email, username, password, name, role, schoolId } = body

    // Handle email/username logic:
    // - If email contains @, it's an email
    // - If email doesn't contain @ (from CSV import), treat as username
    if (email && !email.includes('@')) {
      // email field actually contains a username
      username = email
      email = undefined
    }

    // If no username provided but we have email, generate username from email
    if (!username && email) {
      username = email.split('@')[0].toLowerCase()
    }

    // Check for username uniqueness
    if (username) {
      const { data: existingUser, error: checkError } = await supabaseAdmin
        .from('profiles')
        .select('id')
        .eq('username', username.toLowerCase())
        .maybeSingle()

      if (existingUser) {
        return new Response(
          JSON.stringify({ error: `Brukernavnet '${username}' er allerede i bruk` }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
    }

    // Validate input - must have username OR email
    if (!username && !email) {
      return new Response(
        JSON.stringify({ error: 'Må ha enten e-post eller brukernavn' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (!password || !name || !role) {
      return new Response(
        JSON.stringify({ error: 'Mangler påkrevde felt' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Validate role
    if (!['student', 'teacher', 'admin'].includes(role)) {
      return new Response(
        JSON.stringify({ error: 'Ugyldig rolle' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    let targetSchoolId: string

    if (isSuperAdmin) {
      // Super admins must specify a school ID
      if (!schoolId) {
        return new Response(
          JSON.stringify({ error: 'Skole-ID er påkrevd' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
      targetSchoolId = schoolId
      console.log('Super admin creating user for school:', targetSchoolId)
    } else {
      // Regular admins - get their school ID
      const { data: adminProfile, error: profileError } = await supabaseAdmin
        .from('profiles')
        .select('school_id')
        .eq('user_id', callingUser.id)
        .single()

      if (profileError || !adminProfile?.school_id) {
        console.log('Profile error:', profileError)
        return new Response(
          JSON.stringify({ error: 'Kunne ikke finne administratorens skole' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      const adminSchoolId = adminProfile.school_id

      // Use admin's school ID if not specified, or validate provided school ID
      targetSchoolId = schoolId || adminSchoolId

      // If a different school ID was provided, verify it matches admin's school
      if (schoolId && schoolId !== adminSchoolId) {
        return new Response(
          JSON.stringify({ error: 'Du kan kun opprette brukere i din egen skole' }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
    }

    console.log('Creating user with email:', email || 'none', 'username:', username, 'role:', role, 'school:', targetSchoolId)

    // For users without email, generate a fake email for Supabase Auth
    // Supabase requires an email, so we create a placeholder
    const authEmail = email || `${username}@skolecoin.local`

    // Create the user using admin API
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: authEmail,
      password,
      email_confirm: true, // Auto-confirm email
      user_metadata: {
        name,
        role,
        username,
      },
    })

    if (createError) {
      console.log('Create user error:', createError)
      return new Response(
        JSON.stringify({ error: createError.message }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (!newUser.user) {
      return new Response(
        JSON.stringify({ error: 'Kunne ikke opprette bruker' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('User created:', newUser.user.id)

    // Note: The handle_new_user trigger creates profile, wallet, and default 'student' role
    // We need to update both the profile with school_id, username AND the role to the requested role
    
    // Wait a moment for the trigger to complete
    await new Promise(resolve => setTimeout(resolve, 500))

    // Update profile with school_id and username
    // Also set email to null if it's a local placeholder
    const profileUpdate: { school_id: string; username?: string; email?: string } = { 
      school_id: targetSchoolId 
    }
    if (username) {
      profileUpdate.username = username.toLowerCase()
    }
    // Keep the real email or update with the placeholder for lookup
    if (email) {
      profileUpdate.email = email.toLowerCase()
    }

    const { error: updateProfileError } = await supabaseAdmin
      .from('profiles')
      .update(profileUpdate)
      .eq('user_id', newUser.user.id)

    if (updateProfileError) {
      console.log('Update profile error:', updateProfileError)
    }

    // Update user_roles with the correct role (trigger defaults to 'student')
    if (role !== 'student') {
      const { error: updateRoleError } = await supabaseAdmin
        .from('user_roles')
        .update({ role: role })
        .eq('user_id', newUser.user.id)

      if (updateRoleError) {
        console.log('Update role error:', updateRoleError)
      } else {
        console.log('Role updated to:', role)
      }
    }

    console.log('User setup complete')

    return new Response(
      JSON.stringify({
        success: true,
        user: {
          id: newUser.user.id,
          email: newUser.user.email,
          name,
          role,
          schoolId: targetSchoolId,
        },
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({ error: 'En uventet feil oppstod' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
