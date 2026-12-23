-- Sau phase5, bật Cron trong Supabase. Mặc định Cron dùng UTC.
-- 00:30 UTC = 07:30 Asia/Ho_Chi_Minh.
select cron.schedule('ngoc-dieu-0730', '30 0 * * *', 'select public.clinic_daily_reminders()');
select jobname, schedule, active from cron.job where jobname = 'ngoc-dieu-0730';
