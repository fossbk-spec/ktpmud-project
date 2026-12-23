-- Ngọc Diệu • . Không xóa lịch, không gửi bù lịch cũ.
begin;
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  appointment_id uuid references public.appointments(id) on delete cascade,
  kind text not null check (kind in ('new','changed','cancelled','confirmed','completed','reminder','calls')),
  staff_only boolean not null,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  push_attempted_at timestamptz,
  reminder_day date,
  unique (user_id, kind, reminder_day, appointment_id)
);
create unique index if not exists one_call_list on public.notifications(user_id,reminder_day) where kind='calls';
create index if not exists inbox_recent on public.notifications(user_id,created_at desc);
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text unique not null check (endpoint like 'https://%' and length(endpoint) <= 1800),
  p256dh text not null check (p256dh ~ '^[A-Za-z0-9_-]{87}$'),
  auth text not null check (auth ~ '^[A-Za-z0-9_-]{22}$'),
  created_at timestamptz not null default now()
);
create index if not exists push_by_user on public.push_subscriptions(user_id);
alter table public.notifications enable row level security;
alter table public.push_subscriptions enable row level security;
revoke all on public.notifications,public.push_subscriptions from public,anon,authenticated;
grant select, update(is_read) on public.notifications to authenticated;
grant select, delete, insert(user_id, endpoint, p256dh, auth), update(user_id,endpoint,p256dh,auth)
  on public.push_subscriptions to authenticated;
grant select,update on public.notifications to service_role;
grant select,delete on public.push_subscriptions to service_role;
drop policy if exists my_inbox on public.notifications;
create policy my_inbox on public.notifications for all to authenticated
  using (user_id=auth.uid() and (not staff_only or public.is_staff()))
  with check (user_id=auth.uid() and (not staff_only or public.is_staff()));
drop policy if exists my_devices on public.push_subscriptions;
create policy my_devices on public.push_subscriptions for all to authenticated
  using (user_id=auth.uid()) with check (user_id=auth.uid());

-- Gọi nhắc hôm nay. Không cho phép trình duyệt tự điền kết quả khi tạo lịch.
alter table public.appointments add column if not exists call_result text
  check (call_result in ('reached','missed'));
create or replace function public.prepare_clinic_appointment() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if tg_op='INSERT' then
    new.call_result := null;
    -- Form chung dùng để nhập hộ khách vãng lai, không cộng điểm cho nhân viên.
    if public.is_staff() and new.user_id=auth.uid() then new.user_id := null; end if;
  elsif new.status <> 'confirmed' or (old.appt_date,old.appt_time)<>(new.appt_date,new.appt_time) then
    new.call_result := null;
  end if;
  return new;
end $$;
drop trigger if exists prepare_clinic_appointment on public.appointments;
create trigger prepare_clinic_appointment before insert or update on public.appointments
  for each row execute function public.prepare_clinic_appointment();

create or replace function public.record_reminder_call(aid uuid, result text, expected_time text)
returns void language plpgsql security definer set search_path='' as $$
declare local_now timestamp := now() at time zone 'Asia/Ho_Chi_Minh';
begin
  if not public.is_staff() then raise exception 'Không có quyền'; end if;
  if result is null or result not in ('reached','missed') then raise exception 'Kết quả không hợp lệ'; end if;
  update public.appointments set call_result=result
    where id=aid and status='confirmed' and appt_date=local_now::date
      and appt_time=expected_time and appt_time::time>local_now::time;
  if not found then raise exception 'Lịch đã thay đổi. Vui lòng tải lại.'; end if;
end $$;
revoke all on function public.record_reminder_call(uuid,text,text) from public,anon;
grant execute on function public.record_reminder_call(uuid,text,text) to authenticated;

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
drop trigger if exists notify_appointment_event on public.appointments;
create trigger notify_appointment_event after insert or update on public.appointments
  for each row execute function public.notify_appointment_event();

-- Cron gọi lúc 00:30 UTC. Có thể chạy lại trong ngày mà không nhân đôi.
create or replace function public.clinic_daily_reminders() returns void
language plpgsql security definer set search_path='' as $$
declare local_now timestamp := now() at time zone 'Asia/Ho_Chi_Minh';
begin
  if not exists (select 1 from public.appointments where status='confirmed'
    and appt_date=local_now::date and appt_time::time > local_now::time) then return; end if;
  insert into public.notifications(user_id,kind,staff_only,title,message,reminder_day)
    select id,'calls',true,'Danh sách gọi nhắc hôm nay','Mở danh sách lịch đã xác nhận để liên hệ khách.',local_now::date
    from public.profiles where role in ('admin','subadmin') on conflict do nothing;
  insert into public.notifications(user_id,appointment_id,kind,staff_only,title,message,reminder_day)
    select user_id,id,'reminder',false,'Bạn có lịch hẹn hôm nay',appt_time || ' ngày ' || to_char(appt_date,'DD/MM/YYYY'),local_now::date
    from public.appointments where status='confirmed' and user_id is not null
      and appt_date=local_now::date and appt_time::time>local_now::time on conflict do nothing;
end $$;
revoke all on function public.clinic_daily_reminders() from public,anon,authenticated;
notify pgrst,'reload schema';
commit;
