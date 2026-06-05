import { Icon } from "@iconify/react"
import {
  Avatar,
  Button,
  Checkbox,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useTheme
} from "@mui/material"
import { Box } from "@mui/system"
import moment from "moment"
import { useRouter } from "next/router"
import { useCallback, useEffect, useState, useMemo } from "react"
import { toast } from "react-hot-toast"
import { appErrors, DEFAULT_STATUS_CODE_SUCCESS } from "src/AppConstants"
import { ADD_PAYMENT, COUNTRY_LIST, GET_DETAILS_INVOICE, GET_SINGLE_MASTER, RESTORE_INVOICE, STOCK_DROP_DOWN_LIST_MEMO, PACKET_DROP_DOWN, ADD_STOCK_TO_INVOICE, DELETE_STOCK_INVOICE, UPDATE_INVOICE_STOCK_PRICES, UPDATE_INVOICE_DESCRIPTION } from "src/services/AdminServices"
import StockSelector from "src/customComponents/StockSelector"
import XLSX from 'sheetjs-style'
import { localStorageUtils } from "src/utils/localStorageUtils"
import { PAYMENT_STATUS } from "src/utils/constant"
import InputControlField from "src/customComponents/InputControlledField"
import AutocompleteControlField from "src/customComponents/SelectControlledField"
import { useForm } from "react-hook-form"
import * as yup from "yup"
import { yupResolver } from "@hookform/resolvers/yup"
import DeleteDataModel from "src/customComponents/delete-model"
import FileUploadControlField from "src/customComponents/FileUploadControlField"
import DateControlField from "src/customComponents/dateControlledField"
import { IMG_ENDPOINT } from "src/AppConfig"
import BackArrow from "src/customComponents/components/back-arrow"

const getPaymentValidationSchema = (useWallet: boolean) => yup.object().shape({
  payment_amount: yup
    .number()
    .transform((value, originalValue) => {
      return originalValue === '' || originalValue === null ? undefined : value;
    })
    .test(
      'is-valid-amount',
      function (value) {
        const { path, createError } = this;
        if (value === undefined || value === null) {
          return createError({ path, message: 'Amount is required' });
        }
        if (useWallet) {
          if (value < 0) {
            return createError({ path, message: 'Amount cannot be negative' });
          }

          return true;
        }
        if (value <= 0) {
          return createError({ path, message: 'Amount must be positive' });
        }

        return true;
      }
    ),
  payment_method_id: yup.string().when('payment_amount', {
    is: (val: number) => val > 0,
    then: (schema) => schema.required('Payment method is required'),
    otherwise: (schema) => schema
  }),
  payment_date: yup.string().required('Payment date is required'),
  notes: yup.string()
});

