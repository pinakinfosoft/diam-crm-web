/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react'
import moment from "moment";
import { useRouter } from 'next/router';
import { DEFAULT_STATUS_CODE_SUCCESS } from 'src/AppConstants';
import { GET_PURCHASE_MEMO_DETAILS, POST_PURCHASE_MEMO_RETURN, POST_PURCHASE_MEMO_CANCEL, POST_PURCHASE_MEMO_ADD_STOCK, GET_All_MASTER_FILTER, POST_PURCHASE_MEMO_DELETE_STOCK, POST_PURCHASE_MEMO_UPDATE_PRICE, UPDATE_PURCHASE_MEMO_DESCRIPTION } from 'src/services/AdminServices';
import toast from 'react-hot-toast';
import AddStockDialog from 'src/customComponents/AddStockDialog';
import {
    Button,
    Card,
    Grid,
    Chip,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Checkbox,
    Alert,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    IconButton,
    Tooltip,
    Paper,
    RadioGroup,
    FormControlLabel,
    Radio,
    FormControl,
    FormLabel
} from '@mui/material';
import {
    Box,
    Typography,
    Divider,
    Stack,
} from '@mui/material';
import { Download } from '@mui/icons-material';
import DownloadIcon from '@mui/icons-material/Download';
import UploadIcon from '@mui/icons-material/Upload';
import DescriptionIcon from '@mui/icons-material/Description';
import { Icon } from '@iconify/react';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import * as XLSX from 'sheetjs-style';
import BackArrow from 'src/customComponents/components/back-arrow';

