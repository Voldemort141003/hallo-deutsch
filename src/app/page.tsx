import HomeContainer from "@/containers/HomeContainer";
import { getServerSession } from "@/lib/auth";
import { getUserProgressFromDb } from "@/services/serverProgressRepository";

export default async function Page() {
  const session = await getServerSession();

  if (session?.user?.id) {
    const initialProgress = await getUserProgressFromDb(session.user.id).catch(
      () => null
    );
    return (
      <HomeContainer
        initialUser={{
          id: session.user.id,
          name: session.user.name || session.user.email,
          email: session.user.email,
        }}
        initialProgress={initialProgress}
      />
    );
  }

  return <HomeContainer initialUser={null} initialProgress={null} />;
}
