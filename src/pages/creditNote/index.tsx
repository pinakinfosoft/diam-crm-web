import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { DEFAULT_STATUS_CODE_SUCCESS } from 'src/AppConstants'
import { GET_USER_ALL_CREDIT_NOTES } from 'src/services/AdminServices'
import { Card, CardHeader, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Box, Typography, Chip, CircularProgress } from '@mui/material'
import { format } from 'date-fns'

interface CreditNoteData {
    id: string
    credit_note_number: string
    issue_date: string
    credited_amount: number
    remaining_amount: number
    reason: string
    status: string
    original_invoice: {
        invoice_number: string
    }
    gst_details: {
        tax_breakdown?: Array<{ tax: number; name: string; value: string }>
        returned_items?: string
        original_invoice_total?: number
    } | null
}

const CreditNote = ({ userId }: { userId: number }) => {

    const [creditNotes, setCreditNotes] = useState<CreditNoteData[]>([])
    const [isLoading, setIsLoading] = useState(false)

    const getUserInvoiceHistory = async (id: number) => {
        setIsLoading(true)
        try {
            const data = await GET_USER_ALL_CREDIT_NOTES(id)
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                setCreditNotes(data.data)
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
            getUserInvoiceHistory(userId)
        }
    }, [userId])

    return (
        <Card>
            <CardHeader
                title={
                    <Typography variant="h5" sx={{ color: 'primary.main', fontWeight: 600 }}>
                        Credit Notes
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
                    <Table sx={{ minWidth: 650 }} aria-label="credit notes table">
                        <TableHead>
                            <TableRow sx={{ '& th': { backgroundColor: 'grey.50' } }}>
                                <TableCell sx={{ fontWeight: 600 }}>Credit Note #</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Issue Date</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Remaining</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Reason</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>GST Details</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {creditNotes.map((note) => (
                                <TableRow key={note.id} sx={{ '&:hover': { backgroundColor: 'grey.50' } }}>
                                    <TableCell sx={{ maxWidth: 150 }} >{note.credit_note_number}</TableCell>
                                    <TableCell>{format(new Date(note.issue_date), 'dd/MM/yyyy')}</TableCell>
                                    <TableCell>₹{note.credited_amount.toFixed(2)}</TableCell>
                                    <TableCell>₹{note.remaining_amount.toFixed(2)}</TableCell>
                                    <TableCell sx={{ maxWidth: 300, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {note.reason}
                                    </TableCell>
                                    <TableCell sx={{ width: 400 }} >
                                        {note.gst_details ? (
                                            <Box sx={{ display: 'flex', gap: 2 }}>
                                                {note.gst_details.returned_items && (
                                                    <Typography variant="body2">Item: {note.gst_details.returned_items}</Typography>
                                                )}
                                                {note.gst_details.returned_items && ('|')}
                                                {note.gst_details.tax_breakdown?.map((tax, index) => (
                                                    <Typography key={index} variant="body2">
                                                        {tax.name}: {tax.value}% (₹{tax.tax.toFixed(2)})
                                                    </Typography>
                                                ))}
                                            </Box>
                                        ) : (
                                            'N/A'
                                        )}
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

export default CreditNote
