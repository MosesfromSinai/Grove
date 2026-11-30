// Phone: one column (hero, then the sign-in sheet). Desktop: full-width split, hero on the left.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden bg-green-dark lg:grid lg:max-w-none lg:grid-cols-2">
      {children}
    </div>
  );
}