const OrderDetails = () => {

  // ********* State  ********* //
  const [invoiceDetailsData, setInvoiceDetailsData] = useState<any>();
  const [selectCountry, setSelectCountry] = useState<any>(0);
  const [countryAllData, setCountryAllData] = useState<any>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [openPaymentDialog, setOpenPaymentDialog] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [openRestoreDialog, setOpenRestoreDialog] = useState(false);
  const [restoreLoading, setRestoreLoading] = useState(false);
  const [restoreStockData, setRestoreStockData] = useState<any[]>([]);
  const [stockPopUp, setStockPopUp] = useState(false);
  const [allStockData, setAllStockData] = useState<any[]>([]);
  const [allPacketData, setAllPacketData] = useState<any[]>([]);
  const [addStockLoading, setAddStockLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [editingRows, setEditingRows] = useState<{ [key: string]: boolean }>({});
  const [editedPrices, setEditedPrices] = useState<{ [key: string]: any }>({});
  const [savePriceLoading, setSavePriceLoading] = useState(false);
  const [editingTotalPrice, setEditingTotalPrice] = useState<{ [key: string]: boolean }>({});
  const [editedTotalPrices, setEditedTotalPrices] = useState<{ [key: string]: any }>({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteStockData, setDeleteStockData] = useState<any[]>([]);
  const [showModel, setShowModel] = useState(false);
  const [useWallet, setUseWallet] = useState(false);
  const [editingDescriptions, setEditingDescriptions] = useState<{ [key: string]: boolean }>({});
  const [editedDescriptions, setEditedDescriptions] = useState<{ [key: string]: string }>({});
  const [showCostPerCarat, setShowCostPerCarat] = useState(false);
  const [showPacketCostPerCarat, setShowPacketCostPerCarat] = useState(false);

  // ********* Memoized Values ********* //
  const paymentValidationSchema = useMemo(() => getPaymentValidationSchema(useWallet), [useWallet]);

  // ********* React Hook Form  ********* //
  const {
    control,
    handleSubmit,
    reset,
    clearErrors,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: {
      payment_amount: 0,
      payment_method_id: '',
      payment_date: new Date().toISOString().split('T')[0],
      notes: ''
    },
    resolver: yupResolver(paymentValidationSchema),
  })

  // ********* Constants  ********* //
  const theme = useTheme();
  const router = useRouter();
  const { id }: any = router.query;
  const creationType = router?.query?.creation_type;
  const paymentAmount = watch('payment_amount');
  const userDetails = localStorageUtils.getUserInfo();
  const filteredInvoiceDetails = invoiceDetailsData?.invoice_details?.filter((item: any) =>
    item?.stock_id?.toString().toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  // Separate diamonds and packets
  const diamondStocks = filteredInvoiceDetails?.filter((item: any) => item.stock_type === 'diamond') || [];
  const packetStocks = filteredInvoiceDetails?.filter((item: any) => item.stock_type === 'packet') || [];

  // ********* Functions  ********* //
  const renderStockTable = (stockList: any[], tableTitle: string) => {
    if (stockList.length === 0) {
      return null;
    }

    return (
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ ml: 4, mb: 2, fontWeight: 600, color: 'primary.main', display: 'flex', alignItems: 'center', gap: 1 }}>
          <Icon icon={tableTitle.includes('Diamond') ? 'mdi:diamond-stone' : 'mdi:package-variant'} />
          {tableTitle}
          <Chip label={`${stockList.length} ${stockList.length === 1 ? 'item' : 'items'}`} size="small" color="primary" sx={{ ml: 1 }} />
        </Typography>
        <TableContainer component={Paper} sx={{
          "&::-webkit-scrollbar": { width: 4, height: 4 },
          "&::-webkit-scrollbar-track": { backgroundColor: "white" },
          "&::-webkit-scrollbar-thumb": { backgroundColor: "#dcdcdc", borderRadius: 2 },
          maxHeight: 400
        }}>
          <Table stickyHeader aria-label='sticky table'>
            <TableHead>
              <TableRow>
                <TableCell align='center' sx={{ minWidth: 80 }}>Select</TableCell>
                <TableCell align='center' sx={{ minWidth: 80 }}>Image</TableCell>
                <TableCell align='center' sx={{ minWidth: 120 }}>StockId</TableCell>
                {stockList[0]?.stock_type !== 'packet' && (
                  <>
                    <TableCell align='center' sx={{ minWidth: 100 }}>Shape</TableCell>
                    <TableCell align='center' sx={{ minWidth: 200 }}>Fancy Color</TableCell>
                    <TableCell align='center' sx={{ minWidth: 100 }}>Clarity</TableCell>
                  </>
                )}
                {stockList[0]?.stock_type === 'packet' && (
                  <TableCell align='center' sx={{ minWidth: 200 }}>Description</TableCell>
                )}
                <TableCell align='center' sx={{ minWidth: 100 }}>Quantity</TableCell>
                <TableCell align='center' sx={{ minWidth: 100 }}>Weight</TableCell>

                {stockList[0]?.stock_type === 'packet' && (
                  <TableCell align='center' sx={{ minWidth: 150 }}>Returned Weight</TableCell>
                )}

                <TableCell align='center' sx={{ minWidth: 100 }}>Price Per Carat</TableCell>
                <TableCell align='center' sx={{ minWidth: 160 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                    Cost Per Carat
                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); stockList[0]?.stock_type === 'packet' ? setShowPacketCostPerCarat(v => !v) : setShowCostPerCarat(v => !v); }}>
                      <Icon icon={(stockList[0]?.stock_type === 'packet' ? showPacketCostPerCarat : showCostPerCarat) ? 'mdi:eye-outline' : 'mdi:eye-off-outline'} fontSize={16} />
                    </IconButton>
                  </Box>
                </TableCell>

                {creationType !== 'packet' && stockList[0]?.stock_type !== 'packet' && (
                  <>
                    <TableCell align='center' sx={{ minWidth: 175 }}>Profit / Loss</TableCell>
                  </>
                )}

                {stockList[0]?.stock_type !== 'packet' && (
                  <>
                    <TableCell align='center' sx={{ minWidth: 100 }}>Lab</TableCell>
                    <TableCell align='center' sx={{ minWidth: 120 }}>Report</TableCell>
                    <TableCell align='center' sx={{ minWidth: 100 }}>Location</TableCell>
                  </>
                )}
                <TableCell align='center' sx={{ minWidth: 160 }}>Total</TableCell>
                <TableCell align='center' sx={{ minWidth: 120 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {stockList?.map((item: any) => (
                <TableRow
                  key={item.id}
                  hover
                  sx={{
                    cursor: item.is_deleted === '1' ? 'not-allowed' : 'pointer',
                    '&:hover': {
                      backgroundColor: 'action.hover'
                    }
                  }}
                  onClick={() => handleRedirection(item)}
                >
                  <TableCell align="center" sx={{ minWidth: 80 }}>
                    <Checkbox
                      checked={selectedRows.some((selected: any) => selected.id === item.id)}
                      disabled={item.is_return === "1"}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        e.stopPropagation();
                        handleCheckboxChange(item)
                      }}
                      onClick={(e: React.MouseEvent) => e.stopPropagation()}
                      icon={
                        item.is_return === "1" ? (
                          <Box
                            sx={{
                              width: 20,
                              height: 19,
                              backgroundColor: "grey.400",
                              display: "flex",
                              cursor: 'default',
                              justifyContent: "center",
                              alignItems: "center",
                              borderRadius: "4px",
                              fontWeight: "bold",
                              color: "white",
                              fontSize: "14px",
                            }}
                          >
                            R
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
                        color: 'text.secondary',
                        maxWidth: '150px',
                        maxHeight: '32px',
                      }}
                    />
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 80 }}>
                    <Avatar src={item?.image} variant="rounded" />
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 120 }}>
                    <Tooltip title="Click to copy" arrow>
                      <Typography
                        sx={{ cursor: 'pointer' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard.writeText(item?.stock_id?.toString() || '');
                          toast.success('Stock ID copied!');
                        }}
                      >
                        {item?.stock_id}
                      </Typography>
                    </Tooltip>
                  </TableCell>
                  {item.stock_type !== 'packet' && (
                    <>
                      <TableCell align='center' sx={{ minWidth: 100 }}>
                        <Typography>{item?.shape}</Typography>
                      </TableCell>
                      <TableCell align='center' sx={{ minWidth: 80 }}>
                        <Typography>{item?.color_intensity ? item?.color_intensity + " " + item?.color : item?.color}</Typography>
                      </TableCell>
                      <TableCell align='center' sx={{ minWidth: 100 }}>
                        <Typography>{item?.clarity}</Typography>
                      </TableCell>
                    </>
                  )}
                  {item.stock_type === 'packet' && (
                    <TableCell align='center' sx={{ minWidth: 350 }} onClick={(e) => e.stopPropagation()}>
                      {editingDescriptions[`${item.id}`] ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <TextField
                            multiline
                            rows={2}
                            size="small"
                            value={editedDescriptions[`${item.id}`] ?? item?.description}
                            onChange={(e) => handleDescriptionInputChange(item, e.target.value)}
                            sx={{
                              width: '300px',
                              '& .MuiInputBase-root': {
                                fontSize: '0.875rem',
                              }
                            }}
                            inputProps={{
                              style: {
                                textOverflow: 'ellipsis',
                                overflow: 'hidden',
                              }
                            }}
                          />
                          <IconButton
                            size="small"
                            color="success"
                            onClick={(e) => handleSaveDescription(item, e)}
                          >
                            <Icon icon="material-symbols:check" fontSize={20} />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={(e) => handleCancelDescriptionEdit(item, e)}
                          >
                            <Icon icon="material-symbols:close" fontSize={20} />
                          </IconButton>
                        </Box>
                      ) : (
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                          <Typography>
                            {(() => {
                              // Check if description exists and is not just "undefined" strings
                              const hasValidDescription = item?.description &&
                                item.description.trim() !== '' &&
                                !item.description.includes('undefined');

                              if (hasValidDescription) return item.description;

                              // Build measurement string
                              const measurements = [
                                item?.measurement_depth,
                                item?.measurement_width,
                                item?.measurement_length
                              ].filter(m => m != null && m !== '' && m !== 'undefined');

                              const measurementStr = measurements.length > 0
                                ? measurements.join('x') + 'mm'
                                : '';

                              // Build full description
                              const parts = [
                                measurementStr,
                                item?.shape,
                                item?.color,
                                item?.clarity
                              ].filter(p => p != null && p !== '' && p !== 'undefined');

                              return parts.join(' ').trim() || '-';
                            })()}
                          </Typography>
                          <Tooltip title="Edit Description" arrow>
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={(e) => handleEditDescriptionClick(item, e)}
                            >
                              <Icon icon="material-symbols:edit" fontSize={20} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      )}
                    </TableCell>
                  )}
                  <TableCell align='center' sx={{ minWidth: 100 }}>
                    <Typography>{item?.quantity}</Typography>
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 100 }}>
                    <Typography>{item?.weight}</Typography>
                  </TableCell>

                  {stockList[0]?.stock_type === 'packet' && (
                    <TableCell align='center' sx={{ minWidth: 100 }}>
                      <Typography>{item?.returned_weight ? item?.returned_weight : '-'}</Typography>
                    </TableCell>
                  )}
                  <TableCell align='center' sx={{ minWidth: 200 }} onClick={(e) => e.stopPropagation()}>
                    {editingRows[`${item.id}`] ? (
                      <TextField
                        size="small"
                        type="number"
                        value={editedPrices[`${item.id}`]?.new_price ?? item?.stock_price}
                        onChange={(e) => handlePriceChange(item, e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        sx={{ width: '120px' }}
                        InputProps={{
                          startAdornment: <Typography variant="body2" sx={{ mr: 0.5 }}>$</Typography>
                        }}
                        inputProps={{
                          min: 0,
                          step: 0.01
                        }}
                      />
                    ) : (
                      <Typography sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        ${(() => {
                          const rowKey = `${item.id}`;
                          const calculatedPrice = editedPrices[rowKey]?.new_price;
                          if (calculatedPrice !== undefined && calculatedPrice !== '') {
                            return Number(calculatedPrice).toFixed(4);
                          }

                          return Number(item?.stock_price || 0).toFixed(4);
                        })()}
                      </Typography>
                    )}
                  </TableCell>

                  <TableCell align='center' sx={{ minWidth: 150 }}>
                    <Typography>{(item?.stock_type === 'packet' ? showPacketCostPerCarat : showCostPerCarat) ? (item?.cost_per_carat ? item?.cost_per_carat : '-') : '••••'}</Typography>
                  </TableCell>

                  {creationType !== 'packet' && item.stock_type !== 'packet' && (
                    <>

                      <TableCell align='center' sx={{ minWidth: 175 }}>
                        {item?.cost_per_carat != null ? (() => {
                          const stockPrice = Number(item?.stock_price) * item?.weight || 0;
                          const costPerCarat = Number(item?.cost_per_carat) * item?.weight || 0;
                          const profitLoss = stockPrice - costPerCarat;
                          const isProfit = profitLoss > 0;
                          const isLoss = profitLoss < 0;
                          if (profitLoss === 0) {
                            return '0';
                          }
                          if (isProfit) {
                            return (
                              <Chip
                                label={`+$${profitLoss.toFixed(2)}`}
                                sx={{
                                  backgroundColor: '#e8f5e8',
                                  color: '#2e7d32',
                                  fontWeight: 600,
                                  fontSize: '12px',
                                  border: '1px solid #4caf50',
                                }}
                                size="small"
                                icon={<Icon icon="material-symbols:trending-up" style={{ color: '#2e7d32', fontSize: '16px' }} />}
                              />
                            );
                          }
                          if (isLoss) {
                            return (
                              <Chip
                                label={`-$${Math.abs(profitLoss).toFixed(2)}`}
                                sx={{
                                  backgroundColor: '#fde8e8',
                                  color: '#d32f2f',
                                  fontWeight: 600,
                                  fontSize: '12px',
                                  border: '1px solid #f44336',
                                }}
                                size="small"
                                icon={<Icon icon="material-symbols:trending-down" style={{ color: '#d32f2f', fontSize: '16px' }} />}
                              />
                            );
                          }
                        })() : '-'}
                      </TableCell>
                    </>
                  )}
                  {item.stock_type !== 'packet' && (
                    <>
                      <TableCell align='center' sx={{ minWidth: 100 }}>
                        <Typography>{item?.lab ? item?.lab : '-'}</Typography>
                      </TableCell>
                      <TableCell align='center' sx={{ minWidth: 120 }}>
                        <Typography>{item?.report ? item?.report : '-'}</Typography>
                      </TableCell>
                      <TableCell align='center' sx={{ minWidth: 100 }}>
                        <Typography>{item?.local_location === null ? '-' : item?.local_location}</Typography>
                      </TableCell>
                    </>
                  )}
                  <TableCell align='center' sx={{ minWidth: 180 }} onClick={(e) => e.stopPropagation()}>
                    {editingTotalPrice[`${item.id}`] ? (
                      <TextField
                        size="small"
                        type="number"
                        value={editedTotalPrices[`${item.id}`]?.total_price ?? (() => {
                          const rowKey = `${item.id}`;
                          const pricePerCarat = editedPrices[rowKey]?.new_price;
                          const finalPrice = (pricePerCarat !== '' && pricePerCarat !== undefined)
                            ? (typeof pricePerCarat === 'number' ? pricePerCarat : 0)
                            : item?.stock_price;

                          return (finalPrice * item?.weight).toFixed(2);
                        })()}
                        onChange={(e) => handleTotalPriceInputChange(item, e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        sx={{ width: '120px' }}
                        InputProps={{
                          startAdornment: <Typography variant="body2" sx={{ mr: 0.5 }}>$</Typography>
                        }}
                        inputProps={{
                          min: 0,
                          step: 0.01
                        }}
                      />
                    ) : (
                      <Typography>
                        ${(() => {
                          const rowKey = `${item.id}`;
                          const pricePerCarat = editedPrices[rowKey]?.new_price;
                          const finalPrice = (pricePerCarat !== '' && pricePerCarat !== undefined)
                            ? (typeof pricePerCarat === 'number' ? pricePerCarat : 0)
                            : item?.stock_price;

                          return (finalPrice * item?.weight).toFixed(2);
                        })()}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 120 }} onClick={(e) => e.stopPropagation()}>
                    {editingRows[`${item.id}`] ? (
                      <IconButton
                        size="small"
                        color="error"
                        onClick={(e) => handleCancelEdit(item, e)}
                      >
                        <Icon icon="material-symbols:close" fontSize={20} />
                      </IconButton>
                    ) : editingTotalPrice[`${item.id}`] ? (
                      <IconButton
                        size="small"
                        color="error"
                        onClick={(e) => handleCancelTotalPriceEdit(item, e)}
                      >
                        <Icon icon="material-symbols:close" fontSize={20} />
                      </IconButton>
                    ) : (
                      <>
                        <Tooltip title="Edit Price" arrow>
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={(e) => handleEditClick(item, e)}
                          >
                            <Icon icon="material-symbols:edit" fontSize={20} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit Total" arrow>
                          <IconButton
                            size="small"
                            color="secondary"
                            onClick={(e) => handleEditTotalPriceClick(item, e)}
                          >
                            <Icon icon="material-symbols:calculate" fontSize={20} />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    );
  };

  const handleCheckboxChange = useCallback((row: any) => {
    setSelectedRows((prevSelectedRows) => {
      const isSelected = prevSelectedRows.some((selected: any) => selected.id === row.id);
      const newSelectedRows = isSelected
        ? prevSelectedRows.filter((selected: any) => selected.id !== row.id)
        : [...prevSelectedRows, row];

      return newSelectedRows;
    });
  }, []);

  const getInvoiceDetailsApi = useCallback(async () => {
    try {
      const data = await GET_DETAILS_INVOICE(id);
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        setInvoiceDetailsData(data?.data);
      } else {
        toast.error(data?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message);
    }
  }, [id]);

  const handleRedirection = (row: any) => {
    if (row.is_deleted === '1') {
      return;
    }
    const encodedId = Buffer?.from(row?.stock.toString(), 'utf-8').toString(
      'base64',
    );
    router.push({
      pathname: row.stock_type === 'packet' ? '/packetDiamondDetail' : '/stockDetail',
      query: row.stock_type === 'packet'
        ? { packetId: encodedId }
        : { stockId: encodedId },
    });
  };

  const getCountryList = async () => {
    try {
      const data = await COUNTRY_LIST();
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        setCountryAllData(data?.data);
      } else {
        toast.error(data?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message);
    }
  };

  const invoicePrintOnClick = () => {
    if (selectCountry === '12') {
      window.open(`/invoice/list?invoiceNumber=${id}`, "_blank");
    } else if (selectCountry === '3') {
      window.open(`/invoice/USA?invoiceNumber=${id}`, "_blank");
    } else if (selectCountry === '33') {
      window.open(`/invoice/qatar?invoiceNumber=${id}`, "_blank");
    } else {
      toast.error('Invoices are currently unavailable for this country.')
    }
  };

  const getPaymentMethods = async () => {
    try {
      const data = await GET_SINGLE_MASTER('payment_method');
      if (data.code === 200 || data.code === '200') {
        const options = data?.data?.map((item: any) => ({
          id: item.id,
          name: item.name,
        }));
        setPaymentMethods(options);
      } else {
        toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  };

  const partialPaymentOnClick = () => {
    const outstandingAmount = invoiceDetailsData?.payment_details?.summary?.outstanding_amount || 0;
    reset({
      payment_amount: outstandingAmount,
      payment_method_id: '',
      payment_date: new Date().toISOString().split('T')[0],
      notes: ''
    });
    setOpenPaymentDialog(true);
    getPaymentMethods();
  };

  const getExcelData = async () => {
    try {
      const dataToExport = searchTerm ? filteredInvoiceDetails : invoiceDetailsData?.invoice_details;
      const stockReportList = dataToExport?.map((value: any) => ({
        ...(creationType
          ? { "packet #": value?.stock_id }
          : { "stock #": value?.stock_id }),
        "available": value?.status,
        "shape": value?.shape,
        "quantity": value?.quantity,
        "weight": value?.weight,
        "color": value?.color,
        "color intensity": value?.color_intensity,
        "clarity": value?.clarity,
        "video": value?.video,
        "image": value?.image,
        "certificate": value?.certificate,
        "lab": value?.lab_name,
        "report": value?.report,
        "polish": value?.polish,
        "symmetry": value?.symmetry,
        "measurement Length": value?.measurement_length,
        "measurement width": value?.measurement_width,
        "measurement depth": value?.measurement_depth,
        "table %": value?.table_value,
        "depth %": value?.depth_value,
        "ratio": value?.ratio,
        "fluorescence": value?.fluorescence,
        "local location": value?.local_location,
        "user comment": value?.user_comments,
        "admin comment": value?.admin_comments,
      }));
      if (stockReportList.length === 0) {
        toast?.error('No data available to export')
      } else {
        const worksheet = XLSX.utils.json_to_sheet(stockReportList);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Memo List');
        const filename = searchTerm ? `InvoiceStocks_Filtered_${searchTerm}.xlsx` : 'InvoiceStocks.xlsx';
        XLSX.writeFile(workbook, filename);
      }
    }
    catch (e: any) {
      toast?.error(e?.data?.message || appErrors?.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  const restoreStockApi = async (stocksToRestore?: any[]) => {
    if (restoreLoading) return;
    setRestoreLoading(true);
    const dataToRestore = stocksToRestore || restoreStockData;
    const formattedSelectedRows = dataToRestore.map((row: any) => {
      const base = {
        stock_id: row.stock,
        stock_type: row.stock_type,
      };
      if (row.stock_type === "packet") {
        return {
          ...base,
          quantity: row.restore_quantity,
          weight: row.restore_weight,
        };
      }

      return base;
    });
    const payload: any = {
      'stock_list': formattedSelectedRows
    };
    try {
      const data = await RESTORE_INVOICE(invoiceDetailsData?.id, payload)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        getInvoiceDetailsApi()
        setSelectedRows([])
        setOpenRestoreDialog(false)
        setRestoreStockData([])
        toast.success('Stock restored successfully')
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    } finally {
      setRestoreLoading(false);
    }
  }

  const handleRestoreClick = () => {
    const hasPacketOrDiamond = selectedRows.some((row: any) =>
      row.stock_type === "packet" || row.stock_type === "diamond"
    );
    if (!hasPacketOrDiamond) {
      toast.error('Please select at least one packet or diamond stock to restore');

      return;
    }
    const packetDiamondStocks = selectedRows.filter((row: any) =>
      row.stock_type === "packet" || row.stock_type === "diamond"
    );
    const hasPacketStock = packetDiamondStocks.some((row: any) => row.stock_type === "packet");
    if (hasPacketStock) {
      const initialRestoreData = packetDiamondStocks.map((row: any) => ({
        ...row,
        restore_quantity: row.quantity || 0,
        restore_weight: row.weight || 0
      }));
      setRestoreStockData(initialRestoreData);
      setOpenRestoreDialog(true);
    } else {
      const diamondStocks = packetDiamondStocks.map((row: any) => ({
        ...row,
        restore_quantity: row.quantity,
        restore_weight: row.weight
      }));
      restoreStockApi(diamondStocks);
    }
  }

  const handleRestoreFieldChange = (stockId: number, field: 'restore_quantity' | 'restore_weight', value: string) => {
    setRestoreStockData((prevData) =>
      prevData.map((item) =>
        item.stock_id === stockId ? { ...item, [field]: value } : item
      )
    );
  };

  const handleWalletChange = (checked: boolean) => {
    setUseWallet(checked);
    const outstandingAmount = invoiceDetailsData?.payment_details?.summary?.outstanding_amount || 0;

    if (checked) {
      const walletBalance = invoiceDetailsData?.customer_details?.wallet_balance || 0;

      if (walletBalance >= outstandingAmount) {
        setValue('payment_amount', 0);
      } else {
        const remainingAmount = outstandingAmount - walletBalance;
        setValue('payment_amount', remainingAmount);
      }
    } else {
      setValue('payment_amount', outstandingAmount);
    }
  };

  const handleRestoreConfirm = () => {
    const hasInvalidData = restoreStockData.some((item: any) => {
      if (item.stock_type === "packet") {
        const restoreQty = Number(item.restore_quantity);
        const restoreWeight = Number(item.restore_weight);
        const originalQty = Number(item.quantity);
        const originalWeight = Number(item.weight);
        if (restoreQty > originalQty) {
          toast.error(`Quantity for stock ${item.stock_id} cannot exceed ${originalQty}`);

          return true;
        }
        if (restoreWeight > originalWeight) {
          toast.error(`Weight for stock ${item.stock_id} cannot exceed ${originalWeight}`);

          return true;
        }
        if (restoreWeight <= 0) {
          toast.error(`Weight for stock ${item.stock_id} must be greater than 0`);

          return true;
        }
      }

      return false;
    });
    if (!hasInvalidData) {
      restoreStockApi();
    }
  }

  const addInvoiceApi = async (formData: any) => {
    if (loading) return;
    setLoading(true);
    const payload = {
      "payment_amount": formData?.payment_amount,
      ...(formData?.payment_method_id && { "payment_method_id": formData?.payment_method_id }),
      "payment_date": formData?.payment_date,
      "notes": formData?.notes,
      "proof": formData?.proof,
      "use_wallet": useWallet,
    };
    try {
      const response = await ADD_PAYMENT(invoiceDetailsData?.id, payload);
      if (response.code === DEFAULT_STATUS_CODE_SUCCESS) {
        toast?.success(response?.message || 'Payment added successfully');
        setOpenPaymentDialog(false);
        reset();
        setUseWallet(false);
        await getInvoiceDetailsApi();
      } else {
        toast.error(response?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const getStockDropDownForPopup = async (companyId: any) => {
    if (companyId !== undefined) {
      try {
        const data = await STOCK_DROP_DOWN_LIST_MEMO(companyId);
        if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
          setAllStockData(data?.data || []);
        } else {
          toast.error(data?.message);
        }
      } catch (e: any) {
        toast.error(e?.data?.message);
      }
    }
  };

  const getPacketDropDownForPopup = async (companyId: any) => {
    if (companyId !== undefined) {
      try {
        const data = await PACKET_DROP_DOWN(companyId, 1);
        if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
          const result = data?.data?.filter((t: any) => t?.available_status_per > 0 && t?.status !== 'sold');
          setAllPacketData(result);
        } else {
          toast.error(data?.message);
        }
      } catch (e: any) {
        toast.error(e?.data?.message);
      }
    }
  };

  const handleAddStockToInvoice = async (data: any) => {
    if (addStockLoading) return;
    setAddStockLoading(true);
    try {
      const payload = {
        company_id: data.company_id,
        stock_list: data.stock_list
      };
      const response = await ADD_STOCK_TO_INVOICE(invoiceDetailsData?.id, payload);
      if (response.code === DEFAULT_STATUS_CODE_SUCCESS) {
        toast.success('Stocks added to invoice successfully');
        setStockPopUp(false);
        await getInvoiceDetailsApi();
      } else {
        toast.error(response?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || 'Failed to add stocks');
    } finally {
      setAddStockLoading(false);
    }
  };

  const handleDeleteClick = () => {
    if (selectedRows.length === 0) {
      toast.error('Please select at least one stock to delete');

      return;
    }
    const hasPacketStock = selectedRows.some((row: any) => row.stock_type === "packet");
    if (hasPacketStock) {
      const initialDeleteData = selectedRows.map((row: any) => ({
        ...row,
        delete_quantity: row.quantity || 0,
        delete_weight: row.weight || 0
      }));
      setDeleteStockData(initialDeleteData);
      setDeleteDialogOpen(true);
    } else {
      const diamondStocks = selectedRows.map((row: any) => ({
        ...row,
        delete_quantity: row.quantity || 0,
        delete_weight: row.weight || 0
      }));
      setDeleteStockData(diamondStocks);
      setShowModel(true);
    }
  };

  const handleDeleteFieldChange = (stockId: number, field: 'delete_quantity' | 'delete_weight', value: string) => {
    setDeleteStockData((prevData) =>
      prevData.map((item) =>
        item.stock_id === stockId ? { ...item, [field]: value } : item
      )
    );
  };

  const handleDeleteSubmit = () => {
    const hasInvalidData = deleteStockData.some((item: any) => {
      if (item.stock_type === "packet") {
        const deleteQty = Number(item.delete_quantity);
        const deleteWeight = Number(item.delete_weight);
        const originalQty = Number(item.quantity);
        const originalWeight = Number(item.weight);
        if (deleteQty > originalQty) {
          toast.error(`Quantity for stock ${item.stock_id} cannot exceed ${originalQty}`);

          return true;
        }
        if (deleteWeight > originalWeight) {
          toast.error(`Weight for stock ${item.stock_id} cannot exceed ${originalWeight}`);

          return true;
        }
        if (deleteWeight <= 0) {
          toast.error(`Weight for stock ${item.stock_id} must be greater than 0`);

          return true;
        }
      }

      return false;
    });
    if (!hasInvalidData) {
      handleDeleteInvoice();
    }
  };

  const handleDeleteInvoice = async () => {
    if (deleteLoading) return;
    setDeleteLoading(true);
    const dataToDelete = deleteStockData.length > 0 ? deleteStockData : selectedRows;
    const formattedStocks = dataToDelete.map((row: any) => {
      const base = {
        stock_id: row.id,
        stock_type: row.stock_type,
        rate: parseInt(row.stock_price),
      };
      if (row.stock_type === "packet") {
        return {
          ...base,
          quantity: row.delete_quantity || row.quantity,
          weight: row.delete_weight || row.weight,
        };
      }

      return {
        ...base,
        weight: Number(row.weight),
      };
    });
    const payload = {
      stock_list: formattedStocks
    };
    try {
      const data = await DELETE_STOCK_INVOICE(invoiceDetailsData?.id, payload);
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        toast.success(data?.message)
        setShowModel(false)
        setDeleteDialogOpen(false)
        setDeleteStockData([])
        setSelectedRows([])
        await getInvoiceDetailsApi()
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setDeleteLoading(false);
    }
  }

  const handleEditClick = (row: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const rowKey = `${row.id}`;
    setEditingRows(prev => ({
      ...prev,
      [rowKey]: true
    }));
    if (!editedPrices[rowKey]) {
      setEditedPrices(prev => ({
        ...prev,
        [rowKey]: {
          id: row.id,
          stock_id: row.stock_id,
          stock_type: row.stock_type,
          new_price: row.stock_price,
          quantity: row.quantity,
          weight: row.weight
        }
      }));
    }
  };

  const handleCancelEdit = (row: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const rowKey = `${row.id}`;
    setEditingRows(prev => {
      const newState = { ...prev };
      delete newState[rowKey];

      return newState;
    });
    setEditedPrices(prev => {
      const newState = { ...prev };
      delete newState[rowKey];

      return newState;
    });
  };

  const handlePriceChange = (row: any, newPrice: string) => {
    const rowKey = `${row.id}`;
    const priceValue = newPrice === '' ? '' : parseFloat(newPrice);
    setEditedPrices(prev => ({
      ...prev,
      [rowKey]: {
        id: row.id,
        stock_id: row.stock_id,
        stock_type: row.stock_type,
        new_price: priceValue,
        quantity: row.quantity,
        weight: row.weight
      }
    }));
    setEditingTotalPrice(prev => {
      const newState = { ...prev };
      delete newState[rowKey];

      return newState;
    });
    setEditedTotalPrices(prev => {
      const newState = { ...prev };
      delete newState[rowKey];

      return newState;
    });
  };

  const handleEditTotalPriceClick = (row: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const rowKey = `${row.id}`;
    setEditingRows(prev => {
      const newState = { ...prev };
      delete newState[rowKey];

      return newState;
    });
    setEditingTotalPrice(prev => ({
      ...prev,
      [rowKey]: true
    }));
    if (!editedTotalPrices[rowKey]) {
      const currentTotal = editedPrices[rowKey]?.new_price
        ? (editedPrices[rowKey].new_price * row.weight).toFixed(2)
        : (row.stock_price * row.weight).toFixed(2);
      setEditedTotalPrices(prev => ({
        ...prev,
        [rowKey]: {
          id: row.id,
          stock_id: row.stock_id,
          stock_type: row.stock_type,
          total_price: currentTotal,
          quantity: row.quantity,
          weight: row.weight
        }
      }));
    }
  };

  const handleCancelTotalPriceEdit = (row: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const rowKey = `${row.id}`;
    setEditingTotalPrice(prev => {
      const newState = { ...prev };
      delete newState[rowKey];

      return newState;
    });
    setEditedTotalPrices(prev => {
      const newState = { ...prev };
      delete newState[rowKey];

      return newState;
    });
    setEditedPrices(prev => {
      const newState = { ...prev };
      delete newState[rowKey];

      return newState;
    });
  };

  const handleTotalPriceInputChange = (row: any, newTotalPrice: string) => {
    const rowKey = `${row.id}`;
    const totalPriceValue = newTotalPrice === '' ? '' : parseFloat(newTotalPrice);
    let calculatedPricePerCarat: any = '';
    if (totalPriceValue !== '' && row.weight > 0) {
      const rawPricePerCarat = totalPriceValue / row.weight;
      calculatedPricePerCarat = Math.round(rawPricePerCarat * 10000) / 10000;
    }

    setEditedTotalPrices(prev => ({
      ...prev,
      [rowKey]: {
        id: row.id,
        stock_id: row.stock_id,
        stock_type: row.stock_type,
        total_price: totalPriceValue,
        quantity: row.quantity,
        weight: row.weight
      }
    }));

    if (calculatedPricePerCarat !== '') {
      setEditedPrices(prev => ({
        ...prev,
        [rowKey]: {
          id: row.id,
          stock_id: row.stock_id,
          stock_type: row.stock_type,
          new_price: calculatedPricePerCarat,
          quantity: row.quantity,
          weight: row.weight
        }
      }));
    }
  };

  const handleSaveAllChanges = async () => {
    if (savePriceLoading) return;
    const changedPrices = Object.values(editedPrices);
    if (changedPrices.length === 0) {
      toast.error('No changes to save');

      return;
    }
    const hasInvalidPrice = changedPrices.some((item: any) => {
      return item.new_price === '' || item.new_price === null || item.new_price === undefined || item.new_price < 0;
    });
    if (hasInvalidPrice) {
      toast.error('Please enter valid prices for all edited items');

      return;
    }
    setSavePriceLoading(true);
    const mapped = changedPrices.map((item: any) => ({
      stock_id: item.id,
      stock_type: item.stock_type,
      rate: item.new_price,
      quantity: item.quantity,
      weight: item.weight,
    }));
    const payload = {
      stock_price_updates: mapped
    };
    try {
      const response = await UPDATE_INVOICE_STOCK_PRICES(invoiceDetailsData?.id, payload);
      if (response.code === DEFAULT_STATUS_CODE_SUCCESS) {
        toast.success('Prices updated successfully');
        setEditingRows({});
        setEditedPrices({});
        setEditingTotalPrice({});
        setEditedTotalPrices({});
        await getInvoiceDetailsApi();
      } else {
        toast.error(response?.message || 'Failed to update prices');
      }
    } catch (e: any) {
      toast.error(e?.data?.message || 'Failed to update prices');
    } finally {
      setSavePriceLoading(false);
    }
  };

  const handleEditDescriptionClick = (row: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const rowKey = `${row.id}`;
    setEditingDescriptions(prev => ({
      ...prev,
      [rowKey]: true
    }));
    if (!editedDescriptions[rowKey]) {
      // Generate default description if none exists
      let defaultDescription = row?.description;

      if (!defaultDescription) {
        // Build measurement string
        const measurements = [
          row?.measurement_depth,
          row?.measurement_width,
          row?.measurement_length
        ].filter(m => m != null && m !== '');

        const measurementStr = measurements.length > 0
          ? measurements.join('x') + 'mm'
          : '';

        // Build full description
        const parts = [
          measurementStr,
          row?.shape,
          row?.color,
          row?.clarity
        ].filter(p => p != null && p !== '');

        defaultDescription = parts.join(' ').trim();
      }

      setEditedDescriptions(prev => ({
        ...prev,
        [rowKey]: defaultDescription || ''
      }));
    }
  };

  const handleCancelDescriptionEdit = (row: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const rowKey = `${row.id}`;
    setEditingDescriptions(prev => {
      const newState = { ...prev };
      delete newState[rowKey];

      return newState;
    });
    setEditedDescriptions(prev => {
      const newState = { ...prev };
      delete newState[rowKey];

      return newState;
    });
  };

  const handleDescriptionInputChange = (row: any, newDescription: string) => {
    const rowKey = `${row.id}`;
    setEditedDescriptions(prev => ({
      ...prev,
      [rowKey]: newDescription
    }));
  };

  const handleSaveDescription = async (row: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const rowKey = `${row.id}`;
    const newDescription = editedDescriptions[rowKey];

    const payload = {
      description: newDescription
    };

    try {
      const response = await UPDATE_INVOICE_DESCRIPTION(row.id, payload);
      if (response.code === DEFAULT_STATUS_CODE_SUCCESS) {
        toast.success('Description updated successfully');

        // Reset editing state
        setEditingDescriptions(prev => {
          const newState = { ...prev };
          delete newState[rowKey];

          return newState;
        });
        setEditedDescriptions(prev => {
          const newState = { ...prev };
          delete newState[rowKey];

          return newState;
        });

        // Refresh the data
        await getInvoiceDetailsApi();
      } else {
        toast.error(response?.message || 'Failed to update description');
      }
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to update description');
    }
  };

  // ---- useEffect ---- //s
  useEffect(() => {
    if (id) {
      getInvoiceDetailsApi()
      getCountryList()
    }
  }, [id, getInvoiceDetailsApi])

  useEffect(() => {
    if (countryAllData.length > 0) {
      setSelectCountry(countryAllData[0]?.id);
    }
  }, [countryAllData]);

  useEffect(() => {
    if (userDetails?.company_id === "16") {
      setSelectCountry('3')
    } else if (userDetails?.company_id === "3") {
      setSelectCountry('12')
    }
  }, [userDetails])

  useEffect(() => {
    if (stockPopUp && invoiceDetailsData?.company_id) {
      getStockDropDownForPopup(invoiceDetailsData?.company_id);
      getPacketDropDownForPopup(invoiceDetailsData?.company_id);
    }
  }, [stockPopUp, invoiceDetailsData?.company_id])

  useEffect(() => {
    if (useWallet) {
      clearErrors('payment_method_id');
      clearErrors('payment_amount');
    }
  }, [useWallet, clearErrors])

  return (
    <>
      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

        <Box sx={{ display: 'flex', alignItems: 'center', pl: 4, pr: 2 }}>
          <BackArrow size='md' />
          <h2 style={{ marginTop: 10, marginBottom: 10 }}>Back to Invoices</h2>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {!userDetails?.company_id && (
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel id="country-select-label">Select Country</InputLabel>
              <Select
                labelId="country-select-label"
                id="country-select"
                value={selectCountry}
                label="Select Country"
                disabled={userDetails?.company_id}
                onChange={(e: any) => setSelectCountry(e?.target?.value)}
              >
                {countryAllData?.map((t: any) => (
                  <MenuItem key={t?.id} value={t?.id}>
                    {t?.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
          <Button
            variant="contained"
            startIcon={<Icon icon="tabler:printer" />}
            onClick={invoicePrintOnClick}
            sx={{
              textTransform: 'none',
              boxShadow: 2
            }}
          >
            Print Invoice
          </Button>
        </Box>
      </Box>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card sx={{
            boxShadow: `0 2px 10px 0 ${theme.palette.mode === 'dark' ? 'rgba(20, 21, 33, 0.18)' : 'rgba(76, 78, 100, 0.12)'}`,
            borderRadius: 2
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Box sx={{ display: 'flex' }}>
                  <Typography variant="h5" sx={{ fontWeight: 600, color: 'primary.main', mb: 0.5 }}>
                    Invoice #{invoiceDetailsData?.invoice_number}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 4 }}>
                    <Icon icon="material-symbols:calendar-month" style={{ fontSize: '18px', color: 'text.secondary' }} />
                    <Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                      {moment(invoiceDetailsData?.created_at).format('MMMM D, YYYY')}
                    </Typography>
                  </Box>
                </Box>
                <Chip
                  label={invoiceDetailsData?.payment_status?.replace('_', ' ').toUpperCase()}
                  color={
                    invoiceDetailsData?.payment_status === 'paid' ? 'success' :
                      invoiceDetailsData?.payment_status === 'partially_paid' ? 'warning' : 'error'
                  }
                  sx={{ textTransform: 'capitalize' }}
                />
              </Box>
              <Grid container spacing={4}>
                <Grid item xs={12} md={4}>
                  <Card variant="outlined" sx={{ p: 3, height: '100%' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                      <Typography variant="h6">
                        {invoiceDetailsData?.company_details?.company_name}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Typography variant="body2">
                        <strong>Contact:</strong> {invoiceDetailsData?.company_details?.contact_person}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Phone:</strong> {invoiceDetailsData?.company_details?.company_phone}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Email:</strong> {invoiceDetailsData?.company_details?.company_email}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Address:</strong> {invoiceDetailsData?.company_details?.company_address}
                      </Typography>
                    </Box>
                  </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Card variant="outlined" sx={{ p: 3, height: '100%' }}>
                    <Typography variant="h6" sx={{ mb: 3 }}>Customer Information</Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Typography variant="body2">
                        <strong>Name:</strong> {invoiceDetailsData?.customer_details?.customer_name}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Contact:</strong> {invoiceDetailsData?.customer_details?.contact_person}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Email:</strong> {invoiceDetailsData?.customer_details?.contact_email}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Phone:</strong> {invoiceDetailsData?.customer_details?.contact_phone}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Address:</strong> {invoiceDetailsData?.customer_details?.address}, {' '}
                        {invoiceDetailsData?.customer_details?.city}, {invoiceDetailsData?.customer_details?.state}, {' '}
                        {invoiceDetailsData?.customer_details?.country}
                      </Typography>
                    </Box>
                  </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Card variant="outlined" sx={{ p: 3, height: '100%' }}>
                    <Typography variant="h6" sx={{ mb: 3 }}>Invoice Details</Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {invoiceDetailsData?.contact && (
                        <Box>
                          <Typography variant="body2" color="text.secondary">Contact Person</Typography>
                          <Typography variant="body1">{invoiceDetailsData?.contact}</Typography>
                        </Box>
                      )}
                      {invoiceDetailsData?.salesperson && (
                        <Box>
                          <Typography variant="body2" color="text.secondary">Sales Person</Typography>
                          <Typography variant="body1">{invoiceDetailsData?.salesperson}</Typography>
                        </Box>
                      )}
                      {invoiceDetailsData?.report_date && (
                        <Box>
                          <Typography variant="body2" color="text.secondary">Report Date</Typography>
                          <Typography variant="body1">
                            {moment(invoiceDetailsData?.report_date).format('MMMM D, YYYY')}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Card>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <CardHeader title="Invoice Items" />
              <Box sx={{ pr: 4, display: 'flex', alignItems: 'center', gap: 3 }}>
                {(invoiceDetailsData?.payment_status === PAYMENT_STATUS?.UNPAID ||
                  invoiceDetailsData?.payment_status === PAYMENT_STATUS?.PARTIALLY_PAID) && (
                    <>
                      <Button
                        variant="contained"
                        color="primary"
                        startIcon={<Icon icon="mdi:diamond-stone" />}
                        onClick={() => setStockPopUp(true)}
                        sx={{
                          textTransform: 'none'
                        }}
                      >
                        Add Stock
                      </Button>
                      {selectedRows?.length > 0 && (packetStocks?.length > 0 || diamondStocks?.length > 1) && (
                        <Button
                          variant="contained"
                          color="error"
                          startIcon={<Icon icon="material-symbols:delete" />}
                          onClick={handleDeleteClick}
                          sx={{
                            textTransform: 'none'
                          }}
                        >
                          Delete Stock
                        </Button>
                      )
                      }
                    </>
                  )}
                {Object.keys(editedPrices).length > 0 && (
                  <Button
                    variant="contained"
                    color="success"
                    startIcon={savePriceLoading ? <Icon icon="eos-icons:loading" /> : <Icon icon="material-symbols:save" />}
                    onClick={handleSaveAllChanges}
                    disabled={savePriceLoading}
                    sx={{
                      textTransform: 'none'
                    }}
                  >
                    {savePriceLoading ? 'Saving...' : `Save Changes (${Object.keys(editedPrices).length})`}
                  </Button>
                )}
                {(invoiceDetailsData?.payment_status === PAYMENT_STATUS?.UNPAID ||
                  invoiceDetailsData?.payment_status === PAYMENT_STATUS?.PARTIALLY_PAID) && (
                    <Button
                      variant="contained"
                      startIcon={<Icon icon="material-symbols:payments-outline" />}
                      onClick={partialPaymentOnClick}
                      sx={{
                        textTransform: 'none'
                      }}
                    >
                      Add Payment
                    </Button>
                  )}
                <Tooltip title="Export to Excel" arrow>
                  <IconButton onClick={getExcelData} size="small" sx={{ p: 1 }}>
                    <img
                      src="/excel.png"
                      alt="Export to Excel"
                      style={{ width: '24px', height: '24px' }}
                    />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
            <Divider />
            <Box sx={{ p: 3 }}>
              <TextField
                size="small"
                placeholder="Search by Stock ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <Icon
                      icon="material-symbols:search"
                      style={{
                        fontSize: '20px',
                        color: 'text.secondary',
                        marginRight: '8px'
                      }}
                    />
                  ),
                  endAdornment: searchTerm && (
                    <IconButton
                      size="small"
                      onClick={() => setSearchTerm('')}
                      sx={{ color: 'text.secondary' }}
                    >
                      <Icon icon="material-symbols:close" fontSize={20} />
                    </IconButton>
                  )
                }}
                sx={{
                  width: '100%',
                  maxWidth: 360,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              />
              {searchTerm && (
                <Typography
                  variant="body2"
                  sx={{ mt: 1, color: 'text.secondary' }}
                >
                  {filteredInvoiceDetails.length} of {invoiceDetailsData?.invoice_details?.length || 0} items shown
                </Typography>
              )}
            </Box>
            {filteredInvoiceDetails?.length === 0 && searchTerm ? (
              <Box sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 2,
                py: 8,
                bgcolor: 'grey.50',
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
                m: 3
              }}>
                <Icon
                  icon="material-symbols:search-off"
                  style={{ fontSize: '48px', color: '#ccc' }}
                />
                <Typography variant="h6" color="text.secondary">
                  No results found
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No items match your search for "{searchTerm}"
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setSearchTerm('')}
                  startIcon={<Icon icon="material-symbols:clear" />}
                >
                  Clear search
                </Button>
              </Box>
            ) : (
              <>
                {renderStockTable(diamondStocks, 'Diamond Stocks')}
                {renderStockTable(packetStocks, 'Packet Stocks')}
                {diamondStocks.length === 0 && packetStocks.length === 0 && !searchTerm && (
                  <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 2,
                    py: 8,
                    bgcolor: 'grey.50',
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    m: 3
                  }}>
                    <Icon
                      icon="material-symbols:inventory-2-outline"
                      style={{ fontSize: '48px', color: '#ccc' }}
                    />
                    <Typography variant="h6" color="text.secondary">
                      No stocks in this invoice
                    </Typography>
                  </Box>
                )}
              </>
            )}
            <Box sx={{ p: 4, bgcolor: 'grey.50' }}>
              <Grid container justifyContent="flex-end">
                <Grid item xs={12} md={3} lg={3}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Card variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Items Subtotal
                      </Typography>
                      <Typography variant="h6">
                        ${invoiceDetailsData?.total_item_price.toFixed(2)}
                      </Typography>
                    </Card>
                    {(invoiceDetailsData?.discount > 0 || invoiceDetailsData?.shipping_charge > 0) && (
                      <Card variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                          {invoiceDetailsData?.discount > 0 && (
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Typography variant="body2" color="text.secondary">Discount</Typography>
                              <Typography variant="body2">
                                -${invoiceDetailsData?.discount.toFixed(2)}
                              </Typography>
                            </Box>
                          )}
                          {invoiceDetailsData?.shipping_charge > 0 && (
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Typography variant="body2" color="text.secondary">Shipping</Typography>
                              <Typography variant="body2">
                                ${invoiceDetailsData?.shipping_charge.toFixed(2)}
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      </Card>
                    )}
                    {invoiceDetailsData?.tax_data?.length > 0 && (
                      <Card variant="outlined" sx={{ p: 2, bgcolor: 'background.paper' }}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          Taxes
                        </Typography>
                        {invoiceDetailsData?.tax_data.map((tax: any, index: number) => (
                          <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="body2">
                              {tax?.tax_name} ({tax?.tax_percentage}%)
                            </Typography>
                            <Typography variant="body2">
                              ${tax?.tax?.toFixed(2)}
                            </Typography>
                          </Box>
                        ))}
                      </Card>
                    )}
                    <Card variant="outlined"
                      sx={{
                        p: 2,
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText'
                      }}
                    >
                      <Typography variant="subtitle2" sx={{ color: 'inherit', opacity: 0.85 }} gutterBottom>
                        Total Amount
                      </Typography>
                      <Typography variant="h5" sx={{ color: 'inherit' }}>
                        ${invoiceDetailsData?.total_price.toFixed(2)}
                      </Typography>

                      {invoiceDetailsData?.is_round_off === "1" && (
                        <Box sx={{ mt: 1, pt: 1, borderTop: '1px solid rgba(255,255,255,0.2)' }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                            <Typography variant="caption" sx={{ color: 'inherit', opacity: 0.85 }}>
                              Subtotal:
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'inherit' }}>
                              ${invoiceDetailsData?.round_off_base_total?.toFixed(2)}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="caption" sx={{ color: 'inherit', opacity: 0.85 }}>
                              Round-off:
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{
                                color: 'inherit',
                                fontWeight: 500
                              }}
                            >
                              {invoiceDetailsData?.round_off_amount >= 0 ? '+' : ''}${invoiceDetailsData?.round_off_amount?.toFixed(2)}
                            </Typography>
                          </Box>
                        </Box>
                      )}
                    </Card>
                    {selectedRows?.length > 0 &&
                      <Button
                        variant='contained'
                        color="secondary"
                        sx={{ m: 2 }}
                        onClick={handleRestoreClick}
                        disabled={restoreLoading}
                        startIcon={restoreLoading ? <Icon icon="eos-icons:loading" /> : null}
                      >
                        {restoreLoading ? 'Restoring...' : 'Restore'}
                      </Button>
                    }
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </Card>
        </Grid>
        <Grid container spacing={3} pl={3}>
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%' }}>
              <CardHeader
                title="Payment History"
                action={
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Payment Due Date: {moment(invoiceDetailsData?.payment_details?.summary?.payment_due_date).format('MMMM D, YYYY')}
                  </Typography>
                }
              />
              <Divider />
              <CardContent sx={{ p: 0 }}>
                <Box sx={{ p: 3, bgcolor: 'grey.50' }}>
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 3 }}>
                    <Card
                      sx={{
                        p: 2.5,
                        position: 'relative',
                        overflow: 'visible',
                        ':before': {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: 4,
                          bgcolor: 'primary.main',
                          borderRadius: '8px 8px 0 0'
                        }
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Icon icon="material-symbols:receipt" style={{ color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">
                          Total Invoice
                        </Typography>
                      </Box>
                      <Typography variant="h6" color="primary.main" sx={{ fontWeight: 600 }}>
                        ${invoiceDetailsData?.payment_details?.summary?.total_invoice_amount.toFixed(2)}
                      </Typography>
                    </Card>
                    <Card
                      sx={{
                        p: 2.5,
                        position: 'relative',
                        overflow: 'visible',
                        ':before': {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: 4,
                          bgcolor: 'success.main',
                          borderRadius: '8px 8px 0 0'
                        }
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Icon icon="material-symbols:check-circle" style={{ color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">
                          Amount Paid
                        </Typography>
                      </Box>
                      <Typography variant="h6" color="success.main" sx={{ fontWeight: 600 }}>
                        ${invoiceDetailsData?.payment_details?.summary?.total_paid_amount.toFixed(2)}
                      </Typography>
                    </Card>
                    <Card
                      sx={{
                        p: 2.5,
                        position: 'relative',
                        overflow: 'visible',
                        ':before': {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: 4,
                          bgcolor: 'error.main',
                          borderRadius: '8px 8px 0 0'
                        }
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Icon icon="material-symbols:schedule" style={{ color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">
                          Outstanding
                        </Typography>
                      </Box>
                      <Typography variant="h6" color="error.main" sx={{ fontWeight: 600 }}>
                        ${invoiceDetailsData?.payment_details?.summary?.outstanding_amount.toFixed(2)}
                      </Typography>
                    </Card>
                  </Box>
                </Box>
                {invoiceDetailsData?.payment_details?.payments?.length > 0 ? (
                  <Box
                    sx={{
                      maxHeight: 400,
                      overflowY: 'auto',
                      '&::-webkit-scrollbar': { width: 6 },
                      '&::-webkit-scrollbar-thumb': {
                        backgroundColor: 'grey.300',
                        borderRadius: 3
                      }
                    }}
                  >
                    {invoiceDetailsData?.payment_details?.payments.map((payment: any) => (
                      <Box
                        key={payment.id}
                        sx={{
                          position: 'relative',
                          p: 3,
                          '&:not(:last-child)': {
                            borderBottom: '1px dashed',
                            borderColor: 'divider'
                          },
                          '&::before': {
                            content: '""',
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            bottom: 0,
                            width: 4,
                            backgroundColor: 'success.main',
                            opacity: 0.2
                          },
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            bgcolor: 'action.hover',
                            '&::before': {
                              opacity: 0.4
                            }
                          }
                        }}
                      >
                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                          <Avatar
                            sx={{
                              width: 44,
                              height: 44,
                              bgcolor: 'success.soft',
                              color: 'success.main'
                            }}
                          >
                            <Icon icon="material-symbols:payments" fontSize="24px" />
                          </Avatar>
                          <Box sx={{ flex: 1 }}>
                            <Box
                              sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                mb: 0.5
                              }}
                            >
                              <Box>
                                <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                                  Payment via {payment?.paymentMethodMaster?.name}
                                </Typography>
                                <Typography
                                  variant="h6"
                                  sx={{
                                    color: 'success.main',
                                    fontWeight: 600,
                                    fontSize: '1.1rem'
                                  }}
                                >
                                  +${payment?.payment_amount.toFixed(2)}
                                </Typography>
                              </Box>
                              {/* <Chip
                                size="small"
                                label={moment(payment?.payment_date).fromNow()}
                                sx={{
                                  bgcolor: 'success.soft',
                                  color: 'success.main',
                                  fontSize: '0.75rem',
                                  height: 24
                                }}
                              /> */}
                            </Box>
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 2,
                                mt: 1,
                                flexWrap: 'wrap'
                              }}
                            >
                              <Typography
                                variant="caption"
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 0.5,
                                  color: 'text.secondary'
                                }}
                              >
                                <Icon icon="mdi:calendar" fontSize="16px" />
                                {moment(payment?.payment_date).format('MMM D, YYYY h:mm A')}
                              </Typography>
                              {payment?.notes && (
                                <Typography
                                  variant="caption"
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 0.5,
                                    color: 'text.secondary'
                                  }}
                                >
                                  <Icon icon="mdi:note-text" fontSize="16px" />
                                  {payment?.notes}
                                </Typography>
                              )}
                              {payment?.payment_proof && (
                                <Button
                                  size="small"
                                  variant="outlined"
                                  startIcon={<Icon icon="mdi:file-image" fontSize="16px" />}
                                  onClick={() => window.open(`${IMG_ENDPOINT}${payment?.payment_proof}`, '_blank')}
                                  sx={{
                                    textTransform: 'none',
                                    fontSize: '0.75rem',
                                    py: 0.25,
                                    ml: 2,
                                    borderRadius: 1,
                                    borderColor: 'primary.main',
                                    color: 'primary.main',
                                    '&:hover': {
                                      borderColor: 'primary.dark',
                                      bgcolor: 'primary.lighter'
                                    }
                                  }}
                                >
                                  Proof
                                </Button>
                              )}
                            </Box>
                          </Box>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Box sx={{ textAlign: 'center', py: 6 }}>
                    <Icon
                      icon="material-symbols:payments-off"
                      style={{ fontSize: '48px', color: 'text.secondary', marginBottom: '16px' }}
                    />
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      No Payments Yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Payment records will appear here once payments are made
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%' }}>
              <CardHeader title="Activity Log" />
              <Divider />
              <CardContent sx={{ p: 0 }}>
                {invoiceDetailsData?.logs?.length > 0 ? (
                  <Box
                    sx={{
                      maxHeight: 500,
                      overflowY: 'auto',
                      '&::-webkit-scrollbar': { width: 6 },
                      '&::-webkit-scrollbar-thumb': {
                        backgroundColor: 'grey.300',
                        borderRadius: 3
                      }
                    }}
                  >
                    {invoiceDetailsData?.logs.map((log: any, index: number) => {
                      const isPayment = log.description.includes('payment');
                      const isCreation = log.description.includes('created');
                      const isStatusChange = log.action_type === 'status_change';
                      const getActionColor = () => {
                        if (isPayment) return 'success.main';
                        if (isCreation) return 'primary.main';
                        if (isStatusChange) return 'warning.main';

                        return 'grey.500';
                      };
                      const getIcon = () => {
                        if (isPayment) return 'material-symbols:payments';
                        if (isCreation) return 'material-symbols:add-circle';
                        if (isStatusChange) return 'material-symbols:update';

                        return 'material-symbols:receipt-long';
                      };

                      return (
                        <Box
                          key={log.id}
                          sx={{
                            position: 'relative',
                            p: 3,
                            '&:not(:last-child)': {
                              borderBottom: '1px dashed',
                              borderColor: 'divider'
                            },
                            '&::before': {
                              content: '""',
                              position: 'absolute',
                              left: 0,
                              top: 0,
                              bottom: 0,
                              width: 4,
                              backgroundColor: getActionColor(),
                              opacity: 0.2
                            },
                            transition: 'all 0.2s ease',
                            '&:hover': {
                              bgcolor: 'action.hover',
                              '&::before': {
                                opacity: 0.4
                              }
                            }
                          }}
                        >
                          <Box sx={{ display: 'flex', gap: 2 }}>
                            <Avatar
                              sx={{
                                width: 44,
                                height: 44,
                                bgcolor: `${getActionColor()}15`,
                                color: getActionColor(),
                                transition: 'all 0.2s ease',
                                '& .MuiSvgIcon-root': {
                                  fontSize: '1.5rem'
                                }
                              }}
                            >
                              <Icon icon={getIcon()} fontSize="24px" />
                            </Avatar>
                            <Box sx={{ flex: 1 }}>
                              <Box sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                mb: 0.5
                              }}>
                                <Typography
                                  sx={{
                                    fontSize: '0.9rem',
                                    fontWeight: 500,
                                    color: 'text.primary',
                                    lineHeight: 1.4
                                  }}
                                >
                                  {log.description}
                                </Typography>
                                <Chip
                                  size="small"
                                  label={moment(log.change_at).fromNow()}
                                  sx={{
                                    bgcolor: 'grey.100',
                                    fontSize: '0.75rem',
                                    height: 24
                                  }}
                                />
                              </Box>
                              <Box sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1
                              }}>
                                <Typography
                                  variant="caption"
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 0.5,
                                    color: 'text.secondary'
                                  }}
                                >
                                  <Icon icon="mdi:user" fontSize="16px" />
                                  {log.change_by}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 0.5,
                                    color: 'text.secondary'
                                  }}
                                >
                                  <Icon icon="mdi:clock-outline" fontSize="16px" />
                                  {moment(log.change_at).format('MMM D, YYYY h:mm A')}
                                </Typography>
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                ) : (
                  <Box sx={{ textAlign: 'center', py: 6 }}>
                    <Icon
                      icon="material-symbols:history-off"
                      style={{ fontSize: '48px', color: 'text.secondary', marginBottom: '16px' }}
                    />
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      No Activity Yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Activity logs will appear here when changes are made
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Grid>
      <Dialog
        open={openRestoreDialog}
        onClose={() => {
          setOpenRestoreDialog(false);
          setRestoreStockData([]);
        }}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            overflow: 'hidden',
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            bgcolor: 'warning.lighter',
            color: 'warning.darker',
            borderBottom: '1px solid',
            borderColor: 'lightgray',
          }}
        >
          <Icon icon="material-symbols:restore" style={{ fontSize: '24px' }} />
          Restore Stock from Invoice
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          {restoreStockData.length > 0 ? (
            <>
              <Typography variant="body1" sx={{ mb: 3, color: 'text.secondary' }}>
                Please specify the weight and quantity to restore for each packet stock:
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {restoreStockData.map((item: any) => (
                  <Card
                    key={item.stock_id}
                    variant="outlined"
                    sx={{
                      p: 2,
                      bgcolor: 'grey.50',
                      border: '1px solid',
                      borderColor: 'lightgray',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Chip
                        label={item.stock_type}
                        color={item.stock_type === 'packet' ? 'secondary' : 'primary'}
                        size="small"
                        sx={{ textTransform: 'capitalize', fontWeight: 600 }}
                      />
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                        Stock ID: {item.stock_id}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Original - Qty: {item.quantity}, Weight: {item.weight}
                      </Typography>
                    </Box>
                    {item.stock_type === "packet" && (
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Restore Quantity"
                            type="number"
                            value={item.restore_quantity}
                            onChange={(e) =>
                              handleRestoreFieldChange(item.stock_id, 'restore_quantity', e.target.value)
                            }
                            inputProps={{ min: 0, max: item.quantity, step: 1 }}
                            helperText={`Max: ${item.quantity}`}
                          />
                        </Grid>
                        <Grid item xs={6}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Restore Weight"
                            type="number"
                            value={item.restore_weight}
                            onChange={(e) =>
                              handleRestoreFieldChange(item.stock_id, 'restore_weight', e.target.value)
                            }
                            inputProps={{ min: 0, max: item.weight, step: 0.01 }}
                            helperText={`Max: ${item.weight}`}
                          />
                        </Grid>
                      </Grid>
                    )}
                  </Card>
                ))}
              </Box>
            </>
          ) : (
            <>
              <Typography variant="body1" sx={{ mb: 2 }}>
                Are you sure you want to restore {selectedRows?.length} selected stock{selectedRows?.length > 1 ? 's' : ''} from invoice?
              </Typography>
              <Typography variant="body2" color="text.secondary">
                This action will restore the selected items back to available inventory.
              </Typography>
            </>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, bgcolor: 'grey.50', borderTop: '1px solid', borderColor: 'lightgray' }}>
          <Button
            onClick={() => {
              setOpenRestoreDialog(false);
              setRestoreStockData([]);
            }}
            disabled={restoreLoading}
            sx={{
              borderRadius: 2,
              textTransform: 'none'
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleRestoreConfirm}
            variant="contained"
            disabled={restoreLoading}
            startIcon={restoreLoading ? <Icon icon="eos-icons:loading" /> : <Icon icon="material-symbols:restore" />}
            sx={{
              borderRadius: 2,
              textTransform: 'none'
            }}
          >
            {restoreLoading ? 'Restoring...' : 'Confirm Restore'}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={openPaymentDialog}
        onClose={() => {
          setOpenPaymentDialog(false)
          reset()
          setUseWallet(false)
        }}
        maxWidth="xs"
        fullWidth
      >
        <form onSubmit={handleSubmit(addInvoiceApi)}>
          <DialogTitle>Add Payment</DialogTitle>
          <DialogContent>
            <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <InputControlField
                label="Payment Amount*"
                fieldName="payment_amount"
                type="number"
                control={control}
                errors={errors}
                roundOff={true}
              />
              <AutocompleteControlField
                label={(paymentAmount ?? 0) > 0 ? "Payment Method*" : "Payment Method"}
                fieldName="payment_method_id"
                control={control}
                errors={errors}
                options={paymentMethods.map(method => ({
                  label: method.name,
                  value: method.id
                }))}
              />
              <DateControlField
                label="Payment Date*"
                fieldName="payment_date"
                control={control}
                errors={errors}
                allowPast={true}
              />
              <InputControlField
                label="Notes"
                fieldName="notes"
                control={control}
                errors={errors}
                multiline={true}
                checkEValidation={false}
              />

              <FileUploadControlField
                label="Proof"
                fieldName="proof"
                control={control}
                errors={errors}
                accept="image/*,application/pdf"
                required={false}
                disabled={loading}
              />

              {invoiceDetailsData?.customer_details?.wallet_balance !== null &&
                invoiceDetailsData?.customer_details?.wallet_balance !== undefined && (
                  <Card
                    variant="outlined"
                    sx={{
                      p: 2,
                      bgcolor: 'primary.lighter',
                      borderColor: 'primary.main',
                      borderWidth: 2
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Icon icon="material-symbols:wallet" style={{ fontSize: '24px', color: 'primary.main' }} />
                      <Typography variant="subtitle2" color="text.secondary">
                        Available Wallet Balance
                      </Typography>
                    </Box>
                    <Typography variant="h5" color="primary.main" sx={{ fontWeight: 600 }}>
                      ${invoiceDetailsData?.customer_details?.wallet_balance?.toFixed(2)}
                    </Typography>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={useWallet}
                          onChange={(e) => handleWalletChange(e.target.checked)}
                          size="small"
                          sx={{ mt: 1 }}
                        />
                      }
                      label="Use Wallet for Payment"
                      sx={{ mt: 1 }}
                    />
                  </Card>
                )}
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button
              onClick={() => {
                setOpenPaymentDialog(false)
                reset()
                setUseWallet(false)
              }}
              sx={{
                borderRadius: 2,
                textTransform: 'none'
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              startIcon={loading ? <Icon icon="eos-icons:loading" /> : <Icon icon="material-symbols:payments" />}
              disabled={loading}
              sx={{
                textTransform: 'none'
              }}
            >
              {loading ? 'Submitting...' : 'Submit Payment'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
      <Dialog
        open={stockPopUp}
        onClose={() => {
          setStockPopUp(false);
        }}
        aria-labelledby="add-stock-dialog-title"
        aria-describedby="add-stock-dialog-description"
        fullWidth
        maxWidth="lg"
        PaperProps={{
          sx: {
            width: '95%',
            maxWidth: '1200px',
            height: 'auto',
            margin: 0,
            padding: 1,
            px: 5,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            borderRadius: 2,
            boxShadow: 3,
          },
        }}
      >
        <DialogTitle
          id="add-stock-dialog-title"
          sx={{
            pl: 2,
            fontWeight: 'bold',
            fontSize: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}
        >
          <Icon icon='mdi:diamond-stone' style={{ fontSize: '28px' }} />
          Add Stock to Invoice
        </DialogTitle>
        <CardContent sx={{ padding: 2, height: '100%', overflowY: 'auto' }}>
          <StockSelector
            allStockData={allStockData}
            allPacketData={allPacketData}
            onSave={handleAddStockToInvoice}
            companyId={invoiceDetailsData?.company_id}
            customerId={invoiceDetailsData?.customer_id}
            isloading={addStockLoading}
            onCancel={() => setStockPopUp(false)}
          />
        </CardContent>
      </Dialog>
      <Dialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setDeleteStockData([]);
        }}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            overflow: 'hidden',
          },
        }}
      >
        <DialogTitle
          sx={{
            fontSize: '1.25rem',
            fontWeight: 'bold',
            color: 'error.main',
            bgcolor: 'grey.50',
            borderBottom: '1px solid',
            borderColor: 'divider',
            py: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Icon icon="material-symbols:delete" style={{ fontSize: 24 }} />
          Delete Stock from Invoice
        </DialogTitle>
        <DialogContent sx={{ px: 3, py: 3 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Please review and adjust the quantity and weight for packet stocks before deleting.
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {deleteStockData.map((stock: any, index: number) => (
              <Card
                key={stock.stock_id}
                sx={{
                  border: '1px solid lightgray',
                  borderColor: 'divider',
                  borderRadius: 2,
                  p: 2,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 2 }}>
                  <Avatar src={stock?.image} sx={{ width: 50, height: 50 }} />
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle1" fontWeight={600}>
                      Stock ID: {stock.stock_id}
                    </Typography>
                    <Chip
                      label={stock?.stock_type || '—'}
                      color={stock?.stock_type === 'packet' ? 'secondary' : 'primary'}
                      variant="outlined"
                      size="small"
                      sx={{ mt: 0.5 }}
                    />
                  </Box>
                </Box>
                {stock.stock_type === 'packet' ? (
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Quantity to Delete"
                        type="number"
                        size="small"
                        value={stock.delete_quantity}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (/^\d*\.?\d*$/.test(value)) {
                            handleDeleteFieldChange(stock.stock_id, 'delete_quantity', value);
                          }
                        }}
                        InputProps={{
                          inputProps: { min: 0, max: stock.quantity, step: 1 }
                        }}
                        helperText={`Current: ${stock.quantity} | Max: ${stock.quantity}`}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Weight to Delete (Carat)"
                        type="number"
                        size="small"
                        value={stock.delete_weight}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (/^\d*\.?\d*$/.test(value)) {
                            handleDeleteFieldChange(stock.stock_id, 'delete_weight', value);
                          }
                        }}
                        InputProps={{
                          inputProps: { min: 0, max: stock.weight, step: 0.01 }
                        }}
                        helperText={`Current: ${stock.weight} | Max: ${stock.weight}`}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Box sx={{ bgcolor: 'info.lighter', p: 2, borderRadius: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                          <strong>Price per Carat:</strong> ${stock.stock_price || 0}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                          <strong>Total Price to Delete:</strong> ${((stock.delete_weight || 0) * (stock.stock_price || 0)).toFixed(2)}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                ) : (
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      This diamond stock will be deleted completely.
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                      <Chip label={`Quantity: ${stock.quantity}`} size="small" />
                      <Chip label={`Weight: ${stock.weight}`} size="small" />
                      <Chip label={`Price: $${stock.stock_price || 0}`} size="small" color="primary" />
                    </Box>
                  </Box>
                )}
              </Card>
            ))}
          </Box>
        </DialogContent>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 2,
            px: 3,
            py: 2,
            bgcolor: 'grey.50',
          }}
        >
          <Button
            variant="outlined"
            onClick={() => {
              setDeleteDialogOpen(false);
              setDeleteStockData([]);
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteSubmit}
            startIcon={<Icon icon="material-symbols:delete" />}
          >
            Confirm Delete
          </Button>
        </Box>
      </Dialog>
      <DeleteDataModel title="Are you sure you want to delete selected stocks from Invoice ?" showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={handleDeleteInvoice} />
    </>
  );
};

export default OrderDetails;