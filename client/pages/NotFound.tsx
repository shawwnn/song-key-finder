import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname,
    );
  }, [location.pathname]);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-start justify-center gap-6 px-5 py-24 sm:px-8">
      <p className="font-display text-sm font-semibold text-primary">404</p>
      <h1 className="font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
        This page is out of key.
      </h1>
      <p className="max-w-md text-lg leading-relaxed text-muted-foreground">
        We couldn't find anything at this address. Head back and analyze a song
        instead.
      </p>
      <Link to="/" className={cn(buttonVariants({ size: "lg" }))}>
        Return to home
      </Link>
    </div>
  );
};

export default NotFound;
