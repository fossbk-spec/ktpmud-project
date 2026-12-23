-- Chạy một lần sau setup, phase2, phase3 trong Supabase SQL Editor.
-- Mỗi lịch đang chờ hoặc đã xác nhận giữ một chỗ ở đúng mốc 30 phút.
begin;

alter table public.appointments add column if not exists cancellation_reason text;
create index if not exists appointments_active_slot
  on public.appointments (appt_date, appt_time) where status in ('pending','confirmed');

-- Chỉ trả về mốc đã kín, không công khai tên, số điện thoại hoặc nội dung lịch.
-- Khi sửa, chỉ được trừ chính lịch thuộc tài khoản hiện tại.
create or replace function public.full_appointment_slots(p_date date, p_edit_id uuid default null)
returns table(slot text) language sql stable security definer set search_path = '' as $$
  select a.appt_time from public.appointments a
  where a.appt_date = p_date and a.status in ('pending','confirmed')
    and not (a.id is not distinct from p_edit_id and coalesce(a.user_id = auth.uid(), false))
  group by a.appt_time having count(*) >= 4
$$;
revoke all on function public.full_appointment_slots(date, uuid) from public;
grant execute on function public.full_appointment_slots(date, uuid) to anon, authenticated;

-- Khóa theo ngày và phút. Sau khi đợi khóa, truy vấn kế tiếp của trigger
-- VOLATILE ở READ COMMITTED thấy các giao dịch vừa ghi xong, kể cả khách khác.
create or replace function public.guard_appointment_slot()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.cancellation_reason is not null and new.status <> 'cancelled' then
    raise exception 'Lý do hủy chỉ áp dụng cho lịch đã hủy';
  end if;
  if new.status not in ('pending','confirmed') then return new; end if;
  if tg_op = 'UPDATE' and old.status in ('pending','confirmed')
      and (old.appt_date, old.appt_time) = (new.appt_date, new.appt_time) then
    return new; -- Xác nhận hoặc sửa ghi chú không chiếm thêm chỗ.
  end if;
  if new.appt_time !~ '^((0[89]|1[01]|1[456]):(00|30)|13:30|17:00)$' then
    raise exception 'INVALID_SLOT';
  end if;
  if new.appt_date + new.appt_time::time <= (clock_timestamp() at time zone 'Asia/Ho_Chi_Minh') then
    raise exception 'SLOT_PAST';
  end if;
  if current_setting('transaction_isolation') not in ('read committed','read uncommitted') then
    raise exception 'Cần đặt lịch trong giao dịch READ COMMITTED';
  end if;
  perform pg_advisory_xact_lock(new.appt_date - date '2000-01-01',
    replace(new.appt_time, ':', '')::int);
  if exists (select 1 from public.full_appointment_slots(new.appt_date) where slot = new.appt_time) then
    raise exception 'SLOT_FULL';
  end if;
  return new;
end $$;
drop trigger if exists guard_appointment_slot on public.appointments;
create trigger guard_appointment_slot before insert or update on public.appointments
  for each row execute function public.guard_appointment_slot();

-- Thành viên sửa qua RPC để lịch quay về chờ xác nhận. Nếu hết chỗ,
-- toàn bộ UPDATE bị hủy, lịch cũ vẫn còn hiệu lực.
revoke update (service, appt_date, appt_time, note) on public.appointments from authenticated;
create or replace function public.edit_appointment(aid uuid, p_service text, p_date date, p_time text, p_note text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.appointments set service = p_service, appt_date = p_date,
    appt_time = p_time, note = p_note, status = 'pending'
  where id = aid and user_id = auth.uid() and status in ('pending','confirmed')
    and appt_date + appt_time::time > (now() at time zone 'Asia/Ho_Chi_Minh');
  if not found then raise exception 'Lịch không còn sửa được'; end if;
end $$;

-- Giữ lời gọi một tham số cho khách tự hủy. Nhân viên phải nhập lý do.
create or replace function public.cancel_appointment(aid uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if public.is_staff() then raise exception 'Vui lòng nhập lý do hủy lịch'; end if;
  update public.appointments set status = 'cancelled'
  where id = aid and user_id = auth.uid() and status in ('pending','confirmed');
  if not found then raise exception 'Lịch không còn hủy được'; end if;
end $$;

create or replace function public.staff_cancel_appointment(aid uuid, p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare reason text := regexp_replace(p_reason, '^[[:space:]]+|[[:space:]]+$', '', 'g');
begin
  if not public.is_staff() then raise exception 'Không có quyền'; end if;
  if reason is null or char_length(reason) not between 1 and 500 then
    raise exception 'Vui lòng nhập lý do hủy từ 1 đến 500 ký tự';
  end if;
  update public.appointments set status = 'cancelled', cancellation_reason = reason
  where id = aid and status in ('pending','confirmed');
  if not found then raise exception 'Lịch không còn hủy được'; end if;
end $$;

create or replace function public.confirm_appointment(aid uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'Không có quyền'; end if;
  update public.appointments set status = 'confirmed' where id = aid and status = 'pending';
  if not found then raise exception 'Lịch không còn chờ xác nhận'; end if;
end $$;

revoke all on function public.staff_cancel_appointment(uuid,text), public.cancel_appointment(uuid),
  public.confirm_appointment(uuid), public.edit_appointment(uuid,text,date,text,text) from public, anon;
grant execute on function public.staff_cancel_appointment(uuid,text), public.cancel_appointment(uuid),
  public.confirm_appointment(uuid), public.edit_appointment(uuid,text,date,text,text) to authenticated;
notify pgrst, 'reload schema';
commit;

-- Chỉ liệt kê mốc cũ vượt trần để phòng khám tự xử lý. Không tự hủy lịch cũ.
select appt_date, appt_time, count(*) as booked from public.appointments
where status in ('pending','confirmed') and appt_date >= (now() at time zone 'Asia/Ho_Chi_Minh')::date
group by appt_date, appt_time having count(*) > 4;
