/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import toast from 'react-hot-toast';
import moment from "moment";
import {
    Box,
    Card,
    Grid,
    Typography,
    Chip,
    Divider,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Button,
    Stack,
    Checkbox,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    IconButton,
    Alert,
    Tooltip,
    Paper,
    RadioGroup,
    FormControlLabel,
    Radio,
    FormControl,
    FormLabel
} from '@mui/material';
import { Download, Receipt, Payment } from '@mui/icons-material';
import DownloadIcon from '@mui/icons-material/Download';
import UploadIcon from '@mui/icons-material/Upload';
import DescriptionIcon from '@mui/icons-material/Description';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import { Icon } from '@iconify/react';
import * as XLSX from 'sheetjs-style';
import { DEFAULT_STATUS_CODE_SUCCESS } from 'src/AppConstants';
import {
    GET_PURCHASE_INVOICE_DETAILS,
    ADD_PURCHASE_INVOICE_PAYMENT,
    POST_PURCHASE_INVOICE_ADD_STOCK,
    POST_PURCHASE_INVOICE_DELETE_STOCK,
    POST_PURCHASE_INVOICE_UPDATE_PRICE,
    GET_All_MASTER_FILTER,
    POST_PURCHASE_INVOICE_RETURN,
    UPDATE_PURCHASE_INVOICE_DESCRIPTION,
    GET_PURCHASE_MEMO
} from 'src/services/AdminServices';
import DoPaymentDialog from 'src/customComponents/DoPaymentDialog';
import AddStockDialog from 'src/customComponents/AddStockDialog';
import AddStockFromOldMemoDialog from './AddStockFromOldMemoDialog';
import BackArrow from 'src/customComponents/components/back-arrow';

