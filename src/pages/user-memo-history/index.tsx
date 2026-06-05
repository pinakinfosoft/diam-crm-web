import { CardHeader, Grid, Card, Typography } from '@mui/material'
import Router from 'next/router'
import CommonTable from 'src/customComponents/data-table/material-react-table'

const UserMemoHistory = (props: any) => {

  const viewOnClickHandler = async (data: any) => {
    window.open(`/memo/details?id=${data.id}`, '_blank')
  }

  const column = [
    {
      width: 200,
      value: 'memo_number',
      headerName: ' Memo Number',
      field: 'memo_number',
      text: 'text'
    },
    {
      width: 250,
      value: 'customer_name',
      headerName: 'Customer Name',
      field: 'customer_name',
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
      width: 140,
      value: 'total_diamond_count',
      headerName: 'Quantity',
      field: 'total_diamond_count',
      text: 'text'
    },
    {
      width: 140,
      value: 'total_weight',
      headerName: 'Weight',
      field: 'Weight',
      text: 'total_weight'
    },
    {
      width: 180,
      value: 'total_item_price',
      headerName: 'Total Amount',
      field: 'total_item_price',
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
      headerName: 'status',
      field: 'status',
      memoStatus: 'memoStatus',
      value: 'status',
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
                Memo History
              </Typography>
            }
          />
          <CommonTable
            columns={column}
            endpoint={`v1/admin/memo?customer=${props?.id}`}
          />
        </Card>
      </Grid>
    </Grid>
  )
}

export default UserMemoHistory