
begin;

alter table public.appointments drop constraint if exists appointments_status_check;
alter table public.appointments add constraint appointments_status_check
  check (status in ('pending','confirmed','cancelled','completed','no_show'));

-- Các trigger BEFORE cùng loại chạy theo tên. Kiểm tra sau guard_appointment_slot
-- (đã khóa theo ngày, giờ) và prepare_clinic_appointment (đặt hộ không có user_id).
-- Dùng cùng khóa với giới hạn 4 ghế, kể cả khi hai thiết bị gửi đồng thời.
create or replace function public.prevent_account_double_booking()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' and new.user_id is null and auth.uid() is not null
      and not public.is_staff() then
    new.user_id := auth.uid();
  end if;
  if new.user_id is null or new.status not in ('pending','confirmed') then return new; end if;
  if tg_op = 'UPDATE' and old.status in ('pending','confirmed')
     and (new.user_id,new.appt_date,new.appt_time) is not distinct from
         (old.user_id,old.appt_date,old.appt_time) then return new; end if;

  if exists (select 1 from public.appointments a
    where a.user_id = new.user_id and a.appt_date = new.appt_date and a.appt_time = new.appt_time
      and a.status in ('pending','confirmed') and a.id <> new.id) then
    raise exception 'ACCOUNT_SLOT_TAKEN';
  end if;
  return new;
end $$;
drop trigger if exists prevent_account_double_booking on public.appointments;
create trigger prevent_account_double_booking before insert or update on public.appointments
  for each row execute function public.prevent_account_double_booking();

-- Chỉ trả các mốc bị chặn. Admin đổi hộ thì kiểm tra tài khoản của chủ lịch.
create or replace function public.appointment_slot_blocks(p_date date, p_edit_id uuid default null)
returns table(slot text, account_taken boolean)
language sql stable security definer set search_path = '' as $$
  with owner_id as (
    select case
      when p_edit_id is not null and public.is_admin() then
        (select a.user_id from public.appointments a where a.id = p_edit_id)
      when not public.is_staff() then auth.uid()
    end as uid
  ), blocked as (
    select f.slot, false as taken from public.full_appointment_slots(p_date,p_edit_id) f
    union all
    select a.appt_time, true from public.appointments a, owner_id o
      where a.user_id = o.uid and a.appt_date = p_date and a.status in ('pending','confirmed')
        and a.id is distinct from p_edit_id
  )
  select b.slot, bool_or(b.taken) from blocked b group by b.slot
$$;
revoke all on function public.appointment_slot_blocks(date,uuid) from public;
grant execute on function public.appointment_slot_blocks(date,uuid) to anon, authenticated;

-- Cập nhật tại chỗ, giữ nguyên trạng thái. Nếu khung mới không hợp lệ,
-- trigger từ chối cả câu lệnh và lịch cũ vẫn được giữ nguyên.
create or replace function public.admin_reschedule_appointment(
  aid uuid, p_date date, p_time text, expected_date date, expected_time text, expected_status text
) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Chỉ quản trị viên được đổi lịch hộ'; end if;
  if p_date is null or p_time is null or (p_date,p_time) = (expected_date,expected_time) then
    raise exception 'Vui lòng chọn ngày hoặc giờ mới';
  end if;
  update public.appointments set appt_date = p_date, appt_time = p_time
    where id = aid and status in ('pending','confirmed')
      and (appt_date,appt_time,status) = (expected_date,expected_time,expected_status);
  if not found then raise exception 'Lịch đã thay đổi. Vui lòng tải lại danh sách.'; end if;
end $$;

create or replace function public.mark_appointment_no_show(
  aid uuid, expected_date date, expected_time text
) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'Không có quyền'; end if;
  update public.appointments set status = 'no_show'
    where id = aid and status = 'confirmed' and (appt_date,appt_time) = (expected_date,expected_time)
      and appt_date + appt_time::time <= (clock_timestamp() at time zone 'Asia/Ho_Chi_Minh');
  if not found then raise exception 'Lịch chưa đến giờ hoặc đã thay đổi. Vui lòng tải lại.'; end if;
end $$;
revoke all on function public.admin_reschedule_appointment(uuid,date,text,date,text,text),
  public.mark_appointment_no_show(uuid,date,text) from public,anon;
grant execute on function public.admin_reschedule_appointment(uuid,date,text,date,text,text),
  public.mark_appointment_no_show(uuid,date,text) to authenticated;

-- Phase 5 đã thông báo khi đổi lịch chờ. Bổ sung trường hợp giữ trạng thái đã xác nhận.
create or replace function public.notify_appointment_event() returns trigger
language plpgsql security definer set search_path='' as $$
declare k text; subject text; details text;
begin
  if tg_op='INSERT' then
    k:='new'; subject:='Có yêu cầu đặt lịch mới';
  elsif old.status is distinct from new.status and new.status='cancelled' then
    k:='cancelled'; subject:='Lịch hẹn đã hủy';
  elsif old.status is distinct from new.status and new.status='confirmed' then
    k:='confirmed'; subject:='Lịch hẹn đã được xác nhận';
  elsif old.status is distinct from new.status and new.status='completed' then
    k:='completed'; subject:='Đã hoàn thành buổi khám';
  elsif new.status='confirmed' and (old.appt_date,old.appt_time) is distinct from (new.appt_date,new.appt_time) then
    k:='changed'; subject:='Phòng khám đã đổi lịch hẹn';
  elsif new.status='pending' and
    (old.appt_date,old.appt_time,old.service,old.note,old.status)
    is distinct from (new.appt_date,new.appt_time,new.service,new.note,new.status) then
    k:='changed'; subject:='Yêu cầu đặt lịch đã thay đổi';
  else return new;
  end if;
  details := new.appt_time || ' ngày ' || to_char(new.appt_date,'DD/MM/YYYY');
  if k in ('new','changed','cancelled') then
    insert into public.notifications(user_id,appointment_id,kind,staff_only,title,message)
      select p.id,new.id,k,true,subject,details from public.profiles p
      where p.role in ('admin','subadmin') and p.id is distinct from auth.uid();
  end if;
  if new.user_id is not null and new.user_id is distinct from auth.uid() then
    insert into public.notifications(user_id,appointment_id,kind,staff_only,title,message)
      values (new.user_id,new.id,k,false,subject,details);
  end if;
  return new;
exception when others then
  -- Không để lỗi phụ trợ làm mất lịch. Không ghi thông tin khách vào log.
  raise warning 'notify_appointment_event failed (%)', sqlstate;
  return new;
end $$;

notify pgrst, 'reload schema';
commit;

-- Nếu có dữ liệu cũ trùng, chỉ liệt kê để kiểm tra thủ công.
select appt_date, appt_time, array_agg(id order by created_at) as duplicate_ids
from public.appointments
where user_id is not null and status in ('pending','confirmed')
group by user_id, appt_date, appt_time having count(*) > 1;
