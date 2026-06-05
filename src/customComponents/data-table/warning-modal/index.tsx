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
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";
import ReportProblemRoundedIcon from "@mui/icons-material/ReportProblemRounded";
import AssignmentReturnRoundedIcon from '@mui/icons-material/AssignmentReturnRounded';
import AssignmentReturnedRoundedIcon from '@mui/icons-material/AssignmentReturnedRounded';

const WarningDataModel = (props: any) => {
    const theme = useTheme();
    const apiData = props?.data?.text;

    const getMessage = () => {
        switch (apiData) {
            case "accept":
                return "Are you sure you want to add these stocks to your branch?";
            case "decline":
                return "Are you sure you want to decline the stock transfer request?";
            case "return":
                return "Are you sure you want to return the stocks to their original branch?";
            case "acceptReturn":
                return "Are you sure you want to accept the returned stocks?";
            default:
                return "";
        }
    };

    const getIcon = () => {
        switch (apiData) {
            case "accept":
                return (
                    <TaskAltRoundedIcon
                        sx={{ fontSize: 64, color: theme.palette.success.main }}
                    />
                );
            case "acceptReturn":
                return (
                    <AssignmentReturnedRoundedIcon
                        sx={{ fontSize: 64, color: theme.palette.primary.main }}
                    />
                );
            case "decline":
                return (
                    <ReportProblemRoundedIcon
                        sx={{ fontSize: 64, color: theme.palette.warning.main }}
                    />
                );
            case "return":
                return (
                    <AssignmentReturnRoundedIcon
                        sx={{ fontSize: 64, color: theme.palette.info.main }}
                    />
                );
            default:
                return null;
        }
    };

    return (
        <Dialog
            open={props.showModel}
            onClose={() => props.toggle(false)}
            aria-labelledby="warning-dialog-title"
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
                id="warning-dialog-title"
                sx={{ display: "flex", justifyContent: "center", mb: 1 }}
            >
                {getIcon()}
            </DialogTitle>

            <DialogContent>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                    {getMessage()}
                </Typography>
                <Typography variant="body2" color="error.main" mt={1}>
                    This action cannot be undone.
                </Typography>
            </DialogContent>

            <DialogActions sx={{ justifyContent: "center", mt: 2 }}>
                <Button
                    variant="outlined"
                    color="error"
                    onClick={() => props.toggle(false)}
                    sx={{ textTransform: "none", px: 3 }}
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
                        "Yes"
                    )}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default WarningDataModel;
