import { Navigate, useParams } from "react-router-dom";
import TreePage from "@/components/tree/TreePage";
import { useLinks } from "@/context/LinkContext";

const Preview = () => {
  const { pageId } = useParams<{ pageId: string }>();
  const { pages } = useLinks();
  const page = pages.find(({ id }) => id === pageId);

  if (!page) return <Navigate to="/dashboard" replace />;
  return <TreePage page={page} backTo={`/dashboard?page=${page.id}`} />;
};

export default Preview;
