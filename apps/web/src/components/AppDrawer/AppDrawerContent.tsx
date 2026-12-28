import type { SxProps } from "@mui/material";
import type { Theme } from "@mui/material/styles";
import {
  Box,
  Divider,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { alpha, styled } from "@mui/material/styles";
import { NavLink } from "react-router";
import { Logo } from "@/components/Logo";
import { navEntries } from "@/routes";

interface AppDrawerContentProps {
  collapsed: boolean;
  isMobile: boolean;
  onCollapseToggle: () => void;
  onNavigate: () => void;
}

const collapsibleLabelSx = (collapsed: boolean): SxProps<Theme> => ({
  display: "grid",
  gridTemplateColumns: collapsed ? "minmax(0, 0fr)" : "minmax(0, 1fr)",
  overflow: "hidden",
  opacity: collapsed ? 0 : 1,
  transition: "grid-template-columns 0.3s ease, opacity 0.3s ease",
});

const LogoContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: 56,
  px: theme.spacing(2),
}));

const StyledLogo = styled(Logo)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  borderRadius: 4,
  boxSizing: "border-box",
}));

const NavItem = styled(ListItemButton)(({ theme }: { theme: Theme }) => ({
  "&.active": {
    color: theme.palette.primary.main,
    fontWeight: 600,
    backgroundColor: alpha(theme.palette.primary.main, 0.12),
    "& .MuiListItemIcon-root": { color: theme.palette.primary.main },
    "&:hover, &:focus-visible": {
      backgroundColor: alpha(theme.palette.primary.main, 0.2),
    },
  },
})) as typeof ListItemButton;

export function AppDrawerContent({
  collapsed,
  isMobile,
  onCollapseToggle,
  onNavigate,
}: AppDrawerContentProps) {
  const labelSx = collapsibleLabelSx(isMobile ? false : collapsed);

  return (
    <>
      <LogoContainer>
        <StyledLogo size={36} />
      </LogoContainer>

      <Divider />

      <List>
        {navEntries.map(({ path, label, Icon: Icon }) => (
          <NavItem
            key={path}
            component={NavLink}
            to={path}
            onClick={isMobile ? onNavigate : undefined}
          >
            <ListItemIcon sx={{ justifyContent: "center" }}>
              <Icon />
            </ListItemIcon>

            <ListItemText primary={label} sx={labelSx} />
          </NavItem>
        ))}
      </List>

      {!isMobile && (
        <Box sx={{ mt: "auto" }}>
          <Divider />

          <Box sx={{ display: "flex", alignItems: "center", py: 1, px: 2 }}>
            <IconButton
              sx={{ width: 36, height: 36 }}
              onClick={onCollapseToggle}
              aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
            >
              {collapsed ? <ChevronRight /> : <ChevronLeft />}
            </IconButton>
          </Box>
        </Box>
      )}
    </>
  );
}
