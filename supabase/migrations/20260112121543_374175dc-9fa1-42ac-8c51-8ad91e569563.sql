-- Create app_role enum
CREATE TYPE public.app_role AS ENUM ('student', 'teacher', 'admin');

-- Create schools table
CREATE TABLE public.schools (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  school_id UUID REFERENCES public.schools(id),
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id),
  UNIQUE(email)
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create user_roles table (separate from profiles for security)
CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  UNIQUE(user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create classrooms table
CREATE TABLE public.classrooms (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  teacher_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.classrooms ENABLE ROW LEVEL SECURITY;

-- Create classroom_students junction table
CREATE TABLE public.classroom_students (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  classroom_id UUID NOT NULL REFERENCES public.classrooms(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(classroom_id, student_id)
);
ALTER TABLE public.classroom_students ENABLE ROW LEVEL SECURITY;

-- Create wallets table
CREATE TABLE public.wallets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  balance INTEGER NOT NULL DEFAULT 0,
  total_earned INTEGER NOT NULL DEFAULT 0,
  total_spent INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;

-- Create coin_transactions table
CREATE TABLE public.coin_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  wallet_id UUID NOT NULL REFERENCES public.wallets(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('earned', 'spent', 'adjustment')),
  description TEXT NOT NULL,
  category TEXT,
  awarded_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.coin_transactions ENABLE ROW LEVEL SECURITY;

-- Create rewards table
CREATE TABLE public.rewards (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  cost INTEGER NOT NULL,
  image_url TEXT,
  stock INTEGER,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;

-- Create redemption_requests table
CREATE TABLE public.redemption_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reward_id UUID NOT NULL REFERENCES public.rewards(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'delivered')),
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.redemption_requests ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Function to get user's school_id
CREATE OR REPLACE FUNCTION public.get_user_school_id(_user_id UUID)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT school_id FROM public.profiles WHERE user_id = _user_id
$$;

-- RLS Policies for schools
CREATE POLICY "Users can view their own school" ON public.schools
  FOR SELECT USING (
    id IN (SELECT school_id FROM public.profiles WHERE user_id = auth.uid())
  );

-- RLS Policies for profiles
CREATE POLICY "Users can view profiles in their school" ON public.profiles
  FOR SELECT USING (
    school_id = public.get_user_school_id(auth.uid())
  );

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (user_id = auth.uid());

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own roles" ON public.user_roles
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can view roles of users in their school" ON public.user_roles
  FOR SELECT USING (
    user_id IN (
      SELECT user_id FROM public.profiles 
      WHERE school_id = public.get_user_school_id(auth.uid())
    )
  );

-- RLS Policies for classrooms
CREATE POLICY "Users can view classrooms in their school" ON public.classrooms
  FOR SELECT USING (
    school_id = public.get_user_school_id(auth.uid())
  );

CREATE POLICY "Teachers can create classrooms" ON public.classrooms
  FOR INSERT WITH CHECK (
    public.has_role(auth.uid(), 'teacher') OR public.has_role(auth.uid(), 'admin')
  );

-- RLS Policies for classroom_students
CREATE POLICY "Users can view classroom students in their school" ON public.classroom_students
  FOR SELECT USING (
    classroom_id IN (
      SELECT id FROM public.classrooms 
      WHERE school_id = public.get_user_school_id(auth.uid())
    )
  );

-- RLS Policies for wallets
CREATE POLICY "Users can view their own wallet" ON public.wallets
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Teachers can view student wallets in their school" ON public.wallets
  FOR SELECT USING (
    public.has_role(auth.uid(), 'teacher') AND
    user_id IN (
      SELECT user_id FROM public.profiles 
      WHERE school_id = public.get_user_school_id(auth.uid())
    )
  );

CREATE POLICY "Admins can view all wallets in their school" ON public.wallets
  FOR SELECT USING (
    public.has_role(auth.uid(), 'admin') AND
    user_id IN (
      SELECT user_id FROM public.profiles 
      WHERE school_id = public.get_user_school_id(auth.uid())
    )
  );

-- RLS Policies for coin_transactions
CREATE POLICY "Users can view their own transactions" ON public.coin_transactions
  FOR SELECT USING (
    wallet_id IN (SELECT id FROM public.wallets WHERE user_id = auth.uid())
  );

CREATE POLICY "Teachers can view transactions in their school" ON public.coin_transactions
  FOR SELECT USING (
    public.has_role(auth.uid(), 'teacher') AND
    wallet_id IN (
      SELECT w.id FROM public.wallets w
      JOIN public.profiles p ON p.user_id = w.user_id
      WHERE p.school_id = public.get_user_school_id(auth.uid())
    )
  );

CREATE POLICY "Teachers can create transactions" ON public.coin_transactions
  FOR INSERT WITH CHECK (
    public.has_role(auth.uid(), 'teacher') OR public.has_role(auth.uid(), 'admin')
  );

-- RLS Policies for rewards
CREATE POLICY "Users can view active rewards in their school" ON public.rewards
  FOR SELECT USING (
    school_id = public.get_user_school_id(auth.uid()) AND is_active = true
  );

CREATE POLICY "Admins can manage rewards" ON public.rewards
  FOR ALL USING (
    public.has_role(auth.uid(), 'admin') AND
    school_id = public.get_user_school_id(auth.uid())
  );

-- RLS Policies for redemption_requests
CREATE POLICY "Students can view their own requests" ON public.redemption_requests
  FOR SELECT USING (student_id = auth.uid());

CREATE POLICY "Students can create requests" ON public.redemption_requests
  FOR INSERT WITH CHECK (student_id = auth.uid());

CREATE POLICY "Teachers can view requests in their school" ON public.redemption_requests
  FOR SELECT USING (
    (public.has_role(auth.uid(), 'teacher') OR public.has_role(auth.uid(), 'admin')) AND
    student_id IN (
      SELECT user_id FROM public.profiles 
      WHERE school_id = public.get_user_school_id(auth.uid())
    )
  );

CREATE POLICY "Teachers can update requests" ON public.redemption_requests
  FOR UPDATE USING (
    (public.has_role(auth.uid(), 'teacher') OR public.has_role(auth.uid(), 'admin')) AND
    student_id IN (
      SELECT user_id FROM public.profiles 
      WHERE school_id = public.get_user_school_id(auth.uid())
    )
  );

-- Function to award coins (used by teachers)
CREATE OR REPLACE FUNCTION public.award_coins(
  p_student_id UUID,
  p_amount INTEGER,
  p_description TEXT,
  p_category TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_wallet_id UUID;
  v_transaction_id UUID;
  v_teacher_school_id UUID;
  v_student_school_id UUID;
BEGIN
  -- Check if caller is teacher or admin
  IF NOT (public.has_role(auth.uid(), 'teacher') OR public.has_role(auth.uid(), 'admin')) THEN
    RAISE EXCEPTION 'Only teachers and admins can award coins';
  END IF;

  -- Get school IDs
  SELECT school_id INTO v_teacher_school_id FROM public.profiles WHERE user_id = auth.uid();
  SELECT school_id INTO v_student_school_id FROM public.profiles WHERE user_id = p_student_id;

  -- Check same school
  IF v_teacher_school_id != v_student_school_id THEN
    RAISE EXCEPTION 'Can only award coins to students in your school';
  END IF;

  -- Get or create wallet
  SELECT id INTO v_wallet_id FROM public.wallets WHERE user_id = p_student_id;
  IF v_wallet_id IS NULL THEN
    INSERT INTO public.wallets (user_id, balance, total_earned)
    VALUES (p_student_id, p_amount, p_amount)
    RETURNING id INTO v_wallet_id;
  ELSE
    UPDATE public.wallets
    SET balance = balance + p_amount,
        total_earned = total_earned + p_amount,
        updated_at = now()
    WHERE id = v_wallet_id;
  END IF;

  -- Create transaction
  INSERT INTO public.coin_transactions (wallet_id, amount, type, description, category, awarded_by)
  VALUES (v_wallet_id, p_amount, 'earned', p_description, p_category, auth.uid())
  RETURNING id INTO v_transaction_id;

  RETURN v_transaction_id;
END;
$$;

-- Trigger to create profile and wallet on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Create profile
  INSERT INTO public.profiles (user_id, name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'name', NEW.email),
    NEW.email
  );
  
  -- Create wallet
  INSERT INTO public.wallets (user_id, balance, total_earned, total_spent)
  VALUES (NEW.id, 0, 0, 0);
  
  -- Assign default role (student)
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, COALESCE((NEW.raw_user_meta_data ->> 'role')::app_role, 'student'));
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_wallets_updated_at
  BEFORE UPDATE ON public.wallets
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();