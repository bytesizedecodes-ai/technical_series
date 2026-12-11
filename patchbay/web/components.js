// shadcn/ui for a page of plain ES modules: every component of the new-york-v4 registry the console
// uses, as a function over `h()` with the registry's own class strings and data-slot attributes.
// The Radix primitives are replaced by the platform's own elements (native <dialog>, <details>,
// <input type=checkbox>, <select>), which is what the components render down to anyway.
// The one value substitution: `link` buttons are cobalt (`--signal`), the console's link colour.
import { twMerge } from "/vendor/tailwind-merge.js";
import { h, icon } from "./dom.js";

/** shadcn's `cn`: join the class strings (clsx), then let the later one win where two set the same thing (twMerge). */
export const cn = (...parts) => twMerge(...parts.flat(Infinity).filter((p) => typeof p === "string" && p.trim()));

/** Split `{ class, as, ...options, ...html }`: the component's own keys come out, the rest is for the element. */
function split(props, keys) {
  // The first argument is the props object. A node there is a child whose `{}` was forgotten, and it would
  // otherwise vanish without a word (a card header that never renders).
  if (props instanceof Node || Array.isArray(props)) throw new TypeError("A component takes its props object first: pass {} before the children.");
  const { class: cls, as, ...rest } = props ?? {};
  const own = { class: cls, as };
  for (const key of keys) {
    if (key in rest) own[key] = rest[key];
    delete rest[key];
  }
  return [own, rest];
}

const parts = (base, variants, name) => (name ? [base, variants[name] ?? variants.default] : [base]);

// ── Button ────────────────────────────────────────────────────────────────────

const BUTTON_BASE =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";
const BUTTON_VARIANTS = {
  default: "bg-primary text-primary-foreground hover:bg-primary/90",
  destructive: "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20",
  outline: "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  ghost: "hover:bg-accent hover:text-accent-foreground",
  link: "text-signal underline-offset-4 hover:underline",
};
const BUTTON_SIZES = {
  default: "h-9 px-4 py-2 has-[>svg]:px-3",
  xs: "h-6 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
  sm: "h-8 gap-1.5 rounded-md px-3 has-[>svg]:px-2.5",
  lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
  icon: "size-9",
  "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
  "icon-sm": "size-8",
  "icon-lg": "size-10",
};

/** `<Button variant size as>`: a `<button>` (type=button unless given) or, with `as: "a"`, a link. */
export function Button(props, ...children) {
  const [{ class: cls, as, variant = "default", size = "default" }, rest] = split(props, ["variant", "size"]);
  return h(as ?? "button", { "data-slot": "button", "data-variant": variant, "data-size": size, type: as ? undefined : "button", ...rest, class: cn(...parts(BUTTON_BASE, BUTTON_VARIANTS, variant), BUTTON_SIZES[size] ?? "", cls) }, ...children);
}

/** The dialog's close button, as shadcn places it: top right, quiet until hovered. */
export const DIALOG_CLOSE =
  "absolute top-4 right-4 rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

// ── Badge ─────────────────────────────────────────────────────────────────────

const BADGE_BASE =
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-[color,box-shadow] [&>svg]:pointer-events-none [&>svg]:size-3";
const BADGE_VARIANTS = {
  default: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  destructive: "bg-destructive text-white",
  outline: "border-border text-foreground",
  // Patchbay's two signal tones, on the same anatomy: cobalt while something runs, crimson when it needs Suren.
  running: "border-signal/40 bg-signal-soft text-signal",
  waiting: "border-destructive/40 bg-destructive/10 text-destructive",
};
export function Badge(props, ...children) {
  const [{ class: cls, as, variant = "default" }, rest] = split(props, ["variant"]);
  return h(as ?? "span", { "data-slot": "badge", "data-variant": variant, ...rest, class: cn(...parts(BADGE_BASE, BADGE_VARIANTS, variant), cls) }, ...children);
}

// ── Card ──────────────────────────────────────────────────────────────────────

/**
 * `flush`: a card whose content runs edge to edge (a table, a log): no padding or gaps of its own, and
 * its header and footer are ruled off. `destructive`: the crimson border, with a tinted header.
 * `signoff`: the card Suren acts in; its footer is the action bar.
 */
