import React, { useEffect, useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Grid,
    CircularProgress,
    IconButton,
} from '@mui/material';
import { Close } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import AutocompleteControlField from '../SelectControlledField';
import InputControlField from '../inputControlField';
import { CUSTOMER_DROP_DOWN, STOCK_HOLD } from 'src/services/AdminServices';
import { appErrors } from 'src/AppConstants';
import toast from 'react-hot-toast';

const holdDurationOptions = [
    { value: 24, label: '24 Hours (1 Day)' },
    { value: 48, label: '48 Hours (2 Days)' },
    { value: 72, label: '72 Hours (3 Days)' },
    { value: 96, label: '96 Hours (4 Days)' },
    { value: 120, label: '120 Hours (5 Days)' },
    { value: 144, label: '144 Hours (6 Days)' },
    { value: 168, label: '168 Hours (7 Days)' },
];

interface OnHoldDialogProps {
    open: boolean;
    selectedDiamond: any;
    onClose: () => void;
    onSuccess: () => void;
}

const OnHoldDialog: React.FC<OnHoldDialogProps> = ({
    open,
    selectedDiamond,
    onClose,
    onSuccess,
}) => {
    const [customerOptions, setCustomerOptions] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const {
        control,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm({
        defaultValues: {
            customer_id: '',
            hold_duration_hours: '',
            hold_reason: '',
        },
    });

    const handleClose = () => {
        if (!loading) {
            reset();
            onClose();
        }
    };

    const fetchCustomers = async () => {
        try {
            const data = await CUSTOMER_DROP_DOWN();
            if (data.code === 200 || data.code === '200') {
              const options = data?.data?.map((item: any) => ({
                    value: item.id,
                    label: item.company_name,
                }));
                setCustomerOptions(options ?? []);
            } else {
                toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    };

    useEffect(() => {
        if (open) {
            fetchCustomers();
            reset({ customer_id: '', hold_duration_hours: '', hold_reason: '' });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    const onSubmit = async (formData: any) => {
        if (!selectedDiamond?.id) return;
        setLoading(true);
        try {
            const payload = {
                customer_id: formData.customer_id,
                hold_duration_hours: formData.hold_duration_hours,
                hold_reason: formData.hold_reason,
            };
            const result = await STOCK_HOLD(selectedDiamond.id, payload);
            if (result.code === 200 || result.code === '200') {
                toast.success(result.message || 'Diamond placed on hold successfully');
                reset();
                onSuccess();
                onClose();
            } else {
                toast.error(result.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="xs"
            fullWidth
            disableEscapeKeyDown={loading}
            PaperProps={{ sx: { borderRadius: 2 } }}
        >
            <DialogTitle
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    pb: 1,
                    fontWeight: 600,
                }}
            >
                Place On Hold
                <IconButton onClick={handleClose} disabled={loading} size="small">
                    <Close />
                </IconButton>
            </DialogTitle>

            <form onSubmit={handleSubmit(onSubmit)}>
                <DialogContent>
                    <Grid container spacing={2}>
                        <Grid item xs={12}>
                            <AutocompleteControlField
                                label="Customer / Client Name *"
                                fieldName="customer_id"
                                control={control}
                                errors={errors}
                                options={customerOptions}
                                required={true}
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <AutocompleteControlField
                                label="Hold Duration *"
                                fieldName="hold_duration_hours"
                                control={control}
                                errors={errors}
                                options={holdDurationOptions}
                                required={true}
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <InputControlField
                                label="Hold Reason *"
                                fieldName="hold_reason"
                                control={control}
                                errors={errors}
                                required={true}
                                multiline={true}
                                maxRows={4}
                                placeholder="Enter reason for hold..."
                            />
                        </Grid>
                    </Grid>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
                    <Button
                        onClick={handleClose}
                        disabled={loading}
                        variant="outlined"
                        color="secondary"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={loading}
                        variant="contained"
                        color="primary"
                        startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}
                    >
                        {loading ? 'Submitting...' : 'Submit'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default OnHoldDialog;
