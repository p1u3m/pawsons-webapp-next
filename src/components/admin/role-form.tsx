"use client";

import { setRole } from "@/app/[lang]/admin/members/actions";
import { AdminSelect, adminButton } from "./admin-ui";
import { useAdminForm } from "./use-admin-form";

export function RoleForm({ userId, email, role }: { userId: string; email: string; role: string }) {
  const { state, form, pending } = useAdminForm(setRole.bind(null, userId));
  return (
    <form {...form} className="grid justify-items-start md:justify-items-end gap-1">
      <div className="flex gap-2">
        <AdminSelect
          name="role"
          defaultValue={role}
          aria-label={`บทบาทของ ${email}`}
          wrapperClassName="w-fit"
        >
          <option value="user">สมาชิก</option>
          <option value="admin">แอดมิน</option>
        </AdminSelect>
        <button
          type="submit"
          disabled={pending}
          aria-label={`บันทึกบทบาทของ ${email}`}
          className={adminButton("secondary")}
        >
          บันทึก
        </button>
      </div>
      {state.error ? (
        <span role="alert" className="text-caption text-danger-ink">
          {state.error}
        </span>
      ) : null}
      {state.ok ? (
        <span role="status" className="text-caption text-green-ink">
          {state.message}
        </span>
      ) : null}
    </form>
  );
}
