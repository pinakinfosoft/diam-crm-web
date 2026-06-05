import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import {
    Box,
    Typography,
    Autocomplete,
    TextField,
    InputAdornment,
    Button,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Card,
    CardHeader,
    Divider,
    FormControl,
    Select,
    MenuItem,
    Checkbox,
    Avatar,
} from '@mui/material';
import { Icon } from '@iconify/react';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import toast from 'react-hot-toast';
import { GET_USER_ALL_MEMO, GET_MEMO_DETAILS } from 'src/services/AdminServices';
import { DEFAULT_STATUS_CODE_SUCCESS } from 'src/AppConstants';
import moment from 'moment';

interface StockItem {
    stock_id: string;
    status: string;
    weight: number;
    rate: number;
    cost_per_carat?: number;
    shape_name: string;
    clarity_name: string;
    color_name: string;
    color_intensity_name?: string;
    lab_name: string;
    certificate: string;
    company_id?: string | number;
}

interface PacketItem {
    id: string;
    packet_id: string;
    status: string;
    weight: number;
    quantity: number;
    total_available_weight: number;
    total_available_quantity: number;
    memo_weight: number;
    memo_quantity: number;
    price_per_carat: number;
    cost_per_carat?: number;
    shape_name: string;
    color_name: string;
    company_id?: string | number;
}

interface StockSelectorProps {
    onSave: (data: {
        company_id?: string | number;
        stock_list?: Array<{
            stock_id: string;
            stock_type: 'diamond' | 'packet';
            rate: number;
            quantity?: number;
            weight?: number;
            memo_id?: number;
        }>;
        selected_memo_ids?: any[];
    }) => void;
    onCancel?: () => void;
    allStockData?: StockItem[];
    allPacketData?: PacketItem[];
    isloading?: boolean;
    companyId?: string | number;
    customerId?: string | number;
}

