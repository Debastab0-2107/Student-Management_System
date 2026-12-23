import { RoleGate, RoleStack } from "@/components/auth/RoleGate";
export default function AdminLayout() {
  return (
    <RoleGate allow={(role) => role === "ADMIN"}>
      <RoleStack title="Admin" />
    </RoleGate>
  );
}
