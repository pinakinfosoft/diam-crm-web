/* eslint-disable react-hooks/exhaustive-deps */
import { Icon } from "@iconify/react"
import {
  Avatar, Button, Card, CardContent, CardHeader, Checkbox, Chip,
  Divider, FormControl, FormControlLabel, Grid, IconButton, MenuItem, Paper, Select, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip, Typography
} from "@mui/material"
import { Box } from "@mui/system"
import moment from "moment"
import Router, { useRouter } from "next/router"
import { useEffect, useRef, useState } from "react"
import { toast } from "react-hot-toast"
import { DEFAULT_STATUS_CODE_SUCCESS } from "src/AppConstants"
import { ADD_INVOICE, GET_MEMO_DETAILS, GET_USER_ALL_MEMO, UPDATE_MEMO_DESCRIPTION } from "src/services/AdminServices"
import EditIcon from '@mui/icons-material/Edit';
import InputControlField from "src/customComponents/InputControlledField"
import DateControlFieldForm from 'src/customComponents/dateControlledField'
import * as yup from 'yup';
import { useForm } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import BackArrow from "src/customComponents/components/back-arrow"

const CreateInvoicePage = () => {

  // ********* State  ********* //
  const [memoDetailsData, setMemoDetailsData] = useState<any>();
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [editProductList, setEditProductList] = useState<any>();
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [editPricingId, setEditPricingId] = useState(null);
  const [totalPrice, setTotalPrice] = useState<any>('');
  const [editWeightId, setEditWeightId] = useState(null);
  const [weight, setWeight] = useState('');
  const [editQuantityId, setEditQuantityId] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [finalTotalPrice, setFinalTotalPrice] = useState(0);
  const [customerMemoList, setCustomerMemoList] = useState<any[]>([]);
  const [customerMemoSearchText, setCustomerMemoSearchText] = useState('');
  const [selectedMemoForDetail, setSelectedMemoForDetail] = useState<any[]>([]);
  const [selectedMemoDetails, setSelectedMemoDetails] = useState<any[]>([]);
  const [selectedDetailRows, setSelectedDetailRows] = useState<any[]>([]);
  const [manuallyAddedStocks, setManuallyAddedStocks] = useState<any[]>([]);
  const [addedStockIds, setAddedStockIds] = useState<Set<string>>(new Set());
  const [editingDescriptions, setEditingDescriptions] = useState<{ [key: string]: boolean }>({});
  const [editedDescriptions, setEditedDescriptions] = useState<{ [key: string]: string }>({});
  const [memosWithAvailableItems, setMemosWithAvailableItems] = useState<Set<string>>(new Set());
  const [applyTax, setApplyTax] = useState(false);
  const [copiedCellKey, setCopiedCellKey] = useState<string | null>(null);

  const normalizeMemoId = (id: any) => String(id);

  // ********* Constants ********* //
  const router = useRouter();
  const { memoId, selectedStocks }: any = router.query;
  const Schema = yup.object().shape({
    contact: yup.string().nullable(),
    salesperson: yup.string().nullable(),
    ship_via: yup.string().nullable(),
    report_date: yup.string().required('Report date is required').test(
      'report-date-after-invoice-created-date',
      'Report date cannot be before Invoice created date',
      function (value) {
        const { invoice_created_at } = this.parent;
        if (!value || !invoice_created_at) return true;

        return value >= invoice_created_at;
      }
    ),
    invoice_created_at: yup.string().nullable(),
    cust_order: yup.string().nullable(),
    tracking: yup.string().nullable(),
    discount: yup.string().nullable().test(
      'discount-validation',
      'Discount amount should be less than total item price',
      function (value) {
        if (!value || value === '' || value === '0') return true;
        const discountValue = Number(value);

        return discountValue <= combinedTotalPrice;
      }
    ),
    shippingCharge: yup.string().nullable(),
  });
  const defaultValues: any = {
    contact: '',
    salesperson: '',
    ship_via: '',
    report_date: '',
    invoice_created_at: '',
    cust_order: '',
    tracking: '',
    discount: '',
    shippingCharge: '',
  };
  const {
    control,
    handleSubmit,
    clearErrors,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(Schema)
  });
  const combinedTotalPrice = selectedRows.reduce(
    (acc, product) => acc + (Number(product.stock_price) || 0) * (Number(product.weight) || 0),
    0
  );
  const DiscountData = Number(watch("discount") || 0);
  const ShippingCHargeData = Number(watch("shippingCharge") || 0);
  const invoiceCreatedDate = watch('invoice_created_at');
  const reportDate = watch('report_date');
  const previousInvoiceCreatedDateRef = useRef(defaultValues.invoice_created_at);
  const route = useRouter()

  useEffect(() => {
    if (!copiedCellKey) return;

    const timer = window.setTimeout(() => {
      setCopiedCellKey(null);
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [copiedCellKey]);

  // ********* Functions  ********* //
  const getMemoDetailsApi = async () => {
    try {
      const data = await GET_MEMO_DETAILS(memoId);
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        setMemoDetailsData(data?.data);
        setValue('contact', data?.data?.contact);
        setValue('salesperson', data?.data?.salesperson);
        setValue('ship_via', data?.data?.ship_via);
        setValue('cust_order', data?.data?.cust_order);
        setValue('tracking', data?.data?.tracking);
        setValue('shippingCharge', data?.data?.shipping_charge);
        setValue('discount', data?.data?.discount);
      } else {
        toast.error(data?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message);
    }
  };

  const getCustomerMemoList = async (customerId: any, searchText: string = '') => {
    try {
      const payload = {
        per_page_rows: 1000,
        current_page: 1,
        search_text: searchText.trim(),
      };
      const data = await GET_USER_ALL_MEMO(payload, customerId, memoDetailsData?.company_id);
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        const memos = data?.data?.result || [];
        setCustomerMemoList(memos);

        // Check each memo for available items
        const filteredMemos = memos.filter((memo: any) => memo.memo_number !== memoDetailsData?.memo_number);
        if (filteredMemos.length > 0) {
          checkMemosForAvailableItems(filteredMemos.map((m: any) => normalizeMemoId(m.id)));
        } else {
          setMemosWithAvailableItems(new Set());
        }
      } else {
        toast.error(data?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message);
    }
  };

  const checkMemosForAvailableItems = async (memoIds: any[]) => {
    try {
      const promises = memoIds.map(memoId => GET_MEMO_DETAILS(Number(memoId)));
      const results = await Promise.all(promises);

      const newMemosWithItems = new Set<string>();
      results.forEach((result) => {
        if (result.code === DEFAULT_STATUS_CODE_SUCCESS) {
          const memo = result?.data;
          const hasAvailableItems = memo.memo_details?.some((item: any) =>
            (item.status === 'available' || item.status === 'memo') &&
            item.is_return === '0' &&
            item.is_sold !== '1'
          );
          if (hasAvailableItems) {
            newMemosWithItems.add(normalizeMemoId(memo.id));
          }
        }
      });
      setMemosWithAvailableItems(newMemosWithItems);
    } catch (e: any) {
      console.error('Error checking memos:', e);
    }
  };

  const getMemoDetailsForPopup = async (memoIds: any[]) => {
    try {
      const promises = memoIds.map(memoId => GET_MEMO_DETAILS(Number(memoId)));
      const results = await Promise.all(promises);
      const memoDetailsArray = results
        .filter(data => data.code === DEFAULT_STATUS_CODE_SUCCESS)
        .map(data => ({
          ...data?.data,
          id: normalizeMemoId(data?.data?.id)
        }));

      setSelectedMemoDetails(memoDetailsArray);

      // Update tracking of which memos have available items (excluding already added items)
      const newMemosWithItems = new Set(memosWithAvailableItems);
      memoDetailsArray.forEach((memo: any) => {
        const hasAvailableItems = memo.memo_details?.some((item: any) =>
          !addedStockIds.has(`${item.stock}_${item.stock_type}`) &&
          (item.status === 'available' || item.status === 'memo') &&
          item.is_return === '0'
        );
        if (hasAvailableItems) {
          newMemosWithItems.add(normalizeMemoId(memo.id));
        } else {
          // Remove memo from the set if it no longer has available items
          newMemosWithItems.delete(normalizeMemoId(memo.id));
        }
      });
      setMemosWithAvailableItems(newMemosWithItems);
    } catch (e: any) {
      toast.error(e?.data?.message);
    }
  };

  const addInvoiceApi = async (data: any) => {
    setLoading(true);
    const memoIdArray = selectedMemoForDetail.length > 0
      ? [Number(memoDetailsData?.id), ...selectedMemoForDetail.map((id: any) => Number(id))]
      : [Number(memoDetailsData?.id)];
    const payload = {
      "invoice_creation_type": "mixed",
      "memo_ids": memoIdArray,
      "customer_id": memoDetailsData?.customer_id,
      "contact": data?.contact,
      "salesperson": data?.salesperson,
      "ship_via": data?.ship_via,
      "report_date": data?.report_date,
      ...(data?.invoice_created_at && { invoice_created_at: data.invoice_created_at }),
      "cust_order": data?.cust_order,
      "tracking": data?.tracking,
      'remarks': memoDetailsData?.remarks,
      'paid_amount': 0,
      'payment_due_date': data?.report_date,
      ...(memoDetailsData?.company_id && { company_id: memoDetailsData?.company_id }),
      ...(data?.discount && { discount: data.discount }),
      ...(data?.shippingCharge && { shipping_charge: data.shippingCharge }),
      stock_list: selectedRows?.map((t: any) => ({
        stock_id: t?.stock_id,
        stock_type: t?.stock_type,
        rate: t?.stock_price ? t?.stock_price : 0,
        weight: Number(t?.weight),
        quantity: t?.quantity !== "0" ? Number(t?.quantity) : 1,
        description: t?.description || '',
      })),
      apply_tax: applyTax
    };
    try {
      const data = await ADD_INVOICE(payload);
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        toast.success('Invoice created successfully');
        router.push(`/invoice`);
      } else {
        toast.error(data?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (data: any) => {
    if (selectedRows.length === 0) {
      toast.error('Please select at least one item for invoice');

      return;
    }
    addInvoiceApi(data);
  };

  const handleDetailRowCheckboxChange = (selectedRow: any, memoId: any) => {
    const normalizedMemoId = normalizeMemoId(memoId);
    setSelectedDetailRows((prevSelected: any) => {
      const isAlreadySelected = prevSelected.some(
        (row: any) =>
          row.stock === selectedRow.stock &&
          row.stock_type === selectedRow.stock_type &&
          normalizeMemoId(row.memo_id) === normalizedMemoId
      );
      const updatedSelection = isAlreadySelected
        ? prevSelected.filter((row: any) =>
          !(row.stock === selectedRow.stock &&
            row.stock_type === selectedRow.stock_type &&
            normalizeMemoId(row.memo_id) === normalizedMemoId)
        )
        : [...prevSelected, { ...selectedRow, memo_id: normalizedMemoId }];

      return updatedSelection;
    });
  };

  const handleCopyCellValue = async (value: string | number | null | undefined, cellKey: string) => {
    const hasValue = value !== null && value !== undefined && String(value).trim() !== '';
    if (!hasValue) return;

    const valueToCopy = String(value);

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(valueToCopy);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = valueToCopy;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }

      setCopiedCellKey(cellKey);
    } catch {
      setCopiedCellKey(null);
    }
  };

  const handleAddToInvoice = () => {
    if (selectedDetailRows.length === 0) {
      toast.error('Please select at least one item to add');

      return;
    }
    const processedStocks: any[] = [];
    const packetStockMap = new Map<string, any>();
    selectedDetailRows.forEach(row => {
      if (row.stock_type === 'packet') {
        const stockKey = row.stock.toString();
        if (packetStockMap.has(stockKey)) {
          const existing = packetStockMap.get(stockKey);
          existing.weight = (parseFloat(existing.weight) + parseFloat(row.weight)).toFixed(2);
          existing.quantity = (parseFloat(existing.quantity) + parseFloat(row.quantity)).toString();
        } else {
          packetStockMap.set(stockKey, {
            ...row,
            isManuallyAdded: true,
          });
        }
      } else {
        processedStocks.push({
          ...row,
          isManuallyAdded: true,
        });
      }
    });
    packetStockMap.forEach(packet => {
      processedStocks.push(packet);
    });
    const updatedSelectedRows = [...selectedRows];
    processedStocks.forEach(newStock => {
      if (newStock.stock_type === 'packet') {
        const existingIndex = updatedSelectedRows.findIndex(
          existing => existing.stock === newStock.stock && existing.stock_type === 'packet'
        );
        if (existingIndex !== -1) {
          const existing = updatedSelectedRows[existingIndex];
          updatedSelectedRows[existingIndex] = {
            ...existing,
            weight: (parseFloat(existing.weight) + parseFloat(newStock.weight)).toFixed(2),
            quantity: (parseFloat(existing.quantity) + parseFloat(newStock.quantity)).toString(),
          };
        } else {
          updatedSelectedRows.push(newStock);
        }
      } else {
        updatedSelectedRows.push(newStock);
      }
    });
    const newAddedIds = new Set(addedStockIds);
    selectedDetailRows.forEach(row => {
      newAddedIds.add(`${row.stock}_${row.stock_type}`);
    });
    setSelectedRows(updatedSelectedRows);
    const newManuallyAdded = processedStocks.filter(stock =>
      !manuallyAddedStocks.some(existing =>
        existing.stock === stock.stock && existing.stock_type === stock.stock_type
      )
    );
    setManuallyAddedStocks(prev => [...prev, ...newManuallyAdded]);
    setAddedStockIds(newAddedIds);
    setSelectedDetailRows([]);
    toast.success(`${selectedDetailRows.length} item(s) added to invoice`);

    // Re-check memos for available items after adding items to invoice
    if (selectedMemoForDetail.length > 0) {
      getMemoDetailsForPopup(selectedMemoForDetail);
    }
  };

  const handleRemoveManualStock = (stockToRemove: any) => {
    setSelectedRows(prev =>
      prev.filter(row =>
        !(row.stock === stockToRemove.stock &&
          row.stock_type === stockToRemove.stock_type &&
          row.isManuallyAdded)
      )
    );
    setManuallyAddedStocks(prev =>
      prev.filter(row =>
        !(row.stock === stockToRemove.stock && row.stock_type === stockToRemove.stock_type)
      )
    );
    const newAddedIds = new Set(addedStockIds);
    newAddedIds.delete(`${stockToRemove.stock}_${stockToRemove.stock_type}`);
    setAddedStockIds(newAddedIds);
    toast.success('Item removed from invoice');

    // Re-check memos for available items after removing items from invoice
    if (selectedMemoForDetail.length > 0) {
      getMemoDetailsForPopup(selectedMemoForDetail);
    }
  };

  const handleQuanity = (product: any) => {
    setEditProductList(product);
    setEditQuantityId(product.stock_id);
    setQuantity(product?.quantity);
  };

  const handleWeight = (product: any) => {
    setEditProductList(product);
    setEditWeightId(product.stock_id);
    setWeight(product?.weight);
  };

  const handleEdit = (product: any) => {
    setEditProductList(product);
    setEditingProductId(product.stock_id);
    setPrice(product?.stock_price);
  };

  const handleEditData = (product: any) => {
    setEditPricingId(product.stock_id);
    setEditProductList(product);
    setTotalPrice((product?.stock_price * product?.weight)?.toFixed(2));
  };

  const handleEnterPrice = (e: any) => {
    const updatedProductList = selectedRows.map((product) =>
      product.stock_id === editProductList.stock_id
        ? { ...product, stock_price: (totalPrice / product?.weight)?.toFixed(4) }
        : product
    );
    setSelectedRows(updatedProductList);
    setEditPricingId(null);
  };

  const handleCancelPrice = (e: any) => {
    setEditPricingId(null);
  };

  const handleQuantityEnter = (e: any) => {
    const parsedQuantity = Number(quantity);
    const originalQuantity = memoDetailsData?.memo_details?.find((t: any) => t?.stock_id === editProductList?.stock_id)?.quantity
    if (parsedQuantity > Number(originalQuantity)) {
      toast.error('Quantity must be less than original product Quantity');

      return;
    }
    const updatedProductList = selectedRows.map((product) =>
      product.stock_id === editProductList.stock_id
        ? { ...product, quantity: quantity }
        : product
    );
    setSelectedRows(updatedProductList);
    setEditQuantityId(null);
  };

  const handleWeightEnter = (e: any) => {
    const parsedWeight = Number(weight);
    const originalProduct = memoDetailsData?.memo_details?.find((t: any) => t?.stock_id === editProductList?.stock_id);
    const maxAllowedWeight = originalProduct?.default_weight || originalProduct?.weight;

    if (parsedWeight > maxAllowedWeight) {
      toast.error('Open/Qty must be less than or equal to total packet weight');

      return;
    }
    const updatedProductList = selectedRows.map((product) =>
      product.stock_id === editProductList.stock_id
        ? { ...product, weight: weight }
        : product
    );
    setSelectedRows(updatedProductList);
    setEditWeightId(null);
  };

  const handleRedirect = () => {
    route.back()
  }

  const handleEnter = (e: any) => {
    const updatedProductList = selectedRows.map((product) =>
      product.stock_id === editProductList.stock_id
        ? { ...product, stock_price: price }
        : product
    );
    setSelectedRows(updatedProductList);
    setEditingProductId(null);
  };

  const handleQuantityCancel = (e: any) => {
    const updatedProductList = selectedRows.map((product) =>
      product.stock_id === editProductList.stock_id
        ? { ...product, quantity: product?.quantity }
        : product
    );
    setSelectedRows(updatedProductList);
    setEditQuantityId(null);
    setQuantity('');
  };

  const handleWeightCancel = (e: any) => {
    const updatedProductList = selectedRows.map((product) =>
      product.stock_id === editProductList.stock_id
        ? { ...product, weight: product?.weight }
        : product
    );
    setSelectedRows(updatedProductList);
    setEditWeightId(null);
    setWeight('');
  };

  const handleCancel = (e: any) => {
    const updatedProductList = selectedRows.map((product) =>
      product.stock_id === editProductList.stock_id
        ? { ...product, stock_price: product?.stock_price }
        : product
    );
    setSelectedRows(updatedProductList);
    setEditingProductId(null);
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

        // Update the description in selectedRows
        const updatedRows = selectedRows.map((product) =>
          product.stock_id === row.stock_id && product.stock_type === row.stock_type
            ? { ...product, description: newDescription }
            : product
        );
        setSelectedRows(updatedRows);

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

      } else {
        toast.error(response?.message || 'Failed to update description');
      }
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to update description');
    }
  };

  // ********* UseEffect  ********* //
  useEffect(() => {
    if (DiscountData > 0 && combinedTotalPrice < DiscountData) {
      // Only calculate final price, don't show toast here
      setFinalTotalPrice(combinedTotalPrice);
    } else {
      const priceAfterDiscount = combinedTotalPrice - DiscountData;
      const finalValue = priceAfterDiscount + ShippingCHargeData;
      setFinalTotalPrice(finalValue);
    }
  }, [combinedTotalPrice, DiscountData, ShippingCHargeData]);

  useEffect(() => {
    if (memoId) {
      getMemoDetailsApi();
    }
  }, [memoId]);

  useEffect(() => {
    if (memoDetailsData?.customer_id) {
      const debounceTimer = window.setTimeout(() => {
        getCustomerMemoList(memoDetailsData.customer_id, customerMemoSearchText);
      }, 350);

      return () => window.clearTimeout(debounceTimer);
    }
  }, [memoDetailsData?.customer_id, customerMemoSearchText]);

  useEffect(() => {
    if (memoDetailsData?.memo_number && selectedMemoForDetail.length > 0) {
      const currentMemoNumber = memoDetailsData.memo_number;
      const filtered = selectedMemoForDetail.filter(id => {
        const memo = customerMemoList.find(m => normalizeMemoId(m.id) === normalizeMemoId(id));

        return memo?.memo_number !== currentMemoNumber;
      });
      if (filtered.length !== selectedMemoForDetail.length) {
        setSelectedMemoForDetail(filtered);
        if (filtered.length > 0) {
          getMemoDetailsForPopup(filtered);
        } else {
          setSelectedMemoDetails([]);
        }
      }
    }
  }, [memoDetailsData?.memo_number, customerMemoList]);

  useEffect(() => {
    if (selectedStocks && memoDetailsData?.memo_details) {
      try {
        const stockIds = JSON.parse(selectedStocks);
        const preselectedStocks = memoDetailsData.memo_details.filter((stock: any) =>
          stockIds.includes(stock.stock)
        );
        setSelectedRows(preselectedStocks);
      } catch (e) {
      }
    }
  }, [selectedStocks, memoDetailsData?.memo_details]);

  useEffect(() => {
    const previousInvoiceCreatedDate = previousInvoiceCreatedDateRef.current;
    const hasInvoiceCreatedDateChanged = previousInvoiceCreatedDate !== invoiceCreatedDate;

    if (hasInvoiceCreatedDateChanged && reportDate) {
      setValue('report_date', '', { shouldDirty: true, shouldValidate: false });
      clearErrors('report_date');
    }

    previousInvoiceCreatedDateRef.current = invoiceCreatedDate;
  }, [clearErrors, invoiceCreatedDate, reportDate, setValue]);

  const getMemoOptionById = (id: any) => {
    const normalizedId = normalizeMemoId(id);

    return customerMemoList.find((memo: any) => normalizeMemoId(memo.id) === normalizedId)
      || selectedMemoDetails.find((memo: any) => normalizeMemoId(memo.id) === normalizedId);
  };

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <BackArrow fallbackPath='/stock' tooltipTitle='Back to Stock List' size='md' onClick={handleRedirect} />
        <h2 style={{ marginTop: 10, marginBottom: 10 }}>Back</h2>
      </Box>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
            <CardHeader
              title={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    Create Invoice from Memo #{memoDetailsData?.memo_number}
                  </Typography>
                </Box>
              }
            />
            <Divider />
            <CardContent sx={{ p: 3 }}>
              {(() => {
                if (!memoDetailsData?.customer_id) return null;

                // Filter memos: exclude current memo and only include memos with available items
                const filteredCustomerMemos = (customerMemoList || []).filter((memo: any) =>
                  memo.memo_number !== memoDetailsData?.memo_number &&
                  memosWithAvailableItems.has(normalizeMemoId(memo.id))
                );
                const searchMatchesCurrentMemoOnly = customerMemoSearchText.trim() !== ''
                  && filteredCustomerMemos.length === 0
                  && (customerMemoList || []).some((memo: any) => memo.memo_number === memoDetailsData?.memo_number);

                return (
                  <Box sx={{
                    mb: 3,
                    p: 2.5,
                    bgcolor: '#f8f9fa',
                    borderColor: 'divider',
                    borderRadius: 2
                  }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                        View Other Memos from Customer
                      </Typography>
                    </Box>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          size="small"
                          value={customerMemoSearchText}
                          onChange={(e) => setCustomerMemoSearchText(e.target.value)}
                          placeholder="Search"
                          sx={{
                            bgcolor: 'white',
                            borderRadius: 1.5,
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderColor: 'divider'
                            },
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: 'primary.main'
                            },
                            '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: 'primary.main',
                              borderWidth: '2px'
                            }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormControl fullWidth size="medium">
                          <Select
                            labelId="memo-select-invoice-label"
                            id="memo-select-invoice"
                            multiple
                            value={selectedMemoForDetail}
                            size="small"
                            onChange={(e) => {
                              const value = (e.target.value as any[]).map((id: any) => normalizeMemoId(id));
                              const previousValue = selectedMemoForDetail;
                              const removedMemoIds = previousValue.filter(id => !value.includes(id));
                              if (removedMemoIds.length > 0) {
                                setSelectedRows(prevRows =>
                                  prevRows.filter(row => {
                                    return !row.memo_id || !removedMemoIds.includes(normalizeMemoId(row.memo_id));
                                  })
                                );
                                setManuallyAddedStocks(prev =>
                                  prev.filter(stock =>
                                    !stock.memo_id || !removedMemoIds.includes(normalizeMemoId(stock.memo_id))
                                  )
                                );
                                setAddedStockIds(prevIds => {
                                  const newIds = new Set(prevIds);
                                  selectedRows.forEach(row => {
                                    if (row.memo_id && removedMemoIds.includes(normalizeMemoId(row.memo_id))) {
                                      newIds.delete(`${row.stock}_${row.stock_type}`);
                                    }
                                  });

                                  return newIds;
                                });
                                setSelectedDetailRows(prevSelected =>
                                  prevSelected.filter(row =>
                                    !removedMemoIds.includes(normalizeMemoId(row.memo_id))
                                  )
                                );
                                toast.success('Removed items from unselected memo(s)');
                              }
                              setSelectedMemoForDetail(value);
                              if (value.length > 0) {
                                getMemoDetailsForPopup(value);
                              } else {
                                setSelectedMemoDetails([]);
                                setSelectedDetailRows([]);
                              }
                            }}
                            displayEmpty
                            renderValue={(selected) => {
                              if (selected.length === 0) {
                                return (
                                  <Typography sx={{ color: 'text.secondary', fontSize: '0.95rem' }}>
                                    Select memos to view their items
                                  </Typography>
                                );
                              }

                              return (
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                  {(selected as any[]).map((value) => {
                                    const memo = getMemoOptionById(value);
                                    if (memo?.memo_number === memoDetailsData?.memo_number) {
                                      return null;
                                    }

                                    return (
                                      <Chip
                                        key={value}
                                        label={memo?.memo_number || `Memo #${value}`}
                                        size="small"
                                        color="primary"
                                        variant="outlined"
                                        sx={{
                                          height: '28px',
                                          fontWeight: 600
                                        }}
                                        onDelete={(e) => {
                                          e.stopPropagation();
                                          const newSelected = selected.filter(id => id !== value);
                                          setSelectedRows(prevRows =>
                                            prevRows.filter(row => normalizeMemoId(row.memo_id) !== value)
                                          );
                                          setManuallyAddedStocks(prev =>
                                            prev.filter(stock => normalizeMemoId(stock.memo_id) !== value)
                                          );
                                          setAddedStockIds(prevIds => {
                                            const newIds = new Set(prevIds);
                                            selectedRows.forEach(row => {
                                              if (normalizeMemoId(row.memo_id) === value) {
                                                newIds.delete(`${row.stock}_${row.stock_type}`);
                                              }
                                            });

                                            return newIds;
                                          });
                                          setSelectedDetailRows(prevSelected =>
                                            prevSelected.filter(row => normalizeMemoId(row.memo_id) !== value)
                                          );
                                          setSelectedMemoForDetail(newSelected);
                                          if (newSelected.length > 0) {
                                            getMemoDetailsForPopup(newSelected);
                                          } else {
                                            setSelectedMemoDetails([]);
                                            setSelectedDetailRows([]);
                                          }
                                          toast.success('Removed items from unselected memo');
                                        }}
                                      />
                                    );
                                  })}
                                </Box>
                              );
                            }}
                            sx={{
                              bgcolor: 'white',
                              borderRadius: 1.5,
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderColor: 'divider'
                              },
                              '&:hover .MuiOutlinedInput-notchedOutline': {
                                borderColor: 'primary.main'
                              },
                              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                borderColor: 'primary.main',
                                borderWidth: '2px'
                              }
                            }}
                            MenuProps={{
                              PaperProps: {
                                sx: {
                                  maxHeight: 400,
                                  mt: 1,
                                  borderRadius: 1.5,
                                  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
                                  '& .MuiList-root': {
                                    py: 1
                                  }
                                }
                              }
                            }}
                          >
                            {filteredCustomerMemos.length === 0 ? (
                              <MenuItem disabled>
                                {customerMemoSearchText.trim()
                                  ? searchMatchesCurrentMemoOnly
                                    ? 'Only current memo matched; current memo is excluded here'
                                    : 'No memos found for this search'
                                  : 'No other memo available for this customer'}
                              </MenuItem>
                            ) : filteredCustomerMemos.map((memo: any) => (
                              <MenuItem
                                key={memo.id}
                                value={normalizeMemoId(memo.id)}
                                sx={{
                                  py: 1.5,
                                  px: 2,
                                  mx: 1,
                                  borderRadius: 1,
                                  mb: 0.5,
                                  '&:hover': {
                                    bgcolor: '#fff0f6 !important'
                                  },
                                  '&.Mui-selected': {
                                    bgcolor: '#fae4ef !important',
                                    '&:hover': {
                                      bgcolor: '#f7d8e8 !important'
                                    }
                                  }
                                }}
                              >
                                <Checkbox
                                  checked={selectedMemoForDetail.includes(normalizeMemoId(memo.id))}
                                  sx={{ mr: 1.5 }}
                                />
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                                  <Typography sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
                                    {memo.memo_number}
                                  </Typography>
                                  <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                                    <Chip
                                      label={memo.status}
                                      size="small"
                                      color={memo.status === 'active' ? 'success' : memo.status === 'close' ? 'error' : 'default'}
                                      sx={{
                                        textTransform: 'capitalize',
                                        fontWeight: 600,
                                        height: '24px'
                                      }}
                                    />
                                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
                                      {moment(memo.created_at).format('DD-MM-YYYY')}
                                    </Typography>
                                  </Box>
                                </Box>
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                    </Grid>
                  </Box>
                );
              })()}
              {(() => {
                // Check if there are any memos with available items
                const memosWithItems = selectedMemoDetails?.filter((memo: any) => {
                  const hasItems = memo.memo_details?.some((item: any) =>
                    !addedStockIds.has(`${item.stock}_${item.stock_type}`) &&
                    (item.status === 'available' || item.status === 'memo') &&
                    item.is_return === '0'
                  );

                  return hasItems;
                }) || [];

                if (memosWithItems.length === 0 || selectedMemoForDetail?.length === 0) {
                  return null;
                }

                return (
                  <Box sx={{ mb: 3 }}>
                    <Box sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      mb: 2,
                      p: 2,
                      bgcolor: 'white',
                      borderRadius: 2,
                      borderColor: 'divider'
                    }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          Available Items from Selected Memos
                        </Typography>
                        <Chip
                          label={`${selectedMemoDetails.filter((memo: any) => {
                            const hasItems = memo.memo_details?.some((item: any) =>
                              !addedStockIds.has(`${item.stock}_${item.stock_type}`) &&
                              (item.status === 'available' || item.status === 'memo') &&
                              item.is_return === '0'
                            );

                            return hasItems;
                          }).length} memo(s)`}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      </Box>
                      {selectedDetailRows.length > 0 && (
                        <Button
                          variant="contained"
                          color="primary"
                          size="large"
                          startIcon={<Icon icon="material-symbols:add-circle-outline" />}
                          onClick={handleAddToInvoice}
                          sx={{
                            fontWeight: 600,
                            px: 3,
                            boxShadow: 2,
                            '&:hover': {
                              boxShadow: 4
                            }
                          }}
                        >
                          Add {selectedDetailRows.length} Item(s) to Invoice
                        </Button>
                      )}
                    </Box>
                    {selectedMemoDetails.map((memoDetail: any, memoIndex: number) => {
                      // Filter available items for this memo
                      const availableItems = memoDetail.memo_details?.filter((item: any) =>
                        !addedStockIds.has(`${item.stock}_${item.stock_type}`) &&
                        (item.status === 'available' || item.status === 'memo') &&
                        item.is_return === '0'
                      ) || [];

                      // Skip rendering this memo card if no items are available
                      if (availableItems.length === 0) {
                        return null;
                      }

                      return (
                        <Card
                          key={memoIndex}
                          sx={{
                            mb: 2,
                            borderRadius: 2,
                            overflow: 'hidden',
                            border: '1px solid lightgray',
                            borderColor: 'divider',
                            boxShadow: 1,
                            '&:hover': {
                              boxShadow: 3
                            }
                          }}
                        >
                          <CardHeader
                            title={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Chip
                                  label={memoIndex + 1}
                                  size="small"
                                  color="primary"
                                  sx={{
                                    fontWeight: 700,
                                    width: 32,
                                    height: 32,
                                    borderRadius: '50%',
                                    '& .MuiChip-label': {
                                      px: 0
                                    }
                                  }}
                                />
                                <Typography variant="subtitle1" sx={{ fontWeight: 700, fontSize: '1rem' }}>
                                  {memoDetail.memo_number}
                                </Typography>
                                <Chip
                                  label={memoDetail.status}
                                  size="small"
                                  color={memoDetail.status === 'active' ? 'success' : memoDetail.status === 'close' ? 'error' : 'default'}
                                  sx={{
                                    textTransform: 'capitalize',
                                    fontWeight: 600
                                  }}
                                />
                                <Chip
                                  icon={<Icon icon="mdi:package-variant-closed" style={{ fontSize: '16px' }} />}
                                  label={`${memoDetail.memo_details?.filter((item: any) =>
                                    !addedStockIds.has(`${item.stock}_${item.stock_type}`) &&
                                    item.status === 'available' &&
                                    item.is_return === '0'
                                  ).length || 0} items`}
                                  size="small"
                                  variant="outlined"
                                  color="primary"
                                  sx={{ fontWeight: 600 }}
                                />
                              </Box>
                            }
                            sx={{
                              bgcolor: '#f8f9fa',
                              py: 1.5
                            }}
                          />
                          <TableContainer
                            sx={{
                              maxHeight: 350,
                              '&::-webkit-scrollbar': { width: 8, height: 8 },
                              '&::-webkit-scrollbar-track': {
                                backgroundColor: '#f1f1f1',
                                borderRadius: 4
                              },
                              '&::-webkit-scrollbar-thumb': {
                                backgroundColor: '#c1c1c1',
                                borderRadius: 4,
                                '&:hover': {
                                  backgroundColor: '#a1a1a1'
                                }
                              },
                            }}
                          >
                            <Table stickyHeader size="small">
                              <TableHead>
                                <TableRow>
                                  <TableCell align="center" sx={{
                                    fontWeight: 700,
                                    bgcolor: '#e3f2fd',
                                    color: 'primary.main',
                                    fontSize: '0.75rem',
                                    minWidth: 60,
                                    py: 1.5,
                                    borderBottom: '2px solid',
                                    borderColor: 'primary.main'
                                  }}>SELECT</TableCell>
                                  <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>IMAGE</TableCell>
                                  <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>STOCK ID</TableCell>
                                  <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>TYPE</TableCell>
                                  <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>SHAPE</TableCell>
                                  <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>COLOR</TableCell>
                                  <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>CLARITY</TableCell>
                                  <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>QTY</TableCell>
                                  <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>WEIGHT</TableCell>
                                  <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>PRICE/CT</TableCell>
                                  <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>TOTAL</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {(() => {
                                  const filteredItems = memoDetail.memo_details?.filter((item: any) =>
                                    !addedStockIds.has(`${item.stock}_${item.stock_type}`) &&
                                    (item.status === 'available' || item.status === 'memo') &&
                                    item.is_return === '0'
                                  ) || [];

                                  if (filteredItems.length === 0) {
                                    return (
                                      <TableRow>
                                        <TableCell colSpan={11} align="center" sx={{ py: 4 }}>
                                          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                                            <Icon icon="mdi:information-outline" style={{ fontSize: '40px', color: '#bbb' }} />
                                            <Typography variant="body2" color="text.secondary">
                                              No stocks data available
                                            </Typography>
                                          </Box>
                                        </TableCell>
                                      </TableRow>
                                    );
                                  }

                                  return filteredItems.map((item: any, index: number) => (
                                    <TableRow
                                      key={index}
                                      sx={{
                                        '&:hover': {
                                          bgcolor: '#f5f5f5'
                                        },
                                        '&:nth-of-type(even)': {
                                          bgcolor: '#fafafa'
                                        }
                                      }}
                                    >
                                      <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                                        <Checkbox
                                          size="small"
                                          checked={selectedDetailRows.some(
                                            (row: any) =>
                                              row.stock === item.stock &&
                                              row.stock_type === item.stock_type &&
                                              normalizeMemoId(row.memo_id) === normalizeMemoId(memoDetail.id)
                                          )}
                                          onChange={() => handleDetailRowCheckboxChange(item, memoDetail.id)}
                                          disabled={item.is_deleted === '1' || item.status === 'sold'}
                                        />
                                      </TableCell>
                                      <TableCell
                                        align="center"
                                        sx={{ cursor: 'pointer' }}
                                        onClick={() => {
                                          if (item.is_deleted !== '1') {
                                            const encodedId = Buffer?.from(item?.stock.toString(), 'utf-8').toString('base64');
                                            window.open(
                                              item.stock_type === 'packet'
                                                ? `/packetDiamondDetail?packetId=${encodedId}`
                                                : `/stockDetail?stockId=${encodedId}`,
                                              '_blank'
                                            );
                                          }
                                        }}
                                      >
                                        <Avatar
                                          src={item.image}
                                          sx={{
                                            width: 36,
                                            height: 36,
                                            mx: 'auto',
                                            border: '1px solid',
                                            borderColor: 'divider'
                                          }}
                                        />
                                      </TableCell>
                                      <TableCell align="center">
                                        <Typography variant="body2" fontWeight={600} fontSize="0.85rem" color="primary.main">
                                          {item.stock_id}
                                        </Typography>
                                      </TableCell>
                                      <TableCell align="center">
                                        <Chip
                                          label={item.stock_type || '—'}
                                          color={item.stock_type === 'packet' ? 'secondary' : 'primary'}
                                          size="small"
                                          sx={{
                                            fontWeight: 600,
                                            textTransform: 'uppercase',
                                            fontSize: '0.7rem',
                                            height: '22px'
                                          }}
                                        />
                                      </TableCell>
                                      <TableCell align="center">
                                        <Typography variant="body2" fontSize="0.8rem">{item.shape || '—'}</Typography>
                                      </TableCell>
                                      <TableCell align="center">
                                        <Typography variant="body2" fontSize="0.8rem">
                                          {item.color_intensity
                                            ? `${item.color_intensity} ${item.color}`
                                            : item.color || '—'}
                                        </Typography>
                                      </TableCell>
                                      <TableCell align="center">
                                        <Typography variant="body2" fontSize="0.8rem">{item.clarity || '—'}</Typography>
                                      </TableCell>
                                      <TableCell align="center">
                                        <Typography variant="body2" fontSize="0.8rem" fontWeight={600}>{item.quantity || '—'}</Typography>
                                      </TableCell>
                                      <TableCell align="center">
                                        <Typography variant="body2" fontWeight={600} fontSize="0.85rem">
                                          {item.weight || '—'}
                                        </Typography>
                                      </TableCell>
                                      <TableCell align="center">
                                        <Typography variant="body2" color="success.main" fontWeight={600} fontSize="0.85rem">
                                          ${item.stock_price || '0.00'}
                                        </Typography>
                                      </TableCell>
                                      <TableCell align="center">
                                        <Typography variant="body2" fontWeight={600} fontSize="0.85rem" color="text.primary">
                                          ${((item.stock_price || 0) * (item.weight || 0)).toFixed(2)}
                                        </Typography>
                                      </TableCell>
                                    </TableRow>
                                  ));
                                })()}
                              </TableBody>
                            </Table>
                          </TableContainer>
                        </Card>
                      );
                    })}
                  </Box>
                );
              })()}
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, mt: selectedMemoDetails?.length > 0 ? 3 : 0 }}>
                Selected Items for Invoice
              </Typography>
              {(() => {
                // Separate diamonds and packets from selectedRows
                const diamondStocks = selectedRows?.filter((item: any) => item.stock_type === 'diamond') || [];
                const packetStocks = selectedRows?.filter((item: any) => item.stock_type === 'packet') || [];

                // Render Diamond Table
                const renderDiamondTable = () => {
                  if (diamondStocks.length === 0) return null;

                  return (
                    <Box sx={{ mb: 4 }}>
                      <Typography variant="h6" sx={{ ml: 2, mb: 2, fontWeight: 600, color: 'primary.main', display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Icon icon='mdi:diamond-stone' />
                        Diamond Stocks
                        <Chip label={`${diamondStocks.length} ${diamondStocks.length === 1 ? 'item' : 'items'}`} size="small" color="primary" sx={{ ml: 1 }} />
                      </Typography>
                      <TableContainer
                        component={Paper}
                        sx={{
                          '&::-webkit-scrollbar': { width: 4, height: 4 },
                          '&::-webkit-scrollbar-track': { backgroundColor: 'white' },
                          '&::-webkit-scrollbar-thumb': { backgroundColor: '#dcdcdc', borderRadius: 2 },
                          maxHeight: 350,
                          mb: 3
                        }}
                      >
                        <Table stickyHeader aria-label="diamond stocks table">
                          <TableHead>
                            <TableRow>
                              {manuallyAddedStocks.length > 0 && (
                                <TableCell align="center" sx={{ minWidth: 80, bgcolor: '#e3f2fd', fontWeight: 700 }}>Remove</TableCell>
                              )}
                              <TableCell align="center" sx={{ minWidth: 200, bgcolor: '#e3f2fd', fontWeight: 700 }}>StockId</TableCell>
                              <TableCell align="center" sx={{ minWidth: 150, bgcolor: '#e3f2fd', fontWeight: 700 }}>Shape</TableCell>
                              <TableCell align="center" sx={{ minWidth: 100, bgcolor: '#e3f2fd', fontWeight: 700 }}>Fancy Color</TableCell>
                              <TableCell align="center" sx={{ minWidth: 100, bgcolor: '#e3f2fd', fontWeight: 700 }}>Clarity</TableCell>
                              <TableCell align="center" sx={{ minWidth: 100, bgcolor: '#e3f2fd', fontWeight: 700 }}>Lab</TableCell>
                              <TableCell align="center" sx={{ minWidth: 100, bgcolor: '#e3f2fd', fontWeight: 700 }}>Quantity</TableCell>
                              <TableCell align="center" sx={{ minWidth: 100, bgcolor: '#e3f2fd', fontWeight: 700 }}>Weight</TableCell>
                              <TableCell align="center" sx={{ minWidth: 100, bgcolor: '#e3f2fd', fontWeight: 700 }}>Price Per Carat</TableCell>
                              <TableCell align="center" sx={{ minWidth: 140, bgcolor: '#e3f2fd', fontWeight: 700 }}>Cost Per Carat</TableCell>
                              <TableCell align="center" sx={{ minWidth: 100, bgcolor: '#e3f2fd', fontWeight: 700 }}>Total Price</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {diamondStocks.map((value: any, idx: number) => (
                              <TableRow key={`${value.stock}_diamond_${idx}`}>
                                {manuallyAddedStocks.length > 0 && (
                                  <TableCell align="center" sx={{ minWidth: 80 }}>
                                    {value.isManuallyAdded ? (
                                      <IconButton
                                        size="small"
                                        color="error"
                                        onClick={() => handleRemoveManualStock(value)}
                                        sx={{ padding: '4px' }}
                                      >
                                        <Icon icon="material-symbols:delete" fontSize={20} />
                                      </IconButton>
                                    ) : (
                                      <Typography variant="body2" color="text.secondary">—</Typography>
                                    )}
                                  </TableCell>
                                )}
                                <TableCell
                                  align="center"
                                  sx={{ minWidth: 200, cursor: value?.stock_id ? 'pointer' : 'default' }}
                                  onClick={() => handleCopyCellValue(value?.stock_id, `diamond-stock-${value?.stock_id}-${idx}`)}
                                >
                                  <Tooltip
                                    title={value?.stock_id ? (copiedCellKey === `diamond-stock-${value?.stock_id}-${idx}` ? 'Copied!' : 'Click to copy') : ''}
                                    arrow
                                    disableHoverListener={!value?.stock_id}
                                  >
                                    <Typography sx={{ color: copiedCellKey === `diamond-stock-${value?.stock_id}-${idx}` ? 'success.main' : 'inherit', transition: 'color 0.15s ease' }}>
                                      {value?.stock_id || '-'}
                                    </Typography>
                                  </Tooltip>
                                </TableCell>
                                <TableCell align="center" sx={{ minWidth: 150 }}>
                                  <Typography>{value?.shape}</Typography>
                                </TableCell>
                                <TableCell align="center" sx={{ minWidth: 100 }}>
                                  <Typography>{value?.color}</Typography>
                                </TableCell>
                                <TableCell align="center" sx={{ minWidth: 100 }}>
                                  <Typography>{value?.clarity ? value?.clarity : '-'}</Typography>
                                </TableCell>
                                <TableCell align="center" sx={{ minWidth: 100 }}>
                                  <Typography>{value?.lab ? value?.lab : '-'}</Typography>
                                </TableCell>
                                <TableCell align="center" sx={{ minWidth: 100 }}>
                                  <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                                    {value?.quantity}
                                  </Typography>
                                </TableCell>
                                <TableCell align="center" sx={{ minWidth: 100 }}>
                                  <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                                    {value?.weight}
                                  </Typography>
                                </TableCell>
                                <TableCell align="center" sx={{ minWidth: 200 }}>
                                  <Typography sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                    {editingProductId === value.stock_id ? (
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <TextField
                                          label="Price"
                                          type="text"
                                          size="small"
                                          value={price}
                                          onChange={(e) => {
                                            const value = e.target.value;
                                            if (/^\d*\.?\d*$/.test(value)) {
                                              setPrice(value);
                                            }
                                          }}
                                          InputLabelProps={{ shrink: price === '' ? false : true }}
                                          sx={{ mr: 2 }}
                                          variant="outlined"
                                        />
                                        <IconButton
                                          color="success"
                                          sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                          onClick={() => handleEnter(value)}
                                        >
                                          ✓
                                        </IconButton>
                                        <IconButton
                                          color="error"
                                          sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                          onClick={() => handleCancel(value)}
                                        >
                                          X
                                        </IconButton>
                                      </Box>
                                    ) : (
                                      <>
                                        <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                                          {value?.stock_price}
                                        </Typography>
                                        <IconButton
                                          onClick={() => handleEdit(value)}
                                          color="primary"
                                          sx={{ width: '15px', ml: 1 }}
                                        >
                                          <EditIcon sx={{ width: '15px' }} />
                                        </IconButton>
                                      </>
                                    )}
                                  </Typography>
                                </TableCell>
                                <TableCell align="center" sx={{ minWidth: 140 }}>
                                  <Typography>{value?.cost_per_carat ? value?.cost_per_carat : '-'}</Typography>
                                </TableCell>
                                <TableCell align="center" sx={{ minWidth: 200 }}>
                                  <Typography sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                    {editPricingId === value.stock_id ? (
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: { xs: '100%', sm: '150px', md: '200px' } }}>
                                        <TextField
                                          label="Total Price"
                                          type="text"
                                          size="small"
                                          value={totalPrice}
                                          onChange={(e) => {
                                            const value = e.target.value;
                                            if (/^\d*\.?\d*$/.test(value)) {
                                              setTotalPrice(value);
                                            }
                                          }}
                                          InputLabelProps={{ shrink: totalPrice === '' ? false : true }}
                                          sx={{ mr: 2 }}
                                          variant="outlined"
                                        />
                                        <IconButton
                                          color="success"
                                          sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                          onClick={() => handleEnterPrice(value)}
                                        >
                                          ✓
                                        </IconButton>
                                        <IconButton
                                          color="error"
                                          sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                          onClick={() => handleCancelPrice(value)}
                                        >
                                          X
                                        </IconButton>
                                      </Box>
                                    ) : (
                                      <>
                                        <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                                          {(value?.stock_price * value?.weight)?.toFixed(2)}
                                        </Typography>
                                        <IconButton
                                          onClick={() => handleEditData(value)}
                                          color="primary"
                                          sx={{ width: '15px', marginLeft: 2 }}
                                        >
                                          <EditIcon sx={{ width: '15px' }} />
                                        </IconButton>
                                      </>
                                    )}
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Box>
                  );
                };

                // Render Packet Table
                const renderPacketTable = () => {
                  if (packetStocks.length === 0) return null;

                  return (
                    <Box sx={{ mb: 4 }}>
                      <Typography variant="h6" sx={{ ml: 2, mb: 2, fontWeight: 600, color: 'secondary.main', display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Icon icon='mdi:package-variant' />
                        Packet Stocks
                        <Chip label={`${packetStocks.length} ${packetStocks.length === 1 ? 'item' : 'items'}`} size="small" color="secondary" sx={{ ml: 1 }} />
                      </Typography>
                      <TableContainer
                        component={Paper}
                        sx={{
                          '&::-webkit-scrollbar': { width: 4, height: 4 },
                          '&::-webkit-scrollbar-track': { backgroundColor: 'white' },
                          '&::-webkit-scrollbar-thumb': { backgroundColor: '#dcdcdc', borderRadius: 2 },
                          maxHeight: 350,
                          mb: 3
                        }}
                      >
                        <Table stickyHeader aria-label="packet stocks table">
                          <TableHead>
                            <TableRow>
                              {manuallyAddedStocks.length > 0 && (
                                <TableCell align="center" sx={{ minWidth: 80, bgcolor: '#f3e5f5', fontWeight: 700 }}>Remove</TableCell>
                              )}
                              <TableCell align="center" sx={{ minWidth: 150, bgcolor: '#f3e5f5', fontWeight: 700 }}>StockId</TableCell>
                              <TableCell align="center" sx={{ minWidth: 300, bgcolor: '#f3e5f5', fontWeight: 700 }}>Description</TableCell>
                              <TableCell align="center" sx={{ minWidth: 100, bgcolor: '#f3e5f5', fontWeight: 700 }}>Quantity</TableCell>
                              <TableCell align="center" sx={{ minWidth: 100, bgcolor: '#f3e5f5', fontWeight: 700 }}>Weight</TableCell>
                              <TableCell align="center" sx={{ minWidth: 120, bgcolor: '#f3e5f5', fontWeight: 700 }}>Return/Weight</TableCell>
                              <TableCell align="center" sx={{ minWidth: 120, bgcolor: '#f3e5f5', fontWeight: 700 }}>Invoice/Weight</TableCell>
                              <TableCell align="center" sx={{ minWidth: 120, bgcolor: '#f3e5f5', fontWeight: 700 }}>Open/Weight</TableCell>
                              <TableCell align="center" sx={{ minWidth: 140, bgcolor: '#f3e5f5', fontWeight: 700 }}>Price Per Carat</TableCell>
                              <TableCell align="center" sx={{ minWidth: 140, bgcolor: '#f3e5f5', fontWeight: 700 }}>Cost Per Carat</TableCell>
                              <TableCell align="center" sx={{ minWidth: 140, bgcolor: '#f3e5f5', fontWeight: 700 }}>Total Price</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {packetStocks.map((value: any, idx: number) => (
                              <TableRow key={`${value.stock}_packet_${idx}`}>
                                {manuallyAddedStocks.length > 0 && (
                                  <TableCell align="center" sx={{ minWidth: 80 }}>
                                    {value.isManuallyAdded ? (
                                      <IconButton
                                        size="small"
                                        color="error"
                                        onClick={() => handleRemoveManualStock(value)}
                                        sx={{ padding: '4px' }}
                                      >
                                        <Icon icon="material-symbols:delete" fontSize={20} />
                                      </IconButton>
                                    ) : (
                                      <Typography variant="body2" color="text.secondary">—</Typography>
                                    )}
                                  </TableCell>
                                )}
                                <TableCell
                                  align="center"
                                  sx={{ minWidth: 150, cursor: value?.stock_id ? 'pointer' : 'default' }}
                                  onClick={() => handleCopyCellValue(value?.stock_id, `packet-stock-${value?.stock_id}-${idx}`)}
                                >
                                  <Tooltip
                                    title={value?.stock_id ? (copiedCellKey === `packet-stock-${value?.stock_id}-${idx}` ? 'Copied!' : 'Click to copy') : ''}
                                    arrow
                                    disableHoverListener={!value?.stock_id}
                                  >
                                    <Typography fontWeight={600} color={copiedCellKey === `packet-stock-${value?.stock_id}-${idx}` ? 'success.main' : 'secondary.main'} sx={{ transition: 'color 0.15s ease' }}>
                                      {value?.stock_id || '-'}
                                    </Typography>
                                  </Tooltip>
                                </TableCell>
                                <TableCell align="center" sx={{ minWidth: 300 }} onClick={(e) => e.stopPropagation()}>
                                  {editingDescriptions[`${value.stock_id}_${value.stock_type}`] ? (
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                      <TextField
                                        multiline
                                        rows={2}
                                        size="small"
                                        value={editedDescriptions[`${value.stock_id}_${value.stock_type}`] ?? value?.description}
                                        onChange={(e) => handleDescriptionInputChange(value, e.target.value)}
                                        sx={{
                                          width: '280px',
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
                                      <Typography sx={{ fontSize: '0.875rem' }}>
                                        {(() => {
                                          if (value?.description) return value.description;

                                          // Build measurement string
                                          const measurements = [
                                            value?.measurement_depth,
                                            value?.measurement_width,
                                            value?.measurement_length
                                          ].filter(m => m != null && m !== '');

                                          const measurementStr = measurements.length > 0
                                            ? measurements.join('x') + 'mm'
                                            : '';

                                          // Build full description
                                          const parts = [
                                            measurementStr,
                                            value?.shape,
                                            value?.color,
                                            value?.clarity
                                          ].filter(p => p != null && p !== '');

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
                                <TableCell align="center" sx={{ minWidth: 100 }}>
                                  <Typography sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                    {editQuantityId === value.stock_id ? (
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: { xs: '100%', sm: '150px', md: '200px' } }}>
                                        <TextField
                                          label="Quantity"
                                          type="text"
                                          size="small"
                                          value={quantity}
                                          onChange={(e) => {
                                            const value = e.target.value;
                                            if (/^\d*\.?\d*$/.test(value)) {
                                              setQuantity(value);
                                            }
                                          }}
                                          InputLabelProps={{ shrink: quantity === '' ? false : true }}
                                          sx={{ mr: 2 }}
                                          variant="outlined"
                                        />
                                        <IconButton
                                          color="success"
                                          sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                          onClick={() => handleQuantityEnter(value)}
                                        >
                                          ✓
                                        </IconButton>
                                        <IconButton
                                          color="error"
                                          sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                          onClick={() => handleQuantityCancel(value)}
                                        >
                                          X
                                        </IconButton>
                                      </Box>
                                    ) : (
                                      <>
                                        <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                                          {value?.quantity}
                                        </Typography>
                                        <IconButton
                                          onClick={() => handleQuanity(value)}
                                          color="primary"
                                          sx={{ width: '15px', ml: 1 }}
                                        >
                                          <EditIcon sx={{ width: '15px' }} />
                                        </IconButton>
                                      </>
                                    )}
                                  </Typography>
                                </TableCell>
                                <TableCell align="center" sx={{ minWidth: 100 }}>
                                  <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                                    {value?.default_weight}
                                  </Typography>
                                </TableCell>
                                <TableCell align="center" sx={{ minWidth: 120 }}>
                                  <Typography>{value?.returned_weight ? value?.returned_weight : '-'}</Typography>
                                </TableCell>
                                <TableCell align="center" sx={{ minWidth: 120 }}>
                                  <Typography>{value?.invoiced_weight ? value?.invoiced_weight : '-'}</Typography>
                                </TableCell>
                                <TableCell align="center" sx={{ minWidth: 120 }}>
                                  <Typography sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                    {editWeightId === value.stock_id ? (
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: { xs: '100%', sm: '150px', md: '200px' } }}>
                                        <TextField
                                          label="Open/Qty"
                                          type="text"
                                          size="small"
                                          value={weight}
                                          onChange={(e) => {
                                            const value = e.target.value;
                                            if (/^\d*\.?\d*$/.test(value)) {
                                              setWeight(value);
                                            }
                                          }}
                                          InputLabelProps={{ shrink: weight === '' ? false : true }}
                                          sx={{ mr: 2 }}
                                          variant="outlined"
                                        />
                                        <IconButton
                                          color="success"
                                          sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                          onClick={() => handleWeightEnter(value)}
                                        >
                                          ✓
                                        </IconButton>
                                        <IconButton
                                          color="error"
                                          sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                          onClick={() => handleWeightCancel(value)}
                                        >
                                          X
                                        </IconButton>
                                      </Box>
                                    ) : (
                                      <>
                                        <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                                          {value?.weight ? value?.weight : '-'}
                                        </Typography>
                                        <IconButton
                                          onClick={() => handleWeight(value)}
                                          color="primary"
                                          sx={{ width: '15px', ml: 1 }}
                                        >
                                          <EditIcon sx={{ width: '15px' }} />
                                        </IconButton>
                                      </>
                                    )}
                                  </Typography>
                                </TableCell>
                                <TableCell align="center" sx={{ minWidth: 200 }}>
                                  <Typography sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                    {editingProductId === value.stock_id ? (
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <TextField
                                          label="Price"
                                          type="text"
                                          size="small"
                                          value={price}
                                          onChange={(e) => {
                                            const value = e.target.value;
                                            if (/^\d*\.?\d*$/.test(value)) {
                                              setPrice(value);
                                            }
                                          }}
                                          InputLabelProps={{ shrink: price === '' ? false : true }}
                                          sx={{ mr: 2 }}
                                          variant="outlined"
                                        />
                                        <IconButton
                                          color="success"
                                          sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                          onClick={() => handleEnter(value)}
                                        >
                                          ✓
                                        </IconButton>
                                        <IconButton
                                          color="error"
                                          sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                          onClick={() => handleCancel(value)}
                                        >
                                          X
                                        </IconButton>
                                      </Box>
                                    ) : (
                                      <>
                                        <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                                          {value?.stock_price}
                                        </Typography>
                                        <IconButton
                                          onClick={() => handleEdit(value)}
                                          color="primary"
                                          sx={{ width: '15px', ml: 1 }}
                                        >
                                          <EditIcon sx={{ width: '15px' }} />
                                        </IconButton>
                                      </>
                                    )}
                                  </Typography>
                                </TableCell>
                                <TableCell align="center" sx={{ minWidth: 140 }}>
                                  <Typography>{value?.cost_per_carat ? value?.cost_per_carat : '-'}</Typography>
                                </TableCell>
                                <TableCell align="center" sx={{ minWidth: 200 }}>
                                  <Typography sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                    {editPricingId === value.stock_id ? (
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: { xs: '100%', sm: '150px', md: '200px' } }}>
                                        <TextField
                                          label="Total Price"
                                          type="text"
                                          size="small"
                                          value={totalPrice}
                                          onChange={(e) => {
                                            const value = e.target.value;
                                            if (/^\d*\.?\d*$/.test(value)) {
                                              setTotalPrice(value);
                                            }
                                          }}
                                          InputLabelProps={{ shrink: totalPrice === '' ? false : true }}
                                          sx={{ mr: 2 }}
                                          variant="outlined"
                                        />
                                        <IconButton
                                          color="success"
                                          sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                          onClick={() => handleEnterPrice(value)}
                                        >
                                          ✓
                                        </IconButton>
                                        <IconButton
                                          color="error"
                                          sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                          onClick={() => handleCancelPrice(value)}
                                        >
                                          X
                                        </IconButton>
                                      </Box>
                                    ) : (
                                      <>
                                        <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                                          {(value?.stock_price * value?.weight)?.toFixed(2)}
                                        </Typography>
                                        <IconButton
                                          onClick={() => handleEditData(value)}
                                          color="primary"
                                          sx={{ width: '15px', marginLeft: 2 }}
                                        >
                                          <EditIcon sx={{ width: '15px' }} />
                                        </IconButton>
                                      </>
                                    )}
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Box>
                  );
                };

                // Show empty state if no items selected
                if (selectedRows?.length === 0) {
                  return (
                    <Box sx={{ mb: 3, border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 4 }}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                        <Icon icon="material-symbols:inbox" style={{ fontSize: '48px', color: '#ccc' }} />
                        <Typography variant="h6" color="text.secondary">
                          No items selected
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Please select items from the memo above or add items from other memos
                        </Typography>
                      </Box>
                    </Box>
                  );
                }

                // Render both tables
                return (
                  <>
                    {renderDiamondTable()}
                    {renderPacketTable()}
                  </>
                );
              })()}
              <form onSubmit={handleSubmit(onSubmit)}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                  Invoice Details
                </Typography>
                <Grid container spacing={2} sx={{ mb: 4 }}>
                  <Grid item xs={12} sm={6} md={3}>
                    <InputControlField checkEValidation={false} label='Contact' errors={errors} fieldName='contact' control={control} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <InputControlField checkEValidation={false} label='Sales Person' errors={errors} fieldName='salesperson' control={control} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <InputControlField checkEValidation={false} label='Ship Via' errors={errors} fieldName='ship_via' control={control} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <DateControlFieldForm label='Invoice Created Date' errors={errors} fieldName='invoice_created_at' control={control} allowPast={true} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <DateControlFieldForm label='Report Date *' errors={errors} fieldName='report_date' control={control} minDate={invoiceCreatedDate || undefined} allowPast={true} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <InputControlField label='Discount' type="number" errors={errors} fieldName='discount' control={control} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <InputControlField label='Shipping Charge' type="number" errors={errors} fieldName='shippingCharge' control={control} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <InputControlField label='Customer Order' errors={errors} fieldName='cust_order' control={control} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <InputControlField checkEValidation={false} label='Tracking' errors={errors} fieldName='tracking' control={control} />
                  </Grid>
                </Grid>
                <Grid container spacing={2} sx={{ mb: 4 }}>
                  <Grid item xs={12} sm={6} md={4}>
                    <Paper elevation={2} sx={{ p: 2, backgroundColor: '#F5F5F5', borderLeft: '5px solid pink' }}>
                      <Typography variant="subtitle2" color="textSecondary">
                        Combined Total Item Price
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        $ {combinedTotalPrice.toFixed(2)}
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={6} md={4}>
                    <Paper elevation={2} sx={{ p: 2, backgroundColor: '#F5F5F5', borderLeft: '5px solid pink' }}>
                      <Typography variant="subtitle2" color="textSecondary">
                        Final Total Price
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        $ {finalTotalPrice.toFixed(2)}
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={12} md={4}>
                    <Box display="flex" alignItems="center" height="100%" justifyContent="flex-end" gap={2}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={applyTax}
                            onChange={(e) => setApplyTax(e.target.checked)}
                            size="small"
                          />
                        }
                        label="Apply Tax"
                      />
                      <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                        disabled={loading || selectedRows.length === 0}
                      >
                        {loading ? 'Creating...' : 'Create Invoice'}
                      </Button>
                      <Button
                        color='secondary'
                        variant="contained"
                        onClick={handleRedirect}
                      >
                        Cancel
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
              </form>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  );
};

export default CreateInvoicePage;
