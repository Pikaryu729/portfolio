import { LoginForm } from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-fade text-center text-6xl leading-none">
          Sign in
        </h1>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Enter the admin password to write and publish posts.
        </p>
        <LoginForm next={next ?? ""} />
      </div>
    </main>
  );
}
