"use client";

import { MailPlus, MoreHorizontal, SearchX, Send, Trash2, UsersRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterBar } from "@/components/shared/filter-bar";
import { FilterSelect } from "@/components/shared/filter-select";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCurrentUser } from "@/features/auth/hooks";
import {
  useRemoveUser,
  useResendInvite,
  useUserListParams,
  useUsers,
} from "@/features/users/hooks";
import { errorMessage } from "@/lib/api-client";
import { useListParams } from "@/lib/hooks/use-list-params";
import type { InviteResult, PortalUser } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { InviteDialog } from "./components/invite-dialog";
import { InviteLinkPanel } from "./components/invite-link-panel";

const FILTER_KEYS = ["search", "status", "role"];

export function UsersSection() {
  const router = useRouter();
  const { data: currentUser } = useCurrentUser();
  const isSuperadmin = currentUser?.role === "superadmin";

  useEffect(() => {
    if (currentUser && !isSuperadmin) router.replace("/dashboard");
  }, [currentUser, isSuperadmin, router]);

  const params = useUserListParams();
  const { setParams, hasFilters } = useListParams();
  const { data, isPending, isError, error, refetch, isFetching } = useUsers(
    params,
    Boolean(isSuperadmin),
  );

  const [inviteOpen, setInviteOpen] = useState(false);
  const [resendResult, setResendResult] = useState<InviteResult | null>(null);
  const [pendingRemove, setPendingRemove] = useState<PortalUser | null>(null);

  const resendInvite = useResendInvite();
  const removeUser = useRemoveUser();

  const handleResend = (user: PortalUser) => {
    resendInvite.mutate(user._id, {
      onSuccess: (result) => {
        toast.success(`Invitation resent to ${user.email}`);
        setResendResult(result);
      },
      onError: (mutationError) =>
        toast.error(errorMessage(mutationError, "Could not resend this invitation.")),
    });
  };

  const confirmRemove = () => {
    if (!pendingRemove) return;
    const name = pendingRemove.name;
    removeUser.mutate(pendingRemove._id, {
      onSuccess: () => toast.success(`${name} was removed`),
      onError: (mutationError) =>
        toast.error(errorMessage(mutationError, "Could not remove this user.")),
      onSettled: () => setPendingRemove(null),
    });
  };

  const columns = useMemo<DataTableColumn<PortalUser>[]>(
    () => [
      {
        id: "name",
        header: "Member",
        cell: (user) => (
          <div className="min-w-[180px]">
            <p className="font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        ),
      },
      {
        id: "role",
        header: "Role",
        cell: (user) => (
          <Badge variant={user.role === "superadmin" ? "default" : "secondary"}>
            {user.role === "superadmin" ? "Superadmin" : "Admin"}
          </Badge>
        ),
      },
      {
        id: "status",
        header: "Status",
        cell: (user) => (
          <Badge variant={user.status === "active" ? "success" : "warning"}>
            {user.status === "active" ? "Active" : "Invited"}
          </Badge>
        ),
      },
      {
        id: "createdAt",
        header: "Added",
        cell: (user) => (
          <span className="whitespace-nowrap text-muted-foreground">
            {formatDate(user.createdAt)}
          </span>
        ),
      },
      {
        id: "actions",
        header: <span className="sr-only">Actions</span>,
        headerClassName: "w-12",
        cell: (user) => {
          const isSelf = currentUser?.id === user._id;

          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${user.name}`}>
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  disabled={user.status !== "invited" || resendInvite.isPending}
                  onSelect={() => handleResend(user)}
                >
                  <Send />
                  Resend invitation
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  disabled={isSelf || user.role === "superadmin"}
                  onSelect={() => setPendingRemove(user)}
                >
                  <Trash2 />
                  Remove
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentUser?.id, resendInvite.isPending],
  );

  if (currentUser && !isSuperadmin) return null;

  return (
    <>
      <PageHeader
        title="Team"
        description="Invite administrators and manage who can access the portal."
        action={
          <Button onClick={() => setInviteOpen(true)}>
            <MailPlus />
            Invite member
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <div className="border-b border-border p-4">
          <FilterBar filterKeys={FILTER_KEYS}>
            <SearchInput placeholder="Search team…" aria-label="Search team members" />
            <FilterSelect
              paramKey="status"
              placeholder="Status"
              allLabel="All statuses"
              options={[
                { label: "Active", value: "active" },
                { label: "Invited", value: "invited" },
              ]}
              className="sm:w-36"
            />
            <FilterSelect
              paramKey="role"
              placeholder="Role"
              allLabel="All roles"
              options={[
                { label: "Admin", value: "admin" },
                { label: "Superadmin", value: "superadmin" },
              ]}
              className="sm:w-40"
            />
          </FilterBar>
        </div>

        <DataTable
          columns={columns}
          rows={data?.data}
          getRowId={(user) => user._id}
          isLoading={isPending}
          isFetching={isFetching}
          isError={isError}
          error={error}
          onRetry={() => refetch()}
          hasFilters={hasFilters}
          skeletonRows={5}
          emptyState={
            <EmptyState
              icon={<UsersRound />}
              title="No team members yet"
              description="Invite an administrator to give them access to the portal."
              action={
                <Button onClick={() => setInviteOpen(true)}>
                  <MailPlus />
                  Invite member
                </Button>
              }
            />
          }
          noResultsState={
            <EmptyState
              icon={<SearchX />}
              title="No matching members"
              description="No team members match the current filters."
              action={
                <Button
                  variant="outline"
                  onClick={() =>
                    setParams({ search: undefined, status: undefined, role: undefined })
                  }
                >
                  Clear filters
                </Button>
              }
            />
          }
        />

        <Pagination
          meta={data?.meta}
          isLoading={isPending}
          onPageChange={(page) => setParams({ page })}
        />
      </Card>

      <InviteDialog open={inviteOpen} onOpenChange={setInviteOpen} />

      <Dialog
        open={Boolean(resendResult)}
        onOpenChange={(open) => !open && setResendResult(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invitation resent</DialogTitle>
            <DialogDescription>
              A fresh link has been generated. The previous one no longer works.
            </DialogDescription>
          </DialogHeader>
          {resendResult ? <InviteLinkPanel result={resendResult} /> : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(pendingRemove)}
        onOpenChange={(open) => !open && setPendingRemove(null)}
        title={`Remove ${pendingRemove?.name ?? "member"}?`}
        description="They lose access to the portal immediately. Pending invitations are revoked."
        confirmLabel="Remove member"
        loading={removeUser.isPending}
        onConfirm={confirmRemove}
      />
    </>
  );
}