export function Card(props, ...children) {
  const [{ class: cls, as, flush, destructive, signoff }, rest] = split(props, ["flush", "destructive", "signoff"]);
  return h(as ?? "div", { "data-slot": "card", ...rest, class: cn("flex flex-col rounded-xl border bg-card text-card-foreground shadow-sm", flush ? "gap-0 py-0" : "gap-6 py-6", destructive && "card--destructive border-destructive", signoff && "card--signoff", cls) }, ...children);
}
export function CardHeader(props, ...children) {
  const { flush, ...rest } = props ?? {};
  return h("div", { "data-slot": "card-header", ...rest, class: cn("@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6", flush && "border-b border-divider pt-5 pb-4", rest.class) }, ...children);
}
export function CardTitle(props, ...children) {
  const { as = "h2", ...rest } = props ?? {};
  return h(as, { "data-slot": "card-title", ...rest, class: cn("text-base leading-none font-semibold", rest.class) }, ...children);
}
export const CardDescription = (props, ...children) => h("p", { "data-slot": "card-description", ...props, class: cn("text-sm text-muted-foreground", props?.class) }, ...children);
export const CardAction = (props, ...children) => h("div", { "data-slot": "card-action", ...props, class: cn("col-start-2 row-span-2 row-start-1 flex items-center gap-2 self-start justify-self-end", props?.class) }, ...children);
export function CardContent(props, ...children) {
  const { flush, ...rest } = props ?? {};
  return h("div", { "data-slot": "card-content", ...rest, class: cn(flush ? "px-0" : "px-6", rest.class) }, ...children);
}
export function CardFooter(props, ...children) {
  const { flush, ...rest } = props ?? {};
  return h("div", { "data-slot": "card-footer", ...rest, class: cn("flex flex-wrap items-center gap-2.5 px-6", flush ? "border-t border-divider py-4" : "[.border-t]:pt-6", rest.class) }, ...children);
}

// ── Tabs ──────────────────────────────────────────────────────────────────────

/** The list is a muted pill; the active trigger is the white tab lifted out of it. `active` is the trigger's state. */
export const TabsList = (props, ...children) => h("div", { "data-slot": "tabs-list", "data-variant": "default", ...props, class: cn("group/tabs-list inline-flex h-9 w-fit items-center justify-center rounded-lg bg-muted p-[3px] text-muted-foreground", props?.class) }, ...children);
const TABS_TRIGGER =
  "inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap text-foreground/60 transition-all hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 group-data-[variant=default]/tabs-list:data-[state=active]:shadow-sm data-[state=active]:bg-background data-[state=active]:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";
export function TabsTrigger(props, ...children) {
  const [{ class: cls, as, active }, rest] = split(props, ["active"]);
  return h(as ?? "button", { "data-slot": "tabs-trigger", "data-state": active ? "active" : "inactive", type: as ? undefined : "button", ...rest, class: cn(TABS_TRIGGER, cls) }, ...children);
}

// ── Dialog (native <dialog>) ─────────────────────────────────────────────────

