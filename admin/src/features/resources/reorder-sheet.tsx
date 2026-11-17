import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core"
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical, Loader2 } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import type { EntityRecord } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useResourceList, useResourceMutations } from "./resource-hooks"
import type { ResourceConfig } from "./types"

function Row({ row, config, index }: { row: EntityRecord; config: ResourceConfig; index: number }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: row.id })
  const thumb = config.thumbOf?.(row)
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "flex items-center gap-3 rounded-2xl border border-border bg-card px-3 py-2.5",
        isDragging && "relative z-10 border-primary shadow-lg ring-3 ring-primary-container-pale",
      )}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="grid size-8 cursor-grab touch-none place-items-center rounded-[8px] text-on-surface-muted hover:bg-surface-container active:cursor-grabbing"
        aria-label={`Drag ${config.titleOf(row)}`}
      >
        <GripVertical className="size-4" />
      </button>
      <span className="w-5 text-center text-label-sm text-on-surface-muted">{index + 1}</span>
      {thumb && <img src={thumb} alt="" className="size-9 rounded-lg border border-border object-cover" />}
      <span className="min-w-0 flex-1 truncate text-label-md">{config.titleOf(row)}</span>
      {row.isPublished === false && <span className="text-caption text-on-surface-muted">Hidden</span>}
    </li>
  )
}

/** Drag-and-drop (or keyboard: Space + arrows) ordering of a whole collection. */
export function ReorderSheet({ config, open, onOpenChange }: { config: ResourceConfig; open: boolean; onOpenChange(open: boolean): void }) {
  const { data, isLoading } = useResourceList(config, { page: 1, pageSize: 100, sort: "order" })
  const { reorder } = useResourceMutations(config)
  const [items, setItems] = useState<EntityRecord[]>([])
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }))

  const [snapshot, setSnapshot] = useState<unknown>(null)
  if (open && data && snapshot !== data) {
    setSnapshot(data)
    setItems(data.data)
  } else if (!open && snapshot !== null) {
    setSnapshot(null) // discard unsaved order when closed
  }

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    setItems((list) => arrayMove(list, list.findIndex((i) => i.id === active.id), list.findIndex((i) => i.id === over.id)))
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col gap-0 sm:max-w-md">
        <SheetHeader className="border-b border-border">
          <SheetTitle className="text-title-lg">Reorder {config.title.toLowerCase()}</SheetTitle>
          <SheetDescription>Drag items into the order they should appear on the website.</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 5 }, (_, i) => (
                <Skeleton key={i} className="h-14 rounded-2xl" />
              ))}
            </div>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
                <ol className="flex flex-col gap-2">
                  {items.map((row, i) => (
                    <Row key={row.id} row={row} config={config} index={i} />
                  ))}
                </ol>
              </SortableContext>
            </DndContext>
          )}
        </div>
        <SheetFooter className="flex-row justify-end border-t border-border">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            disabled={reorder.isPending || !items.length}
            onClick={() => reorder.mutate(items.map((i) => i.id), { onSuccess: () => onOpenChange(false) })}
          >
            {reorder.isPending && <Loader2 className="animate-spin" />}
            Save order
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
