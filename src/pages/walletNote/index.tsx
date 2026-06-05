import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { DEFAULT_STATUS_CODE_SUCCESS } from 'src/AppConstants'
import { GET_USER_ALL_WALLET_NOTES } from 'src/services/AdminServices'
import { Card, CardHeader, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Box, Typography, Chip, CircularProgress } from '@mui/material'
import { format } from 'date-fns'

interface WalletTransaction {
    id: string
    wallet_id: string
    type: 'credit' | 'debit'
    amount: string
    reference_type: string
    reference_id: string
    notes: string
    created_at: string
    created_by: string
}

const WalletNote = ({ userId }: { userId: number }) => {

    const [walletTransactions, setWalletTransactions] = useState<WalletTransaction[]>([])
    const [isLoading, setIsLoading] = useState(false)

    const getWalletTransactionHistory = async (id: number) => {
        setIsLoading(true)
        try {
            const data = await GET_USER_ALL_WALLET_NOTES(id)
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                setWalletTransactions(data.data)
            } else {
                toast.error(data?.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        if (userId !== undefined) {
            getWalletTransactionHistory(userId)
        }
    }, [userId])

    return (
        <Card>
            <CardHeader
                title={
                    <Typography variant="h5" sx={{ color: 'primary.main', fontWeight: 600 }}>
                        Wallet Transactions
                    </Typography>
                }
            />
            <Box sx={{ height: 'calc(100vh - 350px)', overflow: 'auto', position: 'relative' }}>
                {isLoading && (
                    <Box sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: 'rgba(255, 255, 255, 0.7)',
                        zIndex: 1
                    }}>
                        <CircularProgress />
                    </Box>
                )}
                <TableContainer component={Paper} sx={{ backgroundColor: 'transparent' }}>
                    <Table sx={{ minWidth: 650 }} aria-label="wallet transactions table">
                        <TableHead>
                            <TableRow sx={{ '& th': { backgroundColor: 'grey.50' } }}>
                                <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Reference</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Notes</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {walletTransactions.map((transaction) => (
                                <TableRow key={transaction.id} sx={{ '&:hover': { backgroundColor: 'grey.50' } }}>
                                    <TableCell>{format(new Date(transaction.created_at), 'dd/MM/yyyy')}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={transaction.type.toUpperCase()}
                                            color={transaction.type === 'credit' ? 'success' : 'error'}
                                            size="small"
                                            sx={{ fontWeight: 600 }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ color: transaction.type === 'credit' ? 'success.main' : 'error.main', fontWeight: 600 }}>
                                        ₹{parseFloat(transaction.amount).toFixed(2)}
                                    </TableCell>
                                    <TableCell >
                                        <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                            {transaction.reference_type.replace(/_/g, ' ')}
                                        </Typography>
                                    </TableCell>
                                    <TableCell sx={{ maxWidth: 300, whiteSpace: 'normal' }}>
                                        {transaction.notes}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>
        </Card>
    )
}

export default WalletNote
