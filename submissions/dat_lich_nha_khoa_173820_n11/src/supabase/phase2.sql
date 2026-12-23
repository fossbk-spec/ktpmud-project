-- ĐỢT 2: chạy trong Supabase -> SQL Editor (sau setup.sql)
create table public.vouchers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  code text not null unique, percent int not null,
  used boolean not null default false, created_at timestamptz default now()
);
alter table public.vouchers enable row level security;
create policy "voucher: xem của mình hoặc staff" on public.vouchers for select to authenticated using (user_id = auth.uid() or public.is_staff());

-- Đổi điểm lấy voucher: 500 điểm = 5%, 1000 điểm = 10% (khớp REWARDS trong src/config.js)
create function public.redeem_voucher(pct int) returns text language plpgsql security definer set search_path = public as $$
declare cost int; c text;
begin
  cost := case pct when 5 then 500 when 10 then 1000 else null end;
  if cost is null then raise exception 'Mức voucher không hợp lệ'; end if;
  update public.profiles set points = points - cost where id = auth.uid() and points >= cost;
  if not found then raise exception 'Không đủ điểm'; end if;
  c := 'ND' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
  insert into public.vouchers(user_id, code, percent) values (auth.uid(), c, pct);
  return c;
end $$;
grant execute on function public.redeem_voucher(int) to authenticated;

-- Sửa lịch: chỉ lịch của mình, chưa đến ngày; sửa xong quay về "chờ xác nhận"
create function public.edit_appointment(aid uuid, p_service text, p_date date, p_time text, p_note text) returns void language sql security definer set search_path = public as $$
  update public.appointments set service = p_service, appt_date = p_date, appt_time = p_time, note = p_note, status = 'pending'
  where id = aid and user_id = auth.uid() and status in ('pending','confirmed') and appt_date >= current_date $$;
grant execute on function public.edit_appointment(uuid, text, date, text, text) to authenticated;
