export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-ft-surface-muted px-4">
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}
