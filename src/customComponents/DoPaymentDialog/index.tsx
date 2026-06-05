import React, { useEffect, useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Grid,
    Box,
    Typography,
    IconButton
} from '@mui/material';
import { Close } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import InputControlField from '../inputControlField';
import AutocompleteControlField from '../SelectControlledField';
import FileUploadControlField from '../FileUploadControlField';
import { GET_SINGLE_MASTER } from 'src/services/AdminServices';
import { appErrors } from 'src/AppConstants';
import toast from 'react-hot-toast';

interface DoPaymentDialogProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (data: any) => void;
    remainingAmount: number;
    loading?: boolean;
    resetForm?: boolean;
}

const DoPaymentDialog: React.FC<DoPaymentDialogProps> = ({
    open,
    onClose,
    onSubmit,
    remainingAmount,
    loading = false,
    resetForm = false
}) => {

    const [masterData, setMasterData] = useState<any>();

    const {
        control,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm({
        defaultValues: {
            payment_amount: '',
            payment_date: '',
            payment_method: '',
            payment_reference: '',
            bank_details: '',
            notes: '',
            payment_proof: null
        }
    });

    const handleDialogClose = () => {
        if (!loading) {
            reset();
            onClose();
        }
    };

    const handleFormSubmit = (data: any) => {
        onSubmit(data);
    };

    const getAllMasterDataApi = async (masterType: string) => {
        try {
            const data = await GET_SINGLE_MASTER(masterType);
            if (data.code === 200 || data.code === '200') {
                const options = data?.data?.map((item: any) => ({
                    value: item.id,
                    label: item.name,
                }));
                setMasterData(options);
            } else {
                toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    };

    useEffect(() => {
        getAllMasterDataApi('payment_method');
    }, []);

    useEffect(() => {
        if (resetForm) {
            reset();
        }
    }, [resetForm, reset]);

    useEffect(() => {
        if (open && remainingAmount > 0) {
            reset({
                payment_amount: remainingAmount.toString(),
                payment_date: '',
                payment_method: '',
                payment_reference: '',
                bank_details: '',
                notes: '',
                payment_proof: null
            });
        }
    }, [open, remainingAmount, reset]);

    return (
        <Dialog
            open={open}
            onClose={handleDialogClose}
            maxWidth="md"
            fullWidth
            disableEscapeKeyDown={loading}
            PaperProps={{
                sx: {
                    borderRadius: 2,
                    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                    ...(loading && { 
                        pointerEvents: 'auto',
                        position: 'relative' 
                    })
                }
            }}
        >
            <DialogTitle
                sx={{
                    fontWeight: 600,
                    color: '#495057',
                    borderBottom: '1px solid #e9ecef',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}
            >
                Do Payment
                <IconButton 
                    onClick={handleDialogClose} 
                    size="small"
                    disabled={loading}
                >
                    <Close />
                </IconButton>
            </DialogTitle>
            <form onSubmit={handleSubmit(handleFormSubmit)}>
                <DialogContent sx={{ pt: 3, position: 'relative' }}>
                    {loading && (
                        <Box
                            sx={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                zIndex: 9999,
                                borderRadius: '4px'
                            }}
                        >
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                                <span className='loader'></span>
                                <Typography variant="body2" sx={{ color: '#666', fontWeight: 500 }}>
                                    Processing payment...
                                </Typography>
                            </Box>
                        </Box>
                    )}
                    <Box sx={{ mb: 3 }}>
                        <Typography variant="body2" color="primary" sx={{ fontWeight: 500 }}>
                            Remaining Amount: ${remainingAmount?.toLocaleString()}
                        </Typography>
                    </Box>
                    <Grid container spacing={3}>
                        <Grid item xs={12}>
                            <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057', mb: 2 }}>
                                Payment Information
                            </Typography>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <InputControlField
                                label="Payment Amount*"
                                type="number"
                                fieldName="payment_amount"
                                control={control}
                                errors={errors}
                                placeholder="0.00"
                                required={true}
                                disabled={loading}
                                InputProps={{
                                    inputProps: {
                                        min: 0,
                                        max: remainingAmount,
                                        step: 0.01
                                    }
                                }}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <InputControlField
                                label="Payment Date*"
                                type="date"
                                fieldName="payment_date"
                                control={control}
                                errors={errors}
                                required={true}
                                disabled={loading}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <AutocompleteControlField
                                label="Payment Method*"
                                fieldName="payment_method"
                                control={control}
                                errors={errors}
                                options={masterData}
                                required={true}
                                disabled={loading}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <InputControlField
                                label="Payment Reference"
                                type="text"
                                fieldName="payment_reference"
                                control={control}
                                errors={errors}
                                placeholder="Transaction ID, Check number, etc."
                                required={false}
                                disabled={loading}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <InputControlField
                                label="Bank Details"
                                type="text"
                                fieldName="bank_details"
                                control={control}
                                errors={errors}
                                multiline
                                maxRows={3}
                                placeholder="Bank name, account details, routing number, etc."
                                required={false}
                                disabled={loading}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <InputControlField
                                label="Notes"
                                type="text"
                                fieldName="notes"
                                control={control}
                                errors={errors}
                                multiline
                                maxRows={3}
                                placeholder="Payment notes or comments..."
                                required={false}
                                disabled={loading}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <FileUploadControlField
                                label="Payment Proof"
                                fieldName="payment_proof"
                                control={control}
                                errors={errors}
                                accept="image/*,application/pdf"
                                required={false}
                                disabled={loading}
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions sx={{ p: 3, borderTop: '1px solid #e9ecef' }}>
                    <Button
                        onClick={handleDialogClose}
                        variant="outlined"
                        sx={{ fontWeight: 500 }}
                        disabled={loading}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={loading}
                        sx={{
                            fontWeight: 500,
                            ml: 2,
                            backgroundColor: 'primary.main',
                            '&:hover': { backgroundColor: 'primary.dark' },
                            minWidth: '140px'
                        }}
                    >
                        {loading ? <span className='loader'></span> : 'Process Payment'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default DoPaymentDialog;
