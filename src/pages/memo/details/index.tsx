/* eslint-disable react-hooks/exhaustive-deps */
import { Icon } from "@iconify/react"
import {
  Avatar, Button, Card, CardContent, CardHeader, Checkbox, Chip, Dialog, DialogContent, DialogTitle,
  Divider, FormControl, Grid, IconButton, InputLabel, MenuItem, Paper, Select, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip, Typography
} from "@mui/material"
import { Box } from "@mui/system"
import moment from "moment"
import Router, { useRouter } from "next/router"
import { useEffect, useState } from "react"
import { toast } from "react-hot-toast"
import { appErrors, DEFAULT_STATUS_CODE_SUCCESS } from "src/AppConstants"
import { CANCEL_MEMO, COUNTRY_LIST, DELETE_STOCK_MEMO, EDIT_ADD_MEMO, GET_MEMO_DETAILS, PACKET_DROP_DOWN, STOCK_DROP_DOWN_LIST_MEMO, UPDATE_MEMO_STOCK_PRICES, UPDATE_MEMO_DESCRIPTION } from "src/services/AdminServices"
import XLSX from 'sheetjs-style'
import StockSelector from "src/customComponents/StockSelector"
import { localStorageUtils } from "src/utils/localStorageUtils"
import DeleteDataModel from "src/customComponents/delete-model"
import BackArrow from "src/customComponents/components/back-arrow"

