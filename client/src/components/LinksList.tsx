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
import { showError, showUndo } from "@/lib/notify";

interface LinksListProps {
  pageId: string;
  links: Link[];
}

const LinksList = ({ pageId, links }: LinksListProps) => {
  const { addLink, deleteLink, reorderLinks } = useLinks();
  const [isReordering, setIsReordering] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  // Shown at once, and put back if the server disagrees.
  const move = async (from: number, to: number) => {
    const ids = links.map(({ id }) => id);
    ids.splice(to, 0, ...ids.splice(from, 1));

    setIsReordering(true);
    reorderLinks(pageId, from, to);
    try {
      await saveOrder(pageId, ids);
    } catch (error) {
      console.error("Saving the link order failed:", error);
      reorderLinks(pageId, to, from);
      showError("The new order was not saved, so the old one is back.");
    } finally {
      setIsReordering(false);
    }
  };

  const restore = async (link: Link, index: number) => {
    try {
      const ids = await addItemToBranch(pageId, link);
      const id = ids.pop();
      addLink(pageId, { ...link, id }, index);
      ids.splice(index, 0, id);
      await saveOrder(pageId, ids);
    } catch (error) {
      console.error("Restoring the link failed:", error);
      showError(
        `${link.title} was not put back in its place. Reload the page to check it.`
      );
    }
  };

  const remove = async (link: Link, index: number) => {
    try {
      await deleteSavedLink(pageId, link.id);
    } catch (error) {
      console.error("Deleting the link failed:", error);
      showError(
        `${link.title} was not deleted. Check your connection and try again.`
      );
      return;
    }
    deleteLink(pageId, link.id);
    // The deleted row had the focus.
    listRef.current?.focus({ preventScroll: true });
    showUndo(`${link.title} deleted`, () => restore(link, index));
  };

  const handleDragEnd = ({ source, destination }: DropResult) => {
    if (destination && destination.index !== source.index) {
      move(source.index, destination.index);
    }
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="links-list" isDropDisabled={isReordering}>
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
                isDragDisabled={isReordering}
              >
                {(provided, snapshot) => (
                  <div ref={provided.innerRef} {...provided.draggableProps}>
                    <LinkCard
                      link={link}
                      pageId={pageId}
                      isDragging={snapshot.isDragging}
                      dragHandleProps={provided.dragHandleProps}
                      onMoveUp={
                        index > 0 ? () => move(index, index - 1) : undefined
                      }
                      onMoveDown={
                        index < links.length - 1
                          ? () => move(index, index + 1)
                          : undefined
                      }
                      onDelete={() => remove(link, index)}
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