const PurchaseMemoDetail = () => {

    const [purchaseMemoData, setPurchaseMemoData] = useState<any>();
    const [selectedItems, setSelectedItems] = useState<any>([]);
    const [returnDialogOpen, setReturnDialogOpen] = useState(false);
    const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
    const [returnFormData, setReturnFormData] = useState({
        returnDate: '',
        reason: '',
        notes: ''
    });
    const [packetReturnDetails, setPacketReturnDetails] = useState<Record<string, { quantity: number; weight: number }>>({});
    const [cancelFormData, setCancelFormData] = useState({
        reason: '',
        notes: ''
    });
    const [returnLoading, setReturnLoading] = useState(false);
    const [cancelLoading, setCancelLoading] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogType, setDialogType] = useState<'diamond' | 'packet'>('diamond');
    const [editingData, setEditingData] = useState<any>(null);
    const [masterData, setMasterData] = useState<Record<string, any>>({});
    const [addStockLoading, setAddStockLoading] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deleteReason, setDeleteReason] = useState('');
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [packetDeleteDetails, setPacketDeleteDetails] = useState<Record<string, { quantity: number; weight: number }>>({});
    const [editingItems, setEditingItems] = useState<Record<string, number>>({});
    const [editedPrices, setEditedPrices] = useState<Record<string, number>>({});
    const [updatePriceLoading, setUpdatePriceLoading] = useState(false);
    const [editingDescriptions, setEditingDescriptions] = useState<{ [key: string]: boolean }>({});
    const [editedDescriptions, setEditedDescriptions] = useState<{ [key: string]: string }>({});
    const [editingTotalItems, setEditingTotalItems] = useState<Record<string, number>>({});
    const [editedTotalPrices, setEditedTotalPrices] = useState<Record<string, number>>({});
    const [exportDialogOpen, setExportDialogOpen] = useState(false);
    const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
    const [importDialogOpen, setImportDialogOpen] = useState(false);
    const [exportType, setExportType] = useState<'diamond' | 'packet'>('diamond');
    const [templateType, setTemplateType] = useState<'diamond' | 'packet'>('diamond');
    const [importType, setImportType] = useState<'diamond' | 'packet'>('diamond');
    const [importFile, setImportFile] = useState<File | null>(null);
    const [editDetailsDialogOpen, setEditDetailsDialogOpen] = useState(false);
    const [editDetailsItem, setEditDetailsItem] = useState<any>(null);
    const [editDetailsType, setEditDetailsType] = useState<'diamond' | 'packet'>('diamond');
    const [editDetailsData, setEditDetailsData] = useState<any>(null);
    const [editDetailsLoading, setEditDetailsLoading] = useState(false);
    const [editDetailsStockStatus, setEditDetailsStockStatus] = useState<string | undefined>(undefined);
    const [copiedCellKey, setCopiedCellKey] = useState<string | null>(null);

    const router = useRouter();
    const { id }: any = router.query;
    const path = process.env.NEXT_PUBLIC_IMG_ENDPOINT

    useEffect(() => {
        if (!copiedCellKey) return;

        const timer = window.setTimeout(() => {
            setCopiedCellKey(null);
        }, 1200);

        return () => window.clearTimeout(timer);
    }, [copiedCellKey]);

    const showAllItems = purchaseMemoData?.status === 'close';
    const diamondItems = purchaseMemoData?.memo_items?.filter((item: any) =>
        item.stock_type === 'diamond'
    ) || [];
    const packetItems = purchaseMemoData?.memo_items?.filter((item: any) =>
        item.stock_type === 'packet'
    ) || [];
    const memoCreatedMinDate = (() => {
        const sourceDate = purchaseMemoData?.receipt_date || purchaseMemoData?.created_at || purchaseMemoData?.purchase_date;
        if (!sourceDate) return '';
        const parsedDate = moment(sourceDate);

        return parsedDate.isValid() ? parsedDate.format('YYYY-MM-DD') : '';
    })();

    const getInvoiceDetailsApi = async () => {
        try {
            const data = await GET_PURCHASE_MEMO_DETAILS(id)
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                setPurchaseMemoData(data?.data)
            } else {
                toast.error(data?.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message)
        }
    }

    const getAllMasterDataApi = async () => {
        try {
            const data = await GET_All_MASTER_FILTER();
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                setMasterData(data?.data);
            } else {
                toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        }
    };

    const handleSelectItem = (item: any) => {
        if (item?.item_status !== 'received' && item?.item_status !== 'partially_invoiced') {
            return;
        }
        setSelectedItems((prev: any) => {
            const exists = prev.find((selected: any) => selected.id === item.id);
            if (exists) {
                return prev.filter((selected: any) => selected.id !== item.id);
            } else {
                return [...prev, item];
            }
        });
    };

    const handleSelectAllDiamonds = () => {
        const receivedDiamonds = diamondItems.filter((item: any) =>
            item?.item_status === 'received' || item?.item_status === 'partially_invoiced'
        );
        const selectedDiamondIds = selectedItems.filter((item: any) => item.stock_type === 'diamond').map((item: any) => item.id);
        if (receivedDiamonds.length > 0 && receivedDiamonds.every((item: any) => selectedDiamondIds.includes(item.id))) {
            setSelectedItems(selectedItems.filter((item: any) => item.stock_type !== 'diamond'));
        } else {
            const newSelected = [...selectedItems.filter((item: any) => item.stock_type !== 'diamond'), ...receivedDiamonds];
            setSelectedItems(newSelected);
        }
    };

    const handleSelectAllPackets = () => {
        const receivedPackets = packetItems.filter((item: any) =>
            item?.item_status === 'received' || item?.item_status === 'partially_invoiced'
        );
        const selectedPacketIds = selectedItems.filter((item: any) => item.stock_type === 'packet').map((item: any) => item.id);
        if (receivedPackets.length > 0 && receivedPackets.every((item: any) => selectedPacketIds.includes(item.id))) {
            setSelectedItems(selectedItems.filter((item: any) => item.stock_type !== 'packet'));
        } else {
            const newSelected = [...selectedItems.filter((item: any) => item.stock_type !== 'packet'), ...receivedPackets];
            setSelectedItems(newSelected);
        }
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

    const formatDate = (dateString: string) => {
        return moment(dateString).format('DD MMM YYYY, hh:mm A');
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'fully_received': return 'default';
            case 'purchased': return 'success';
            case 'partially_received': return 'warning';
            case 'pending': return 'default';
            case 'received': return 'primary';
            case 'returned': return 'error';
            default: return 'default';
        }
    };

    const handleCreateInvoice = () => {
        if (selectedItems.length === 0) {
            toast.error('Please select at least one item');

            return;
        }
        const selectedItemIds = selectedItems.map((item: any) => item.id);
        const url = `/purchase-invoice/create?memoId=${purchaseMemoData?.id}&selectedStocks=${encodeURIComponent(
            JSON.stringify(selectedItemIds)
        )}`;
        router.push(url);
    };

    const handleReturnMemo = () => {
        if (selectedItems.length === 0) {
            toast.error('Please select at least one item');

            return;
        }
        const initialPacketDetails: Record<string, { quantity: number; weight: number }> = {};
        selectedItems.forEach((item: any) => {

            if (item.stock_type === 'packet') {
                initialPacketDetails[item.id] = {
                    quantity: item.remaining_quantity ? item.remaining_quantity : item.quantity || 0,
                    weight: item.remaining_weight ? item.remaining_weight : item.weight || 0
                };
            }
        });
        setPacketReturnDetails(initialPacketDetails);
        setReturnDialogOpen(true);
    };

    const handleReturnDialogClose = () => {
        setReturnDialogOpen(false);
        setReturnFormData({
            returnDate: '',
            reason: '',
            notes: ''
        });
        setPacketReturnDetails({});
    };

    const handlePacketReturnDetailChange = (itemId: string, field: 'quantity' | 'weight', value: number) => {
        setPacketReturnDetails(prev => ({
            ...prev,
            [itemId]: {
                ...prev[itemId],
                [field]: value
            }
        }));
    };

    const handleReturnFormChange = (field: string, value: string) => {
        setReturnFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleReturnSubmit = async () => {
        if (!returnFormData.returnDate) {
            toast.error('Please select a return date');

            return;
        }
        if (memoCreatedMinDate && returnFormData.returnDate < memoCreatedMinDate) {
            toast.error(`Return date cannot be earlier than memo created date (${moment(memoCreatedMinDate).format('DD MMM YYYY')})`);

            return;
        }
        const trimmedReason = returnFormData.reason.trim();
        const selectedPackets = selectedItems.filter((item: any) => item.stock_type === 'packet');
        for (const packet of selectedPackets) {
            const details = packetReturnDetails[packet.id];
            if (!details || details.weight <= 0) {
                toast.error(`Please enter valid weight for packet ${packet.packet_diamond?.packet_id}`);

                return;
            }
            const actualRemainingQuantity = packet.remaining_quantity || packet.quantity || 0;
            if (details.quantity > actualRemainingQuantity) {
                toast.error(`Return quantity cannot exceed remaining quantity (${actualRemainingQuantity}) for packet ${packet.packet_diamond?.packet_id}`);

                return;
            }
            const actualRemainingWeight = packet.remaining_weight || packet.default_weight || 0;
            if (details.weight > actualRemainingWeight) {
                toast.error(`Return weight cannot exceed remaining weight (${actualRemainingWeight}) for packet ${packet.packet_diamond?.packet_id}`);

                return;
            }
        }
        const item_returns = selectedItems.map((item: any) => {
            if (item.stock_type === 'packet') {
                const details = packetReturnDetails[item.id];

                return {
                    item_id: item.id,
                    quantity: details.quantity,
                    weight: details.weight
                };
            } else {
                return {
                    item_id: item.id,
                    quantity: 1,
                    weight: item.weight
                };
            }
        });
        const payload = {
            item_returns,
            return_date: returnFormData.returnDate,
            reason: trimmedReason,
            notes: returnFormData.notes
        };
        setReturnLoading(true);
        try {
            const data = await POST_PURCHASE_MEMO_RETURN(purchaseMemoData?.id, payload)
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                handleReturnDialogClose();
                setSelectedItems([]);
                getInvoiceDetailsApi();
                toast.success(`Return memo submitted for ${selectedItems.length} items`);
            } else {
                toast.error(data?.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message)
        } finally {
            setReturnLoading(false);
        }
    };

    const handleCancelDialogClose = () => {
        setCancelDialogOpen(false);
        setCancelFormData({
            reason: '',
            notes: ''
        });
    };

    const handleCancelFormChange = (field: string, value: string) => {
        setCancelFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleCancelSubmit = async () => {
        if (!cancelFormData.reason.trim()) {
            toast.error('Please provide a reason for cancellation');

            return;
        }
        setCancelLoading(true);
        try {
            const payload = {
                reason: cancelFormData.reason,
                notes: cancelFormData.notes
            };
            const data = await POST_PURCHASE_MEMO_CANCEL(purchaseMemoData?.id, payload);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                handleCancelDialogClose();
                getInvoiceDetailsApi();
                toast.success('Purchase memo has been cancelled');
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        } finally {
            setCancelLoading(false);
        }
    };

    const handleCancelMemo = async () => {
        setCancelDialogOpen(true);
    };

    const handleAddStockDiamond = () => {
        setEditingData(null);
        setDialogType('diamond');
        setDialogOpen(true);
    };

    const handleAddStockPacket = () => {
        setEditingData(null);
        setDialogType('packet');
        setDialogOpen(true);
    };

    const handleDialogClose = () => {
        setDialogOpen(false);
        setEditingData(null);
    };

    const handleExportData = () => {
        const items = purchaseMemoData?.memo_items || [];
        const filtered = items.filter((item: any) => item.stock_type === exportType);
        if (filtered.length === 0) {
            toast.error(`No ${exportType} data to export`);

            return;
        }
        let exportData: any[];
        if (exportType === 'diamond') {
            exportData = filtered.map((item: any) => ({
                'Supplier Stock ID': item?.diamond?.supplier_stock_id || '',
                'Shape': item?.diamond?.shape_master?.name || '',
                'Weight (Carat)': item?.default_weight || item?.diamond?.weight || '',
                'Color': item?.diamond?.color_master?.name || '',
                'White Color': item?.diamond?.w_color_master?.name || '',
                'Intensity': item?.diamond?.intensity_master?.name || '',
                'Clarity': item?.diamond?.clarity_master?.name || '',
                'Lab': item?.diamond?.lab_master?.name || '',
                'Report Number': item?.diamond?.report || '',
                'Cost Per Carat': item?.cost_per_carat || '',
                'Rate': item?.diamond?.rate || '',
                'Notes': item?.diamond?.notes || '',
            }));
        } else {
            exportData = filtered.map((item: any) => ({
                'Supplier Stock ID': item?.packet_diamond?.supplier_stock_id || '',
                'Shape': item?.packet_diamond?.shape_master?.name || '',
                'Color': item?.packet_diamond?.color_master?.name || '',
                'White Color': item?.packet_diamond?.w_color_master?.name || '',
                'Clarity': item?.packet_diamond?.clarity_master?.name || '',
                'Quantity': item?.packet_diamond?.quantity || '',
                'Weight (Carat)': item?.default_weight || item?.packet_diamond?.weight || '',
                'Measurement': item?.packet_diamond?.measurement || '',
                'Cost Per Carat': item?.cost_per_carat || '',
                'Rate': item?.packet_diamond?.rate || '',
                'Notes': item?.packet_diamond?.notes || item?.notes || '',
            }));
        }
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, exportType === 'diamond' ? 'Diamonds' : 'Packets');
        XLSX.writeFile(workbook, `${exportType}_data_${new Date().getTime()}.xlsx`);
        toast.success(`${exportType} data exported successfully`);
        setExportDialogOpen(false);
    };

    const handleDownloadTemplate = () => {
        let templateData: any[];
        if (templateType === 'diamond') {
            templateData = [{
                'Supplier Stock ID': '',
                'Shape': '',
                'Weight (Carat)': '',
                'Color': '',
                'White Color': '',
                'Intensity': '',
                'Clarity': '',
                'Lab': '',
                'Report Number': '',
                'Cost Per Carat': '',
                'Rate': '',
                'Notes': '',
            }];
        } else {
            templateData = [{
                'Supplier Stock ID': '',
                'Shape': '',
                'Color': '',
                'White Color': '',
                'Clarity': '',
                'Quantity': '',
                'Weight (Carat)': '',
                'Measurement': '',
                'Cost Per Carat': '',
                'Rate': '',
                'Notes': '',
            }];
        }
        const worksheet = XLSX.utils.json_to_sheet(templateData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, templateType === 'diamond' ? 'Diamonds' : 'Packets');
        XLSX.writeFile(workbook, `${templateType}_template.xlsx`);
        toast.success(`${templateType} template downloaded successfully`);
        setTemplateDialogOpen(false);
    };

    const handleImportData = async () => {
        if (!importFile) {
            toast.error('Please select a file to import');

            return;
        }
        try {
            const reader = new FileReader();
            reader.onload = async (e) => {
                const data = e.target?.result;
                const workbook = XLSX.read(data, { type: 'binary' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const jsonData = XLSX.utils.sheet_to_json(worksheet);

                if (jsonData.length === 0) {
                    toast.error('No data found in the file');

                    return;
                }

                const headerRows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' }) as any[][];
                const fileHeaders = (headerRows[0] || [])
                    .map((header: any) => header?.toString().trim())
                    .filter((header: string) => header);
                const expectedDiamondHeaders = ['Supplier Stock ID', 'Shape', 'Weight (Carat)', 'Color', 'White Color', 'Intensity', 'Clarity', 'Lab', 'Report Number', 'Cost Per Carat', 'Rate', 'Notes'];
                const expectedPacketHeaders = ['Supplier Stock ID', 'Shape', 'Color', 'White Color', 'Clarity', 'Quantity', 'Weight (Carat)', 'Measurement', 'Cost Per Carat', 'Rate', 'Notes'];
                const expectedHeaders = importType === 'diamond' ? expectedDiamondHeaders : expectedPacketHeaders;
                const missingHeaders = expectedHeaders.filter(h => !fileHeaders.includes(h));
                if (missingHeaders.length > 0) {
                    toast.error(`Invalid template format. Missing columns: ${missingHeaders.join(', ')}`);

                    return;
                }

                const getMasterDataId = (type: string, name: string) => {
                    const dataMap: Record<string, any> = {
                        shape: masterData?.shapeData?.map((item: any) => ({ id: item.id, name: item.name.toLowerCase().trim() })),
                        color: masterData?.colorData?.map((item: any) => ({ id: item.id, name: item.name.toLowerCase().trim() })),
                        w_color: masterData?.wColorData?.map((item: any) => ({ id: item.id, name: item.name.toLowerCase().trim() })),
                        clarity: masterData?.clarityData?.map((item: any) => ({ id: item.id, name: item.name.toLowerCase().trim() })),
                        lab: masterData?.labData?.map((item: any) => ({ id: item.id, name: item.name.toLowerCase().trim() })),
                        intensity: masterData?.colorIntensityData?.map((item: any) => ({ id: item.id, name: item.name.toLowerCase().trim() })),
                    };
                    const found = dataMap[type]?.find((item: any) => item.name === name?.toString().toLowerCase().trim());
                    if (type === 'lab' || type === 'intensity') return found?.id || name;

                    return found?.id || '';
                };

                const errors: string[] = [];
                if (importType === 'diamond') {
                    const requiredFields = ['Supplier Stock ID', 'Shape', 'Weight (Carat)', 'Clarity', 'Cost Per Carat', 'Rate'];
                    jsonData.forEach((row: any, index: number) => {
                        requiredFields.forEach(field => {
                            if (!row[field] || row[field].toString().trim() === '') errors.push(`Row ${index + 2}: Missing ${field}`);
                        });
                        if ((!row['Color'] || !row['Color'].toString().trim()) && (!row['White Color'] || !row['White Color'].toString().trim())) {
                            errors.push(`Row ${index + 2}: Either Fancy Color or Color is required`);
                        }
                    });
                    if (errors.length > 0) {
                        toast.error(`Validation failed:\n${errors.slice(0, 5).join('\n')}${errors.length > 5 ? '\n...and more' : ''}`);

                        return;
                    }
                    const diamonds = jsonData.map((row: any) => ({
                        supplier_stock_id: row['Supplier Stock ID'],
                        weight: parseFloat(row['Weight (Carat)']),
                        shape: getMasterDataId('shape', row['Shape']),
                        color: row['Color'] ? getMasterDataId('color', row['Color']) : undefined,
                        w_color: row['White Color'] ? getMasterDataId('w_color', row['White Color']) : undefined,
                        clarity: getMasterDataId('clarity', row['Clarity']),
                        lab: getMasterDataId('lab', row['Lab']) || undefined,
                        color_intensity: getMasterDataId('intensity', row['Intensity']) || undefined,
                        report: row['Report Number'] || '',
                        cost_per_carat: parseFloat(row['Cost Per Carat']),
                        rate: parseFloat(row['Rate']),
                        quantity: 1,
                        notes: row['Notes'] || '',
                    }));
                    const payload = { diamonds };
                    const result = await POST_PURCHASE_MEMO_ADD_STOCK(purchaseMemoData?.id, payload);
                    if (result.code === DEFAULT_STATUS_CODE_SUCCESS) {
                        toast.success(`Successfully imported ${diamonds.length} diamond(s)`);
                        setImportDialogOpen(false);
                        setImportFile(null);
                        getInvoiceDetailsApi();
                    } else {
                        toast.error(result?.message);
                    }
                } else {
                    const requiredFields = ['Supplier Stock ID', 'Shape', 'Weight (Carat)', 'Clarity', 'Cost Per Carat', 'Rate'];
                    jsonData.forEach((row: any, index: number) => {
                        requiredFields.forEach(field => {
                            if (!row[field] || row[field].toString().trim() === '') errors.push(`Row ${index + 2}: Missing ${field}`);
                        });
                        if ((!row['Color'] || !row['Color'].toString().trim()) && (!row['White Color'] || !row['White Color'].toString().trim())) {
                            errors.push(`Row ${index + 2}: Either Fancy Color or Color is required`);
                        }
                    });
                    if (errors.length > 0) {
                        toast.error(`Validation failed:\n${errors.slice(0, 5).join('\n')}${errors.length > 5 ? '\n...and more' : ''}`);

                        return;
                    }
                    const packet_diamonds = jsonData.map((row: any) => {
                        const measurement = row['Measurement'] || '';
                        const [measurementLength, measurementWidth, measurementDepth] = measurement
                            ? measurement.split(/\s*[xX]\s*/).map((v: string) => v.trim())
                            : [undefined, undefined, undefined];

                        return {
                            supplier_stock_id: row['Supplier Stock ID'] || '',
                            shape: getMasterDataId('shape', row['Shape']),
                            color: row['Color'] ? getMasterDataId('color', row['Color']) : undefined,
                            w_color: row['White Color'] ? getMasterDataId('w_color', row['White Color']) : undefined,
                            clarity: getMasterDataId('clarity', row['Clarity']),
                            quantity: parseInt(row['Quantity']) || 0,
                            weight: parseFloat(row['Weight (Carat)']) || 0,
                            cost_per_carat: parseFloat(row['Cost Per Carat']) || 0,
                            rate: parseFloat(row['Rate']) || 0,
                            notes: row['Notes'] || '',
                            ...(measurement && { measurement_length: measurementLength, measurement_width: measurementWidth, measurement_depth: measurementDepth }),
                        };
                    });
                    const payload = { packet_diamonds };
                    const result = await POST_PURCHASE_MEMO_ADD_STOCK(purchaseMemoData?.id, payload);
                    if (result.code === DEFAULT_STATUS_CODE_SUCCESS) {
                        toast.success(`Successfully imported ${packet_diamonds.length} packet(s)`);
                        setImportDialogOpen(false);
                        setImportFile(null);
                        getInvoiceDetailsApi();
                    } else {
                        toast.error(result?.message);
                    }
                }
            };
            reader.readAsBinaryString(importFile);
        } catch (error) {
            toast.error('Error importing file. Please check the file format.');
        }
    };

    const handleStockSubmit = async (data: any) => {
        setAddStockLoading(true);
        try {
            const [measurementLength, measurementWidth, measurementDepth] = data.measurement
                ? data.measurement.split(/\s*[xX]\s*/).map((v: string) => v.trim())
                : [undefined, undefined, undefined];

            const payload = dialogType === 'diamond' ? {
                diamonds: [{
                    supplier_stock_id: data.supplier_stock_id,
                    weight: parseFloat(data.weight),
                    shape: parseInt(data.shape),
                    ...(data?.color && { color: parseInt(data.color) }),
                    ...(data?.w_color && { w_color: parseInt(data.w_color) }),
                    clarity: data.clarity ? parseInt(data.clarity) : null,
                    cost_per_carat: parseFloat(data.cost_per_carat),
                    rate: parseFloat(data.rate),
                    quantity: data.quantity || 1,
                    notes: data.notes || ""
                }]
            } : {
                packet_diamonds: [{
                    supplier_stock_id: data.supplier_stock_id,
                    quantity: parseInt(data.quantity) || 0,
                    weight: parseFloat(data.weight),
                    shape: parseInt(data.shape),
                    ...(data?.color && { color: parseInt(data.color) }),
                    ...(data?.w_color && { w_color: parseInt(data.w_color) }),
                    clarity: parseInt(data.clarity),
                    cost_per_carat: parseFloat(data.cost_per_carat),
                    rate: parseFloat(data.rate),
                    notes: data.notes || "",
                    ...(data?.measurement && {
                        measurement_length: measurementLength,
                        measurement_width: measurementWidth,
                        measurement_depth: measurementDepth
                    })
                }]
            };

            const result = await POST_PURCHASE_MEMO_ADD_STOCK(purchaseMemoData?.id, payload);
            if (result.code === DEFAULT_STATUS_CODE_SUCCESS) {
                toast.success(`${dialogType === 'diamond' ? 'Diamond' : 'Packet'} stock added successfully`);
                handleDialogClose();
                getInvoiceDetailsApi();
            } else {
                toast.error(result?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || `Failed to add ${dialogType} stock`);
        } finally {
            setAddStockLoading(false);
        }
    };

    const handleDeleteStock = () => {
        if (selectedItems.length === 0) {
            toast.error('Please select at least one item');

            return;
        }
        const initialPacketDetails: Record<string, { quantity: number; weight: number }> = {};
        selectedItems.forEach((item: any) => {
            if (item.stock_type === 'packet') {
                initialPacketDetails[item.id] = {
                    quantity: item.remaining_quantity ? item.remaining_quantity : item.quantity || 0,
                    weight: item.remaining_weight ? item.remaining_weight : item.weight || 0
                };
            }
        });
        setPacketDeleteDetails(initialPacketDetails);
        setDeleteDialogOpen(true);
    };

    const handleDeleteDialogClose = () => {
        setDeleteDialogOpen(false);
        setDeleteReason('');
        setPacketDeleteDetails({});
    };

    const handlePacketDeleteDetailChange = (itemId: string, field: 'quantity' | 'weight', value: number) => {
        setPacketDeleteDetails(prev => ({
            ...prev,
            [itemId]: {
                ...prev[itemId],
                [field]: value
            }
        }));
    };

    const handleDeleteSubmit = async () => {
        if (!deleteReason.trim()) {
            toast.error('Please provide a reason for deletion');

            return;
        }
        const selectedPackets = selectedItems.filter((item: any) => item.stock_type === 'packet');
        for (const packet of selectedPackets) {
            const details = packetDeleteDetails[packet.id];
            if (!details || details.weight <= 0) {
                toast.error(`Please enter valid weight for packet ${packet.packet_diamond?.packet_id}`);

                return;
            }
            const actualRemainingQuantity = packet.remaining_quantity || packet.quantity || 0;
            if (details.quantity > actualRemainingQuantity) {
                toast.error(`Delete quantity cannot exceed remaining quantity (${actualRemainingQuantity}) for packet ${packet.packet_diamond?.packet_id}`);

                return;
            }
            const actualRemainingWeight = packet.remaining_weight || packet.default_weight || 0;
            if (details.weight > actualRemainingWeight) {
                toast.error(`Delete weight cannot exceed remaining weight (${actualRemainingWeight}) for packet ${packet.packet_diamond?.packet_id}`);

                return;
            }
        }
        const stock_list = selectedItems.map((item: any) => {
            if (item.stock_type === 'packet') {
                const details = packetDeleteDetails[item.id];

                return {
                    stock_id: item.id,
                    quantity: details.quantity,
                    weight: details.weight
                };
            } else {
                return {
                    stock_id: item.id
                };
            }
        });
        const payload = {
            stock_list,
            reason: deleteReason
        };
        setDeleteLoading(true);
        try {
            const data = await POST_PURCHASE_MEMO_DELETE_STOCK(purchaseMemoData?.id, payload);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                handleDeleteDialogClose();
                setSelectedItems([]);
                getInvoiceDetailsApi();
                toast.success(`Stock deleted successfully for ${selectedItems.length} item(s)`);
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || 'Failed to delete stock');
        } finally {
            setDeleteLoading(false);
        }
    };

    const handleEditPrice = (itemId: string, currentPrice: number) => {
        setEditingItems(prev => ({ ...prev, [itemId]: currentPrice }));
        setEditedPrices(prev => ({ ...prev, [itemId]: currentPrice }));
    };

    const handleCancelEdit = (itemId: string) => {
        setEditingItems(prev => {
            const newState = { ...prev };
            delete newState[itemId];

            return newState;
        });
        setEditedPrices(prev => {
            const newState = { ...prev };
            delete newState[itemId];

            return newState;
        });
    };

    const handleEditTotalPrice = (itemId: string, currentTotal: number, item: any) => {
        setEditingTotalItems(prev => ({ ...prev, [itemId]: currentTotal }));
        setEditedTotalPrices(prev => ({ ...prev, [itemId]: currentTotal }));

        let costPerCarat = 0;
        if (item.stock_type === 'diamond') {
            const weight = item?.diamond?.weight || 0;
            if (weight > 0) {
                costPerCarat = currentTotal / weight;
            }
        } else if (item.stock_type === 'packet') {
            const weight = item?.packet_diamond?.remain_weight || 0;
            if (weight > 0) {
                costPerCarat = currentTotal / weight;
            }
        }
        setEditedPrices(prev => ({ ...prev, [itemId]: costPerCarat }));
    };

    const handleCancelTotalEdit = (itemId: string) => {
        setEditingTotalItems(prev => {
            const newState = { ...prev };
            delete newState[itemId];

            return newState;
        });
        setEditedTotalPrices(prev => {
            const newState = { ...prev };
            delete newState[itemId];

            return newState;
        });
    };

    const handleTotalPriceChange = (itemId: string, newTotal: number, item: any) => {
        setEditedTotalPrices(prev => ({ ...prev, [itemId]: newTotal }));
        let costPerCarat = 0;
        if (item.stock_type === 'diamond') {
            const weight = item?.diamond?.weight || 0;
            if (weight > 0) {
                costPerCarat = newTotal / weight;
            }
        } else if (item.stock_type === 'packet') {
            const openQty = item?.packet_diamond?.remain_quantity || 0;
            const weight = item?.packet_diamond?.remain_weight || 0;
            if (weight > 0) {
                costPerCarat = newTotal / weight;
            }
        }
        setEditedPrices(prev => ({ ...prev, [itemId]: costPerCarat }));
    };

    const generateDescription = (item: any) => {
        if (item?.description) return item.description;
        const measurements = [
            item?.packet_diamond?.measurement_depth,
            item?.packet_diamond?.measurement_width,
            item?.packet_diamond?.measurement_length
        ].filter(m => m != null && m !== '');
        const measurementStr = measurements.length > 0
            ? measurements.join('x') + 'mm'
            : '';
        const parts = [
            measurementStr,
            item?.packet_diamond?.shape_master?.name,
            item?.packet_diamond?.color_master?.name,
            item?.packet_diamond?.clarity_master?.name
        ].filter(p => p != null && p !== '');

        return parts.join(' ').trim() || '';
    };

    const handleEditDescriptionClick = (itemId: string, item: any) => {
        setEditingDescriptions(prev => ({ ...prev, [itemId]: true }));
        setEditedDescriptions(prev => ({
            ...prev,
            [itemId]: generateDescription(item)
        }));
    };

    const handleCancelDescriptionEdit = (itemId: string) => {
        setEditingDescriptions(prev => {
            const newState = { ...prev };
            delete newState[itemId];

            return newState;
        });
        setEditedDescriptions(prev => {
            const newState = { ...prev };
            delete newState[itemId];

            return newState;
        });
    };

    const handleDescriptionInputChange = (itemId: string, newDescription: string) => {
        setEditedDescriptions(prev => ({ ...prev, [itemId]: newDescription }));
    };

    const handleSaveDescription = async (itemId: string) => {
        const description = editedDescriptions[itemId];
        const payload = { description };

        try {
            await UPDATE_PURCHASE_MEMO_DESCRIPTION(itemId, payload);
            toast.success('Description updated successfully');

            setEditingDescriptions(prev => {
                const newState = { ...prev };
                delete newState[itemId];

                return newState;
            });
            setEditedDescriptions(prev => {
                const newState = { ...prev };
                delete newState[itemId];

                return newState;
            });

            getInvoiceDetailsApi();
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Failed to update description');
        }
    };

    const handlePriceChange = (itemId: string, newPrice: number) => {
        setEditedPrices(prev => ({ ...prev, [itemId]: newPrice }));
    };

    const handleOpenEditDetails = (item: any) => {
        const type = item.stock_type as 'diamond' | 'packet';
        setEditDetailsType(type);
        setEditDetailsItem(item);
        const stockStatus = type === 'diamond'
            ? item?.diamond?.status
            : item?.packet_diamond?.status;
        setEditDetailsStockStatus(stockStatus);

        let editData: any;
        if (type === 'diamond') {
            editData = {
                supplier_stock_id: item?.diamond?.supplier_stock_id || '',
                shape: item?.diamond?.shape_master?.id ? String(item.diamond.shape_master.id) : '',
                weight: item?.default_weight || item?.diamond?.weight || 0,
                color: item?.diamond?.color_master?.id ? String(item.diamond.color_master.id) : '',
                w_color: item?.diamond?.w_color_master?.id ? String(item.diamond.w_color_master.id) : '',
                intensity: item?.diamond?.color_intensity ? String(item.diamond.color_intensity) : '',
                clarity: item?.diamond?.clarity_master?.id ? String(item.diamond.clarity_master.id) : '',
                lab: item?.diamond?.lab ? String(item.diamond.lab) : '',
                report: item?.diamond?.report || '',
                cost_per_carat: item?.cost_per_carat || 0,
                rate: item?.diamond?.rate || 0,
                notes: item?.notes || '',
            };
        } else {
            const parts = [
                item?.packet_diamond?.measurement_length,
                item?.packet_diamond?.measurement_width,
                item?.packet_diamond?.measurement_depth,
            ].filter((v: any) => v !== null && v !== undefined && v !== '');
            editData = {
                supplier_stock_id: item?.packet_diamond?.supplier_stock_id || '',
                shape: item?.packet_diamond?.shape_master?.id ? String(item.packet_diamond.shape_master.id) : '',
                color: item?.packet_diamond?.color_master?.id ? String(item.packet_diamond.color_master.id) : '',
                w_color: item?.packet_diamond?.w_color_master?.id ? String(item.packet_diamond.w_color_master.id) : '',
                clarity: item?.packet_diamond?.clarity_master?.id ? String(item.packet_diamond.clarity_master.id) : '',
                quantity: item?.default_quantity || item?.packet_diamond?.quantity || null,
                weight: item?.default_weight || item?.packet_diamond?.weight || 0,
                measurement: parts.length > 0 ? parts.join(' x ') : '',
                cost_per_carat: item?.cost_per_carat || 0,
                rate: item?.packet_diamond?.carat_rate || 0,
                notes: item?.notes || '',
            };
        }

        setEditDetailsData(editData);
        setEditDetailsDialogOpen(true);
    };

    const handleEditDetailsSubmit = async (data: any) => {
        setEditDetailsLoading(true);
        const item = editDetailsItem;

        let item_update: any = {
            item_id: parseInt(item.id),
            cost_per_carat: parseFloat(data.cost_per_carat),
            supplier_stock_id: data.supplier_stock_id,
            shape: parseInt(data.shape),
            ...(data?.color && { color: parseInt(data.color) }),
            ...(data?.w_color && { w_color: parseInt(data.w_color) }),
            ...(data?.clarity && { clarity: parseInt(data.clarity) }),
            rate: parseFloat(data.rate),
            weight: parseFloat(data.weight),
            notes: data.notes || '',
            stock_type: editDetailsType === 'diamond' ? 'diamond' : 'packet',
        };

        if (editDetailsType === 'diamond') {
            item_update = {
                ...item_update,
                quantity: 1,
                ...(data?.lab && { lab: parseInt(data.lab) }),
                ...(data?.intensity && { color_intensity: parseInt(data.intensity) }),
                ...(data?.report && { report: data.report }),
            };
        } else {
            const [measurementLength, measurementWidth, measurementDepth] = data.measurement
                ? data.measurement.split(/\s*[xX]\s*/).map((v: string) => v.trim())
                : [undefined, undefined, undefined];
            item_update = {
                ...item_update,
                quantity: parseInt(data.quantity) || 0,
                ...(data?.measurement && {
                    measurement_length: measurementLength,
                    measurement_width: measurementWidth,
                    measurement_depth: measurementDepth,
                }),
            };
        }

        const payload = { item_updates: [item_update] };
        try {
            const result = await POST_PURCHASE_MEMO_UPDATE_PRICE(purchaseMemoData?.id, payload);
            if (result.code === DEFAULT_STATUS_CODE_SUCCESS) {
                toast.success('Details updated successfully');
                setEditDetailsDialogOpen(false);
                setEditDetailsItem(null);
                setEditDetailsData(null);
                getInvoiceDetailsApi();
            } else {
                toast.error(result?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || 'Failed to update details');
        } finally {
            setEditDetailsLoading(false);
        }
    };

    const handleSubmitPriceUpdate = async () => {
        const itemsToUpdate = Object.keys(editedPrices).filter(itemId =>
            editingItems[itemId] !== undefined || editingTotalItems[itemId] !== undefined
        );
        if (itemsToUpdate.length === 0) {
            toast.error('No price changes to submit');

            return;
        }
        for (const itemId of itemsToUpdate) {
            const price = editedPrices[itemId];
            if (!price || price <= 0) {
                toast.error('Please enter valid prices greater than 0');

                return;
            }
        }
        const item_updates = itemsToUpdate.map(itemId => ({
            item_id: parseInt(itemId),
            cost_per_carat: editedPrices[itemId]
        }));
        const payload = {
            item_updates
        };
        setUpdatePriceLoading(true);
        try {
            const data = await POST_PURCHASE_MEMO_UPDATE_PRICE(purchaseMemoData?.id, payload);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                setEditingItems({});
                setEditedPrices({});
                setEditingTotalItems({});
                setEditedTotalPrices({});
                getInvoiceDetailsApi();
                toast.success('Prices updated successfully');
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || 'Failed to update prices');
        } finally {
            setUpdatePriceLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            getInvoiceDetailsApi()
        }
        getAllMasterDataApi();
    }, [id])

    return (
        <Box sx={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>

            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <BackArrow size='md' />
                <h2 style={{ marginTop: 10, marginBottom: 10 }}>Back</h2>
            </Box>


            <Card sx={{ backgroundColor: 'white', borderRadius: 1, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                <Box sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 6, mt: 2, mx: 3 }}>
                        <Typography variant="h6" sx={{ color: '#2c3e50' }}>
                            Purchase Memo #{purchaseMemoData?.id}
                        </Typography>
                        <Box>
                            <Chip
                                label={purchaseMemoData?.status?.replace('_', ' ').toUpperCase()}
                                color={getStatusColor(purchaseMemoData?.status)}
                                sx={{ fontWeight: 500, mr: 4 }}
                            />
                            {purchaseMemoData?.memo_bill_attachment && (
                                <Button
                                    component="a"
                                    href={`${path}${purchaseMemoData.memo_bill_attachment}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    sx={{ textTransform: 'none' }}
                                >
                                    <Download sx={{ mr: 3 }} /> Attachment
                                </Button>
                            )}
                            {purchaseMemoData?.status !== 'close' && (
                                <Button
                                    variant="outlined"
                                    onClick={handleCancelMemo}
                                    sx={{
                                        ml: 2
                                    }}
                                >
                                    Cancel Memo
                                </Button>
                            )}
                        </Box>
                    </Box>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={8}>
                            <Card sx={{ mb: 3, backgroundColor: 'white', border: '1px solid #e9ecef' }}>
                                <Box sx={{ p: 3, borderBottom: '1px solid #e9ecef' }}>
                                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057' }}>
                                        Overview
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 3 }}>
                                    <Grid container spacing={3}>
                                        <Grid item xs={6}>
                                            <Box sx={{ mb: 2 }}>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: '0.875rem' }}>
                                                    Company
                                                </Typography>
                                                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                                    {purchaseMemoData?.company?.name || 'N/A'}
                                                </Typography>
                                            </Box>
                                            <Box sx={{ mb: 2 }}>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: '0.875rem' }}>
                                                    Supplier
                                                </Typography>
                                                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                                    {purchaseMemoData?.supplier?.company_name || 'N/A'}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                        <Grid item xs={6}>
                                            <Box sx={{ mb: 2 }}>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: '0.875rem' }}>
                                                    Create Date
                                                </Typography>
                                                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                                    {purchaseMemoData?.receipt_date ? formatDate(purchaseMemoData.receipt_date) : 'N/A'}
                                                </Typography>
                                            </Box>
                                            <Box sx={{ mb: 2 }}>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: '0.875rem' }}>
                                                    Purchase Date
                                                </Typography>
                                                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                                    {purchaseMemoData?.purchase_date ? formatDate(purchaseMemoData.purchase_date) : 'N/A'}
                                                </Typography>
                                            </Box>
                                            <Box sx={{ mb: 2 }}>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: '0.875rem' }}>
                                                    Report Date
                                                </Typography>
                                                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                                    {purchaseMemoData?.report_date ? formatDate(purchaseMemoData.report_date) : 'N/A'}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                    </Grid>
                                    <Divider sx={{ my: 3, borderColor: '#e9ecef' }} />
                                    <Grid container spacing={2}>
                                        <Grid item xs={3}>
                                            <Box sx={{ textAlign: 'center', p: 2, backgroundColor: '#f8f9fa', borderRadius: 1 }}>
                                                <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057' }}>
                                                    {purchaseMemoData?.total_diamond_count || 0}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    Total Items
                                                </Typography>
                                            </Box>
                                        </Grid>
                                        <Grid item xs={3}>
                                            <Box sx={{ textAlign: 'center', p: 2, backgroundColor: '#f8f9fa', borderRadius: 1 }}>
                                                <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057' }}>
                                                    {purchaseMemoData?.total_weight || 0}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    Total Weight
                                                </Typography>
                                            </Box>
                                        </Grid>
                                        <Grid item xs={3}>
                                            <Box sx={{ textAlign: 'center', p: 2, backgroundColor: '#f8f9fa', borderRadius: 1 }}>
                                                <Typography variant="h6" sx={{ fontWeight: 600, color: 'primary.main' }}>
                                                    $ {purchaseMemoData?.total_purchase_value || 0}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    Total Value
                                                </Typography>
                                            </Box>
                                        </Grid>
                                        <Grid item xs={3}>
                                            <Box sx={{ textAlign: 'center', p: 2, backgroundColor: '#f8f9fa', borderRadius: 1 }}>
                                                <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057' }}>
                                                    {purchaseMemoData?.received_diamond_count || 0}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    Received
                                                </Typography>
                                            </Box>
                                        </Grid>
                                    </Grid>
                                    {purchaseMemoData?.notes && (
                                        <>
                                            <Divider sx={{ my: 3, borderColor: '#e9ecef' }} />
                                            <Box sx={{ p: 2, backgroundColor: '#f8f9fa', borderRadius: 1 }}>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                                    Notes:
                                                </Typography>
                                                <Typography variant="body2">
                                                    {purchaseMemoData.notes}
                                                </Typography>
                                            </Box>
                                        </>
                                    )}
                                </Box>
                            </Card>
                            {purchaseMemoData?.status === 'open' && diamondItems.length === 0 && packetItems.length === 0 && (
                                <Card sx={{ backgroundColor: 'white', border: '1px solid #e9ecef', mb: 3, p: 4, textAlign: 'center' }}>
                                    <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                                        No items added yet
                                    </Typography>
                                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
                                        <Button
                                            variant="contained"
                                            startIcon={<AddIcon />}
                                            onClick={handleAddStockDiamond}
                                        >
                                            Add Diamond
                                        </Button>
                                        <Button
                                            variant="contained"
                                            color="secondary"
                                            startIcon={<AddIcon />}
                                            onClick={handleAddStockPacket}
                                        >
                                            Add Packet
                                        </Button>
                                    </Box>
                                </Card>
                            )}

                            {purchaseMemoData?.status !== 'close' && (
                                <>
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        startIcon={<AddIcon />}
                                        onClick={handleAddStockPacket}
                                        sx={{ fontWeight: 500, mb: 2 }}
                                    >
                                        Add Packet
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        startIcon={<AddIcon />}
                                        onClick={handleAddStockDiamond}
                                        sx={{ fontWeight: 500, ml: 2, mb: 2 }}
                                    >
                                        Add Diamond
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        startIcon={<DownloadIcon />}
                                        onClick={() => setExportDialogOpen(true)}
                                        sx={{ fontWeight: 500, ml: 2, mb: 2 }}
                                    >
                                        Export Data
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        startIcon={<DescriptionIcon />}
                                        onClick={() => setTemplateDialogOpen(true)}
                                        sx={{ fontWeight: 500, ml: 2, mb: 2 }}
                                    >
                                        Download Template
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        startIcon={<UploadIcon />}
                                        onClick={() => setImportDialogOpen(true)}
                                        sx={{ fontWeight: 500, ml: 2, mb: 2 }}
                                    >
                                        Import Data
                                    </Button>
                                </>
                            )}

                            {diamondItems.length > 0 && (
                                <Card sx={{ backgroundColor: 'white', border: '1px solid #e9ecef', mb: 3 }}>
                                    <Box sx={{ p: 3, borderBottom: '1px solid #e9ecef' }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057' }}>
                                                Diamonds ({diamondItems.length})
                                            </Typography>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                {selectedItems.filter((item: any) => item.stock_type === 'diamond').length > 0 && (
                                                    <Typography variant="body2" color="primary" sx={{ fontWeight: 500 }}>
                                                        {selectedItems.filter((item: any) => item.stock_type === 'diamond').length} selected
                                                    </Typography>
                                                )}

                                            </Box>
                                        </Box>
                                    </Box>
                                    <TableContainer>
                                        <Table>
                                            <TableHead>
                                                <TableRow sx={{ backgroundColor: '#f8f9fa' }}>
                                                    {purchaseMemoData?.status !== 'close' && (
                                                        <TableCell padding="checkbox">
                                                            <Checkbox
                                                                checked={(() => {
                                                                    const receivedDiamonds = diamondItems.filter((item: any) =>
                                                                        item?.item_status === 'received' || item?.item_status === 'partially_invoiced'
                                                                    );
                                                                    const selectedDiamondIds = selectedItems.filter((item: any) => item.stock_type === 'diamond').map((item: any) => item.id);

                                                                    return receivedDiamonds.length > 0 && receivedDiamonds.every((item: any) => selectedDiamondIds.includes(item.id));
                                                                })()}
                                                                indeterminate={(() => {
                                                                    const receivedDiamonds = diamondItems.filter((item: any) =>
                                                                        item?.item_status === 'received' || item?.item_status === 'partially_invoiced'
                                                                    );
                                                                    const selectedDiamondIds = selectedItems.filter((item: any) => item.stock_type === 'diamond').map((item: any) => item.id);
                                                                    const selectedCount = receivedDiamonds.filter((item: any) => selectedDiamondIds.includes(item.id)).length;

                                                                    return selectedCount > 0 && selectedCount < receivedDiamonds.length;
                                                                })()}
                                                                onChange={handleSelectAllDiamonds}
                                                                disabled={diamondItems.filter((item: any) =>
                                                                    item?.item_status === 'received' || item?.item_status === 'partially_invoiced'
                                                                ).length === 0}
                                                            />
                                                        </TableCell>
                                                    )}
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057', minWidth: 120 }}>Stock ID</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057', minWidth: 150 }}>Supplier Stock ID</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057' }}>Shape</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057', minWidth: 120 }}>Fancy Color</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057' }}>Clarity</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057', minWidth: 110 }}>Weight (ct)</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057' }}>Cost/Carat</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057', minWidth: 110 }}>Total Price</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057' }}>Status</TableCell>
                                                    {purchaseMemoData?.status !== 'close' && (
                                                        <TableCell sx={{ fontWeight: 600, color: '#495057' }}>Action</TableCell>
                                                    )}
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {diamondItems.map((item: any) => (
                                                    <TableRow
                                                        key={item.id}
                                                        hover
                                                        sx={{
                                                            '&:nth-of-type(odd)': { backgroundColor: '#fafafa' },
                                                            '&:hover': { backgroundColor: '#f0f0f0' }
                                                        }}
                                                    >
                                                        {purchaseMemoData?.status !== 'close' && (
                                                            <TableCell padding="checkbox">
                                                                {item?.item_status === 'returned' ? (
                                                                    <Box sx={{ width: 42, height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '9px' }}>
                                                                        <Box sx={{ width: 18, height: 18, backgroundColor: '#f44336', borderRadius: '3px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '12px', fontWeight: 'bold' }}>
                                                                            R
                                                                        </Box>
                                                                    </Box>
                                                                ) : item?.item_status === 'purchased' ? (
                                                                    <Box sx={{ width: 42, height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '9px' }}>
                                                                        <Box sx={{ width: 18, height: 18, backgroundColor: '#4caf50', borderRadius: '3px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '12px', fontWeight: 'bold' }}>
                                                                            I
                                                                        </Box>
                                                                    </Box>
                                                                ) : (item?.item_status === 'received' || item?.item_status === 'partially_invoiced') ? (
                                                                    <Checkbox
                                                                        checked={selectedItems.some((selected: any) => selected.id === item.id)}
                                                                        onChange={() => handleSelectItem(item)}
                                                                    />
                                                                ) : (
                                                                    <Checkbox disabled checked={false} />
                                                                )}
                                                            </TableCell>
                                                        )}
                                                        <TableCell
                                                            onClick={() => handleCopyCellValue(item?.diamond?.stock_id, `diamond-stock-${item.id}`)}
                                                            sx={{ cursor: item?.diamond?.stock_id ? 'pointer' : 'default' }}
                                                        >
                                                            <Tooltip
                                                                title={item?.diamond?.stock_id ? (copiedCellKey === `diamond-stock-${item.id}` ? 'Copied!' : 'Click to copy') : ''}
                                                                arrow
                                                                disableHoverListener={!item?.diamond?.stock_id}
                                                            >
                                                                <Typography sx={{ color: copiedCellKey === `diamond-stock-${item.id}` ? 'success.main' : 'inherit', transition: 'color 0.15s ease' }}>
                                                                    {item?.diamond?.stock_id || 'N/A'}
                                                                </Typography>
                                                            </Tooltip>
                                                        </TableCell>
                                                        <TableCell>{item?.diamond?.supplier_stock_id || 'N/A'}</TableCell>
                                                        <TableCell>{item?.diamond?.shape_master?.name || 'N/A'}</TableCell>
                                                        <TableCell>{item?.diamond?.color_master?.name || 'N/A'}</TableCell>
                                                        <TableCell>{item?.diamond?.clarity_master?.name || 'N/A'}</TableCell>
                                                        <TableCell>{item?.default_weight || 'N/A'}</TableCell>
                                                        <TableCell>
                                                            {editingItems[item.id] !== undefined ? (
                                                                <TextField
                                                                    type="number"
                                                                    value={editedPrices[item.id] || ''}
                                                                    onChange={(e) => handlePriceChange(item.id, parseFloat(e.target.value))}
                                                                    size="small"
                                                                    inputProps={{ min: 0.01, step: 0.01 }}
                                                                    sx={{ width: '100px' }}
                                                                />
                                                            ) : editingTotalItems[item.id] !== undefined ? (
                                                                <Box>
                                                                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem', mb: 0.5 }}>
                                                                        ${editedPrices[item.id]?.toFixed(2) || 0}
                                                                    </Typography>
                                                                </Box>
                                                            ) : (
                                                                `$${item?.cost_per_carat || 0}`
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            {editingTotalItems[item.id] !== undefined ? (
                                                                <TextField
                                                                    type="number"
                                                                    value={editedTotalPrices[item.id] || ''}
                                                                    onChange={(e) => handleTotalPriceChange(item.id, parseFloat(e.target.value), item)}
                                                                    size="small"
                                                                    inputProps={{ min: 0.01, step: 0.01 }}
                                                                    sx={{ width: '100px' }}
                                                                    label="Total"
                                                                />
                                                            ) : (
                                                                `$${item?.total_cost || 0}`
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            <Chip
                                                                label={item?.item_status?.replace('_', ' ').toUpperCase()}
                                                                color={getStatusColor(item?.item_status)}
                                                                size="small"
                                                            />
                                                        </TableCell>
                                                        {purchaseMemoData?.status !== 'close' && (
                                                            <TableCell>
                                                                {item?.item_status !== 'purchased' && item?.item_status !== 'returned' ? (
                                                                    editingItems[item.id] !== undefined ? (
                                                                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                                                                            <IconButton
                                                                                size="small"
                                                                                color="error"
                                                                                onClick={() => handleCancelEdit(item.id)}
                                                                            >
                                                                                <CloseIcon fontSize="small" />
                                                                            </IconButton>
                                                                        </Box>
                                                                    ) : editingTotalItems[item.id] !== undefined ? (
                                                                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                                                                            <IconButton
                                                                                size="small"
                                                                                color="error"
                                                                                onClick={() => handleCancelTotalEdit(item.id)}
                                                                            >
                                                                                <CloseIcon fontSize="small" />
                                                                            </IconButton>
                                                                        </Box>
                                                                    ) : (
                                                                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                                                                            <Tooltip title="Edit Details">
                                                                                <IconButton
                                                                                    size="small"
                                                                                    color="primary"
                                                                                    onClick={() => handleOpenEditDetails(item)}
                                                                                >
                                                                                    <EditIcon fontSize="small" />
                                                                                </IconButton>
                                                                            </Tooltip>
                                                                            <Tooltip title="Edit Total" arrow>
                                                                                <IconButton
                                                                                    size="small"
                                                                                    color="secondary"
                                                                                    onClick={() => handleEditTotalPrice(item.id, item.total_cost, item)}
                                                                                >
                                                                                    <Icon icon="material-symbols:calculate" fontSize={20} />
                                                                                </IconButton>
                                                                            </Tooltip>
                                                                        </Box>
                                                                    )
                                                                ) : (
                                                                    <Typography variant="body2" color="text.secondary">-</Typography>
                                                                )}
                                                            </TableCell>
                                                        )}
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </Card>
                            )}
                            {packetItems.length > 0 && (
                                <Card sx={{ backgroundColor: 'white', border: '1px solid #e9ecef', mb: 3 }}>
                                    <Box sx={{ p: 3, borderBottom: '1px solid #e9ecef' }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057' }}>
                                                Packets ({packetItems.length})
                                            </Typography>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                {selectedItems.filter((item: any) => item.stock_type === 'packet').length > 0 && (
                                                    <Typography variant="body2" color="primary" sx={{ fontWeight: 500 }}>
                                                        {selectedItems.filter((item: any) => item.stock_type === 'packet').length} selected
                                                    </Typography>
                                                )}
                                            </Box>
                                        </Box>
                                    </Box>
                                    <TableContainer>
                                        <Table>
                                            <TableHead>
                                                <TableRow sx={{ backgroundColor: '#f8f9fa' }}>
                                                    {purchaseMemoData?.status !== 'close' && (
                                                        <TableCell padding="checkbox">
                                                            <Checkbox
                                                                checked={(() => {
                                                                    const receivedPackets = packetItems.filter((item: any) =>
                                                                        item?.item_status === 'received' || item?.item_status === 'partially_invoiced'
                                                                    );
                                                                    const selectedPacketIds = selectedItems.filter((item: any) => item.stock_type === 'packet').map((item: any) => item.id);

                                                                    return receivedPackets.length > 0 && receivedPackets.every((item: any) => selectedPacketIds.includes(item.id));
                                                                })()}
                                                                indeterminate={(() => {
                                                                    const receivedPackets = packetItems.filter((item: any) =>
                                                                        item?.item_status === 'received' || item?.item_status === 'partially_invoiced'
                                                                    );
                                                                    const selectedPacketIds = selectedItems.filter((item: any) => item.stock_type === 'packet').map((item: any) => item.id);
                                                                    const selectedCount = receivedPackets.filter((item: any) => selectedPacketIds.includes(item.id)).length;

                                                                    return selectedCount > 0 && selectedCount < receivedPackets.length;
                                                                })()}
                                                                onChange={handleSelectAllPackets}
                                                                disabled={packetItems.filter((item: any) =>
                                                                    item?.item_status === 'received' || item?.item_status === 'partially_invoiced'
                                                                ).length === 0}
                                                            />
                                                        </TableCell>
                                                    )}
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057', minWidth: 120 }}>Packet ID</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057', minWidth: 150 }}>Supplier Stock ID</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057', minWidth: 300 }}>Description</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057' }}>Quantity</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057', minWidth: 110 }}>Weight</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057', minWidth: 110 }}>Return/Weight</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057', minWidth: 110 }}>Invoice/Weight</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057', minWidth: 110 }}>Open/Weight</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057' }}>Cost/Carat</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057', minWidth: 110 }}>Total Price</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, color: '#495057' }}>Status</TableCell>
                                                    {purchaseMemoData?.status !== 'close' && (
                                                        <TableCell sx={{ fontWeight: 600, color: '#495057' }}>Action</TableCell>
                                                    )}
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {packetItems.map((item: any) => (
                                                    <TableRow
                                                        key={item.id}
                                                        hover
                                                        sx={{
                                                            '&:nth-of-type(odd)': { backgroundColor: '#fafafa' },
                                                            '&:hover': { backgroundColor: '#f0f0f0' }
                                                        }}
                                                    >
                                                        {purchaseMemoData?.status !== 'close' && (
                                                            <TableCell padding="checkbox">
                                                                {item?.item_status === 'returned' ? (
                                                                    <Box sx={{ width: 42, height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '9px' }}>
                                                                        <Box sx={{ width: 18, height: 18, backgroundColor: '#f44336', borderRadius: '3px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '12px', fontWeight: 'bold' }}>
                                                                            R
                                                                        </Box>
                                                                    </Box>
                                                                ) : item?.item_status === 'purchased' ? (
                                                                    <Box sx={{ width: 42, height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '9px' }}>
                                                                        <Box sx={{ width: 18, height: 18, backgroundColor: '#4caf50', borderRadius: '3px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '12px', fontWeight: 'bold' }}>
                                                                            I
                                                                        </Box>
                                                                    </Box>
                                                                ) : (item?.item_status === 'received' || item?.item_status === 'partially_invoiced') ? (
                                                                    <Checkbox
                                                                        checked={selectedItems.some((selected: any) => selected.id === item.id)}
                                                                        onChange={() => handleSelectItem(item)}
                                                                    />
                                                                ) : (
                                                                    <Checkbox disabled checked={false} />
                                                                )}
                                                            </TableCell>
                                                        )}
                                                        <TableCell
                                                            onClick={() => handleCopyCellValue(item?.packet_diamond?.packet_id, `packet-stock-${item.id}`)}
                                                            sx={{ minWidth: 110, cursor: item?.packet_diamond?.packet_id ? 'pointer' : 'default' }}
                                                        >
                                                            <Tooltip
                                                                title={item?.packet_diamond?.packet_id ? (copiedCellKey === `packet-stock-${item.id}` ? 'Copied!' : 'Click to copy') : ''}
                                                                arrow
                                                                disableHoverListener={!item?.packet_diamond?.packet_id}
                                                            >
                                                                <Typography sx={{ color: copiedCellKey === `packet-stock-${item.id}` ? 'success.main' : 'inherit', transition: 'color 0.15s ease' }}>
                                                                    {item?.packet_diamond?.packet_id || 'N/A'}
                                                                </Typography>
                                                            </Tooltip>
                                                        </TableCell>
                                                        <TableCell>{item?.packet_diamond?.supplier_stock_id || 'N/A'}</TableCell>
                                                        <TableCell>
                                                            {editingDescriptions[item.id] ? (
                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                    <TextField
                                                                        value={editedDescriptions[item.id] || ''}
                                                                        onChange={(e) => handleDescriptionInputChange(item.id, e.target.value)}
                                                                        size="small"
                                                                        fullWidth
                                                                        placeholder="Enter description"
                                                                    />
                                                                    <IconButton
                                                                        size="small"
                                                                        color="primary"
                                                                        onClick={() => handleSaveDescription(item.id)}
                                                                    >
                                                                        <CheckIcon fontSize="small" />
                                                                    </IconButton>
                                                                    <IconButton
                                                                        size="small"
                                                                        color="error"
                                                                        onClick={() => handleCancelDescriptionEdit(item.id)}
                                                                    >
                                                                        <CloseIcon fontSize="small" />
                                                                    </IconButton>
                                                                </Box>
                                                            ) : (
                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                    <Tooltip title={generateDescription(item) || 'N/A'}>
                                                                        <Paper
                                                                            elevation={0}
                                                                            sx={{
                                                                                px: 1.5,
                                                                                py: 0.5,
                                                                                backgroundColor: '#f5f5f5',
                                                                                border: '1px solid #e0e0e0',
                                                                                borderRadius: 1,
                                                                                maxWidth: '200px',
                                                                                overflow: 'hidden',
                                                                                textOverflow: 'ellipsis',
                                                                                whiteSpace: 'nowrap'
                                                                            }}
                                                                        >
                                                                            <Typography variant="body2">
                                                                                {generateDescription(item) || 'N/A'}
                                                                            </Typography>
                                                                        </Paper>
                                                                    </Tooltip>
                                                                    <IconButton
                                                                        size="small"
                                                                        color="primary"
                                                                        onClick={() => handleEditDescriptionClick(item.id, item)}
                                                                    >
                                                                        <EditIcon fontSize="small" />
                                                                    </IconButton>
                                                                </Box>
                                                            )}
                                                        </TableCell>
                                                        <TableCell>{item?.default_quantity || 'N/A'}
                                                        </TableCell>

                                                        <TableCell>{item?.default_weight || 'N/A'}</TableCell>

                                                        <TableCell>
                                                            {item?.returned_weight || 'N/A'}
                                                        </TableCell>
                                                        <TableCell>
                                                            {item?.invoiced_weight || 'N/A'}
                                                        </TableCell>
                                                        <TableCell>
                                                            {item?.remaining_weight || 'N/A'}
                                                        </TableCell>
                                                        <TableCell>
                                                            {editingItems[item.id] !== undefined ? (
                                                                <TextField
                                                                    type="number"
                                                                    value={editedPrices[item.id] || ''}
                                                                    onChange={(e) => handlePriceChange(item.id, parseFloat(e.target.value))}
                                                                    size="small"
                                                                    inputProps={{ min: 0.01, step: 0.01 }}
                                                                    sx={{ width: '100px' }}
                                                                />
                                                            ) : editingTotalItems[item.id] !== undefined ? (
                                                                <Box>
                                                                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem', mb: 0.5 }}>
                                                                        ${editedPrices[item.id]?.toFixed(2) || 0}
                                                                    </Typography>
                                                                </Box>
                                                            ) : (
                                                                `$${item?.cost_per_carat || 0}`
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            {editingTotalItems[item.id] !== undefined ? (
                                                                <TextField
                                                                    type="number"
                                                                    value={editedTotalPrices[item.id] || ''}
                                                                    onChange={(e) => handleTotalPriceChange(item.id, parseFloat(e.target.value), item)}
                                                                    size="small"
                                                                    inputProps={{ min: 0.01, step: 0.01 }}
                                                                    sx={{ width: '100px' }}
                                                                    label="Total"
                                                                />
                                                            ) : (
                                                                `$${item?.total_cost || 0}`
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            <Chip
                                                                label={item?.item_status?.replace('_', ' ').toUpperCase()}
                                                                color={getStatusColor(item?.item_status)}
                                                                size="small"
                                                            />
                                                        </TableCell>
                                                        {purchaseMemoData?.status !== 'close' && (
                                                            <TableCell>
                                                                {item?.item_status !== 'purchased' && item?.item_status !== 'returned' ? (
                                                                    editingItems[item.id] !== undefined ? (
                                                                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                                                                            <IconButton
                                                                                size="small"
                                                                                color="error"
                                                                                onClick={() => handleCancelEdit(item.id)}
                                                                            >
                                                                                <CloseIcon fontSize="small" />
                                                                            </IconButton>
                                                                        </Box>
                                                                    ) : editingTotalItems[item.id] !== undefined ? (
                                                                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                                                                            <IconButton
                                                                                size="small"
                                                                                color="error"
                                                                                onClick={() => handleCancelTotalEdit(item.id)}
                                                                            >
                                                                                <CloseIcon fontSize="small" />
                                                                            </IconButton>
                                                                        </Box>
                                                                    ) : (
                                                                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                                                                            <Tooltip title="Edit Details">
                                                                                <IconButton
                                                                                    size="small"
                                                                                    color="primary"
                                                                                    onClick={() => handleOpenEditDetails(item)}
                                                                                >
                                                                                    <EditIcon fontSize="small" />
                                                                                </IconButton>
                                                                            </Tooltip>
                                                                            <Tooltip title="Edit Total" arrow>
                                                                                <IconButton
                                                                                    size="small"
                                                                                    color="secondary"
                                                                                    onClick={() => handleEditTotalPrice(item.id, item.total_cost, item)}
                                                                                >
                                                                                    <Icon icon="material-symbols:calculate" fontSize={20} />
                                                                                </IconButton>
                                                                            </Tooltip>
                                                                        </Box>
                                                                    )
                                                                ) : (
                                                                    <Typography variant="body2" color="text.secondary">-</Typography>
                                                                )}
                                                            </TableCell>
                                                        )}
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </Card>
                            )}
                            {(Object.keys(editingItems).length > 0 || Object.keys(editingTotalItems).length > 0) && (
                                <Box sx={{ p: 3, backgroundColor: '#fff3e0', borderTop: '1px solid #ff9800', borderRadius: 1, mb: 3 }}>
                                    <Alert severity="warning" sx={{ mb: 2, color: '#ff9800', backgroundColor: '#fff3e0' }}>
                                        You have {Object.keys(editingItems).length + Object.keys(editingTotalItems).length} item(s) with unsaved price changes
                                    </Alert>
                                    <Stack direction="row" spacing={2}>
                                        <Button
                                            variant="contained"
                                            color="success"
                                            startIcon={<SaveIcon />}
                                            onClick={handleSubmitPriceUpdate}
                                            disabled={updatePriceLoading}
                                            sx={{ fontWeight: 500 }}
                                        >
                                            {updatePriceLoading ? <span className='loader'></span> : 'Submit Price Updates'}
                                        </Button>
                                    </Stack>
                                </Box>
                            )}
                            {selectedItems.length > 0 && (
                                <Box sx={{ p: 3, backgroundColor: '#f8f9fa', borderTop: '1px solid #e9ecef', borderRadius: 1 }}>
                                    <Alert severity="info" sx={{ mb: 2, color: 'primary.main', backgroundColor: '#efefef', border: '1px solid primary.main' }}>
                                        {selectedItems.length} item(s) selected
                                    </Alert>
                                    <Stack direction="row" spacing={2}>
                                        <Button
                                            variant="contained"
                                            onClick={handleCreateInvoice}
                                            sx={{
                                                backgroundColor: 'primary.main',
                                                '&:hover': { backgroundColor: 'primary.light' },
                                                fontWeight: 500
                                            }}
                                        >
                                            Create Invoice
                                        </Button>
                                        <Button
                                            variant="outlined"
                                            color="error"
                                            onClick={handleReturnMemo}
                                            sx={{ fontWeight: 500 }}
                                        >
                                            Return Memo
                                        </Button>
                                        {(() => {
                                            const hideDeleteButton = diamondItems.length === 1 && packetItems.length === 0;

                                            return !hideDeleteButton ? (
                                                <Button
                                                    variant="contained"
                                                    color="error"
                                                    startIcon={<DeleteIcon />}
                                                    onClick={handleDeleteStock}
                                                    sx={{ fontWeight: 500 }}
                                                >
                                                    Delete Stock
                                                </Button>
                                            ) : null;
                                        })()}
                                    </Stack>
                                </Box>
                            )}
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Card sx={{ mb: 3, backgroundColor: 'white', border: '1px solid #e9ecef' }}>
                                <Box sx={{ p: 3, borderBottom: '1px solid #e9ecef' }}>
                                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057' }}>
                                        Summary
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 3 }}>
                                    <Stack spacing={2}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body2" color="text.secondary">Total Items:</Typography>
                                            <Typography variant="body2" sx={{ fontWeight: 500 }}>{purchaseMemoData?.total_diamond_count || 0}</Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body2" color="text.secondary">Received:</Typography>
                                            <Typography variant="body2" sx={{ fontWeight: 500 }}>{purchaseMemoData?.received_diamond_count || 0}</Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body2" color="text.secondary">Returned:</Typography>
                                            <Typography variant="body2" sx={{ fontWeight: 500 }}>{purchaseMemoData?.returned_diamond_count || 0}</Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body2" color="text.secondary">Invoiced:</Typography>
                                            <Typography variant="body2" sx={{ fontWeight: 500 }}>{purchaseMemoData?.invoiced_diamond_count || 0}</Typography>
                                        </Box>
                                        <Divider sx={{ borderColor: '#e9ecef' }} />
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body1" sx={{ fontWeight: 600 }}>Total Value:</Typography>
                                            <Typography variant="body1" sx={{ fontWeight: 600, color: 'primary.main' }}>
                                                $ {purchaseMemoData?.total_purchase_value || 0}
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </Box>
                            </Card>
                            <Card sx={{ backgroundColor: 'white', border: '1px solid #e9ecef' }}>
                                <Box sx={{ p: 3, borderBottom: '1px solid #e9ecef' }}>
                                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057' }}>
                                        Recent Activity
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 3 }}>
                                    <Stack spacing={2}>
                                        {purchaseMemoData?.history?.slice(0, 3).map((historyItem: any) => (
                                            <Box key={historyItem.id} sx={{ p: 2, backgroundColor: '#f8f9fa', borderRadius: 1 }}>
                                                <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>
                                                    {historyItem.action_type?.replace('_', ' ').toUpperCase()}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {historyItem.user?.first_name} {historyItem.user?.last_name} • {formatDate(historyItem.created_at)}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                                    {historyItem.description}
                                                </Typography>
                                            </Box>
                                        ))}
                                    </Stack>
                                </Box>
                            </Card>
                        </Grid>
                    </Grid>
                </Box>
            </Card>
            <Dialog
                open={returnDialogOpen}
                onClose={handleReturnDialogClose}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle sx={{ fontWeight: 600, color: '#495057' }}>
                    Return Memo Items
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2 }}>
                        <Alert severity="info" sx={{ mb: 3, color: 'primary.main', backgroundColor: '#efefef' }}>
                            You are returning {selectedItems.length} item(s)
                        </Alert>

                        {selectedItems.filter((item: any) => item.stock_type === 'packet').length > 0 && (
                            <Box sx={{ mb: 3, p: 2, backgroundColor: '#f8f9fa', borderRadius: 1 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2, color: '#495057' }}>
                                    Packet Return Details
                                </Typography>
                                {selectedItems.filter((item: any) => item.stock_type === 'packet').map((item: any) => (
                                    <Box key={item.id} sx={{ mb: 2, p: 2, backgroundColor: 'white', borderRadius: 1, border: '1px solid #e9ecef' }}>
                                        <Typography variant="body2" sx={{ fontWeight: 600, mb: 4, color: '#2c3e50' }}>
                                            {item.packet_diamond?.packet_id} (Remaining: {item.remaining_quantity} pcs, {item.remaining_weight} ct)
                                        </Typography>
                                        <Grid container spacing={2}>
                                            <Grid item xs={6}>
                                                <TextField
                                                    label="Returned Quantity"
                                                    type="number"
                                                    value={packetReturnDetails[item.id]?.quantity || ''}
                                                    onChange={(e) => handlePacketReturnDetailChange(item.id, 'quantity', Number(e.target.value))}
                                                    fullWidth
                                                    size="small"
                                                    inputProps={{ min: 1, max: item.remaining_quantity }}
                                                    required
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            backgroundColor: 'white'
                                                        }
                                                    }}
                                                />
                                            </Grid>
                                            <Grid item xs={6}>
                                                <TextField
                                                    label="Returned Weight (ct)"
                                                    type="number"
                                                    value={packetReturnDetails[item.id]?.weight || ''}
                                                    onChange={(e) => handlePacketReturnDetailChange(item.id, 'weight', Number(e.target.value))}
                                                    fullWidth
                                                    size="small"
                                                    inputProps={{ min: 0.01, max: item.remaining_weight, step: 0.01 }}
                                                    required
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            backgroundColor: 'white'
                                                        }
                                                    }}
                                                />
                                            </Grid>
                                        </Grid>
                                    </Box>
                                ))}
                            </Box>
                        )}
                        {selectedItems.filter((item: any) => item.stock_type === 'diamond').length > 0 && (
                            <Box sx={{ mb: 3, p: 2, backgroundColor: '#f8f9fa', borderRadius: 1 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2, color: '#495057' }}>
                                    Diamond Returns ({selectedItems.filter((item: any) => item.stock_type === 'diamond').length})
                                </Typography>
                                <Box sx={{ maxHeight: 150, overflow: 'auto' }}>
                                    {selectedItems.filter((item: any) => item.stock_type === 'diamond').map((item: any) => (
                                        <Box key={item.id} sx={{ mb: 1, p: 1.5, backgroundColor: 'white', borderRadius: 1, border: '1px solid #e9ecef' }}>
                                            <Typography variant="body2">
                                                <strong>{item.diamond?.stock_id}</strong> - {item.diamond?.weight} ct
                                            </Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </Box>
                        )}
                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <TextField
                                    label="Return Date"
                                    type="date"
                                    value={returnFormData.returnDate}
                                    onChange={(e) => handleReturnFormChange('returnDate', e.target.value)}
                                    fullWidth
                                    required
                                    size="small"
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{ min: memoCreatedMinDate || undefined }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: 'white'
                                        }
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    label="Reason for Return (Optional)"
                                    multiline
                                    rows={3}
                                    value={returnFormData.reason}
                                    onChange={(e) => handleReturnFormChange('reason', e.target.value)}
                                    fullWidth
                                    placeholder="Optional: provide the reason for returning these items..."
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: 'white'
                                        }
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    label="Additional Notes"
                                    multiline
                                    rows={3}
                                    value={returnFormData.notes}
                                    onChange={(e) => handleReturnFormChange('notes', e.target.value)}
                                    fullWidth
                                    placeholder="Any additional notes or comments..."
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: 'white'
                                        }
                                    }}
                                />
                            </Grid>
                        </Grid>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3, borderTop: '1px solid #e9ecef' }}>
                    <Button
                        onClick={handleReturnDialogClose}
                        variant="outlined"
                        sx={{ fontWeight: 500 }}
                        disabled={returnLoading}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleReturnSubmit}
                        variant="contained"
                        color="error"
                        disabled={returnLoading}
                        sx={{
                            fontWeight: 500,
                            ml: 2
                        }}
                    >
                        {returnLoading ? <span className='loader'></span> : 'Return Memo'}
                    </Button>
                </DialogActions>
            </Dialog>
            <Dialog
                open={cancelDialogOpen}
                onClose={handleCancelDialogClose}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle sx={{ fontWeight: 600, color: '#495057' }}>
                    Cancel Purchase Memo
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2 }}>
                        <Alert severity="warning" sx={{ mb: 5, color: '#ff9800', backgroundColor: '#fff3e0' }}>
                            Are you sure you want to cancel this purchase memo ? This action cannot be undone.
                        </Alert>
                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <TextField
                                    label="Reason for Cancellation"
                                    multiline
                                    rows={3}
                                    value={cancelFormData.reason}
                                    onChange={(e) => handleCancelFormChange('reason', e.target.value)}
                                    fullWidth
                                    required
                                    placeholder="Please provide the reason for cancelling this memo..."
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: 'white'
                                        }
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    label="Additional Notes"
                                    multiline
                                    rows={3}
                                    value={cancelFormData.notes}
                                    onChange={(e) => handleCancelFormChange('notes', e.target.value)}
                                    fullWidth
                                    placeholder="Any additional notes or comments..."
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: 'white'
                                        }
                                    }}
                                />
                            </Grid>
                        </Grid>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3, borderTop: '1px solid #e9ecef' }}>
                    <Button
                        onClick={handleCancelDialogClose}
                        variant="outlined"
                        sx={{ fontWeight: 500 }}
                        disabled={cancelLoading}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleCancelSubmit}
                        variant="contained"
                        color="error"
                        disabled={cancelLoading}
                        sx={{
                            fontWeight: 500,
                            ml: 2
                        }}
                    >
                        {cancelLoading ? <span className='loader'></span> : 'Cancel Memo'}
                    </Button>
                </DialogActions>
            </Dialog>

            <AddStockDialog
                open={dialogOpen}
                type={dialogType}
                editingData={editingData}
                onClose={handleDialogClose}
                onSubmit={handleStockSubmit}
                masterData={masterData}
                loading={addStockLoading}
            />

            <AddStockDialog
                open={editDetailsDialogOpen}
                type={editDetailsType}
                editingData={editDetailsData}
                onClose={() => { setEditDetailsDialogOpen(false); setEditDetailsItem(null); setEditDetailsData(null); setEditDetailsStockStatus(undefined); }}
                onSubmit={handleEditDetailsSubmit}
                masterData={masterData}
                loading={editDetailsLoading}
                popupLabel="Edit One"
                stockStatus={editDetailsStockStatus}
            />

            <Dialog open={exportDialogOpen} onClose={() => setExportDialogOpen(false)} maxWidth="xs" fullWidth>
                <DialogTitle>Export Data</DialogTitle>
                <DialogContent>
                    <FormControl component="fieldset" sx={{ mt: 2 }}>
                        <FormLabel component="legend">Select data type to export</FormLabel>
                        <RadioGroup value={exportType} onChange={(e) => setExportType(e.target.value as 'diamond' | 'packet')}>
                            <FormControlLabel value="diamond" control={<Radio />} label="Diamond" />
                            <FormControlLabel value="packet" control={<Radio />} label="Packet" />
                        </RadioGroup>
                    </FormControl>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setExportDialogOpen(false)} color="secondary">Cancel</Button>
                    <Button onClick={handleExportData} variant="contained" startIcon={<DownloadIcon />}>Download</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={templateDialogOpen} onClose={() => setTemplateDialogOpen(false)} maxWidth="xs" fullWidth>
                <DialogTitle>Download Template</DialogTitle>
                <DialogContent>
                    <FormControl component="fieldset" sx={{ mt: 2 }}>
                        <FormLabel component="legend">Select template type</FormLabel>
                        <RadioGroup value={templateType} onChange={(e) => setTemplateType(e.target.value as 'diamond' | 'packet')}>
                            <FormControlLabel value="diamond" control={<Radio />} label="Diamond" />
                            <FormControlLabel value="packet" control={<Radio />} label="Packet" />
                        </RadioGroup>
                    </FormControl>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setTemplateDialogOpen(false)} color="secondary">Cancel</Button>
                    <Button onClick={handleDownloadTemplate} variant="contained" startIcon={<DownloadIcon />}>Download</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={importDialogOpen} onClose={() => { setImportDialogOpen(false); setImportFile(null); }} maxWidth="xs" fullWidth>
                <DialogTitle>Import Data</DialogTitle>
                <DialogContent>
                    <FormControl component="fieldset" sx={{ mt: 2, mb: 3 }}>
                        <FormLabel component="legend">Select data type to import</FormLabel>
                        <RadioGroup value={importType} onChange={(e) => setImportType(e.target.value as 'diamond' | 'packet')}>
                            <FormControlLabel value="diamond" control={<Radio />} label="Diamond" />
                            <FormControlLabel value="packet" control={<Radio />} label="Packet" />
                        </RadioGroup>
                    </FormControl>
                    <Box sx={{ mt: 2 }}>
                        <input
                            accept=".xlsx,.xls"
                            style={{ display: 'none' }}
                            id="memo-detail-import-file"
                            type="file"
                            onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                        />
                        <label htmlFor="memo-detail-import-file">
                            <Button variant="outlined" component="span" fullWidth>
                                {importFile ? importFile.name : 'Choose Excel File'}
                            </Button>
                        </label>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => { setImportDialogOpen(false); setImportFile(null); }} color="secondary">Cancel</Button>
                    <Button onClick={handleImportData} variant="contained" startIcon={<UploadIcon />} disabled={!importFile}>Upload</Button>
                </DialogActions>
            </Dialog>

            <Dialog
                open={deleteDialogOpen}
                onClose={handleDeleteDialogClose}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle sx={{ fontWeight: 600, color: '#495057' }}>
                    Delete Stock Items
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2 }}>
                        <Alert severity="warning" sx={{ mb: 3, color: '#ff9800', backgroundColor: '#fff3e0' }}>
                            You are about to delete {selectedItems.length} item(s). This action cannot be undone.
                        </Alert>

                        {selectedItems.filter((item: any) => item.stock_type === 'packet').length > 0 && (
                            <Box sx={{ mb: 3, p: 2, backgroundColor: '#f8f9fa', borderRadius: 1 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2, color: '#495057' }}>
                                    Packet Delete Details
                                </Typography>
                                {selectedItems.filter((item: any) => item.stock_type === 'packet').map((item: any) => (
                                    <Box key={item.id} sx={{ mb: 2, p: 2, backgroundColor: 'white', borderRadius: 1, border: '1px solid #e9ecef' }}>
                                        <Typography variant="body2" sx={{ fontWeight: 600, mb: 4, color: '#2c3e50' }}>
                                            {item.packet_diamond?.packet_id} (Remaining: {item.remaining_quantity} pcs, {item.remaining_weight} ct)
                                        </Typography>
                                        <Grid container spacing={2}>
                                            <Grid item xs={6}>
                                                <TextField
                                                    label="Removed Quantity"
                                                    type="number"
                                                    value={packetDeleteDetails[item.id]?.quantity || ''}
                                                    onChange={(e) => handlePacketDeleteDetailChange(item.id, 'quantity', Number(e.target.value))}
                                                    fullWidth
                                                    size="small"
                                                    inputProps={{ min: 1, max: item.remaining_quantity }}
                                                    required
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            backgroundColor: 'white'
                                                        }
                                                    }}
                                                />
                                            </Grid>
                                            <Grid item xs={6}>
                                                <TextField
                                                    label="Remove Weight (ct)"
                                                    type="number"
                                                    value={packetDeleteDetails[item.id]?.weight || ''}
                                                    onChange={(e) => handlePacketDeleteDetailChange(item.id, 'weight', Number(e.target.value))}
                                                    fullWidth
                                                    size="small"
                                                    inputProps={{ min: 0.01, max: item.remaining_weight, step: 0.01 }}
                                                    required
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            backgroundColor: 'white'
                                                        }
                                                    }}
                                                />
                                            </Grid>
                                        </Grid>
                                    </Box>
                                ))}
                            </Box>
                        )}
                        {selectedItems.filter((item: any) => item.stock_type === 'diamond').length > 0 && (
                            <Box sx={{ mb: 3, p: 2, backgroundColor: '#f8f9fa', borderRadius: 1 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2, color: '#495057' }}>
                                    Diamond Deletions ({selectedItems.filter((item: any) => item.stock_type === 'diamond').length})
                                </Typography>
                                <Box sx={{ maxHeight: 150, overflow: 'auto' }}>
                                    {selectedItems.filter((item: any) => item.stock_type === 'diamond').map((item: any) => (
                                        <Box key={item.id} sx={{ mb: 1, p: 1.5, backgroundColor: 'white', borderRadius: 1, border: '1px solid #e9ecef' }}>
                                            <Typography variant="body2">
                                                <strong>{item.diamond?.stock_id}</strong> - {item.diamond?.weight} ct
                                            </Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </Box>
                        )}
                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <TextField
                                    label="Reason for Deletion"
                                    multiline
                                    rows={3}
                                    value={deleteReason}
                                    onChange={(e) => setDeleteReason(e.target.value)}
                                    fullWidth
                                    required
                                    placeholder="Please provide the reason for deleting these items..."
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: 'white'
                                        }
                                    }}
                                />
                            </Grid>
                        </Grid>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3, borderTop: '1px solid #e9ecef' }}>
                    <Button
                        onClick={handleDeleteDialogClose}
                        variant="outlined"
                        sx={{ fontWeight: 500 }}
                        disabled={deleteLoading}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDeleteSubmit}
                        variant="contained"
                        color="error"
                        startIcon={<DeleteIcon />}
                        disabled={deleteLoading}
                        sx={{
                            fontWeight: 500,
                            ml: 2
                        }}
                    >
                        {deleteLoading ? <span className='loader'></span> : 'Delete Stock'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    )
}

export default PurchaseMemoDetail