export const DialogHeader = (props, ...children) => h("div", { "data-slot": "dialog-header", ...props, class: cn("flex flex-col gap-2 pr-6 text-center sm:text-left", props?.class) }, ...children);
export const DialogTitle = (props, ...children) => h("h2", { "data-slot": "dialog-title", ...props, class: cn("text-lg leading-none font-semibold", props?.class) }, ...children);
export const DialogDescription = (props, ...children) => h("p", { "data-slot": "dialog-description", ...props, class: cn("text-sm text-muted-foreground", props?.class) }, ...children);
export const DialogFooter = (props, ...children) => h("div", { "data-slot": "dialog-footer", ...props, class: cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", props?.class) }, ...children);
export const DialogClose = (props, ...children) => Button({ variant: "ghost", size: "icon-sm", "aria-label": "Close dialog", ...props, class: cn(DIALOG_CLOSE, props?.class) }, icon("x"), ...children);

// ── Alert ─────────────────────────────────────────────────────────────────────

const ALERT_BASE =
  "relative grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-lg border px-4 py-3 text-sm has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-3 [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current";
const ALERT_VARIANTS = {
  default: "bg-card text-card-foreground",
  destructive: "bg-card text-destructive *:data-[slot=alert-description]:text-destructive/90 [&>svg]:text-current",
  // Patchbay's cobalt notice (the package is stale, the critic could not see the frames).
  info: "border-signal/30 bg-signal-soft text-signal-ink *:data-[slot=alert-description]:text-signal-ink/90 [&>svg]:text-current",
};
/** The icon goes in first; an action button goes inside the description so it stays in the text column. */
export function Alert(props, ...children) {
  const [{ class: cls, variant = "default" }, rest] = split(props, ["variant"]);
  return h("div", { "data-slot": "alert", role: "alert", ...rest, class: cn(...parts(ALERT_BASE, ALERT_VARIANTS, variant), cls) }, ...children);
}
export const AlertTitle = (props, ...children) => h("div", { "data-slot": "alert-title", ...props, class: cn("col-start-2 min-h-4 font-medium tracking-tight", props?.class) }, ...children);
export const AlertDescription = (props, ...children) => h("div", { "data-slot": "alert-description", ...props, class: cn("col-start-2 grid justify-items-start gap-1 text-sm text-muted-foreground [&_p]:leading-relaxed", props?.class) }, ...children);

// ── Field, Label, Input, Textarea, Select ─────────────────────────────────────

export const Field = (props, ...children) => h("div", { "data-slot": "field", ...props, class: cn("group/field flex w-full flex-col gap-2 data-[invalid=true]:text-destructive", props?.class) }, ...children);
export const Label = (props, ...children) => h("label", { "data-slot": "label", ...props, class: cn("flex items-center gap-2 text-sm leading-none font-medium select-none", props?.class) }, ...children);
export const FieldDescription = (props, ...children) => h("p", { "data-slot": "field-description", ...props, class: cn("text-[13px] leading-normal font-normal text-muted-foreground", props?.class) }, ...children);
export const FieldError = (props, ...children) => h("p", { "data-slot": "field-error", role: "alert", ...props, class: cn("text-[13px] font-normal text-destructive", props?.class) }, ...children);

const INPUT_BASE =
  "h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20";
export const Input = (props) => h("input", { "data-slot": "input", ...props, class: cn(INPUT_BASE, props?.class) });
export const Textarea = (props, ...children) => h("textarea", { "data-slot": "textarea", ...props, class: cn("flex field-sizing-content min-h-16 w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm", props?.class) }, ...children);
/** A native `<select>` with the Select trigger's look; the chevron is drawn in the stylesheet. */
export const Select = (props, ...children) => h("select", { "data-slot": "select-trigger", ...props, class: cn(INPUT_BASE, "select appearance-none pr-8 whitespace-nowrap [&>option]:text-foreground", props?.class) }, ...children);

// ── Checkbox and Switch (native inputs) ───────────────────────────────────────

export const Checkbox = (props) => h("input", { type: "checkbox", "data-slot": "checkbox", ...props, class: cn("checkbox", props?.class) });
/** `<input type=checkbox role=switch>` hidden, with its track beside it; wrap both in a `<label>` with the text. */
export function Switch(props) {
  const { class: cls, ...rest } = props ?? {};
  return [
    h("input", { type: "checkbox", role: "switch", "data-slot": "switch", ...rest, class: cn("peer sr-only", cls) }),
    h("span", { class: "switch", "aria-hidden": "true" }, h("span", { "data-slot": "switch-thumb", class: "switch__thumb" })),
  ];
}

// ── Separator, Skeleton, Progress, Spinner ────────────────────────────────────

export const Separator = (props) => h("div", { "data-slot": "separator", role: "none", ...props, class: cn("shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px", props?.class) });
export const Skeleton = (props) => h("div", { "data-slot": "skeleton", ...props, class: cn("animate-pulse rounded-md bg-accent", props?.class) });
/** The track; the indicators follow as children. Two can share it: your recordings (cobalt) and the draft (grey). */
export const Progress = (props, ...children) => h("div", { "data-slot": "progress", ...props, class: cn("relative flex h-2 w-full overflow-hidden rounded-full bg-primary/20", props?.class) }, ...children);
export const ProgressIndicator = ({ width, tone, ...props } = {}, ...children) => h("div", { "data-slot": "progress-indicator", ...props, class: cn("h-full transition-all", tone === "tts" ? "bg-night-muted" : "bg-signal", props?.class), style: { width, ...(props?.style ?? {}) } }, ...children);
export const Spinner = (props) => icon("loader", "Loading", { class: cn("size-4 animate-spin", props?.class), role: "status", ...props });

// ── Accordion (native <details>) ──────────────────────────────────────────────

export const AccordionItem = (props, ...children) => h("details", { "data-slot": "accordion-item", ...props, class: cn("group border-b last:border-b-0", props?.class) }, ...children);
export const AccordionTrigger = (props, ...children) =>
  h("summary", { "data-slot": "accordion-trigger", ...props, class: cn("flex flex-1 cursor-pointer list-none items-start justify-between gap-4 rounded-md py-4 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden", props?.class) }, ...children, icon("chevronDown", "", { class: "pointer-events-none mt-0.5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" }));
export const AccordionContent = (props, ...children) => h("div", { "data-slot": "accordion-content", ...props, class: cn("pb-4 text-sm", props?.class) }, ...children);

// ── Table ─────────────────────────────────────────────────────────────────────

/** Wraps the table in its scroll container, as shadcn's Table does. `class` goes to the table. */
export function Table(props, ...children) {
  const { class: cls, ...rest } = props ?? {};
  return h("div", { "data-slot": "table-container", class: "relative w-full overflow-x-auto" }, h("table", { "data-slot": "table", ...rest, class: cn("w-full caption-bottom text-sm", cls) }, ...children));
}
export const TableHeader = (props, ...children) => h("thead", { "data-slot": "table-header", ...props, class: cn("[&_tr]:border-b", props?.class) }, ...children);
export const TableBody = (props, ...children) => h("tbody", { "data-slot": "table-body", ...props, class: cn("[&_tr:last-child]:border-0", props?.class) }, ...children);
export const TableRow = (props, ...children) => h("tr", { "data-slot": "table-row", ...props, class: cn("border-b transition-colors hover:bg-muted/50", props?.class) }, ...children);
export const TableHead = (props, ...children) => h("th", { "data-slot": "table-head", ...props, class: cn("h-10 px-3 text-left align-middle font-medium whitespace-nowrap text-foreground", props?.class) }, ...children);
export const TableCell = (props, ...children) => h("td", { "data-slot": "table-cell", ...props, class: cn("px-3 py-2 align-middle", props?.class) }, ...children);

// ── Breadcrumb ────────────────────────────────────────────────────────────────

export const Breadcrumb = (props, ...children) => h("nav", { "data-slot": "breadcrumb", "aria-label": "Breadcrumb", ...props, class: cn("mb-3", props?.class) }, ...children);
export const BreadcrumbList = (props, ...children) => h("ol", { "data-slot": "breadcrumb-list", ...props, class: cn("flex flex-wrap items-center gap-1.5 text-sm break-words text-muted-foreground sm:gap-2", props?.class) }, ...children);
export const BreadcrumbItem = (props, ...children) => h("li", { "data-slot": "breadcrumb-item", ...props, class: cn("inline-flex items-center gap-1.5", props?.class) }, ...children);
export const BreadcrumbLink = (props, ...children) => h("a", { "data-slot": "breadcrumb-link", ...props, class: cn("transition-colors hover:text-foreground", props?.class) }, ...children);
export const BreadcrumbPage = (props, ...children) => h("span", { "data-slot": "breadcrumb-page", role: "link", "aria-disabled": "true", "aria-current": "page", ...props, class: cn("font-normal text-foreground", props?.class) }, ...children);
export const BreadcrumbSeparator = (props) => h("li", { "data-slot": "breadcrumb-separator", role: "presentation", "aria-hidden": "true", ...props, class: cn("[&>svg]:size-3.5", props?.class) }, icon("chevronRight"));

// ── Empty (also the loading and error panels) ─────────────────────────────────

export const Empty = (props, ...children) => h("div", { "data-slot": "empty", ...props, class: cn("flex min-w-0 flex-1 flex-col items-center justify-center gap-4 rounded-lg p-6 text-center text-balance md:p-12", props?.class) }, ...children);
export const EmptyHeader = (props, ...children) => h("div", { "data-slot": "empty-header", ...props, class: cn("flex max-w-sm flex-col items-center gap-2 text-center", props?.class) }, ...children);
export const EmptyMedia = (props, ...children) => h("div", { "data-slot": "empty-media", ...props, class: cn("mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0", props?.class) }, ...children);
export const EmptyTitle = (props, ...children) => h("h2", { "data-slot": "empty-title", ...props, class: cn("text-lg font-medium tracking-tight", props?.class) }, ...children);
export const EmptyDescription = (props, ...children) => h("p", { "data-slot": "empty-description", ...props, class: cn("text-sm/relaxed text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary", props?.class) }, ...children);
export const EmptyContent = (props, ...children) => h("div", { "data-slot": "empty-content", ...props, class: cn("flex w-full max-w-sm min-w-0 flex-col items-center gap-4 text-sm text-balance", props?.class) }, ...children);
