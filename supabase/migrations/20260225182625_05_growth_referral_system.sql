-- Growth & Referral System
-- Creates infrastructure for viral growth, referral tracking, university ambassadors, and analytics

-- User profiles table (extended user information)
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  university TEXT,
  faculty TEXT,
  referral_code TEXT UNIQUE NOT NULL,
  last_login TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- User referrals tracking
CREATE TABLE IF NOT EXISTS user_referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  referee_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  referral_code TEXT NOT NULL,
  status TEXT CHECK (status IN ('pending', 'completed', 'rewarded')) DEFAULT 'pending',
  reward_type TEXT,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Referral rewards tracking
CREATE TABLE IF NOT EXISTS referral_rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  reward_type TEXT NOT NULL,
  quantity INTEGER DEFAULT 1,
  expires_at TIMESTAMPTZ,
  redeemed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- University ambassadors
CREATE TABLE IF NOT EXISTS ambassadors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  university TEXT NOT NULL,
  faculty TEXT,
  student_id TEXT,
  status TEXT CHECK (status IN ('pending', 'active', 'inactive')) DEFAULT 'pending',
  total_referrals INTEGER DEFAULT 0,
  commission_earned DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Viral shares tracking
CREATE TABLE IF NOT EXISTS viral_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  share_type TEXT CHECK (share_type IN ('whatsapp', 'instagram', 'tiktok', 'facebook', 'other')),
  share_url TEXT,
  clicks INTEGER DEFAULT 0,
  conversions INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- University leaderboard stats
CREATE TABLE IF NOT EXISTS university_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  university TEXT UNIQUE NOT NULL,
  total_users INTEGER DEFAULT 0,
  active_users INTEGER DEFAULT 0,
  ranking INTEGER,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_referral_code ON user_profiles(referral_code);
CREATE INDEX IF NOT EXISTS idx_user_referrals_referrer ON user_referrals(referrer_id);
CREATE INDEX IF NOT EXISTS idx_user_referrals_referee ON user_referrals(referee_id);
CREATE INDEX IF NOT EXISTS idx_user_referrals_code ON user_referrals(referral_code);
CREATE INDEX IF NOT EXISTS idx_referral_rewards_user ON referral_rewards(user_id);
CREATE INDEX IF NOT EXISTS idx_ambassadors_user ON ambassadors(user_id);
CREATE INDEX IF NOT EXISTS idx_viral_shares_user ON viral_shares(user_id);
CREATE INDEX IF NOT EXISTS idx_university_stats_ranking ON university_stats(ranking);

-- Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE referral_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambassadors ENABLE ROW LEVEL SECURITY;
ALTER TABLE viral_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE university_stats ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_profiles
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for user_referrals
CREATE POLICY "Users can view own referrals"
  ON user_referrals FOR SELECT
  TO authenticated
  USING (auth.uid() = referrer_id OR auth.uid() = referee_id);

CREATE POLICY "Users can create referrals"
  ON user_referrals FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = referrer_id);

-- RLS Policies for referral_rewards
CREATE POLICY "Users can view own rewards"
  ON referral_rewards FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own rewards"
  ON referral_rewards FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for ambassadors
CREATE POLICY "Ambassadors can view own data"
  ON ambassadors FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Ambassadors can update own data"
  ON ambassadors FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for viral_shares
CREATE POLICY "Users can view own shares"
  ON viral_shares FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create shares"
  ON viral_shares FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own shares"
  ON viral_shares FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for university_stats (public read for leaderboard)
CREATE POLICY "Anyone can view university stats"
  ON university_stats FOR SELECT
  TO authenticated
  USING (true);

-- Function to generate unique referral code
CREATE OR REPLACE FUNCTION generate_referral_code()
RETURNS TEXT AS $$
DECLARE
  code TEXT;
  exists BOOLEAN;
BEGIN
  LOOP
    code := UPPER(substring(md5(random()::text) from 1 for 8));
    SELECT EXISTS(SELECT 1 FROM user_profiles WHERE referral_code = code) INTO exists;
    EXIT WHEN NOT exists;
  END LOOP;
  RETURN code;
END;
$$ LANGUAGE plpgsql;

-- Function to auto-create user profile on signup
CREATE OR REPLACE FUNCTION create_user_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_profiles (user_id, referral_code)
  VALUES (NEW.id, generate_referral_code());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to create profile on new user
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_user_profile();

-- Function to update university stats
CREATE OR REPLACE FUNCTION update_university_stats()
RETURNS void AS $$
BEGIN
  TRUNCATE university_stats;
  
  INSERT INTO university_stats (university, total_users, active_users, ranking)
  SELECT
    university,
    COUNT(*) as total_users,
    COUNT(CASE WHEN last_login > NOW() - INTERVAL '7 days' THEN 1 END) as active_users,
    ROW_NUMBER() OVER (ORDER BY COUNT(*) DESC) as ranking
  FROM user_profiles
  WHERE university IS NOT NULL
  GROUP BY university;
END;
$$ LANGUAGE plpgsql;

-- Function to process referral completion
CREATE OR REPLACE FUNCTION complete_referral(p_referee_id UUID)
RETURNS void AS $$
DECLARE
  v_referrer_id UUID;
  v_referral_id UUID;
BEGIN
  SELECT referrer_id, id INTO v_referrer_id, v_referral_id
  FROM user_referrals
  WHERE referee_id = p_referee_id AND status = 'pending'
  LIMIT 1;
  
  IF v_referrer_id IS NOT NULL THEN
    UPDATE user_referrals
    SET status = 'completed', completed_at = NOW()
    WHERE id = v_referral_id;
    
    INSERT INTO referral_rewards (user_id, reward_type, quantity, expires_at)
    VALUES
      (v_referrer_id, 'extra_documents', 2, NOW() + INTERVAL '30 days'),
      (p_referee_id, 'extra_documents', 2, NOW() + INTERVAL '30 days');
    
    UPDATE ambassadors
    SET total_referrals = total_referrals + 1
    WHERE user_id = v_referrer_id;
  END IF;
END;
$$ LANGUAGE plpgsql;
