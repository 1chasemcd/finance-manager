import { createTheme } from "@mui/material";
import type {} from "@mui/x-data-grid/themeAugmentation";
import type {} from "@mui/x-date-pickers/themeAugmentation";

export const theme = createTheme({
  palette: {
    mode: "light",
    background: {
      default: "#f5f5f5",
    },
  },
  components: {
    MuiTextField: {
      defaultProps: {
        size: "small",
      },
    },
    MuiFormControl: {
      defaultProps: {
        size: "small",
      },
    },
    MuiDatePicker: {
      defaultProps: {
        slotProps: {
          textField: {
            size: "small",
          },
        },
      },
    },
    MuiSnackbar: {
      defaultProps: {
        autoHideDuration: 5000,
        anchorOrigin: { horizontal: "center", vertical: "bottom" },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          textAlign: "right",
          // width: "100%",
        },
      },
    },
    MuiDataGrid: {
      defaultProps: {
        columnHeaderHeight: 52,
      },
    },
  },
});
