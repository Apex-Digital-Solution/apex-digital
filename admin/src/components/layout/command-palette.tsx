import { ExternalLink, LogOut, Plus } from "lucide-react"
import { useNavigate } from "react-router"
import { useAuth } from "@/auth/auth-context"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { WEBSITE_URL } from "@/lib/api"
import { NAV, PROFILE_ITEM, SINGULAR } from "@/lib/navigation"

/** ⌘K / Ctrl+K palette: jump to any screen or start creating content. */
export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange(open: boolean): void }) {
  const navigate = useNavigate()
  const { can, logout } = useAuth()
  const go = (to: string) => {
    onOpenChange(false)
    void navigate(to)
  }

  const groups = NAV.map((g) => ({ ...g, items: g.items.filter((i) => !i.module || can(i.module)) })).filter(
    (g) => g.items.length,
  )
  const creatable = NAV.flatMap((g) => g.items).filter((i) => i.createTo && i.module && can(i.module, "create"))

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Search admin" description="Jump to a screen or action">
      {/* cmdk needs a <Command> root around the input and list for search to work. */}
      <Command loop className="rounded-none!">
      <CommandInput placeholder="Search screens and actions…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        {groups.map((group) => (
          <CommandGroup key={group.label} heading={group.label}>
            {group.items.map((item) => (
              <CommandItem key={item.to} value={`${item.label} ${item.keywords ?? ""}`} onSelect={() => go(item.to)}>
                <item.icon />
                {item.label}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
        {creatable.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Create">
              {creatable.map((item) => (
                <CommandItem key={item.createTo} value={`new ${item.label} create add`} onSelect={() => go(item.createTo!)}>
                  <Plus />
                  New {SINGULAR[item.label] ?? item.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}
        <CommandSeparator />
        <CommandGroup heading="Account">
          <CommandItem value="profile password account" onSelect={() => go(PROFILE_ITEM.to)}>
            <PROFILE_ITEM.icon />
            My profile
          </CommandItem>
          <CommandItem
            value="open website view site"
            onSelect={() => {
              onOpenChange(false)
              window.open(WEBSITE_URL, "_blank", "noopener")
            }}
          >
            <ExternalLink />
            Open website
          </CommandItem>
          <CommandItem value="sign out logout" onSelect={() => void logout()}>
            <LogOut />
            Sign out
          </CommandItem>
        </CommandGroup>
      </CommandList>
      </Command>
    </CommandDialog>
  )
}