const PurchaseInvoiceDetail = () => {

    // ---- State Variables ---- //
    const [invoiceData, setInvoiceData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [selectedItems, setSelectedItems] = useState<any>([]);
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
    const [editingTotalItems, setEditingTotalItems] = useState<Record<string, number>>({});
    const [editedTotals, setEditedTotals] = useState<Record<string, number>>({});
    const [returnDialogOpen, setReturnDialogOpen] = useState(false);
    const [returnStockData, setReturnStockData] = useState<any[]>([]);
    const [returnLoading, setReturnLoading] = useState(false);
    const [returnDate, setReturnDate] = useState('');
    const [returnReason, setReturnReason] = useState('');
    const [returnNotes, setReturnNotes] = useState('');
    const [editingDescriptions, setEditingDescriptions] = useState<Record<string, boolean>>({});
    const [editedDescriptions, setEditedDescriptions] = useState<Record<string, string>>({});
    const [oldMemoDialogOpen, setOldMemoDialogOpen] = useState(false);
    const [supplierMemoList, setSupplierMemoList] = useState<any[]>([]);
    const [hasActiveMemos, setHasActiveMemos] = useState(false);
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

    // ---- Constants ---- //
    const router = useRouter();
    const { id }: any = router.query;
    const path = process.env.NEXT_PUBLIC_IMG_ENDPOINT;
    const diamondItems = invoiceData?.invoice_items?.filter((item: any) => item.stock_type === 'diamond') || [];
    const packetItems = invoiceData?.invoice_items?.filter((item: any) => item.stock_type === 'packet') || [];
    const invoiceCreatedMinDate = (() => {
        const sourceDate = invoiceData?.created_at || invoiceData?.purchase_date;
        if (!sourceDate) return '';
        const parsedDate = moment(sourceDate);

        return parsedDate.isValid() ? parsedDate.format('YYYY-MM-DD') : '';
    })();

    useEffect(() => {
        if (!copiedCellKey) return;

        const timer = window.setTimeout(() => {
            setCopiedCellKey(null);
        }, 1200);

        return () => window.clearTimeout(timer);
    }, [copiedCellKey]);

    // ---- Function ---- //
    const getInvoiceDetailsApi = async () => {
        try {
            setLoading(true);
            const data = await GET_PURCHASE_INVOICE_DETAILS(id);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                setInvoiceData(data?.data);
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        } finally {
            setLoading(false);
        }
    };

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

    const getSupplierMemoList = async (supplierId: any, companyId: any) => {
        try {
            const payload = {
                per_page_rows: 1000,
                current_page: 1,
                search_text: '',
            };
            const data = await GET_PURCHASE_MEMO(payload, supplierId, companyId);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                const memos = data?.data?.result || [];
                const activeMemos = memos.filter((memo: any) => {
                    if (memo.status !== 'open') return false;
                    const hasAvailableItems = memo.memo_items?.some((item: any) =>
                        item.item_status === 'received'
                    );

                    return hasAvailableItems;
                });
                setSupplierMemoList(activeMemos);
                setHasActiveMemos(activeMemos.length > 0);
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        }
    };

    const handleSelectItem = (item: any) => {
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
        const selectedDiamondIds = selectedItems.filter((item: any) => item.stock_type === 'diamond').map((item: any) => item.id);
        if (diamondItems.length > 0 && diamondItems.every((item: any) => selectedDiamondIds.includes(item.id))) {
            setSelectedItems(selectedItems.filter((item: any) => item.stock_type !== 'diamond'));
        } else {
            const newSelected = [...selectedItems.filter((item: any) => item.stock_type !== 'diamond'), ...diamondItems];
            setSelectedItems(newSelected);
        }
    };

    const handleSelectAllPackets = () => {
        const selectedPacketIds = selectedItems.filter((item: any) => item.stock_type === 'packet').map((item: any) => item.id);
        if (packetItems.length > 0 && packetItems.every((item: any) => selectedPacketIds.includes(item.id))) {
            setSelectedItems(selectedItems.filter((item: any) => item.stock_type !== 'packet'));
        } else {
            const newSelected = [...selectedItems.filter((item: any) => item.stock_type !== 'packet'), ...packetItems];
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

    const handleStockSubmit = async (data: any) => {
        setAddStockLoading(true);
        try {
            const payload = dialogType === 'diamond' ? {
                diamonds: [{
                    supplier_stock_id: data.supplier_stock_id,
                    color_intensity: data.intensity || "",
                    lab: data.lab || "",
                    report: data.report,
                    weight: parseFloat(data.weight),
                    shape: parseInt(data.shape),
                    color: parseInt(data.color),
                    clarity: data.clarity ? parseInt(data.clarity) : null,
                    cost_per_carat: parseFloat(data.cost_per_carat),
                    quantity: data.quantity || 1,
                    rate: data.rate ? parseFloat(data.rate) : null,
                    notes: data.notes || ""
                }]
            } : {
                packet_diamonds: [{
                    supplier_stock_id: data.supplier_stock_id,
                    quantity: parseInt(data.quantity) || 0,
                    weight: parseFloat(data.weight),
                    shape: parseInt(data.shape),
                    color: parseInt(data.color),
                    clarity: parseInt(data.clarity),
                    cost_per_carat: parseFloat(data.cost_per_carat),
                    rate: data.rate ? parseFloat(data.rate) : null,
                    notes: data.notes || "",
                    ...(data.measurement && (() => {
                        const [measurementLength, measurementWidth, measurementDepth] = data.measurement
                            .split(/\s*[xX]\s*/)
                            .map((v: string) => v.trim());

                        return {
                            measurement_length: measurementLength,
                            measurement_width: measurementWidth,
                            measurement_depth: measurementDepth
                        };
                    })())
                }]
            };
            const result = await POST_PURCHASE_INVOICE_ADD_STOCK(id, payload);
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

    const handleOpenOldMemoDialog = () => {
        setOldMemoDialogOpen(true);
    };

    const handleCloseOldMemoDialog = () => {
        setOldMemoDialogOpen(false);
    };

    const handleExportData = () => {
        const items = invoiceData?.invoice_items || [];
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
                'Weight (Carat)': item?.diamond?.weight || '',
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
                'Weight (Carat)': item?.packet_diamond?.weight || '',
                'Measurement': item?.packet_diamond?.measurement || '',
                'Cost Per Carat': item?.cost_per_carat || '',
                'Rate': item?.packet_diamond?.rate || '',
                'Notes': item?.packet_diamond?.notes || '',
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
                            errors.push(`Row ${index + 2}: Either FancyColor or Color is required`);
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
                    const result = await POST_PURCHASE_INVOICE_ADD_STOCK(id, payload);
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
                    const result = await POST_PURCHASE_INVOICE_ADD_STOCK(id, payload);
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

    const handleDeleteStock = () => {
        if (selectedItems.length === 0) {
            toast.error('Please select at least one item');

            return;
        }
        const initialPacketDetails: Record<string, { quantity: number; weight: number }> = {};
        selectedItems.forEach((item: any) => {
            if (item.stock_type === 'packet') {
                initialPacketDetails[item.id] = {
                    quantity: item.quantity || 0,
                    weight: item.packet_diamond?.remain_weight || 0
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
            if (details.quantity > packet.quantity) {
                toast.error(`Delete quantity cannot exceed available quantity (${packet.quantity}) for packet ${packet.packet_diamond?.packet_id}`);

                return;
            }
            if (details.weight > packet.weight) {
                toast.error(`Delete weight cannot exceed available weight (${packet.weight}) for packet ${packet.packet_diamond?.packet_id}`);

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
            const data = await POST_PURCHASE_INVOICE_DELETE_STOCK(id, payload);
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

    const handleEditTotal = (itemId: string, item: any) => {
        const currentTotal = item.total_cost;
        setEditingTotalItems(prev => ({ ...prev, [itemId]: currentTotal }));
        setEditedTotals(prev => ({ ...prev, [itemId]: currentTotal }));
        let costPerCarat = 0;
        if (item.stock_type === 'diamond') {
            const weight = item?.diamond?.weight || 0;
            if (weight > 0) {
                costPerCarat = currentTotal / weight;
            }
        } else if (item.stock_type === 'packet') {
            const remainWeight = item?.packet_diamond?.remain_weight || 0;
            const weight = remainWeight > 0 ? remainWeight : (item?.weight || 0);
            if (weight > 0) {
                costPerCarat = currentTotal / weight;
            }
        }
        setEditedPrices(prev => ({ ...prev, [itemId]: costPerCarat }));
    };

    const handleCancelEditTotal = (itemId: string) => {
        setEditingTotalItems(prev => {
            const newState = { ...prev };
            delete newState[itemId];

            return newState;
        });
        setEditedTotals(prev => {
            const newState = { ...prev };
            delete newState[itemId];

            return newState;
        });
    };

    const handleTotalChange = (itemId: string, newTotal: number, item: any) => {
        setEditedTotals(prev => ({ ...prev, [itemId]: newTotal }));
        let costPerCarat = 0;
        if (item.stock_type === 'diamond') {
            const weight = item?.diamond?.weight || 0;
            if (weight > 0) {
                costPerCarat = newTotal / weight;
            }
        } else if (item.stock_type === 'packet') {
            const remainWeight = item?.packet_diamond?.remain_weight || 0;
            const weight = remainWeight > 0 ? remainWeight : (item?.weight || 0);
            if (weight > 0) {
                costPerCarat = newTotal / weight;
            }
        }
        setEditedPrices(prev => ({ ...prev, [itemId]: costPerCarat }));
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
            await UPDATE_PURCHASE_INVOICE_DESCRIPTION(itemId, payload);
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
                w_color: item?.diamond?.w_color_master?.id
                    ? String(item.diamond.w_color_master.id)
                    : (item?.diamond?.w_color ? String(item.diamond.w_color) : ''),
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
                w_color: item?.packet_diamond?.w_color_master?.id
                    ? String(item.packet_diamond.w_color_master.id)
                    : (item?.packet_diamond?.w_color ? String(item.packet_diamond.w_color) : ''),
                clarity: item?.packet_diamond?.clarity_master?.id ? String(item.packet_diamond.clarity_master.id) : '',
                quantity: item?.quantity || item?.packet_diamond?.quantity || null,
                weight: item?.weight || item?.packet_diamond?.weight || 0,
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
            const result = await POST_PURCHASE_INVOICE_UPDATE_PRICE(id, payload);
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
            const data = await POST_PURCHASE_INVOICE_UPDATE_PRICE(id, payload);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                setEditingItems({});
                setEditedPrices({});
                setEditingTotalItems({});
                setEditedTotals({});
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

    const handleReturnClick = () => {
        if (selectedItems.length === 0) {
            toast.error('Please select at least one item to return');

            return;
        }
        const hasPacketStock = selectedItems.some((item: any) => item.stock_type === 'packet');
        if (hasPacketStock) {
            const initialReturnData = selectedItems.map((item: any) => ({
                ...item,
                return_quantity: item.quantity || 0,
                return_weight: item.stock_type === 'packet' ? (item.remaining_weight || item.weight || 0) : (item.weight || 0)
            }));
            setReturnStockData(initialReturnData);
        } else {
            const initialReturnData = selectedItems.map((item: any) => ({
                ...item,
                return_quantity: item.quantity,
                return_weight: item.weight
            }));
            setReturnStockData(initialReturnData);
        }
        setReturnDate(moment().format('YYYY-MM-DD'));
        setReturnReason('');
        setReturnNotes('');
        setReturnDialogOpen(true);
    };

    const handleReturnDialogClose = () => {
        setReturnDialogOpen(false);
        setReturnStockData([]);
        setReturnDate('');
        setReturnReason('');
        setReturnNotes('');
    };

    const handleReturnFieldChange = (itemId: number, field: 'return_quantity' | 'return_weight', value: string) => {
        setReturnStockData((prevData) =>
            prevData.map((item) =>
                item.id === itemId ? { ...item, [field]: parseFloat(value) || 0 } : item
            )
        );
    };

    const handleReturnSubmit = async () => {
        if (!returnDate) {
            toast.error('Please select a return date');

            return;
        }
        if (invoiceCreatedMinDate && returnDate < invoiceCreatedMinDate) {
            toast.error(`Return date cannot be earlier than invoice created date (${moment(invoiceCreatedMinDate).format('DD MMM YYYY')})`);

            return;
        }
        const trimmedReturnReason = returnReason.trim();
        const hasInvalidData = returnStockData.some((item: any) => {
            if (item.stock_type === 'packet') {
                const returnQty = Number(item.return_quantity);
                const returnWeight = Number(item.return_weight);
                const originalQty = Number(item.quantity);
                const originalWeight = Number(item.weight);
                if (returnQty > originalQty) {
                    toast.error(`Quantity for item ${item.packet_diamond?.packet_id || item.diamond?.stock_id} cannot exceed ${originalQty}`);

                    return true;
                }
                if (returnWeight > originalWeight) {
                    toast.error(`Weight for item ${item.packet_diamond?.packet_id || item.diamond?.stock_id} cannot exceed ${originalWeight}`);

                    return true;
                }
                if (returnWeight <= 0) {
                    toast.error(`Weight for item ${item.packet_diamond?.packet_id || item.diamond?.stock_id} must be greater than 0`);

                    return true;
                }
            }

            return false;
        });
        if (hasInvalidData) {
            return;
        }
        const item_returns = returnStockData.map((item: any) => {
            const base: any = {
                item_id: item.id
            };

            if (item.stock_type === 'packet') {
                base.quantity = item.return_quantity;
                base.weight = item.return_weight;
            }

            return base;
        });
        const payload = {
            item_returns,
            return_date: returnDate,
            reason: trimmedReturnReason,
            notes: returnNotes
        };
        setReturnLoading(true);
        try {
            const data = await POST_PURCHASE_INVOICE_RETURN(id, payload);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                handleReturnDialogClose();
                setSelectedItems([]);
                getInvoiceDetailsApi();
                toast.success('Items returned successfully');
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || 'Failed to return items');
        } finally {
            setReturnLoading(false);
        }
    };

    const formatDate = (dateString: string) => {
        return moment(dateString).format('DD MMM YYYY');
    };

    const formatDateTime = (dateString: string) => {
        return moment(dateString).format('DD MMM YYYY, hh:mm A');
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return 'primary';
            case 'partially_paid': return 'warning';
            case 'fully_paid': return 'success';
            case 'overdue': return 'error';
            case 'cancelled': return 'error';
            default: return 'primary';
        }
    };

    const getItemStatusColor = (status: string) => {
        switch (status) {
            case 'received': return 'success';
            case 'returned': return 'error';
            case 'invoiced': return 'info';
            default: return 'primary';
        }
    };

    const getPaymentStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return 'success';
            case 'pending': return 'warning';
            case 'failed': return 'error';
            default: return 'primary';
        }
    };

    const handleDoPayment = () => {
        setPaymentDialogOpen(true);
    };

    const handlePaymentDialogClose = () => {
        if (!paymentLoading) {
            setPaymentDialogOpen(false);
        }
    };

    const handlePaymentSubmit = async (formData: any) => {
        const payload: any = {
            "payment_amount": formData?.payment_amount,
            "payment_date": formData?.payment_date,
            "payment_method": formData?.payment_method,
            "payment_reference": formData?.payment_reference,
            "bank_details": formData?.bank_details,
            "notes": formData?.notes,
            "payment_proof": formData?.payment_proof
        };
        try {
            setPaymentLoading(true);
            const data = await ADD_PURCHASE_INVOICE_PAYMENT(id, payload);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                handlePaymentDialogClose();
                getInvoiceDetailsApi();
                toast.success('Payment added successfully');
            } else {
                toast.error(data?.message || 'Failed to add payment');
            }
        } catch (e: any) {
            toast.error(e?.data?.message || 'Failed to add payment');
        } finally {
            setPaymentLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            getInvoiceDetailsApi();
        }
        getAllMasterDataApi();
    }, [id]);

    useEffect(() => {
        if (invoiceData?.supplier?.id && invoiceData?.company?.id) {
            getSupplierMemoList(invoiceData.supplier.id, invoiceData.company.id);
        }
    }, [invoiceData?.supplier?.id, invoiceData?.company?.id, oldMemoDialogOpen]);

    if (loading) {
        return (
            <Box sx={{ backgroundColor: '#f8f9fa', minHeight: '100vh', p: 3, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <Typography>Loading...</Typography>
            </Box>
        );
    }

    if (!invoiceData) {
        return (
            <Box sx={{ backgroundColor: '#f8f9fa', minHeight: '100vh', p: 3, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <Typography>Invoice not found</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ backgroundColor: '#f8f9fa', minHeight: '100vh', p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <BackArrow size='md' />
                <h2 style={{ marginTop: 10, marginBottom: 10 }}>Back</h2>
            </Box>            <Card sx={{ backgroundColor: 'white', borderRadius: 1, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                <Box sx={{ p: 4, borderBottom: '1px solid #e9ecef' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
                        <Box>
                            <Typography variant="h4" sx={{ fontWeight: 700, color: '#2c3e50', mb: 1 }}>
                                PURCHASE INVOICE
                            </Typography>
                            <Typography variant="h6" sx={{ color: '#495057', fontWeight: 600 }}>
                                {invoiceData.invoice_number}
                            </Typography>
                        </Box>
                        <Box sx={{ textAlign: 'right', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                            <Chip
                                label={invoiceData.status?.replace('_', ' ').toUpperCase()}
                                color={getStatusColor(invoiceData.status)}
                                sx={{ fontWeight: 600, fontSize: '0.875rem', mr: 2 }}
                            />
                            {invoiceData.remaining_amount > 0 && (
                                <Button
                                    variant="contained"
                                    color="primary"
                                    startIcon={<Payment />}
                                    onClick={handleDoPayment}
                                    sx={{
                                        textTransform: 'none',
                                        fontWeight: 500,
                                        mr: 2
                                    }}
                                >
                                    Do Payment
                                </Button>
                            )}
                            <Box>
                                {invoiceData.invoice_attachment && (
                                    <Button
                                        component="a"
                                        href={`${path}${invoiceData.invoice_attachment}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        sx={{ textTransform: 'none' }}
                                        startIcon={<Download />}
                                        variant="outlined"
                                    >
                                        Download
                                    </Button>
                                )}
                            </Box>
                        </Box>
                    </Box>
                    <Grid container spacing={4}>
                        <Grid item xs={12} md={6}>
                            <Box sx={{ p: 3, backgroundColor: '#f8f9fa', borderRadius: 1, border: '1px solid #e9ecef' }}>
                                <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057', mb: 2 }}>
                                    Supplier Information
                                </Typography>
                                <Box sx={{ mb: 2 }}>
                                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                                        Supplier Name
                                    </Typography>
                                    <Typography variant="body1" sx={{ fontWeight: 600, color: '#2c3e50' }}>
                                        {invoiceData.supplier?.company_name}
                                    </Typography>
                                </Box>
                                <Box sx={{ mb: 2 }}>
                                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                                        Email
                                    </Typography>
                                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                        {invoiceData.supplier?.company_email ? invoiceData.supplier?.company_email : '-'}
                                    </Typography>
                                </Box>
                                <Box>
                                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                                        Company
                                    </Typography>
                                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                        {invoiceData.company?.name}
                                    </Typography>
                                </Box>
                            </Box>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <Box sx={{ p: 3, backgroundColor: '#f8f9fa', borderRadius: 1, border: '1px solid #e9ecef' }}>
                                <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057', mb: 2 }}>
                                    Invoice Details
                                </Typography>
                                <Grid container spacing={2}>
                                    <Grid item xs={6}>
                                        <Box sx={{ mb: 2 }}>
                                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                                                Purchase Date
                                            </Typography>
                                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                                {formatDate(invoiceData.purchase_date)}
                                            </Typography>
                                        </Box>
                                        <Box sx={{ mb: 2 }}>
                                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                                                Due Date
                                            </Typography>
                                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                                {formatDate(invoiceData.due_date)}
                                            </Typography>
                                        </Box>
                                        <Box sx={{ mb: 2 }}>
                                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                                                Created
                                            </Typography>
                                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                                {formatDate(invoiceData.created_at)}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                </Grid>
                            </Box>
                        </Grid>
                    </Grid>
                </Box>
                <Box sx={{ p: 4, backgroundColor: 'white' }}>
                    <Grid container spacing={3} sx={{ mb: 4 }}>
                        <Grid item xs={12} sm={6} md={3}>
                            <Box sx={{ textAlign: 'center', p: 3, backgroundColor: '#f8f9fa', borderRadius: 1, border: '1px solid #e9ecef' }}>
                                <Typography variant="h5" sx={{ fontWeight: 700, color: '#495057', mb: 1 }}>
                                    {invoiceData.total_diamond_count}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                                    Total Items
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Box sx={{ textAlign: 'center', p: 3, backgroundColor: '#f8f9fa', borderRadius: 1, border: '1px solid #e9ecef' }}>
                                <Typography variant="h5" sx={{ fontWeight: 700, color: '#495057', mb: 1 }}>
                                    {invoiceData.total_weight?.toFixed(2)} ct
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                                    Total Weight
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Box sx={{ textAlign: 'center', p: 3, backgroundColor: '#e8f5e8', borderRadius: 1, border: '1px solid #c8e6c9' }}>
                                <Typography variant="h5" sx={{ fontWeight: 700, color: '#2e7d32', mb: 1 }}>
                                    ${invoiceData.total_paid_amount?.toLocaleString()}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                                    Paid Amount
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Box sx={{ textAlign: 'center', p: 3, backgroundColor: '#fff3e0', borderRadius: 1, border: '1px solid #ffcc02' }}>
                                <Typography variant="h5" sx={{ fontWeight: 700, color: '#ef6c00', mb: 1 }}>
                                    ${invoiceData.remaining_amount?.toLocaleString()}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                                    Remaining
                                </Typography>
                            </Box>
                        </Grid>
                    </Grid>
                    {diamondItems.length === 0 && packetItems.length === 0 && (
                        <Card sx={{ backgroundColor: 'white', border: '1px solid #e9ecef', mb: 3, p: 4, textAlign: 'center' }}>
                            <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                                No items added yet
                            </Typography>
                            {invoiceData.status === 'open' && (
                                <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
                                    <Button
                                        variant="contained"
                                        startIcon={<AddIcon />}
                                        onClick={handleAddStockDiamond}
                                        sx={{ fontWeight: 500 }}
                                    >
                                        Add Diamond Stock
                                    </Button>
                                    <Button
                                        variant="contained"
                                        color="secondary"
                                        startIcon={<AddIcon />}
                                        onClick={handleAddStockPacket}
                                        sx={{ fontWeight: 500 }}
                                    >
                                        Add Packet Stock
                                    </Button>
                                </Box>
                            )}
                        </Card>
                    )}
                    {invoiceData.status === 'open' && (
                        <Button
                            variant="outlined"
                            size="small"
                            startIcon={<AddIcon />}
                            onClick={handleAddStockDiamond}
                            sx={{ fontWeight: 500, mb: 4 }}
                        >
                            Add Diamond Stock
                        </Button>
                    )}
                    {invoiceData.status === 'open' && (
                        <Button
                            variant="outlined"
                            size="small"
                            startIcon={<AddIcon />}
                            onClick={handleAddStockPacket}
                            sx={{ fontWeight: 500, ml: 2, mb: 4 }}
                        >
                            Add Packet Stock
                        </Button>
                    )}
                    {invoiceData.status === 'open' && hasActiveMemos && (
                        <Button
                            variant="outlined"
                            size="small"
                            startIcon={<Icon icon="mdi:file-document-multiple-outline" />}
                            onClick={handleOpenOldMemoDialog}
                            sx={{ fontWeight: 500, ml: 2, mb: 4 }}
                            color="primary"
                        >
                            Add Stock from Old Memo
                        </Button>
                    )}
                    {invoiceData.status === 'open' && (
                        <Button
                            variant="outlined"
                            size="small"
                            startIcon={<DownloadIcon />}
                            onClick={() => setExportDialogOpen(true)}
                            sx={{ fontWeight: 500, ml: 2, mb: 4 }}
                        >
                            Export Data
                        </Button>
                    )}
                    {invoiceData.status === 'open' && (
                        <Button
                            variant="outlined"
                            size="small"
                            startIcon={<DescriptionIcon />}
                            onClick={() => setTemplateDialogOpen(true)}
                            sx={{ fontWeight: 500, ml: 2, mb: 4 }}
                        >
                            Download Template
                        </Button>
                    )}
                    {invoiceData.status === 'open' && (
                        <Button
                            variant="outlined"
                            size="small"
                            startIcon={<UploadIcon />}
                            onClick={() => setImportDialogOpen(true)}
                            sx={{ fontWeight: 500, ml: 2, mb: 4 }}
                        >
                            Import Data
                        </Button>
                    )}
                    {diamondItems.length > 0 && (
                        <Card sx={{ mb: 4, border: '1px solid #e9ecef' }}>
                            <Box sx={{ p: 3, borderBottom: '1px solid #e9ecef', backgroundColor: '#f8f9fa' }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057' }}>
                                        Diamonds ({diamondItems.length})
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        {invoiceData.status === 'open' && selectedItems.filter((item: any) => item.stock_type === 'diamond').length > 0 && (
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
                                            {(invoiceData.status === 'open') && (
                                                <TableCell padding="checkbox">
                                                    <Checkbox
                                                        checked={(() => {
                                                            const selectedDiamondIds = selectedItems.filter((item: any) => item.stock_type === 'diamond').map((item: any) => item.id);

                                                            return diamondItems.length > 0 && diamondItems.every((item: any) => selectedDiamondIds.includes(item.id));
                                                        })()}
                                                        indeterminate={(() => {
                                                            const selectedDiamondIds = selectedItems.filter((item: any) => item.stock_type === 'diamond').map((item: any) => item.id);
                                                            const selectedCount = diamondItems.filter((item: any) => selectedDiamondIds.includes(item.id)).length;

                                                            return selectedCount > 0 && selectedCount < diamondItems.length;
                                                        })()}
                                                        onChange={handleSelectAllDiamonds}
                                                        disabled={diamondItems.length === 0}
                                                    />
                                                </TableCell>
                                            )}
                                            <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem' }}>Stock ID</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem', minWidth: 120 }}>Supplier Stock ID</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem' }}>Shape</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem' }}>Color</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem' }}>Clarity</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem' }}>Weight</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem' }}>Cost/Carat</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem' }}>Total</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem' }}>Status</TableCell>
                                            {invoiceData.status === 'open' && (
                                                <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem' }}>Action</TableCell>
                                            )}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {diamondItems.map((item: any, index: number) => (
                                            <TableRow
                                                key={item.id}
                                                sx={{
                                                    backgroundColor: index % 2 === 0 ? 'white' : '#fafafa',
                                                    '&:hover': { backgroundColor: '#f0f0f0' }
                                                }}
                                            >
                                                {(invoiceData.status === 'open') && (
                                                    <TableCell padding="checkbox">
                                                        <Checkbox
                                                            checked={selectedItems.some((selected: any) => selected.id === item.id)}
                                                            disabled={item.item_status === 'close'}
                                                            onChange={() => handleSelectItem(item)}
                                                            icon={
                                                                item.item_status === 'invoiced' ? (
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
                                                                    >
                                                                        I
                                                                    </Box>
                                                                ) : item.item_status === 'returned' ? (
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
                                                        />
                                                    </TableCell>
                                                )}
                                                <TableCell
                                                    onClick={() => handleCopyCellValue(item.diamond?.stock_id, `diamond-stock-${item.id}`)}
                                                    sx={{ cursor: item.diamond?.stock_id ? 'pointer' : 'default' }}
                                                >
                                                    <Tooltip
                                                        title={item.diamond?.stock_id ? (copiedCellKey === `diamond-stock-${item.id}` ? 'Copied!' : 'Click to copy') : ''}
                                                        arrow
                                                        disableHoverListener={!item.diamond?.stock_id}
                                                    >
                                                        <Typography sx={{ fontWeight: 500, color: copiedCellKey === `diamond-stock-${item.id}` ? 'success.main' : 'inherit', transition: 'color 0.15s ease' }}>
                                                            {item.diamond?.stock_id || 'N/A'}
                                                        </Typography>
                                                    </Tooltip>
                                                </TableCell>
                                                <TableCell>{item.diamond?.supplier_stock_id || 'N/A'}</TableCell>
                                                <TableCell>{item.diamond?.shape_master?.name || 'N/A'}</TableCell>
                                                <TableCell>{item.diamond?.color_master?.name || 'N/A'}</TableCell>
                                                <TableCell>{item.diamond?.clarity_master?.name || 'N/A'}</TableCell>
                                                <TableCell>{item?.default_weight || 'N/A'}</TableCell>
                                                <TableCell>
                                                    {invoiceData.status === 'open' && editingItems[item.id] !== undefined ? (
                                                        <TextField
                                                            type="number"
                                                            value={editedPrices[item.id] || ''}
                                                            onChange={(e) => handlePriceChange(item.id, parseFloat(e.target.value))}
                                                            size="small"
                                                            inputProps={{ min: 0.01, step: 0.01 }}
                                                            sx={{ width: '100px' }}
                                                        />
                                                    ) : invoiceData.status === 'open' && editingTotalItems[item.id] !== undefined ? (
                                                        <Box>
                                                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem', mb: 0.5 }}>
                                                                ${editedPrices[item.id]?.toFixed(2) || 0}
                                                            </Typography>
                                                        </Box>
                                                    ) : (
                                                        `$${item?.cost_per_carat || 0}`
                                                    )}
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 600 }}>
                                                    {invoiceData.status === 'open' && editingTotalItems[item.id] !== undefined ? (
                                                        <TextField
                                                            type="number"
                                                            value={editedTotals[item.id] || ''}
                                                            onChange={(e) => handleTotalChange(item.id, parseFloat(e.target.value), item)}
                                                            size="small"
                                                            inputProps={{ min: 0.01, step: 0.01 }}
                                                            sx={{ width: '120px' }}
                                                            label="Total"
                                                        />
                                                    ) : (
                                                        `$${item.total_cost?.toLocaleString()}`
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={item.item_status?.replace(/_/g, ' ').toUpperCase() || 'N/A'}
                                                        color={getItemStatusColor(item.item_status)}
                                                        size="small"
                                                        sx={{ fontWeight: 500, textTransform: 'capitalize' }}
                                                    />
                                                </TableCell>
                                                {invoiceData.status === 'open' && (
                                                    <TableCell>
                                                        {item?.item_status === 'active' ? (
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
                                                                        onClick={() => handleCancelEditTotal(item.id)}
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
                                                                    <Tooltip title="Edit Total Price">
                                                                        <IconButton
                                                                            size="small"
                                                                            color="secondary"
                                                                            onClick={() => handleEditTotal(item.id, item)}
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
                        <Card sx={{ mb: 4, border: '1px solid #e9ecef' }}>
                            <Box sx={{ p: 3, borderBottom: '1px solid #e9ecef', backgroundColor: '#f8f9fa' }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057' }}>
                                        Packets ({packetItems.length})
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        {invoiceData.status === 'open' && selectedItems.filter((item: any) => item.stock_type === 'packet').length > 0 && (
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
                                            {(invoiceData.status === 'open') && (
                                                <TableCell padding="checkbox">
                                                    <Checkbox
                                                        checked={(() => {
                                                            const selectedPacketIds = selectedItems.filter((item: any) => item.stock_type === 'packet').map((item: any) => item.id);

                                                            return packetItems.length > 0 && packetItems.every((item: any) => selectedPacketIds.includes(item.id));
                                                        })()}
                                                        indeterminate={(() => {
                                                            const selectedPacketIds = selectedItems.filter((item: any) => item.stock_type === 'packet').map((item: any) => item.id);
                                                            const selectedCount = packetItems.filter((item: any) => selectedPacketIds.includes(item.id)).length;

                                                            return selectedCount > 0 && selectedCount < packetItems.length;
                                                        })()}
                                                        onChange={handleSelectAllPackets}
                                                        disabled={packetItems.length === 0}
                                                    />
                                                </TableCell>
                                            )}
                                            <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem' }}>Packet ID</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem', minWidth: 120 }}>Supplier Stock ID</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem', minWidth: 300 }}>Description</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem' }}>Quantity</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem' }}>Weight</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem' }}>Returned Weight</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem' }}>Remain Weight</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem' }}>Cost/Carat</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem' }}>Total</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem' }}>Status</TableCell>
                                            {invoiceData.status === 'open' && (
                                                <TableCell sx={{ fontWeight: 600, color: '#495057', fontSize: '0.875rem' }}>Action</TableCell>
                                            )}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {packetItems.map((item: any, index: number) => (
                                            <TableRow
                                                key={item.id}
                                                sx={{
                                                    backgroundColor: index % 2 === 0 ? 'white' : '#fafafa',
                                                    '&:hover': { backgroundColor: '#f0f0f0' }
                                                }}
                                            >
                                                {(invoiceData.status === 'open') && (
                                                    <TableCell padding="checkbox">
                                                        <Checkbox
                                                            checked={selectedItems.some((selected: any) => selected.id === item.id)}
                                                            disabled={item.item_status === 'returned' || item.item_status === 'invoiced'}
                                                            onChange={() => handleSelectItem(item)}
                                                            icon={
                                                                item.item_status === 'invoiced' ? (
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
                                                                    >
                                                                        I
                                                                    </Box>
                                                                ) : item.item_status === 'returned' ? (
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
                                                        />
                                                    </TableCell>
                                                )}
                                                <TableCell
                                                    onClick={() => handleCopyCellValue(item.packet_diamond?.packet_id, `packet-stock-${item.id}`)}
                                                    sx={{ cursor: item.packet_diamond?.packet_id ? 'pointer' : 'default' }}
                                                >
                                                    <Tooltip
                                                        title={item.packet_diamond?.packet_id ? (copiedCellKey === `packet-stock-${item.id}` ? 'Copied!' : 'Click to copy') : ''}
                                                        arrow
                                                        disableHoverListener={!item.packet_diamond?.packet_id}
                                                    >
                                                        <Typography sx={{ color: copiedCellKey === `packet-stock-${item.id}` ? 'success.main' : 'inherit', transition: 'color 0.15s ease' }}>
                                                            {item.packet_diamond?.packet_id || 'N/A'}
                                                        </Typography>
                                                    </Tooltip>
                                                </TableCell>
                                                <TableCell>{item.packet_diamond?.supplier_stock_id || 'N/A'}</TableCell>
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
                                                <TableCell>{item.default_quantity || 'N/A'}</TableCell>
                                                <TableCell>{item?.default_weight || 'N/A'}</TableCell>
                                                <TableCell>{item?.returned_weight || '0'}</TableCell>
                                                <TableCell>{item?.remaining_weight || 'N/A'}</TableCell>
                                                <TableCell>
                                                    {invoiceData.status === 'open' && editingItems[item.id] !== undefined ? (
                                                        <TextField
                                                            type="number"
                                                            value={editedPrices[item.id] || ''}
                                                            onChange={(e) => handlePriceChange(item.id, parseFloat(e.target.value))}
                                                            size="small"
                                                            inputProps={{ min: 0.01, step: 0.01 }}
                                                            sx={{ width: '100px' }}
                                                        />
                                                    ) : invoiceData.status === 'open' && editingTotalItems[item.id] !== undefined ? (
                                                        <Box>
                                                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem', mb: 0.5 }}>
                                                                ${editedPrices[item.id]?.toFixed(2) || 0}
                                                            </Typography>
                                                        </Box>
                                                    ) : (
                                                        `$${item?.cost_per_carat || 0}`
                                                    )}
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 600 }}>
                                                    {invoiceData.status === 'open' && editingTotalItems[item.id] !== undefined ? (
                                                        <TextField
                                                            type="number"
                                                            value={editedTotals[item.id] || ''}
                                                            onChange={(e) => handleTotalChange(item.id, parseFloat(e.target.value), item)}
                                                            size="small"
                                                            inputProps={{ min: 0.01, step: 0.01 }}
                                                            sx={{ width: '120px' }}
                                                            label="Total"
                                                        />
                                                    ) : (
                                                        `$${item.total_cost?.toLocaleString()}`
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={item.item_status?.replace(/_/g, ' ').toUpperCase() || 'N/A'}
                                                        color={getItemStatusColor(item.item_status)}
                                                        size="small"
                                                        sx={{ fontWeight: 500, textTransform: 'capitalize' }}
                                                    />
                                                </TableCell>
                                                {invoiceData.status === 'open' && (
                                                    <TableCell>
                                                        {item?.item_status === 'active' ? (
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
                                                                        onClick={() => handleCancelEditTotal(item.id)}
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
                                                                    <Tooltip title="Edit Total Price">
                                                                        <IconButton
                                                                            size="small"
                                                                            color="secondary"
                                                                            onClick={() => handleEditTotal(item.id, item)}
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
                    {invoiceData.status === 'open' && (Object.keys(editingItems).length > 0 || Object.keys(editingTotalItems).length > 0) && (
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
                    {(invoiceData.status === 'open') && selectedItems.length > 0 && (
                        <Box sx={{ p: 3, backgroundColor: '#f8f9fa', borderTop: '1px solid #e9ecef', borderRadius: 1, mb: 4 }}>
                            <Alert severity="info" sx={{ mb: 2, color: 'primary.main', backgroundColor: '#efefef', border: '1px solid primary.main' }}>
                                {selectedItems.length} item(s) selected
                            </Alert>
                            <Stack direction="row" spacing={2}>
                                {invoiceData.status === 'open' && (packetItems.length > 0 || diamondItems.length > 1) && (
                                    <Button
                                        variant="contained"
                                        color="error"
                                        startIcon={<DeleteIcon />}
                                        onClick={handleDeleteStock}
                                        sx={{ fontWeight: 500 }}
                                    >
                                        Delete Stock
                                    </Button>
                                )}
                                {invoiceData.status === 'open' && (
                                    <Button
                                        variant="contained"
                                        color="warning"
                                        startIcon={<Icon icon="material-symbols:restore" />}
                                        onClick={handleReturnClick}
                                        sx={{ fontWeight: 500 }}
                                    >
                                        Return Stock
                                    </Button>
                                )}
                            </Stack>
                        </Box>
                    )}
                    <Grid container spacing={4}>
                        <Grid item xs={12} md={8}>
                            <Card sx={{ border: '1px solid #e9ecef' }}>
                                <Box sx={{ p: 3, borderBottom: '1px solid #e9ecef', backgroundColor: '#f8f9fa' }}>
                                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057' }}>
                                        Payment History
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 3 }}>
                                    {invoiceData.payments?.length > 0 ? (
                                        <Stack spacing={2}>
                                            {invoiceData.payments.map((payment: any) => (
                                                <Box
                                                    key={payment.id}
                                                    sx={{
                                                        p: 3,
                                                        backgroundColor: '#f8f9fa',
                                                        borderRadius: 1,
                                                        border: '1px solid #e9ecef'
                                                    }}
                                                >
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                                        <Typography variant="h6" sx={{ fontWeight: 600, color: '#2e7d32' }}>
                                                            ${payment.payment_amount?.toLocaleString()}
                                                        </Typography>
                                                        <Chip
                                                            label={payment.payment_status?.toUpperCase()}
                                                            color={getPaymentStatusColor(payment.payment_status)}
                                                            size="small"
                                                            sx={{ fontWeight: 500 }}
                                                        />
                                                    </Box>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        <Box>
                                                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                                                                Payment Date
                                                            </Typography>
                                                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                                {formatDateTime(payment.payment_date)}
                                                            </Typography>
                                                        </Box>
                                                        {payment.payment_proof && (
                                                            <Button
                                                                component="a"
                                                                href={`${path}${payment.payment_proof}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                sx={{ textTransform: 'none' }}
                                                                startIcon={<Download />}
                                                                variant="outlined"
                                                                size="small"
                                                            >
                                                                Download Proof
                                                            </Button>
                                                        )}
                                                    </Box>
                                                    {payment.notes && (
                                                        <Box sx={{ mt: 2 }}>
                                                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                                                                Notes
                                                            </Typography>
                                                            <Typography variant="body2">{payment.notes}</Typography>
                                                        </Box>
                                                    )}
                                                </Box>
                                            ))}
                                        </Stack>
                                    ) : (
                                        <Box sx={{ textAlign: 'center', py: 4 }}>
                                            <Receipt sx={{ fontSize: 48, color: '#bdbdbd', mb: 2 }} />
                                            <Typography variant="body1" color="text.secondary">
                                                No payments recorded yet
                                            </Typography>
                                        </Box>
                                    )}
                                </Box>
                            </Card>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Card sx={{ border: '1px solid #e9ecef' }}>
                                <Box sx={{ p: 3, borderBottom: '1px solid #e9ecef', backgroundColor: '#f8f9fa' }}>
                                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057' }}>
                                        Invoice Summary
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 3 }}>
                                    <Stack spacing={2}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body2" color="text.secondary">Subtotal:</Typography>
                                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                ${invoiceData.total_invoice_value?.toLocaleString()}
                                            </Typography>
                                        </Box>
                                        <Divider sx={{ borderColor: '#e9ecef' }} />
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="h6" sx={{ fontWeight: 700, color: '#2c3e50' }}>Total:</Typography>
                                            <Typography variant="h6" sx={{ fontWeight: 700, color: '#2c3e50' }}>
                                                ${invoiceData.total_invoice_value?.toLocaleString()}
                                            </Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body2" color="success.main" sx={{ fontWeight: 600 }}>Paid:</Typography>
                                            <Typography variant="body2" color="success.main" sx={{ fontWeight: 600 }}>
                                                ${invoiceData.total_paid_amount?.toLocaleString()}
                                            </Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body2" color="warning.main" sx={{ fontWeight: 600 }}>Balance Due:</Typography>
                                            <Typography variant="body2" color="warning.main" sx={{ fontWeight: 600 }}>
                                                ${invoiceData.remaining_amount?.toLocaleString()}
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </Box>
                            </Card>
                            <Card sx={{ mt: 3, border: '1px solid #e9ecef' }}>
                                <Box sx={{ p: 3, borderBottom: '1px solid #e9ecef', backgroundColor: '#f8f9fa' }}>
                                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057' }}>
                                        Terms & Notes
                                    </Typography>
                                </Box>
                                <Box sx={{ p: 3 }}>
                                    <Stack spacing={3}>
                                        {invoiceData.payment_terms && (
                                            <Box>
                                                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem', mb: 1 }}>
                                                    Payment Terms
                                                </Typography>
                                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                    {invoiceData.payment_terms}
                                                </Typography>
                                            </Box>
                                        )}
                                        {invoiceData.shipping_terms && (
                                            <Box>
                                                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem', mb: 1 }}>
                                                    Shipping Terms
                                                </Typography>
                                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                    {invoiceData.shipping_terms}
                                                </Typography>
                                            </Box>
                                        )}
                                        {invoiceData.notes && (
                                            <Box>
                                                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem', mb: 1 }}>
                                                    Notes
                                                </Typography>
                                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                    {invoiceData.notes}
                                                </Typography>
                                            </Box>
                                        )}
                                    </Stack>
                                </Box>
                            </Card>
                        </Grid>
                    </Grid>
                    <Card sx={{ mt: 4, border: '1px solid #e9ecef' }}>
                        <Box sx={{ p: 3, borderBottom: '1px solid #e9ecef', backgroundColor: '#f8f9fa' }}>
                            <Typography variant="h6" sx={{ fontWeight: 600, color: '#495057' }}>
                                Invoice History
                            </Typography>
                        </Box>
                        <Box sx={{ p: 3 }}>
                            {invoiceData.history?.length > 0 ? (
                                <Stack spacing={3}>
                                    {invoiceData.history.map((historyItem: any, index: number) => (
                                        <Box
                                            key={historyItem.id}
                                            sx={{
                                                p: 3,
                                                backgroundColor: index % 2 === 0 ? '#f8f9fa' : 'white',
                                                borderRadius: 1,
                                                border: '1px solid #e9ecef',
                                                position: 'relative'
                                            }}
                                        >
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                                <Box>
                                                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#2c3e50', mb: 1 }}>
                                                        {historyItem.action_type?.replace('_', ' ').toUpperCase()}
                                                    </Typography>
                                                    <Typography variant="body2" sx={{ color: '#495057', mb: 1 }}>
                                                        {historyItem.description}
                                                    </Typography>
                                                </Box>
                                                <Chip
                                                    label={historyItem.action_type?.replace('_', ' ').toUpperCase()}
                                                    color="primary"
                                                    size="small"
                                                    sx={{ fontWeight: 500 }}
                                                />
                                            </Box>
                                            <Grid container spacing={2}>
                                                <Grid item xs={12} sm={6}>
                                                    <Box sx={{ mb: 2 }}>
                                                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                                                            Action By
                                                        </Typography>
                                                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                            {historyItem.user?.first_name} {historyItem.user?.last_name}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.secondary">
                                                            {historyItem.user?.email}
                                                        </Typography>
                                                    </Box>
                                                </Grid>
                                                <Grid item xs={12} sm={6}>
                                                    <Box sx={{ mb: 2 }}>
                                                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                                                            Date & Time
                                                        </Typography>
                                                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                            {formatDateTime(historyItem.created_at)}
                                                        </Typography>
                                                    </Box>
                                                </Grid>
                                            </Grid>
                                        </Box>
                                    ))}
                                </Stack>
                            ) : (
                                <Box sx={{ textAlign: 'center', py: 4 }}>
                                    <Typography variant="body1" color="text.secondary">
                                        No history available
                                    </Typography>
                                </Box>
                            )}
                        </Box>
                    </Card>
                </Box>
            </Card>
            <DoPaymentDialog
                open={paymentDialogOpen}
                onClose={handlePaymentDialogClose}
                onSubmit={handlePaymentSubmit}
                remainingAmount={invoiceData?.remaining_amount || 0}
                loading={paymentLoading}
            />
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
                            id="invoice-detail-import-file"
                            type="file"
                            onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                        />
                        <label htmlFor="invoice-detail-import-file">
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
                                            {item.packet_diamond?.packet_id} (Available: {item.quantity} pcs, {item.weight} ct)
                                        </Typography>
                                        <Grid container spacing={2}>
                                            <Grid item xs={6}>
                                                <TextField
                                                    label="Removed Quantity *"
                                                    type="number"
                                                    value={packetDeleteDetails[item.id]?.quantity || ''}
                                                    onChange={(e) => handlePacketDeleteDetailChange(item.id, 'quantity', Number(e.target.value))}
                                                    fullWidth
                                                    size="small"
                                                    inputProps={{ min: 1, max: item.quantity }}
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
                                                    label="Remove Weight (ct) *"
                                                    type="number"
                                                    value={packetDeleteDetails[item.id]?.weight || ''}
                                                    onChange={(e) => handlePacketDeleteDetailChange(item.id, 'weight', Number(e.target.value))}
                                                    fullWidth
                                                    size="small"
                                                    inputProps={{ min: 0.01, max: item.weight, step: 0.01 }}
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
            <Dialog
                open={returnDialogOpen}
                onClose={handleReturnDialogClose}
                maxWidth="md"
                fullWidth
            >
                <DialogTitle sx={{ fontWeight: 600, color: '#495057', backgroundColor: '#fff3e0' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Icon icon="material-symbols:restore" style={{ fontSize: '24px', color: '#ff9800' }} />
                        Return Items from Purchase Invoice
                    </Box>
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2 }}>
                        <Alert severity="warning" sx={{ mb: 3, color: '#ff9800', backgroundColor: '#fff3e0' }}>
                            You are returning {selectedItems.length} item(s) from this purchase invoice
                        </Alert>
                        {returnStockData.filter((item: any) => item.stock_type === 'packet').length > 0 && (
                            <Box sx={{ mb: 3 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2, color: '#495057' }}>
                                    Packet Returns ({returnStockData.filter((item: any) => item.stock_type === 'packet').length})
                                </Typography>
                                <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
                                    {returnStockData.filter((item: any) => item.stock_type === 'packet').map((item: any) => (
                                        <Box key={item.id} sx={{ mb: 2, p: 2, backgroundColor: '#f8f9fa', borderRadius: 1, border: '1px solid #e9ecef' }}>
                                            <Typography variant="body2" sx={{ fontWeight: 600, mb: 1.5 }}>
                                                {item.packet_diamond?.packet_id} - Original: {item.quantity} pcs, {item.weight} ct
                                            </Typography>
                                            <Grid container spacing={2}>
                                                <Grid item xs={6}>
                                                    <TextField
                                                        label="Returned Quantity"
                                                        type="number"
                                                        value={item.return_quantity || ''}
                                                        onChange={(e) => handleReturnFieldChange(item.id, 'return_quantity', e.target.value)}
                                                        fullWidth
                                                        size="small"
                                                        inputProps={{ min: 1, max: item.quantity, step: 1 }}
                                                        required
                                                    />
                                                </Grid>
                                                <Grid item xs={6}>
                                                    <TextField
                                                        label="Returned Weight (ct)"
                                                        type="number"
                                                        value={item.return_weight || ''}
                                                        onChange={(e) => handleReturnFieldChange(item.id, 'return_weight', e.target.value)}
                                                        fullWidth
                                                        size="small"
                                                        inputProps={{ min: 0.01, max: item.weight, step: 0.01 }}
                                                        required
                                                    />
                                                </Grid>
                                            </Grid>
                                        </Box>
                                    ))}
                                </Box>
                            </Box>
                        )}
                        {returnStockData.filter((item: any) => item.stock_type === 'diamond').length > 0 && (
                            <Box sx={{ mb: 3, p: 2, backgroundColor: '#f8f9fa', borderRadius: 1 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2, color: '#495057' }}>
                                    Diamond Returns ({returnStockData.filter((item: any) => item.stock_type === 'diamond').length})
                                </Typography>
                                <Box sx={{ maxHeight: 150, overflow: 'auto' }}>
                                    {returnStockData.filter((item: any) => item.stock_type === 'diamond').map((item: any) => (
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
                            <Grid item xs={12} sm={12}>
                                <TextField
                                    label="Return Date"
                                    type="date"
                                    value={returnDate}
                                    onChange={(e) => setReturnDate(e.target.value)}
                                    fullWidth
                                    size='small'
                                    required
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{ min: invoiceCreatedMinDate || undefined }}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    label="Reason for Return (Optional)"
                                    multiline
                                    rows={2}
                                    value={returnReason}
                                    onChange={(e) => setReturnReason(e.target.value)}
                                    fullWidth
                                    placeholder="Optional: e.g., Quality issue, wrong items received"
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    label="Additional Notes"
                                    multiline
                                    rows={2}
                                    value={returnNotes}
                                    onChange={(e) => setReturnNotes(e.target.value)}
                                    fullWidth
                                    placeholder="Any additional information about the return..."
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
                        color="warning"
                        startIcon={returnLoading ? <Icon icon="eos-icons:loading" /> : <Icon icon="material-symbols:restore" />}
                        disabled={returnLoading}
                        sx={{
                            fontWeight: 500,
                            ml: 2
                        }}
                    >
                        {returnLoading ? 'Processing...' : 'Confirm Return'}
                    </Button>
                </DialogActions>
            </Dialog>
            <AddStockFromOldMemoDialog
                open={oldMemoDialogOpen}
                onClose={handleCloseOldMemoDialog}
                supplierMemoList={supplierMemoList}
                masterData={masterData}
                invoiceId={id}
                onSuccess={getInvoiceDetailsApi}
            />
        </Box>
    );
}

export default PurchaseInvoiceDetail