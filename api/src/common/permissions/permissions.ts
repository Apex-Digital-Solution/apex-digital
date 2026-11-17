/**
 * Module-based permission catalogue. A role is granted a set of `module:action` pairs.
 * The admin panel renders this catalogue as the role permission matrix.
 */
export const PERMISSION_ACTIONS = [
  'view',
  'create',
  'update',
  'delete',
] as const;
export type PermissionAction = (typeof PERMISSION_ACTIONS)[number];

export type PermissionGroup = 'content' | 'inbox' | 'administration';

interface ModuleDefinition {
  label: string;
  group: PermissionGroup;
  actions: readonly PermissionAction[];
}

const CRUD = ['view', 'create', 'update', 'delete'] as const;
const SINGLETON = ['view', 'update'] as const;

export const PERMISSION_MODULES = {
  settings: { label: 'Site Settings', group: 'content', actions: SINGLETON },
  contact_info: { label: 'Contact Info', group: 'content', actions: SINGLETON },
  pages: { label: 'Pages & SEO', group: 'content', actions: SINGLETON },
  services: { label: 'Services', group: 'content', actions: CRUD },
  approach: { label: 'Approach Steps', group: 'content', actions: CRUD },
  projects: { label: 'Projects', group: 'content', actions: CRUD },
  clients: { label: 'Clients', group: 'content', actions: CRUD },
  team: { label: 'Team Members', group: 'content', actions: CRUD },
  testimonials: { label: 'Testimonials', group: 'content', actions: CRUD },
  stats: { label: 'Stats', group: 'content', actions: CRUD },
  faqs: { label: 'FAQs', group: 'content', actions: CRUD },
  blog: { label: 'Blog Posts', group: 'content', actions: CRUD },
  media: { label: 'Media Library', group: 'content', actions: CRUD },
  messages: {
    label: 'Contact Messages',
    group: 'inbox',
    actions: ['view', 'update', 'delete'],
  },
  users: { label: 'Users', group: 'administration', actions: CRUD },
  roles: {
    label: 'Roles & Permissions',
    group: 'administration',
    actions: CRUD,
  },
} as const satisfies Record<string, ModuleDefinition>;

export type PermissionModule = keyof typeof PERMISSION_MODULES;
export type PermissionKey = `${PermissionModule}:${PermissionAction}`;

export const permissionKey = (
  module: PermissionModule,
  action: PermissionAction,
): PermissionKey => `${module}:${action}`;

export function isValidPermission(module: string, action: string): boolean {
  const def = (PERMISSION_MODULES as Record<string, ModuleDefinition>)[module];
  return !!def && (def.actions as readonly string[]).includes(action);
}

/** Every grant for the given modules, e.g. for seeding a role. */
export function allPermissionsFor(modules: PermissionModule[]) {
  return modules.flatMap((module) =>
    (PERMISSION_MODULES[module].actions as readonly PermissionAction[]).map(
      (action) => ({ module, action }),
    ),
  );
}

export const CONTENT_MODULES = (
  Object.keys(PERMISSION_MODULES) as PermissionModule[]
).filter((m) => PERMISSION_MODULES[m].group === 'content');

export function permissionCatalogue() {
  return (Object.keys(PERMISSION_MODULES) as PermissionModule[]).map((key) => ({
    key,
    label: PERMISSION_MODULES[key].label,
    group: PERMISSION_MODULES[key].group,
    actions: [...PERMISSION_MODULES[key].actions],
  }));
}
