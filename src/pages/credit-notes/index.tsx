import { Grid, Card } from '@mui/material'
import TableHeader from 'src/customComponents/data-table/header'
import CommonTable from 'src/customComponents/data-table/material-react-table'
import { useCreditNote } from 'src/hooks/useCreditNote'

const CreditHistory = () => {
    const { storeCreditNote } = useCreditNote()

    const handlePrintCreditNote = (row: any) => {
        storeCreditNote(row)
        const encodedId = Buffer.from(row.id.toString()).toString('base64')
        window.open(`/credit-notes/print-layout?id=${encodedId}`, '_blank')
    }

    const column = [
        {
            width: 110,
            value: 'action',
            headerName: 'Print',
            field: 'action',
            print: 'print',
            printOnClick: handlePrintCreditNote,
            sortable: false,
        },
        {
            width: 250,
            value: 'credit_note_number',
            headerName: 'Credit Note #',
            field: 'credit_note_number',
            text: 'text'
        },
        {
            width: 200,
            value: 'customer',
            value1: 'company_name',
            headerName: 'Customer Name',
            field: 'customer',
            twoValueData: 'twoValueData'
        },
        {
            width: 180,
            value: 'original_invoice',
            value1: 'invoice_number',
            headerName: 'Invoice Number #',
            field: 'original_invoice',
            twoValueData: 'twoValueData'
        },
        {
            width: 180,
            value: 'credited_amount',
            headerName: 'Credited Amount',
            field: 'credited_amount',
            price: 'price'
        },
        {
            width: 200,
            value: 'remaining_amount',
            headerName: 'Remaining Amount',
            field: 'remaining_amount',
            price: 'price'
        },
        {
            width: 300,
            value: 'reason',
            headerName: 'Reason',
            field: 'reason',
            text: 'text'
        },
        {
            width: 180,
            value: 'issue_date',
            headerName: 'Issue Date',
            field: 'issue_date',
            dateAndTime: 'dateAndTime'
        },
        {
            width: 120,
            value: 'status',
            headerName: 'Status',
            field: 'status',
            text: 'text'
        }
    ]

    return (
        <Grid container spacing={6}>
            <Grid item xs={12}>
                <Card>
                    <TableHeader
                        title={true}
                        titleTect="Credit Notes"
                    />
                    <CommonTable
                        columns={column}
                        endpoint={`v1/admin/credit-notes`}
                    />
                </Card>
            </Grid>
        </Grid>
    )
}

export default CreditHistory