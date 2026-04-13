export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-page">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 rounded-full border-2 border-forest-700 border-t-transparent animate-spin" />
        <p className="text-sm text-muted-content font-medium">Loading...</p>
      </div>
    </div>
  );
}
