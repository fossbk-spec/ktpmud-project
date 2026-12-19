-- ĐỢT 1: chạy toàn bộ file này trong Supabase -> SQL Editor -> Run
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text unique,
  email text,
  role text not null default 'customer' check (role in ('customer','subadmin','admin')),
  points int not null default 0,
  created_at timestamptz default now()
);
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  name text not null, phone text not null,
  service text not null, appt_date date not null, appt_time text not null, note text,
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled','completed')),
  amount bigint, points_awarded int not null default 0,
  created_at timestamptz default now()
);

-- Tự tạo hồ sơ khi có tài khoản mới (lấy họ tên, sđt từ form đăng ký)
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, full_name, phone, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), nullif(new.raw_user_meta_data->>'phone',''), new.email);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create function public.is_staff() returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role in ('admin','subadmin')) $$;

-- Đăng nhập bằng số điện thoại: tìm email tương ứng
create function public.email_for_login(p text) returns text language sql stable security definer set search_path = public as $$
  select email from public.profiles where phone = p limit 1 $$;
grant execute on function public.email_for_login(text) to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.appointments enable row level security;

create policy "profile: xem của mình hoặc staff" on public.profiles for select using (id = auth.uid() or public.is_staff());
revoke update on public.profiles from anon, authenticated;
grant update (full_name) on public.profiles to authenticated;
create policy "profile: sửa tên của mình" on public.profiles for update using (id = auth.uid());

-- Khách vãng lai hoặc thành viên đều đặt lịch được, nhưng không tự đặt trạng thái/điểm
create policy "lịch: ai cũng đặt được" on public.appointments for insert to anon, authenticated
  with check (status = 'pending' and amount is null and points_awarded = 0 and (user_id is null or user_id = auth.uid()));
create policy "lịch: xem của mình hoặc staff" on public.appointments for select to authenticated using (user_id = auth.uid() or public.is_staff());
revoke update on public.appointments from anon, authenticated;
grant update (service, appt_date, appt_time, note) on public.appointments to authenticated;
create policy "lịch: sửa lịch của mình" on public.appointments for update to authenticated
  using (user_id = auth.uid() and status in ('pending','confirmed')) with check (user_id = auth.uid());

create function public.cancel_appointment(aid uuid) returns void language sql security definer set search_path = public as $$
  update public.appointments set status = 'cancelled'
  where id = aid and status in ('pending','confirmed') and (user_id = auth.uid() or public.is_staff()) $$;
grant execute on function public.cancel_appointment(uuid) to authenticated;

-- SAU KHI tạo user admin trong Authentication -> Users, sửa email rồi chạy dòng này:
-- update public.profiles set role = 'admin' where email = 'EMAIL_ADMIN@example.com';
