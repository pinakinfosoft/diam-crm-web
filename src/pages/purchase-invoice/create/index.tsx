/* eslint-disable react-hooks/exhaustive-deps */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Button,
    Grid,
    Box,
    Typography,
    Card,
    CardContent,
    CardHeader,
    Divider,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    Avatar,
    Checkbox,
    FormControl,
    Select,
    MenuItem,
    TextField,
    IconButton,
} from '@mui/material';
import { useForm } from 'react-hook-form';
import InputControlField from 'src/customComponents/InputControlledField';
import AutocompleteControlField from 'src/customComponents/SelectControlledField';
import FileUploadControlField from 'src/customComponents/FileUploadControlField';
import DateControlFieldForm from 'src/customComponents/dateControlledField';
import { GET_PURCHASE_MEMO_DETAILS, GET_SINGLE_MASTER, CREATE_PURCHASE_INVOICE, GET_SUPPLIER_ALL_PURCHASE_MEMO, UPDATE_PURCHASE_MEMO_DESCRIPTION } from 'src/services/AdminServices';
import { appErrors, DEFAULT_STATUS_CODE_SUCCESS } from 'src/AppConstants';
import toast from 'react-hot-toast';
import { useRouter } from 'next/router';
import { Icon } from '@iconify/react';
import EditIcon from '@mui/icons-material/Edit';
import moment from 'moment';
import Tooltip from '@mui/material/Tooltip';
import BackArrow from 'src/customComponents/components/back-arrow';

