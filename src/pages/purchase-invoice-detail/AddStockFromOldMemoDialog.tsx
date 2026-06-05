import React, { useState, useEffect } from 'react';
import moment from 'moment';
import toast from 'react-hot-toast';
import {
    Box,
    Card,
    Typography,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    IconButton,
    Tooltip,
    Paper,
    FormControl,
    Select,
    MenuItem,
    CardHeader,
    Button,
    Checkbox,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Divider,
    Grid
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { Icon } from '@iconify/react';
import { DEFAULT_STATUS_CODE_SUCCESS } from 'src/AppConstants';
import { POST_PURCHASE_INVOICE_ADD_STOCK } from 'src/services/AdminServices';

interface AddStockFromOldMemoDialogProps {
    open: boolean;
    onClose: () => void;
    supplierMemoList: any[];
    masterData: Record<string, any>;
    invoiceId: string;
    onSuccess: () => void;
}

const AddStockFromOldMemoDialog: React.FC<AddStockFromOldMemoDialogProps> = ({
    open,
    onClose,
    supplierMemoList,
    masterData,
    invoiceId,
    onSuccess
}) => {

    // ---- State Variables ----
    const [selectedMemosForDetail, setSelectedMemosForDetail] = useState<any[]>([]);
    const [selectedMemoDetails, setSelectedMemoDetails] = useState<any[]>([]);
    const [selectedMemoItems, setSelectedMemoItems] = useState<any[]>([]);
    const [showManualForm, setShowManualForm] = useState(false);
    const [manualFormType, setManualFormType] = useState<'diamond' | 'packet'>('diamond');
    const [manualFormData, setManualFormData] = useState<any>({});
    const [manuallyAddedItems, setManuallyAddedItems] = useState<any[]>([]);
    const [memoStockLoading, setMemoStockLoading] = useState(false);
    const [editingManualItemId, setEditingManualItemId] = useState<string | null>(null);
    const [editingMemoItems, setEditingMemoItems] = useState<Record<string, any>>({});
    const [editedMemoItemValues, setEditedMemoItemValues] = useState<Record<string, any>>({});

    // ---- Functions ----
    const getMemoDetailsForDialog = (memoIds: any[]) => {
        try {
            const memoDetailsArray = supplierMemoList.filter((memo: any) =>
                memoIds.includes(memo.id)
            );
            setSelectedMemoDetails(memoDetailsArray);
        } catch (e: any) {
            toast.error(e?.data?.message);
        }
    };

    const handleMemoItemCheckboxChange = (item: any, memoId: number) => {
        setSelectedMemoItems((prev: any) => {
            const isAlreadySelected = prev.some(
                (selectedItem: any) => selectedItem.id === item.id
            );
            if (isAlreadySelected) {
                return prev.filter((selectedItem: any) => selectedItem.id !== item.id);
            } else {
                return [...prev, { ...item, memo_id: memoId }];
            }
        });
    };

    const handleShowManualForm = (type: 'diamond' | 'packet') => {
        setManualFormType(type);
        setShowManualForm(true);
        setEditingManualItemId(null);
        setManualFormData({
            supplier_stock_id: '',
            weight: '',
            quantity: type === 'diamond' ? 1 : '',
            shape: '',
            color: '',
            clarity: '',
            intensity: '',
            lab: '',
            report: '',
            measurement: '',
            cost_per_carat: '',
            rate: '',
            notes: ''
        });
    };

    const handleEditManualItem = (item: any) => {
        setManualFormType(item.stock_type);
        setShowManualForm(true);
        setEditingManualItemId(item.id);
        setManualFormData({
            supplier_stock_id: item.supplier_stock_id,
            weight: item.weight,
            quantity: item.quantity,
            shape: item.shape,
            color: item.color,
            clarity: item.clarity,
            intensity: item.intensity || '',
            lab: item.lab || '',
            report: item.report || '',
            measurement: item.measurement || '',
            cost_per_carat: item.cost_per_carat,
            rate: item.rate,
            notes: item.notes || ''
        });
    };

    const handleSaveManualItem = () => {
        if (!manualFormData.supplier_stock_id || !manualFormData.weight || !manualFormData.shape ||
            !manualFormData.color || !manualFormData.cost_per_carat || !manualFormData.rate) {
            toast.error('Please fill all required fields');

            return;
        }
        if (!manualFormData.clarity) {
            toast.error('Clarity is required');

            return;
        }
        const itemData = {
            ...manualFormData,
            stock_type: manualFormType,
            isManual: true,
            shape_name: masterData?.shapeData?.find((s: any) => s.id == manualFormData.shape)?.name || '',
            color_name: masterData?.colorData?.find((c: any) => c.id == manualFormData.color)?.name || '',
            clarity_name: masterData?.clarityData?.find((c: any) => c.id == manualFormData.clarity)?.name || '',
            intensity_name: masterData?.colorIntensityData?.find((i: any) => i.id == manualFormData.intensity)?.name || '',
            lab_name: masterData?.labData?.find((l: any) => l.id == manualFormData.lab)?.name || '',
        };
        if (editingManualItemId) {
            setManuallyAddedItems(prev =>
                prev.map(item =>
                    item.id === editingManualItemId
                        ? { ...itemData, id: item.id }
                        : item
                )
            );
            toast.success(`${manualFormType === 'diamond' ? 'Diamond' : 'Packet'} updated successfully`);
        } else {
            const newItem = {
                ...itemData,
                id: `manual_${Date.now()}`,
            };
            setManuallyAddedItems(prev => [...prev, newItem]);
            toast.success(`${manualFormType === 'diamond' ? 'Diamond' : 'Packet'} added to list`);
        }
        setShowManualForm(false);
        setManualFormData({});
        setEditingManualItemId(null);
    };

    const handleRemoveManualItem = (itemId: string) => {
        setManuallyAddedItems(prev => prev.filter(item => item.id !== itemId));
        toast.success('Item removed from list');
    };

    const handleEditMemoItem = (itemId: string, item: any) => {
        setEditingMemoItems(prev => ({ ...prev, [itemId]: true }));
        setEditedMemoItemValues(prev => ({
            ...prev,
            [itemId]: {
                weight: item.weight,
                cost_per_carat: item.cost_per_carat,
                total_cost: item.total_cost
            }
        }));
    };

    const handleCancelEditMemoItem = (itemId: string) => {
        setEditingMemoItems(prev => {
            const newState = { ...prev };
            delete newState[itemId];

            return newState;
        });
        setEditedMemoItemValues(prev => {
            const newState = { ...prev };
            delete newState[itemId];

            return newState;
        });
    };

    const handleMemoItemWeightChange = (itemId: string, newWeight: number, item: any) => {
        const currentValues = editedMemoItemValues[itemId] || {};
        const costPerCarat = currentValues.cost_per_carat || item.cost_per_carat || 0;
        const newTotal = newWeight * costPerCarat;
        setEditedMemoItemValues(prev => ({
            ...prev,
            [itemId]: {
                ...currentValues,
                weight: newWeight,
                total_cost: newTotal
            }
        }));
    };

    const handleMemoItemCostPerCaratChange = (itemId: string, newCostPerCarat: number, item: any) => {
        const currentValues = editedMemoItemValues[itemId] || {};
        const weight = currentValues.weight || item.weight || 0;
        const newTotal = weight * newCostPerCarat;
        setEditedMemoItemValues(prev => ({
            ...prev,
            [itemId]: {
                ...currentValues,
                cost_per_carat: newCostPerCarat,
                total_cost: newTotal
            }
        }));
    };

    const handleMemoItemTotalChange = (itemId: string, newTotal: number, item: any) => {
        const currentValues = editedMemoItemValues[itemId] || {};
        const weight = currentValues.weight || item.weight || 0;
        const newCostPerCarat = weight > 0 ? newTotal / weight : 0;
        setEditedMemoItemValues(prev => ({
            ...prev,
            [itemId]: {
                ...currentValues,
                cost_per_carat: newCostPerCarat,
                total_cost: newTotal
            }
        }));
    };

    const handleSaveMemoItemEdit = (itemId: string, item: any) => {
        const editedValues = editedMemoItemValues[itemId];
        if (!editedValues) {
            handleCancelEditMemoItem(itemId);

            return;
        }
        setSelectedMemoItems(prev =>
            prev.map(selectedItem =>
                selectedItem.id === item.id
                    ? {
                        ...selectedItem,
                        weight: editedValues.weight || selectedItem.weight,
                        cost_per_carat: editedValues.cost_per_carat || selectedItem.cost_per_carat,
                        total_cost: editedValues.total_cost || selectedItem.total_cost
                    }
                    : selectedItem
            )
        );
        setSelectedMemoDetails(prev =>
            prev.map(memo => ({
                ...memo,
                memo_items: memo.memo_items?.map((memoItem: any) =>
                    memoItem.id === item.id
                        ? {
                            ...memoItem,
                            weight: editedValues.weight || memoItem.weight,
                            cost_per_carat: editedValues.cost_per_carat || memoItem.cost_per_carat,
                            total_cost: editedValues.total_cost || memoItem.total_cost
                        }
                        : memoItem
                )
            }))
        );
        handleCancelEditMemoItem(itemId);
        toast.success('Item updated successfully');
    };

    const handleAddStockFromMemo = async () => {
        if (selectedMemoItems.length === 0 && manuallyAddedItems.length === 0) {
            toast.error('Please select items from memo or add manual items');

            return;
        }
        setMemoStockLoading(true);
        try {
            const diamonds: any[] = [];
            const packetDiamonds: any[] = [];
            selectedMemoItems.forEach(item => {
                const stockData = item.stock_type === 'diamond' ? item.diamond : item.packet_diamond;

                if (item.stock_type === 'diamond') {
                    diamonds.push({
                        diamond_id: item?.diamond?.id || null,
                        supplier_stock_id: stockData?.supplier_stock_id || item.stock_id,
                        weight: parseFloat(item.weight),
                        shape: item.shape_id,
                        color: item.color_id,
                        clarity: item.clarity_id,
                        cost_per_carat: parseFloat(item.cost_per_carat || 0),
                        quantity: 1,
                        rate: parseFloat(item.cost_per_carat || 0),
                        notes: `Added from memo ${item.memo_id}`,
                        memo_id: item.memo_id
                    });
                } else if (item.stock_type === 'packet') {
                    packetDiamonds.push({
                        diamond_id: item?.packet_diamond?.id || null,
                        supplier_stock_id: stockData?.packet_id || item.stock_id,
                        quantity: parseInt(item.quantity || 1),
                        weight: parseFloat(item.weight),
                        shape: item.shape_id,
                        color: item.color_id,
                        clarity: item.clarity_id,
                        cost_per_carat: parseFloat(item.cost_per_carat || 0),
                        rate: parseFloat(item.cost_per_carat || 0),
                        notes: `Added from memo ${item.memo_id}`,
                        memo_id: item.memo_id
                    });
                }
            });
            manuallyAddedItems.forEach((item: any) => {
                const itemData = {
                    supplier_stock_id: item.supplier_stock_id,
                    weight: parseFloat(item.weight),
                    shape: parseInt(item.shape),
                    color: parseInt(item.color),
                    cost_per_carat: parseFloat(item.cost_per_carat),
                    rate: parseFloat(item.rate),
                    notes: item.notes || ''
                };
                if (item.stock_type === 'diamond') {
                    diamonds.push({
                        ...itemData,
                        quantity: 1,
                        clarity: item.clarity ? parseInt(item.clarity) : null,
                        color_intensity: item.intensity ? parseInt(item.intensity) : "",
                        lab: item.lab ? parseInt(item.lab) : "",
                        report: item.report || ""
                    });
                } else if (item.stock_type === 'packet') {
                    const packetPayload: any = {
                        ...itemData,
                        clarity: parseInt(item.clarity),
                        quantity: parseInt(item.quantity)
                    };
                    if (item.measurement) {
                        const [measurementLength, measurementWidth, measurementDepth] = item.measurement
                            .split('x')
                            .map((v: string) => v.trim());
                        packetPayload.measurement_length = measurementLength;
                        packetPayload.measurement_width = measurementWidth;
                        packetPayload.measurement_depth = measurementDepth;
                    }

                    packetDiamonds.push(packetPayload);
                }
            });
            const payload: any = {};
            if (diamonds.length > 0) payload.diamonds = diamonds;
            if (packetDiamonds.length > 0) payload.packet_diamonds = packetDiamonds;

            const result = await POST_PURCHASE_INVOICE_ADD_STOCK(invoiceId, payload);
            if (result.code === DEFAULT_STATUS_CODE_SUCCESS) {
                toast.success('Stock added successfully');
                onSuccess();
                onClose();
            } else {
                toast.error(result?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || 'Failed to add stock from memo');
        } finally {
            setMemoStockLoading(false);
        }
    };

    // ---- Effects ----    
    useEffect(() => {
        if (!open) {
            setSelectedMemosForDetail([]);
            setSelectedMemoDetails([]);
            setSelectedMemoItems([]);
            setManuallyAddedItems([]);
            setShowManualForm(false);
            setManualFormData({});
            setEditingMemoItems({});
            setEditedMemoItemValues({});
            setEditingManualItemId(null);
        }
    }, [open]);

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="xl"
            fullWidth
        >
            <DialogTitle sx={{ fontWeight: 600, color: '#495057', backgroundColor: '#f8f9fa', borderBottom: '1px solid #e9ecef' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Icon icon="mdi:file-document-multiple-outline" style={{ fontSize: '24px', color: '#1976d2' }} />
                    Add Stock from Old Purchase Memo
                </Box>
            </DialogTitle>
            <DialogContent sx={{ pt: 3 }}>
                <Box>
                    <Box sx={{ mb: 3, p: 2.5, bgcolor: '#f8f9fa', borderRadius: 2 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                            Select Purchase Memos
                        </Typography>
                        <FormControl fullWidth size="small">
                            <Select
                                multiple
                                value={selectedMemosForDetail}
                                onChange={(e) => {
                                    const value = e.target.value as any[];
                                    setSelectedMemosForDetail(value);
                                    if (value.length > 0) {
                                        getMemoDetailsForDialog(value);
                                    } else {
                                        setSelectedMemoDetails([]);
                                        setSelectedMemoItems([]);
                                    }
                                }}
                                displayEmpty
                                renderValue={(selected) => {
                                    if (selected.length === 0) {
                                        return <Typography sx={{ color: 'text.secondary' }}>Select memos to view their items</Typography>;
                                    }

                                    return (
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                            {(selected as any[]).map((value) => {
                                                const memo = supplierMemoList.find(m => m.id === value);

                                                return (
                                                    <Chip
                                                        key={value}
                                                        label={memo?.memo_reference_number}
                                                        size="small"
                                                        color="primary"
                                                        variant="outlined"
                                                    />
                                                );
                                            })}
                                        </Box>
                                    );
                                }}
                                sx={{ bgcolor: 'white', borderRadius: 1.5 }}
                            >
                                {supplierMemoList.map((memo: any) => (
                                    <MenuItem key={memo.id} value={memo.id}>
                                        <Checkbox checked={selectedMemosForDetail.indexOf(memo.id) > -1} />
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                                            <Typography sx={{ fontWeight: 600 }}>{memo.memo_reference_number}</Typography>
                                            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                                                <Chip
                                                    label={memo.status}
                                                    size="small"
                                                    color={memo.status === 'open' ? 'success' : 'default'}
                                                    sx={{ textTransform: 'capitalize', fontWeight: 600 }}
                                                />
                                                <Typography variant="body2" color="text.secondary">
                                                    {moment(memo.created_at).format('DD-MM-YYYY')}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Box>
                    {selectedMemoDetails.length > 0 && (
                        <Box sx={{ mb: 3 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                    Available Items from Selected Memos
                                </Typography>
                                {selectedMemoItems.length > 0 && (
                                    <Chip
                                        label={`${selectedMemoItems.length} item(s) selected`}
                                        color="primary"
                                        variant="outlined"
                                    />
                                )}
                            </Box>
                            {selectedMemoDetails.map((memoDetail: any, memoIndex: number) => {
                                const availableItems = memoDetail.memo_items?.filter((item: any) =>
                                    item.item_status === 'received'
                                ) || [];
                                if (availableItems.length === 0) return null;

                                return (
                                    <Card key={memoIndex} sx={{ mb: 2, border: '1px solid #e9ecef' }}>
                                        <CardHeader
                                            title={
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                                                        {memoDetail.memo_reference_number}
                                                    </Typography>
                                                    <Chip
                                                        label={`${availableItems.length} items`}
                                                        size="small"
                                                        variant="outlined"
                                                        color="primary"
                                                    />
                                                </Box>
                                            }
                                            sx={{ bgcolor: '#f8f9fa', py: 1.5 }}
                                        />
                                        <TableContainer sx={{ maxHeight: 300 }}>
                                            <Table stickyHeader size="small">
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd' }}>SELECT</TableCell>
                                                        <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd' }}>STOCK ID</TableCell>
                                                        <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd' }}>TYPE</TableCell>
                                                        <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd' }}>SHAPE</TableCell>
                                                        <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd' }}>QTY</TableCell>
                                                        <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd' }}>WEIGHT</TableCell>
                                                        <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd' }}>COST/CT</TableCell>
                                                        <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd' }}>TOTAL</TableCell>
                                                        <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#e3f2fd' }}>ACTION</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {availableItems.map((item: any, index: number) => {
                                                        const stockData = item.stock_type === 'diamond' ? item.diamond : item.packet_diamond;
                                                        const stockId = item.stock_type === 'diamond'
                                                            ? stockData?.stock_id
                                                            : stockData?.packet_id;
                                                        const isEditing = editingMemoItems[item.id];
                                                        const editedValues = editedMemoItemValues[item.id] || {};
                                                        const displayWeight = editedValues.weight !== undefined ? editedValues.weight : item.weight;
                                                        const displayCostPerCarat = editedValues.cost_per_carat !== undefined ? editedValues.cost_per_carat : item.cost_per_carat;
                                                        const displayTotal = editedValues.total_cost !== undefined ? editedValues.total_cost : item.total_cost;

                                                        return (
                                                            <TableRow key={index} sx={{ '&:hover': { bgcolor: '#f5f5f5' } }}>
                                                                <TableCell align="center">
                                                                    <Checkbox
                                                                        size="small"
                                                                        checked={selectedMemoItems.some(
                                                                            (selectedItem: any) =>
                                                                                selectedItem.id === item.id
                                                                        )}
                                                                        onChange={() => handleMemoItemCheckboxChange({
                                                                            ...item,
                                                                            stock_id: stockId,
                                                                            shape_id: stockData?.shape_master?.id,
                                                                            shape: stockData?.shape_master?.name,
                                                                            color_id: stockData?.color || null,
                                                                            clarity_id: stockData?.clarity || null,
                                                                            stock_price: item.cost_per_carat,
                                                                            weight: displayWeight,
                                                                            cost_per_carat: displayCostPerCarat,
                                                                            total_cost: displayTotal
                                                                        }, memoDetail.id)}
                                                                        disabled={isEditing}
                                                                    />
                                                                </TableCell>
                                                                <TableCell align="center">
                                                                    <Typography variant="body2" fontWeight={600} color="primary.main">
                                                                        {stockId || 'N/A'}
                                                                    </Typography>
                                                                </TableCell>
                                                                <TableCell align="center">
                                                                    <Chip
                                                                        label={item.stock_type || '—'}
                                                                        color={item.stock_type === 'packet' ? 'secondary' : 'primary'}
                                                                        size="small"
                                                                        sx={{ fontWeight: 600, textTransform: 'uppercase' }}
                                                                    />
                                                                </TableCell>
                                                                <TableCell align="center">{stockData?.shape_master?.name || '—'}</TableCell>
                                                                <TableCell align="center">{item.quantity || '—'}</TableCell>
                                                                <TableCell align="center">
                                                                    {isEditing && item.stock_type === 'packet' ? (
                                                                        <TextField
                                                                            type="number"
                                                                            size="small"
                                                                            value={displayWeight}
                                                                            onChange={(e) => handleMemoItemWeightChange(item.id, parseFloat(e.target.value) || 0, item)}
                                                                            inputProps={{ min: 0.01, step: 0.01 }}
                                                                            sx={{ width: '80px' }}
                                                                        />
                                                                    ) : (
                                                                        <Typography variant="body2" fontWeight={600}>
                                                                            {displayWeight || '—'}
                                                                        </Typography>
                                                                    )}
                                                                </TableCell>
                                                                <TableCell align="center">
                                                                    {isEditing ? (
                                                                        <TextField
                                                                            type="number"
                                                                            size="small"
                                                                            value={displayCostPerCarat}
                                                                            onChange={(e) => handleMemoItemCostPerCaratChange(item.id, parseFloat(e.target.value) || 0, item)}
                                                                            inputProps={{ min: 0.01, step: 0.01 }}
                                                                            sx={{ width: '90px' }}
                                                                        />
                                                                    ) : (
                                                                        <Typography variant="body2" color="success.main" fontWeight={600}>
                                                                            ${displayCostPerCarat || '0.00'}
                                                                        </Typography>
                                                                    )}
                                                                </TableCell>
                                                                <TableCell align="center">
                                                                    {isEditing ? (
                                                                        <TextField
                                                                            type="number"
                                                                            size="small"
                                                                            value={displayTotal}
                                                                            onChange={(e) => handleMemoItemTotalChange(item.id, parseFloat(e.target.value) || 0, item)}
                                                                            inputProps={{ min: 0.01, step: 0.01 }}
                                                                            sx={{ width: '100px' }}
                                                                        />
                                                                    ) : (
                                                                        <Typography variant="body2" fontWeight={600}>
                                                                            ${displayTotal?.toLocaleString() || '0.00'}
                                                                        </Typography>
                                                                    )}
                                                                </TableCell>
                                                                <TableCell align="center">
                                                                    {isEditing ? (
                                                                        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                                                                            <Tooltip title="Save">
                                                                                <IconButton
                                                                                    size="small"
                                                                                    color="success"
                                                                                    onClick={() => handleSaveMemoItemEdit(item.id, item)}
                                                                                >
                                                                                    <CheckIcon fontSize="small" />
                                                                                </IconButton>
                                                                            </Tooltip>
                                                                            <Tooltip title="Cancel">
                                                                                <IconButton
                                                                                    size="small"
                                                                                    color="error"
                                                                                    onClick={() => handleCancelEditMemoItem(item.id)}
                                                                                >
                                                                                    <CloseIcon fontSize="small" />
                                                                                </IconButton>
                                                                            </Tooltip>
                                                                        </Box>
                                                                    ) : (
                                                                        <Tooltip title="Edit">
                                                                            <IconButton
                                                                                size="small"
                                                                                color="primary"
                                                                                onClick={() => handleEditMemoItem(item.id, item)}
                                                                            >
                                                                                <EditIcon fontSize="small" />
                                                                            </IconButton>
                                                                        </Tooltip>
                                                                    )}
                                                                </TableCell>
                                                            </TableRow>
                                                        );
                                                    })}
                                                </TableBody>
                                            </Table>
                                        </TableContainer>
                                    </Card>
                                );
                            })}
                        </Box>
                    )}
                    <Box sx={{ mt: 3 }}>
                        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#2c3e50' }}>
                            Or Add Stock Manually
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                            <Button
                                variant="outlined"
                                onClick={() => handleShowManualForm('diamond')}
                                startIcon={<Icon icon="mdi:diamond-stone" />}
                            >
                                Add Diamond Stock
                            </Button>
                            <Button
                                variant="outlined"
                                color="secondary"
                                onClick={() => handleShowManualForm('packet')}
                                startIcon={<Icon icon="mdi:package-variant" />}
                            >
                                Add Packet Stock
                            </Button>
                        </Box>
                        {showManualForm && (
                            <Box sx={{
                                mt: 2,
                                p: 3,
                                border: '1px solid #e0e0e0',
                                borderRadius: 2,
                                bgcolor: '#fafafa',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                            }}>
                                <Typography variant="subtitle1" sx={{ mb: 3, fontWeight: 600, color: '#2c3e50' }}>
                                    {editingManualItemId ? 'Edit' : 'Add'} {manualFormType === 'diamond' ? 'Diamond' : 'Packet'} Stock
                                </Typography>
                                <Grid container spacing={3}>
                                    <Grid item xs={12} sm={6} md={4}>
                                        <TextField
                                            fullWidth
                                            size="small"
                                            label="Supplier Stock ID *"
                                            placeholder="Enter stock ID"
                                            value={manualFormData.supplier_stock_id || ''}
                                            onChange={(e) => setManualFormData((prev: any) => ({ ...prev, supplier_stock_id: e.target.value }))}
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    bgcolor: 'white'
                                                }
                                            }}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6} md={4}>
                                        <TextField
                                            fullWidth
                                            size="small"
                                            select
                                            label="Shape *"
                                            value={manualFormData.shape || ''}
                                            onChange={(e) => setManualFormData((prev: any) => ({ ...prev, shape: e.target.value }))}
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    bgcolor: 'white'
                                                }
                                            }}
                                        >
                                            <MenuItem value="" disabled>
                                                <em>Select Shape</em>
                                            </MenuItem>
                                            {masterData?.shapeData?.map((option: any) => (
                                                <MenuItem key={option.id} value={option.id}>
                                                    {option.name}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                    </Grid>
                                    <Grid item xs={12} sm={6} md={4}>
                                        <TextField
                                            fullWidth
                                            size="small"
                                            select
                                            label="Color *"
                                            value={manualFormData.color || ''}
                                            onChange={(e) => setManualFormData((prev: any) => ({ ...prev, color: e.target.value }))}
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    bgcolor: 'white'
                                                }
                                            }}
                                        >
                                            <MenuItem value="" disabled>
                                                <em>Select Color</em>
                                            </MenuItem>
                                            {masterData?.colorData?.map((option: any) => (
                                                <MenuItem key={option.id} value={option.id}>
                                                    {option.name}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                    </Grid>
                                    {manualFormType === 'diamond' && (
                                        <Grid item xs={12} sm={6} md={4}>
                                            <TextField
                                                fullWidth
                                                size="small"
                                                select
                                                label="Intensity"
                                                value={manualFormData.intensity || ''}
                                                onChange={(e) => setManualFormData((prev: any) => ({ ...prev, intensity: e.target.value }))}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        bgcolor: 'white'
                                                    }
                                                }}
                                            >
                                                <MenuItem value="">
                                                    <em>Select Intensity</em>
                                                </MenuItem>
                                                {masterData?.colorIntensityData?.map((option: any) => (
                                                    <MenuItem key={option.id} value={option.id}>
                                                        {option.name}
                                                    </MenuItem>
                                                ))}
                                            </TextField>
                                        </Grid>
                                    )}
                                    <Grid item xs={12} sm={6} md={4}>
                                        <TextField
                                            fullWidth
                                            size="small"
                                            select
                                            label="Clarity *"
                                            value={manualFormData.clarity || ''}
                                            onChange={(e) => setManualFormData((prev: any) => ({ ...prev, clarity: e.target.value }))}
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    bgcolor: 'white'
                                                }
                                            }}
                                        >
                                            <MenuItem value="" disabled>
                                                <em>Select Clarity</em>
                                            </MenuItem>
                                            {masterData?.clarityData?.map((option: any) => (
                                                <MenuItem key={option.id} value={option.id}>
                                                    {option.name}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                    </Grid>
                                    {manualFormType === 'packet' && (
                                        <Grid item xs={12} sm={6} md={4}>
                                            <TextField
                                                fullWidth
                                                size="small"
                                                type="number"
                                                label="Quantity (No of Pcs)"
                                                placeholder="0"
                                                value={manualFormData.quantity || ''}
                                                onChange={(e) => setManualFormData((prev: any) => ({ ...prev, quantity: e.target.value }))}
                                                inputProps={{ min: 1, step: 1 }}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        bgcolor: 'white'
                                                    }
                                                }}
                                            />
                                        </Grid>
                                    )}
                                    <Grid item xs={12} sm={6} md={4}>
                                        <TextField
                                            fullWidth
                                            size="small"
                                            type="number"
                                            label="Weight (Carat) *"
                                            placeholder="0.00"
                                            value={manualFormData.weight || ''}
                                            onChange={(e) => setManualFormData((prev: any) => ({ ...prev, weight: e.target.value }))}
                                            inputProps={{ min: 0.01, step: 0.01 }}
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    bgcolor: 'white'
                                                }
                                            }}
                                        />
                                    </Grid>
                                    {manualFormType === 'packet' && (
                                        <Grid item xs={12} sm={6} md={4}>
                                            <TextField
                                                fullWidth
                                                size="small"
                                                label="Measurement"
                                                placeholder="Enter measurement"
                                                value={manualFormData.measurement || ''}
                                                onChange={(e) => setManualFormData((prev: any) => ({ ...prev, measurement: e.target.value }))}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        bgcolor: 'white'
                                                    }
                                                }}
                                            />
                                        </Grid>
                                    )}
                                    {manualFormType === 'diamond' && (
                                        <Grid item xs={12} sm={6} md={4}>
                                            <TextField
                                                fullWidth
                                                size="small"
                                                select
                                                label="Lab"
                                                value={manualFormData.lab || ''}
                                                onChange={(e) => setManualFormData((prev: any) => ({ ...prev, lab: e.target.value }))}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        bgcolor: 'white'
                                                    }
                                                }}
                                            >
                                                <MenuItem value="">
                                                    <em>Select Lab</em>
                                                </MenuItem>
                                                {masterData?.labData?.map((option: any) => (
                                                    <MenuItem key={option.id} value={option.id}>
                                                        {option.name}
                                                    </MenuItem>
                                                ))}
                                            </TextField>
                                        </Grid>
                                    )}
                                    {manualFormType === 'diamond' && (
                                        <Grid item xs={12} sm={6} md={4}>
                                            <TextField
                                                fullWidth
                                                size="small"
                                                label="Report Number"
                                                placeholder="Enter report number"
                                                value={manualFormData.report || ''}
                                                onChange={(e) => setManualFormData((prev: any) => ({ ...prev, report: e.target.value }))}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        bgcolor: 'white'
                                                    }
                                                }}
                                            />
                                        </Grid>
                                    )}
                                    <Grid item xs={12} sm={6} md={4}>
                                        <TextField
                                            fullWidth
                                            size="small"
                                            type="number"
                                            label="Cost *"
                                            placeholder="0.00"
                                            value={manualFormData.cost_per_carat || ''}
                                            onChange={(e) => setManualFormData((prev: any) => ({ ...prev, cost_per_carat: e.target.value }))}
                                            inputProps={{ min: 0.01, step: 0.01 }}
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    bgcolor: 'white'
                                                }
                                            }}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6} md={4}>
                                        <TextField
                                            fullWidth
                                            size="small"
                                            type="number"
                                            label="Rate *"
                                            placeholder="0.00"
                                            value={manualFormData.rate || ''}
                                            onChange={(e) => setManualFormData((prev: any) => ({ ...prev, rate: e.target.value }))}
                                            inputProps={{ min: 0.01, step: 0.01 }}
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    bgcolor: 'white'
                                                }
                                            }}
                                        />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <TextField
                                            fullWidth
                                            size="small"
                                            label="Notes"
                                            placeholder="Add any notes..."
                                            value={manualFormData.notes || ''}
                                            onChange={(e) => setManualFormData((prev: any) => ({ ...prev, notes: e.target.value }))}
                                            multiline
                                            rows={2}
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    bgcolor: 'white'
                                                }
                                            }}
                                        />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 1 }}>
                                            <Button
                                                variant="outlined"
                                                onClick={() => {
                                                    setShowManualForm(false);
                                                    setManualFormData({});
                                                    setEditingManualItemId(null);
                                                }}
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                variant="contained"
                                                onClick={handleSaveManualItem}
                                                startIcon={<Icon icon="mdi:content-save" />}
                                            >
                                                {editingManualItemId ? 'Update Item' : 'Save Item'}
                                            </Button>
                                        </Box>
                                    </Grid>
                                </Grid>
                            </Box>
                        )}
                        {manuallyAddedItems.length > 0 && (
                            <Box sx={{ mt: 3 }}>
                                <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                                    Manually Added Items ({manuallyAddedItems.length})
                                </Typography>
                                <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
                                    <Table stickyHeader size="small">
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>Type</TableCell>
                                                <TableCell>Stock ID</TableCell>
                                                <TableCell>Shape</TableCell>
                                                <TableCell>Color</TableCell>
                                                <TableCell>Intensity</TableCell>
                                                <TableCell>Clarity</TableCell>
                                                <TableCell>Lab</TableCell>
                                                <TableCell>Report</TableCell>
                                                <TableCell>Measurement</TableCell>
                                                <TableCell>Weight</TableCell>
                                                <TableCell>Quantity</TableCell>
                                                <TableCell>Cost/Carat</TableCell>
                                                <TableCell>Rate</TableCell>
                                                <TableCell>Action</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {manuallyAddedItems.map((item: any) => (
                                                <TableRow key={item.id}>
                                                    <TableCell>
                                                        <Chip
                                                            label={item.stock_type === 'diamond' ? 'Diamond' : 'Packet'}
                                                            size="small"
                                                            color={item.stock_type === 'diamond' ? 'primary' : 'secondary'}
                                                        />
                                                    </TableCell>
                                                    <TableCell>{item.supplier_stock_id}</TableCell>
                                                    <TableCell>{item.shape_name}</TableCell>
                                                    <TableCell>{item.color_name}</TableCell>
                                                    <TableCell>{item.intensity_name || '-'}</TableCell>
                                                    <TableCell>{item.clarity_name || '-'}</TableCell>
                                                    <TableCell>{item.lab_name || '-'}</TableCell>
                                                    <TableCell>{item.report || '-'}</TableCell>
                                                    <TableCell>{item.measurement || '-'}</TableCell>
                                                    <TableCell>{item.weight}</TableCell>
                                                    <TableCell>{item.quantity || '-'}</TableCell>
                                                    <TableCell>{item.cost_per_carat}</TableCell>
                                                    <TableCell>{item.rate}</TableCell>
                                                    <TableCell>
                                                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                                                            <Tooltip title="Edit Item">
                                                                <IconButton
                                                                    size="small"
                                                                    color="primary"
                                                                    onClick={() => handleEditManualItem(item)}
                                                                >
                                                                    <EditIcon fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                            <Tooltip title="Remove Item">
                                                                <IconButton
                                                                    size="small"
                                                                    color="error"
                                                                    onClick={() => handleRemoveManualItem(item.id)}
                                                                >
                                                                    <Icon icon="mdi:delete" />
                                                                </IconButton>
                                                            </Tooltip>
                                                        </Box>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Box>
                        )}
                    </Box>
                </Box>
            </DialogContent>
            <DialogActions sx={{ p: 3, borderTop: '1px solid #e9ecef' }}>
                <Button
                    onClick={onClose}
                    variant="outlined"
                    sx={{ fontWeight: 500 }}
                    disabled={memoStockLoading}
                >
                    Cancel
                </Button>
                <Button
                    onClick={handleAddStockFromMemo}
                    variant="contained"
                    color="primary"
                    startIcon={memoStockLoading ? <Icon icon="eos-icons:loading" /> : <Icon icon="mdi:check" />}
                    disabled={memoStockLoading || (selectedMemoItems.length === 0 && manuallyAddedItems.length === 0)}
                    sx={{ fontWeight: 500, ml: 2 }}
                >
                    {memoStockLoading ? 'Adding...' : 'Add Selected Items'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default AddStockFromOldMemoDialog;
