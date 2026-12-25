import { useRef, useState } from "react";
import {
  DragDropContext,
  Draggable,
  Droppable,
  type DropResult,
} from "react-beautiful-dnd";
import LinkCard from "@/components/LinkCard";
import { type Link, useLinks } from "@/context/LinkContext";
import {
  addItemToBranch,
  deleteLink as deleteSavedLink,
  reorderLinks as saveOrder,
} from "@/lib/apis";
import { clearErrors, showError, showUndo } from "@/lib/notify";

interface LinksListProps {
  pageId: string;
  links: Link[];
}

// Each of these requests rewrites the whole order on the server, so they run
// one after another. Out here, because an Undo can outlive this list.
let lastRequest: Promise<unknown> = Promise.resolve();
const inTurn = <Result,>(request: () => Promise<Result>) => {
  const result = lastRequest.then(request);
  lastRequest = result.catch(() => undefined);
  return result;
};

// A restored link gets a new id; other Undos may still know it by the old one.
const newIds = new Map<string, string>();
const currentId = (id: string): string =>
  newIds.has(id) ? currentId(newIds.get(id)) : id;

const LinksList = ({ pageId, links }: LinksListProps) => {
  const { addLink, deleteLink, reorderLinks } = useLinks();
  const [requests, setRequests] = useState(0);
  const [deletingId, setDeletingId] = useState<string>();
  const listRef = useRef<HTMLDivElement | null>(null);

  // The order is saved as a whole, so it cannot change while it is in use.
  const busy = requests > 0;
  const track = async (work: () => Promise<void>) => {
    setRequests((count) => count + 1);
    try {
      await inTurn(work);
    } finally {
      setRequests((count) => count - 1);
    }
  };

  // Shown at once, and put back if the server disagrees.
  const move = (from: number, to: number) => {
    const ids = links.map(({ id }) => id);
    ids.splice(to, 0, ...ids.splice(from, 1));
    reorderLinks(pageId, from, to);

    return track(async () => {
      try {
        await saveOrder(pageId, ids);
        clearErrors();
      } catch (error) {
        console.error("Saving the link order failed:", error);
        reorderLinks(pageId, to, from);
        showError("The new order was not saved, so the old one is back.");
      }
    });
  };

  /** Puts a deleted link back in front of the first link that followed it. */
  const restore = (link: Link, following: string[]) =>
    track(async () => {
      try {
        const ids = await addItemToBranch(pageId, link);
        const id = ids.pop();
        newIds.set(link.id, id);
        const next = following.map(currentId).find((one) => ids.includes(one));
        addLink(pageId, { ...link, id }, next);
        if (!next) return;
        ids.splice(ids.indexOf(next), 0, id);
        await saveOrder(pageId, ids);
      } catch (error) {
        console.error("Restoring the link failed:", error);
        showError(
          `${link.title} was not put back in its place. Reload the page to check it.`
        );
      }
    });

  const remove = (link: Link, index: number) => {
    const following = links.slice(index + 1).map(({ id }) => id);
    setDeletingId(link.id);

    return track(async () => {
      try {
        await deleteSavedLink(pageId, link.id);
      } catch (error) {
        console.error("Deleting the link failed:", error);
        showError(
          `${link.title} was not deleted. Check your connection and try again.`
        );
        return;
      } finally {
        setDeletingId(undefined);
      }
      // Only when the focus is about to disappear with the row; by now it may
      // be in a field someone is typing in.
      const focused = document.activeElement;
      const losesFocus =
        focused === document.body ||
        !!focused?.closest("[role=menu]") ||
        focused
          ?.closest("[data-rbd-draggable-id]")
          ?.getAttribute("data-rbd-draggable-id") === link.id;
      deleteLink(pageId, link.id);
      if (losesFocus) listRef.current?.focus({ preventScroll: true });
      showUndo(`${link.title} deleted`, () => restore(link, following));
    });
  };

  const handleDragEnd = ({ source, destination }: DropResult) => {
    if (!busy && destination && destination.index !== source.index) {
      move(source.index, destination.index);
    }
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="links-list" isDropDisabled={busy}>
        {(provided) => (
          <div
            {...provided.droppableProps}
            ref={(element) => {
              provided.innerRef(element);
              listRef.current = element;
            }}
            role="group"
            aria-label="Links"
            tabIndex={-1}
            className="-my-1 outline-none"
          >
            {links.map((link, index) => (
              <Draggable
                key={link.id}
                draggableId={link.id}
                index={index}
                isDragDisabled={busy}
              >
                {(provided, snapshot) => (
                  <div ref={provided.innerRef} {...provided.draggableProps}>
                    <LinkCard
                      link={link}
                      pageId={pageId}
                      isDragging={snapshot.isDragging}
                      isDeleting={link.id === deletingId}
                      dragHandleProps={provided.dragHandleProps}
                      onMoveUp={
                        !busy && index > 0
                          ? () => move(index, index - 1)
                          : undefined
                      }
                      onMoveDown={
                        !busy && index < links.length - 1
                          ? () => move(index, index + 1)
                          : undefined
                      }
                      onDelete={busy ? undefined : () => remove(link, index)}
                    />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
};

export default LinksList;
