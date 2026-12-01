import "./app.css"

import { StrictMode, createContext, useContext, useEffect, type ReactNode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router"
import {
  ArrowsDownUpIcon,
  BellIcon,
  CaretDownIcon,
  DotsThreeIcon,
  DownloadSimpleIcon,
  FunnelIcon,
  InfoIcon,
  PaperPlaneTiltIcon,
  TrashIcon,
  TrayIcon,
  WarningIcon,
  XIcon,
} from "@phosphor-icons/react"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertTitle,
  AppFrame,
  AppFrameNavLink,
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
  Badge,
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxValue,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  FieldGroup,
  FieldSet,
  Link,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  Progress,
  ProgressLabel,
  ProgressValue,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  Separator,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Skeleton,
  Spinner,
  Switch,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  TextArea,
  TextField,
  ToggleGroup,
  ToggleGroupItem,
  Toaster,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  schoolTheme,
  toast,
  useComboboxAnchor,
  type BrandingStep,
  type FrameSchool,
} from "../../src/index.js"
import { PreviewControls } from "./controls.js"
import { DATASETS, type DataKey, type Dataset } from "./data.js"
import { PAGE_PARTS, type PagePart } from "./parts.js"
import { SCHOOLS } from "./schools.js"

const params = new URLSearchParams(window.location.search)
const schoolKey = params.get("school") ?? "dark"
const school = SCHOOLS[schoolKey]
const step = (params.get("step") ?? "medium") as BrandingStep
const layout = (params.get("layout") ?? "top") as "top" | "left" | "plain"
const show = params.get("show") ?? ""
const section = params.get("section") ?? ""
const only = params.get("only")?.split(",").filter(Boolean)
const dataKey = (params.get("data") ?? "demo") as DataKey
const data = DATASETS[dataKey] ?? DATASETS.demo

if (school) {
  for (const [key, value] of Object.entries(schoolTheme({ primaryColor: school.primaryColor }, step))) {
    document.documentElement.style.setProperty(key, value)
  }
}

const DataContext = createContext<Dataset>(data)
const useData = () => useContext(DataContext)

function useSchoolName() {
  const current = useData()
  return school ? current.schoolNames?.[schoolKey] ?? school.name : current.fallbackSchoolName
}

function statusVariant(status: string): "default" | "secondary" | "outline" | "destructive" {
  if (status.startsWith("Deposited")) return "default"
  if (status.startsWith("Incomplete")) return "outline"
  if (status.startsWith("Withdrawn")) return "destructive"
  return "secondary"
}

function count(n: number, one: string, many = `${one}s`) {
  return `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`
}

function pageItems(page: number, last: number): (number | "gap")[] {
  if (last < 1) return []
  const items: (number | "gap")[] = []
  const start = Math.max(1, page - 1)
  const end = Math.min(last, page + 1)
  if (start > 1) items.push(1)
  if (start > 2) items.push("gap")
  for (let p = start; p <= end; p++) items.push(p)
  if (end < last - 1) items.push("gap")
  if (end < last) items.push(last)
  return items
}

function initials(name: string) {
  const parts = name.replace(/[^\p{L}\s-]/gu, "").split(/[\s-]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : "")).toUpperCase()
}

