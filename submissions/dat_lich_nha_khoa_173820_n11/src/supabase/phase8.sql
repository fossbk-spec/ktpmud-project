  -- Chạy sau Phase 7. Chỉ cài đặt hàm, không xóa dữ liệu khi chạy tệp.
  begin;

  -- Hàm dùng chung cho Edge Function tự xóa và hàm quản trị bên dưới.
  -- Không cho phép trình duyệt gọi trực tiếp.
  create or replace function public.delete_customer_account(p_user_id uuid)
  returns text language plpgsql security definer set search_path = '' as $$
  declare
    account_role text;
  begin
    -- Cùng khóa với kiểm tra khóa ngoại appointments.user_id. Nếu có lượt đặt
    -- đang ghi, đợi lượt đó hoàn tất rồi đọc lại lịch trước khi quyết định.
    perform 1 from auth.users where id = p_user_id for update;
    if not found then return 'SESSION_EXPIRED'; end if;
    select role into account_role from public.profiles
      where id = p_user_id for update;
    if account_role is distinct from 'customer' then return 'NOT_CUSTOMER'; end if;

    if exists (select 1 from public.appointments where user_id = p_user_id
      and status in ('pending','confirmed')) then
      return 'ACTIVE_APPOINTMENTS';
    end if;

    -- Chỉ giữ lịch sử nghiệp vụ. Không dò theo số điện thoại của khách vãng lai.
    update public.appointments
      set user_id = null, name = 'Tài khoản đã xóa', phone = '',
          note = null, cancellation_reason = null
      where user_id = p_user_id;

    -- ON DELETE CASCADE xóa hồ sơ, điểm, voucher, tin, thiết bị và phiên Auth.
    -- Nếu có lỗi khóa ngoại, toàn bộ giao dịch kể cả bước trên được hoàn tác.
    delete from auth.users where id = p_user_id;
    if not found then raise exception 'ACCOUNT_DELETE_FAILED'; end if;
    return 'DELETED';
  end $$;

  revoke all on function public.delete_customer_account(uuid) from public, anon, authenticated;
  grant execute on function public.delete_customer_account(uuid) to service_role;

  -- Quản trị viên dùng phiên hiện tại, không cần nhập lại mật khẩu.
  -- Khóa quyền của người thao tác cho tới khi kết thúc giao dịch.
  create or replace function public.admin_delete_customer(p_customer_id uuid)
  returns text language plpgsql security definer set search_path = '' as $$
  declare
    actor uuid := auth.uid();
    result text;
  begin
    if actor is null or actor = p_customer_id then return 'FORBIDDEN'; end if;
    perform 1 from public.profiles where id = actor and role = 'admin' for share;
    if not found then return 'FORBIDDEN'; end if;

    if not exists (select 1 from auth.sessions
        where id = (auth.jwt()->>'session_id')::uuid and user_id = actor) then
      return 'SESSION_EXPIRED';
    end if;

    -- Kiểm tra lại vai trò đích và lịch còn hiệu lực trên mọi ngày, kể cả
    -- khi màn hình quản trị đang lọc riêng lịch của một ngày.
    result := public.delete_customer_account(p_customer_id);
    if result = 'SESSION_EXPIRED' then return 'CUSTOMER_NOT_FOUND'; end if;
    return result;
  end $$;

  revoke all on function public.admin_delete_customer(uuid) from public, anon, authenticated;
  grant execute on function public.admin_delete_customer(uuid) to authenticated;
  notify pgrst, 'reload schema';
  commit;
