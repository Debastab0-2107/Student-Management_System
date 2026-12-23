import { RoleGate, RoleStack } from "@/components/auth/RoleGate";
export default function PermanentLayout() {
  return (
    <RoleGate allow={(role, ft) => role === "TEACHER" && ft === "PERMANENT"}>
      <RoleStack title="Permanent Faculty" />
    </RoleGate>
  );
}
