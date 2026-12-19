  -- Chạy sau Phase 6. Giữ job ngoc-dieu-0730 và webhook INSERT hiện có.
  -- Chỉ cập nhật cấu hình, không gửi thông báo khi chạy file này.
  begin;

  -- Giữ tin và kết quả gọi cũ để tra cứu, ngừng ghi kết quả gọi từ ứng dụng.
  revoke execute on function public.record_reminder_call(uuid,text,text) from public,anon,authenticated;

  alter table public.notifications drop constraint if exists notifications_kind_check;
  alter table public.notifications add constraint notifications_kind_check
    check (kind in ('new','changed','cancelled','confirmed','completed','reminder','calls','daily_schedule'));
  create unique index if not exists one_daily_schedule
    on public.notifications(user_id,reminder_day) where kind='daily_schedule';

  -- 00:30 UTC = 07:30 giờ Việt Nam. Một bản tổng hợp mỗi nhân sự mỗi ngày.
  create or replace function public.clinic_daily_reminders() returns void
  language plpgsql security definer set search_path='' as $$
  declare
    local_now timestamp := now() at time zone 'Asia/Ho_Chi_Minh';
    clinic_day date := local_now::date;
    pending_count integer;
    confirmed_count integer;
  begin
    select count(*) filter (where status='pending'), count(*) filter (where status='confirmed')
      into pending_count, confirmed_count
      from public.appointments
      where appt_date=clinic_day and status in ('pending','confirmed');

    insert into public.notifications(user_id,kind,staff_only,title,message,reminder_day)
      select id,'daily_schedule',true,'Lịch khám ngày ' || to_char(clinic_day,'DD/MM/YYYY'),
        case when confirmed_count + pending_count = 0 then 'Hôm nay chưa có lịch hẹn.'
          else format('%s lịch hẹn • %s đã xác nhận • %s chờ xác nhận',
            confirmed_count + pending_count, confirmed_count, pending_count)
        end, clinic_day
      from public.profiles where role in ('admin','subadmin')
      on conflict do nothing;

    -- Mỗi khách chỉ nhận lịch đã xác nhận của chính mình, chưa đến giờ.
    insert into public.notifications(user_id,appointment_id,kind,staff_only,title,message,reminder_day)
      select user_id,id,'reminder',false,'Bạn có lịch hẹn hôm nay',
        appt_time || ' ngày ' || to_char(appt_date,'DD/MM/YYYY'),clinic_day
      from public.appointments where status='confirmed' and user_id is not null
        and appt_date=clinic_day and appt_time::time>local_now::time
      on conflict do nothing;
  end $$;
  revoke all on function public.clinic_daily_reminders() from public,anon,authenticated;
  notify pgrst,'reload schema';
  commit;