const CreatePurchaseInvoicePage = () => {
    const router = useRouter();
    const { memoId, selectedStocks }: any = router.query;
    const [masterData, setMasterData] = useState<any>();
    const [purchaseMemoData, setPurchaseMemoData] = useState<any>();
    const [selectedItems, setSelectedItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [supplierMemoList, setSupplierMemoList] = useState<any[]>([]);
    const [supplierMemoSearchText, setSupplierMemoSearchText] = useState('');
    const [selectedMemoForDetail, setSelectedMemoForDetail] = useState<any[]>([]);
    const [selectedMemoDetails, setSelectedMemoDetails] = useState<any[]>([]);
    const [selectedDetailRows, setSelectedDetailRows] = useState<any[]>([]);
    const [manuallyAddedStocks, setManuallyAddedStocks] = useState<any[]>([]);
    const [addedStockIds, setAddedStockIds] = useState<Set<string>>(new Set());
    const [editingProductId, setEditingProductId] = useState(null);
    const [editPricingId, setEditPricingId] = useState(null);
    const [editWeightId, setEditWeightId] = useState(null);
    const [editQuantityId, setEditQuantityId] = useState(null);
    const [editProductList, setEditProductList] = useState<any>();
    const [price, setPrice] = useState('');
    const [totalPrice, setTotalPrice] = useState<any>('');
    const [weight, setWeight] = useState('');
    const [quantity, setQuantity] = useState('');
    const [editingDescriptions, setEditingDescriptions] = useState<{ [key: string]: boolean }>({});
    const [editedDescriptions, setEditedDescriptions] = useState<{ [key: string]: string }>({});
    const [copiedCellKey, setCopiedCellKey] = useState<string | null>(null);

    const normalizeMemoId = (id: any) => String(id);

    useEffect(() => {
        if (!copiedCellKey) return;

        const timer = window.setTimeout(() => {
            setCopiedCellKey(null);
        }, 1200);

        return () => window.clearTimeout(timer);
    }, [copiedCellKey]);

    const formatDateForInput = (dateString: string | null) => {
        if (!dateString) return '';
        const date = new Date(dateString);

        return date.toISOString().split('T')[0];
    };

    const calculateDueDate = (purchaseDate: string) => {
        if (!purchaseDate) return '';
        const date = new Date(purchaseDate);
        date.setDate(date.getDate() + 30);

        return date.toISOString().split('T')[0];
    };

    const calculateSelectedItemsTotal = useCallback(() => {
        if (!selectedItems || selectedItems.length === 0) return '';
        const total = selectedItems.reduce((sum: number, item: any) => {
            const itemCost = item.diamond?.total_cost || item.total_cost || 0;

            return sum + (parseFloat(itemCost) || 0);
        }, 0);

        return total.toFixed(2);
    }, [selectedItems]);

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

    const handleQuantity = (product: any) => {
        setEditProductList(product);
        const isPacket = product.stock_type === 'packet';
        const stockData = isPacket ? product.packet_diamond : product.diamond;
        const stockId = isPacket ? stockData?.packet_id : stockData?.stock_id;
        setEditQuantityId(stockId);
        setQuantity(product.remaining_quantity || product.quantity || '');
    };

    const handleQuantityEnter = (e: any) => {
        const parsedQuantity = Number(quantity);
        const originalQuantity = purchaseMemoData?.memo_items?.find((t: any) => t?.id === editProductList?.id)?.quantity;
        if (parsedQuantity > Number(originalQuantity)) {
            toast.error('Quantity must be less than or equal to original product quantity');

            return;
        }
        const isPacket = editProductList.stock_type === 'packet';
        const stockData = isPacket ? editProductList.packet_diamond : editProductList.diamond;
        const stockId = isPacket ? stockData?.packet_id : stockData?.stock_id;
        const updatedProductList = selectedItems.map((item: any) => {
            const itemIsPacket = item.stock_type === 'packet';
            const itemStockData = itemIsPacket ? item.packet_diamond : item.diamond;
            const itemStockId = itemIsPacket ? itemStockData?.packet_id : itemStockData?.stock_id;

            return itemStockId === stockId && item.stock_type === editProductList.stock_type
                ? { ...item, remaining_quantity: quantity, quantity: quantity }
                : item;
        });
        setSelectedItems(updatedProductList);
        setEditQuantityId(null);
    };

    const handleQuantityCancel = (e: any) => {
        setEditQuantityId(null);
        setQuantity('');
    };

    const handleWeight = (product: any) => {
        setEditProductList(product);
        const isPacket = product.stock_type === 'packet';
        const stockData = isPacket ? product.packet_diamond : product.diamond;
        const stockId = isPacket ? stockData?.packet_id : stockData?.stock_id;
        setEditWeightId(stockId);
        const weightValue = product.remaining_weight || product.weight || '';
        setWeight(weightValue);
    };

    const handleWeightEnter = (e: any) => {
        const parsedWeight = Number(weight);
        const originalItem = purchaseMemoData?.memo_items?.find((t: any) => t?.id === editProductList?.id);
        const isPacket = editProductList.stock_type === 'packet';
        const stockData = isPacket ? editProductList.packet_diamond : editProductList.diamond;
        const maxAllowedWeight = isPacket
            ? (stockData?.weight || originalItem?.weight)
            : originalItem?.weight;

        if (parsedWeight > maxAllowedWeight) {
            toast.error(isPacket
                ? 'Remain/Qty must be less than or equal to total packet weight'
                : 'Weight must be less than or equal to original product weight');

            return;
        }
        const stockId = isPacket ? stockData?.packet_id : stockData?.stock_id;
        const updatedProductList = selectedItems.map((item: any) => {
            const itemIsPacket = item.stock_type === 'packet';
            const itemStockData = itemIsPacket ? item.packet_diamond : item.diamond;
            const itemStockId = itemIsPacket ? itemStockData?.packet_id : itemStockData?.stock_id;

            if (itemStockId === stockId && item.stock_type === editProductList.stock_type) {
                const currentRate = itemIsPacket ? (itemStockData?.cost_per_carat || 0) : (itemStockData?.cost_per_carat || 0);

                return {
                    ...item,
                    remaining_weight: weight,
                    weight: weight,
                    total_cost: (parseFloat(weight) * parseFloat(currentRate)).toFixed(2)
                };
            }

            return item;
        });
        setSelectedItems(updatedProductList);
        setEditWeightId(null);
    };

    const handleWeightCancel = (e: any) => {
        setEditWeightId(null);
        setWeight('');
    };

    const handleEdit = (product: any) => {
        setEditProductList(product);
        const isPacket = product.stock_type === 'packet';
        const stockData = isPacket ? product.packet_diamond : product.diamond;
        const stockId = isPacket ? stockData?.packet_id : stockData?.stock_id;
        setEditingProductId(stockId);
        const priceValue = isPacket ? stockData?.cost_per_carat : stockData?.cost_per_carat;
        setPrice(priceValue || '');
    };

    const handleEnter = (e: any) => {
        const isPacket = editProductList.stock_type === 'packet';
        const stockData = isPacket ? editProductList.packet_diamond : editProductList.diamond;
        const stockId = isPacket ? stockData?.packet_id : stockData?.stock_id;
        const updatedProductList = selectedItems.map((item: any) => {
            const itemIsPacket = item.stock_type === 'packet';
            const itemStockData = itemIsPacket ? item.packet_diamond : item.diamond;
            const itemStockId = itemIsPacket ? itemStockData?.packet_id : itemStockData?.stock_id;
            if (itemStockId === stockId && item.stock_type === editProductList.stock_type) {
                const weightForCalc = itemIsPacket
                    ? (item.remaining_weight || item.weight)
                    : (item.default_weight || item.weight || 0);
                if (itemIsPacket) {
                    return {
                        ...item,
                        packet_diamond: {
                            ...item.packet_diamond,
                            carat_rate: price,
                            cost_per_carat: price
                        },
                        total_cost: (parseFloat(price) * parseFloat(weightForCalc)).toFixed(2)
                    };
                } else {
                    return {
                        ...item,
                        diamond: {
                            ...item.diamond,
                            rate: price,
                            cost_per_carat: price
                        },
                        total_cost: (parseFloat(price) * parseFloat(weightForCalc)).toFixed(2)
                    };
                }
            }

            return item;
        });
        setSelectedItems(updatedProductList);
        setEditingProductId(null);
    };

    const handleCancel = (e: any) => {
        setEditingProductId(null);
    };

    const handleEditData = (product: any) => {
        const isPacket = product.stock_type === 'packet';
        const stockData = isPacket ? product.packet_diamond : product.diamond;
        const stockId = isPacket ? stockData?.packet_id : stockData?.stock_id;
        setEditPricingId(stockId);
        setEditProductList(product);
        const currentRate = isPacket ? (stockData?.cost_per_carat || 0) : (stockData?.cost_per_carat || 0);
        const weightForCalc = isPacket
            ? (product.remaining_weight || product.weight || 0)
            : (product.default_weight || product.weight || stockData?.weight || 0);
        const calculatedTotal = (currentRate * weightForCalc).toFixed(2);
        setTotalPrice(calculatedTotal);
    };

    const handleEnterPrice = (e: any) => {
        const weightForCalc = editProductList.stock_type === 'diamond'
            ? (editProductList?.default_weight || editProductList?.weight || 0)
            : (editProductList?.remaining_weight || editProductList?.weight || 0);
        const newCostPerCarat = weightForCalc > 0 ? (parseFloat(totalPrice) / parseFloat(weightForCalc)).toFixed(4) : '0';
        const isPacket = editProductList.stock_type === 'packet';
        const stockData = isPacket ? editProductList.packet_diamond : editProductList.diamond;
        const stockId = isPacket ? stockData?.packet_id : stockData?.stock_id;
        const updatedProductList = selectedItems.map((item: any) => {
            const itemIsPacket = item.stock_type === 'packet';
            const itemStockData = itemIsPacket ? item.packet_diamond : item.diamond;
            const itemStockId = itemIsPacket ? itemStockData?.packet_id : itemStockData?.stock_id;
            if (itemStockId === stockId && item.stock_type === editProductList.stock_type) {
                if (itemIsPacket) {
                    return {
                        ...item,
                        packet_diamond: {
                            ...item.packet_diamond,
                            carat_rate: newCostPerCarat,
                            cost_per_carat: newCostPerCarat
                        },
                        total_cost: totalPrice
                    };
                } else {
                    return {
                        ...item,
                        diamond: {
                            ...item.diamond,
                            rate: newCostPerCarat,
                            cost_per_carat: newCostPerCarat
                        },
                        total_cost: totalPrice
                    };
                }
            }

            return item;
        });
        setSelectedItems(updatedProductList);
        setEditPricingId(null);
    };

    const handleCancelPrice = (e: any) => {
        setEditPricingId(null);
    };

    const handleDetailRowCheckboxChange = (selectedRow: any, memoId: any) => {
        const normalizedMemoId = normalizeMemoId(memoId);
        setSelectedDetailRows((prevSelected: any) => {
            const isPacket = selectedRow.stock_type === 'packet';
            const selectedStockData = isPacket ? selectedRow.packet_diamond : selectedRow.diamond;
            const selectedStockId = isPacket ? selectedStockData?.packet_id : selectedStockData?.stock_id;
            const isAlreadySelected = prevSelected.some((row: any) => {
                const rowIsPacket = row.stock_type === 'packet';
                const rowStockData = rowIsPacket ? row.packet_diamond : row.diamond;
                const rowStockId = rowIsPacket ? rowStockData?.packet_id : rowStockData?.stock_id;

                return rowStockId === selectedStockId &&
                    row.stock_type === selectedRow.stock_type &&
                    normalizeMemoId(row.memo_id) === normalizedMemoId;
            });
            const updatedSelection = isAlreadySelected
                ? prevSelected.filter((row: any) => {
                    const rowIsPacket = row.stock_type === 'packet';
                    const rowStockData = rowIsPacket ? row.packet_diamond : row.diamond;
                    const rowStockId = rowIsPacket ? rowStockData?.packet_id : rowStockData?.stock_id;

                    return !(rowStockId === selectedStockId &&
                        row.stock_type === selectedRow.stock_type &&
                        normalizeMemoId(row.memo_id) === normalizedMemoId);
                })
                : [...prevSelected, { ...selectedRow, memo_id: normalizedMemoId }];

            return updatedSelection;
        });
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
                const stockKey = row.packet_diamond?.packet_id?.toString();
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
        const updatedSelectedItems = [...selectedItems];
        processedStocks.forEach(newStock => {
            if (newStock.stock_type === 'packet') {
                const newStockId = newStock.packet_diamond?.packet_id;
                const existingIndex = updatedSelectedItems.findIndex(
                    existing => {
                        const existingStockId = existing.stock_type === 'packet'
                            ? existing.packet_diamond?.packet_id
                            : null;

                        return existingStockId === newStockId && existing.stock_type === 'packet';
                    }
                );
                if (existingIndex !== -1) {
                    const existing = updatedSelectedItems[existingIndex];
                    updatedSelectedItems[existingIndex] = {
                        ...existing,
                        weight: (parseFloat(existing.weight) + parseFloat(newStock.weight)).toFixed(2),
                        quantity: (parseFloat(existing.quantity) + parseFloat(newStock.quantity)).toString(),
                    };
                } else {
                    updatedSelectedItems.push(newStock);
                }
            } else {
                updatedSelectedItems.push(newStock);
            }
        });
        const newAddedIds = new Set(addedStockIds);
        selectedDetailRows.forEach(row => {
            const isPacket = row.stock_type === 'packet';
            const stockData = isPacket ? row.packet_diamond : row.diamond;
            const stockId = isPacket ? stockData?.packet_id : stockData?.stock_id;
            newAddedIds.add(`${stockId}_${row.stock_type}`);
        });
        setSelectedItems(updatedSelectedItems);
        const newManuallyAdded = processedStocks.filter(stock => {
            const isPacket = stock.stock_type === 'packet';
            const stockData = isPacket ? stock.packet_diamond : stock.diamond;
            const stockId = isPacket ? stockData?.packet_id : stockData?.stock_id;

            return !manuallyAddedStocks.some(existing => {
                const existingIsPacket = existing.stock_type === 'packet';
                const existingStockData = existingIsPacket ? existing.packet_diamond : existing.diamond;
                const existingStockId = existingIsPacket ? existingStockData?.packet_id : existingStockData?.stock_id;

                return existingStockId === stockId && existing.stock_type === stock.stock_type;
            });
        });
        setManuallyAddedStocks(prev => [...prev, ...newManuallyAdded]);
        setAddedStockIds(newAddedIds);
        setSelectedDetailRows([]);
        toast.success(`${selectedDetailRows.length} item(s) added to invoice`);
    };

    const handleRemoveManualStock = (stockToRemove: any) => {
        const isPacket = stockToRemove.stock_type === 'packet';
        const stockData = isPacket ? stockToRemove.packet_diamond : stockToRemove.diamond;
        const stockId = isPacket ? stockData?.packet_id : stockData?.stock_id;
        setSelectedItems(prev =>
            prev.filter(row => {
                const rowIsPacket = row.stock_type === 'packet';
                const rowStockData = rowIsPacket ? row.packet_diamond : row.diamond;
                const rowStockId = rowIsPacket ? rowStockData?.packet_id : rowStockData?.stock_id;

                return !(rowStockId === stockId &&
                    row.stock_type === stockToRemove.stock_type &&
                    row.isManuallyAdded);
            })
        );
        setManuallyAddedStocks(prev =>
            prev.filter(row => {
                const rowIsPacket = row.stock_type === 'packet';
                const rowStockData = rowIsPacket ? row.packet_diamond : row.diamond;
                const rowStockId = rowIsPacket ? rowStockData?.packet_id : rowStockData?.stock_id;

                return !(rowStockId === stockId && row.stock_type === stockToRemove.stock_type);
            })
        );
        const newAddedIds = new Set(addedStockIds);
        newAddedIds.delete(`${stockId}_${stockToRemove.stock_type}`);
        setAddedStockIds(newAddedIds);
        toast.success('Item removed from invoice');
    };

    const getDefaultValues = useCallback(() => {
        if (!purchaseMemoData) {
            return {
                memo_id: memoId || '',
                invoice_number: '',
                purchase_date: '',
                report_date: '',
                payment_terms: '',
                shipping_terms: '',
                payment_method: '',
                notes: '',
                paid_amount: '',
                payment_notes: '',
                attachment: null,
                payment_proof: null,
                payment_reference: '',
                bank_details: ''
            };
        }

        // const formattedPurchaseDate = formatDateForInput(purchaseMemoData.purchase_date);
        // const formattedReportDate = formatDateForInput(purchaseMemoData.report_date);
        // const invoiceNumber = `INV-${purchaseMemoData.memo_reference_number || purchaseMemoData.id}`;
        return {
            memo_id: memoId || purchaseMemoData.id || '',
            invoice_number: '',
            purchase_date: '',
            report_date: '',
            payment_terms: purchaseMemoData.payment_terms || '',
            shipping_terms: purchaseMemoData.shipping_terms || '',
            payment_method: '',
            notes: purchaseMemoData.notes || '',
            paid_amount: calculateSelectedItemsTotal(),
            payment_notes: '',
            attachment: null,
            payment_proof: null,
            payment_reference: '',
            bank_details: ''
        };
    }, [purchaseMemoData, memoId, calculateSelectedItemsTotal]);

    const {
        control,
        handleSubmit,
        formState: { errors },
        reset,
        clearErrors,
        setValue,
        watch,
    } = useForm({
        defaultValues: getDefaultValues()
    });
    const purchaseDate = watch('purchase_date');
    const reportDate = watch('report_date');
    const previousPurchaseDateRef = useRef('');

    const getPurchaseMemoDetails = async () => {
        try {
            const data = await GET_PURCHASE_MEMO_DETAILS(memoId);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                setPurchaseMemoData(data?.data);
                if (selectedStocks && data?.data?.memo_items) {
                    try {
                        const stockIds = JSON.parse(selectedStocks);
                        const preselectedItems = data.data.memo_items.filter((item: any) =>
                            stockIds.includes(item.id)
                        );
                        setSelectedItems(preselectedItems);
                    } catch (e) {
                    }
                }
            } else {
                toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    };

    const handleRedirect = () => {
        router.back()
    }

    const getAllMasterDataApi = async (masterType: string) => {
        try {
            const data = await GET_SINGLE_MASTER(masterType);
            if (data.code === 200 || data.code === '200') {
                const options = data?.data?.map((item: any) => ({
                    value: item.id,
                    label: item.name,
                }));
                setMasterData(options);
            } else {
                toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    };

    const getSupplierMemoList = async (supplierId: any, searchText: string = '') => {
        try {
            const payload = {
                per_page_rows: 1000,
                current_page: 1,
                search_text: searchText.trim(),
            };
            const data = await GET_SUPPLIER_ALL_PURCHASE_MEMO(payload, supplierId, purchaseMemoData?.company_id);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                setSupplierMemoList(data?.data?.result || []);
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        }
    };

    const getMemoDetailsForPopup = async (memoIds: any[]) => {
        try {
            const promises = memoIds.map(memoId => GET_PURCHASE_MEMO_DETAILS(Number(memoId)));
            const results = await Promise.all(promises);
            const memoDetailsArray = results
                .filter(data => data.code === DEFAULT_STATUS_CODE_SUCCESS)
                .map(data => ({
                    ...data?.data,
                    id: normalizeMemoId(data?.data?.id)
                }));
            setSelectedMemoDetails(memoDetailsArray);
        } catch (e: any) {
            toast.error(e?.data?.message);
        }
    };

    const handleFormSubmit = async (data: any) => {
        if (selectedItems.length === 0) {
            toast.error('No items selected for invoice');

            return;
        }
        setLoading(true);
        try {
            const memoIdArray = selectedMemoForDetail.length > 0
                ? [Number(purchaseMemoData?.id), ...selectedMemoForDetail.map((id: any) => Number(id))]
                : [Number(purchaseMemoData?.id)];
            const payload: any = {
                invoice_number: data.invoice_number,
                purchase_date: data.purchase_date,

                // payment_terms: data.payment_terms,
                // shipping_terms: data.shipping_terms,
                // payment_method: data.payment_method,
                notes: data.notes,

                // paid_amount: data.paid_amount,
                payment_notes: data.payment_notes,
                attachment: data.attachment,

                // payment_proof: data.payment_proof,
                // payment_reference: data.payment_reference,
                // bank_details: data.bank_details,
                due_date: data?.report_date || "",
                supplier: purchaseMemoData?.supplier_id,
                items: selectedItems?.map((item: any) => {
                    const isPacket = item.stock_type === 'packet';
                    const stockData = isPacket ? item.packet_diamond : item.diamond;

                    const weightToUse = item.remaining_weight || item.weight;

                    return {
                        item_id: item.id,
                        weight: Number(weightToUse),
                        quantity: item.quantity ? Number(item.quantity) : 1,
                        cost_per_carat: stockData?.cost_per_carat,
                    };
                }),
            };
            memoIdArray.forEach((id: any, index: number) => {
                payload[`memo_ids[${index}]`] = id;
            });

            const response = await CREATE_PURCHASE_INVOICE(payload);
            if (response.code === DEFAULT_STATUS_CODE_SUCCESS) {
                toast.success(`Invoice created successfully for ${selectedItems.length} items`);
                router.push(`/purchase-invoice`);
            } else {
                toast.error(response.message || 'Failed to create invoice');
            }

        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        } finally {
            setLoading(false);
        }
    };

    const handleEditDescriptionClick = (row: any, e: React.MouseEvent) => {
        e.stopPropagation();
        const isPacket = row.stock_type === 'packet';
        const stockData = isPacket ? row.packet_diamond : row.diamond;
        const stockId = isPacket ? stockData?.packet_id : stockData?.stock_id;
        const rowKey = `${stockId}_${row.stock_type}`;
        setEditingDescriptions(prev => ({
            ...prev,
            [rowKey]: true
        }));
        if (!editedDescriptions[rowKey]) {
            let defaultDescription = row?.description;
            if (!defaultDescription) {
                const measurements = [
                    stockData?.measurement_depth,
                    stockData?.measurement_width,
                    stockData?.measurement_length
                ].filter((m: any) => m != null && m !== '');
                const measurementStr = measurements.length > 0
                    ? measurements.join('x') + 'mm'
                    : '';
                const parts = [
                    measurementStr,
                    stockData?.shape_master?.name,
                    stockData?.color_master?.name,
                    stockData?.clarity_master?.name
                ].filter((p: any) => p != null && p !== '');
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
        const isPacket = row.stock_type === 'packet';
        const stockData = isPacket ? row.packet_diamond : row.diamond;
        const stockId = isPacket ? stockData?.packet_id : stockData?.stock_id;
        const rowKey = `${stockId}_${row.stock_type}`;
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
        const isPacket = row.stock_type === 'packet';
        const stockData = isPacket ? row.packet_diamond : row.diamond;
        const stockId = isPacket ? stockData?.packet_id : stockData?.stock_id;
        const rowKey = `${stockId}_${row.stock_type}`;
        setEditedDescriptions(prev => ({
            ...prev,
            [rowKey]: newDescription
        }));
    };

    const handleSaveDescription = async (row: any, e: React.MouseEvent) => {
        e.stopPropagation();
        const isPacket = row.stock_type === 'packet';
        const stockData = isPacket ? row.packet_diamond : row.diamond;
        const stockId = isPacket ? stockData?.packet_id : stockData?.stock_id;
        const rowKey = `${stockId}_${row.stock_type}`;
        const newDescription = editedDescriptions[rowKey];
        const payload = {
            description: newDescription
        };
        try {
            const response = await UPDATE_PURCHASE_MEMO_DESCRIPTION(row.id, payload);
            if (response.code === DEFAULT_STATUS_CODE_SUCCESS) {
                toast.success('Description updated successfully');
                const updatedItems = selectedItems.map((item: any) => {
                    const itemIsPacket = item.stock_type === 'packet';
                    const itemStockData = itemIsPacket ? item.packet_diamond : item.diamond;
                    const itemStockId = itemIsPacket ? itemStockData?.packet_id : itemStockData?.stock_id;

                    return itemStockId === stockId && item.stock_type === row.stock_type
                        ? { ...item, description: newDescription }
                        : item;
                });
                setSelectedItems(updatedItems);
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

    useEffect(() => {
        getAllMasterDataApi('payment_method');
    }, []);

    useEffect(() => {
        if (memoId) {
            getPurchaseMemoDetails();
        }
    }, [memoId]);

    useEffect(() => {
        if (purchaseMemoData?.supplier_id) {
            const debounceTimer = window.setTimeout(() => {
                getSupplierMemoList(purchaseMemoData.supplier_id, supplierMemoSearchText);
            }, 350);

            return () => window.clearTimeout(debounceTimer);
        }
    }, [purchaseMemoData?.supplier_id, supplierMemoSearchText]);

    useEffect(() => {
        if (purchaseMemoData?.memo_reference_number && selectedMemoForDetail.length > 0) {
            const currentMemoNumber = purchaseMemoData.memo_reference_number;
            const filtered = selectedMemoForDetail.filter(id => {
                const memo = supplierMemoList.find(m => normalizeMemoId(m.id) === normalizeMemoId(id));

                return memo?.memo_reference_number !== currentMemoNumber;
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
    }, [purchaseMemoData?.memo_reference_number, supplierMemoList]);

    useEffect(() => {
        if (purchaseMemoData) {
            reset(getDefaultValues());
        }
    }, [purchaseMemoData?.id, reset]);

    useEffect(() => {
        const previousPurchaseDate = previousPurchaseDateRef.current;

        const shouldClearReportDateWhenInvoiceSelected = !previousPurchaseDate && purchaseDate && reportDate;
        const isReportDateBeforeInvoiceDate = purchaseDate && reportDate && reportDate < purchaseDate;

        if (shouldClearReportDateWhenInvoiceSelected || isReportDateBeforeInvoiceDate) {
            setValue('report_date', '', { shouldDirty: true, shouldValidate: false });
            clearErrors('report_date');
        }

        previousPurchaseDateRef.current = purchaseDate || '';
    }, [clearErrors, purchaseDate, reportDate, setValue]);

    const getMemoOptionById = (id: any) => {
        const normalizedId = normalizeMemoId(id);

        return supplierMemoList.find((memo: any) => normalizeMemoId(memo.id) === normalizedId)
            || selectedMemoDetails.find((memo: any) => normalizeMemoId(memo.id) === normalizedId);
    };

    return (
        <>

            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <BackArrow size='md' onClick={handleRedirect} />
                <h2 style={{ marginTop: 10, marginBottom: 10 }}>Back</h2>
            </Box>
            <Grid container spacing={2}>
                <Grid item xs={12}>
                    <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
                        <CardHeader
                            title={
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                                        Create Purchase Invoice
                                    </Typography>
                                </Box>
                            }
                        />
                        <Divider />
                        <CardContent sx={{ p: 3 }}>
                            {purchaseMemoData?.supplier_id && (
                                <Box sx={{
                                    mb: 3,
                                    p: 2.5,
                                    bgcolor: '#f8f9fa',
                                    borderColor: 'divider',
                                    borderRadius: 2
                                }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                                        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                                            View Other Memo from Supplier
                                        </Typography>
                                    </Box>
                                    <Grid container spacing={2}>
                                        <Grid item xs={12} md={6}>
                                            <TextField
                                                fullWidth
                                                size="small"
                                                value={supplierMemoSearchText}
                                                onChange={(e) => setSupplierMemoSearchText(e.target.value)}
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
                                                    labelId="memo-select-purchase-invoice-label"
                                                    id="memo-select-purchase-invoice"
                                                    multiple
                                                    value={selectedMemoForDetail}
                                                    size="small"
                                                    onChange={(e) => {
                                                        const value = (e.target.value as any[]).map((id: any) => normalizeMemoId(id));
                                                        const previousValue = selectedMemoForDetail;
                                                        const removedMemoIds = previousValue.filter(id => !value.includes(id));
                                                        if (removedMemoIds.length > 0) {
                                                            setSelectedItems(prevRows =>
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
                                                                selectedItems.forEach(row => {
                                                                    if (row.memo_id && removedMemoIds.includes(normalizeMemoId(row.memo_id))) {
                                                                        newIds.delete(`${row.diamond?.stock_id}_${row.diamond?.stock_type}`);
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
                                                                    if (memo?.memo_reference_number === purchaseMemoData?.memo_reference_number) {
                                                                        return null;
                                                                    }

                                                                    return (
                                                                        <Chip
                                                                            key={value}
                                                                            label={memo?.memo_reference_number || `Memo #${value}`}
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
                                                                                setSelectedItems(prevRows =>
                                                                                    prevRows.filter(row => normalizeMemoId(row.memo_id) !== value)
                                                                                );
                                                                                setManuallyAddedStocks(prev =>
                                                                                    prev.filter(stock => normalizeMemoId(stock.memo_id) !== value)
                                                                                );
                                                                                setAddedStockIds(prevIds => {
                                                                                    const newIds = new Set(prevIds);
                                                                                    selectedItems.forEach(row => {
                                                                                        if (normalizeMemoId(row.memo_id) === value) {
                                                                                            newIds.delete(`${row.diamond?.stock_id}_${row.diamond?.stock_type}`);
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
                                                    {(() => {
                                                        const filteredMemoOptions = supplierMemoList.filter(
                                                            (memo: any) => memo.memo_reference_number !== purchaseMemoData?.memo_reference_number
                                                        );
                                                        const searchMatchesCurrentMemoOnly = supplierMemoSearchText.trim() !== ''
                                                            && filteredMemoOptions.length === 0
                                                            && supplierMemoList.some((memo: any) => memo.memo_reference_number === purchaseMemoData?.memo_reference_number);

                                                        if (filteredMemoOptions.length === 0) {
                                                            return (
                                                                <MenuItem disabled>
                                                                    {supplierMemoSearchText.trim()
                                                                        ? searchMatchesCurrentMemoOnly
                                                                            ? 'Only current memo matched; current memo is excluded here'
                                                                            : 'No memos found for this search'
                                                                        : 'No other memo available for this supplier'}
                                                                </MenuItem>
                                                            );
                                                        }

                                                        return filteredMemoOptions.map((memo: any) => (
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
                                                                        {memo.memo_reference_number}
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
                                                        ));
                                                    })()}
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                    </Grid>
                                </Box>
                            )}
                            {selectedMemoDetails?.length > 0 && selectedMemoForDetail?.length > 0 && (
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
                                                label={`${selectedMemoDetails.length} memo(s)`}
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
                                    {selectedMemoDetails.map((memoDetail: any, memoIndex: number) => (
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
                                                            {memoDetail.memo_reference_number}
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
                                                            label={`${memoDetail.memo_items?.filter((item: any) => {
                                                                const isPacket = item.stock_type === 'packet';
                                                                const stockData = isPacket ? item.packet_diamond : item.diamond;
                                                                const stockId = isPacket ? stockData?.packet_id : stockData?.stock_id;

                                                                return !addedStockIds.has(`${stockId}_${item.stock_type}`) &&
                                                                    item.item_status === 'received';
                                                            }).length || 0} items`}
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
                                                            <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', minWidth: 60, py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>SELECT</TableCell>
                                                            <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>STOCK ID</TableCell>
                                                            <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>TYPE</TableCell>
                                                            <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>SHAPE</TableCell>
                                                            <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>COLOR</TableCell>
                                                            <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>CLARITY</TableCell>
                                                            <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>QTY</TableCell>
                                                            <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', minWidth: 100, py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>WEIGHT</TableCell>
                                                            <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', minWidth: 120, py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>RETURN/QTY</TableCell>
                                                            <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', minWidth: 120, py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>INVOICE/QTY</TableCell>
                                                            <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', minWidth: 120, py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>REMAIN/QTY</TableCell>
                                                            <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>PRICE/CT</TableCell>
                                                            <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>TOTAL</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {(() => {
                                                            const filteredItems = memoDetail.memo_items?.filter((item: any) => {
                                                                const isPacket = item.stock_type === 'packet';
                                                                const stockData = isPacket ? item.packet_diamond : item.diamond;
                                                                const stockId = isPacket ? stockData?.packet_id : stockData?.stock_id;

                                                                return !addedStockIds.has(`${stockId}_${item.stock_type}`) &&
                                                                    item.item_status === 'received';
                                                            }) || [];

                                                            if (filteredItems.length === 0) {
                                                                return (
                                                                    <TableRow>
                                                                        <TableCell colSpan={13} align="center" sx={{ py: 4 }}>
                                                                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                                                                                <Icon icon="mdi:information-outline" style={{ fontSize: '40px', color: '#bbb' }} />
                                                                                <Typography variant="body2" color="text.secondary">
                                                                                    No received items available
                                                                                </Typography>
                                                                            </Box>
                                                                        </TableCell>
                                                                    </TableRow>
                                                                );
                                                            }

                                                            return filteredItems.map((item: any, index: number) => {
                                                                const isPacket = item.stock_type === 'packet';
                                                                const stockData = isPacket ? item.packet_diamond : item.diamond;
                                                                const stockId = isPacket ? stockData?.packet_id : stockData?.stock_id;

                                                                return (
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
                                                                                    (row: any) => {
                                                                                        const rowStockData = row.stock_type === 'packet' ? row.packet_diamond : row.diamond;
                                                                                        const rowStockId = row.stock_type === 'packet' ? rowStockData?.packet_id : rowStockData?.stock_id;

                                                                                        return rowStockId === stockId && normalizeMemoId(row.memo_id) === normalizeMemoId(memoDetail.id);
                                                                                    }
                                                                                )}
                                                                                onChange={() => handleDetailRowCheckboxChange(item, memoDetail.id)}
                                                                            />
                                                                        </TableCell>
                                                                        <TableCell align="center">
                                                                            <Typography variant="body2" fontWeight={600} fontSize="0.85rem" color="primary.main">
                                                                                {stockId || '—'}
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
                                                                            <Typography variant="body2" fontSize="0.8rem">{stockData?.shape_master?.name || '—'}</Typography>
                                                                        </TableCell>
                                                                        <TableCell align="center">
                                                                            <Typography variant="body2" fontSize="0.8rem">{stockData?.color_master?.name || '—'}</Typography>
                                                                        </TableCell>
                                                                        <TableCell align="center">
                                                                            <Typography variant="body2" fontSize="0.8rem">{stockData?.clarity_master?.name || '—'}</Typography>
                                                                        </TableCell>
                                                                        <TableCell align="center">
                                                                            <Typography variant="body2" fontSize="0.8rem" fontWeight={600}>{item.quantity || '—'}</Typography>
                                                                        </TableCell>
                                                                        <TableCell align="center">
                                                                            <Typography variant="body2" fontWeight={600} fontSize="0.85rem">
                                                                                {item.weight || stockData?.weight || '—'}
                                                                            </Typography>
                                                                        </TableCell>
                                                                        <TableCell align="center">
                                                                            <Typography variant="body2" fontSize="0.8rem">
                                                                                {item.returned_weight || stockData?.returned_weight || '—'}
                                                                            </Typography>
                                                                        </TableCell>
                                                                        <TableCell align="center">
                                                                            <Typography variant="body2" fontSize="0.8rem">
                                                                                {item.invoiced_weight || stockData?.invoiced_weight || '—'}
                                                                            </Typography>
                                                                        </TableCell>
                                                                        <TableCell align="center">
                                                                            <Typography variant="body2" fontWeight={600} fontSize="0.85rem">
                                                                                {item.remaining_weight || item.weight || '—'}
                                                                            </Typography>
                                                                        </TableCell>
                                                                        <TableCell align="center">
                                                                            <Typography variant="body2" color="success.main" fontWeight={600} fontSize="0.85rem">
                                                                                ${item.stock_type === 'packet' ? (stockData?.carat_rate || '0.00') : (stockData?.rate || '0.00')}
                                                                            </Typography>
                                                                        </TableCell>
                                                                        <TableCell align="center">
                                                                            <Typography variant="body2" fontWeight={600} fontSize="0.85rem" color="text.primary">
                                                                                ${item.total_cost || '0.00'}
                                                                            </Typography>
                                                                        </TableCell>
                                                                    </TableRow>
                                                                );
                                                            });
                                                        })()}
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>
                                        </Card>
                                    ))}
                                </Box>
                            )}
                            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, mt: selectedMemoDetails?.length > 0 ? 3 : 0 }}>
                                Selected Items for Invoice
                            </Typography>
                            {(() => {
                                const diamondStocks = selectedItems?.filter((item: any) => item.stock_type === 'diamond') || [];
                                const packetStocks = selectedItems?.filter((item: any) => item.stock_type === 'packet') || [];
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
                                                            <TableCell align="center" sx={{ minWidth: 150, bgcolor: '#e3f2fd', fontWeight: 700 }}>Stock ID</TableCell>
                                                            <TableCell align="center" sx={{ minWidth: 150, bgcolor: '#e3f2fd', fontWeight: 700 }}>Shape</TableCell>
                                                            <TableCell align="center" sx={{ minWidth: 100, bgcolor: '#e3f2fd', fontWeight: 700 }}>Fancy Color</TableCell>
                                                            <TableCell align="center" sx={{ minWidth: 100, bgcolor: '#e3f2fd', fontWeight: 700 }}>Clarity</TableCell>
                                                            <TableCell align="center" sx={{ minWidth: 100, bgcolor: '#e3f2fd', fontWeight: 700 }}>Lab</TableCell>
                                                            <TableCell align="center" sx={{ minWidth: 100, bgcolor: '#e3f2fd', fontWeight: 700 }}>Quantity</TableCell>
                                                            <TableCell align="center" sx={{ minWidth: 100, bgcolor: '#e3f2fd', fontWeight: 700 }}>Weight</TableCell>
                                                            <TableCell align="center" sx={{ minWidth: 140, bgcolor: '#e3f2fd', fontWeight: 700 }}>Cost Per Carat</TableCell>
                                                            <TableCell align="center" sx={{ minWidth: 140, bgcolor: '#e3f2fd', fontWeight: 700 }}>Total</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {diamondStocks.map((item: any, idx: number) => {
                                                            const stockData = item.diamond;
                                                            const stockId = stockData?.stock_id;

                                                            return (
                                                                <TableRow key={`${stockId}_diamond_${idx}`}>
                                                                    {manuallyAddedStocks.length > 0 && (
                                                                        <TableCell align="center" sx={{ minWidth: 80 }}>
                                                                            {item.isManuallyAdded ? (
                                                                                <IconButton
                                                                                    size="small"
                                                                                    color="error"
                                                                                    onClick={() => handleRemoveManualStock(item)}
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
                                                                        sx={{ minWidth: 150, cursor: stockId ? 'pointer' : 'default' }}
                                                                        onClick={() => handleCopyCellValue(stockId, `diamond-stock-${stockId}-${idx}`)}
                                                                    >
                                                                        <Tooltip
                                                                            title={stockId ? (copiedCellKey === `diamond-stock-${stockId}-${idx}` ? 'Copied!' : 'Click to copy') : ''}
                                                                            arrow
                                                                            disableHoverListener={!stockId}
                                                                        >
                                                                            <Typography fontWeight={600} color={copiedCellKey === `diamond-stock-${stockId}-${idx}` ? 'success.main' : 'primary.main'} sx={{ transition: 'color 0.15s ease' }}>
                                                                                {stockId || '-'}
                                                                            </Typography>
                                                                        </Tooltip>
                                                                    </TableCell>
                                                                    <TableCell align="center" sx={{ minWidth: 150 }}>
                                                                        <Typography>{stockData?.shape_master?.name || '—'}</Typography>
                                                                    </TableCell>
                                                                    <TableCell align="center" sx={{ minWidth: 100 }}>
                                                                        <Typography>{stockData?.color_master?.name || '—'}</Typography>
                                                                    </TableCell>
                                                                    <TableCell align="center" sx={{ minWidth: 100 }}>
                                                                        <Typography>{stockData?.clarity_master?.name || '—'}</Typography>
                                                                    </TableCell>
                                                                    <TableCell align="center" sx={{ minWidth: 100 }}>
                                                                        <Typography>{stockData?.lab_master?.name || '—'}</Typography>
                                                                    </TableCell>
                                                                    <TableCell align="center" sx={{ minWidth: 100 }}>
                                                                        <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                                                                            {item.default_quantity || item.quantity || 1}
                                                                        </Typography>
                                                                    </TableCell>
                                                                    <TableCell align="center" sx={{ minWidth: 100 }}>
                                                                        <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                                                                            {item.default_weight || item.weight || stockData?.weight}
                                                                        </Typography>
                                                                    </TableCell>
                                                                    <TableCell align="center" sx={{ minWidth: 140 }}>
                                                                        <Typography sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                                            {editingProductId === stockId ? (
                                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                                    <TextField
                                                                                        label="Cost"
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
                                                                                        onClick={() => handleEnter(item)}
                                                                                    >
                                                                                        ✓
                                                                                    </IconButton>
                                                                                    <IconButton
                                                                                        color="error"
                                                                                        sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                                                                        onClick={() => handleCancel(item)}
                                                                                    >
                                                                                        X
                                                                                    </IconButton>
                                                                                </Box>
                                                                            ) : (
                                                                                <>
                                                                                    <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                                                                                        ${stockData?.cost_per_carat || '0.00'}
                                                                                    </Typography>
                                                                                    <IconButton
                                                                                        onClick={() => handleEdit(item)}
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
                                                                        <Typography sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                                            {editPricingId === stockId ? (
                                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: { xs: '100%', sm: '150px', md: '200px' } }}>
                                                                                    <TextField
                                                                                        label="Total Cost"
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
                                                                                        onClick={() => handleEnterPrice(item)}
                                                                                    >
                                                                                        ✓
                                                                                    </IconButton>
                                                                                    <IconButton
                                                                                        color="error"
                                                                                        sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                                                                        onClick={() => handleCancelPrice(item)}
                                                                                    >
                                                                                        X
                                                                                    </IconButton>
                                                                                </Box>
                                                                            ) : (
                                                                                <>
                                                                                    <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                                                                                        ${item.total_cost || '0.00'}
                                                                                    </Typography>
                                                                                    <IconButton
                                                                                        onClick={() => handleEditData(item)}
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
                                                            );
                                                        })}
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>
                                        </Box>
                                    );
                                };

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
                                                            <TableCell align="center" sx={{ minWidth: 150, bgcolor: '#f3e5f5', fontWeight: 700 }}>Stock ID</TableCell>
                                                            <TableCell align="center" sx={{ minWidth: 300, bgcolor: '#f3e5f5', fontWeight: 700 }}>Description</TableCell>
                                                            <TableCell align="center" sx={{ minWidth: 100, bgcolor: '#f3e5f5', fontWeight: 700 }}>Quantity</TableCell>
                                                            <TableCell align="center" sx={{ minWidth: 100, bgcolor: '#f3e5f5', fontWeight: 700 }}>Weight</TableCell>
                                                            <TableCell align="center" sx={{ minWidth: 120, bgcolor: '#f3e5f5', fontWeight: 700 }}>Return/Weight</TableCell>
                                                            <TableCell align="center" sx={{ minWidth: 120, bgcolor: '#f3e5f5', fontWeight: 700 }}>Invoice/Weight</TableCell>
                                                            <TableCell align="center" sx={{ minWidth: 120, bgcolor: '#f3e5f5', fontWeight: 700 }}>Remain/Weight</TableCell>
                                                            <TableCell align="center" sx={{ minWidth: 140, bgcolor: '#f3e5f5', fontWeight: 700 }}>Cost Per Carat</TableCell>
                                                            <TableCell align="center" sx={{ minWidth: 140, bgcolor: '#f3e5f5', fontWeight: 700 }}>Total</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {packetStocks.map((item: any, idx: number) => {
                                                            const stockData = item.packet_diamond;
                                                            const stockId = stockData?.packet_id;
                                                            const rowKey = `${stockId}_${item.stock_type}`;

                                                            return (
                                                                <TableRow key={`${stockId}_packet_${idx}`}>
                                                                    {manuallyAddedStocks.length > 0 && (
                                                                        <TableCell align="center" sx={{ minWidth: 80 }}>
                                                                            {item.isManuallyAdded ? (
                                                                                <IconButton
                                                                                    size="small"
                                                                                    color="error"
                                                                                    onClick={() => handleRemoveManualStock(item)}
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
                                                                        sx={{ minWidth: 150, cursor: stockId ? 'pointer' : 'default' }}
                                                                        onClick={() => handleCopyCellValue(stockId, `packet-stock-${stockId}-${idx}`)}
                                                                    >
                                                                        <Tooltip
                                                                            title={stockId ? (copiedCellKey === `packet-stock-${stockId}-${idx}` ? 'Copied!' : 'Click to copy') : ''}
                                                                            arrow
                                                                            disableHoverListener={!stockId}
                                                                        >
                                                                            <Typography fontWeight={600} color={copiedCellKey === `packet-stock-${stockId}-${idx}` ? 'success.main' : 'secondary.main'} sx={{ transition: 'color 0.15s ease' }}>
                                                                                {stockId || '-'}
                                                                            </Typography>
                                                                        </Tooltip>
                                                                    </TableCell>
                                                                    <TableCell align="center" sx={{ minWidth: 300 }} onClick={(e) => e.stopPropagation()}>
                                                                        {editingDescriptions[rowKey] ? (
                                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                                <TextField
                                                                                    multiline
                                                                                    rows={2}
                                                                                    size="small"
                                                                                    value={editedDescriptions[rowKey] ?? item?.description}
                                                                                    onChange={(e) => handleDescriptionInputChange(item, e.target.value)}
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
                                                                                <Typography sx={{ fontSize: '0.875rem' }}>
                                                                                    {(() => {
                                                                                        if (item?.description) return item.description;

                                                                                        const measurements = [
                                                                                            stockData?.measurement_depth,
                                                                                            stockData?.measurement_width,
                                                                                            stockData?.measurement_length
                                                                                        ].filter((m: any) => m != null && m !== '');

                                                                                        const measurementStr = measurements.length > 0
                                                                                            ? measurements.join('x') + 'mm'
                                                                                            : '';

                                                                                        const parts = [
                                                                                            measurementStr,
                                                                                            stockData?.shape_master?.name,
                                                                                            stockData?.color_master?.name,
                                                                                            stockData?.clarity_master?.name
                                                                                        ].filter((p: any) => p != null && p !== '');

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
                                                                    <TableCell align="center" sx={{ minWidth: 100 }}>
                                                                        <Typography sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                                            {editQuantityId === stockId ? (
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
                                                                                        onClick={() => handleQuantityEnter(item)}
                                                                                    >
                                                                                        ✓
                                                                                    </IconButton>
                                                                                    <IconButton
                                                                                        color="error"
                                                                                        sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                                                                        onClick={() => handleQuantityCancel(item)}
                                                                                    >
                                                                                        X
                                                                                    </IconButton>
                                                                                </Box>
                                                                            ) : (
                                                                                <>
                                                                                    <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                                                                                        {item.remaining_quantity || item.quantity}
                                                                                    </Typography>
                                                                                    <IconButton
                                                                                        onClick={() => handleQuantity(item)}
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
                                                                            {stockData?.weight || item.weight || '-'}
                                                                        </Typography>
                                                                    </TableCell>
                                                                    <TableCell align="center" sx={{ minWidth: 120 }}>
                                                                        <Typography>{item.returned_weight || stockData?.returned_weight || '-'}</Typography>
                                                                    </TableCell>
                                                                    <TableCell align="center" sx={{ minWidth: 120 }}>
                                                                        <Typography>{item.invoiced_weight || stockData?.invoiced_weight || '-'}</Typography>
                                                                    </TableCell>
                                                                    <TableCell align="center" sx={{ minWidth: 120 }}>
                                                                        <Typography sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                                            {editWeightId === stockId ? (
                                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: { xs: '100%', sm: '150px', md: '200px' } }}>
                                                                                    <TextField
                                                                                        label="Remain/Qty"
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
                                                                                        onClick={() => handleWeightEnter(item)}
                                                                                    >
                                                                                        ✓
                                                                                    </IconButton>
                                                                                    <IconButton
                                                                                        color="error"
                                                                                        sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                                                                        onClick={() => handleWeightCancel(item)}
                                                                                    >
                                                                                        X
                                                                                    </IconButton>
                                                                                </Box>
                                                                            ) : (
                                                                                <>
                                                                                    <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                                                                                        {item.remaining_weight || item.weight || '-'}
                                                                                    </Typography>
                                                                                    <IconButton
                                                                                        onClick={() => handleWeight(item)}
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
                                                                        <Typography sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                                            {editingProductId === stockId ? (
                                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                                    <TextField
                                                                                        label="Cost"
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
                                                                                        onClick={() => handleEnter(item)}
                                                                                    >
                                                                                        ✓
                                                                                    </IconButton>
                                                                                    <IconButton
                                                                                        color="error"
                                                                                        sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                                                                        onClick={() => handleCancel(item)}
                                                                                    >
                                                                                        X
                                                                                    </IconButton>
                                                                                </Box>
                                                                            ) : (
                                                                                <>
                                                                                    <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                                                                                        ${stockData?.cost_per_carat || '0.00'}
                                                                                    </Typography>
                                                                                    <IconButton
                                                                                        onClick={() => handleEdit(item)}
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
                                                                        <Typography sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                                            {editPricingId === stockId ? (
                                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: { xs: '100%', sm: '150px', md: '200px' } }}>
                                                                                    <TextField
                                                                                        label="Total Cost"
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
                                                                                        onClick={() => handleEnterPrice(item)}
                                                                                    >
                                                                                        ✓
                                                                                    </IconButton>
                                                                                    <IconButton
                                                                                        color="error"
                                                                                        sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                                                                        onClick={() => handleCancelPrice(item)}
                                                                                    >
                                                                                        X
                                                                                    </IconButton>
                                                                                </Box>
                                                                            ) : (
                                                                                <>
                                                                                    <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                                                                                        ${item.total_cost || '0.00'}
                                                                                    </Typography>
                                                                                    <IconButton
                                                                                        onClick={() => handleEditData(item)}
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
                                                            );
                                                        })}
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>
                                        </Box>
                                    );
                                };

                                if (selectedItems?.length === 0) {
                                    return (
                                        <Box sx={{ mb: 3, border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 4 }}>
                                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                                                <Icon icon="material-symbols:inbox" style={{ fontSize: '48px', color: '#ccc' }} />
                                                <Typography variant="h6" color="text.secondary">
                                                    No items selected
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    Please select items from the purchase memo above or add items from other memos
                                                </Typography>
                                            </Box>
                                        </Box>
                                    );
                                }

                                return (
                                    <>
                                        {renderDiamondTable()}
                                        {renderPacketTable()}
                                    </>
                                );
                            })()}
                            <form onSubmit={handleSubmit(handleFormSubmit)}>
                                <Grid container spacing={3}>
                                    <Grid item xs={12}>
                                        <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057', mb: 2 }}>
                                            Basic Information
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <InputControlField
                                            label="Invoice Number*"
                                            type="text"
                                            fieldName="invoice_number"
                                            control={control}
                                            errors={errors}
                                            placeholder="Enter invoice number"
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <DateControlFieldForm
                                            label="Invoice Date*"
                                            fieldName="purchase_date"
                                            control={control}
                                            errors={errors}
                                            allowPast={true}
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <DateControlFieldForm
                                            label="Report Date*"
                                            fieldName="report_date"
                                            control={control}
                                            errors={errors}
                                            allowPast={true}
                                            minDate={purchaseDate || undefined}
                                        />
                                    </Grid>
                                    {/* <Grid item xs={12}>
                                        <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057', mb: 2, mt: 2 }}>
                                            Terms & Payment
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <InputControlField
                                            label="Payment Terms"
                                            fieldName="payment_terms"
                                            control={control}
                                            errors={errors}
                                            required={false}
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <InputControlField
                                            label="Shipping Terms"
                                            fieldName="shipping_terms"
                                            control={control}
                                            errors={errors}
                                            required={false}
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <AutocompleteControlField
                                            label="Payment Method *"
                                            fieldName="payment_method"
                                            control={control}
                                            errors={errors}
                                            options={masterData}
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <InputControlField
                                            label="Paid Amount"
                                            type="number"
                                            fieldName="paid_amount"
                                            control={control}
                                            errors={errors}
                                            placeholder="0.00"
                                            required={false}
                                            InputProps={{
                                                inputProps: { min: 0, step: 0.01 }
                                            }}
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <InputControlField
                                            label="Payment Reference"
                                            type="text"
                                            fieldName="payment_reference"
                                            control={control}
                                            errors={errors}
                                            placeholder="Transaction ID, Check number, etc."
                                            required={false}
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <InputControlField
                                            label="Bank Details"
                                            type="text"
                                            fieldName="bank_details"
                                            control={control}
                                            errors={errors}
                                            multiline
                                            maxRows={3}
                                            placeholder="Bank name, account details, routing number, etc."
                                            required={false}
                                        />
                                    </Grid> */}
                                    <Grid item xs={12}>
                                        <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057', mb: 2, mt: 2 }}>
                                            Notes & Attachments
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <InputControlField
                                            label="Notes"
                                            type="text"
                                            fieldName="notes"
                                            control={control}
                                            errors={errors}
                                            multiline
                                            maxRows={4}
                                            placeholder="Additional notes or comments..."
                                            required={false}
                                        />
                                    </Grid>
                                    {/* <Grid item xs={12} md={4}>
                                        <InputControlField
                                            label="Payment Notes"
                                            type="text"
                                            fieldName="payment_notes"
                                            control={control}
                                            errors={errors}
                                            multiline
                                            maxRows={4}
                                            placeholder="Payment specific notes..."
                                            required={false}
                                        />
                                    </Grid> */}
                                    {/* <Grid item xs={12} md={4}>
                                    </Grid> */}
                                    <Grid item xs={12} md={4}>
                                        <FileUploadControlField
                                            label="Attachment"
                                            fieldName="attachment"
                                            control={control}
                                            errors={errors}
                                            accept="image/*,application/pdf,.doc,.docx"
                                            required={false}
                                        />
                                    </Grid>
                                    {/* <Grid item xs={12} md={4}>
                                        <FileUploadControlField
                                            label="Payment Proof"
                                            fieldName="payment_proof"
                                            control={control}
                                            errors={errors}
                                            accept="image/*,application/pdf"
                                            required={false}
                                        />
                                    </Grid> */}
                                </Grid>
                                <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>

                                    <Button
                                        onClick={() => handleRedirect()}
                                        variant="outlined"
                                        sx={{ fontWeight: 500 }}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        disabled={loading || selectedItems.length === 0}
                                        sx={{
                                            fontWeight: 500,
                                            backgroundColor: 'primary.main',
                                            '&:hover': { backgroundColor: 'primary.dark' }
                                        }}
                                    >
                                        {loading ? 'Creating...' : 'Create Invoice'}
                                    </Button>
                                </Box>
                            </form>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </>
    );
};

export default CreatePurchaseInvoicePage;
