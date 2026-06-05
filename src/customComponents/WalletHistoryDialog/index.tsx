import React from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    Chip,
    Divider,
    IconButton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Avatar,
    Grid,
    Card,
    CardContent,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import moment from 'moment';
import { CURRENCY_VALUE } from 'src/AppConfig';

const StyledDialog = styled(Dialog)(({ theme }) => ({
    '& .MuiDialog-paper': {
        borderRadius: 16,
        minWidth: '90vw',
        maxWidth: '90vw',
        maxHeight: '90vh',
        padding: theme.spacing(2),
    },
}));

const StyledDialogTitle = styled(DialogTitle)(({ theme }) => ({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing(2, 3),
    background: `linear-gradient(135deg, #BC5181, #BC5181, #BC5181)`,
    color: '#ffffff',
    margin: theme.spacing(-2, -2, 2, -2),
    borderRadius: '16px 16px 0 0',
    boxShadow: '0 4px 20px rgba(30, 58, 138, 0.3)',
    '& .MuiTypography-root': {
        textShadow: '0 1px 3px rgba(0, 0, 0, 0.3)',
        fontWeight: 600,
    },
}));

const WalletSummaryCard = styled(Card)(({ theme }) => ({
    background: `linear-gradient(135deg, #0f172a, #1e293b, #334155)`,
    color: '#ffffff',
    marginBottom: theme.spacing(3),
    borderRadius: 12,
    boxShadow: '0 8px 32px rgba(15, 23, 42, 0.4)',
    border: '1px solid rgba(59, 130, 246, 0.2)',
    '& .MuiTypography-root': {
        textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)',
    },
    '& .MuiDivider-root': {
        borderColor: 'rgba(59, 130, 246, 0.3)',
    },
}));

const TransactionRow = styled(TableRow)(({ theme }) => ({
    '&:nth-of-type(odd)': {
        backgroundColor: theme.palette.action.hover,
    },
    '&:hover': {
        backgroundColor: theme.palette.action.selected,
        cursor: 'pointer',
    },
    transition: 'background-color 0.2s ease',
}));

interface WalletData {
    id: string;
    customer_id: string;
    balance: string;
    created_at: string;
    updated_at: string;
    customer: {
        id: string;
        company_name: string;
        company_email: string | null;
        address: string;
        city: string;
        state: string;
        country: string;
        postcode: string;
        registration_number: string;
        user: {
            id: string;
            first_name: string;
            last_name: string;
            email: string;
            phone_number: string;
        };
    };
}

interface TransactionHistory {
    id: string;
    wallet_id: string;
    type: 'credit' | 'debit';
    amount: string;
    reference_type: string;
    reference_id: string;
    notes: string;
    created_at: string;
    created_by: string;
}

interface WalletHistoryDialogProps {
    open: boolean;
    onClose: () => void;
    walletData: {
        wallet: WalletData;
        transaction_history: TransactionHistory[];
    } | null;
}

