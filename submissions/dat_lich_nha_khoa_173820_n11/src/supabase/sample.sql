-- Chỉ chạy trong DB thử đã áp dụng migration, không có người nhận hay webhook thật.
begin;
insert into public.appointments (name, phone, service, appt_date, appt_time)
select 'TEST ' || g, 'TEST-' || g, 'Demo', current_date + 7, '09:00'
from generate_series(1,4) as g;
select * from public.appointment_slot_blocks(current_date + 7, null);
explain (analyze, buffers)
select count(*) from public.appointments where appt_date=current_date+7 and appt_time='09:00'
and status in ('pending','confirmed');
rollback;
