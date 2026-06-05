import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import Router from "next/router";
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import toast from "react-hot-toast";
import {
    Box,
    Button,
    Card,
    CardContent,
    CardHeader,
    Grid,
    Typography,
    IconButton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    RadioGroup,
    FormControlLabel,
    Radio,
    FormControl,
    FormLabel,
} from "@mui/material";
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import DownloadIcon from '@mui/icons-material/Download';
import UploadIcon from '@mui/icons-material/Upload';
import DescriptionIcon from '@mui/icons-material/Description';
import Icon from 'src/@core/components/icon';
import * as XLSX from 'sheetjs-style';
import {
    ADD_PURCHASE_INVOICE,
    COMPANY_LIST,
    CUSTOMER_DROP_DOWN,
    GET_All_MASTER_FILTER,
    GET_SINGLE_MASTER
} from "src/services/AdminServices";
import { DEFAULT_STATUS_CODE_SUCCESS } from "src/AppConstants";
import { localStorageUtils } from "src/utils/localStorageUtils";
import InputControlField from "src/customComponents/InputControlledField";
import DateControlFieldForm from 'src/customComponents/dateControlledField';
import SelectControlField from "src/customComponents/SelectControlledField";
import FileUploadControlField from "src/customComponents/FileUploadControlField";
import AddStockDialog from "src/customComponents/AddStockDialog";
import BackArrow from "src/customComponents/components/back-arrow";

const Schema = yup.object().shape({
    company: yup.string().required('Company is required'),
    supplier: yup.string().required('Supplier is required'),
    invoice_number: yup.string().required('Invoice number is required'),
    purchase_date: yup.string().required('Purchase date is required'),
    report_date: yup.string().nullable(),
    notes: yup.string().nullable(),

    // payment_terms: yup.string().nullable(),
    // shipping_terms: yup.string().nullable(),
    // payment_method: yup.string().nullable(),
    // paid_amount: yup.number().nullable().min(0, 'Paid amount must be greater than or equal to 0'),
    // payment_notes: yup.string().nullable(),
});

const AdminSchema = yup.object().shape({
    supplier: yup.string().required('Supplier is required'),
    invoice_number: yup.string().required('Invoice number is required'),
    purchase_date: yup.string().required('Purchase date is required'),
    report_date: yup.string().nullable(),
    notes: yup.string().nullable(),

    // payment_terms: yup.string().nullable(),
    // shipping_terms: yup.string().nullable(),
    // payment_method: yup.string().nullable(),
    // paid_amount: yup.number().nullable().min(0, 'Paid amount must be greater than or equal to 0'),
    // payment_notes: yup.string().nullable(),
});

const defaultValues = {
    company: '',
    supplier: '',
    invoice_number: '',
    purchase_date: '',
    report_date: '',
    notes: '',
    attachment: null,

    // payment_terms: '',
    // shipping_terms: '',
    // payment_method: '',
    // paid_amount: '',
    // payment_notes: '',
    // payment_proof: null,
};

interface DiamondRow {
    id: string;
    quantity: number;
    weight: number;
    cost_per_carat: number;
    rate: number;
    shape: string;
    color: string;
    w_color: string;
    clarity: string;
    lab: string;
    polish: string;
    symmetry: string;
    fluorescence: string;
    supplier_stock_id: string;
    color_intensity: string;
    growth_type: string;
    eye_clean: string;
    treatment: string;
    country: string;
    state: string;
    city: string;
    notes: string;
    shape_name?: string;
    color_name?: string;
    w_color_name?: string;
    clarity_name?: string;
    lab_name?: string;
    intensity_name?: string;
    measurement: string;
    report: string;
    intensity: string;
}

interface PacketRow {
    id: string;
    supplier_stock_id: string;
    quantity: number;
    weight: number;
    shape: string;
    color: string;
    w_color: string;
    clarity: string;
    cost_per_carat: number;
    notes: string;
    shape_name?: string;
    color_name?: string;
    w_color_name?: string;
    clarity_name?: string;
    rate: number;
    measurement: string;
}

