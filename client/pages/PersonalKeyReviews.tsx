import { useAuth } from "@/auth/AuthProvider";
import { AuthControl } from "@/components/auth/AuthControl";
import { Button } from "@/components/ui/button";
import { useKeyReviewerAccess } from "@/lib/use-key-reviewer-access";
import { PersonalReviewList } from "@/features/key-reviews/PersonalReviewList";

export default function PersonalKeyReviews() {
  const { status, user } = useAuth();
  const access = useKeyReviewerAccess();
  return <section className="mx-auto w-full max-w-5xl space-y-4 px-4 py-8 sm:px-8 sm:py-12">
    <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Key Reviews</h1>
    <p className="text-sm text-muted-foreground">Review your pending recordings and revisit completed reviews.</p>
    {status === "signedOut" && <div><p>Sign in to access Key Reviews.</p><AuthControl /></div>}
    {status === "unconfigured" && <p>Key Reviews is not configured.</p>}
    {status === "accessDenied" && <p>This account does not have app access.</p>}
    {(status === "loading" || (status === "signedIn" && access.isPending)) &&
      <p role="status">Checking reviewer access…</p>}
    {status === "signedIn" && access.isError && <div role="alert">
      <p>Could not check reviewer access.</p><Button onClick={() => void access.refetch()}>Retry</Button>
    </div>}
    {status === "signedIn" && access.data && !access.data.reviewer && <p>Key Reviewer access is required.</p>}
    {status === "signedIn" && user && access.data?.reviewer && <PersonalReviewList key={user.id} userId={user.id} />}
  </section>;
}
