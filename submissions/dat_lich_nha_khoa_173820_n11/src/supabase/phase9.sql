-- Chạy sau Phase 8 trên dự án đã bật Supabase Cron. Giữ nguyên job 07:30.
begin;

-- Không tự chuyển trạng thái. Nhân sự chỉ được ghi nhận vắng sau 25 phút.
create or replace function public.mark_appointment_no_show(
  aid uuid, expected_date date, expected_time text
) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'Không có quyền'; end if;
  update public.appointments set status = 'no_show'
    where id = aid and status = 'confirmed'
      and (appt_date, appt_time) = (expected_date, expected_time)
      and appt_date + appt_time::time + interval '25 minutes'
          <= (clock_timestamp() at time zone 'Asia/Ho_Chi_Minh');
  if not found then
    raise exception 'Chưa đủ 25 phút sau giờ hẹn hoặc lịch đã thay đổi. Vui lòng tải lại.';
  end if;
end $$;
revoke all on function public.mark_appointment_no_show(uuid,date,text) from public, anon;
grant execute on function public.mark_appointment_no_show(uuid,date,text) to authenticated;

alter table public.notifications drop constraint if exists notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check
  check (kind in ('new','changed','cancelled','confirmed','completed','reminder','calls','daily_schedule','reminder_15m'));

-- reminder_day dành cho các bản tin theo ngày. Tin sát giờ dùng cả ngày và
-- giờ hẹn để vẫn nhắc được khi một lịch đã được chuyển sang giờ mới cùng ngày.
alter table public.notifications add column if not exists appointment_start timestamptz;
create unique index if not exists one_reminder_per_start
  on public.notifications (appointment_id, appointment_start) where kind = 'reminder_15m';
-- Edge Function đối chiếu lại lịch trước khi chuyển tin tới thiết bị.
grant select (id, user_id, status, appt_date, appt_time) on public.appointments to service_role;

create or replace function public.clinic_upcoming_reminders()
returns void language plpgsql security definer set search_path = '' as $$
declare
  local_now timestamp := statement_timestamp() at time zone 'Asia/Ho_Chi_Minh';
begin
  -- Lấy cả lịch vừa xác nhận muộn hoặc lượt Cron trước bị gián đoạn.
  -- Khóa lịch trong lúc tạo tin để tránh đọc giờ cũ khi nhân sự đang đổi lịch.
  with due as (
    select a.id, a.user_id, a.appt_date, a.appt_time
    from public.appointments a
    where a.status = 'confirmed' and a.user_id is not null
      and a.appt_date = local_now::date
      and a.appt_date + a.appt_time::time > local_now
      and a.appt_date + a.appt_time::time <= local_now + interval '15 minutes'
    for share of a
  )
  insert into public.notifications(user_id, appointment_id, kind, staff_only, title, message, appointment_start)
    select user_id, id, 'reminder_15m', false, 'Sắp đến giờ khám',
      'Bạn có lịch hẹn lúc ' || appt_time || ' ngày ' || to_char(appt_date,'DD/MM/YYYY') ||
        '. Vui lòng đến đúng giờ.',
      (appt_date + appt_time::time) at time zone 'Asia/Ho_Chi_Minh'
    from due
    on conflict do nothing;
end $$;
revoke all on function public.clinic_upcoming_reminders() from public, anon, authenticated;

-- Các mốc khám cách nhau 30 phút. Đặt lại cùng tên để chạy lại tệp không tạo thêm job.
select cron.schedule('ngoc-dieu-15m', '*/5 * * * *', 'select public.clinic_upcoming_reminders()');
notify pgrst, 'reload schema';
commit;

select jobname, schedule, active from cron.job
  where jobname in ('ngoc-dieu-0730', 'ngoc-dieu-15m') order by jobname;
