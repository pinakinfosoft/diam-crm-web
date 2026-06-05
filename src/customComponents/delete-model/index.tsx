import {
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
    useTheme,
} from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

const DeleteDataModel = (props: any) => {
    const theme = useTheme();

    return (
        <Dialog
            open={props.showModel}
            onClose={props.isloading ? undefined : () => props.toggle(false)}
            aria-labelledby="alert-dialog-title"
            maxWidth="xs"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    p: { xs: 2, sm: 3 },
                    textAlign: "center",
                },
            }}
        >
            <DialogTitle
                id="alert-dialog-title"
                sx={{ display: "flex", justifyContent: "center", mb: 1 }}
            >
                <WarningAmberIcon sx={{ fontSize: 64, color: theme.palette.warning.main }} />
            </DialogTitle>

            <DialogContent>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                    {props?.title || "Are you sure you want to delete this item?"}
                </Typography>
                <Typography variant="body2" color="error.main" mt={1}>
                    You will not be able to revert this!
                </Typography>
            </DialogContent>

            <DialogActions sx={{ justifyContent: "center", mt: 2 }}>
                <Button
                    variant="outlined"
                    color="error"
                    onClick={() => props.toggle(false)}
                    sx={{ textTransform: "none", px: 3 }}
                    disabled={props.isloading}
                >
                    No
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={props.onClick}
                    sx={{ textTransform: "none", px: 3 }}
                    disabled={props.isloading}
                >
                    {props.isloading ? (
                        <CircularProgress size={20} sx={{ color: "white" }} />
                    ) : (
                        "Yes, delete it!"
                    )}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default DeleteDataModel;
