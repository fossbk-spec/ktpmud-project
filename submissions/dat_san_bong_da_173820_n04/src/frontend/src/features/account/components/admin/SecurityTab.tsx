import { Button } from "../../../../shared/components/Button";
import { TextInput } from "../../../../shared/components/Input";

import { useSecurityForm } from "../../hooks/useSecurityForm";

export function SecurityTab() {
  const { formError, handleSubmit, isSaving, securityForm, updateField } =
    useSecurityForm();

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-white">Bảo mật</h3>
        <p className="mt-1 text-sm text-white/75">
          Đổi mật khẩu và cập nhật thông tin đăng nhập quản trị.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="w-full max-w-2xl space-y-5 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
        <TextInput
          id="security-current-password"
          label="Mật khẩu cũ"
          type="password"
          value={securityForm.currentPassword}
          onChange={(event) =>
            updateField("currentPassword", event.target.value)
          }
          placeholder="Nhập mật khẩu cũ"
          containerClassName="h-[50px] rounded-xl border border-emerald-500/40 bg-[#0f4d2a] focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400"
          className="text-base text-white placeholder:text-emerald-100/60"
        />

        <TextInput
          id="security-new-password"
          label="Mật khẩu mới"
          type="password"
          value={securityForm.newPassword}
          onChange={(event) => updateField("newPassword", event.target.value)}
          placeholder="Nhập mật khẩu mới"
          containerClassName="h-[50px] rounded-xl border border-emerald-500/40 bg-[#0f4d2a] focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400"
          className="text-base text-white placeholder:text-emerald-100/60"
        />

        <TextInput
          id="security-confirm-password"
          label="Xác nhận mật khẩu"
          type="password"
          value={securityForm.confirmPassword}
          onChange={(event) =>
            updateField("confirmPassword", event.target.value)
          }
          placeholder="Nhập lại mật khẩu mới"
          containerClassName="h-[50px] rounded-xl border border-emerald-500/40 bg-[#0f4d2a] focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400"
          className="text-base text-white placeholder:text-emerald-100/60"
        />

        {formError ? (
          <p className="text-sm font-medium text-red-300">{formError}</p>
        ) : null}

        <div className="pt-2 flex justify-end">
          <Button
            type="submit"
            loading={isSaving}
            className="h-[48px] w-full max-w-[240px] text-sm font-semibold rounded-xl"
          >
            Cập nhật mật khẩu
          </Button>
        </div>
      </form>
    </div>
  );
}
