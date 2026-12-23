-- ĐỢT 3: chạy trong Supabase -> SQL Editor (sau setup.sql và phase2.sql)
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin') $$;

-- Xác nhận lịch hẹn (admin và phó quản trị)
create or replace function public.confirm_appointment(aid uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_staff() then raise exception 'Không có quyền'; end if;
  update public.appointments set status = 'confirmed' where id = aid and status = 'pending';
end $$;

-- Đánh dấu "đã dùng dịch vụ" và tự cộng điểm cho thành viên:
-- 10 điểm, hóa đơn trên 5.000.000đ được 30 điểm (khớp POINTS trong src/config.js)
create or replace function public.complete_appointment(aid uuid, p_amount bigint default null) returns int language plpgsql security definer set search_path = public as $$
declare uid uuid; pts int;
begin
  if not public.is_staff() then raise exception 'Không có quyền'; end if;
  pts := case when coalesce(p_amount, 0) > 5000000 then 30 else 10 end;
  update public.appointments set status = 'completed', amount = p_amount, points_awarded = pts
    where id = aid and status in ('pending','confirmed') returning user_id into uid;
  if not found then raise exception 'Lịch này không thể hoàn tất'; end if;
  if uid is not null then update public.profiles set points = points + pts where id = uid; end if;
  return pts;
end $$;

-- Cấp hoặc gỡ quyền phó quản trị bằng email / số điện thoại (chỉ admin chính)
create or replace function public.set_staff_role(p_contact text, p_role text) returns text language plpgsql security definer set search_path = public as $$
declare tid uuid; trole text;
begin
  if not public.is_admin() then raise exception 'Chỉ quản trị viên mới được cấp quyền'; end if;
  if p_role not in ('subadmin','customer') then raise exception 'Quyền không hợp lệ'; end if;
  select id, role into tid, trole from public.profiles
    where lower(email) = lower(trim(p_contact)) or phone = regexp_replace(trim(p_contact), '^\+84', '0') limit 1;
  if tid is null then raise exception 'Không tìm thấy tài khoản này'; end if;
  if trole = 'admin' then raise exception 'Không thể đổi quyền của quản trị viên'; end if;
  update public.profiles set role = p_role where id = tid;
  return p_role;
end $$;

grant execute on function public.confirm_appointment(uuid), public.complete_appointment(uuid, bigint), public.set_staff_role(text, text) to authenticated;
