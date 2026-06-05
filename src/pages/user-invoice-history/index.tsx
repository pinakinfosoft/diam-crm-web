import { Divider, CardHeader, Grid, Card, Typography } from '@mui/material'
import Router from 'next/router'
import CommonTable from 'src/customComponents/data-table/material-react-table'

const UserInvoiceHistory = (props: any) => {

  const viewOnClickHandler = async (data: any) => {
    window.open(`/invoice/details?id=${data.id}`, '_blank')
  }

  const column = [
    {
      width: 200,
      value: 'invoice_number',
      headerName: 'Invoice Number',
      field: 'Invoice No',
      text: 'text'
    },
    {
      width: 240,
      value: 'customer_name',
      headerName: 'Customer Name',
      field: 'customer',
      text: 'text'
    },
    {
      width: 200,
      value: 'remarks',
      headerName: 'Remarks',
      field: 'Remarks',
      text: 'text'
    },
    {
      width: 170,
      value: 'total_diamond_count',
      headerName: 'Quantity',
      field: 'Quantity',
      text: 'text'
    },
    {
      width: 160,
      value: 'total_weight',
      headerName: 'Weight',
      field: 'Weight',
      text: 'text'
    },
    {
      width: 180,
      value: 'total_item_price',
      headerName: 'Total Amount',
      field: 'Amount',
      price: 'price'
    },
    {
      width: 200,
      value: 'created_at',
      headerName: 'Date',
      field: 'created_at',
      dateAndTime: 'dateAndTime'
    },
    {
      width: 150,
      headerName: 'Action',
      field: 'action',
      view: 'view',
      sortable: false,
      viewOnClick: viewOnClickHandler,
    }
  ]

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader
            title={
              <Typography variant="h5" sx={{ color: 'primary.main', fontWeight: 600 }}>
                Invoice History
              </Typography>
            }
          />
          <CommonTable
            columns={column}
            endpoint={`v1/admin/invoice?customer=${props?.id}`}
          />
        </Card>
      </Grid>
    </Grid>
  )
}

export default UserInvoiceHistory