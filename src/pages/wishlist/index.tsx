// ** MUI Imports
import {
  Divider,
  Grid,
  Card,
  Drawer,
  Box,
  CardMedia,
  Paper,
  Typography,
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow
} from '@mui/material'
import { useEffect, useState } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import { toast } from 'react-hot-toast'
import { GET_WISHLIST_DETAIL } from 'src/services/AdminServices'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import wishlistField from '../../../public/Json/cart-field.json'
import CommonTable from 'src/customComponents/data-table/material-react-table'

const UserList = () => {

  // ----- State ----- //

  const [drawerAction, setDrawerAction] = useState(false)
  const [wishListDetail, setWishListDetail] = useState<any>()
  const [data, setData] = useState<any>()
  const [selectedWishlistId, setSelectedWishlistId] = useState<number | null>(null)

  // ----- Function ----- //

  const ordersDetailsData = async (selectedWishlistId: any) => {
    try {
      const data = await GET_WISHLIST_DETAIL(selectedWishlistId)
      if (data?.code === 200) {
        setWishListDetail(data?.data)
        const wishlistData = data?.data
        setData(wishlistData)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }

    return false
  }

  const toggleWishlistDrawer = () => {
    setDrawerAction(!drawerAction)
    setData('')
    setWishListDetail('')
    setSelectedWishlistId(0)
  }

  const viewOnClickHandler = (id: any) => {
    setDrawerAction(true)
    setSelectedWishlistId(id?.id)
  }

  // ----- useEffect ----- //

  useEffect(() => {
    if (selectedWishlistId) {
      ordersDetailsData(selectedWishlistId)
    }
  }, [selectedWishlistId])

  // ----- Table column ----- //
  const column = [
    {
      width: 100,
      value: 'action',
      headerName: 'action',
      field: 'action',
      view: 'view',
      sortable: false,
      viewOnClick: viewOnClickHandler
    },
    {
      width: 100,
      value: 'first_name',
      value2: 'last_name',
      headerName: 'Full Name',
      field: 'first_name',
      twoName: 'twoName'
    },
    {
      width: 100,
      value: 'phone_number',
      headerName: 'Phone Number',
      field: 'phone_number',
      phoneNumber: 'phoneNumber'
    },
    {
      width: 150,
      value: 'email',
      headerName: 'email',
      field: 'email',
      text: 'text'
    },
    {
      width: 100,
      value: 'product',
      headerName: 'Stock Id',
      field: 'id',
      productName: 'productName'
    },
    {
      width: 100,
      value: 'company_name',
      headerName: 'Company Name',
      field: 'company_name',
      text: 'text'
    },
    {
      width: 100,
      value: 'company_website',
      headerName: 'Company Website',
      field: 'company_website',
      text: 'text'
    },
    {
      width: 100,
      value: 'country',
      headerName: 'country',
      field: 'country',
      text: 'text'
    }
  ]

  const UserDataList = () => {
    return (
      <>
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography>User Data</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <TableContainer component={Paper}>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>
                      {wishListDetail?.first_name ? wishListDetail?.first_name : '-'} {wishListDetail?.last_name ? wishListDetail?.last_name : '-'}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Email</TableCell>
                    <TableCell>{wishListDetail?.email ? wishListDetail?.email : '-'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Phone number</TableCell>
                    <TableCell>{wishListDetail?.phone_number ? wishListDetail?.phone_number?.slice(0, 3) + - + wishListDetail?.phone_number?.slice(3) : '-'}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </AccordionDetails>
        </Accordion>
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography>Company Data</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <TableContainer component={Paper}>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell>Company Name</TableCell>
                    <TableCell>{wishListDetail?.company_name ? wishListDetail?.company_name : '-'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Company Website</TableCell>
                    <TableCell>
                      <a href={wishListDetail?.company_website} target='_blank' rel='noopener noreferrer'>
                        {wishListDetail?.company_website ? wishListDetail?.company_website : '-'}
                      </a>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Registration Number</TableCell>
                    <TableCell>{wishListDetail?.registration_number ? wishListDetail?.registration_number : '-'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Address</TableCell>
                    <TableCell>{wishListDetail?.address ? wishListDetail?.address : '-'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>City</TableCell>
                    <TableCell>{wishListDetail?.city ? wishListDetail?.city : '-'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>State</TableCell>
                    <TableCell>{wishListDetail?.state ? wishListDetail?.state : '-'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Country</TableCell>
                    <TableCell>{wishListDetail?.country ? wishListDetail?.country : '-'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Postcode</TableCell>
                    <TableCell>{wishListDetail?.postcode ? wishListDetail?.postcode : '-'}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </AccordionDetails>
        </Accordion>
      </>
    )
  }

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <TableHeader
            title={true}
            titleTect="Wish List"
          />
          <CommonTable
            columns={column}
            endpoint={"v1/admin/wishlist"}
          />
        </Card>
      </Grid>

      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleWishlistDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 600, sm: 500 } } }}
      >
        <Box sx={{ padding: 0 }}>
          <Typography
            variant='h5'
            sx={{ mb: 2, cursor: 'pointer', marginLeft: 5, marginTop: 5, marginBottom: 5 }}
            onClick={toggleWishlistDrawer}
          >
            Wish List Data
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <Typography variant="h5" fontWeight="bold" sx={{ color: '#BC5181', marginLeft: 5, marginTop: 5 }}>
            {data?.product?.weight} ct {data?.product?.shapeName} {data?.product?.colorName} {data?.product?.color_intensityName} Diamond
          </Typography>

          <Grid margin={5}>
            <Card>
              <CardMedia
                component='img'
                alt='Wishlist Image'
                height='full'
                image={data?.product?.image ? data?.product?.image : '/images/diamond-animation.gif'}
                title='Wishlist Image'
                sx={{ borderRadius: 1 }}
                onProgress={(e) => {
                  e.preventDefault();
                  const targetElement = e.target as HTMLImageElement;
                  targetElement.src = '/images/diamond-animation.gif';
                  targetElement.style.opacity = "0.5";
                }}
                onError={(e) => {
                  e.preventDefault();
                  const targetElement = e.target as HTMLImageElement;
                  targetElement.src = '/images/diamond-animation.gif';
                  targetElement.style.opacity = "0.5";
                }}
              />
            </Card>
          </Grid>

          {/* item data */}
          <Typography variant='h6' sx={{ mb: 2, cursor: 'pointer', marginLeft: 5, marginTop: 5, marginBottom: 5 }}>
            Item Data
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableBody>
                {data &&
                  wishlistField.field.map((t: any) => (
                    <TableRow key={t.title}>
                      <TableCell
                        sx={{
                          textTransform: 'capitalize',
                          fontWeight: 700
                        }}
                      >
                        {t.title.replaceAll('_', ' ')}
                      </TableCell>
                      <TableCell style={{ wordWrap: 'break-word', whiteSpace: 'normal' }}>
                        {data?.product?.[t.field] === null
                          ? '-'
                          : t.field === 'rate'
                            ? data?.product?.[t.field].toFixed(2)
                            : data?.product?.[t.field]}
                      </TableCell>
                    </TableRow>
                  ))}

                <TableRow>
                  <TableCell
                    sx={{
                      textTransform: 'capitalize',
                      fontWeight: 700
                    }}
                  >
                    Video Link
                  </TableCell>
                  <TableCell
                    sx={{
                      wordWrap: 'break-word',
                      whiteSpace: 'normal',
                      maxWidth: '325px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: 'block',
                    }}
                  >
                    <a href={data?.product?.video} target='_blank' rel='noopener noreferrer'>
                      {data?.product?.video ? data?.product?.video : '-'}
                    </a>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell
                    sx={{
                      textTransform: 'capitalize',
                      fontWeight: 700
                    }}
                  >
                    Certificate Link
                  </TableCell>
                  <TableCell>
                    <a href={data?.product?.certificate} target='_blank' rel='noopener noreferrer'>
                      {data?.product?.certificate ? data?.product?.certificate : '-'}
                    </a>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
          <UserDataList />
        </Box>
      </Drawer>
    </Grid >
  )
}

export default UserList