const OrderDetails = () => {

  // ********* State ********* //
  const [memoDetailsData, setMemoDetailsData] = useState<any>();
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [stockPopUp, setStockPopUp] = useState(false);
  const [countryAllData, setCountryAllData] = useState<any>([]);
  const [selectCountry, setSelectCountry] = useState<any>(0);
  const [loading, setLoading] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [allStockData, setAllStockData] = useState<any[]>([]);
  const [allPacketData, setAllPacketData] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [restoreStockData, setRestoreStockData] = useState<any[]>([]);
  const [editingRows, setEditingRows] = useState<{ [key: string]: boolean }>({});
  const [editedPrices, setEditedPrices] = useState<{ [key: string]: any }>({});
  const [savePriceLoading, setSavePriceLoading] = useState(false);
  const [editingTotalPrice, setEditingTotalPrice] = useState<{ [key: string]: boolean }>({});
  const [editedTotalPrices, setEditedTotalPrices] = useState<{ [key: string]: any }>({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteStockData, setDeleteStockData] = useState<any[]>([]);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [editingDescriptions, setEditingDescriptions] = useState<{ [key: string]: boolean }>({});
  const [editedDescriptions, setEditedDescriptions] = useState<{ [key: string]: string }>({});
  const [showCostPerCarat, setShowCostPerCarat] = useState(false);
  const [showPacketCostPerCarat, setShowPacketCostPerCarat] = useState(false);

  // ********* Constants ********* //
  const router = useRouter();
  const { id }: any = router.query;
  const userDetails = localStorageUtils.getUserInfo();
  const creationType = router?.query?.creation_type;
  const filteredMemoDetails = memoDetailsData?.memo_details?.filter((item: any) =>
    item?.stock_id?.toString().toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  // Separate diamonds and packets
  const diamondStocks = filteredMemoDetails?.filter((item: any) => item.stock_type === 'diamond') || [];
  const packetStocks = filteredMemoDetails?.filter((item: any) => item.stock_type === 'packet') || [];

  // ********* Functions ********* //
  const getInvoiceDetailsApi = async () => {
    try {
      const data = await GET_MEMO_DETAILS(id)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        setMemoDetailsData(data?.data)
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }
  }

  const renderDiamondTable = (stockList: any[]) => {
    if (stockList.length === 0) {
      return null;
    }

    return (
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ ml: 4, mb: 2, fontWeight: 600, color: 'primary.main', display: 'flex', alignItems: 'center', gap: 1 }}>
          <Icon icon='mdi:diamond-stone' />
          Diamond Stocks
          <Chip label={`${stockList.length} ${stockList.length === 1 ? 'item' : 'items'}`} size="small" color="primary" sx={{ ml: 1 }} />
        </Typography>
        <TableContainer component={Paper} sx={{
          "&::-webkit-scrollbar": { width: 4, height: 4 },
          "&::-webkit-scrollbar-track": { backgroundColor: "white" },
          "&::-webkit-scrollbar-thumb": { backgroundColor: "#dcdcdc", borderRadius: 2 },
          maxHeight: 350
        }}>
          <Table stickyHeader aria-label='diamond stock table'>
            <TableHead>
              <TableRow>
                <TableCell align='center' sx={{ minWidth: 80 }}>Select</TableCell>
                <TableCell align='center' sx={{ minWidth: 80 }}>Image</TableCell>
                <TableCell align='center' sx={{ minWidth: 120 }}>StockId</TableCell>
                <TableCell align='center' sx={{ minWidth: 100 }}>Shape</TableCell>
                <TableCell align='center' sx={{ minWidth: 200 }}>Fancy Color</TableCell>
                <TableCell align='center' sx={{ minWidth: 100 }}>Clarity</TableCell>
                <TableCell align='center' sx={{ minWidth: 100 }}>Lab</TableCell>
                <TableCell align='center' sx={{ minWidth: 120 }}>Report</TableCell>
                <TableCell align='center' sx={{ minWidth: 100 }}>Location</TableCell>
                <TableCell align='center' sx={{ minWidth: 100 }}>Quantity</TableCell>
                <TableCell align='center' sx={{ minWidth: 100 }}>Weight</TableCell>
                <TableCell align='center' sx={{ minWidth: 140 }}>Price Per Carat</TableCell>
                <TableCell align='center' sx={{ minWidth: 160 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                    Cost Per Carat
                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); setShowCostPerCarat(v => !v); }}>
                      <Icon icon={showCostPerCarat ? 'mdi:eye-outline' : 'mdi:eye-off-outline'} fontSize={16} />
                    </IconButton>
                  </Box>
                </TableCell>
                <TableCell align='center' sx={{ minWidth: 175 }}>Profit / Loss</TableCell>
                <TableCell align='center' sx={{ minWidth: 160 }}>Total Price</TableCell>
                {stockList?.some((item: any) => item.status !== "sold" && item.is_return !== "1") && (
                  <TableCell align='center' sx={{ minWidth: 120 }}>Actions</TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {stockList?.map((value: any) => (
                <TableRow key={value.id}
                  sx={{ cursor: value.is_deleted === '1' ? 'not-allowed' : 'pointer' }}
                  onClick={() => {
                    handleRedirection(value);
                  }}
                >
                  <TableCell align="center" sx={{ minWidth: 80 }}>
                    <Checkbox
                      checked={selectedRows.some((selected: any) => selected.id === value.id)}
                      disabled={
                        value.is_sold === "1" ||
                        value.is_return === "1" ||
                        value.status === "sold"
                      }
                      onChange={(e) => {
                        e.stopPropagation();
                        value.is_return === "0" && handleCheckboxChange(value)
                      }}
                      onClick={(e) => e.stopPropagation()}
                      icon={
                        value.is_sold === "1" || value.status === "sold" ? (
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
                            }}
                          >
                            S
                          </Box>
                        ) : value.is_return === "1" ? (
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
                    <Avatar src={value?.image}></Avatar>
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 120 }}>
                    <Tooltip title="Click to copy" arrow>
                      <Typography
                        sx={{ cursor: 'pointer' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard.writeText(value?.stock_id?.toString() || '');
                          toast.success('Stock ID copied!');
                        }}
                      >
                        {value?.stock_id}
                      </Typography>
                    </Tooltip>
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 100 }}>
                    <Typography>{value?.shape}</Typography>
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 80 }}>
                    <Typography>{value?.color_intensity ? value?.color_intensity + " " + value?.color : value?.color}</Typography>
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 100 }}>
                    <Typography>{value?.clarity ? value?.clarity : '-'}</Typography>
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 100 }}>
                    <Typography>{value?.lab ? value?.lab : '-'}</Typography>
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 120 }}>
                    <Typography>{value?.report ? value?.report : '-'}</Typography>
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 100 }}>
                    <Typography>{value?.local_location === null ? '-' : value?.local_location}</Typography>
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 100 }}>
                    <Typography>{value?.quantity}</Typography>
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 100 }}>
                    <Typography>{value?.weight ? value?.weight : '-'}</Typography>
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 200 }} onClick={(e) => e.stopPropagation()}>
                    {editingRows[`${value.stock_id}_${value.stock_type}`] ? (
                      <TextField
                        size="small"
                        type="number"
                        value={editedPrices[`${value.stock_id}_${value.stock_type}`]?.new_price ?? value?.stock_price}
                        onChange={(e) => handlePriceInputChange(value, e.target.value)}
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
                          const rowKey = `${value.stock_id}_${value.stock_type}`;
                          const calculatedPrice = editedPrices[rowKey]?.new_price;
                          if (calculatedPrice !== undefined && calculatedPrice !== '') {
                            return Number(calculatedPrice).toFixed(4);
                          }

                          return Number(value?.stock_price || 0).toFixed(4);
                        })()}
                      </Typography>
                    )}
                  </TableCell>
                  {creationType !== 'packet' && (
                    <>
                      <TableCell align='center' sx={{ minWidth: 150 }}>
                        <Typography>{showCostPerCarat ? (value?.cost_per_carat ? value?.cost_per_carat : '-') : '••••'}</Typography>
                      </TableCell>
                      <TableCell align='center' sx={{ minWidth: 175 }}>
                        {value?.cost_per_carat != null ? (() => {
                          const stockPrice = Number(value?.stock_price) * value?.weight || 0;
                          const costPerCarat = Number(value?.cost_per_carat) * value?.weight || 0;
                          const profitLoss = stockPrice - costPerCarat;
                          const isProfit = profitLoss > 0;
                          const isLoss = profitLoss < 0;
                          if (profitLoss === 0) {
                            return (
                              '0'
                            );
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
                  <TableCell align='center' sx={{ minWidth: 180 }} onClick={(e) => e.stopPropagation()}>
                    {editingTotalPrice[`${value.stock_id}_${value.stock_type}`] ? (
                      <TextField
                        size="small"
                        type="number"
                        value={editedTotalPrices[`${value.stock_id}_${value.stock_type}`]?.total_price ?? (() => {
                          const rowKey = `${value.stock_id}_${value.stock_type}`;
                          const pricePerCarat = editedPrices[rowKey]?.new_price;
                          const finalPrice = (pricePerCarat !== '' && pricePerCarat !== undefined)
                            ? (typeof pricePerCarat === 'number' ? pricePerCarat : 0)
                            : value?.stock_price;

                          return (finalPrice * value?.weight).toFixed(2);
                        })()}
                        onChange={(e) => handleTotalPriceInputChange(value, e.target.value)}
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
                          const rowKey = `${value.stock_id}_${value.stock_type}`;
                          const pricePerCarat = editedPrices[rowKey]?.new_price;
                          const finalPrice = (pricePerCarat !== '' && pricePerCarat !== undefined)
                            ? (typeof pricePerCarat === 'number' ? pricePerCarat : 0)
                            : value?.stock_price;

                          return (finalPrice * value?.weight).toFixed(2);
                        })()}
                      </Typography>
                    )}
                  </TableCell>
                  {stockList?.some((item: any) => item.status !== "sold" && item.is_return !== "1") && (
                    <TableCell align='center' sx={{ minWidth: 120 }} onClick={(e) => e.stopPropagation()}>
                      {value.status !== "sold" && value.is_return !== "1" && (
                        <>
                          {editingRows[`${value.stock_id}_${value.stock_type}`] ? (
                            <IconButton
                              size="small"
                              color="error"
                              onClick={(e) => handleCancelPriceEdit(value, e)}
                            >
                              <Icon icon="material-symbols:close" fontSize={20} />
                            </IconButton>
                          ) : editingTotalPrice[`${value.stock_id}_${value.stock_type}`] ? (
                            <IconButton
                              size="small"
                              color="error"
                              onClick={(e) => handleCancelTotalPriceEdit(value, e)}
                            >
                              <Icon icon="material-symbols:close" fontSize={20} />
                            </IconButton>
                          ) : (
                            <>
                              <Tooltip title="Edit Price" arrow>
                                <IconButton
                                  size="small"
                                  color="primary"
                                  onClick={(e) => handleEditPriceClick(value, e)}
                                >
                                  <Icon icon="material-symbols:edit" fontSize={20} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Edit Total" arrow>
                                <IconButton
                                  size="small"
                                  color="secondary"
                                  onClick={(e) => handleEditTotalPriceClick(value, e)}
                                >
                                  <Icon icon="material-symbols:calculate" fontSize={20} />
                                </IconButton>
                              </Tooltip>
                            </>
                          )}
                        </>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    );
  };

  const renderPacketTable = (stockList: any[]) => {
    if (stockList.length === 0) {
      return null;
    }

    return (
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ ml: 4, mb: 2, fontWeight: 600, color: 'primary.main', display: 'flex', alignItems: 'center', gap: 1 }}>
          <Icon icon='mdi:package-variant' />
          Packet Stocks
          <Chip label={`${stockList.length} ${stockList.length === 1 ? 'item' : 'items'}`} size="small" color="primary" sx={{ ml: 1 }} />
        </Typography>
        <TableContainer component={Paper} sx={{
          "&::-webkit-scrollbar": { width: 4, height: 4 },
          "&::-webkit-scrollbar-track": { backgroundColor: "white" },
          "&::-webkit-scrollbar-thumb": { backgroundColor: "#dcdcdc", borderRadius: 2 },
          maxHeight: 350
        }}>
          <Table stickyHeader aria-label='packet stock table'>
            <TableHead>
              <TableRow>
                <TableCell align='center' sx={{ minWidth: 80 }}>Select</TableCell>
                <TableCell align='center' sx={{ minWidth: 80 }}>Image</TableCell>
                <TableCell align='center' sx={{ minWidth: 120 }}>StockId</TableCell>
                <TableCell align='center' sx={{ minWidth: 350 }}>Description</TableCell>
                <TableCell align='center' sx={{ minWidth: 100 }}>Quantity</TableCell>
                <TableCell align='center' sx={{ minWidth: 100 }}>Weight</TableCell>
                <TableCell align='center' sx={{ minWidth: 100 }}>Return/Weight</TableCell>
                <TableCell align='center' sx={{ minWidth: 100 }}>Invoice/Weight</TableCell>
                <TableCell align='center' sx={{ minWidth: 100 }}>Open/Weight</TableCell>
                <TableCell align='center' sx={{ minWidth: 140 }}>Price Per Carat</TableCell>
                <TableCell align='center' sx={{ minWidth: 160 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                    Cost Per Carat
                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); setShowPacketCostPerCarat(v => !v); }}>
                      <Icon icon={showPacketCostPerCarat ? 'mdi:eye-outline' : 'mdi:eye-off-outline'} fontSize={16} />
                    </IconButton>
                  </Box>
                </TableCell>
                <TableCell align='center' sx={{ minWidth: 175 }}>Profit / Loss</TableCell>
                <TableCell align='center' sx={{ minWidth: 160 }}>Total Price</TableCell>
                {stockList?.some((item: any) => item.sold_status_per !== 100 && item.is_return !== "1") && (
                  <TableCell align='center' sx={{ minWidth: 120 }}>Actions</TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {stockList?.map((value: any) => (
                <TableRow key={value.id}
                  sx={{ cursor: value.is_deleted === '1' ? 'not-allowed' : 'pointer' }}
                  onClick={() => {
                    handleRedirection(value);
                  }}
                >
                  <TableCell align="center" sx={{ minWidth: 80 }}>
                    <Checkbox
                      checked={selectedRows.some((selected: any) => selected.id === value.id)}
                      disabled={
                        value.is_return === "1" ||
                        value.sold_status_per === 100
                      }
                      onChange={(e) => {
                        e.stopPropagation();
                        value.is_return === "0" && handleCheckboxChange(value)
                      }}
                      onClick={(e) => e.stopPropagation()}
                      icon={
                        value.sold_status_per === 100 ? (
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
                            }}
                          >
                            S
                          </Box>
                        ) : value.is_return === "1" ? (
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
                    <Avatar src={value?.image}></Avatar>
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 120 }}>
                    <Tooltip title="Click to copy" arrow>
                      <Typography
                        sx={{ cursor: 'pointer' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard.writeText(value?.stock_id?.toString() || '');
                          toast.success('Stock ID copied!');
                        }}
                      >
                        {value?.stock_id}
                      </Typography>
                    </Tooltip>
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 350 }} onClick={(e) => e.stopPropagation()}>
                    {editingDescriptions[`${value.stock_id}_${value.stock_type}`] ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <TextField
                          multiline
                          rows={2}
                          size="small"
                          value={editedDescriptions[`${value.stock_id}_${value.stock_type}`] ?? value?.description}
                          onChange={(e) => handleDescriptionInputChange(value, e.target.value)}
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
                          onClick={(e) => handleSaveDescription(value, e)}
                        >
                          <Icon icon="material-symbols:check" fontSize={20} />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={(e) => handleCancelDescriptionEdit(value, e)}
                        >
                          <Icon icon="material-symbols:close" fontSize={20} />
                        </IconButton>
                      </Box>
                    ) : (
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                        <Typography>
                          {(() => {
                            // Check if description exists and is not just "undefined" strings
                            const hasValidDescription = value?.description &&
                              value.description.trim() !== '' &&
                              !value.description.includes('undefined');

                            if (hasValidDescription) return value.description;

                            // Build measurement string
                            const measurements = [
                              value?.measurement_depth,
                              value?.measurement_width,
                              value?.measurement_length
                            ].filter(m => m != null && m !== '' && m !== 'undefined');

                            const measurementStr = measurements.length > 0
                              ? measurements.join('x') + 'mm'
                              : '';

                            // Build full description
                            const parts = [
                              measurementStr,
                              value?.shape,
                              value?.color,
                              value?.clarity
                            ].filter(p => p != null && p !== '' && p !== 'undefined');

                            return parts.join(' ').trim() || '-';
                          })()}
                        </Typography>
                        <Tooltip title="Edit Description" arrow>
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={(e) => handleEditDescriptionClick(value, e)}
                          >
                            <Icon icon="material-symbols:edit" fontSize={20} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    )}
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 100 }}>
                    <Typography>{value?.quantity}</Typography>
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 100 }}>
                    <Typography>{value?.default_weight ? value?.default_weight : '-'}</Typography>
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 100 }}>
                    <Typography>{value?.returned_weight ? value?.returned_weight : '-'}</Typography>
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 100 }}>
                    <Typography>{value?.invoiced_weight ? value?.invoiced_weight : '-'}</Typography>
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 100 }}>
                    <Typography>{value?.weight ? value?.weight : '-'}</Typography>
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 200 }} onClick={(e) => e.stopPropagation()}>
                    {editingRows[`${value.stock_id}_${value.stock_type}`] ? (
                      <TextField
                        size="small"
                        type="number"
                        value={editedPrices[`${value.stock_id}_${value.stock_type}`]?.new_price ?? value?.stock_price}
                        onChange={(e) => handlePriceInputChange(value, e.target.value)}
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
                          const rowKey = `${value.stock_id}_${value.stock_type}`;
                          const calculatedPrice = editedPrices[rowKey]?.new_price;
                          if (calculatedPrice !== undefined && calculatedPrice !== '') {
                            return Number(calculatedPrice).toFixed(4);
                          }

                          return Number(value?.stock_price || 0).toFixed(4);
                        })()}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 150 }}>
                    <Typography>{showPacketCostPerCarat ? (value?.cost_per_carat ? value?.cost_per_carat : '-') : '••••'}</Typography>
                  </TableCell>
                  <TableCell align='center' sx={{ minWidth: 175 }}>
                    {value?.cost_per_carat != null ? (() => {
                      const stockPrice = Number(value?.stock_price) * value?.weight || 0;
                      const costPerCarat = Number(value?.cost_per_carat) * value?.weight || 0;
                      const profitLoss = stockPrice - costPerCarat;
                      const isProfit = profitLoss > 0;
                      const isLoss = profitLoss < 0;
                      if (profitLoss === 0) {
                        return (
                          '0'
                        );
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
                  <TableCell align='center' sx={{ minWidth: 180 }} onClick={(e) => e.stopPropagation()}>
                    {editingTotalPrice[`${value.stock_id}_${value.stock_type}`] ? (
                      <TextField
                        size="small"
                        type="number"
                        value={editedTotalPrices[`${value.stock_id}_${value.stock_type}`]?.total_price ?? (() => {
                          const rowKey = `${value.stock_id}_${value.stock_type}`;
                          const pricePerCarat = editedPrices[rowKey]?.new_price;
                          const finalPrice = (pricePerCarat !== '' && pricePerCarat !== undefined)
                            ? (typeof pricePerCarat === 'number' ? pricePerCarat : 0)
                            : value?.stock_price;

                          return (finalPrice * value?.weight).toFixed(2);
                        })()}
                        onChange={(e) => handleTotalPriceInputChange(value, e.target.value)}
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
                          const rowKey = `${value.stock_id}_${value.stock_type}`;
                          const pricePerCarat = editedPrices[rowKey]?.new_price;
                          const finalPrice = (pricePerCarat !== '' && pricePerCarat !== undefined)
                            ? (typeof pricePerCarat === 'number' ? pricePerCarat : 0)
                            : value?.stock_price;

                          return (finalPrice * value?.weight).toFixed(2);
                        })()}
                      </Typography>
                    )}
                  </TableCell>
                  {stockList?.some((item: any) => item.sold_status_per !== 100 && item.is_return !== "1") && (
                    <TableCell align='center' sx={{ minWidth: 120 }} onClick={(e) => e.stopPropagation()}>
                      {value.sold_status_per !== 100 && value.is_return !== "1" && (
                        <>
                          {editingRows[`${value.stock_id}_${value.stock_type}`] ? (
                            <IconButton
                              size="small"
                              color="error"
                              onClick={(e) => handleCancelPriceEdit(value, e)}
                            >
                              <Icon icon="material-symbols:close" fontSize={20} />
                            </IconButton>
                          ) : editingTotalPrice[`${value.stock_id}_${value.stock_type}`] ? (
                            <IconButton
                              size="small"
                              color="error"
                              onClick={(e) => handleCancelTotalPriceEdit(value, e)}
                            >
                              <Icon icon="material-symbols:close" fontSize={20} />
                            </IconButton>
                          ) : (
                            <>
                              <Tooltip title="Edit Price" arrow>
                                <IconButton
                                  size="small"
                                  color="primary"
                                  onClick={(e) => handleEditPriceClick(value, e)}
                                >
                                  <Icon icon="material-symbols:edit" fontSize={20} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Edit Total" arrow>
                                <IconButton
                                  size="small"
                                  color="secondary"
                                  onClick={(e) => handleEditTotalPriceClick(value, e)}
                                >
                                  <Icon icon="material-symbols:calculate" fontSize={20} />
                                </IconButton>
                              </Tooltip>
                            </>
                          )}
                        </>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    );
  };

  const getCountryList = async () => {
    try {
      const data = await COUNTRY_LIST()
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        setCountryAllData(data?.data)
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }
  }

  const cancelMemoApi = async () => {
    const payload: any = {
      "memo_id": memoDetailsData?.id,
      "company_id": memoDetailsData?.company_id,
    }
    try {
      const data = await CANCEL_MEMO(payload, memoDetailsData?.id)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        window.close();
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }
  }

  const restoreStockApi = async (stocksToRestore?: any[]) => {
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
      "memo_id": memoDetailsData?.stock,
      "company_id": memoDetailsData?.company_id,
      'stock_list': formattedSelectedRows
    }
    try {
      const data = await CANCEL_MEMO(payload, memoDetailsData?.id)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        toast.success('Stock restored successfully');
        getInvoiceDetailsApi()
        setSelectedRows([])
        setRestoreDialogOpen(false)
        setRestoreStockData([])
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }
  }

  const invoicePrintOnClick = () => {
    if (selectCountry === '12') {
      window.open(`/memo/memo-india/?memoNumber=${id}`, "_blank");
    } else if (selectCountry === '3') {
      window.open(`/memo/memo-USA/?memoNumber=${id}`, "_blank");
    } else if (selectCountry === '33') {
      window.open(`/memo/qatar/?memoNumber=${id}`, "_blank");
    } else {
      toast.error('Invoices are currently unavailable for this country.')
    }
  };

  const handleCheckboxChange = (selectedRow: any) => {
    setSelectedRows((prevSelected: any) => {
      const isAlreadySelected = prevSelected.some(
        (row: any) => row.id === selectedRow.id
      );
      const updatedSelection = isAlreadySelected
        ? prevSelected.filter((row: any) => row.id !== selectedRow.id)
        : [...prevSelected, selectedRow];

      return updatedSelection;
    });
  };

  const deleteApi = async (stocksToDelete?: any[]) => {
    const dataToDelete = stocksToDelete || deleteStockData;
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
    setDeleteLoading(true);
    try {
      const data = await DELETE_STOCK_MEMO(memoDetailsData?.id, payload)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        toast.success(data?.message)
        setShowModel(false)
        setDeleteDialogOpen(false)
        setDeleteStockData([])
        setSelectedRows([])
        getInvoiceDetailsApi()
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setDeleteLoading(false);
    }
  }

  const handleRedirection = (row: any) => {
    if (row.is_deleted === '1') {
      return;
    }
    const encodedId = Buffer?.from(row?.stock.toString(), 'utf-8').toString(
      'base64',
    );
    window.open((row.stock_type === 'packet' ? `/packetDiamondDetail?packetId=${encodedId}` : `/stockDetail?stockId=${encodedId}`), '_blank');
  };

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
      setRestoreDialogOpen(true);
    } else {
      const diamondStocks = packetDiamondStocks.map((row: any) => ({
        ...row,
        restore_quantity: row.quantity,
        restore_weight: row.weight
      }));
      restoreStockApi(diamondStocks);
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
      deleteApi();
    }
  };

  const handleRestoreFieldChange = (stockId: number, field: 'restore_quantity' | 'restore_weight', value: string) => {
    setRestoreStockData((prevData) =>
      prevData.map((item) =>
        item.stock_id === stockId ? { ...item, [field]: value } : item
      )
    );
  };

  const handleRestoreSubmit = () => {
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
  };

  const handleEditPriceClick = (row: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const rowKey = `${row.stock_id}_${row.stock_type}`;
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

  const handleCancelPriceEdit = (row: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const rowKey = `${row.stock_id}_${row.stock_type}`;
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

  const handlePriceInputChange = (row: any, newPrice: string) => {
    const rowKey = `${row.stock_id}_${row.stock_type}`;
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
    const rowKey = `${row.stock_id}_${row.stock_type}`;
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
    const rowKey = `${row.stock_id}_${row.stock_type}`;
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
    const rowKey = `${row.stock_id}_${row.stock_type}`;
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

  const handleSaveAllPriceChanges = async () => {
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
      const response = await UPDATE_MEMO_STOCK_PRICES(memoDetailsData?.id, payload);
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
    const rowKey = `${row.stock_id}_${row.stock_type}`;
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
    const rowKey = `${row.stock_id}_${row.stock_type}`;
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
    const rowKey = `${row.stock_id}_${row.stock_type}`;
    setEditedDescriptions(prev => ({
      ...prev,
      [rowKey]: newDescription
    }));
  };

  const handleSaveDescription = async (row: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const rowKey = `${row.stock_id}_${row.stock_type}`;
    const newDescription = editedDescriptions[rowKey];

    const payload = {
      description: newDescription
    };

    try {
      const response = await UPDATE_MEMO_DESCRIPTION(row.id, payload);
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

  const getExcelData = async () => {
    try {
      const dataToExport = searchTerm ? filteredMemoDetails : memoDetailsData?.memo_details;
      const stockReportList = dataToExport?.map((value: any) => ({
        "stock #": value?.stock_id,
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
        "measurement length": value?.measurement_length,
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
        const filename = searchTerm ? `MemoStocks_Filtered_${searchTerm}.xlsx` : 'MemoStocks.xlsx';
        XLSX.writeFile(workbook, filename);
      }
    }
    catch (e: any) {
      toast?.error(e?.data?.message || appErrors?.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  const editApi = async (stockData: any) => {
    setLoading(true)
    try {
      const data = await EDIT_ADD_MEMO(stockData, memoDetailsData?.id)
      if (data.code === 200 || data.code === '200') {
        toast.success('Edit Successfully')
        setStockPopUp(false)
        getInvoiceDetailsApi()
      } else {
        return toast.error(data.message, {
          position: 'top-center'
        })
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: 'top-center'
      })
    } finally {
      setLoading(false)
    }

    return false
  }

  const getStockDropDownPacketAPi = async (companyId: any) => {
    if (companyId !== undefined) {
      try {
        const data = await PACKET_DROP_DOWN(companyId, 1);
        if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
          setAllPacketData(data?.data);
        } else {
          toast.error(data?.message);
        }
      } catch (e: any) {
        toast.error(e?.data?.message);
      }
    }
  };

  const getStockDropDownAPi = async (companyId: any) => {
    if (companyId !== undefined) {
      try {
        const data = await STOCK_DROP_DOWN_LIST_MEMO(companyId);
        if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
          setAllStockData(data?.data);
        } else {
          toast.error(data?.message);
        }
      } catch (e: any) {
        toast.error(e?.data?.message);
      }
    }
  };

  // ********* UseEffect ********* //
  useEffect(() => {
    getStockDropDownAPi(memoDetailsData?.company_id);
    getStockDropDownPacketAPi(memoDetailsData?.company_id);
  }, [memoDetailsData?.company_id, stockPopUp]);

  useEffect(() => {
    if (userDetails?.company_id === "16") {
      setSelectCountry('3');
    } else if (userDetails?.company_id === "3") {
      setSelectCountry('12');
    }
  }, [userDetails]);

  useEffect(() => {
    getCountryList();
    if (id) {
      getInvoiceDetailsApi();
    }
  }, [id]);

  useEffect(() => {
    if (countryAllData.length > 0) {
      setSelectCountry(countryAllData[0]?.id);
    }
  }, [countryAllData]);

  return (
    <>

      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <BackArrow size='md' />
        <h2 style={{ marginTop: 10, marginBottom: 10 }}>Back to Memo</h2>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', fontSize: '16px', mr: 5 }}>
                # {memoDetailsData?.memo_number}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mx: 5 }}>
                <Icon icon="material-symbols:calendar-month" style={{ fontSize: '20px', color: 'gray' }} />
                <Typography sx={{ ml: 2, fontSize: '13px', color: 'gray' }}>
                  {moment(memoDetailsData?.created_at).format('YYYY-MM-DD')}
                </Typography>
              </Box>
              <Box sx={{ mx: 5 }}>
                <Button
                  sx={{
                    fontSize: '12px',
                    fontWeight: 'medium',
                    padding: '6px 12px',
                    borderRadius: '20px',
                    color: 'white',
                    backgroundColor: 'primary.main',
                    '&:hover': {
                      backgroundColor: 'primary.dark',
                    },
                  }}
                  onClick={invoicePrintOnClick}
                >
                  <Icon icon="tabler:printer" style={{ fontSize: '20px', marginRight: 8 }} />
                  Print Memo
                </Button>
              </Box>
              {!userDetails?.company_id &&
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexGrow: 1 }}>
                  <FormControl>
                    <InputLabel id="demo-simple-select-label" size="small">Select Country</InputLabel>
                    <Select
                      labelId="demo-simple-select-label"
                      id="demo-simple-select"
                      size="small"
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
                </Box>
              }
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={12} lg={12}>
          <Grid item xs={12}>
            <Card sx={{ boxShadow: 3, borderRadius: 2, p: 3, my: 2 }}>
              <Grid container spacing={3} alignItems="center">
                <Grid item xs={12} sm={2} md={2}>
                  <Avatar
                    src="http://cdn.onlinewebfonts.com/svg/img_24787.png"
                    sx={{ width: 48, height: 48, mx: 'auto' }}
                  />
                </Grid>
                <Grid item xs={12} sm={4} md={3}>
                  <Typography variant="subtitle1" fontWeight={600}>
                    {memoDetailsData?.company_details?.company_name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {memoDetailsData?.company_details?.contact_person}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {memoDetailsData?.company_details?.company_phone}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {memoDetailsData?.company_details?.company_address}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {memoDetailsData?.company_details?.company_email}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={3} md={3} sx={{ display: 'flex', flexDirection: 'column' }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Typography variant="subtitle1" sx={{
                      textTransform: 'capitalize',
                    }} fontWeight={600}>
                      {memoDetailsData?.customer_details?.customer_name}
                    </Typography>
                    <Typography variant="body2">
                      {memoDetailsData?.customer_details?.contact_email}
                    </Typography>
                    <Typography variant="body2">
                      {memoDetailsData?.customer_details?.contact_phone}
                    </Typography>
                    <Typography variant="body2">{memoDetailsData?.customer_details?.address}</Typography>
                    <Typography variant="body2">
                      {memoDetailsData?.customer_details?.city}, {memoDetailsData?.customer_details?.state},  {memoDetailsData?.customer_details?.country
                      }
                    </Typography>
                    <Typography variant="body2">{memoDetailsData?.customer_details?.registration_number}</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={2} md={2}>
                  {memoDetailsData?.customer_details?.contact_person &&
                    <>
                      <Typography variant="subtitle1" fontWeight={600} mt={1}>
                        Contact
                      </Typography>
                      <Typography variant="body2">{memoDetailsData?.customer_details?.contact_person}</Typography>
                    </>
                  }
                  {memoDetailsData?.salesperson &&
                    <>
                      <Typography variant="subtitle1" fontWeight={600} mt={1}>
                        Sales Person
                      </Typography>
                      <Typography variant="body2">{memoDetailsData?.salesperson}</Typography>
                    </>
                  }
                </Grid>
                <Grid item xs={12} sm={2} md={2}>
                  {memoDetailsData?.report_date &&
                    <>
                      <Typography variant="subtitle1" fontWeight={600}>
                        Report Date
                      </Typography>
                      <Typography variant="body2">
                        {memoDetailsData?.report_date
                          ? moment(memoDetailsData?.report_date).format('DD-MM-YYYY')
                          : ''}
                      </Typography>
                    </>
                  }
                </Grid>
              </Grid>
            </Card>
          </Grid>
        </Grid>
        <Grid item xs={12} md={12} lg={12}>
          <Grid item xs={12}>
            <Card sx={{ mb: 6 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <CardHeader title="Memo Details" />
                <Box sx={{ pr: '10px', display: 'flex', alignItems: 'center' }}>
                  {selectedRows?.length > 0 && (packetStocks?.length > 0 || diamondStocks?.length > 1) && (
                    <Box sx={{ mr: 2 }}>
                      <Button
                        variant='contained'
                        color='error'
                        sx={{
                          textTransform: 'none',
                          fontSize: '14px',
                          fontWeight: 600,
                          boxShadow: 2,
                          '& svg': { mr: 1 },
                          '&:hover': {
                            boxShadow: 4,
                            transform: 'translateY(-1px)',
                            transition: 'all 0.2s ease-in-out'
                          }
                        }}
                        onClick={handleDeleteClick}
                      >
                        <Icon icon='material-symbols:delete' fontSize={18} />
                        Delete Stock
                      </Button>
                    </Box>
                  )}
                  {(memoDetailsData?.status === "active" && creationType !== 'packet') &&
                    <Box sx={{ mr: 2 }}>
                      <Button
                        variant='contained'
                        sx={{
                          textTransform: 'none',
                          fontSize: '14px',
                          fontWeight: 600,
                          boxShadow: 2,
                          '& svg': { mr: 1 },
                          '&:hover': {
                            boxShadow: 4,
                            transform: 'translateY(-1px)',
                            transition: 'all 0.2s ease-in-out'
                          }
                        }}
                        onClick={() => setStockPopUp(true)}
                      >
                        <Icon icon="mdi:diamond-stone" fontSize={18} />
                        Add Stock
                      </Button>
                    </Box>
                  }
                  {Object.keys(editedPrices).length > 0 && (
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={savePriceLoading ? <Icon icon="eos-icons:loading" /> : <Icon icon="material-symbols:save" />}
                      onClick={handleSaveAllPriceChanges}
                      disabled={savePriceLoading}
                      sx={{
                        textTransform: 'none',
                        mr: 2,
                        fontSize: '14px',
                        fontWeight: 600,
                        boxShadow: 2,
                        '&:hover': {
                          boxShadow: 4,
                          transform: 'translateY(-1px)',
                          transition: 'all 0.2s ease-in-out'
                        },
                        '&:disabled': {
                          opacity: 0.6
                        }
                      }}
                    >
                      {savePriceLoading ? 'Saving...' : `Save Changes (${Object.keys(editedPrices).length})`}
                    </Button>
                  )}
                  <Tooltip title="View History" arrow>
                    <>
                      {Array.isArray(memoDetailsData?.logs) && memoDetailsData.logs.length > 0 && (
                        <IconButton
                          onClick={() => setHistoryDialogOpen(true)}
                          sx={{
                            mr: 1,
                            bgcolor: 'action.hover',
                            '&:hover': {
                              bgcolor: 'action.selected',
                              transform: 'scale(1.05)',
                              transition: 'all 0.2s ease-in-out'
                            }
                          }}
                        >
                          <Icon icon="material-symbols:history" style={{ fontSize: 24 }} />
                        </IconButton>
                      )}
                    </>
                  </Tooltip>
                  <Tooltip title="Export to Excel" arrow>
                    <IconButton
                      onClick={getExcelData}
                      sx={{
                        bgcolor: 'action.hover',
                        '&:hover': {
                          bgcolor: 'action.selected',
                          transform: 'scale(1.05)',
                          transition: 'all 0.2s ease-in-out'
                        }
                      }}
                    >
                      <img
                        src="/excel.png"
                        alt="Export to Excel icon"
                        style={{
                          width: '24px',
                          height: '24px',
                        }}
                      />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
              <Divider sx={{ color: 'rgba(51, 48, 60, 0.12)' }} />
              <Box sx={{ p: 2, pb: 1, pt: 4, pl: 4 }}>
                <TextField
                  size="small"
                  variant="outlined"
                  placeholder="Search by Stock ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  sx={{
                    width: '350px',
                    '& .MuiOutlinedInput-root': {
                      height: '40px',
                      '& input': {
                        padding: '8px 14px',
                      },
                      '& fieldset': {
                        borderColor: 'rgba(0, 0, 0, 0.23)',
                      },
                      '&:hover fieldset': {
                        borderColor: 'primary.main',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: 'primary.main',
                      },
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <Icon
                        icon="material-symbols:search"
                        style={{
                          fontSize: '18px',
                          color: 'gray',
                        }}
                      />
                    ),
                    endAdornment: searchTerm && (
                      <IconButton
                        size="small"
                        onClick={() => setSearchTerm('')}
                        sx={{ color: 'gray', padding: '4px' }}
                      >
                        <Icon icon="material-symbols:close" style={{ fontSize: '16px' }} />
                      </IconButton>
                    )
                  }}
                />
                {searchTerm && (
                  <Typography
                    variant="body2"
                    sx={{
                      mt: 0.5,
                      color: 'text.secondary',
                      fontSize: '0.875rem'
                    }}
                  >
                    {filteredMemoDetails.length} of {memoDetailsData?.memo_details?.length || 0} items shown
                  </Typography>
                )}
              </Box>
              <Grid item xs={12} sm={12} sx={{ mt: "15px" }}>
                {filteredMemoDetails?.length === 0 && searchTerm ? (
                  <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 2,
                    py: 8,
                    bgcolor: 'grey.50',
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider'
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
                    {renderDiamondTable(diamondStocks)}
                    {renderPacketTable(packetStocks)}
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
                        borderColor: 'divider'
                      }}>
                        <Icon
                          icon="material-symbols:inventory-2-outline"
                          style={{ fontSize: '48px', color: '#ccc' }}
                        />
                        <Typography variant="h6" color="text.secondary">
                          No stocks in this memo
                        </Typography>
                      </Box>
                    )}
                  </>
                )}
              </Grid>
              <Card>
                <CardContent sx={{ display: 'flex', justifyContent: 'end' }}>
                  <Grid xs={12} md={3} lg={3}>
                    <Paper elevation={2} sx={{ p: 2, backgroundColor: '#F5F5F5', borderLeft: '5px solid pink' }}>
                      <Typography variant="subtitle2" color="textSecondary">
                        Combined Total Item Price
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        $ {memoDetailsData?.total_item_price.toFixed(2)}
                      </Typography>
                    </Paper>
                    <Paper elevation={2} sx={{ mt: 2, p: 2, backgroundColor: '#F5F5F5', borderLeft: '5px solid pink' }}>
                      <Typography variant="subtitle2" color="textSecondary">
                        Discount
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        $ {memoDetailsData?.discount != null ? memoDetailsData.discount.toFixed(2) : '0.00'}
                      </Typography>
                    </Paper>
                    <Paper elevation={2} sx={{ mt: 2, p: 2, backgroundColor: '#F5F5F5', borderLeft: '5px solid pink' }}>
                      <Typography variant="subtitle2" color="textSecondary">
                        Shipping Charge
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        $ {memoDetailsData?.shipping_charge != null ? memoDetailsData.shipping_charge.toFixed(2) : '0.00'}
                      </Typography>
                    </Paper>
                    <Divider sx={{ mb: 2, mt: 2, color: 'lightgray' }} />
                    {memoDetailsData?.tax_data?.map((t: any, index: number) => (
                      <>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography sx={{ fontSize: "13px" }}><b>{t?.name}</b> ({t?.value}%)</Typography>
                          <Typography sx={{ fontSize: "13px" }}>${t?.tax?.toFixed(2)}</Typography>
                        </Box>
                        <Divider sx={{ mb: 2, mt: 1, color: 'transparent' }} />
                      </>
                    ))}
                    <Paper elevation={2} sx={{ p: 2, backgroundColor: '#F5F5F5', borderLeft: '5px solid pink' }}>
                      <Typography variant="subtitle2" color="textSecondary">
                        Total Price
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        $ {memoDetailsData?.total_price != null ? memoDetailsData.total_price.toFixed(2) : '0.00'}
                      </Typography>
                    </Paper>
                  </Grid>
                </CardContent>
                <Box sx={{ m: 2, display: 'flex', justifyContent: 'end' }}>
                  {memoDetailsData?.status !== 'close' &&
                    <Button variant='contained' color="secondary" sx={{ m: 2 }} onClick={() => cancelMemoApi()}>Cancel Memo</Button>
                  }
                  {selectedRows?.length !== 0 && (<div>
                    <Button variant='contained' sx={{ m: 2 }} onClick={() => {
                      const selectedStockIds = selectedRows.map(row => row.stock);
                      const params = new URLSearchParams({ memoId: id, selectedStocks: JSON.stringify(selectedStockIds) }).toString();
                      router.push(`/invoice/create?${params}`); ``
                    }}>Create Invoice</Button>
                    <Button variant='contained' sx={{ m: 2 }} onClick={handleRestoreClick}>Restore Stock</Button>
                  </div>)}
                </Box>
              </Card>
            </Card>
          </Grid>
        </Grid>
        <Dialog
          open={historyDialogOpen}
          onClose={() => setHistoryDialogOpen(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 3,
              maxHeight: "50vh",
              overflow: "hidden",
            },
          }}
        >
          <DialogTitle
            sx={{
              fontSize: "1.25rem",
              fontWeight: "bold",
              color: "primary.main",
              gap: 2,
              bgcolor: "grey.50",
              borderBottom: "1px solid",
              borderColor: "divider",
              py: 2,
              display: 'flex',
              justifyContent: 'space-between',
              alignContent: 'center',
              alignItems: 'center',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Icon icon="material-symbols:history" style={{ fontSize: 20 }} />
              Memo History – {memoDetailsData?.memo_number}
            </Box>
            <Button
              onClick={() => setHistoryDialogOpen(false)}
              variant="outlined"
              color="primary"
              sx={{
                px: 3,
                py: 1,
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
              }}
            >
              Close
            </Button>
          </DialogTitle>
          <DialogContent
            sx={{
              px: 3,
              py: 2,
              maxHeight: "65vh",
              overflowY: "auto"
            }}
          >
            {memoDetailsData?.logs && memoDetailsData.logs.length > 0 ? (
              <Box
                sx={{
                  pr: 1,
                  position: "relative",
                }}
              >
                <Box
                  sx={{
                    position: "absolute",
                    left: 28,
                    top: 0,
                    bottom: 0,
                    width: "2px",
                    bgcolor: "divider",
                    zIndex: 0,
                  }}
                />
                {memoDetailsData.logs.map((log: any, index: number) => (
                  <Box
                    key={log.id}
                    sx={{ position: "relative", mb: 3, pl: 10 }}
                  >
                    <Avatar
                      sx={{
                        width: 40,
                        height: 40,
                        bgcolor: "primary.main",
                        color: "white",
                        fontSize: "0.875rem",
                        fontWeight: "bold",
                        position: "absolute",
                        top: 0,
                        left: 0,
                        zIndex: 1,
                        boxShadow: 2,
                      }}
                    >
                      {log.change_by.charAt(0)}
                    </Avatar>
                    <Card
                      sx={{
                        ml: 4,
                        border: "1px solid",
                        borderColor: "lightgray",
                        borderRadius: 2,
                        transition: "all 0.2s ease-in-out",
                        "&:hover": {
                          boxShadow: 4,
                          borderColor: "gray",
                        },
                      }}
                    >
                      <CardContent sx={{ p: 2.5 }}>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            mb: 1.5,
                          }}
                        >
                          <Box>
                            <Typography variant="subtitle1" fontWeight={600}>
                              {log.change_by}
                            </Typography>
                            <Box
                              sx={{ display: "flex", alignItems: "center", gap: 1 }}
                            >
                              <Icon
                                icon="material-symbols:schedule"
                                style={{ fontSize: 16, color: "#666" }}
                              />
                              <Typography
                                variant="body2"
                                sx={{ color: "text.secondary", fontSize: "0.8rem" }}
                              >
                                {moment(log.change_at).format(
                                  "MMM DD, YYYY - hh:mm A"
                                )}
                              </Typography>
                            </Box>
                          </Box>
                          <Chip
                            label={log.log_type}
                            color="primary"
                            size="small"
                            sx={{
                              fontWeight: 600,
                              textTransform: "uppercase",
                              letterSpacing: "0.5px",
                            }}
                          />
                        </Box>
                        <Box
                          sx={{
                            bgcolor: "grey.50",
                            border: "1px solid",
                            borderColor: "grey.200",
                            borderRadius: 2,
                            p: 2,
                          }}
                        >
                          <Typography
                            variant="body2"
                            sx={{
                              color: "text.primary",
                              lineHeight: 1.6,
                            }}
                          >
                            {log.description}
                          </Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  </Box>
                ))}
              </Box>
            ) : (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  py: 6,
                  textAlign: "center",
                }}
              >
                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    borderRadius: "50%",
                    bgcolor: "grey.100",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mb: 2,
                  }}
                >
                  <Icon
                    icon="material-symbols:history-off"
                    style={{ fontSize: 40, color: "#bbb" }}
                  />
                </Box>
                <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                  No History Found
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  There are no log entries for this memo yet.
                </Typography>
              </Box>
            )}
          </DialogContent>
        </Dialog>
        <Dialog
          open={stockPopUp}
          onClose={() => {
            setStockPopUp(!stockPopUp);
          }}
          aria-labelledby="alert-dialog-title"
          aria-describedby="alert-dialog-description"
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
            id="alert-dialog-title"
            sx={{ pl: 2, fontWeight: 'bold', fontSize: '1.5rem' }}
          >Add Stock
          </DialogTitle>
          <CardContent sx={{ padding: 2, height: '100%', overflowY: 'auto' }}>
            <StockSelector
              allStockData={allStockData}
              allPacketData={allPacketData}
              onSave={(data) => {
                editApi(data)
              }}
              companyId={memoDetailsData?.company_id}
              isloading={loading}
              onCancel={() => setStockPopUp(false)}
            />
          </CardContent>
        </Dialog>
        <Dialog
          open={restoreDialogOpen}
          onClose={() => {
            setRestoreDialogOpen(false);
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
              fontSize: '1.25rem',
              fontWeight: 'bold',
              color: 'primary.main',
              bgcolor: 'grey.50',
              borderBottom: '1px solid',
              borderColor: 'divider',
              py: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <Icon icon="material-symbols:restore" style={{ fontSize: 24 }} />
            Restore Stock
          </DialogTitle>
          <DialogContent sx={{ px: 3, py: 3 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Please review and adjust the quantity and weight for packet stocks before restoring.
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {restoreStockData.map((stock: any, index: number) => (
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
                          label="Quantity"
                          type="number"
                          size="small"
                          value={stock.restore_quantity}
                          onChange={(e) => {
                            const value = e.target.value;
                            if (/^\d*\.?\d*$/.test(value)) {
                              handleRestoreFieldChange(stock.stock_id, 'restore_quantity', value);
                            }
                          }}
                          InputProps={{
                            inputProps: { min: 0, max: stock.quantity, step: 1 }
                          }}
                          helperText={`Original: ${stock.quantity} | Max: ${stock.quantity}`}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Weight (Carat)"
                          type="number"
                          size="small"
                          value={stock.restore_weight}
                          onChange={(e) => {
                            const value = e.target.value;
                            if (/^\d*\.?\d*$/.test(value)) {
                              handleRestoreFieldChange(stock.stock_id, 'restore_weight', value);
                            }
                          }}
                          InputProps={{
                            inputProps: { min: 0, max: stock.weight, step: 0.01 }
                          }}
                          helperText={`Original: ${stock.weight} | Max: ${stock.weight}`}
                        />
                      </Grid>
                    </Grid>
                  ) : (
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        This diamond stock will be restored without modifications.
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                        <Chip label={`Quantity: ${stock.quantity}`} size="small" />
                        <Chip label={`Weight: ${stock.weight}`} size="small" />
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
            }}
          >
            <Button
              variant="outlined"
              onClick={() => {
                setRestoreDialogOpen(false);
                setRestoreStockData([]);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleRestoreSubmit}
              startIcon={<Icon icon="material-symbols:restore" />}
            >
              Confirm Restore
            </Button>
          </Box>
        </Dialog>
        <Dialog
          open={deleteDialogOpen}
          onClose={deleteLoading ? undefined : () => {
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
            Delete Stock from Memo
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
                            <strong>Price per Carat:</strong> ${Number(stock.stock_price || 0).toFixed(4)}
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
                        <Chip label={`Price: $${Number(stock.stock_price || 0).toFixed(4)}`} size="small" color="primary" />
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
              disabled={deleteLoading}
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
              disabled={deleteLoading}
              startIcon={deleteLoading ? <Icon icon="eos-icons:loading" /> : <Icon icon="material-symbols:delete" />}
            >
              {deleteLoading ? 'Deleting...' : 'Confirm Delete'}
            </Button>
          </Box>
        </Dialog>
      </Grid>
      <DeleteDataModel
        title="Are you sure you want to delete selected stocks from memo ?"
        showModel={showModel}
        toggle={(show: any) => setShowModel(show)}
        onClick={() => deleteApi()}
        isloading={deleteLoading}
      />
    </>
  );
};

export default OrderDetails;