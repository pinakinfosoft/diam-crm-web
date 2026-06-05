import React, { useCallback, useEffect, useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogActions,
    Button,
    Grid,
    Box,
    Typography,
} from '@mui/material';
import { useForm } from 'react-hook-form';
import InputControlField from '../inputControlField';
import AutocompleteControlField from '../SelectControlledField';
import FileUploadControlField from '../FileUploadControlField';
import { GET_SINGLE_MASTER } from 'src/services/AdminServices';
import { appErrors } from 'src/AppConstants';
import toast from 'react-hot-toast';

interface CreateInvoiceDialogProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (data: any) => void;
    selectedItems: any[];
    memoId?: string | number;
    memoData?: any;
}

const CreateInvoiceDialog: React.FC<CreateInvoiceDialogProps> = ({
    open,
    onClose,
    onSubmit,
    selectedItems,
    memoId,
    memoData
}) => {

    const [masterData, setMasterData] = useState<any>();

    // Helper function to format date for input fields
    const formatDateForInput = (dateString: string | null) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        
        return date.toISOString().split('T')[0];
    };

    // Helper function to calculate due date (30 days from purchase date)
    const calculateDueDate = (purchaseDate: string) => {
        if (!purchaseDate) return '';
        const date = new Date(purchaseDate);
        date.setDate(date.getDate() + 30);
        
        return date.toISOString().split('T')[0];
    };

    // Helper function to calculate total cost of selected items
    const calculateSelectedItemsTotal = useCallback(() => {
        if (!selectedItems || selectedItems.length === 0) return '';
        
        const total = selectedItems.reduce((sum: number, item: any) => {
            return sum + (parseFloat(item.total_cost) || 0);
        }, 0);
        
        return total.toFixed(2);
    }, [selectedItems]);

    // Helper function to get default values based on memo data
    const getDefaultValues = useCallback(() => {
        if (!memoData) {
            return {
                memo_id: memoId || '',
                invoice_number: '',
                purchase_date: '',
                due_date: '',
                payment_terms: '',
                shipping_terms: '',
                payment_method: '',
                notes: '',
                paid_amount: '',
                payment_notes: '',
                attachment: null,
                payment_proof: null,
                payment_reference: '',
                bank_details: ''
            };
        }

        const formattedPurchaseDate = formatDateForInput(memoData.purchase_date);
        const currentDate = new Date();
        const year = currentDate.getFullYear();
        const month = String(currentDate.getMonth() + 1).padStart(2, '0');
        const invoiceNumber = `INV-${year}${month}-${memoData.memo_reference_number || memoData.id}-${currentDate.getTime().toString().slice(-4)}`;
        
        return {
            memo_id: memoId || memoData.id || '',
            invoice_number: invoiceNumber,
            purchase_date: formattedPurchaseDate,
            due_date: calculateDueDate(formattedPurchaseDate),
            payment_terms: memoData.payment_terms || '',
            shipping_terms: memoData.shipping_terms || '',
            payment_method: '',
            notes: memoData.notes || '',
            paid_amount: calculateSelectedItemsTotal(),
            payment_notes: '',
            attachment: null,
            payment_proof: null,
            payment_reference: '',
            bank_details: ''
        };
    }, [memoData, memoId, calculateSelectedItemsTotal]);

    const {
        control,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm({
        defaultValues: getDefaultValues()
    });

    const handleDialogClose = () => {
        reset();
        onClose();
    };

    const handleFormSubmit = (data: any) => {
        const formData = {
            ...data,
            selected_items: selectedItems.map(item => item.id)
        };
        onSubmit(formData);
        reset();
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

    // Reset form with new default values when dialog opens or memo data changes
    useEffect(() => {
        if (open) {
            reset(getDefaultValues());
        }
    }, [open, getDefaultValues, reset]);

    return (
        <Dialog
            open={open}
            onClose={handleDialogClose}
            maxWidth="lg"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 2,
                    boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                }
            }}
        >
            <form onSubmit={handleSubmit(handleFormSubmit)}>
                <DialogContent sx={{ pt: 3 }}>
                    <Box sx={{ mb: 3 }}>
                        <Typography variant="body2" color="primary" sx={{ fontWeight: 500 }}>
                            Creating invoice for {selectedItems.length} selected item(s)
                        </Typography>
                        {memoData && (
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                Purchase Memo #{memoData.id} • {memoData.supplier?.company_name} • Total Value: ${memoData.total_purchase_value}
                            </Typography>
                        )}
                        {selectedItems.length > 0 && (
                            <Box sx={{ 
                                mt: 2, 
                                p: 2, 
                                backgroundColor: '#f8f9fa', 
                                borderRadius: 1, 
                                border: '1px solid #e9ecef' 
                            }}>
                                <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
                                    Selected Items Summary:
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {selectedItems.length} items • Total Amount: ${calculateSelectedItemsTotal()}
                                </Typography>
                            </Box>
                        )}
                    </Box>
                    <Grid container spacing={3}>
                        <Grid item xs={12}>
                            <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057', mb: 2 }}>
                                Basic Information
                            </Typography>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <InputControlField
                                label="Invoice Number*"
                                type="text"
                                fieldName="invoice_number"
                                control={control}
                                errors={errors}
                                placeholder="Enter invoice number"
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <InputControlField
                                label="Purchase Date*"
                                type="date"
                                fieldName="purchase_date"
                                control={control}
                                errors={errors}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <InputControlField
                                label="Due Date*"
                                type="date"
                                fieldName="due_date"
                                control={control}
                                errors={errors}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057', mb: 2, mt: 2 }}>
                                Terms & Payment
                            </Typography>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <InputControlField
                                label="Payment Terms"
                                fieldName="payment_terms"
                                control={control}
                                errors={errors}
                                required={false}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <InputControlField
                                label="Shipping Terms"
                                fieldName="shipping_terms"
                                control={control}
                                errors={errors}
                                required={false}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <AutocompleteControlField
                                label="Payment Method *"
                                fieldName="payment_method"
                                control={control}
                                errors={errors}
                                options={masterData}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <InputControlField
                                label="Paid Amount"
                                type="number"
                                fieldName="paid_amount"
                                control={control}
                                errors={errors}
                                placeholder="0.00"
                                required={false}
                                InputProps={{
                                    inputProps: { min: 0, step: 0.01 }
                                }}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <InputControlField
                                label="Payment Reference"
                                type="text"
                                fieldName="payment_reference"
                                control={control}
                                errors={errors}
                                placeholder="Transaction ID, Check number, etc."
                                required={false}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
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
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057', mb: 2, mt: 2 }}>
                                Notes & Attachments
                            </Typography>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <InputControlField
                                label="Notes"
                                type="text"
                                fieldName="notes"
                                control={control}
                                errors={errors}
                                multiline
                                maxRows={4}
                                placeholder="Additional notes or comments..."
                                required={false}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <InputControlField
                                label="Payment Notes"
                                type="text"
                                fieldName="payment_notes"
                                control={control}
                                errors={errors}
                                multiline
                                maxRows={4}
                                placeholder="Payment specific notes..."
                                required={false}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <FileUploadControlField
                                label="Attachment"
                                fieldName="attachment"
                                control={control}
                                errors={errors}
                                accept="image/*,application/pdf,.doc,.docx"
                                required={false}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <FileUploadControlField
                                label="Payment Proof"
                                fieldName="payment_proof"
                                control={control}
                                errors={errors}
                                accept="image/*,application/pdf"
                                required={false}
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions sx={{ p: 3, borderTop: '1px solid #e9ecef' }}>
                    <Button
                        onClick={handleDialogClose}
                        variant="outlined"
                        sx={{ fontWeight: 500 }}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="contained"
                        sx={{
                            fontWeight: 500,
                            ml: 2,
                            backgroundColor: 'primary.main',
                            '&:hover': { backgroundColor: 'primary.dark' }
                        }}
                    >
                        Create Invoice
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default CreateInvoiceDialog;
