import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const NotFound = () => (
  <main className="grid min-h-dvh place-items-center bg-canvas p-6 text-center">
    <div className="max-w-sm">
      <h1 className="text-balance text-2xl font-semibold">
        There is no page at this address
      </h1>
      <p className="mb-6 mt-2 text-pretty text-muted-foreground">
        Check the address for a typo, or go back to your trees.
      </p>
      <Button asChild>
        <Link to="/dashboard">Go to your trees</Link>
      </Button>
    </div>
  </main>
);

export default NotFound;
