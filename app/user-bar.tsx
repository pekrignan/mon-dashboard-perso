import { signOut } from "@/app/auth/actions";
import { requireUser } from "@/lib/auth";

export async function UserBar() {
  const user = await requireUser();

  return (
    <div lang="fr" className="flex items-center gap-4 text-sm">
      <span>{user.email}</span>
      <form action={signOut}>
        <button type="submit" className="underline">
          Se déconnecter
        </button>
      </form>
    </div>
  );
}
