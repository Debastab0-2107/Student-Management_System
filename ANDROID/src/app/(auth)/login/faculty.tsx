import { LoginForm } from "@/components/auth/LoginForm";
import { useLocalSearchParams } from "expo-router";

export default function FacultyLogin() {
  const { type } = useLocalSearchParams<{ type?: string }>();
  const facultyType = type === "visiting" ? "visiting" : type === "permanent" ? "permanent" : undefined;
  return <LoginForm mode="faculty" facultyType={facultyType} />;
}
