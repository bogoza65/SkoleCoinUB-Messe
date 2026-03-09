import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

const SUPER_ADMIN_EMAILS = [
  'admin@skolecoin.no',
  'super@skolecoin.no',
  'sanderlarsen07@gmail.com',
]

function jsonResponse(body: Record<string, unknown>, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return jsonResponse({ error: 'Ingen autorisasjonstoken funnet' }, 401)
    }

    const supabaseUser = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false },
    })

    const { data: { user: caller }, error: authError } = await supabaseUser.auth.getUser()
    if (authError || !caller) {
      return jsonResponse({ error: 'Ugyldig bruker' }, 401)
    }

    const { userId } = await req.json()

    if (!userId) {
      return jsonResponse({ error: 'userId er påkrevd' }, 400)
    }

    if (userId === caller.id) {
      return jsonResponse({ error: 'Du kan ikke slette din egen konto' }, 400)
    }

    const isSuperAdmin = caller.email && SUPER_ADMIN_EMAILS.includes(caller.email.toLowerCase())

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    // Super admins skip role and school checks
    if (!isSuperAdmin) {
      const { data: callerRole } = await supabaseUser
        .from('user_roles')
        .select('role')
        .eq('user_id', caller.id)
        .single()

      if (!callerRole || callerRole.role !== 'admin') {
        return jsonResponse({ error: 'Kun administratorer kan slette brukere' }, 403)
      }

      const { data: callerProfile } = await supabaseAdmin
        .from('profiles')
        .select('school_id')
        .eq('user_id', caller.id)
        .single()

      const { data: targetProfile } = await supabaseAdmin
        .from('profiles')
        .select('school_id')
        .eq('user_id', userId)
        .single()

      if (!targetProfile || targetProfile.school_id !== callerProfile?.school_id) {
        return jsonResponse({ error: 'Brukeren finnes ikke eller tilhører en annen skole' }, 403)
      }
    }

    console.log('Cleaning up FK references for user:', userId)

    // Null out nullable FK fields, delete rows with NOT NULL FK fields
    const cleanupOps = [
      // Nullable FKs — set to null
      supabaseAdmin.from('classrooms').update({ teacher_id: null }).eq('teacher_id', userId),
      supabaseAdmin.from('coin_transactions').update({ awarded_by: null }).eq('awarded_by', userId),
      supabaseAdmin.from('classroom_transactions').update({ awarded_by: null }).eq('awarded_by', userId),
      supabaseAdmin.from('redemption_requests').update({ reviewed_by: null }).eq('reviewed_by', userId),
      supabaseAdmin.from('redemption_requests').update({ used_by: null }).eq('used_by', userId),
      // NOT NULL FKs — delete related rows
      supabaseAdmin.from('calendar_events').delete().eq('created_by', userId),
      supabaseAdmin.from('classroom_redemptions').delete().eq('redeemed_by', userId),
      supabaseAdmin.from('assignments').delete().eq('created_by', userId),
      supabaseAdmin.from('classroom_rewards').delete().eq('created_by', userId),
      // Owned data — delete
      supabaseAdmin.from('notifications').delete().eq('user_id', userId),
      supabaseAdmin.from('classroom_students').delete().eq('student_id', userId),
      supabaseAdmin.from('audit_logs').delete().eq('actor_id', userId),
    ]

    const results = await Promise.allSettled(cleanupOps)
    const failures = results.filter(r => r.status === 'rejected')
    if (failures.length > 0) {
      console.error('Some cleanup operations failed:', failures)
    }

    console.log('Deleting user:', userId, 'by:', caller.email, isSuperAdmin ? '(super admin)' : '(admin)')

    const { error } = await supabaseAdmin.auth.admin.deleteUser(userId)

    if (error) {
      console.error('Delete user error:', error)
      return jsonResponse({ error: `Kunne ikke slette bruker: ${error.message}` }, 400)
    }

    console.log('User deleted successfully')
    return jsonResponse({ success: true, message: 'Bruker slettet' }, 200)
  } catch (error) {
    console.error('Unexpected error:', error)
    const msg = error instanceof Error ? error.message : 'En uventet feil oppstod'
    return jsonResponse({ error: msg }, 500)
  }
})
