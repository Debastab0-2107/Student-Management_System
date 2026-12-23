import { RoleGate, RoleStack } from "@/components/auth/RoleGate";
export default function VisitingLayout() {
  return (
    <RoleGate allow={(role, ft) => role === "TEACHER" && ft === "VISITING"}>
      <RoleStack title="Visiting Faculty" />
    </RoleGate>
  );
}