const StockSelector: React.FC<StockSelectorProps> = ({
    onSave,
    onCancel,
    allStockData = [],
    allPacketData = [],
    isloading,
    companyId,
    customerId
}) => {
    const router = useRouter();
    const isInvoice = router.pathname.includes('/invoice/');
    const [selectedProduct, setSelectedProduct] = useState<StockItem | null>(null);
    const [inputValue, setInputValue] = useState('');
    const [price, setPrice] = useState({
        editPrice: '',
        showPrice: ''
    });
    const [productList, setProductList] = useState<StockItem[]>([]);
    const [editingProductId, setEditingProductId] = useState<string | null>(null);
    const [editPricingId, setEditPricingId] = useState<string | null>(null);
    const [totalPrice, setTotalPrice] = useState('');
    const [selectedPacket, setSelectedPacket] = useState<PacketItem | null>(null);
    const [inputValuePacket, setInputValuePacket] = useState('');
    const [pricePacket, setPricePacket] = useState({
        editPrice: '',
        showPrice: ''
    });
    const [quantity, setQuantity] = useState({
        editQuantity: '',
        showQuantity: ''
    });
    const [weight, setWeight] = useState({
        editWeight: '',
        showWeight: ''
    });
    const [packetList, setPacketList] = useState<PacketItem[]>([]);
    const [editingPacketId, setEditingPacketId] = useState<string | null>(null);
    const [editPricingPacketId, setEditPricingPacketId] = useState<string | null>(null);
    const [totalPricePacket, setTotalPricePacket] = useState('');
    const [customerMemoList, setCustomerMemoList] = useState<any[]>([]);
    const [selectedMemoForDetail, setSelectedMemoForDetail] = useState<any[]>([]);
    const [selectedMemoDetails, setSelectedMemoDetails] = useState<any[]>([]);
    const [selectedDetailRows, setSelectedDetailRows] = useState<any[]>([]);
    const [addedStockIds, setAddedStockIds] = useState<Set<string>>(new Set());
    const [memosWithAvailableItems, setMemosWithAvailableItems] = useState<Set<number>>(new Set());

    const availableStockData = allStockData.filter(
        stock => !productList.some(selectedStock => selectedStock.stock_id === stock.stock_id)
    );
    
    const availablePacketData = allPacketData.filter(
        packet =>
            !packetList.some(selectedPacket => selectedPacket.packet_id === packet.packet_id) &&
            (packet as any).available_status_per > 0
    );

    const getCustomerMemoList = async (customerId: any) => {
        try {
            const payload = {
                per_page_rows: 1000,
                current_page: 1,
                search_text: '',
            };
            const data = await GET_USER_ALL_MEMO(payload, customerId, companyId);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                const memos = data?.data?.result || [];
                setCustomerMemoList(memos);
                if (memos.length > 0) {
                    checkMemosForAvailableItems(memos.map((m: any) => m.id));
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
            const promises = memoIds.map(memoId => GET_MEMO_DETAILS(memoId));
            const results = await Promise.all(promises);
            const newMemosWithItems = new Set<number>();
            results.forEach((result) => {
                if (result.code === DEFAULT_STATUS_CODE_SUCCESS) {
                    const memo = result?.data;
                    const hasAvailableItems = memo.memo_details?.some((item: any) =>
                        (item.status === 'available' || item.status === 'memo' || (item.status === 'sold' && item.is_sold === '0')) &&
                        item.is_return === '0' &&
                        !addedStockIds.has(`${item.stock}_${item.stock_type}`)
                    );
                    if (hasAvailableItems) {
                        newMemosWithItems.add(memo.id);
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
            const promises = memoIds.map(memoId => GET_MEMO_DETAILS(memoId));
            const results = await Promise.all(promises);
            const memoDetailsArray = results
                .filter(data => data.code === DEFAULT_STATUS_CODE_SUCCESS)
                .map(data => data?.data);

            setSelectedMemoDetails(memoDetailsArray);
            const newMemosWithItems = new Set(memosWithAvailableItems);
            memoDetailsArray.forEach((memo: any) => {
                const hasAvailableItems = memo.memo_details?.some((item: any) =>
                    !addedStockIds.has(`${item.stock}_${item.stock_type}`) &&
                    (item.status === 'available' || item.status === 'memo' || (item.status === 'sold' && item.is_sold === '0')) &&
                    item.is_return === '0'
                );
                if (hasAvailableItems) {
                    newMemosWithItems.add(memo.id);
                }
            });
            setMemosWithAvailableItems(newMemosWithItems);
        } catch (e: any) {
            toast.error(e?.data?.message);
        }
    };

    const handleDetailRowCheckboxChange = (selectedRow: any, memoId: number) => {
        setSelectedDetailRows((prevSelected: any) => {
            const isAlreadySelected = prevSelected.some(
                (row: any) =>
                    row.stock === selectedRow.stock &&
                    row.stock_type === selectedRow.stock_type &&
                    row.memo_id === memoId
            );
            const updatedSelection = isAlreadySelected
                ? prevSelected.filter((row: any) =>
                    !(row.stock === selectedRow.stock &&
                        row.stock_type === selectedRow.stock_type &&
                        row.memo_id === memoId)
                )
                : [...prevSelected, { ...selectedRow, memo_id: memoId }];

            return updatedSelection;
        });
    };

    const handleAddFromMemo = () => {
        if (selectedDetailRows.length === 0) {
            toast.error('Please select at least one item to add');

            return;
        }
        const processedStocks: any[] = [];
        const packetStockMap = new Map<string, any>();
        selectedDetailRows.forEach(row => {
            const mappedItem = {
                ...row,
                stock_id: row.stock_id,
                rate: row.stock_price || 0,
                price_per_carat: row.stock_price || 0,
                packet_id: row.stock_id,
                memo_weight: row.weight,
                memo_quantity: row.quantity,
                isFromMemo: true,
                memo_id: row.memo_id,
            };
            if (row.stock_type === 'packet') {
                const stockKey = row.stock.toString();
                if (packetStockMap.has(stockKey)) {
                    const existing = packetStockMap.get(stockKey);
                    existing.weight = (parseFloat(existing.weight) + parseFloat(row.weight)).toFixed(2);
                    existing.memo_weight = (parseFloat(existing.memo_weight) + parseFloat(row.weight)).toFixed(2);
                    existing.quantity = (parseFloat(existing.quantity) + parseFloat(row.quantity)).toString();
                    existing.memo_quantity = (parseFloat(existing.memo_quantity) + parseFloat(row.quantity)).toString();
                } else {
                    packetStockMap.set(stockKey, mappedItem);
                }
            } else {
                processedStocks.push(mappedItem);
            }
        });
        packetStockMap.forEach(packet => {
            processedStocks.push(packet);
        });
        processedStocks.forEach(newStock => {
            if (newStock.stock_type === 'packet') {
                const existingIndex = packetList.findIndex(
                    existing => existing.packet_id === newStock.stock_id
                );
                if (existingIndex !== -1) {
                    const existing = packetList[existingIndex];
                    const updatedPacketList = [...packetList];
                    updatedPacketList[existingIndex] = {
                        ...existing,
                        memo_weight: (parseFloat(existing.memo_weight?.toString() || '0') + parseFloat(newStock.weight)).toFixed(2) as any,
                        memo_quantity: (parseFloat(existing.memo_quantity?.toString() || '0') + parseFloat(newStock.quantity)).toString() as any,
                    } as any;
                    (updatedPacketList[existingIndex] as any).isFromMemo = true;
                    (updatedPacketList[existingIndex] as any).memo_id = newStock.memo_id;
                    setPacketList(updatedPacketList);
                } else {
                    setPacketList(prev => [...prev, newStock as PacketItem]);
                }
            } else {
                setProductList(prev => [...prev, newStock as StockItem]);
            }
        });
        const newAddedIds = new Set(addedStockIds);
        selectedDetailRows.forEach(row => {
            newAddedIds.add(`${row.stock}_${row.stock_type}`);
        });
        setAddedStockIds(newAddedIds);
        setSelectedDetailRows([]);
        toast.success(`${selectedDetailRows.length} item(s) added to invoice`);
        if (selectedMemoForDetail.length > 0) {
            getMemoDetailsForPopup(selectedMemoForDetail);
        }
    };

    useEffect(() => {
        if (customerId && companyId) {
            getCustomerMemoList(customerId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [customerId, companyId]);

    const handleProductSelect = (event: any, newValue: StockItem | null) => {
        setSelectedProduct(newValue);
        if (newValue) {
            setPrice({
                editPrice: newValue.rate?.toString() || '',
                showPrice: newValue.rate?.toString() || ''
            });
        } else {
            setPrice({ editPrice: '', showPrice: '' });
        }
    };

    const handleSave = () => {
        if (!selectedProduct || !price.editPrice) return;
        const existingIndex = productList.findIndex(
            item => item.stock_id === selectedProduct.stock_id
        );
        const updatedProduct = {
            ...selectedProduct,
            rate: parseFloat(price.editPrice)
        };
        if (existingIndex >= 0) {
            const updatedList = [...productList];
            updatedList[existingIndex] = updatedProduct;
            setProductList(updatedList);
        } else {
            setProductList(prev => [...prev, updatedProduct]);
        }
        setSelectedProduct(null);
        setInputValue('');
        setPrice({ editPrice: '', showPrice: '' });
    };

    const handleEdit = (product: StockItem) => {
        setEditingProductId(product.stock_id);
        setPrice({
            ...price,
            showPrice: product.rate?.toString() || ''
        });
    };

    const handleEnter = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            const updatedList = productList.map(item =>
                item.stock_id === editingProductId
                    ? { ...item, rate: parseFloat(price.showPrice) }
                    : item
            );
            setProductList(updatedList);
            setEditingProductId(null);
            setPrice({ ...price, showPrice: '' });
        }
    };

    const handleEditData = (product: StockItem) => {
        setEditPricingId(product.stock_id);
        setTotalPrice((product.rate * product.weight).toString());
    };

    const handleEnterPrice = () => {
        if (!totalPrice || !editPricingId) return;
        const product = productList.find(p => p.stock_id === editPricingId);
        if (!product) return;
        const newRate = parseFloat(totalPrice) / product.weight;
        const updatedList = productList.map(item =>
            item.stock_id === editPricingId
                ? { ...item, rate: newRate }
                : item
        );
        setProductList(updatedList);
        setEditPricingId(null);
        setTotalPrice('');
    };

    const handleCancelPrice = (product: StockItem) => {
        setEditPricingId(null);
        setTotalPrice('');
    };

    const handleDelete = (stockId: string) => {
        const deletedItem = productList.find(item => item.stock_id === stockId);
        const deletedMemoId = (deletedItem as any)?.memo_id;
        setProductList(prev => prev.filter(item => item.stock_id !== stockId));
        if (deletedItem && (deletedItem as any).isFromMemo) {
            setAddedStockIds(prev => {
                const newIds = new Set(prev);
                const stockType = (deletedItem as any).stock_type || 'diamond';
                const stockIdToDelete = (deletedItem as any).stock || deletedItem.stock_id;
                newIds.delete(`${stockIdToDelete}_${stockType}`);

                return newIds;
            });
            setTimeout(() => {
                const remainingProductsFromMemo = productList.filter((item: any) =>
                    item.stock_id !== stockId && item.memo_id === deletedMemoId
                );
                const remainingPacketsFromMemo = packetList.filter((item: any) =>
                    item.memo_id === deletedMemoId
                );
                const hasRemainingItemsFromMemo = remainingProductsFromMemo.length > 0 || remainingPacketsFromMemo.length > 0;
                if (selectedMemoForDetail.length > 0) {
                    getMemoDetailsForPopup(selectedMemoForDetail);
                }
                if (customerMemoList.length > 0 && !hasRemainingItemsFromMemo) {
                    checkMemosForAvailableItems(customerMemoList.map((m: any) => m.id));
                }
            }, 100);
        }
    };

    const handlePacketSelect = (event: any, newValue: PacketItem | null) => {
        setSelectedPacket(newValue);
        if (newValue) {
            setPricePacket({
                editPrice: newValue.price_per_carat?.toString() || '',
                showPrice: newValue.price_per_carat?.toString() || ''
            });
            setWeight({
                editWeight: '0',
                showWeight: '0'
            });
            setQuantity({
                editQuantity: '0',
                showQuantity: '0'
            });
        } else {
            setPricePacket({ editPrice: '', showPrice: '' });
            setWeight({ editWeight: '', showWeight: '' });
            setQuantity({ editQuantity: '', showQuantity: '' });
        }
    };

    const handleSavePacket = () => {
        if (!selectedPacket || !pricePacket.editPrice || !weight.editWeight) return;
        const enteredWeight = parseFloat(weight.editWeight);
        const totalAvailableWeight = parseFloat(selectedPacket.total_available_weight.toString());
        if (!enteredWeight || enteredWeight <= 0) {
            toast.error("Memo weight must be greater than 0");

            return;
        }
        if (enteredWeight > totalAvailableWeight) {
            toast.error("Memo weight cannot be greater than Total available weight");

            return;
        }
        const enteredQuantity = parseFloat(quantity.editQuantity);
        const totalAvailableQuantity = parseFloat(selectedPacket.total_available_quantity.toString());
        if (enteredQuantity > totalAvailableQuantity) {
            toast.error("Memo quantity cannot be greater than Total available quantity");

            return;
        }
        const existingIndex = packetList.findIndex(
            item => item.packet_id === selectedPacket.packet_id
        );
        const updatedPacket = {
            ...selectedPacket,
            price_per_carat: parseFloat(pricePacket.editPrice),
            memo_weight: parseFloat(weight.editWeight),
            memo_quantity: parseFloat(quantity.editQuantity)
        };
        if (existingIndex >= 0) {
            const updatedList = [...packetList];
            updatedList[existingIndex] = updatedPacket;
            setPacketList(updatedList);
        } else {
            setPacketList(prev => [...prev, updatedPacket]);
        }
        setSelectedPacket(null);
        setInputValuePacket('');
        setPricePacket({ editPrice: '', showPrice: '' });
        setWeight({ editWeight: '', showWeight: '' });
        setQuantity({ editQuantity: '', showQuantity: '' });
    };

    const handleEditPacket = (packet: PacketItem) => {
        setEditingPacketId(packet.packet_id);
        setPricePacket({
            ...pricePacket,
            showPrice: packet.price_per_carat?.toString() || ''
        });
        setWeight({
            ...weight,
            showWeight: packet.memo_weight?.toString() || ''
        });
        setQuantity({
            ...quantity,
            showQuantity: packet.memo_quantity?.toString() || ''
        });
    };

    const handleEnterPacket = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            const updatedList = packetList.map(item =>
                item.packet_id === editingPacketId
                    ? {
                        ...item,
                        price_per_carat: parseFloat(pricePacket.showPrice),
                        memo_weight: parseFloat(weight.showWeight),
                        memo_quantity: parseFloat(quantity.showQuantity)
                    }
                    : item
            );
            setPacketList(updatedList);
            setEditingPacketId(null);
            setPricePacket({ ...pricePacket, showPrice: '' });
            setWeight({ ...weight, showWeight: '' });
            setQuantity({ ...quantity, showQuantity: '' });
        }
    };

    const handleEditDataPacket = (packet: PacketItem) => {
        setEditPricingPacketId(packet.packet_id);
        setTotalPricePacket((packet.price_per_carat * packet.memo_weight).toString());
    };

    const handleEnterPricePacket = () => {
        if (!totalPricePacket || !editPricingPacketId) return;
        const packet = packetList.find(p => p.packet_id === editPricingPacketId);
        if (!packet) return;
        const newRate = parseFloat(totalPricePacket) / packet.memo_weight;
        const updatedList = packetList.map(item =>
            item.packet_id === editPricingPacketId
                ? { ...item, price_per_carat: newRate }
                : item
        );
        setPacketList(updatedList);
        setEditPricingPacketId(null);
        setTotalPricePacket('');
    };

    const handleCancelPricePacket = (packet: PacketItem) => {
        setEditPricingPacketId(null);
        setTotalPricePacket('');
    };

    const handleDeletePacket = (packetId: string) => {
        const deletedItem = packetList.find(item => item.packet_id === packetId);
        const deletedMemoId = (deletedItem as any)?.memo_id;
        setPacketList(prev => prev.filter(item => item.packet_id !== packetId));
        if (deletedItem && (deletedItem as any).isFromMemo) {
            setAddedStockIds(prev => {
                const newIds = new Set(prev);
                const stockType = (deletedItem as any).stock_type || 'packet';
                const stockIdToDelete = (deletedItem as any).stock || deletedItem.packet_id;
                newIds.delete(`${stockIdToDelete}_${stockType}`);

                return newIds;
            });
            setTimeout(() => {
                const remainingProductsFromMemo = productList.filter((item: any) =>
                    item.memo_id === deletedMemoId
                );
                const remainingPacketsFromMemo = packetList.filter((item: any) =>
                    item.packet_id !== packetId && item.memo_id === deletedMemoId
                );
                const hasRemainingItemsFromMemo = remainingProductsFromMemo.length > 0 || remainingPacketsFromMemo.length > 0;
                if (selectedMemoForDetail.length > 0) {
                    getMemoDetailsForPopup(selectedMemoForDetail);
                }
                if (customerMemoList.length > 0 && !hasRemainingItemsFromMemo) {
                    checkMemosForAvailableItems(customerMemoList.map((m: any) => m.id));
                }
            }, 100);
        }
    };

    const handleSubmit = () => {
        const stockList = productList.map(item => {
            const baseItem = {
                stock_id: item.stock_id,
                stock_type: 'diamond' as const,
                rate: item.rate,
                weight: item.weight
            };
            if ((item as any).memo_id) {
                return {
                    ...baseItem,
                    memo_id: (item as any).memo_id
                };
            }

            return baseItem;
        });
        const packetListData = packetList.map(item => {
            const baseItem = {
                stock_id: item.packet_id,
                stock_type: 'packet' as const,
                rate: item.price_per_carat,
                weight: item.memo_weight,
                quantity: item.memo_quantity,
            };
            if ((item as any).memo_id) {
                return {
                    ...baseItem,
                    memo_id: (item as any).memo_id
                };
            }

            return baseItem;
        });
        const combinedStockList = [...stockList, ...packetListData];
        onSave({
            company_id: companyId,
            stock_list: combinedStockList,
            selected_memo_ids: selectedMemoForDetail
        });
    };

    return (
        <Box sx={{ maxHeight: '75vh' }}>
            {customerId && customerMemoList.length > 0 && (() => {
                const filteredMemos = customerMemoList.filter((memo: any) =>
                    memosWithAvailableItems.has(memo.id) || selectedMemoForDetail.includes(memo.id)
                );
                if (filteredMemos.length === 0) return null;

                return (
                    <Box sx={{ mb: 4 }}>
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
                            <FormControl fullWidth size="medium">
                                <Select
                                    labelId="memo-select-invoice-label"
                                    id="memo-select-invoice"
                                    multiple
                                    value={selectedMemoForDetail}
                                    size="small"
                                    onChange={(e) => {
                                        const value = e.target.value as any[];
                                        const previousValue = selectedMemoForDetail;
                                        const removedMemoIds = previousValue.filter(id => !value.includes(id));
                                        if (removedMemoIds.length > 0) {
                                            setProductList(prevList =>
                                                prevList.filter(item =>
                                                    !(item as any).memo_id || !removedMemoIds.includes((item as any).memo_id)
                                                )
                                            );
                                            setPacketList(prevList =>
                                                prevList.filter(item =>
                                                    !(item as any).memo_id || !removedMemoIds.includes((item as any).memo_id)
                                                )
                                            );
                                            setAddedStockIds(prevIds => {
                                                const newIds = new Set(prevIds);
                                                [...productList, ...packetList].forEach((row: any) => {
                                                    if (row.memo_id && removedMemoIds.includes(row.memo_id)) {
                                                        newIds.delete(`${row.stock || row.packet_id}_${row.stock_type || 'packet'}`);
                                                    }
                                                });

                                                return newIds;
                                            });
                                            setSelectedDetailRows(prevSelected =>
                                                prevSelected.filter((row: any) =>
                                                    !removedMemoIds.includes(row.memo_id)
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
                                                    const memo = customerMemoList.find(m => m.id === value);

                                                    return (
                                                        <Chip
                                                            key={value}
                                                            label={memo?.memo_number}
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
                                                                setProductList(prevList =>
                                                                    prevList.filter((item: any) => item.memo_id !== value)
                                                                );
                                                                setPacketList(prevList =>
                                                                    prevList.filter((item: any) => item.memo_id !== value)
                                                                );
                                                                setAddedStockIds(prevIds => {
                                                                    const newIds = new Set(prevIds);
                                                                    [...productList, ...packetList].forEach((row: any) => {
                                                                        if (row.memo_id === value) {
                                                                            newIds.delete(`${row.stock || row.packet_id}_${row.stock_type || 'packet'}`);
                                                                        }
                                                                    });

                                                                    return newIds;
                                                                });
                                                                setSelectedDetailRows(prevSelected =>
                                                                    prevSelected.filter((row: any) => row.memo_id !== value)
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
                                    {filteredMemos.map((memo: any) => (
                                        <MenuItem
                                            key={memo.id}
                                            value={memo.id}
                                            sx={{
                                                py: 1.5,
                                                px: 2,
                                                mx: 1,
                                                borderRadius: 1,
                                                mb: 0.5,
                                                '&:hover': {
                                                    bgcolor: 'rgba(25, 118, 210, 0.08)'
                                                },
                                                '&.Mui-selected': {
                                                    bgcolor: 'rgba(25, 118, 210, 0.12)',
                                                    '&:hover': {
                                                        bgcolor: 'rgba(25, 118, 210, 0.16)'
                                                    }
                                                }
                                            }}
                                        >
                                            <Checkbox
                                                checked={selectedMemoForDetail.indexOf(memo.id) > -1}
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
                        </Box>

                        {(() => {
                            const memosWithItems = selectedMemoDetails?.filter((memo: any) => {
                                const hasItems = memo.memo_details?.some((item: any) =>
                                    !addedStockIds.has(`${item.stock}_${item.stock_type}`) &&
                                    (item.status === 'available' || item.status === 'memo' || (item.status === 'sold' && item.is_sold === '0')) &&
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
                                                label={`${memosWithItems.length} memo(s)`}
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
                                                onClick={handleAddFromMemo}
                                                sx={{
                                                    fontWeight: 600,
                                                    px: 3,
                                                    boxShadow: 2,
                                                    '&:hover': {
                                                        boxShadow: 4
                                                    }
                                                }}
                                            >
                                                Add {selectedDetailRows.length} Item(s)
                                            </Button>
                                        )}
                                    </Box>
                                    {memosWithItems.map((memoDetail: any, memoIndex: number) => {
                                        const availableItems = memoDetail.memo_details?.filter((item: any) =>
                                            !addedStockIds.has(`${item.stock}_${item.stock_type}`) &&
                                            (item.status === 'available' || item.status === 'memo' || (item.status === 'sold' && item.is_sold === '0')) &&
                                            item.is_return === '0'
                                        ) || [];
                                        if (availableItems.length === 0) return null;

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
                                                                label={`${availableItems.length} items`}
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
                                                                <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>IMAGE</TableCell>
                                                                <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>STOCK ID</TableCell>
                                                                <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>TYPE</TableCell>
                                                                <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>SHAPE</TableCell>
                                                                <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>QTY</TableCell>
                                                                <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>WEIGHT</TableCell>
                                                                <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>PRICE/CT</TableCell>
                                                                <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd', color: 'primary.main', fontSize: '0.75rem', py: 1.5, borderBottom: '2px solid', borderColor: 'primary.main' }}>TOTAL</TableCell>
                                                            </TableRow>
                                                        </TableHead>
                                                        <TableBody>
                                                            {availableItems.map((item: any, index: number) => (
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
                                                                                    row.memo_id === memoDetail.id
                                                                            )}
                                                                            onChange={() => handleDetailRowCheckboxChange(item, memoDetail.id)}
                                                                        />
                                                                    </TableCell>
                                                                    <TableCell align="center">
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
                                                            ))}
                                                        </TableBody>
                                                    </Table>
                                                </TableContainer>
                                            </Card>
                                        );
                                    })}
                                </Box>
                            );
                        })()}
                    </Box>
                );
            })()}

            <Box sx={{ mb: 4 }}>
                <Typography
                    variant="h5"
                    sx={{
                        mb: 3,
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        color: '#333',
                        pb: 2,
                        borderBottom: '2px solid #e0e0e0'
                    }}
                >
                    <Icon icon="mdi:diamond-stone" style={{ fontSize: '24px', color: '#666' }} />
                    Diamond Stock Selection
                </Typography>
                <Paper
                    elevation={0}
                    sx={{
                        p: 3,
                        backgroundColor: '#fff',
                        borderRadius: 2,
                        border: '1px solid #e0e0e0'
                    }}
                >
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(6, 1fr)' }, gap: 2, alignItems: 'start' }}>
                        <Box sx={{ gridColumn: { xs: '1', lg: '1 / 2' } }}>
                            <Autocomplete
                                value={selectedProduct}
                                onChange={handleProductSelect}
                                inputValue={inputValue}
                                onInputChange={(event, newInputValue) => setInputValue(newInputValue)}
                                options={availableStockData}
                                getOptionLabel={(option) => option.stock_id}
                                size="small"
                                disableClearable={false}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Select Stock"
                                        size="small"
                                        variant="outlined"
                                        fullWidth
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: '#fafafa',
                                                '&:hover fieldset': {
                                                    borderColor: '#999',
                                                },
                                                '&.Mui-focused fieldset': {
                                                    borderColor: '#666',
                                                }
                                            },
                                            '& .MuiInputLabel-root.Mui-focused': {
                                                color: '#666',
                                            }
                                        }}
                                    />
                                )}
                            />
                        </Box>
                        {selectedProduct && (
                            <>
                                <Box>
                                    <TextField
                                        fullWidth
                                        label="Status"
                                        size="small"
                                        variant="outlined"
                                        disabled
                                        value={selectedProduct?.status || ''}
                                        InputLabelProps={{ shrink: true }}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: '#f5f5f5'
                                            }
                                        }}
                                    />
                                </Box>
                                <Box>
                                    <TextField
                                        fullWidth
                                        label="Price Per Carat"
                                        size="small"
                                        variant="outlined"
                                        type="number"
                                        value={price.editPrice}
                                        onChange={(e) => setPrice({ ...price, editPrice: e.target.value })}
                                        InputLabelProps={{ shrink: true }}
                                        InputProps={{
                                            startAdornment: <InputAdornment position="start">$</InputAdornment>
                                        }}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: '#fafafa',
                                                '&:hover fieldset': {
                                                    borderColor: '#999',
                                                },
                                                '&.Mui-focused fieldset': {
                                                    borderColor: '#666',
                                                }
                                            },
                                            '& .MuiInputLabel-root.Mui-focused': {
                                                color: '#666',
                                            }
                                        }}
                                    />
                                </Box>
                                <Box>
                                    <TextField
                                        fullWidth
                                        label="Cost Per Carat"
                                        size="small"
                                        variant="outlined"
                                        type="number"
                                        disabled
                                        value={selectedProduct?.cost_per_carat || ''}
                                        InputLabelProps={{ shrink: true }}
                                        InputProps={{
                                            startAdornment: <InputAdornment position="start">$</InputAdornment>
                                        }}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: '#f5f5f5'
                                            }
                                        }}
                                    />
                                </Box>
                                <Box sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    px: 2,
                                    py: 1.5,
                                    backgroundColor: '#f9f9f9',
                                    border: '1px solid #e0e0e0',
                                    borderRadius: 1
                                }}>
                                    <Typography variant="body2" color="text.secondary" fontWeight={500} sx={{ fontSize: '12px', mr: 1 }}>
                                        Profit/Loss:
                                    </Typography>
                                    {selectedProduct?.cost_per_carat != null ? (() => {
                                        const stockPrice = Number(price.editPrice) * selectedProduct?.weight || Number(selectedProduct?.rate) * selectedProduct?.weight || 0;
                                        const costPerCarat = Number(selectedProduct?.cost_per_carat) * selectedProduct?.weight || 0;
                                        const profitLoss = stockPrice - costPerCarat;
                                        if (profitLoss === 0) {
                                            return <Chip label="Break Even" size="small" sx={{ backgroundColor: '#f5f5f5', color: '#666', fontWeight: 600, fontSize: '11px' }} />;
                                        }
                                        if (profitLoss > 0) {
                                            return <Chip label={`+$${profitLoss.toFixed(2)}`} size="small" sx={{ backgroundColor: '#e8f5e9', color: '#2e7d32', fontWeight: 600, fontSize: '11px' }} icon={<Icon icon="material-symbols:trending-up" style={{ color: '#2e7d32', fontSize: '14px' }} />} />;
                                        }

                                        return <Chip label={`-$${Math.abs(profitLoss).toFixed(2)}`} size="small" sx={{ backgroundColor: '#ffebee', color: '#c62828', fontWeight: 600, fontSize: '11px' }} icon={<Icon icon="material-symbols:trending-down" style={{ color: '#c62828', fontSize: '14px' }} />} />;
                                    })() : <Chip label="No data" size="small" sx={{ backgroundColor: '#f5f5f5', color: '#999', fontSize: '11px', fontWeight: 500 }} />}
                                </Box>
                                <Box>
                                    <Button
                                        variant="contained"
                                        size="medium"
                                        onClick={handleSave}
                                        disabled={!selectedProduct || price?.editPrice === ''}
                                        fullWidth
                                        sx={{
                                            height: 36,
                                            textTransform: 'none',
                                            fontWeight: 600,
                                            backgroundColor: '#555',
                                            color: '#fff',
                                            '&:hover': {
                                                backgroundColor: '#333',
                                            },
                                            '&:disabled': {
                                                backgroundColor: '#e0e0e0',
                                                color: '#999',
                                            }
                                        }}
                                        startIcon={<Icon icon="material-symbols:save" />}
                                    >
                                        Save Stock
                                    </Button>
                                </Box>
                            </>
                        )}
                    </Box>
                </Paper>
                {productList.length > 0 && (
                    <>
                        <Typography variant="h6" sx={{ mb: 2, mt: 3, fontWeight: 600, color: '#333' }}>Stock List</Typography>
                        <Box sx={{ width: '100%', overflowX: 'auto' }}>
                            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e0e0e0', minWidth: '1000px' }}>
                                <Table>
                                    <TableHead>
                                        <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Stock ID</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Shape</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Weight</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Clarity</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Color</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Certificate</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Price Per Carat</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Cost Per Carat</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Total Price</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Profit / Loss</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Actions</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {productList.map((product) => (
                                            <TableRow
                                                key={product.stock_id}
                                                sx={{
                                                    '&:hover': { backgroundColor: '#fafafa' },
                                                    '&:nth-of-type(even)': { backgroundColor: '#fcfcfc' }
                                                }}
                                            >
                                                <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '120px' }}>
                                                    {product.stock_id}
                                                </TableCell>
                                                <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{product.shape_name}</TableCell>
                                                <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{product.weight}</TableCell>
                                                <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{product.clarity_name}</TableCell>
                                                <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                    {product.color_intensity_name} {product.color_name}
                                                </TableCell>
                                                <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                    {product.lab_name} - {product.certificate?.split("=")[1]}
                                                </TableCell>
                                                <TableCell sx={{ width: '150px', fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                    {editingProductId === product.stock_id ? (
                                                        <TextField
                                                            label="Price"
                                                            type="number"
                                                            size="small"
                                                            sx={{ width: '70px' }}
                                                            value={price.showPrice}
                                                            onKeyDown={(e) => {
                                                                e.stopPropagation();
                                                                handleEnter(e);
                                                            }}
                                                            onChange={(e) => setPrice({ ...price, showPrice: e.target.value })}
                                                            InputLabelProps={{ shrink: price.showPrice !== '' }}
                                                        />
                                                    ) : (
                                                        <strong>{Number(product.rate).toFixed(2)}</strong>
                                                    )}
                                                </TableCell>
                                                <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                    {product?.cost_per_carat ? Number(product?.cost_per_carat).toFixed(2) : '-'}
                                                </TableCell>
                                                <TableCell align="center" sx={{ width: '210px', fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                    <Typography sx={{ display: 'flex', justifyContent: 'start', alignItems: 'center' }}>
                                                        {editPricingId === product.stock_id ? (
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                <TextField
                                                                    label="Total Price"
                                                                    type="text"
                                                                    size="small"
                                                                    sx={{ width: '100px', mr: 2 }}
                                                                    value={totalPrice}
                                                                    onChange={(e) => {
                                                                        const value = e.target.value;
                                                                        if (/^\d*\.?\d*$/.test(value)) {
                                                                            setTotalPrice(value);
                                                                        }
                                                                    }}
                                                                    InputLabelProps={{ shrink: totalPrice !== '' }}
                                                                    variant="outlined"
                                                                />
                                                                <IconButton
                                                                    color="success"
                                                                    sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                                                    onClick={() => handleEnterPrice()}
                                                                >
                                                                    ✓
                                                                </IconButton>
                                                                <IconButton
                                                                    color="error"
                                                                    sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                                                    onClick={() => handleCancelPrice(product)}
                                                                >
                                                                    X
                                                                </IconButton>
                                                            </Box>
                                                        ) : (
                                                            <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                                                                {(product?.rate * product?.weight)?.toFixed(2)}
                                                            </Typography>
                                                        )}
                                                        {editPricingId !== product.stock_id && (
                                                            <IconButton onClick={() => handleEditData(product)} color="primary" sx={{ width: '15px', marginLeft: 2 }}>
                                                                <EditIcon sx={{ width: '15px' }} />
                                                            </IconButton>
                                                        )}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                    {product?.cost_per_carat != null ? (() => {
                                                        const currentRate = Number(product?.rate) * product?.weight || 0;
                                                        const costPerCarat = Number(product?.cost_per_carat) * product?.weight || 0;
                                                        const profitLoss = currentRate - costPerCarat;
                                                        if (profitLoss === 0) {
                                                            return <Chip label="Break Even" size="small" sx={{ backgroundColor: '#f5f5f5', color: '#666', fontWeight: 600, fontSize: '11px' }} />;
                                                        }
                                                        if (profitLoss > 0) {
                                                            return <Chip label={`+$${profitLoss.toFixed(2)}`} size="small" sx={{ backgroundColor: '#e8f5e9', color: '#2e7d32', fontWeight: 600, fontSize: '11px' }} icon={<Icon icon="material-symbols:trending-up" style={{ color: '#2e7d32', fontSize: '14px' }} />} />;
                                                        }

                                                        return <Chip label={`-$${Math.abs(profitLoss).toFixed(2)}`} size="small" sx={{ backgroundColor: '#ffebee', color: '#c62828', fontWeight: 600, fontSize: '11px' }} icon={<Icon icon="material-symbols:trending-down" style={{ color: '#c62828', fontSize: '14px' }} />} />;
                                                    })() : '-'}
                                                </TableCell>
                                                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                                    <IconButton onClick={() => handleEdit(product)} color="primary">
                                                        <EditIcon />
                                                    </IconButton>
                                                    <IconButton
                                                        disabled={editingProductId === product.stock_id}
                                                        onClick={() => handleDelete(product.stock_id)}
                                                        sx={{ color: editingProductId === product.stock_id ? "gray" : "error.main" }}
                                                    >
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    </>
                )}
            </Box>
            <Box sx={{ mb: 4 }}>
                <Typography
                    variant="h5"
                    sx={{
                        mb: 3,
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        color: '#333',
                        pb: 2,
                        borderBottom: '2px solid #e0e0e0'
                    }}
                >
                    <Icon icon="mdi:package-variant" style={{ fontSize: '24px', color: '#666' }} />
                    Packet Selection
                </Typography>
                <Paper elevation={0} sx={{ p: 3, backgroundColor: '#fff', borderRadius: 2, border: '1px solid #e0e0e0' }}>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(8, 1fr)' }, gap: 2, alignItems: 'start' }}>
                        <Box sx={{ gridColumn: { xs: '1', lg: '1 / 2' } }}>
                            <Autocomplete
                                value={selectedPacket}
                                onChange={handlePacketSelect}
                                inputValue={inputValuePacket}
                                onInputChange={(event, newInputValue) => setInputValuePacket(newInputValue)}
                                options={availablePacketData}
                                getOptionLabel={(option) => option.packet_id}
                                size="small"
                                disableClearable={false}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Select Packet"
                                        size="small"
                                        variant="outlined"
                                        fullWidth
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: '#fafafa',
                                                '&:hover fieldset': {
                                                    borderColor: '#999',
                                                },
                                                '&.Mui-focused fieldset': {
                                                    borderColor: '#666',
                                                }
                                            },
                                            '& .MuiInputLabel-root.Mui-focused': {
                                                color: '#666',
                                            }
                                        }}
                                    />
                                )}
                            />
                        </Box>
                        {selectedPacket && (
                            <>
                                <Box>
                                    <TextField
                                        fullWidth
                                        label="Status"
                                        size="small"
                                        variant="outlined"
                                        disabled
                                        value={selectedPacket?.status || ''}
                                        InputLabelProps={{ shrink: true }}
                                        sx={{ '& .MuiOutlinedInput-root': { backgroundColor: '#f5f5f5' } }}
                                    />
                                </Box>
                                <Box>
                                    <TextField
                                        fullWidth
                                        label="Available Weight"
                                        size="small"
                                        variant="outlined"
                                        disabled
                                        value={selectedPacket?.total_available_weight || ''}
                                        InputLabelProps={{ shrink: true }}
                                        sx={{ '& .MuiOutlinedInput-root': { backgroundColor: '#f5f5f5' } }}
                                    />
                                </Box>
                                <Box>
                                    <TextField
                                        fullWidth
                                        label="Price Per Carat"
                                        size="small"
                                        variant="outlined"
                                        type="number"
                                        value={pricePacket.editPrice}
                                        onChange={(e) => setPricePacket({ ...pricePacket, editPrice: e.target.value })}
                                        InputLabelProps={{ shrink: true }}
                                        InputProps={{
                                            startAdornment: <InputAdornment position="start">$</InputAdornment>
                                        }}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: '#fafafa',
                                                '&:hover fieldset': {
                                                    borderColor: '#999',
                                                },
                                                '&.Mui-focused fieldset': {
                                                    borderColor: '#666',
                                                }
                                            },
                                            '& .MuiInputLabel-root.Mui-focused': {
                                                color: '#666',
                                            }
                                        }}
                                    />
                                </Box>
                                <Box>
                                    <TextField
                                        fullWidth
                                        label={isInvoice ? "Invoice Weight" : "Memo Weight"}
                                        size="small"
                                        variant="outlined"
                                        type="number"
                                        value={weight.editWeight}
                                        onChange={(e) => setWeight({ ...weight, editWeight: e.target.value })}
                                        InputLabelProps={{ shrink: true }}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: '#fafafa',
                                                '&:hover fieldset': {
                                                    borderColor: '#999',
                                                },
                                                '&.Mui-focused fieldset': {
                                                    borderColor: '#666',
                                                }
                                            },
                                            '& .MuiInputLabel-root.Mui-focused': {
                                                color: '#666',
                                            }
                                        }}
                                    />
                                </Box>
                                <Box>
                                    <TextField
                                        fullWidth
                                        label={isInvoice ? "Invoice Quantity" : "Memo Quantity"}
                                        size="small"
                                        variant="outlined"
                                        type="number"
                                        value={quantity.editQuantity}
                                        onChange={(e) => setQuantity({ ...quantity, editQuantity: e.target.value })}
                                        InputLabelProps={{ shrink: true }}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: '#fafafa',
                                                '&:hover fieldset': {
                                                    borderColor: '#999',
                                                },
                                                '&.Mui-focused fieldset': {
                                                    borderColor: '#666',
                                                }
                                            },
                                            '& .MuiInputLabel-root.Mui-focused': {
                                                color: '#666',
                                            }
                                        }}
                                    />
                                </Box>
                                <Box sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    px: 2,
                                    py: 1.5,
                                    backgroundColor: '#f9f9f9',
                                    border: '1px solid #e0e0e0',
                                    borderRadius: 1
                                }}>
                                    <Typography variant="body2" color="text.secondary" fontWeight={500} sx={{ fontSize: '12px', mr: 1 }}>
                                        Profit/Loss:
                                    </Typography>
                                    {selectedPacket?.cost_per_carat != null ? (() => {
                                        const packetPrice = Number(pricePacket.editPrice) * Number(weight.editWeight) || 0;
                                        const costPerCarat = Number(selectedPacket?.cost_per_carat) * Number(weight.editWeight) || 0;
                                        const profitLoss = packetPrice - costPerCarat;
                                        if (profitLoss === 0) {
                                            return <Chip label="Break Even" size="small" sx={{ backgroundColor: '#f5f5f5', color: '#666', fontWeight: 600, fontSize: '11px' }} />;
                                        }
                                        if (profitLoss > 0) {
                                            return <Chip label={`+$${profitLoss.toFixed(2)}`} size="small" sx={{ backgroundColor: '#e8f5e9', color: '#2e7d32', fontWeight: 600, fontSize: '11px' }} icon={<Icon icon="material-symbols:trending-up" style={{ color: '#2e7d32', fontSize: '14px' }} />} />;
                                        }

                                        return <Chip label={`-$${Math.abs(profitLoss).toFixed(2)}`} size="small" sx={{ backgroundColor: '#ffebee', color: '#c62828', fontWeight: 600, fontSize: '11px' }} icon={<Icon icon="material-symbols:trending-down" style={{ color: '#c62828', fontSize: '14px' }} />} />;
                                    })() : <Chip label="No data" size="small" sx={{ backgroundColor: '#f5f5f5', color: '#999', fontSize: '11px', fontWeight: 500 }} />}
                                </Box>
                                <Box>
                                    <Button
                                        variant="contained"
                                        size="medium"
                                        onClick={handleSavePacket}
                                        disabled={!selectedPacket || pricePacket?.editPrice === '' || weight?.editWeight === ''}
                                        fullWidth
                                        sx={{
                                            height: 36,
                                            textTransform: 'none',
                                            fontWeight: 600,
                                            backgroundColor: '#555',
                                            color: '#fff',
                                            '&:hover': {
                                                backgroundColor: '#333',
                                            },
                                            '&:disabled': {
                                                backgroundColor: '#e0e0e0',
                                                color: '#999',
                                            }
                                        }}
                                        startIcon={<Icon icon="material-symbols:save" />}
                                    >
                                        Save Packet
                                    </Button>
                                </Box>
                            </>
                        )}
                    </Box>
                </Paper>
                {packetList.length > 0 && (
                    <>
                        <Typography variant="h6" sx={{ mb: 2, mt: 3, fontWeight: 600, color: '#333' }}>Packet List</Typography>
                        <Box sx={{ width: '100%', overflowX: 'auto' }}>
                            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e0e0e0', minWidth: '1000px' }}>
                                <Table>
                                    <TableHead>
                                        <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Packet ID</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Shape</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Fancy Color</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Total Quantity</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Remain Quantity</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>{isInvoice ? 'Invoice Quantity' : 'Memo Quantity'}</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Initial Weight</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Remain Weight</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>{isInvoice ? 'Invoice Weight' : 'Memo Weight'}</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Price Per Carat</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Cost Per Carat</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Total Price</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Profit / Loss</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555' }}>Actions</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {packetList.map((packet) => (
                                            <TableRow
                                                key={packet.packet_id}
                                                sx={{
                                                    '&:hover': { backgroundColor: '#fafafa' },
                                                    '&:nth-of-type(even)': { backgroundColor: '#fcfcfc' }
                                                }}
                                            >
                                                <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '120px' }}>
                                                    {packet.packet_id}
                                                </TableCell>
                                                <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{packet.shape_name}</TableCell>
                                                <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{packet?.color_name}</TableCell>
                                                <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{packet.quantity}</TableCell>
                                                <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{packet.total_available_quantity}</TableCell>
                                                <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                    {editingPacketId === packet.packet_id ? (
                                                        <TextField
                                                            label="Quantity"
                                                            type="number"
                                                            size="small"
                                                            sx={{ width: '70px' }}
                                                            value={quantity.showQuantity}
                                                            onKeyDown={(e) => {
                                                                e.stopPropagation();
                                                                handleEnterPacket(e);
                                                            }}
                                                            onChange={(e) => setQuantity({ ...quantity, showQuantity: e.target.value })}
                                                            InputLabelProps={{ shrink: quantity.showQuantity !== '' }}
                                                        />
                                                    ) : (
                                                        <strong>{packet.memo_quantity ? packet.memo_quantity : 0}</strong>
                                                    )}
                                                </TableCell>
                                                <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{packet.weight}</TableCell>
                                                <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{packet.total_available_weight}</TableCell>
                                                <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                    {editingPacketId === packet.packet_id ? (
                                                        <TextField
                                                            label="Weight"
                                                            type="number"
                                                            size="small"
                                                            sx={{ width: '70px' }}
                                                            value={weight.showWeight}
                                                            onKeyDown={(e) => {
                                                                e.stopPropagation();
                                                                handleEnterPacket(e);
                                                            }}
                                                            onChange={(e) => setWeight({ ...weight, showWeight: e.target.value })}
                                                            InputLabelProps={{ shrink: weight.showWeight !== '' }}
                                                        />
                                                    ) : (
                                                        <strong>{packet.memo_weight ? packet.memo_weight : 0}</strong>
                                                    )}
                                                </TableCell>
                                                <TableCell sx={{ width: '150px', fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                    {editingPacketId === packet.packet_id ? (
                                                        <TextField
                                                            label="Price"
                                                            type="number"
                                                            size="small"
                                                            sx={{ width: '70px' }}
                                                            value={pricePacket.showPrice}
                                                            onKeyDown={(e) => {
                                                                e.stopPropagation();
                                                                handleEnterPacket(e);
                                                            }}
                                                            onChange={(e) => setPricePacket({ ...pricePacket, showPrice: e.target.value })}
                                                            InputLabelProps={{ shrink: pricePacket.showPrice !== '' }}
                                                        />
                                                    ) : (
                                                        <strong>{packet.price_per_carat}</strong>
                                                    )}
                                                </TableCell>
                                                <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                    {packet?.cost_per_carat ? Number(packet?.cost_per_carat).toFixed(2) : '-'}
                                                </TableCell>
                                                <TableCell align="center" sx={{ width: '210px', fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                    <Typography sx={{ display: 'flex', justifyContent: 'start', alignItems: 'center' }}>
                                                        {editPricingPacketId === packet.packet_id ? (
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                <TextField
                                                                    label="Total Price"
                                                                    type="text"
                                                                    size="small"
                                                                    value={totalPricePacket}
                                                                    onChange={(e) => {
                                                                        const value = e.target.value;
                                                                        if (/^\d*\.?\d*$/.test(value)) {
                                                                            setTotalPricePacket(value);
                                                                        }
                                                                    }}
                                                                    InputLabelProps={{ shrink: totalPricePacket !== '' }}
                                                                    sx={{ width: '100px', mr: 2 }}
                                                                    variant="outlined"
                                                                />
                                                                <IconButton
                                                                    color="success"
                                                                    sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                                                    onClick={() => handleEnterPricePacket()}
                                                                >
                                                                    ✓
                                                                </IconButton>
                                                                <IconButton
                                                                    color="error"
                                                                    sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                                                    onClick={() => handleCancelPricePacket(packet)}
                                                                >
                                                                    X
                                                                </IconButton>
                                                            </Box>
                                                        ) : (
                                                            <Typography variant="body1" sx={{ fontWeight: 600, color: '#000' }}>
                                                                {(packet?.price_per_carat * packet?.memo_weight)?.toFixed(2)}
                                                            </Typography>
                                                        )}
                                                        {editPricingPacketId !== packet.packet_id && (
                                                            <IconButton onClick={() => handleEditDataPacket(packet)} color="primary" sx={{ width: '15px', marginLeft: 2 }}>
                                                                <EditIcon sx={{ width: '15px' }} />
                                                            </IconButton>
                                                        )}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                    {packet?.cost_per_carat != null ? (() => {
                                                        const currentRate = Number(packet?.price_per_carat) * packet?.memo_weight || 0;
                                                        const costPerCarat = Number(packet?.cost_per_carat) * packet?.memo_weight || 0;
                                                        const profitLoss = currentRate - costPerCarat;
                                                        if (profitLoss === 0) {
                                                            return <Chip label="Break Even" size="small" sx={{ backgroundColor: '#f5f5f5', color: '#666', fontWeight: 600, fontSize: '11px' }} />;
                                                        }
                                                        if (profitLoss > 0) {
                                                            return <Chip label={`+$${profitLoss.toFixed(2)}`} size="small" sx={{ backgroundColor: '#e8f5e9', color: '#2e7d32', fontWeight: 600, fontSize: '11px' }} icon={<Icon icon="material-symbols:trending-up" style={{ color: '#2e7d32', fontSize: '14px' }} />} />;
                                                        }

                                                        return <Chip label={`-$${Math.abs(profitLoss).toFixed(2)}`} size="small" sx={{ backgroundColor: '#ffebee', color: '#c62828', fontWeight: 600, fontSize: '11px' }} icon={<Icon icon="material-symbols:trending-down" style={{ color: '#c62828', fontSize: '14px' }} />} />;
                                                    })() : '-'}
                                                </TableCell>
                                                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                                    <IconButton onClick={() => handleEditPacket(packet)} color="primary">
                                                        {editingPacketId === packet.packet_id ? (
                                                            <IconButton
                                                                color="success"
                                                                sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleEnterPacket(e as any);
                                                                }}
                                                            >
                                                                ✓
                                                            </IconButton>
                                                        ) : (
                                                            <EditIcon />
                                                        )}
                                                    </IconButton>
                                                    <IconButton
                                                        disabled={editingPacketId === packet.packet_id}
                                                        onClick={() => handleDeletePacket(packet.packet_id)}
                                                        sx={{ color: editingPacketId === packet.packet_id ? "gray" : "error.main" }}
                                                    >
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    </>
                )}
                {(productList.length > 0 || packetList.length > 0) && (
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3, gap: 2 }}>
                        <Button
                            variant="contained"
                            onClick={handleSubmit}
                            disabled={isloading || (productList.length === 0 && packetList.length === 0)}
                            sx={{
                                textTransform: 'none',
                                fontWeight: 600,
                                px: 4,
                                color: '#fff',
                                '&:hover': {
                                    backgroundColor: '#333',
                                },
                                '&:disabled': {
                                    backgroundColor: '#e0e0e0',
                                    color: '#999',
                                }
                            }}
                        >
                            {isloading ? <span className='loader'></span> : `Submit`}
                        </Button>
                        {onCancel && (
                            <Button
                                variant="outlined"
                                onClick={onCancel}
                                sx={{
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    px: 4,
                                    borderColor: '#ccc',
                                    color: '#555',
                                    '&:hover': {
                                        borderColor: '#999',
                                        backgroundColor: '#f5f5f5',
                                    }
                                }}
                            >
                                Cancel
                            </Button>
                        )}
                    </Box>
                )}
            </Box>
        </Box>
    );
}

export default StockSelector;
