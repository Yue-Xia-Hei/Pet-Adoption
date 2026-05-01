-- ==========================================
-- 1. 创建公共表与枚举类型
-- ==========================================

-- 创建应用状态类型
CREATE TYPE application_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE pet_status AS ENUM ('available', 'adopted', 'processing');

-- ==========================================
-- 2. 数据表创建
-- ==========================================

-- 1) 扩展用户表 (基于Supabase自带的auth.users可做扩展)
-- 这里建立一个 public.users 表来存放系统补充属性
CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    avatar_url TEXT,
    rescued_count INTEGER DEFAULT 0,
    role TEXT DEFAULT 'user',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2) 宠物表
CREATE TABLE public.pets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('dog', 'cat', 'other')),
    breed TEXT,
    age_text TEXT,               -- 如 "2 岁", "8个月"
    gender TEXT,                 -- 如 "公", "母"
    weight_text TEXT,            -- 如 "24 kg"
    location TEXT,               -- 如 "上海市 · 静安区"
    characteristics TEXT[],      -- 性格特征如 ['活泼', '已接种', '粘人']
    health_status JSONB,         -- 健康管理 (如: {"vaccinated": true, "dewormed": true, "last_checkup": "2024-01-15"})
    story TEXT,                  -- 领养故事/详情
    image_url TEXT,
    status pet_status DEFAULT 'available',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3) 宠物收藏表
CREATE TABLE public.pet_favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    pet_id UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, pet_id)
);

-- 4) 领养申请表
CREATE TABLE public.applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    pet_id UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
    applicant_name TEXT NOT NULL,
    contact_info TEXT NOT NULL,
    motivation TEXT NOT NULL,
    living_environment TEXT NOT NULL,
    environment_images TEXT[],
    agreement_signed BOOLEAN NOT NULL DEFAULT FALSE,
    status application_status DEFAULT 'pending',
    rejection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 3. Row Level Security (RLS) 配置
-- ==========================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pet_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- users: 每个用户能读所有别的用户信息（如需公开），但只能更新自己的
CREATE POLICY "Public profiles are viewable by everyone."
  ON public.users FOR SELECT
  USING ( true );

CREATE POLICY "Users can insert their own profile."
  ON public.users FOR INSERT
  WITH CHECK ( auth.uid() = id );

CREATE POLICY "Users can update own profile."
  ON public.users FOR UPDATE
  USING ( auth.uid() = id );

-- pets: 所有人可读，仅有管理员可写
CREATE POLICY "Pets are viewable by everyone."
  ON public.pets FOR SELECT
  USING ( true );

-- pet_favorites: 只能读写自己的收藏
CREATE POLICY "Users can manage their own favorites."
  ON public.pet_favorites FOR ALL
  USING ( auth.uid() = user_id );

CREATE POLICY "Users can View their own favorites."
  ON public.pet_favorites FOR SELECT
  USING ( auth.uid() = user_id );

-- applications: 用户只能查看与创建自己的申请，管理员可审核(略去复杂角色策略以便快速启动)
CREATE POLICY "Users can view own applications"
  ON public.applications FOR SELECT
  USING ( auth.uid() = user_id );

CREATE POLICY "Users can create applications"
  ON public.applications FOR INSERT
  WITH CHECK ( auth.uid() = user_id );

-- ==========================================
-- 4. 初始化示例数据 (可选)
-- ==========================================
-- INSERT INTO auth.users (id, email) VALUES ('00000000-0000-0000-0000-000000000001', 'test@test.com');
-- INSERT INTO public.pets (name, type, breed, age_text, gender, weight_text, location, characteristics, image_url)
-- VALUES ('布丁', 'dog', '金毛寻回犬', '2 岁', '公', '24 kg', '上海', ARRAY['温顺亲人', '活力十足'], 'https://lh3.googleusercontent.com/...');




-- 1. 向受保护的 auth.users 身份验证表中插入一条示例记录
-- 这会创建一个邮箱为 test@test.com，密码为 password123 的可登录账号
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  recovery_sent_at,
  last_sign_in_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  '00000000-0000-0000-0000-000000000001', 
  'authenticated',
  'authenticated',
  'test@test.com',
  crypt('password123', gen_salt('bf')), -- 这里的密码会被强加密
  current_timestamp,
  current_timestamp,
  current_timestamp,
  '{"provider":"email","providers":["email"]}',
  '{}',
  current_timestamp,
  current_timestamp,
  '',
  '',
  '',
  ''
);

-- 2. 同步向业务数据表 public.users 中插入该用户的档案记录
INSERT INTO public.users (id, full_name, avatar_url, rescued_count, role) 
VALUES (
  '00000000-0000-0000-0000-000000000001', 
  '林小木', 
  'https://lh3.googleusercontent.com/...', 
  3, 
  'user'
);