function portrait(name: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="#c9b8a6"/><circle cx="32" cy="25" r="12" fill="#8a6f5a"/><path d="M10 64c2-14 11-21 22-21s20 7 22 21z" fill="#8a6f5a"/><title>${name}</title></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

function shows(part: PagePart) {
  return !only || PAGE_PARTS[part].some((component) => only.includes(component))
}

function Section({ id, title, children }: { id: PagePart; title: string; children: ReactNode }) {
  if (section && section !== id) return null
  if (!shows(id)) return null
  return (
    <section id={id} className="flex flex-col gap-3">
      <h2 data-fixture="" className="text-sm font-medium">{title}</h2>
      {children}
    </section>
  )
}

function Alerts() {
  const current = useData()
  const name = useSchoolName()
  return (
    <>
      <Alert>
        <InfoIcon />
        <AlertTitle>Import finished</AlertTitle>
        <AlertDescription>
          {count(current.importCount, "student")} from the {name} application system {current.importCount === 1 ? "was" : "were"} added to the list.
        </AlertDescription>
        <AlertAction>
          <Button variant="ghost" size="icon-sm" aria-label="Dismiss">
            <XIcon />
          </Button>
        </AlertAction>
      </Alert>
      <Alert variant="destructive">
        <WarningIcon />
        <AlertTitle>
          {count(current.missingTranscripts, "transcript")} {current.missingTranscripts === 1 ? "is" : "are"} missing
        </AlertTitle>
        <AlertDescription>The deposit deadline is May 1. Students without a transcript cannot deposit.</AlertDescription>
      </Alert>
    </>
  )
}

function Stats() {
  const current = useData()
  const lead = current.counselors[0]
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Card>
        <CardHeader>
          <CardDescription>Applications</CardDescription>
          <CardTitle className="text-2xl tabular-nums">{current.applications.toLocaleString("en-US")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={current.filesChecked}>
            <ProgressLabel>Files checked</ProgressLabel>
            <ProgressValue />
          </Progress>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardDescription>Deposits</CardDescription>
          <CardTitle className="text-2xl tabular-nums">{current.deposits.toLocaleString("en-US")}</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-3">
          {lead ? (
            <Avatar>
              <AvatarImage src={portrait(lead)} alt={lead} />
              <AvatarFallback>{initials(lead)}</AvatarFallback>
              <AvatarBadge />
            </Avatar>
          ) : null}
          <AvatarGroup>
            {current.counselors.slice(1, 4).map((name) => (
              <Avatar key={name} size="sm">
                <AvatarFallback>{initials(name)}</AvatarFallback>
              </Avatar>
            ))}
            {current.counselors.length > 4 ? (
              <AvatarGroupCount>+{(current.counselors.length - 4).toLocaleString("en-US")}</AvatarGroupCount>
            ) : null}
          </AvatarGroup>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardDescription>Campus visits this week</CardDescription>
          <CardTitle className="text-2xl tabular-nums">{current.visits.toLocaleString("en-US")}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <Skeleton className="h-4 w-3/4" />
          <div className="flex items-center gap-2 text-sm">
            <Spinner />
            Loading visit details
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

const TEAMS = ["Transfer team", "First-year team"]

function Toolbar() {
  const current = useData()
  const anchor = useComboboxAnchor()
  const groups = TEAMS.map((team, index) => ({
    value: team,
    items: current.counselors.filter((_, i) => i % TEAMS.length === index),
  })).filter((group) => group.items.length > 0)
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select items={current.terms} defaultValue={current.terms[0]?.value} defaultOpen={show === "select"}>
        <SelectTrigger className="w-64" aria-label="Term">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Terms</SelectLabel>
            {current.terms.slice(0, 1).map((term) => (
              <SelectItem key={term.value} value={term.value}>{term.label}</SelectItem>
            ))}
          </SelectGroup>
          {current.terms.length > 1 ? <SelectSeparator /> : null}
          {current.terms.length > 1 ? (
            <SelectGroup>
              <SelectLabel>Earlier terms</SelectLabel>
              {current.terms.slice(1).map((term) => (
                <SelectItem key={term.value} value={term.value}>{term.label}</SelectItem>
              ))}
            </SelectGroup>
          ) : null}
        </SelectContent>
      </Select>
      <Combobox items={groups} defaultOpen={show === "combobox"}>
        <ComboboxInput placeholder="Assign a counselor" aria-label="Assign a counselor" className="w-64" />
        <ComboboxContent>
          <ComboboxEmpty>No counselor matches that name.</ComboboxEmpty>
          <ComboboxList>
            {(group: { value: string; items: string[] }, index: number) => (
              <ComboboxGroup key={group.value} items={group.items}>
                {index > 0 ? <ComboboxSeparator /> : null}
                <ComboboxLabel>{group.value}</ComboboxLabel>
                <ComboboxCollection>
                  {(name: string) => (
                    <ComboboxItem key={name} value={name}>{name}</ComboboxItem>
                  )}
                </ComboboxCollection>
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <Combobox items={current.counselors} multiple defaultValue={current.counselors.slice(0, 3)} defaultOpen={show === "chips"}>
        <ComboboxChips ref={anchor} className="w-80">
          <ComboboxValue>
            {(values: string[]) => (
              <>
                {values.map((name) => (
                  <ComboboxChip key={name}>{name}</ComboboxChip>
                ))}
                <ComboboxChipsInput placeholder="Copy a counselor" aria-label="Copy a counselor" />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>No counselor matches that name.</ComboboxEmpty>
          <ComboboxList>
            {(name: string) => (
              <ComboboxItem key={name} value={name}>{name}</ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <Popover defaultOpen={show === "popover"}>
        <PopoverTrigger render={<Button variant="outline" />}>
          <FunnelIcon />
          Filters
        </PopoverTrigger>
        <PopoverContent align="start" className="w-72">
          <PopoverHeader>
            <PopoverTitle>Show students who</PopoverTitle>
            <PopoverDescription>Filters apply to this list only.</PopoverDescription>
          </PopoverHeader>
          {current.filters.map((filter, index) => (
            <label key={filter} className="flex items-center gap-2 text-sm">
              <Checkbox defaultChecked={index < 2} />
              {filter}
            </label>
          ))}
        </PopoverContent>
      </Popover>
      <ToggleGroup defaultValue={["list"]} variant="outline" aria-label="View">
        <ToggleGroupItem value="list">List</ToggleGroupItem>
        <ToggleGroupItem value="board">Board</ToggleGroupItem>
        <ToggleGroupItem value="calendar">Calendar</ToggleGroupItem>
      </ToggleGroup>
      <Tooltip defaultOpen={show === "tooltip"}>
        <TooltipTrigger render={<Button variant="ghost" size="icon" aria-label={current.tooltip} />}>
          <DownloadSimpleIcon />
        </TooltipTrigger>
        <TooltipContent>{current.tooltip}</TooltipContent>
      </Tooltip>
    </div>
  )
}

function StudentsTable() {
  const current = useData()
  return (
    <Card>
      <CardHeader>
        <CardTitle>Students to follow up with</CardTitle>
        <CardDescription>{current.currentTerm}, {count(current.totalStudents, "student")}</CardDescription>
        <CardAction>
          <DropdownMenu defaultOpen={show === "menu"}>
            <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
              Actions <CaretDownIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel>{count(current.selectedCount, "student")} selected</DropdownMenuLabel>
                <DropdownMenuItem>
                  <PaperPlaneTiltIcon />
                  {current.action}
                  <DropdownMenuShortcut>⌘R</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <DownloadSimpleIcon />
                  Export to a spreadsheet
                </DropdownMenuItem>
                <DropdownMenuSub defaultOpen={show === "menu"}>
                  <DropdownMenuSubTrigger>
                    <ArrowsDownUpIcon />
                    Reassign counselor
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    <DropdownMenuRadioGroup defaultValue={current.counselors[0]}>
                      {current.counselors.slice(0, 6).map((name) => (
                        <DropdownMenuRadioItem key={name} value={name}>{name}</DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem defaultChecked>Show withdrawn students</DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">
                <TrashIcon />
                Remove from this list
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8">
                <Checkbox aria-label="Select all students" />
              </TableHead>
              <TableHead>Student</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Counselor</TableHead>
              <TableHead>Last contact</TableHead>
              <TableHead className="text-right">Files</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {current.students.map((student, index) => (
              <TableRow key={student.id} data-state={index === 1 ? "selected" : undefined}>
                <TableCell>
                  <Checkbox aria-label={`Select ${student.name}`} defaultChecked={index === 1 || index === 3} />
                </TableCell>
                <TableCell>
                  <div className="font-medium">{student.name}</div>
                  <div className="text-xs text-muted-foreground">ID {student.id}</div>
                </TableCell>
                <TableCell>
                  <Badge variant={statusVariant(student.status)}>{student.status}</Badge>
                </TableCell>
                <TableCell>
                  {student.counselor ? (
                    <div className="flex items-center gap-2">
                      <Avatar size="sm">
                        <AvatarFallback>{initials(student.counselor)}</AvatarFallback>
                      </Avatar>
                      {student.counselor}
                    </div>
                  ) : null}
                </TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">{student.lastContact}</TableCell>
                <TableCell className="text-right whitespace-nowrap tabular-nums">
                  {student.files === 1 ? "1 file" : `${student.files} files`}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={5}>Files on this page</TableCell>
              <TableCell className="text-right tabular-nums">
                {current.students.reduce((sum, student) => sum + student.files, 0).toLocaleString("en-US")}
              </TableCell>
            </TableRow>
          </TableFooter>
          <TableCaption>
            Showing {current.students.length.toLocaleString("en-US")} of {count(current.totalStudents, "student")}
          </TableCaption>
        </Table>
      </CardContent>
      <CardFooter>
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="#" disabled={current.page <= 1} />
            </PaginationItem>
            {pageItems(current.page, current.lastPage).map((item, index) =>
              item === "gap" ? (
                <PaginationItem key={`gap-${index}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={item}>
                  <PaginationLink href="#" isActive={item === current.page}>{item}</PaginationLink>
                </PaginationItem>
              )
            )}
            <PaginationItem>
              <PaginationNext href="#" disabled={current.page >= current.lastPage} />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </CardFooter>
    </Card>
  )
}

function Settings() {
  const current = useData()
  const schoolName = useSchoolName()
  return (
    <Card>
      <CardHeader>
        <CardTitle>Reminder settings</CardTitle>
        <CardDescription>How the follow-up agent contacts students who have not finished their files.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <label className="flex items-center justify-between gap-4 text-sm">
          Send text reminders
          <Switch defaultChecked />
        </label>
        <label className="flex items-center justify-between gap-4 text-sm">
          Copy the assigned counselor on every email reminder
          <Switch />
        </label>
        <label className="flex items-center justify-between gap-4 text-sm">
          Call students who do not reply
          <Switch disabled />
        </label>
        <Separator />
        <div className="flex flex-col gap-2 text-sm">
          <span className="font-medium" id="remind-label">Remind students</span>
          <RadioGroup defaultValue="weekly" aria-labelledby="remind-label">
            <label className="flex items-center gap-2">
              <RadioGroupItem value="daily" />
              Every day
            </label>
            <label className="flex items-center gap-2">
              <RadioGroupItem value="weekly" />
              Once a week
            </label>
            <label className="flex items-center gap-2">
              <RadioGroupItem value="deadline" />
              Only in the week before the deposit deadline of May 1
            </label>
            <label className="flex items-center gap-2">
              <RadioGroupItem value="monthly" disabled />
              Once a month
            </label>
          </RadioGroup>
        </div>
        <Separator />
        <label className="flex items-center gap-2 text-sm">
          <Checkbox defaultChecked />
          Stop reminders after a student withdraws
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox />
          Include students who applied before the early action deadline
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox disabled defaultChecked />
          Remind students who already deposited
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox aria-invalid />
          Students agreed to get text messages
        </label>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <AlertDialog defaultOpen={show === "alert-dialog"}>
          <AlertDialogTrigger render={<Button variant="destructive">Turn off reminders</Button>} />
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogMedia>
                <BellIcon />
              </AlertDialogMedia>
              <AlertDialogTitle>Turn off reminders for {count(current.totalStudents, "student")}?</AlertDialogTitle>
              <AlertDialogDescription>
                The agent stops at once. Reminders already sent stay in each student’s history.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep reminders</AlertDialogCancel>
              <AlertDialogAction variant="destructive">Turn off reminders</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Dialog defaultOpen={show === "dialog"}>
          <DialogTrigger render={<Button variant="outline">Edit message</Button>} />
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit the reminder text</DialogTitle>
              <DialogDescription>The agent sends this text to students with a missing transcript.</DialogDescription>
            </DialogHeader>
            <p className="rounded-lg bg-muted p-3 text-sm">{current.message(schoolName)}</p>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
              <Button>Save message</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Sheet defaultOpen={show === "sheet"}>
          <SheetTrigger render={<Button>Preview schedule</Button>} />
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Reminder schedule</SheetTitle>
              <SheetDescription>The next reminders that the agent sends.</SheetDescription>
            </SheetHeader>
            <div className="flex flex-col gap-3 px-4 text-sm">
              {current.schedule.map((row) => (
                <div key={row.date} className="flex justify-between gap-4">
                  <span>{row.date}</span>
                  <span className="text-muted-foreground">{count(row.count, "student")}</span>
                </div>
              ))}
            </div>
            <SheetFooter>
              <SheetClose render={<Button />}>Done</SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </CardFooter>
    </Card>
  )
}

function Form() {
  const current = useData()
  return (
    <Card>
      <CardHeader>
        <CardTitle>Reply settings</CardTitle>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <FieldSet legend="Where replies go">
            <TextField label="Reply-to address" type="email" defaultValue={current.replyTo} description={current.replyHint} />
            <TextField
              label="Backup address"
              type="email"
              defaultValue={current.replyTo ? `not-an-address ${current.replyTo}` : ""}
              error="Enter an email address, such as name@example.edu."
            />
            <TextField label="Counselor’s office phone" disabled defaultValue="(555) 010-2048" />
          </FieldSet>
          <TextArea label="Signature" defaultValue={current.signature} />
        </FieldGroup>
      </CardContent>
      <CardFooter className="flex-wrap gap-2">
        <Button onClick={() => toast.success(current.toast.title, { description: current.toast.description })}>{current.action}</Button>
        <Button variant="secondary">Save draft</Button>
        <Button variant="outline">Preview</Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="destructive">Delete draft</Button>
        <Button variant="link">What students see</Button>
        <Button size="xs">Extra small</Button>
        <Button size="sm">Small</Button>
        <Button size="lg">Large</Button>
        <Button size="icon-xs" variant="outline" aria-label="More actions">
          <DotsThreeIcon />
        </Button>
        <Button size="icon-sm" variant="outline" aria-label="Send now">
          <PaperPlaneTiltIcon />
        </Button>
        <Button size="icon-lg" variant="ghost" aria-label="Download the list">
          <DownloadSimpleIcon />
        </Button>
        <Button disabled>Sending</Button>
        <Link href="/help/reminders">How reminders work</Link>
      </CardFooter>
    </Card>
  )
}

function Notes() {
  const current = useData()
  const [first, ...rest] = current.notes
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Messages</CardTitle>
        </CardHeader>
        <CardContent>
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <TrayIcon />
              </EmptyMedia>
              <EmptyTitle>No messages yet</EmptyTitle>
              <EmptyDescription>Replies from students show here when the agent receives them.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" size="sm">Send a first message</Button>
            </EmptyContent>
          </Empty>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Counselor notes</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-sm">
          {first ? <p>{first}</p> : null}
          {rest.length > 0 ? (
            <Collapsible defaultOpen={show === "collapsible"}>
              <CollapsibleTrigger render={<Button variant="ghost" size="sm" className="-ml-2" />}>
                Show {count(rest.length, "more note", "more notes")} <CaretDownIcon />
              </CollapsibleTrigger>
              <CollapsibleContent className="flex flex-col gap-2 pt-2">
                {rest.map((note, index) => (
                  <p key={index}>{note}</p>
                ))}
              </CollapsibleContent>
            </Collapsible>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}

function ResourcesNav() {
  const current = useData()
  return (
    <NavigationMenu defaultValue={show === "nav" ? "guides" : undefined}>
      <NavigationMenuList>
        <NavigationMenuItem value="guides">
          <NavigationMenuTrigger>Counselor guides</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-96 gap-1 p-1">
              {current.guides.map((guide) => (
                <li key={guide.title}>
                  <NavigationMenuLink href="#">
                    <div className="flex flex-col gap-1">
                      <div className="font-medium">{guide.title}</div>
                      <div className="text-muted-foreground">{guide.description}</div>
                    </div>
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#">Reports</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}

function Toasts() {
  const current = useData()
  useEffect(() => {
    if (show !== "toast") return
    toast.success(current.toast.title, {
      description: current.toast.description,
      duration: Number.POSITIVE_INFINITY,
      action: { label: "Undo", onClick: () => undefined },
    })
    toast.error("The reminder to 1 student did not send.", { duration: Number.POSITIVE_INFINITY })
  }, [current])
  return <Toaster />
}

function Page() {
  const current = useData()
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 md:p-6">
      {shows("breadcrumb") ? <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#">Admissions</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#">{current.currentTerm}</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Follow-up list</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb> : null}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 data-fixture="" className="text-2xl font-medium">Follow-up list</h1>
        {shows("nav") ? <ResourcesNav /> : null}
      </div>
      <Section id="alerts" title="Alerts">
        <Alerts />
      </Section>
      <Section id="stats" title="Cards, progress, avatars, skeleton and spinner">
        <Stats />
      </Section>
      <Section id="toolbar" title="Select, combobox, popover, toggle group and tooltip">
        <Toolbar />
      </Section>
      <Section id="table" title="Table, checkbox, badge, dropdown menu and pagination">
        <StudentsTable />
      </Section>
      <Section id="settings" title="Switch, radio group, checkbox, separator, dialogs and sheet">
        <Settings />
      </Section>
      <Section id="form" title="Text fields, buttons and link">
        <Form />
      </Section>
      <Section id="notes" title="Empty state and collapsible">
        <Notes />
      </Section>
    </div>
  )
}

function App() {
  const current = useData()
  const nav = (
    <>
      {current.nav.map((link) => (
        <AppFrameNavLink key={link.to} to={link.to} end>
          {link.label}
        </AppFrameNavLink>
      ))}
    </>
  )
  const page = (
    <>
      {shows("tabs") ? <Tabs defaultValue="list" className="mx-auto w-full max-w-6xl px-4 pt-4 md:px-6">
        <TabsList>
          <TabsTrigger value="list">All students</TabsTrigger>
          <TabsTrigger value="mine">My students</TabsTrigger>
          <TabsTrigger value="flagged">
            <BellIcon />
            Flagged
          </TabsTrigger>
        </TabsList>
        <TabsContent value="list" />
      </Tabs> : null}
      <Page />
    </>
  )
  const frameSchool: FrameSchool | undefined = school
    ? { ...school, name: current.schoolNames?.[schoolKey] ?? school.name }
    : undefined
  return (
    <TooltipProvider>
      {frameSchool ? (
        <AppFrame school={frameSchool} step={step} layout={layout} appName={current.appName} nav={nav}>
          {page}
        </AppFrame>
      ) : (
        <AppFrame layout={layout} appName={current.appName} nav={nav}>
          {page}
        </AppFrame>
      )}
      <Toasts />
      {import.meta.env.DEV ? <PreviewControls /> : null}
    </TooltipProvider>
  )
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <DataContext.Provider value={data}>
        <App />
      </DataContext.Provider>
    </BrowserRouter>
  </StrictMode>
)
