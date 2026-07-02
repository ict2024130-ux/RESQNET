CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  district TEXT,
  language TEXT DEFAULT 'en',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE IF NOT EXISTS incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL,
  severity TEXT NOT NULL,
  district TEXT,
  latitude NUMERIC,
  longitude NUMERIC,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE IF NOT EXISTS resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  quantity NUMERIC DEFAULT 0,
  unit TEXT DEFAULT 'units',
  location TEXT,
  district TEXT,
  contact_name TEXT,
  contact_phone TEXT,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE IF NOT EXISTS donations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_name TEXT,
  amount NUMERIC NOT NULL,
  currency TEXT DEFAULT 'LKR',
  message TEXT,
  is_anonymous BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE donations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_delete_own" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = id);

CREATE POLICY "incidents_select_all" ON incidents FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "incidents_insert_own" ON incidents FOR INSERT
  TO authenticated WITH CHECK (true);
CREATE POLICY "incidents_update_own" ON incidents FOR UPDATE
  TO authenticated USING (true);
CREATE POLICY "incidents_delete_own" ON incidents FOR DELETE
  TO authenticated USING (true);

CREATE POLICY "resources_select_all" ON resources FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "resources_insert_own" ON resources FOR INSERT
  TO authenticated WITH CHECK (true);
CREATE POLICY "resources_update_own" ON resources FOR UPDATE
  TO authenticated USING (true);
CREATE POLICY "resources_delete_own" ON resources FOR DELETE
  TO authenticated USING (true);

CREATE POLICY "donations_select_all" ON donations FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "donations_insert_own" ON donations FOR INSERT
  TO authenticated WITH CHECK (true);
CREATE POLICY "donations_update_own" ON donations FOR UPDATE
  TO authenticated USING (true);
CREATE POLICY "donations_delete_own" ON donations FOR DELETE
  TO authenticated USING (true);
