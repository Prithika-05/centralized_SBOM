
import { useState } from "react";
import type { ReactNode } from "react";

import {
  Activity,
  Boxes,
  FileJson,
  LayoutDashboard,
  Network,
  Search,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";

import { Button } from "@/components/ui/button";

interface AppShellProps {
  children: ReactNode;
  onUploadClick: () => void;
}

const navigation = [
  {
    label: "Overview",
    href: "#overview",
    icon: LayoutDashboard,
  },
  {
    label: "SBOM Management",
    href: "#sbom-upload",
    icon: FileJson,
  },
  {
    label: "Security Analysis",
    href: "#security-analysis",
    icon: ShieldAlert,
  },
  {
    label: "Vulnerabilities",
    href: "#vulnerabilities",
    icon: Boxes,
  },
  {
    label: "Impact Analysis",
    href: "#impact-analysis",
    icon: Network,
  },
  {
    label: "CRA Validation",
    href: "#cra-validation",
    icon: ShieldCheck,
  },
];

export function AppShell({
  children,
  onUploadClick,
}: AppShellProps) {
  const [commandOpen, setCommandOpen] = useState(false);

  function navigateTo(section: string) {
    setCommandOpen(false);

    document
      .getElementById(section)
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }

  return (
    <SidebarProvider>
      <Sidebar
        collapsible="icon"
        variant="inset"
        className="border-r border-slate-200"
        >

        {/* Sidebar Header */}
        <SidebarHeader className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShieldCheck className="size-5" />
            </div>

            <div className="min-w-0 group-data-[collapsible=icon]:hidden">
              <p className="truncate text-sm font-semibold">
                CreatorHub Security
              </p>

              <p className="text-xs text-muted-foreground">
                SBOM Management
              </p>
            </div>
          </div>
        </SidebarHeader>

        <SidebarSeparator />

        {/* Sidebar Navigation */}
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>
              Workspace
            </SidebarGroupLabel>

            <SidebarGroupContent>
              <SidebarMenu>
                {navigation.map((item) => {
                  const Icon = item.icon;
                  const section = item.href.replace("#", "");

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        tooltip={item.label}
                        onClick={() => navigateTo(section)}
                      >
                        <Icon className="size-4" />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        {/* Sidebar Footer */}
        <SidebarFooter className="p-3">
          <div className="rounded-lg border bg-card p-3 group-data-[collapsible=icon]:hidden">
            <div className="flex items-center gap-2">
              <Activity className="size-4 text-muted-foreground" />

              <span className="text-xs font-medium">
                Local API configuration
              </span>
            </div>

            <p className="mt-1 text-xs text-muted-foreground">
              localhost:5000
            </p>
          </div>
        </SidebarFooter>
      </Sidebar>

      {/* Main Dashboard */}
      <SidebarInset className="min-w-0">

        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b bg-background/95 px-4 backdrop-blur sm:px-6">

          <div className="flex min-w-0 items-center gap-3">
            <SidebarTrigger />

            <div className="hidden sm:block">
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink
                      href="#overview"
                      onClick={(event) => {
                        event.preventDefault();
                        navigateTo("overview");
                      }}
                    >
                      Workspace
                    </BreadcrumbLink>
                  </BreadcrumbItem>

                  <BreadcrumbSeparator />

                  <BreadcrumbItem>
                    <BreadcrumbPage>
                      Dashboard
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-2">

            {/* Desktop Search */}
            <Button
              variant="outline"
              size="sm"
              className="hidden w-40 justify-start text-muted-foreground sm:flex"
              onClick={() => setCommandOpen(true)}
            >
              <Search className="mr-2 size-4" />

              Search

              <kbd className="ml-auto rounded border px-1.5 py-0.5 text-[10px]">
                ⌘ K
              </kbd>
            </Button>

            {/* Mobile Search */}
            <Button
              variant="ghost"
              size="icon"
              className="sm:hidden"
              onClick={() => setCommandOpen(true)}
              aria-label="Open navigation search"
            >
              <Search className="size-4" />
            </Button>

            {/* Upload Button */}
            <Button
              size="sm"
              onClick={onUploadClick}
            >
              <Upload className="mr-2 size-4" />

              <span className="hidden sm:inline">
                Upload SBOM
              </span>

              <span className="sm:hidden">
                Upload
              </span>
            </Button>

            {/* User Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full"
                    aria-label="Open workspace menu"
                  />
                }
              >
                <Avatar className="size-8">
                  <AvatarFallback>
                    CS
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  Security Workspace
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onSelect={() => navigateTo("overview")}
                >
                  Dashboard
                </DropdownMenuItem>

                <DropdownMenuItem
                  onSelect={onUploadClick}
                >
                  Upload SBOM
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

          </div>
        </header>

        {/* Command Search Dialog */}
        <CommandDialog
          open={commandOpen}
          onOpenChange={setCommandOpen}
        >
          <CommandInput
            placeholder="Search dashboard sections..."
          />

          <CommandList>
            <CommandEmpty>
              No matching section found.
            </CommandEmpty>

            <CommandGroup heading="Navigation">
              {navigation.map((item) => {
                const Icon = item.icon;

                return (
                  <CommandItem
                    key={item.href}
                    onSelect={() =>
                      navigateTo(item.href.replace("#", ""))
                    }
                  >
                    <Icon className="mr-2 size-4" />
                    {item.label}
                  </CommandItem>
                );
              })}
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading="Actions">
              <CommandItem
                onSelect={() => {
                  setCommandOpen(false);
                  onUploadClick();
                }}
              >
                <Upload className="mr-2 size-4" />
                Upload a new SBOM
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </CommandDialog>

        {/* Dashboard Content */}
        {children}

      </SidebarInset>
    </SidebarProvider>
  );
}
