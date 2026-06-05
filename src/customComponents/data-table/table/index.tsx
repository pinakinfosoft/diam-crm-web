// ** MUI Imports

import { Icon } from '@iconify/react'
import {
  Box,
  Checkbox,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Rating,
  Switch,
  Tooltip,
  Typography
} from '@mui/material'
import Grid from '@mui/material/Grid'
import { DataGrid } from '@mui/x-data-grid'
import moment from 'moment'
import React, { useEffect, useState } from 'react'
import CustomAvatar from 'src/@core/components/mui/avatar'
import CustomChip from 'src/@core/components/mui/chip'
import { formatPhoneNumber } from 'src/@core/layouts/utils'
import { isNullOrUndefined } from 'src/@core/utils/format'
import { CURRENCY_VALUE, IMG_ENDPOINT } from 'src/AppConfig'
import EditIcon from '@mui/icons-material/Edit';
import { useRouter } from 'next/router'

const DataTable = ({ height, sx, rows, column, rowHeight, iconTitle, rowRedirection, keyEncode, rowRedirectionKey, rowRedirectionPath, rowCount, onPageChange, handleSortChanges, onSelectedRowsChange, isSuccess, deleteSuccess }: any) => {
  const orderStatus: any = {
    pending: { title: 'Pending', color: 'primary' },
    confirmed: { title: 'Confirmed', color: 'success' },
    processing: { title: 'Processing', color: 'warning' },
    out_of_deliver: { title: 'OutOfDeliver', color: 'info' },
    delivered: { title: 'Delivered', color: 'success' },
    returned: { title: 'Returned', color: 'warning' },
    failed: { title: 'Failed', color: 'error' },
    canceled: { title: 'Canceled', color: 'error' }
  }

  const userStatus: any = {
    user_verified: { title: 'Pending', color: 'primary' },
    admin_verified: { title: 'Verified', color: 'success' },
    not_verified: { title: 'Not Verified', color: 'error' }
  }

  const paymentStatus: any = {
    not_paid: { title: 'Not Paid', color: 'primary' },
    paid: { title: 'Paid', color: 'success' },
    failed: { title: 'Failed', color: 'error' }
  }

  const stockStatus: any = {
    available: { title: 'Available', color: 'success' },
    sold: { title: 'Sold', color: 'error' },
    memo: { title: 'Memo', color: 'warning' }
  }

  const deliveryStatus: any = {
    pending: { title: 'Pending', color: 'primary' },
    deliver: { title: 'Deliver', color: 'success' }
  }

  const ProductType: any = {
    diamond: { title: 'Diamond', color: 'primary' },
    jewelry: { title: 'Jewelry', color: 'info' },
    loose_diamond: { title: 'Loose Diamond', color: 'success' }
  }

  const MemoStatus: any = {
    active: { title: 'Active', color: 'success' },
    close: { title: 'Close', color: 'error' }
  }

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null)
  const [moreId, setMoreId] = useState()
  const [paginationModels, setPaginationModel] = React.useState<any>({
    pageSize: 10,
    page: 0
  })
  const [selectedRows, setSelectedRows] = useState<any>([]);

  const open = Boolean(anchorEl)
  const route = useRouter()
  const handleCheckboxChange = (selectedRow: any) => {
    setSelectedRows((prevSelected: any) => {
      const isAlreadySelected = prevSelected.some(
        (row: any) => row.id === selectedRow.id
      );
      const updatedSelection = isAlreadySelected
        ? prevSelected.filter((row: any) => row.id !== selectedRow.id)
        : [...prevSelected, selectedRow];
      if (onSelectedRowsChange) {
        onSelectedRowsChange(updatedSelection);
      }

      return updatedSelection;
    });
  };

  useEffect(() => {
    if (isSuccess === true) {
      setSelectedRows([])
    }
  }, [isSuccess])

  useEffect(() => {
    if (deleteSuccess === true) {
      setSelectedRows([])
    }
  }, [deleteSuccess])

  useEffect(() => {
    if (onPageChange) {
      onPageChange(paginationModels)
    }
  }, [paginationModels])

  const handleClick = (event: any, row: any) => {
    setAnchorEl(event.currentTarget)
    setMoreId(row.id)
  }
  const handleClose = () => {
    setAnchorEl(null)
  }

  const ITEM_HEIGHT = 48

  const handleRedirection = (row: any) => {
    if (rowRedirection === true) {
      const encodedId = Buffer?.from(rowRedirectionKey === 'id' ? row?.id?.toString() : '', 'utf-8').toString(
        'base64',
      )
      route.push({
        pathname: rowRedirectionPath,
        query: keyEncode === true ? { stockId: encodedId } : { id: row?.id },
      })
    }
  }

  const columns = column.map((rows: any) => ({
    flex: rows.flex,
    width: rows.width,
    headerName: rows.headerName,
    field: rows.field,
    sortable: rows.sortable === undefined || rows.sortable === null ? true : rows.sortable,
    renderCell: ({ row }: any) => {
      const handleDateAndTimeStamp = (timestamp: number) => {
        const date = moment(timestamp)
        const formattedDate = date.format('DD-MM-YYYY')
        const formattedTime = date?.format('LT')

        return `${formattedDate} at ${formattedTime}`
      }

      const handleDateFormat = (utcDate: number) => {
        const date = moment(utcDate)
        const formattedDate = date?.format('DD-MM-YYYY')

        return formattedDate
      }

      return (
        <div itemID={row.id} style={{ cursor: rowRedirection === true ? 'pointer' : 'default' }}
          onClick={(e) => {
            if (row?.status === 'memo') {
              e.stopPropagation();

              return;
            }
            handleRedirection(row);
          }}
        >
          {rows.dateAndTime && (
            <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', marginTop: '20px' }}>
              {isNullOrUndefined(handleDateAndTimeStamp(row[rows.value]))}
            </Typography>
          )}

          {rows.joinDate && (
            <Typography
              noWrap
              sx={{ marginTop: '20px', fontWeight: 500, color: 'text.secondary', textTransform: 'capitalize' }}
            >
              {handleDateAndTimeStamp(row[rows.value].map((obj: any) => obj[rows.nameValue]).join(', '))}
            </Typography>
          )}

          {rows.date && (
            <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary' }}>
              {isNullOrUndefined(handleDateFormat(row[rows.value]))}
            </Typography>
          )}

          {rows.text && (
            <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', marginTop: '20px' }}>
              {row[rows.value] ? row[rows.value] : '-'}
            </Typography>
          )}

          {rows.venderText && (
            <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', marginTop: '20px' }}
              onClick={(e) => {
                e.stopPropagation();
                route.push(`/userDetails/?id=${row?.user_id}`)
              }}
            >
              {row[rows.value] ? row[rows.value] : '-'}
            </Typography>
          )}

          {rows.weight && (
            <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', marginTop: '20px' }}>
              {row[rows.value] ? row[rows.value].toFixed(2) : '-'}
            </Typography>
          )}
          {rows.customer && (
            <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', marginTop: '20px' }}>
              {row[rows.value]?.company_name ? row[rows.value]?.company_name : '-'}
            </Typography>
          )}

          {rows.customerRegistrationNo && (
            <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', marginTop: '20px' }}>
              {row[rows.value]?.registration_number ? row[rows.value]?.registration_number : '-'}
            </Typography>
          )}

          {rows.customerCountry && (
            <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', marginTop: '20px' }}>
              {row[rows.value]?.country ? row[rows.value]?.country : '-'}
            </Typography>
          )}

          {rows.phoneNumber && (
            <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', marginTop: '20px' }}>
              {row[rows.value].includes('+') ? (row[rows.value]) : row[rows.value]}
            </Typography>
          )}

          {rows.number && (
            <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', marginTop: '20px' }}>
              {parseInt(row[rows.value])}
            </Typography>
          )}

          {rows.link && (
            <a target='_blank' href={row[rows.value]} rel='noreferrer' style={{ marginTop: '20px' }}>
              {row[rows.value]}
            </a>
          )}

          {rows.checkBox && (
            row.status === "memo" ? (
              <Box
                sx={{
                  marginTop: 6,
                  marginLeft: '11px',
                  width: 20,
                  height: 19,
                  backgroundColor: "white",
                  display: "flex",
                  border: "1px solid rgba(204, 204, 204, 0.5)",
                  justifyContent: "center",
                  alignItems: "center",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  color: "orange",
                  fontSize: "14px",
                  cursor: "pointer",
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  route.push(`/memo/details/?id=${row?.memo_id}`)
                }}
              >
                M
              </Box>
            ) : row.status === "sold" ? (
              <Box
                sx={{
                  marginTop: 6,
                  marginLeft: '11px',
                  width: 20,
                  height: 19,
                  backgroundColor: "white",
                  display: "flex",
                  border: '1px solid rgba(204, 204, 204, 0.5)',
                  justifyContent: "center",
                  alignItems: "center",
                  borderRadius: "4px",
                  fontWeight: "bold",
                  color: "red",
                  fontSize: "14px",
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  route.push(`/invoice/details/?id=${row?.invoice_id}`)
                }}
              >
                S
              </Box>
            ) :
              <Checkbox
                checked={selectedRows.some((selected: any) => selected.id === row.id)}
                disabled={row.status === "memo" || row.status === "sold"}
                onChange={(e) => {
                  e.stopPropagation();
                  handleCheckboxChange(row);
                }}
                onClick={(e) => e.stopPropagation()}
                icon={
                  row.status === "memo" ? (
                    <Box
                      sx={{
                        width: 20,
                        height: 19,
                        backgroundColor: "white",
                        display: "flex",
                        border: "1px solid rgba(204, 204, 204, 0.5)",
                        justifyContent: "center",
                        alignItems: "center",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        color: "orange",
                        fontSize: "14px",
                        cursor: "pointer",

                      }}
                      onClick={() => route.push(`/memo/details/?id=${row?.memo_id}`)}
                    >
                      M
                    </Box>
                  ) : row.status === "sold" ? (
                    <Box
                      sx={{
                        width: 20,
                        height: 19,
                        backgroundColor: "white",
                        display: "flex",
                        border: '1px solid rgba(204, 204, 204, 0.5)',
                        justifyContent: "center",
                        alignItems: "center",
                        borderRadius: "4px",
                        fontWeight: "bold",
                        color: "red",
                        fontSize: "14px",
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        route.push(`/invoice/details/?id=${row?.invoice_id}`)
                      }}
                    >
                      S
                    </Box>
                  ) : undefined
                }
                checkedIcon={
                  <Box
                    sx={{
                      width: 20,
                      height: 19,
                      backgroundColor: "primary.main",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      borderRadius: "4px",
                      fontWeight: "bold",
                      color: "white",
                      fontSize: "14px",
                    }}
                  >
                    ✓
                  </Box>
                }
                sx={{
                  color: "text.secondary",
                  maxWidth: "150px",
                  maxHeight: "32px",
                  "&.Mui-disabled": {
                    color: "transparent",
                  },
                }}
              />
          )}

          {/* userDetails/?id=76 */}

          {rows.objectText && (
            <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', marginTop: '20px' }}>
              {row?.[rows?.value]?.[rows?.value1] ? row[rows?.value][rows?.value1] : '-'}
            </Typography>
          )}

          {rows.admin_comments && (
            <Tooltip title="Edit Admin Comments">
              <Typography
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  paddingRight: '10px',
                  paddingTop: '10px',
                }}
              >
                <IconButton
                  onClick={(e) => {
                    e.stopPropagation();
                    rows.adminCommentsOnClick(row);
                  }}
                  color="primary"
                  sx={{
                    width: '15px', '&:hover': {
                      backgroundColor: 'transparent',
                    },
                  }}
                >
                  <EditIcon sx={{ width: '15px' }} />
                </IconButton>
                {row[rows.value] ? row[rows.value] : '-'}
              </Typography>
            </Tooltip>
          )}


          {rows.price && (
            <Typography
              noWrap sx={{ fontWeight: 500, color: 'text.secondary', marginTop: '20px' }}
            >
              {`${CURRENCY_VALUE} ${parseFloat(row[rows.value]).toFixed(2)}`}
            </Typography>
          )}

          {rows.productName && (
            <Typography
              noWrap
              sx={{ fontWeight: 500, color: 'text.secondary', textTransform: 'capitalize' }}
              style={{ marginTop: '20px' }}
            >
              {row[rows.value] ? row[rows.value] : '-'}
            </Typography>
          )}

          {rows.orderprice && (
            <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', marginTop: '20px' }}>
              {`${CURRENCY_VALUE} ${row[rows.value] ? row[rows.value] : '-'} `}
            </Typography>
          )}

          {rows.imagewithpath && (
            <CustomAvatar
              skin='light'
              sx={{ marginTop: '20px', mr: 4, width: 30, height: 30 }}
              src={`${IMG_ENDPOINT} ${row[rows.value]}`}
            />
          )}

          {rows.rupees && (
            <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary' }}>
              {row[rows.value2]}
              {parseFloat(row[rows.value]) / 100}
            </Typography>
          )}

          {rows.arrayJoin && (
            <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', textTransform: 'capitalize' }}>
              {row[rows.value].map((obj: any) => obj[rows.nameValue]).join(', ')}
            </Typography>
          )}

          {rows.arrayJoin2 && (
            <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', textTransform: 'capitalize' }}>
              {row[rows.value].map((obj: any) => obj[rows.nameValue]).join(', ')}
            </Typography>
          )}

          {rows.twoName && (
            <Typography
              noWrap
              sx={{ fontWeight: 500, marginTop: '20px', color: 'text.secondary', textTransform: 'capitalize' }}
            >
              {row[rows.value]} {row[rows.value2]}
            </Typography>
          )}
          {rows.location && (
            <Typography
              noWrap
              sx={{ fontWeight: 500, marginTop: '20px', color: 'text.secondary', textTransform: 'capitalize' }}
            >
              {row[rows.value]}, {row[rows.value2]}
            </Typography>
          )}
          {rows.userName && (
            <CustomAvatar skin='light' color='primary' sx={{ marginTop: '10px', width: '35px', height: '35px', padding: '10px', textTransform: 'capitalize', fontSize: '15px' }}>
              <span style={{ textTransform: 'uppercase' }}>{row[rows.value][0]}{row[rows.value2][0]}</span>
            </CustomAvatar>
          )}

          {rows.twoDate && (
            <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', textTransform: 'capitalize' }}>
              {row[rows.value]} to {row[rows.value2]}
            </Typography>
          )}

          {rows.avatars && (
            <CustomAvatar
              skin='light'
              sx={{ marginTop: '20px', mr: 4, width: 30, height: 30 }}
              src={`${row[rows.value]}`}
            />
          )}

          {rows.chips && (
            <CustomChip
              rounded
              skin='light'
              size='small'
              label={row[rows.value] === '1' ? 'Active' : 'Inactive'}
              color={row[rows.value] === '1' ? 'success' : 'error'}
              sx={{ textTransform: 'capitalize' }}
            />
          )}

          {rows.order_status_chip && (
            <CustomChip
              rounded
              skin='light'
              size='small'
              label={orderStatus[row.order_status]?.title}
              color={orderStatus[row.order_status]?.color}
              sx={{ textTransform: 'capitalize' }}
            />
          )}

          {rows.user_status_chip && (
            <CustomChip
              rounded
              skin='light'
              size='small'
              label={userStatus[row.is_verified]?.title}
              color={userStatus[row.is_verified]?.color}
              sx={{ textTransform: 'capitalize' }}
            />
          )}

          {rows.payment_status_chip && (
            <CustomChip
              rounded
              skin='light'
              size='small'
              label={paymentStatus[row.payment_status]?.title}
              color={paymentStatus[row.payment_status]?.color}
              sx={{ textTransform: 'capitalize' }}
            />
          )}

          {rows.stock_Status && (
            <CustomChip
              rounded
              skin='light'
              size='small'
              label={stockStatus[row.status]?.title}
              color={stockStatus[row.status]?.color}
              sx={{ textTransform: 'capitalize' }}
            />
          )}

          {rows.imageWithUrl && (
            <CustomAvatar
              skin='light'
              sx={{ mr: 4, marginTop: '20px', width: 30, height: 30 }}
              src={row[rows.value][rows.value1] ? row[rows.value][rows.value1] : '-'}
            />
          )}

          {rows.delivery_status_chip && (
            <CustomChip
              rounded
              skin='light'
              size='small'
              label={deliveryStatus[row.delivery_status]?.title}
              color={deliveryStatus[row.delivery_status]?.color}
              sx={{ textTransform: 'capitalize' }}
            />
          )}

          {rows.product_type && (
            <CustomChip
              rounded
              skin='light'
              size='small'
              label={ProductType[row.product_type]?.title}
              color={ProductType[row.product_type]?.color}
            />
          )}

          {rows.student_status_chip && (
            <CustomChip
              skin='light'
              size='small'
              label={[row.type]}
              sx={{ textTransform: 'capitalize', padding: '3px' }}
            />
          )}

          {rows.switch && (
            <Tooltip title="Enable/Disable">
              <Switch
                checked={row[rows.value] === '1'}
                onClick={(e) => {
                  e.stopPropagation();
                  rows.SwitchonChange(row);
                }}
                sx={{
                  '& .MuiSwitch-switchBase': {
                    padding: 2,
                    marginTop: '1px',
                    marginLeft: '1px',
                    '&.Mui-checked': {
                      marginTop: '1px',
                      transform: 'translateX(11px)',
                      marginRight: '1px',
                    },
                  },
                }}
              />
            </Tooltip>
          )}


          {rows.switchCurrency && (
            <Tooltip title="Enable/Disable">
              <Switch
                checked={row[rows.value] === '1'}
                disabled={row[rows.value1] === '1'}
                onChange={(e) => {
                  e.stopPropagation();
                  rows.SwitchonChangeCurrency(row);
                }}
                sx={{
                  '& .MuiSwitch-switchBase': {
                    padding: 2,
                    marginTop: '1px',
                    marginLeft: '1px',
                    '&.Mui-checked': {
                      marginTop: '1px',
                      transform: 'translateX(11px)',
                      marginRight: '1px',
                    },
                  },
                }}
              />
            </Tooltip>
          )}



          {rows.memoStatus && (
            <CustomChip
              rounded
              skin='light'
              size='small'
              label={MemoStatus[row.status]?.title}
              color={MemoStatus[row.status]?.color}
            />
          )}

          {rows.showBarCode && (
            <Tooltip title={`Generate BarCode`}>
              <IconButton size='small' sx={{
                color: row?.status === 'memo' ? '#e0e0e0' : 'text.secondary',
              }}
                onClick={(e) => {
                  e.stopPropagation();
                  rows.onClickOfBarCode(row);
                }} >
                <Icon icon="material-symbols-light:barcode" width="24" height="24" />
              </IconButton>
            </Tooltip>
          )}

          {rows.view && (
            <Tooltip title='View Details'>
              <IconButton size='small' sx={{ color: 'text.secondary' }}
                onClick={(e) => {
                  e.stopPropagation();
                  rows.viewOnClick(row);
                }} >
                <Icon icon='tabler:eye' />
              </IconButton>
            </Tooltip>
          )}

          {rows.more && row.is_verified !== 'not_verified' && (
            <>
              <Tooltip title='More Details'>
                <IconButton
                  size='small'
                  id={`${rows.id}`}
                  sx={{ color: 'text.secondary' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    rows.moreHandler(handleClick(e, row));
                  }}                >
                  <Icon icon='fluent:more-vertical-16-filled' />
                </IconButton>
              </Tooltip>
              <Menu
                sx={{ left: '-100px' }}
                id='long-menu'
                MenuListProps={{
                  'aria-labelledby': 'long-button'
                }}
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                PaperProps={{
                  style: {
                    maxHeight: ITEM_HEIGHT * 4.5,
                    width: '20ch',
                    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.03)'
                  },
                  elevation: 0
                }}
              >
                <label style={{ marginLeft: '16px', fontSize: '16px', fontWeight: 'bold' }}>User Status</label>
                <Divider sx={{ margin: '5px' }} />
                <MenuItem
                  id='admin_verified'
                  value={'admin_verified'}
                  onClick={(e: any) => {
                    e.stopPropagation();
                    rows.statusApi({ id: moreId, status: e.target.id });
                    handleClose();
                  }}

                >
                  Verify
                </MenuItem>
                <MenuItem
                  id='user_verified'
                  value={'user_verified'}
                  onClick={(e: any) => {
                    e.stopPropagation();
                    rows.statusApi({ id: moreId, status: e.target.id });
                    handleClose();
                  }}
                >
                  Pending
                </MenuItem>
              </Menu>
            </>
          )}

          {rows.editStock && (
            <Tooltip title={`Edit`}>
              <IconButton disabled={row?.status === 'memo'} size='small' sx={{
                color: row?.status === 'memo' ? '#e0e0e0' : 'text.secondary',
              }}
                onClick={(e) => {
                  e.stopPropagation();
                  rows.editOnStockClick(row);
                }} >
                <Icon icon='tabler:edit' />
              </IconButton>
            </Tooltip>
          )}



          {rows.edit && (
            <Tooltip title={`Edit`}>
              <IconButton size='small' sx={{ color: 'text.secondary' }} onClick={(e) => {
                e.stopPropagation();
                rows.editOnClick(row);
              }} >
                <Icon icon='tabler:edit' />
              </IconButton>
            </Tooltip>
          )}

          {rows.deleted && (
            <Tooltip title={`Delete`}>
              <IconButton size='small' sx={{ color: 'text.secondary' }} onClick={(e) => {
                e.stopPropagation();
                rows.deletedOnClick(row);
              }} >
                <Icon icon='tabler:trash' />
              </IconButton>
            </Tooltip>
          )}

          {rows.deletedCurrency && (
            <Tooltip title={`Delete`}>
              <IconButton size='small'
                disabled={row?.is_default === '1'}
                sx={{
                  color: row?.is_default === '1' ? '#e0e0e0' : 'text.secondary',
                  border: row?.is_default === '1' ? '1px solid #e0e0e0' : 'none',
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  rows.deletedOnClickCurrency(row);
                }}
              >
                <Icon icon='tabler:trash' />
              </IconButton>
            </Tooltip>
          )
          }

          {rows.avatarsService && (
            <IconButton
              size="small"
              sx={{ color: 'text.secondary' }}
            >
              <CustomAvatar
                skin="light"
                sx={{ width: 30, height: 30, marginTop: '10px', cursor: 'default' }}
                src={`${row[rows?.value]}`}
              />
            </IconButton>
          )}

          {
            rows.deletedStock && (
              <Tooltip title={`Delete`}>
                <IconButton disabled={row?.status === 'memo'} size='small' sx={{
                  color: row?.status === 'memo' ? '#e0e0e0' : 'text.secondary',
                }}
                  onClick={(e) => {
                    e.stopPropagation();
                    rows.deletedStockOnClick(row);
                  }}>

                  <Icon icon='tabler:trash' />
                </IconButton>
              </Tooltip>
            )
          }

          {
            rows.list && (
              <Tooltip title={`list ${iconTitle}`}>
                <IconButton size='small' sx={{ color: 'text.secondary' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    rows.listOnClick(row);
                  }}>
                  <Icon icon='mdi:bank-transfer-in' />
                </IconButton>
              </Tooltip>
            )
          }

          {
            rows.image && (
              <Tooltip title='View Details'>
                <IconButton size='small' sx={{ color: 'text.secondary' }} onClick={(e) => {
                  e.stopPropagation();
                  rows.imageShowOnclick(row);
                }}>
                  <Icon icon='gala:image' />
                </IconButton>
              </Tooltip>
            )
          }

          {
            rows.imageUpload && (
              <Tooltip title={`Images`}>
                <IconButton size='small' sx={{ color: 'text.secondary' }} onClick={(e) => {
                  e.stopPropagation();
                  rows.imageUploadOnClick(row);
                }}>
                  <Icon icon='uil:image-upload' />
                </IconButton>
              </Tooltip>
            )
          }

          {rows.rating && <Rating readOnly defaultValue={row[rows.value]} precision={0.5} name='read-only' />}
        </div >
      )
    }
  }))

  return (
    <Grid item xs={12}>
      <div style={{ height: height ? height : 600, width: '100%' }}>
        <DataGrid sx={sx}
          rowHeight={rowHeight ? rowHeight : 60}
          rows={rows}
          columns={columns}
          disableRowSelectionOnClick
          pageSizeOptions={[
            { value: 5, label: '5' },
            { value: 10, label: '10' },
            { value: 25, label: '25' },
            { value: 50, label: '50' }
          ]}
          rowCount={rowCount}
          onSortModelChange={handleSortChanges}
          paginationMode='server'
          paginationModel={paginationModels}
          onPaginationModelChange={setPaginationModel}
          getRowClassName={() => 'custom-row'}
        />
      </div>
    </Grid>
  )
}

export default DataTable