const WalletHistoryDialog: React.FC<WalletHistoryDialogProps> = ({
    open,
    onClose,
    walletData,
}) => {
    if (!walletData) return null;

    const { wallet, transaction_history } = walletData;

    const formatDate = (dateString: string) => {
        return moment(dateString).format('DD MMM YYYY, hh:mm A');
    };

    const formatAmount = (amount: string) => {
        return `${CURRENCY_VALUE} ${parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
    };

    const getTransactionTypeColor = (type: 'credit' | 'debit') => {
        return type === 'credit' ? 'success' : 'error';
    };

    const getTransactionIcon = (type: 'credit' | 'debit') => {
        return type === 'credit' ? (
            <TrendingUpIcon sx={{ color: 'success.main', fontSize: 20 }} />
        ) : (
            <TrendingDownIcon sx={{ color: 'error.main', fontSize: 20 }} />
        );
    };

    const getRefereceTypeLabel = (referenceType: string) => {
        const typeMap: { [key: string]: string } = {
            'invoice_return_credit_note': 'Invoice Return',
            'credit_note': 'Credit Note',
            'invoice_overpayment_credit_note': 'Overpayment',
            'invoice_creation': 'Invoice Payment',
            'invoice_payment': 'Invoice Payment',
            'overpayment_credit_note': 'Overpayment',
        };
        
        return typeMap[referenceType] || referenceType.replace(/_/g, ' ').toUpperCase();
    };

    const totalCredits = transaction_history
        .filter(t => t.type === 'credit')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const totalDebits = transaction_history
        .filter(t => t.type === 'debit')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    return (
        <StyledDialog open={open} onClose={onClose} maxWidth={false}>
            <StyledDialogTitle>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <AccountBalanceWalletIcon sx={{ fontSize: 28 }} />
                    <Typography variant="h5" component="div" fontWeight="bold" color={'white'}>
                        Wallet Transaction History
                    </Typography>
                </Box>
                <IconButton
                    aria-label="close"
                    onClick={onClose}
                    sx={{
                        color: '#ffffff',
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: '50%',
                        '&:hover': {
                            backgroundColor: 'rgba(255, 255, 255, 0.2)',
                            transform: 'scale(1.05)',
                        },
                        transition: 'all 0.2s ease-in-out',
                    }}
                >
                    <CloseIcon />
                </IconButton>
            </StyledDialogTitle>

            <DialogContent sx={{ padding: 3 }}>
                {/* Wallet Summary */}
                <WalletSummaryCard>
                    <CardContent>
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={4} >
                                <Box>
                                    <Typography variant="subtitle2" sx={{ opacity: 0.8, mb: 1 }} color={'white'}>
                                        Customer Details
                                    </Typography>
                                    <Typography variant="h6" fontWeight="bold" color={'white'}>
                                        {wallet.customer.company_name}
                                    </Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.9 }} color={'white'}>
                                        {wallet.customer.user.first_name} {wallet.customer.user.last_name}
                                    </Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.9 }} color={'white'}>
                                        {wallet.customer.user.email}
                                    </Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.9 }} color={'white'}>
                                        Reg: {wallet.customer.registration_number}
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Box textAlign="center">
                                    <Typography variant="subtitle2" sx={{ opacity: 0.8, mb: 1, color: 'white' }}>
                                        Current Balance
                                    </Typography>
                                    <Typography variant="h4" fontWeight="bold" color={'white'}>
                                        {formatAmount(wallet.balance)}
                                    </Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.9, mt: 1 }} color={'white'}>
                                        Last updated: {formatDate(wallet.updated_at)}
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Box>
                                    <Typography variant="subtitle2" sx={{ opacity: 0.8, mb: 1 }} color={'white'}>
                                        Transaction Summary
                                    </Typography>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>Total Credits:</Typography>
                                            <Typography variant="body2" fontWeight="bold" sx={{ color: '#10b981' }}>
                                                +{formatAmount(totalCredits.toString())}
                                            </Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>Total Debits:</Typography>
                                            <Typography variant="body2" fontWeight="bold" sx={{ color: '#ef4444' }}>
                                                -{formatAmount(totalDebits.toString())}
                                            </Typography>
                                        </Box>
                                        <Divider sx={{ borderColor: 'rgba(59, 130, 246, 0.4)', my: 1 }} />
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>Total Transactions:</Typography>
                                            <Typography variant="body2" fontWeight="bold" sx={{ color: '#ffffff' }}>
                                                {transaction_history.length}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Box>
                            </Grid>
                        </Grid>
                    </CardContent>
                </WalletSummaryCard>

                {/* Transaction History Table */}
                <Typography variant="h6" fontWeight="bold" mb={2}>
                    Transaction History ({transaction_history.length} transactions)
                </Typography>

                <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 3 }}>
                    <Table stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'grey.100' }}>
                                    Date & Time
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'grey.100' }}>
                                    Type
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'grey.100' }}>
                                    Amount
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'grey.100' }}>
                                    Reference Type
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'grey.100' }}>
                                    Reference ID
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold', backgroundColor: 'grey.100' }}>
                                    Notes
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {transaction_history.map((transaction) => (
                                <TransactionRow key={transaction.id}>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight="medium">
                                            {formatDate(transaction.created_at)}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            {getTransactionIcon(transaction.type)}
                                            <Chip
                                                label={transaction.type.toUpperCase()}
                                                color={getTransactionTypeColor(transaction.type)}
                                                size="small"
                                                variant="outlined"
                                                sx={{ fontWeight: 'bold', textTransform: 'uppercase' }}
                                            />
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Typography
                                            variant="body2"
                                            fontWeight="bold"
                                            color={
                                                transaction.type === 'credit' ? 'success.main' : 'error.main'
                                            }
                                        >
                                            {transaction.type === 'credit' ? '+' : '-'}
                                            {formatAmount(transaction.amount)}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={getRefereceTypeLabel(transaction.reference_type)}
                                            color="primary"
                                            size="small"
                                            variant="outlined"
                                            sx={{ fontWeight: 'medium' }}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight="medium">
                                            #{transaction.reference_id}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                maxWidth: 300,
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap',
                                            }}
                                            title={transaction.notes}
                                        >
                                            {transaction.notes}
                                        </Typography>
                                    </TableCell>
                                </TransactionRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>

                {transaction_history.length === 0 && (
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            py: 6,
                            color: 'text.secondary',
                        }}
                    >
                        <AccountBalanceWalletIcon sx={{ fontSize: 64, mb: 2, opacity: 0.5 }} />
                        <Typography variant="h6" fontWeight="bold">
                            No Transaction History
                        </Typography>
                        <Typography variant="body2">
                            This wallet has no transaction history yet.
                        </Typography>
                    </Box>
                )}
            </DialogContent>
        </StyledDialog>
    );
};

export default WalletHistoryDialog;
