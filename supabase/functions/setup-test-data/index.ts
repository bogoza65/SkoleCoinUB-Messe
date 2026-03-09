import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const TEST_SCHOOL_ID = '00000000-0000-0000-0000-000000000001'
const TEST_PASSWORD = 'test123456'

const TEST_USERS = [
  { email: 'admin@test.no', name: 'Test Admin', role: 'admin' },
  { email: 'laerer@test.no', name: 'Test Lærer', role: 'teacher' },
  { email: 'elev@test.no', name: 'Test Elev', role: 'student' },
]

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    console.log('Starting test data setup...')

    // Create test school if it doesn't exist
    const { error: schoolError } = await supabaseAdmin
      .from('schools')
      .upsert({
        id: TEST_SCHOOL_ID,
        name: 'Testskolen',
        address: 'Testveien 1, 0001 Oslo',
      }, { onConflict: 'id' })

    if (schoolError) {
      console.log('School upsert error:', schoolError)
    } else {
      console.log('Test school created/updated')
    }

    const createdUsers = []

    for (const testUser of TEST_USERS) {
      console.log(`Processing user: ${testUser.email}`)

      // Check if user already exists
      const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers()
      const existingUser = existingUsers?.users?.find(u => u.email === testUser.email)

      let userId: string

      if (existingUser) {
        console.log(`User ${testUser.email} already exists`)
        userId = existingUser.id
        
        // Update password to ensure it's known
        await supabaseAdmin.auth.admin.updateUserById(userId, {
          password: TEST_PASSWORD,
        })
      } else {
        // Create new user
        const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
          email: testUser.email,
          password: TEST_PASSWORD,
          email_confirm: true,
          user_metadata: {
            name: testUser.name,
            role: testUser.role,
          },
        })

        if (createError) {
          console.log(`Error creating user ${testUser.email}:`, createError)
          continue
        }

        userId = newUser.user!.id
        console.log(`Created user ${testUser.email} with id ${userId}`)
      }

      // Ensure profile exists with correct school_id
      const { data: existingProfile } = await supabaseAdmin
        .from('profiles')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle()

      if (!existingProfile) {
        // Create profile
        const { error: profileError } = await supabaseAdmin
          .from('profiles')
          .insert({
            user_id: userId,
            email: testUser.email,
            name: testUser.name,
            school_id: TEST_SCHOOL_ID,
          })

        if (profileError) {
          console.log(`Profile create error for ${testUser.email}:`, profileError)
        }
      } else {
        // Update profile with school_id
        const { error: updateError } = await supabaseAdmin
          .from('profiles')
          .update({ school_id: TEST_SCHOOL_ID })
          .eq('user_id', userId)

        if (updateError) {
          console.log(`Profile update error for ${testUser.email}:`, updateError)
        }
      }

      // Ensure role exists
      const { data: existingRole } = await supabaseAdmin
        .from('user_roles')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle()

      if (!existingRole) {
        const { error: roleError } = await supabaseAdmin
          .from('user_roles')
          .insert({
            user_id: userId,
            role: testUser.role,
          })

        if (roleError) {
          console.log(`Role create error for ${testUser.email}:`, roleError)
        }
      }

      // Ensure wallet exists for students
      if (testUser.role === 'student') {
        const { data: existingWallet } = await supabaseAdmin
          .from('wallets')
          .select('id')
          .eq('user_id', userId)
          .maybeSingle()

        if (!existingWallet) {
          const { error: walletError } = await supabaseAdmin
            .from('wallets')
            .insert({
              user_id: userId,
              balance: 150,
              total_earned: 250,
              total_spent: 100,
            })

          if (walletError) {
            console.log(`Wallet create error for ${testUser.email}:`, walletError)
          }
        }
      }

      createdUsers.push({
        email: testUser.email,
        password: TEST_PASSWORD,
        name: testUser.name,
        role: testUser.role,
      })
    }

    // Create a test classroom
    const { data: existingClassroom } = await supabaseAdmin
      .from('classrooms')
      .select('id, class_code')
      .eq('school_id', TEST_SCHOOL_ID)
      .maybeSingle()

    let classroomCode = existingClassroom?.class_code

    if (!existingClassroom) {
      const { data: newClassroom, error: classroomError } = await supabaseAdmin
        .from('classrooms')
        .insert({
          name: '10A',
          school_id: TEST_SCHOOL_ID,
        })
        .select('class_code')
        .single()

      if (classroomError) {
        console.log('Classroom create error:', classroomError)
      } else {
        classroomCode = newClassroom.class_code
        console.log('Created test classroom with code:', classroomCode)
      }
    }

    // Create test rewards
    const testRewards = [
      { name: 'Ekstra friminutt', description: '15 minutter ekstra pause', cost: 50, stock: 10 },
      { name: 'Leksefri dag', description: 'En dag uten lekser', cost: 100, stock: 5 },
      { name: 'Velg egen plass', description: 'Velg hvor du vil sitte en dag', cost: 30, stock: null },
      { name: 'Klassefilm', description: 'Bidra til å velge klassefilm', cost: 200, stock: 1 },
    ]

    for (const reward of testRewards) {
      const { error: rewardError } = await supabaseAdmin
        .from('rewards')
        .upsert({
          ...reward,
          school_id: TEST_SCHOOL_ID,
          is_active: true,
        }, { onConflict: 'id', ignoreDuplicates: false })
      
      // If upsert fails, try insert
      if (rewardError) {
        await supabaseAdmin.from('rewards').insert({
          ...reward,
          school_id: TEST_SCHOOL_ID,
          is_active: true,
        })
      }
    }

    console.log('Test data setup complete!')

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Testdata opprettet!',
        users: createdUsers,
        classroomCode,
        school: {
          id: TEST_SCHOOL_ID,
          name: 'Testskolen',
        },
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({ error: 'En uventet feil oppstod', details: String(error) }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
