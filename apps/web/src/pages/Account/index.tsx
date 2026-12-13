import { Alert, Box, Button, Grid, Stack, TextField } from "@mui/material";
import PageSection from "@/components/PageSection";
import { usePageHeader } from "@/lib/pageHeader";
import { useAccountInfo, type AccountUser } from "@/lib/api/account";
import { useAcceptInviteDialog } from "./AcceptInviteDialog";
import { useSendInviteDialog } from "./SendInviteDialog";
import PageSpinner from "@/components/PageSpinner";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";

const emptyUser = { firstName: "", lastName: "", email: "" };

const columns: GridColDef<AccountUser & { isMe: boolean }>[] = [
  {
    field: "name",
    headerName: "Name",
    flex: 1,
    valueGetter: (_, row) => [row.firstName, row.lastName].join(" ") + (row.isMe ? " (me)" : ""),
  },
  {
    field: "email",
    headerName: "Email",
    flex: 1,
  },
];

function AccountField({ label, value }: { label: string; value: string }) {
  return (
    <Grid size={{ xs: 12, md: 4 }}>
      <TextField
        label={label}
        slotProps={{
          input: {
            readOnly: true,
          },
          inputLabel: { shrink: true },
        }}
        value={value}
        fullWidth
      />
    </Grid>
  );
}

function GroupTable({ members, meEmail }: { members: AccountUser[]; meEmail: string }) {
  return (
    <DataGrid
      getRowId={(row) => row.email}
      rows={members.map((row) => ({ ...row, isMe: row.email === meEmail }))}
      columns={columns}
      disableColumnSorting
      hideFooter
      disableColumnFilter
      disableColumnMenu
      disableColumnResize
    />
  );
}

export default function Account() {
  const { data, isPending } = useAccountInfo();
  const [openAcceptInviteDialog, AcceptInviteDialog] = useAcceptInviteDialog(data?.pendingInvite);
  const [openSendInviteDialog, SendInviteDialog] = useSendInviteDialog();

  usePageHeader({ title: "Account" });

  const { me, groupMembers, pendingInvite } = data ?? {
    me: emptyUser,
    groupMembers: [emptyUser],
  };

  return (
    <>
      <Stack spacing={2} sx={{ width: "100%" }}>
        <PageSection title="Personal Info">
          <Grid container spacing={2}>
            <AccountField label="First Name" value={me.firstName} />
            <AccountField label="Last Name" value={me.lastName} />
            <AccountField label="Email" value={me.email} />
          </Grid>
        </PageSection>

        <PageSection title="Group Members">
          {pendingInvite ? (
            <Alert
              severity="info"
              action={
                <Button color="inherit" size="small" onClick={openAcceptInviteDialog}>
                  Manage Invitation
                </Button>
              }
              sx={{ marginBottom: 2 }}
            >
              You have a pending group invitation.
            </Alert>
          ) : (
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: { xs: "flex-start", sm: "center" },
                justifyContent: "space-between",
                marginBottom: 2,
              }}
            >
              Invite users to your group to manage your finances together.
              <Button
                sx={{ alignSelf: { xs: "flex-end", sm: "auto" } }}
                onClick={openSendInviteDialog}
              >
                Send an Invite
              </Button>
            </Box>
          )}

          <GroupTable members={groupMembers} meEmail={me.email} />
        </PageSection>
      </Stack>
      {AcceptInviteDialog}
      {SendInviteDialog}
      <PageSpinner visible={isPending} />
    </>
  );
}