const CreatePurchaseInvoice = () => {

    const [companyList, setCompanyList] = useState([]);
    const [supplierData, setSupplierData] = useState([]);
    const [masterData, setMasterData] = useState<Record<string, any>>({});
    const [paymentMethodData, setPaymentMethodData] = useState([]);
    const [diamondRows, setDiamondRows] = useState<DiamondRow[]>([]);
    const [packetRows, setPacketRows] = useState<PacketRow[]>([]);
    const [loading, setLoading] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogType, setDialogType] = useState<'diamond' | 'packet'>('diamond');
    const [editingData, setEditingData] = useState<any>();

    const [exportDialogOpen, setExportDialogOpen] = useState(false);
    const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
    const [importDialogOpen, setImportDialogOpen] = useState(false);
    const [exportType, setExportType] = useState<'diamond' | 'packet'>('diamond');
    const [templateType, setTemplateType] = useState<'diamond' | 'packet'>('diamond');
    const [importType, setImportType] = useState<'diamond' | 'packet'>('diamond');
    const [importFile, setImportFile] = useState<File | null>(null);

    const totalAmount = diamondRows.reduce((sum, row) => sum + (row.cost_per_carat * row.weight), 0);
    const totalPacketAmount = packetRows.reduce((sum, row) => sum + (row.cost_per_carat * row.weight), 0);
    const grandTotal = totalAmount + totalPacketAmount;
    const userRole = localStorageUtils.getUserRole();
    const {
        control,
        reset,
        handleSubmit,
        clearErrors,
        setValue,
        watch,
        formState: { errors }
    } = useForm<any>({
        defaultValues,
        resolver: yupResolver(userRole?.roleId == 0 ? Schema : AdminSchema)
    });
    const purchaseDate = watch('purchase_date');
    const reportDate = watch('report_date');
    const previousPurchaseDateRef = useRef(defaultValues.purchase_date);

    const getCompanyDropDownApi = async () => {
        try {
            const data = await COMPANY_LIST();
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                const options = data?.data?.map((item: any) => ({
                    value: item.id,
                    label: item.name,
                }));
                setCompanyList(options);
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        }
    };

    const getSupplierDropDownApi = async () => {
        try {
            const data = await CUSTOMER_DROP_DOWN();
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                const options = data?.data?.map((item: any) => ({
                    value: item.id,
                    label: item.company_name,
                }));
                setSupplierData(options);
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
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

    const getPaymentMethodDataApi = async () => {
        try {
            const data = await GET_SINGLE_MASTER('payment_method');
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                const options = data?.data?.map((item: any) => ({
                    value: item.id,
                    label: item.name,
                }));
                setPaymentMethodData(options);
            } else {
                toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        }
    };

    const addPurchaseInvoiceApi = async (data: any) => {
        setLoading(true);

        const payload = {
            supplier_id: String(data?.supplier),
            ...(data?.company && { company_id: String(data?.company) }),
            invoice_number: data?.invoice_number,
            purchase_date: data?.purchase_date,
            due_date: data?.report_date || "",
            notes: data?.notes || "",
            ...(data?.attachment && { attachment: data?.attachment }),

            // payment_terms: data?.payment_terms || "",
            // shipping_terms: data?.shipping_terms || "",
            // payment_method: data?.payment_method || "",
            // paid_amount: data?.paid_amount || 0,
            // payment_notes: data?.payment_notes || "",
            // ...(data?.payment_proof && { payment_proof: data?.payment_proof }),
            diamonds: diamondRows?.map((row: DiamondRow) => ({
                supplier_stock_id: row.supplier_stock_id,
                color_intensity: row.intensity || "",
                lab: row.lab || "",
                report: row.report,
                quantity: row.quantity || 1,
                weight: row.weight,
                cost_per_carat: row.cost_per_carat,
                rate: row.rate,
                shape: row.shape,
                ...(row.color && { color: row.color }),
                ...(row.w_color && { w_color: row.w_color }),
                clarity: row.clarity,
                notes: row.notes || ""
            })),
            packet_diamonds: packetRows?.map((row: PacketRow) => {
                const [measurementLength, measurementWidth, measurementDepth] = row.measurement
                    ? row.measurement.split(/\s*[xX]\s*/).map((v: string) => v.trim())
                    : [undefined, undefined, undefined];

                return {
                    supplier_stock_id: row.supplier_stock_id,
                    quantity: row.quantity || 0,
                    weight: row.weight,
                    shape: row.shape,
                    ...(row.color && { color: row.color }),
                    ...(row.w_color && { w_color: row.w_color }),
                    clarity: row.clarity,
                    cost_per_carat: row.cost_per_carat,
                    rate: row.rate,
                    notes: row.notes || "",
                    ...(row.measurement && {
                        measurement_length: measurementLength,
                        measurement_width: measurementWidth,
                        measurement_depth: measurementDepth
                    })
                };
            }),
        }

        try {
            const data = await ADD_PURCHASE_INVOICE(payload);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                toast.success("Purchase Invoice created successfully");
                window.close();
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        } finally {
            setLoading(false);
        }
    };

    const openAddDiamondDialog = () => {
        setEditingData(null);
        setDialogType('diamond');
        setDialogOpen(true);
    };

    const openEditDiamondDialog = (diamond: DiamondRow) => {
        setEditingData(diamond);
        setDialogType('diamond');
        setDialogOpen(true);
    };

    const openAddPacketDialog = () => {
        setEditingData(null);
        setDialogType('packet');
        setDialogOpen(true);
    };

    const openEditPacketDialog = (packet: PacketRow) => {
        setEditingData(packet);
        setDialogType('packet');
        setDialogOpen(true);
    };

    const handleDialogClose = () => {
        setDialogOpen(false);
        setEditingData(null);
    };

    const getNameFromMasterData = (type: string, id: string) => {
        const dataMap: Record<string, any> = {
            shape: masterData?.shapeData?.map((item: any) => ({
                value: item.id,
                label: item.name,
            })),
            color: masterData?.colorData?.map((item: any) => ({
                value: item.id,
                label: item.name,
            })),
            w_color: masterData?.wColorData?.map((item: any) => ({
                value: item.id,
                label: item.name,
            })),
            clarity: masterData?.clarityData?.map((item: any) => ({
                value: item.id,
                label: item.name,
            })),
            lab: masterData?.labData?.map((item: any) => ({
                value: item.id,
                label: item.name,
            })),
            intensity: masterData?.colorIntensityData?.map((item: any) => ({
                value: item.id,
                label: item.name,
            })),
        };
        const found = dataMap[type]?.find((item: any) => item.value.toString() === id.toString());

        return found?.label || id;
    };

    const handleStockSubmit = (data: any) => {
        if (dialogType === 'diamond') {
            const diamondData: DiamondRow = {
                id: editingData?.id || Date.now().toString(),
                ...data,
                quantity: data.quantity || 1,
                shape_name: getNameFromMasterData('shape', data.shape),
                color_name: data.color ? getNameFromMasterData('color', data.color) : '',
                w_color_name: data.w_color ? getNameFromMasterData('w_color', data.w_color) : '',
                clarity_name: getNameFromMasterData('clarity', data.clarity),
                lab_name: data.lab ? getNameFromMasterData('lab', data.lab) : '',
                intensity_name: data.intensity ? getNameFromMasterData('intensity', data.intensity) : '',
            };

            if (editingData) {
                setDiamondRows(diamondRows.map(row =>
                    row.id === editingData.id ? diamondData : row
                ));
                toast.success('Diamond updated successfully');
            } else {
                setDiamondRows([...diamondRows, diamondData]);
                toast.success('Diamond added successfully');
            }
        } else {
            const packetData: PacketRow = {
                id: editingData?.id || Date.now().toString(),
                ...data,
                shape_name: getNameFromMasterData('shape', data.shape),
                color_name: data.color ? getNameFromMasterData('color', data.color) : '',
                w_color_name: data.w_color ? getNameFromMasterData('w_color', data.w_color) : '',
                clarity_name: getNameFromMasterData('clarity', data.clarity),
            };

            if (editingData) {
                setPacketRows(packetRows.map(row =>
                    row.id === editingData.id ? packetData : row
                ));
                toast.success('Packet updated successfully');
            } else {
                setPacketRows([...packetRows, packetData]);
                toast.success('Packet added successfully');
            }
        }

        handleDialogClose();
    };

    const removeDiamondRow = (id: string) => {
        setDiamondRows(diamondRows.filter(row => row.id !== id));
        toast.success('Diamond removed successfully');
    };

    const removePacketRow = (id: string) => {
        setPacketRows(packetRows.filter(row => row.id !== id));
        toast.success('Packet removed successfully');
    };

    const onSubmit = (data: any) => {
        if (diamondRows.length === 0 && packetRows.length === 0) {
            toast.error("Please add at least one diamond or packet");

            return;
        }
        const invalidRows = diamondRows.filter(row =>
            !row.weight ||
            !row.cost_per_carat ||
            !row.rate ||
            !row.shape ||
            (!row.color && !row.w_color) ||
            !row.supplier_stock_id
        );

        if (invalidRows.length > 0) {
            toast.error("Please fill all required fields in diamond rows");

            return;
        }
        addPurchaseInvoiceApi(data);
    };

    const handleExportData = () => {
        const dataToExport = exportType === 'diamond' ? diamondRows : packetRows;

        if (dataToExport.length === 0) {
            toast.error(`No ${exportType} data to export`);

            return;
        }

        let exportData: any[] = [];

        if (exportType === 'diamond') {
            exportData = diamondRows.map(row => ({
                'Supplier Stock ID': row.supplier_stock_id,
                'Shape': row.shape_name || row.shape,
                'Weight (Carat)': row.weight,
                'Fancy Color': row.color_name || row.color,
                'Color': row.w_color_name || row.w_color || '',
                'Intensity': row.intensity_name || row.intensity || '',
                'Clarity': row.clarity_name || row.clarity,
                'Lab': row.lab_name || row.lab || '',
                'Report Number': row.report || '',
                'Cost Per Carat': row.cost_per_carat,
                'Rate': row.rate,
                'Notes': row.notes || '',
            }));
        } else {
            exportData = packetRows.map(row => ({
                'Supplier Stock ID': row.supplier_stock_id,
                'Shape': row.shape_name || row.shape,
                'Fancy Color': row.color_name || row.color,
                'Color': row.w_color_name || row.w_color || '',
                'Clarity': row.clarity_name || row.clarity,
                'Quantity': row.quantity || '',
                'Weight (Carat)': row.weight,
                'Measurement': row.measurement || '',
                'Cost Per Carat': row.cost_per_carat,
                'Rate': row.rate,
                'Notes': row.notes || '',
            }));
        }

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, exportType === 'diamond' ? 'Diamonds' : 'Packets');

        const fileName = `${exportType}_data_${new Date().getTime()}.xlsx`;
        XLSX.writeFile(workbook, fileName);

        toast.success(`${exportType} data exported successfully`);
        setExportDialogOpen(false);
    };

    const handleDownloadTemplate = () => {
        let templateData: any[] = [];

        if (templateType === 'diamond') {
            templateData = [{
                'Supplier Stock ID': '',
                'Shape': '',
                'Weight (Carat)': '',
                'Fancy Color': '',
                'Color': '',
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
                'Fancy Color': '',
                'Color': '',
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

        const fileName = `${templateType}_template.xlsx`;
        XLSX.writeFile(workbook, fileName);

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
            reader.onload = (e) => {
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
                const expectedDiamondHeaders = [
                    'Supplier Stock ID', 'Shape', 'Weight (Carat)', 'Fancy Color', 'Color', 'Intensity',
                    'Clarity', 'Lab', 'Report Number', 'Cost Per Carat', 'Rate', 'Notes'
                ];
                const expectedPacketHeaders = [
                    'Supplier Stock ID', 'Shape', 'Fancy Color', 'Color', 'Clarity', 'Quantity',
                    'Weight (Carat)', 'Measurement', 'Cost Per Carat', 'Rate', 'Notes'
                ];
                const expectedHeaders = importType === 'diamond' ? expectedDiamondHeaders : expectedPacketHeaders;

                const missingHeaders = expectedHeaders.filter(header => !fileHeaders.includes(header));
                if (missingHeaders.length > 0) {
                    toast.error(`Invalid template format. Missing columns: ${missingHeaders.join(', ')}`);

                    return;
                }

                const extraHeaders = fileHeaders.filter(header => !expectedHeaders.includes(header));
                if (extraHeaders.length > 0) {
                    toast.error(`Invalid template format. Extra columns found: ${extraHeaders.join(', ')}. Please use only the template columns.`);

                    return;
                }

                const getMasterDataId = (type: string, name: string) => {
                    if (!name) return '';

                    const dataMap: Record<string, any> = {
                        shape: masterData?.shapeData?.map((item: any) => ({
                            id: item.id,
                            name: item.name.toLowerCase().trim(),
                        })),
                        color: masterData?.colorData?.map((item: any) => ({
                            id: item.id,
                            name: item.name.toLowerCase().trim(),
                        })),
                        w_color: masterData?.wColorData?.map((item: any) => ({
                            id: item.id,
                            name: item.name.toLowerCase().trim(),
                        })),
                        clarity: masterData?.clarityData?.map((item: any) => ({
                            id: item.id,
                            name: item.name.toLowerCase().trim(),
                        })),
                        lab: masterData?.labData?.map((item: any) => ({
                            id: item.id,
                            name: item.name.toLowerCase().trim(),
                        })),
                        intensity: masterData?.colorIntensityData?.map((item: any) => ({
                            id: item.id,
                            name: item.name.toLowerCase().trim(),
                        })),
                    };
                    const found = dataMap[type]?.find((item: any) =>
                        item.name === name?.toString().toLowerCase().trim()
                    );

                    if (type === 'lab' || type === 'intensity') {
                        return found?.id || name;
                    }

                    return found?.id || '';
                };

                if (importType === 'diamond') {
                    const requiredFields = ['Supplier Stock ID', 'Shape', 'Weight (Carat)', 'Clarity', 'Cost Per Carat', 'Rate'];
                    const errors: string[] = [];

                    jsonData.forEach((row: any, index: number) => {
                        requiredFields.forEach(field => {
                            if (!row[field] || row[field].toString().trim() === '') {
                                errors.push(`Row ${index + 2}: Missing ${field}`);
                            }
                        });
                        if ((!row['Fancy Color'] || row['Fancy Color'].toString().trim() === '') &&
                            (!row['Color'] || row['Color'].toString().trim() === '')) {
                            errors.push(`Row ${index + 2}: Either Fancy Color or Color is required`);
                        }
                    });

                    if (errors.length > 0) {
                        toast.error(`Validation failed:\n${errors.slice(0, 5).join('\n')}${errors.length > 5 ? '\n...and more' : ''}`);

                        return;
                    }

                    const importedDiamonds: DiamondRow[] = jsonData.map((row: any, index: number) => {
                        const shapeId = getMasterDataId('shape', row['Shape']);
                        const colorId = row['Fancy Color'] ? getMasterDataId('color', row['Fancy Color']) : '';
                        const wColorId = row['Color'] ? getMasterDataId('w_color', row['Color']) : '';
                        const clarityId = getMasterDataId('clarity', row['Clarity']);
                        const labValue = getMasterDataId('lab', row['Lab']);
                        const intensityValue = getMasterDataId('intensity', row['Intensity']);

                        if (!shapeId) {
                            errors.push(`Row ${index + 2}: Shape "${row['Shape']}" not found in master data`);
                        }
                        if (!clarityId) {
                            errors.push(`Row ${index + 2}: Clarity "${row['Clarity']}" not found in master data`);
                        }

                        return {
                            id: Date.now().toString() + index,
                            supplier_stock_id: row['Supplier Stock ID'],
                            shape: shapeId,
                            weight: parseFloat(row['Weight (Carat)']),
                            color: colorId,
                            w_color: wColorId,
                            intensity: intensityValue || '',
                            clarity: clarityId,
                            lab: labValue || '',
                            report: row['Report Number'] || '',
                            cost_per_carat: parseFloat(row['Cost Per Carat']),
                            rate: parseFloat(row['Rate']),
                            quantity: 1,
                            polish: '',
                            symmetry: '',
                            fluorescence: '',
                            color_intensity: '',
                            growth_type: '',
                            eye_clean: '',
                            treatment: '',
                            country: '',
                            state: '',
                            city: '',
                            notes: row['Notes'] || '',
                            shape_name: row['Shape'] || '',
                            color_name: row['Fancy Color'] || '',
                            w_color_name: row['Color'] || '',
                            clarity_name: row['Clarity'] || '',
                            lab_name: row['Lab'] || '',
                            intensity_name: row['Intensity'] || '',
                            measurement: '',
                        };
                    });

                    if (errors.length > 0) {
                        toast.error(`Validation failed:\n${errors.slice(0, 5).join('\n')}${errors.length > 5 ? '\n...and more' : ''}`);

                        return;
                    }

                    const updatedDiamonds = [...diamondRows];
                    importedDiamonds.forEach(importedDiamond => {
                        const existingIndex = updatedDiamonds.findIndex(
                            d => d.supplier_stock_id === importedDiamond.supplier_stock_id
                        );
                        if (existingIndex !== -1) {
                            updatedDiamonds[existingIndex] = {
                                ...updatedDiamonds[existingIndex],
                                ...importedDiamond,
                                id: updatedDiamonds[existingIndex].id,
                            };
                        } else {
                            updatedDiamonds.push(importedDiamond);
                        }
                    });

                    setDiamondRows(updatedDiamonds);
                    toast.success(`Successfully imported ${importedDiamonds.length} diamond(s)`);
                } else {
                    const requiredFields = ['Supplier Stock ID', 'Shape', 'Weight (Carat)', 'Clarity', 'Cost Per Carat', 'Rate'];
                    const errors: string[] = [];

                    jsonData.forEach((row: any, index: number) => {
                        requiredFields.forEach(field => {
                            if (!row[field] || row[field].toString().trim() === '') {
                                errors.push(`Row ${index + 2}: Missing ${field}`);
                            }
                        });
                        if ((!row['Fancy Color'] || row['Fancy Color'].toString().trim() === '') &&
                            (!row['Color'] || row['Color'].toString().trim() === '')) {
                            errors.push(`Row ${index + 2}: Either Fancy Color or Color is required`);
                        }
                    });

                    if (errors.length > 0) {
                        toast.error(`Validation failed:\n${errors.slice(0, 5).join('\n')}${errors.length > 5 ? '\n...and more' : ''}`);

                        return;
                    }

                    const importedPackets: PacketRow[] = jsonData.map((row: any, index: number) => {
                        const shapeId = getMasterDataId('shape', row['Shape']);
                        const colorId = row['Fancy Color'] ? getMasterDataId('color', row['Fancy Color']) : '';
                        const wColorId = row['Color'] ? getMasterDataId('w_color', row['Color']) : '';
                        const clarityId = getMasterDataId('clarity', row['Clarity']);

                        if (!shapeId) {
                            errors.push(`Row ${index + 2}: Shape "${row['Shape']}" not found in master data`);
                        }
                        if (!clarityId) {
                            errors.push(`Row ${index + 2}: Clarity "${row['Clarity']}" not found in master data`);
                        }

                        return {
                            id: Date.now().toString() + index,
                            supplier_stock_id: row['Supplier Stock ID'] || '',
                            shape: shapeId,
                            color: colorId,
                            w_color: wColorId,
                            clarity: clarityId,
                            quantity: parseInt(row['Quantity']) || 0,
                            weight: parseFloat(row['Weight (Carat)']) || 0,
                            measurement: row['Measurement'] || '',
                            cost_per_carat: parseFloat(row['Cost Per Carat']) || 0,
                            rate: parseFloat(row['Rate']) || 0,
                            notes: row['Notes'] || '',
                            shape_name: row['Shape'] || '',
                            color_name: row['Fancy Color'] || '',
                            w_color_name: row['Color'] || '',
                            clarity_name: row['Clarity'] || '',
                        };
                    });

                    if (errors.length > 0) {
                        toast.error(`Validation failed:\n${errors.slice(0, 5).join('\n')}${errors.length > 5 ? '\n...and more' : ''}`);

                        return;
                    }

                    const updatedPackets = [...packetRows];
                    importedPackets.forEach(importedPacket => {
                        const existingIndex = updatedPackets.findIndex(
                            p => p.supplier_stock_id === importedPacket.supplier_stock_id
                        );
                        if (existingIndex !== -1) {
                            updatedPackets[existingIndex] = {
                                ...updatedPackets[existingIndex],
                                ...importedPacket,
                                id: updatedPackets[existingIndex].id,
                            };
                        } else {
                            updatedPackets.push(importedPacket);
                        }
                    });

                    setPacketRows(updatedPackets);
                    toast.success(`Successfully imported ${importedPackets.length} packet(s)`);
                }

                setImportDialogOpen(false);
                setImportFile(null);
            };

            reader.readAsBinaryString(importFile);
        } catch (error) {
            toast.error('Error importing file. Please check the file format.');
            console.error('Import error:', error);
        }
    };

    useEffect(() => {
        getCompanyDropDownApi();
        getSupplierDropDownApi();
        getAllMasterDataApi();
        getPaymentMethodDataApi();
    }, []);

    useEffect(() => {
        const previousPurchaseDate = previousPurchaseDateRef.current;

        const shouldClearReportDateWhenInvoiceSelected = !previousPurchaseDate && purchaseDate && reportDate;
        const isReportDateBeforeInvoiceDate = purchaseDate && reportDate && reportDate < purchaseDate;

        if (shouldClearReportDateWhenInvoiceSelected || isReportDateBeforeInvoiceDate) {
            setValue('report_date', '', { shouldDirty: true, shouldValidate: false });
            clearErrors('report_date');
        }

        previousPurchaseDateRef.current = purchaseDate;
    }, [clearErrors, purchaseDate, reportDate, setValue]);

    useEffect(() => {
        getCompanyDropDownApi();
        getSupplierDropDownApi();
        getAllMasterDataApi();
        getPaymentMethodDataApi();
    }, []);

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <BackArrow size='md' />
                <h2 style={{ marginTop: 10, marginBottom: 10 }}>Back</h2>
            </Box>

            <Card>
                <CardHeader title='Create Purchase Invoice' />
                <CardContent>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <Grid container spacing={2} sx={{ mb: 5 }}>
                            {userRole?.roleId == 0 && (
                                <Grid item xs={12} sm={6} md={3}>
                                    <SelectControlField
                                        fullWidth
                                        label="Company *"
                                        fieldName="company"
                                        control={control}
                                        errors={errors}
                                        options={companyList}
                                    />
                                </Grid>
                            )}
                            <Grid item xs={12} sm={6} md={userRole?.roleId == 0 ? 3 : 6}>
                                <SelectControlField
                                    fullWidth
                                    label="Supplier *"
                                    fieldName="supplier"
                                    control={control}
                                    errors={errors}
                                    options={supplierData}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <InputControlField
                                    checkEValidation={false}
                                    label='Invoice Number *'
                                    errors={errors}
                                    fieldName='invoice_number'
                                    control={control}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <DateControlFieldForm
                                    label='Invoice Date *'
                                    errors={errors}
                                    fieldName='purchase_date'
                                    control={control}
                                    allowPast={true}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <DateControlFieldForm
                                    label='Report Date'
                                    errors={errors}
                                    fieldName='report_date'
                                    control={control}
                                    allowPast={true}
                                    minDate={purchaseDate || undefined}
                                />
                            </Grid>
                            {/* <Grid item xs={12} sm={6} md={3}>
                                <InputControlField
                                    checkEValidation={false}
                                    label='Payment Terms'
                                    errors={errors}
                                    fieldName='payment_terms'
                                    control={control}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <InputControlField
                                    checkEValidation={false}
                                    label='Shipping Terms'
                                    errors={errors}
                                    fieldName='shipping_terms'
                                    control={control}
                                />
                            </Grid> */}
                            <Grid item xs={12} sm={6} md={3}>
                                <FileUploadControlField
                                    label="Attachment"
                                    fieldName="attachment"
                                    control={control}
                                    errors={{}}
                                    accept="*/*"
                                    required={false}
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <InputControlField
                                    checkEValidation={false}
                                    label='Notes'
                                    errors={errors}
                                    fieldName='notes'
                                    control={control}
                                />
                            </Grid>
                            {/* <Grid item xs={12}>
                                <Typography variant="h6" sx={{ fontWeight: 300, color: '#495057', mb: 2, mt: 2 }}>
                                    Payment Information
                                </Typography>
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <SelectControlField
                                    fullWidth
                                    label="Payment Method"
                                    fieldName="payment_method"
                                    control={control}
                                    errors={errors}
                                    options={paymentMethodData}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <InputControlField
                                    label="Paid Amount"
                                    type="number"
                                    errors={errors}
                                    fieldName="paid_amount"
                                    control={control}
                                    placeholder="0.00"
                                    InputProps={{
                                        inputProps: { min: 0, step: 0.01 }
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <InputControlField
                                    checkEValidation={false}
                                    label="Payment Notes"
                                    errors={errors}
                                    fieldName="payment_notes"
                                    control={control}
                                    multiline
                                    maxRows={3}
                                    placeholder="Payment specific notes..."
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <FileUploadControlField
                                    label="Payment Proof"
                                    fieldName="payment_proof"
                                    control={control}
                                    errors={{}}
                                    accept="image/*,application/pdf"
                                    required={false}
                                />
                            </Grid> */}
                        </Grid>
                        <Box sx={{ mt: 4 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                <Typography variant="h6">{diamondRows.length > 0 ? 'Diamonds' : ''}</Typography>
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <Button
                                        variant="outlined"
                                        startIcon={<DownloadIcon />}
                                        onClick={() => setExportDialogOpen(true)}
                                    >
                                        Export Data
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        startIcon={<DescriptionIcon />}
                                        onClick={() => setTemplateDialogOpen(true)}
                                    >
                                        Download Template
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        startIcon={<UploadIcon />}
                                        onClick={() => setImportDialogOpen(true)}
                                    >
                                        Import Data
                                    </Button>
                                    <Button
                                        variant="contained"
                                        startIcon={<AddIcon />}
                                        onClick={openAddDiamondDialog}
                                    >
                                        Add Diamond
                                    </Button>
                                    <Button
                                        variant="contained"
                                        startIcon={<AddIcon />}
                                        onClick={openAddPacketDialog}
                                    >
                                        Add Packet
                                    </Button>
                                </Box>
                            </Box>
                            {diamondRows.length > 0 && (
                                <TableContainer component={Paper} sx={{ maxHeight: 400, overflow: 'auto' }}>
                                    <Table stickyHeader>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell><strong>Supplier Stock ID</strong></TableCell>
                                                <TableCell><strong>Shape</strong></TableCell>
                                                <TableCell><strong>Fancy Color</strong></TableCell>
                                                <TableCell><strong>Clarity</strong></TableCell>
                                                <TableCell><strong>Quantity</strong></TableCell>
                                                <TableCell><strong>Weight</strong></TableCell>
                                                <TableCell><strong>Cost/Carat</strong></TableCell>
                                                <TableCell><strong>Rate</strong></TableCell>
                                                <TableCell><strong>Total Price</strong></TableCell>
                                                <TableCell><strong>Actions</strong></TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {diamondRows.map((row) => (
                                                <TableRow key={row.id}>
                                                    <TableCell>{row.supplier_stock_id}</TableCell>
                                                    <TableCell>{row.shape_name || row.shape}</TableCell>
                                                    <TableCell>{row.color_name || row.color}</TableCell>
                                                    <TableCell>{row.clarity_name || row.clarity}</TableCell>
                                                    <TableCell>{row.quantity}</TableCell>
                                                    <TableCell>{row.weight}</TableCell>
                                                    <TableCell>${row.cost_per_carat}</TableCell>
                                                    <TableCell>${row.rate}</TableCell>
                                                    <TableCell>
                                                        <Chip
                                                            label={`$${(row.cost_per_carat * row.weight).toFixed(2)}`}
                                                            color="primary"
                                                            variant="outlined"
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <IconButton
                                                            onClick={() => openEditDiamondDialog(row)}
                                                            color="primary"
                                                            size="small"
                                                            sx={{ mr: 1 }}
                                                        >
                                                            <EditIcon />
                                                        </IconButton>
                                                        <IconButton
                                                            onClick={() => removeDiamondRow(row.id)}
                                                            color="error"
                                                            size="small"
                                                        >
                                                            <DeleteIcon />
                                                        </IconButton>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            )}
                            {diamondRows.length > 0 && (
                                <Grid container justifyContent="flex-end" sx={{ mt: 2 }}>
                                    <Grid item xs={12} md={3} lg={2}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                            <Paper elevation={2} sx={{ p: 2, backgroundColor: '#F5F5F5', borderLeft: '5px solid pink' }}>
                                                <Box sx={{ p: 2 }}>
                                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                                        Diamond Total: $
                                                    </Typography>
                                                    <Typography variant="h6">
                                                        $ {totalAmount.toFixed(2)}
                                                    </Typography>
                                                </Box>
                                            </Paper>
                                        </Box>
                                    </Grid>
                                </Grid>
                            )}
                        </Box>
                        <Box sx={{ mt: 4 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                {packetRows.length > 0 ? (
                                    <Typography variant="h6">Packets</Typography>
                                ) : null}
                            </Box>
                            {packetRows.length > 0 && (
                                <TableContainer component={Paper} sx={{ maxHeight: 400, overflow: 'auto' }}>
                                    <Table stickyHeader>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell><strong>Supplier Stock ID</strong></TableCell>
                                                <TableCell><strong>Shape</strong></TableCell>
                                                <TableCell><strong>Fancy Color</strong></TableCell>
                                                <TableCell><strong>Clarity</strong></TableCell>
                                                <TableCell><strong>Quantity</strong></TableCell>
                                                <TableCell><strong>Weight</strong></TableCell>
                                                <TableCell><strong>Cost/Carat</strong></TableCell>
                                                <TableCell><strong>Rate</strong></TableCell>
                                                <TableCell><strong>Total Price</strong></TableCell>
                                                <TableCell><strong>Actions</strong></TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {packetRows.map((row) => (
                                                <TableRow key={row.id}>
                                                    <TableCell>{row.supplier_stock_id}</TableCell>
                                                    <TableCell>{row.shape_name || row.shape}</TableCell>
                                                    <TableCell>{row.color_name || row.color}</TableCell>
                                                    <TableCell>{row.clarity_name || row.clarity}</TableCell>
                                                    <TableCell>{row.quantity}</TableCell>
                                                    <TableCell>{row.weight}</TableCell>
                                                    <TableCell>${row.cost_per_carat}</TableCell>
                                                    <TableCell>${row.rate}</TableCell>
                                                    <TableCell>
                                                        <Chip
                                                            label={`$${(row.cost_per_carat * row.weight).toFixed(2)}`}
                                                            color="secondary"
                                                            variant="outlined"
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <IconButton
                                                            onClick={() => openEditPacketDialog(row)}
                                                            color="primary"
                                                            size="small"
                                                            sx={{ mr: 1 }}
                                                        >
                                                            <EditIcon />
                                                        </IconButton>
                                                        <IconButton
                                                            onClick={() => removePacketRow(row.id)}
                                                            color="error"
                                                            size="small"
                                                        >
                                                            <DeleteIcon />
                                                        </IconButton>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            )}
                            {packetRows.length > 0 && (
                                <Grid container justifyContent="flex-end" sx={{ mt: 2 }} >
                                    <Grid item xs={12} md={3} lg={2}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                            <Paper elevation={2} sx={{ p: 2, backgroundColor: '#F5F5F5', borderLeft: '5px solid pink' }}>
                                                <Box sx={{ p: 2 }}>
                                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                                        Packet Total: $
                                                    </Typography>
                                                    <Typography variant="h6">
                                                        $ {totalPacketAmount.toFixed(2)}
                                                    </Typography>
                                                </Box>
                                            </Paper>
                                        </Box>
                                    </Grid>
                                </Grid>
                            )}
                        </Box>
                        {(diamondRows.length > 0 || packetRows.length > 0) && (
                            <Grid container justifyContent="flex-end" mt={3}>
                                <Grid item xs={12} md={3} lg={2}>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                        <Paper elevation={2} sx={{ p: 2, backgroundColor: '#F5F5F5', borderLeft: '5px solid pink' }}>
                                            <Box sx={{ p: 2 }}>
                                                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                                    Grand Total: $
                                                </Typography>
                                                <Typography variant="h6">
                                                    $ {grandTotal.toFixed(2)}
                                                </Typography>
                                            </Box>
                                        </Paper>
                                    </Box>
                                </Grid>
                            </Grid>
                        )}
                        <AddStockDialog
                            open={dialogOpen}
                            type={dialogType}
                            editingData={editingData}
                            onClose={handleDialogClose}
                            onSubmit={handleStockSubmit}
                            masterData={masterData}
                        />

                        <Dialog open={exportDialogOpen} onClose={() => setExportDialogOpen(false)} maxWidth="xs" fullWidth>
                            <DialogTitle>Export Data</DialogTitle>
                            <DialogContent>
                                <FormControl component="fieldset" sx={{ mt: 2 }}>
                                    <FormLabel component="legend">Select data type to export</FormLabel>
                                    <RadioGroup
                                        value={exportType}
                                        onChange={(e) => setExportType(e.target.value as 'diamond' | 'packet')}
                                    >
                                        <FormControlLabel value="diamond" control={<Radio />} label="Diamond" />
                                        <FormControlLabel value="packet" control={<Radio />} label="Packet" />
                                    </RadioGroup>
                                </FormControl>
                            </DialogContent>
                            <DialogActions>
                                <Button onClick={() => setExportDialogOpen(false)} color="secondary">
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleExportData}
                                    variant="contained"
                                    startIcon={<DownloadIcon />}
                                >
                                    Download
                                </Button>
                            </DialogActions>
                        </Dialog>

                        <Dialog open={templateDialogOpen} onClose={() => setTemplateDialogOpen(false)} maxWidth="xs" fullWidth>
                            <DialogTitle>Download Template</DialogTitle>
                            <DialogContent>
                                <FormControl component="fieldset" sx={{ mt: 2 }}>
                                    <FormLabel component="legend">Select template type</FormLabel>
                                    <RadioGroup
                                        value={templateType}
                                        onChange={(e) => setTemplateType(e.target.value as 'diamond' | 'packet')}
                                    >
                                        <FormControlLabel value="diamond" control={<Radio />} label="Diamond" />
                                        <FormControlLabel value="packet" control={<Radio />} label="Packet" />
                                    </RadioGroup>
                                </FormControl>
                            </DialogContent>
                            <DialogActions>
                                <Button onClick={() => setTemplateDialogOpen(false)} color="secondary">
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleDownloadTemplate}
                                    variant="contained"
                                    startIcon={<DownloadIcon />}
                                >
                                    Download
                                </Button>
                            </DialogActions>
                        </Dialog>

                        <Dialog open={importDialogOpen} onClose={() => { setImportDialogOpen(false); setImportFile(null); }} maxWidth="xs" fullWidth>
                            <DialogTitle>Import Data</DialogTitle>
                            <DialogContent>
                                <FormControl component="fieldset" sx={{ mt: 2, mb: 3 }}>
                                    <FormLabel component="legend">Select data type to import</FormLabel>
                                    <RadioGroup
                                        value={importType}
                                        onChange={(e) => setImportType(e.target.value as 'diamond' | 'packet')}
                                    >
                                        <FormControlLabel value="diamond" control={<Radio />} label="Diamond" />
                                        <FormControlLabel value="packet" control={<Radio />} label="Packet" />
                                    </RadioGroup>
                                </FormControl>
                                <Box sx={{ mt: 2 }}>
                                    <input
                                        accept=".xlsx,.xls"
                                        style={{ display: 'none' }}
                                        id="import-file"
                                        type="file"
                                        onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                                    />
                                    <label htmlFor="import-file">
                                        <Button variant="outlined" component="span" fullWidth>
                                            {importFile ? importFile.name : 'Choose Excel File'}
                                        </Button>
                                    </label>
                                </Box>
                            </DialogContent>
                            <DialogActions>
                                <Button onClick={() => { setImportDialogOpen(false); setImportFile(null); }} color="secondary">
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleImportData}
                                    variant="contained"
                                    startIcon={<UploadIcon />}
                                    disabled={!importFile}
                                >
                                    Upload
                                </Button>
                            </DialogActions>
                        </Dialog>

                        <Box sx={{ mt: 5, display: 'flex', justifyContent: 'end' }}>
                            <Button
                                type="submit"
                                variant="contained"
                                color={(diamondRows.length === 0 && packetRows.length === 0) ? 'secondary' : 'primary'}
                                disabled={(diamondRows.length === 0 && packetRows.length === 0) || loading}
                            >
                                {loading ? <span className='loader'></span> : 'Create Purchase Invoice'}
                            </Button>
                            <Button
                                sx={{ ml: 3 }}
                                variant='outlined'
                                color='secondary'
                                onClick={() => {
                                    reset();
                                    setDiamondRows([]);
                                    setPacketRows([]);
                                }}
                            >
                                Reset
                            </Button>
                        </Box>
                    </form>
                </CardContent>
            </Card>
        </Box>
    );
};

export default CreatePurchaseInvoice;
