import { Icon } from '@iconify/react'
import {
  Avatar,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardMedia,
  Divider,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material'
import { Box } from '@mui/system'
import moment from 'moment'
import Router, { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'
import CustomChip from 'src/@core/components/mui/chip'
import { CURRENCY_VALUE, DATEPICKER_DATE_FORMAT } from 'src/AppConfig'
import TccDataTable from 'src/customComponents/data-table/table'
import PLDSelect from 'src/customComponents/Form-Elements/select'
import { DELIVERY_STATUS_UPDATE, ORDER_DETAIL, ORDER_STATUS_UPDATE } from 'src/services/AdminServices'
import { ProductType } from 'src/utils/constant'
import { PAYMENT_STATUS, Product_type } from 'src/utils/enum'

const OrderStatus = [
  { title: 'Pending', id: 'pending' },
  { title: 'Confirmed', id: 'confirmed' },
  { title: 'Processing', id: 'processing' },
  { title: 'OutOfDelivery', id: 'out_of_deliver' },
  { title: 'Delivered', id: 'delivered' },
  { title: 'Returned', id: 'returned' },
  { title: 'Failed', id: 'failed' },
  { title: 'Canceled', id: 'canceled' }
]

const DeliverStatus = [
  { title: 'Pending', id: 'pending' },
  { title: 'Deliver', id: 'deliver' }
]

const OrderDetails = () => {
  const [pageSize, setPageSize] = useState(10)
  const [orderDetailData, setOrderDetailData] = useState<any>([])
  const [orderData, setOrderData] = useState<any>({})
  const [orderStatusUpdate, setOrderStatusUpdate] = useState('')
  const [orderNumberData, setOrderNumber] = useState('')
  const [orderTaxData, setOrderTaxData] = useState([])
  const router = useRouter()

  const orderNumber = router.query.id

  const BillingAddress = orderData?.order_billing_address
  const ShippingAddress = orderData?.order_shipping_address

  const invoiceOnClick = () => {
    Router.push({ pathname: '/order/invoice/invoice-list', query: { id: orderData.id } })
  }

  const invoicePrintOnClick = () => {
    Router.push({ pathname: '/order/invoice/invoice-layout', query: { id: orderData.id } })
  }

  const orderStatus: any = {
    pending: { title: 'Pending', color: 'primary' },
    confirmed: { title: 'Confirmed', color: 'success' },
    processing: { title: 'Processing', color: 'warning' },
    out_of_deliver: { title: 'OutOfDelivery', color: 'info' },
    delivered: { title: 'Delivered', color: 'success' },
    returned: { title: 'Returned', color: 'warning' },
    failed: { title: 'Failed', color: 'error' },
    canceled: { title: 'Canceled', color: 'error' }
  }

  const deliveryStatusList: any = {
    pending: { title: 'Pending', color: 'error' },
    deliver: { title: 'Deliver', color: 'success' }
  }

  const paymentStatusList: any = {
    not_paid: { title: 'Pending', color: 'error' },
    paid: { title: 'Paid', color: 'success' },
    failed: { title: 'Failed', color: 'error' }
  }

  const paymentMethod: any = {
    stripe: { title: 'Card' },
    paypal: { title: 'PayPal' }
  }

  /////////////////////// ORDER-DETAILS //////////////////////////

  const ordersDetailsData = async (orderNumber: any) => {
    try {
      const data = await ORDER_DETAIL(orderNumber)

      if ((data && data.code === 200) || data.code === '200') {
        setOrderData(data.data)

        const orderTableData = []
        for (const product of data?.data?.order_detail) {

          //// diamond ////
          if (product?.product_type == Product_type.Diamond || product?.product_type === Product_type.LooseDiamond) {
            orderTableData.push({
              ...product,
              id: product?.product_id,
              Product_type: product?.product_type,
              Price: product?.product_type == Product_type.Diamond ? product?.order_details_json?.total_amount : product?.sub_total,
              Image: product?.order_details_json?.diamond_image,
              ProductName:
                '#' +
                (product?.order_details_json?.lot || "") +
                ' ' +
                product?.order_details_json?.shape +
                ' ' +
                product?.order_details_json?.color +
                ' ' +
                product?.order_details_json?.clarity +
                ' ' +
                product?.order_details_json?.weight
            })

            //// jewelery ////
          } else if (product?.product_type == Product_type.Jewelry) {
            orderTableData.push({
              ...product,
              id: product?.product_id,
              Product_type: product?.product_type,
              Price: product?.order_details_json?.mrp,
              Image: product?.order_details_json?.image,
              ProductName: product?.order_details_json?.producttype + ' ' + product?.order_details_json?.design_no
            })

            //// null ////
          }
        }

        setOrderDetailData(orderTableData)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }

    return false
  }

  useEffect(() => {
    const orderNumberValue: string = orderNumber as string
    if (orderNumberValue != undefined) {
      setOrderNumber(orderNumberValue)
      ordersDetailsData(orderNumber)
    }
  }, [router.isReady])

  //////////////////// ORDER STATUS API ///////////////////////
  const orderStatusApi = async (statusTitle: string) => {
    const payload = {
      status: statusTitle
    }

    try {
      const data = await ORDER_STATUS_UPDATE(orderNumber, payload)
      if (data.code === 200 || data.code === '200') {
        ordersDetailsData(orderNumber)
        toast.success(data.message)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }
    return false
  }

  const handleChangeOrderStatus = (e: any) => {
    const selectedStatus = e.target.value
    orderStatusApi(selectedStatus)
    setOrderStatusUpdate(selectedStatus)
  }

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const handleChangeDeliveryStatus = (event: any) => {
    deliveryStatusApi(event.target.value)
  }

  //////////////////// DELIVERY STATUS API ///////////////////////

  const deliveryStatusApi = async (DeliverStatus: any) => {
    const payload = {
      status: DeliverStatus
    }

    try {
      const data = await DELIVERY_STATUS_UPDATE(orderNumber, payload)
      if (data.code === 200 || data.code === '200') {
        ordersDetailsData(orderNumber)
        // setDeliveryStatus(data.data)
        toast.success(data.message)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }

    return false
  }

  return (
    <>
      <Button variant='contained' sx={{ mr: 3, mb: 4, '& svg': { mr: 2 } }} onClick={() => Router.back()}>
        <Icon icon='material-symbols:arrow-back-rounded' />
        Back
      </Button>
      <Grid container spacing={6}>
        {/* /---- order id and status of order section ----/ */}
        <Grid item xs={12}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant='h6' sx={{ mr: 4 }}>
                {orderData?.order_number}
              </Typography>
              <CustomChip
                rounded
                skin='light'
                size='small'
                label={orderStatus[orderData?.order_status]?.title}
                color={orderStatus[orderData?.order_status]?.color}
                sx={{ textTransform: 'capitalize', mr: 4 }}
              />
              <Icon icon='material-symbols:calendar-month' style={{ fontSize: '20px' }} />
              <Typography sx={{ ml: 2, fontSize: '13px' }}>
                {moment(orderData?.order_date).format(DATEPICKER_DATE_FORMAT)}
              </Typography>
            </CardContent>
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', ml: 5 }}>
              <Box>
                <Button
                  sx={{ mb: 2, fontSize: '12px' }}
                  color='primary'
                  disabled={orderData?.payment_status === PAYMENT_STATUS.paid ? false : true}
                  onClick={invoicePrintOnClick}
                >
                  <Icon icon='tabler:printer' style={{ fontSize: '20px', marginRight: 8 }} />
                  print Invoice
                </Button>
                <Button
                  sx={{ mb: 2, fontSize: '12px' }}
                  color='primary'
                  disabled={orderData?.payment_status === PAYMENT_STATUS.paid ? false : true}
                  onClick={invoiceOnClick}
                >
                  <Icon icon='tabler:eye' style={{ fontSize: '20px', marginRight: 8 }} />
                  View Invoice
                </Button>
              </Box>
              <Box>
                <PLDSelect
                  disabled={orderData?.payment_status === PAYMENT_STATUS.paid ? false : true}
                  inputLabel='Order Status'
                  label='Order Status'
                  Options={OrderStatus}
                  value={String(orderData?.order_status)}
                  title='title'
                  onChange={handleChangeOrderStatus}
                  sx={{ width: '200px' }}
                />
              </Box>
            </CardContent>
            <Divider />
          </Card>
        </Grid>

        {/* /---- order detail section ----/ */}
        <Grid item xs={12} md={8} lg={8}>
          <Grid item xs={12}>
            <Card sx={{ mb: 6 }}>
              <CardHeader title='Order Details' />
              <Divider />
              <CardContent sx={{ display: 'grid', justifyContent: 'start' }}>
                <Typography sx={{ fontSize: '13px' }}>
                  Payment Method : {paymentMethod[orderData?.payment_method]?.title}
                </Typography>
                <Typography sx={{ fontSize: '13px' }}>
                  Payment Method Reference : {orderData?.transaction_ref_id ? orderData?.transaction_ref_id : "None"}{' '}
                </Typography>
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
                              <Typography>{ProductType[value?.Product_type]}</Typography>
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
              <CardContent sx={{ display: 'flex', justifyContent: 'end' }}>
                <Grid xs={12} md={6} lg={6}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography sx={{ fontSize: '13px' }}>
                      <b>Sub Total:</b>
                    </Typography>
                    {orderData?.sub_total === null ? (
                      <Typography sx={{ fontSize: '13px' }}>{`${CURRENCY_VALUE}`} 00.00</Typography>
                    ) : (
                      <Typography sx={{ fontSize: '13px' }}>{`${CURRENCY_VALUE}${orderData?.sub_total}`}</Typography>
                    )}
                  </Box>
                  <Divider sx={{ mb: 2, mt: 1 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography sx={{ fontSize: '13px' }}>
                      <b>Shipping:</b>
                    </Typography>
                    {orderData?.shipping_cost === null ? (
                      <Typography sx={{ fontSize: '13px' }}>{`${CURRENCY_VALUE}`} 00.00</Typography>
                    ) : (
                      <Typography
                        sx={{ fontSize: '13px' }}
                      >{`${CURRENCY_VALUE}${orderData?.shipping_cost}`}</Typography>
                    )}
                  </Box>
                  <Divider sx={{ mb: 2, mt: 1 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography sx={{ fontSize: '13px' }}>
                      <b>Discount : </b>
                    </Typography>
                    <Typography sx={{ fontSize: '13px' }}>
                      {orderData?.discount == null ? (
                        <Typography>{`${CURRENCY_VALUE}`}00.00</Typography>
                      ) : (
                        <Typography sx={{ fontSize: '13px' }}>{`${CURRENCY_VALUE}${orderData?.discount}`}</Typography>
                      )}
                    </Typography>
                  </Box>
                  <Divider sx={{ mb: 2, mt: 1 }} />
                  {orderTaxData &&
                    orderTaxData.map((t: any) => (
                      <>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography sx={{ fontSize: '13px' }}>
                            <b>{t.name}</b> ({t.rate}%)
                          </Typography>
                          <Typography sx={{ fontSize: '13px' }}>
                            {`${CURRENCY_VALUE}`}
                            {t.tax_amount}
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
                      {orderData?.order_total}
                    </Typography>
                  </Box>
                </Grid>
              </CardContent>
            </Card>

            {/* order detail card */}
            <Grid container spacing={6}>
              {orderDetailData?.map((details: any) => (
                <Grid item lg={6} md={6} xs={12} key={details.id}>
                  <Grid item xs={12}>
                    {/* jewelery */}
                    {details?.Product_type === Product_type.Jewelry ? (
                      <Card>
                        <CardContent>
                          <Typography sx={{ fontSize: '13px' }}>
                            <b>
                              {' '}
                              {details?.order_details_json?.producttype + ' ' + details?.order_details_json?.design_no}
                            </b>
                          </Typography>
                        </CardContent>

                        <Divider />

                        <CardContent>
                          {details?.order_details_json?.image && (
                            <Card sx={{ mb: 6 }}>
                              <CardMedia
                                component='img'
                                alt='Example Image'
                                height={300}
                                image={details?.order_details_json?.image}
                                title='Example Image'
                                sx={{ borderRadius: 1 }}
                                onError={(e) => {
                                  e.preventDefault();
                                  let targetElement = e.target as HTMLImageElement;
                                  targetElement.src =
                                    "/images/diamond-animation.gif";

                                }}
                              />
                            </Card>
                          )}

                          {details?.order_details_json?.brand && (
                            <Typography sx={{ fontSize: '13px' }}>
                              <b>Brand : </b>
                              {details?.order_details_json?.brand}
                            </Typography>
                          )}

                          {details?.order_details_json?.category && (
                            <Typography sx={{ fontSize: '13px' }}>
                              <b>Category : </b>
                              {details?.order_details_json?.category}
                            </Typography>
                          )}

                          {details?.order_details_json?.package && (
                            <Typography sx={{ fontSize: '13px' }}>
                              <b>Package : </b>
                              {details?.order_details_json?.package}
                            </Typography>
                          )}
                          {details?.order_details_json?.size && (
                            <Typography sx={{ fontSize: '13px' }}>
                              <b> Size : </b>
                              {details?.order_details_json?.size}
                            </Typography>
                          )}
                          {details?.order_details_json?.mrp && (
                            <Typography sx={{ fontSize: '13px' }}>
                              <b>MRP : </b>
                              {details?.order_details_json?.mrp}
                            </Typography>
                          )}
                          {details?.order_details_json?.nwt && (
                            <Typography sx={{ fontSize: '13px' }}>
                              <b>NWT : </b>
                              {details?.order_details_json?.nwt}
                            </Typography>
                          )}
                          {details?.order_details_json?.occation && (
                            <Typography sx={{ fontSize: '13px' }}>
                              <b>Occation : </b>
                              {details?.order_details_json?.occation}
                            </Typography>
                          )}
                          {details?.order_details_json?.package && (
                            <Typography sx={{ fontSize: '13px' }}>
                              <b>Package : </b>
                              {details?.order_details_json?.package}
                            </Typography>
                          )}
                        </CardContent>
                      </Card>
                    ) : (
                      // Diamond
                      <Card>
                        <CardContent>
                          <Typography sx={{ fontSize: '13px' }}>
                            <b>
                              {' '}
                              {'#' +
                                ' ' +
                                (details?.order_details_json?.lot || "") +
                                ' ' +
                                details?.order_details_json?.shape +
                                ' ' +
                                details?.order_details_json?.color +
                                ' ' +
                                details?.order_details_json?.clarity +
                                ' ' +
                                details?.order_details_json?.weight}
                            </b>
                          </Typography>
                        </CardContent>

                        <Divider />

                        <CardContent>
                          {details?.order_details_json?.diamond_image && (
                            <Card sx={{ mb: 6 }}>
                              <CardMedia
                                component='img'
                                alt='Example Image'
                                height={300}
                                image={details?.order_details_json?.diamond_image}
                                title='Example Image'
                                sx={{ borderRadius: 1, objectFit: 'contain' }}
                                onProgress={(e) => {
                                  e.preventDefault();
                                  let targetElement = e.target as HTMLImageElement;
                                  targetElement.src =
                                    "/images/diamond-animation.gif";
                                  targetElement.style.opacity = "0.5";
                                }}
                                onError={(e) => {
                                  e.preventDefault();
                                  let targetElement = e.target as HTMLImageElement;
                                  targetElement.src =
                                    "/images/diamond-animation.gif";

                                }}
                              />
                            </Card>
                          )}
                          {details?.order_details_json?.clarity && (
                            <Typography sx={{ fontSize: '13px' }}>
                              <b>Clarity : </b>
                              {details?.order_details_json?.clarity}
                            </Typography>
                          )}
                          {details?.order_details_json?.color && (
                            <Typography sx={{ fontSize: '13px' }}>
                              <b>Color : </b>
                              {details?.order_details_json?.color}
                            </Typography>
                          )}
                          {details?.order_details_json?.cut_grade && (
                            <Typography sx={{ fontSize: '13px' }}>
                              <b>Cut Grade : </b>
                              {details?.order_details_json?.cut_grade}
                            </Typography>
                          )}
                          {details?.order_details_json?.depth && (
                            <Typography sx={{ fontSize: '13px' }}>
                              <b> Depth : </b>
                              {details?.order_details_json?.depth}
                            </Typography>
                          )}
                          {details?.order_details_json?.digital_cert && (
                            <Typography sx={{ fontSize: '13px' }}>
                              <b> Digital Cert : </b>
                              {details?.order_details_json?.digital_cert}
                            </Typography>
                          )}
                          {details?.order_details_json?.length && (
                            <Typography sx={{ fontSize: '13px' }}>
                              <b> Length : </b>
                              {details?.order_details_json?.length}
                            </Typography>
                          )}
                          {details?.order_details_json?.weight && (
                            <Typography sx={{ fontSize: '13px' }}>
                              <b> Weight : </b>
                              {details?.order_details_json?.weight}
                            </Typography>
                          )}
                          {details?.order_details_json?.width && (
                            <Typography sx={{ fontSize: '13px' }}>
                              <b> Width : </b>
                              {details?.order_details_json?.width}
                            </Typography>
                          )}
                          {details?.order_details_json?.description_comments && (
                            <Typography sx={{ fontSize: '13px' }}>
                              <b> Description Comments : </b>
                              {details?.order_details_json?.description_comments}
                            </Typography>
                          )}
                        </CardContent>
                      </Card>
                    )}
                  </Grid>
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Grid>

        <Grid item xs={12} md={4} lg={4}>
          <Grid item xs={12}>
            {/* /---- shipping info section ----/ */}
            <Card>
              <CardHeader title='Shipping info' />
              <Divider />
              <CardContent>
                <Typography sx={{ mb: 4, fontSize: '13px' }}>
                  <b>Payment Status:</b>

                  <CustomChip
                    rounded
                    size='small'
                    skin='light'
                    label={paymentStatusList[orderData?.payment_status]?.title}
                    color={paymentStatusList[orderData?.payment_status]?.color}
                    sx={{ textTransform: 'capitalize', ml: 3 }}
                  />
                </Typography>

                {/* <Typography sx={{ mb: 4, fontSize: '13px' }}>
                  <b>Shipping Type: {}</b>{' '}
                </Typography>
                <Typography sx={{ mb: 6, fontSize: '13px' }}>
                  <b>Shipping Method:</b>{' '}
                </Typography> */}

                <Typography sx={{ mb: 4, fontSize: '13px' }}>
                  <b>Delivery Status:</b>

                  <CustomChip
                    rounded
                    skin='light'
                    size='small'
                    label={deliveryStatusList[orderData?.delivery_status]?.title}
                    color={deliveryStatusList[orderData?.delivery_status]?.color}
                    sx={{ textTransform: 'capitalize', ml: 3 }}
                  />
                </Typography>
                <PLDSelect
                  disabled={orderData?.payment_status === PAYMENT_STATUS.paid ? false : true}
                  inputLabel='Delivery Status'
                  value={String(orderData?.delivery_status)}
                  defaultValue=''
                  label='Delivery Status'
                  title='title'
                  Options={DeliverStatus}
                  onChange={handleChangeDeliveryStatus}
                  fullWidth
                />
              </CardContent>
            </Card>

            {/* /---- Customer ----/ */}
            <Card sx={{ mt: 6 }}>
              <CardHeader sx={{ fontSize: '13px' }} title='Customer' />
              <Divider />
              <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar src='http://cdn.onlinewebfonts.com/svg/img_24787.png' sx={{ mr: 8 }} />
                <Typography sx={{ fontSize: '13px' }}>
                  {orderData?.user_name
                    ? orderData?.user_name
                    : ShippingAddress?.first_name + ' ' + ShippingAddress?.last_name}
                </Typography>
              </CardContent>

              <Divider />

              <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
                <Icon icon='tabler:garden-cart' style={{ fontSize: '30px' }} />
                <Typography sx={{ ml: 8, fontSize: '13px' }}>{orderData?.order_detail?.length} Orders</Typography>
              </CardContent>

              <Divider />

              {/* /---- contact info ----/ */}
              <CardContent>
                <Typography sx={{ fontSize: '13px' }} variant='body1'>
                  <b>Contact Info</b>
                </Typography>
                <Typography sx={{ display: 'flex', alignItems: 'center', mt: 4, fontSize: '13px' }}>
                  <Icon icon='mdi-light:email' style={{ fontSize: '25px', marginRight: 20 }} />
                  {orderData?.user_email ? orderData?.user_email : orderData?.email}
                </Typography>
                <Typography sx={{ display: 'flex', alignItems: 'center', mt: 4, fontSize: '13px' }}>
                  <Icon icon='clarity:mobile-phone-line' style={{ fontSize: '25px', marginRight: 20 }} />
                  {orderData?.user_phone_number ? orderData?.user_phone_number : ShippingAddress?.phone_number}
                </Typography>
              </CardContent>
              <Divider />

              {/* /---- Shipping Address ----/ */}
              <CardContent>
                <Typography sx={{ fontSize: '13px' }} variant='body1'>
                  <b>Shipping address</b>
                </Typography>
                <Typography sx={{ mt: 4, fontSize: '13px' }}>
                  <b>Name:</b> {ShippingAddress?.first_name + ' ' + ShippingAddress?.last_name}
                </Typography>
                <Typography sx={{ fontSize: '13px' }}>
                  <b>Country:</b> {ShippingAddress?.country}
                </Typography>
                <Typography sx={{ fontSize: '13px' }}>
                  <b>State:</b> {ShippingAddress?.state}
                </Typography>
                <Typography sx={{ fontSize: '13px' }}>
                  <b>City:</b> {ShippingAddress?.city}
                </Typography>
                <Typography sx={{ fontSize: '13px' }}>
                  <b>Post code: </b> {ShippingAddress?.postcode}
                </Typography>
                <Typography sx={{ fontSize: '13px' }}>
                  <b>Address : </b>
                  {ShippingAddress?.address}{' '}
                </Typography>
                <Typography sx={{ fontSize: '13px' }}>
                  <b>Phone: </b>
                  {ShippingAddress?.phone_number}
                </Typography>
              </CardContent>

              <Divider />

              {/* /---- billing Address ----/ */}
              <CardContent>
                <Typography sx={{ fontSize: '13px' }} variant='body1'>
                  <b>Billing address</b>
                </Typography>
                <Typography sx={{ mt: 4, fontSize: '13px' }}>
                  <b>Name:</b> {BillingAddress?.first_name + ' ' + BillingAddress?.last_name}
                </Typography>
                <Typography sx={{ fontSize: '13px' }}>
                  <b>Country:</b> {BillingAddress?.country}
                </Typography>
                <Typography sx={{ fontSize: '13px' }}>
                  <b>State:</b> {BillingAddress?.state}
                </Typography>
                <Typography sx={{ fontSize: '13px' }}>
                  <b>City:</b> {BillingAddress?.city}
                </Typography>
                <Typography sx={{ fontSize: '13px' }}>
                  <b>Post code: </b> {BillingAddress?.postcode}
                </Typography>
                <Typography sx={{ fontSize: '13px' }}>
                  <b>Address : </b> {BillingAddress?.address}
                </Typography>
                <Typography sx={{ fontSize: '13px' }}>
                  <b>Phone: </b> {BillingAddress?.phone_number}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Grid>
    </>
  )
}
export default OrderDetails
