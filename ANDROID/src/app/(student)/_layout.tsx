import { RoleGate, RoleStack } from "@/components/auth/RoleGate";
export default function StudentLayout() {
  return (
    <RoleGate allow={(role) => role === "STUDENT"}>
      <RoleStack title="Student" />
    </RoleGate>
  );
}
