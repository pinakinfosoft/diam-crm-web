import { Icon } from '@iconify/react'
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Grid,
  Paper,
  Table,
  TableBody,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material'
import { styled, useTheme } from '@mui/material/styles'
import TableCell, { TableCellBaseProps } from '@mui/material/TableCell'
import moment from 'moment'
import Link from 'next/link'
import Router, { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'
import { formatPhoneNumber } from 'src/@core/layouts/utils'
import { CURRENCY_VALUE, DATEPICKER_DATE_FORMAT } from 'src/AppConfig'
import { appErrors } from 'src/AppConstants'
import { ORDER_DETAIL } from 'src/services/AdminServices'
import { Product_type } from 'src/utils/enum'

const MUITableCell = styled(TableCell)<TableCellBaseProps>(({ theme }) => ({
  borderBottom: 0,
  paddingLeft: '0 !important',
  paddingRight: '0 !important',
  '&:not(:last-child)': {
    paddingRight: `${theme.spacing(2)} !important`
  }
}))

const InvoiceDetails = () => {
  const [invoiceData, setInvoiceData] = useState<any>()
  const [shippingAdressData, setShippingAdressData] = useState<any>()
  const [billingAdressData, setBillingAdressData] = useState<any>({})
  const [orederTaxData, setOrderTaxData] = useState([])
  const [orderDetailData, setOrderDetailData] = useState<any>([])

  const theme = useTheme()

  const router = useRouter()
  const { id } = router.query

  /////////////////////// INVOICE-DETAILS //////////////////////////

  const invoiceDetailsData = async (id: number) => {
    try {
      const data = await ORDER_DETAIL(id)
      if (data.code === 200 || data.code === '200') {
        const orderTableData = []
        for (const product of data?.data?.order_detail) {
          if (product?.product_type == Product_type.Diamond) {
            orderTableData.push({
              ...product,
              id: product?.product_id,
              Product_type: product?.product_type,
              Price: product?.order_details_json?.total_amount,
              Image: product?.order_details_json?.diamond_image,
              ProductName:
                '#' +
                product?.order_details_json?.lot +
                ' ' +
                product?.order_details_json?.shape +
                ' ' +
                product?.order_details_json?.color +
                ' ' +
                product?.order_details_json?.clarity +
                ' ' +
                product?.order_details_json?.weight
            })
          } else if (product?.product_type == Product_type.Jewelry) {
            orderTableData.push({
              ...product,
              id: product?.product_id,
              Product_type: product?.product_type,
              Price: product?.order_details_json?.mrp,
              Image: product?.order_details_json?.image,
              ProductName: product?.order_details_json?.producttype + ' ' + product?.order_details_json?.design_no
            })
          } else {
            orderTableData.push({ ...product, id: null, Price: null, Product_type: null })
          }
        }
        setOrderDetailData(orderTableData)
        setInvoiceData(data.data)
        setShippingAdressData(data.data.order_shipping_address)
        setBillingAdressData(data.data.order_billing_address)
        setOrderTaxData(data.data.tax)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
    return false
  }
  useEffect(() => {
    let orderId: string = id as string
    if (orderId != undefined) {
      invoiceDetailsData(parseInt(orderId))
    }
  }, [router.isReady])

  return (
    <>
      <Button variant='contained' sx={{ mr: 3, mb: 4, '& svg': { mr: 2 } }} onClick={() => Router.back()}>
        <Icon icon='material-symbols:arrow-back-rounded' />
        Back
      </Button>
      <Grid container spacing={6}>
        <Grid item xl={9} md={8} xs={12}>
          <Card>
            <CardContent sx={{ p: [`${theme.spacing(6)} !important`, `${theme.spacing(10)} !important`] }}>
              <Grid container>
                <Grid item sm={6} xs={12} sx={{ mb: { sm: 0, xs: 4 } }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{ mb: 6, display: 'flex', alignItems: 'center' }}>
                      <img width={70} height={60} src='/images/purelab/invoice_logo.png' />
                    </Box>
                  </Box>
                </Grid>
                <Grid item sm={6} xs={12}>
                  <Box sx={{ display: 'flex', justifyContent: { xs: 'flex-start', sm: 'flex-end' } }}>
                    <Table sx={{ maxWidth: '210px' }}>
                      <TableBody sx={{ '& .MuiTableCell-root': { py: `${theme.spacing(1.5)} !important` } }}>
                        <TableRow>
                          <MUITableCell>
                            <Typography variant='h6'>Invoice</Typography>
                          </MUITableCell>
                          <MUITableCell>
                            <Typography>{invoiceData?.invoice_number}</Typography>
                          </MUITableCell>
                        </TableRow>
                        <TableRow>
                          <MUITableCell>
                            <Typography sx={{ color: 'text.secondary' }}>Date Issued:</Typography>
                          </MUITableCell>
                          <MUITableCell>
                            <Typography sx={{ fontWeight: 500, color: 'text.secondary' }}>
                              {moment(invoiceData?.invoice_date).format(DATEPICKER_DATE_FORMAT)}
                            </Typography>
                          </MUITableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>

            <Divider />

            <CardContent sx={{ p: [`${theme.spacing(6)} !important`, `${theme.spacing(10)} !important`] }}>
              <Grid container>
                <Grid item xs={12} sm={6} sx={{ mb: { lg: 0, xs: 4 } }}>
                  <Typography sx={{ mb: 6, fontWeight: 500 }}>Shipping Data :</Typography>
                  <Typography sx={{ mb: 1.5, color: 'text.secondary' }}>
                    Full Name : {shippingAdressData?.first_name + ' ' + shippingAdressData?.last_name}
                  </Typography>
                  <Typography sx={{ mb: 1.5, color: 'text.secondary' }}>
                    Phone Number : {formatPhoneNumber(shippingAdressData?.phone_number)}
                  </Typography>
                  <Typography sx={{ mb: 1.5, color: 'text.secondary' }}>
                    Address : {shippingAdressData?.address}
                  </Typography>
                  <Typography sx={{ mb: 1.5, color: 'text.secondary' }}>City : {shippingAdressData?.city} </Typography>
                  <Typography sx={{ mb: 1.5, color: 'text.secondary' }}>State : {shippingAdressData?.state}</Typography>
                  <Typography sx={{ mb: 1.5, color: 'text.secondary' }}>
                    Country : {shippingAdressData?.country}
                  </Typography>
                  <Typography sx={{ mb: 1.5, color: 'text.secondary' }}>
                    Postcode : {shippingAdressData?.postcode}
                  </Typography>


                </Grid>
                <Grid item xs={12} sm={6} sx={{ display: 'flex', justifyContent: ['flex-start', 'flex-end'] }}>
                  <div>
                    <Typography sx={{ mb: 6, fontWeight: 500 }}>Billi Data :</Typography>
                    <Typography sx={{ mb: 1.5, color: 'text.secondary' }}>
                      Full Name : {billingAdressData?.first_name + ' ' + billingAdressData?.last_name}
                    </Typography>
                    <Typography sx={{ mb: 1.5, color: 'text.secondary' }}>
                      Phone Number : {formatPhoneNumber(billingAdressData?.phone_number)}
                    </Typography>
                    <Typography sx={{ mb: 1.5, color: 'text.secondary' }}>
                      Address : {billingAdressData?.address}
                    </Typography>
                    <Typography sx={{ mb: 1.5, color: 'text.secondary' }}>City : {billingAdressData?.city} </Typography>
                    <Typography sx={{ mb: 1.5, color: 'text.secondary' }}>
                      State : {billingAdressData?.state}
                    </Typography>
                    <Typography sx={{ mb: 1.5, color: 'text.secondary' }}>
                      Country : {billingAdressData?.country}
                    </Typography>
                    <Typography sx={{ mb: 1.5, color: 'text.secondary' }}>
                      Postcode : {billingAdressData?.postcode}
                    </Typography>


                  </div>
                </Grid>
              </Grid>
            </CardContent>

            <Divider />

            <Grid item xs={12} sm={12} sx={{ mt: '30px' }}>
              <TableContainer
                component={Paper}
                sx={{
                  '&::-webkit-scrollbar': {
                    width: 4,
                    height: 4
                  },
                  '&::-webkit-scrollbar-track': {
                    backgroundColor: 'white'
                  },
                  '&::-webkit-scrollbar-thumb': {
                    backgroundColor: '#dcdcdc',
                    borderRadius: 2
                  },
                  maxHeight: 350
                }}
              >
                <Table stickyHeader aria-label='sticky table'>
                  <TableHead>
                    <TableRow>
                      <TableCell align='center' sx={{ minWidth: 160 }}>
                        Product Id
                      </TableCell>
                      <TableCell align='center' sx={{ minWidth: 80 }}>
                        Image
                      </TableCell>
                      <TableCell align='center' sx={{ minWidth: 440 }}>
                        Product Name
                      </TableCell>
                      <TableCell align='center' sx={{ minWidth: 140 }}>
                        Product Type
                      </TableCell>
                      <TableCell align='center' sx={{ minWidth: 100 }}>
                        Price
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {orderDetailData.map((value: any) => {
                      return (
                        <TableRow>
                          <TableCell align='center' sx={{ minWidth: 80 }}>
                            <Typography>{value?.id}</Typography>
                          </TableCell>
                          <TableCell align='center' sx={{ minWidth: 80 }}>
                            <Avatar src={value?.Image}></Avatar>
                          </TableCell>
                          <TableCell align='center' sx={{ minWidth: 440 }}>
                            <Typography>{value?.ProductName}</Typography>
                          </TableCell>
                          <TableCell align='center' sx={{ minWidth: 100 }}>
                            <Typography>{value?.Product_type}</Typography>
                          </TableCell>
                          <TableCell align='center' sx={{ minWidth: 100 }}>
                            <Typography>{value?.Price}</Typography>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>

            <Divider />

            <CardContent sx={{ p: [`${theme.spacing(6)} !important`, `${theme.spacing(10)} !important`] }}>
              <Grid container>
                <Grid item xs={12} sm={7} lg={12} sx={{ order: { sm: 1, xs: 2 } }}>
                  <Typography sx={{ color: 'text.secondary' }}>Thanks for your business</Typography>
                </Grid>
                <Grid item xs={12} sm={5} lg={12} sx={{ mb: { sm: 0, xs: 4 }, order: { sm: 2, xs: 1 } }}>
                  <CardContent sx={{ display: 'flex', justifyContent: 'end' }}>
                    <Grid xs={12} md={6} lg={6}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography sx={{ fontSize: '13px' }}>
                          <b>Sub Total:</b>
                        </Typography>
                        {invoiceData?.sub_total === null ? (
                          <Typography sx={{ fontSize: '13px' }}>{`${CURRENCY_VALUE}`} 00.00</Typography>
                        ) : (
                          <Typography
                            sx={{ fontSize: '13px' }}
                          >{`${CURRENCY_VALUE}${invoiceData?.sub_total}`}</Typography>
                        )}
                      </Box>
                      <Divider sx={{ mb: 2, mt: 1 }} />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography sx={{ fontSize: '13px' }}>
                          <b>Shipping:</b>
                        </Typography>
                        {invoiceData?.shipping_cost === null ? (
                          <Typography sx={{ fontSize: '13px' }}>{`${CURRENCY_VALUE}`} 00.00</Typography>
                        ) : (
                          <Typography
                            sx={{ fontSize: '13px' }}
                          >{`${CURRENCY_VALUE}${invoiceData?.shipping_cost}`}</Typography>
                        )}
                      </Box>
                      <Divider sx={{ mb: 2, mt: 1 }} />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography sx={{ fontSize: '13px' }}>
                          <b>Discount : </b>
                        </Typography>
                        <Typography sx={{ fontSize: '13px' }}>
                          {invoiceData?.discount == null ? (
                            <Typography>{`${CURRENCY_VALUE}`}00.00</Typography>
                          ) : (
                            <Typography
                              sx={{ fontSize: '13px' }}
                            >{`${CURRENCY_VALUE}${invoiceData?.discount}`}</Typography>
                          )}
                        </Typography>
                      </Box>
                      <Divider sx={{ mb: 2, mt: 1 }} />
                      {orederTaxData &&
                        orederTaxData.map((t: any) => (
                          <>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Typography sx={{ fontSize: '13px' }}>
                                <b>{t.name}</b> ({t.rate}%)
                              </Typography>
                              <Typography sx={{ fontSize: '13px' }}>
                                {`${CURRENCY_VALUE}`}
                                {invoiceData?.total_tax}
                              </Typography>
                            </Box>
                            <Divider sx={{ mb: 2, mt: 1 }} />
                          </>
                        ))}

                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography sx={{ fontSize: '13px' }}>
                          <b>Total :</b>
                        </Typography>
                        <Typography sx={{ fontSize: '13px' }}>
                          {`${CURRENCY_VALUE}`}
                          {invoiceData?.order_total}
                        </Typography>
                      </Box>
                    </Grid>
                  </CardContent>
                </Grid>
              </Grid>
            </CardContent>

            <Divider />

            <CardContent sx={{ px: [6, 10] }}>
              <Typography sx={{ color: 'text.secondary' }}>
                <Typography component='span' sx={{ mr: 1.5, fontWeight: 500, color: 'inherit' }}>
                  Note:
                </Typography>
                We declare to the best of our knowledge and belief that the particulars stated herein are true and
                correct This is Computerised generated invoice if any query please contact on purelab
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xl={3} md={4} xs={12}>
          <Card>
            <CardContent>
              <Button
                fullWidth
                sx={{ mb: 2 }}
                target='_blank'
                component={Link}
                color='secondary'
                variant='outlined'
                href={`/order/invoice/invoice-layout/?id=${invoiceData?.id}`}
              >
                Print
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  )
}

export default InvoiceDetails
