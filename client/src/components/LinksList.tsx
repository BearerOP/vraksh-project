import { useRef } from "react";
import { flushSync } from "react-dom";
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
import {
  inTurn,
  linksAfter,
  rememberDeleted,
  setNewId,
  useLinkWork,
} from "@/lib/link-queue";
import { clearErrors, showError, showUndo } from "@/lib/notify";

interface LinksListProps {
  pageId: string;
  links: Link[];
}

const LinksList = ({ pageId, links }: LinksListProps) => {
  const { addLink, deleteLink, reorderLinks } = useLinks();
  const { pending, deletingId } = useLinkWork(pageId);
  const listRef = useRef<HTMLDivElement | null>(null);

  // The order is saved as a whole, so it cannot change while it is in use.
  const busy = pending > 0;

  // Shown at once, and put back if the server disagrees.
  const move = (from: number, to: number) => {
    const ids = links.map(({ id }) => id);
    ids.splice(to, 0, ...ids.splice(from, 1));
    // Drawn before the list is locked, or a dropped row flashes back for a frame.
    flushSync(() => reorderLinks(pageId, from, to));

    return inTurn(pageId, async () => {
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

  /** Puts a deleted link back where it was among the links there are now. */
  const restore = (link: Link) =>
    inTurn(pageId, async () => {
      try {
        const ids = await addItemToBranch(pageId, link);
        const id = ids.pop();
        setNewId(link.id, id);
        const next = linksAfter(pageId, id, ids).find((one) =>
          ids.includes(one)
        );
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

  const remove = (link: Link) => {
    const following = linksAfter(
      pageId,
      link.id,
      links.map(({ id }) => id)
    );

    return inTurn(pageId, async () => {
      try {
        await deleteSavedLink(pageId, link.id);
      } catch (error) {
        console.error("Deleting the link failed:", error);
        showError(
          `${link.title} was not deleted. Check your connection and try again.`
        );
        return;
      }
      rememberDeleted(pageId, { id: link.id, following });
      clearErrors();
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
      showUndo(`${link.title} deleted`, () => restore(link));
    }, link.id);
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
                      onDelete={busy ? undefined : () => remove(link)}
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
