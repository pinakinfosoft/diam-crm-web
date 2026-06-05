import React, { useEffect, useState } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import { Box, Button, Card, Dialog, DialogActions, DialogTitle, Divider, Grid, Typography, FormControlLabel, Checkbox, FormGroup, DialogContent, TextField, IconButton } from '@mui/material'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import SelectField from "src/customComponents/select";
import SelectControlField from 'src/customComponents/SelectControlledField';
import { useRouter } from 'next/router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { API_ADD, API_DETAIL, API_EDIT, COMPANY_LIST, CUSTOMER_DROP_DOWN, STOCK_DROP_DOWN_LIST } from 'src/services/AdminServices';
import { appErrors, DEFAULT_STATUS_CODE_SUCCESS } from 'src/AppConstants';
import toast from 'react-hot-toast';
import { localStorageUtils } from 'src/utils/localStorageUtils';
import * as yup from 'yup'
import CommonTable from 'src/customComponents/data-table/material-react-table'
import * as XLSX from "xlsx";
import BackArrow from 'src/customComponents/components/back-arrow';

const STOCK_COLUMN_OPTIONS: Array<{ key: string; defaultValue: string }> = [
    { key: 'rate', defaultValue: 'rate' },
    { key: 'stock', defaultValue: 'stock' },
    { key: 'stock_id', defaultValue: 'stock_id' },
    { key: 'shape_name', defaultValue: 'shape_name' },
    { key: 'quantity', defaultValue: 'quantity' },
    { key: 'weight', defaultValue: 'weight' },
    { key: 'color_name', defaultValue: 'fancy_color' },
    { key: 'color_intensity_name', defaultValue: 'color_intensity_name' },
    { key: 'clarity_name', defaultValue: 'clarity_name' },
    { key: 'video', defaultValue: 'video' },
    { key: 'image', defaultValue: 'image' },
    { key: 'certificate', defaultValue: 'certificate' },
    { key: 'lab_name', defaultValue: 'lab_name' },
    { key: 'report', defaultValue: 'report' },
    { key: 'polish_name', defaultValue: 'polish_name' },
    { key: 'symmetry_name', defaultValue: 'symmetry_name' },
    { key: 'table_value', defaultValue: 'table_value' },
    { key: 'depth_value', defaultValue: 'depth_value' },
    { key: 'ratio', defaultValue: 'ratio' },
    { key: 'fluorescence_name', defaultValue: 'fluorescence_name' },
    { key: 'measurement_length', defaultValue: 'measurement_length' },
    { key: 'measurement_width', defaultValue: 'measurement_width' },
    { key: 'measurement_depth', defaultValue: 'measurement_depth' },
    { key: 'sieve_size', defaultValue: 'sieve_size' },
    { key: 'status', defaultValue: 'status' },
    { key: 'color_over_tone', defaultValue: 'color_over_tone' },
    { key: 'cut_name', defaultValue: 'cut_name' },
    { key: 'growth_type_name', defaultValue: 'growth_type_name' },
    { key: 'eye_clean_name', defaultValue: 'eye_clean_name' },
    { key: 'treatment_name', defaultValue: 'treatment_name' },
    { key: 'country_name', defaultValue: 'country_name' },
    { key: 'state_name', defaultValue: 'state_name' },
    { key: 'city_name', defaultValue: 'city_name' },
    { key: 'user_comments', defaultValue: 'user_comments' },
    { key: 'w_color_name', defaultValue: 'color' },
    { key: 'girdle', defaultValue: 'girdle' },
    { key: 'crown', defaultValue: 'crown' },
    { key: 'pavilion', defaultValue: 'pavilion' },
    { key: 'culet', defaultValue: 'culet' },
    { key: 'bgm', defaultValue: 'bgm' },
];

const STOCK_COLUMN_NAMES = STOCK_COLUMN_OPTIONS.map(option => option.key);
const DEFAULT_COLUMN_MAPPING = STOCK_COLUMN_OPTIONS.reduce((acc, option) => {
    acc[option.key] = option.defaultValue;

    return acc;
}, {} as Record<string, string>);

const ApiGenerate = () => {

    // ---- state ---- //
    const [decodedId, setDecodedId] = useState<any>()
    const [companyList, setCompanyList] = useState([])
    const [user, setUser] = useState([])
    const [openModal, setOpenModal] = useState(false);
    const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
    const [columnMappings, setColumnMappings] = useState<Record<string, string>>(DEFAULT_COLUMN_MAPPING);
    const [draftColumnMappings, setDraftColumnMappings] = useState<Record<string, string>>(DEFAULT_COLUMN_MAPPING);
    const [editingColumn, setEditingColumn] = useState<string | null>(null);
    const [allStockData, setAllStockData] = useState<any[]>([]);
    const [selectedRows, setSelectedRows] = useState<any>([]);
    const [newRows, setNewRows] = useState<any>([]);
    const [productList, setProductList] = useState<any[]>([]);
    const [newRate, setNewRate] = useState<any[]>([]);
    const [mappedData, setMappedData] = useState<any[]>([]);
    const [data, setData] = useState<string[][]>([]);
    const [sheetData, setSheetData] = useState<any>({});
    const [isProcessingExcel, setIsProcessingExcel] = useState(false);
    const [lastProcessedDataHash, setLastProcessedDataHash] = useState<string>('');

    // ---- const ---- //
    const third = Math.ceil(STOCK_COLUMN_NAMES.length / 3);
    const col1 = STOCK_COLUMN_NAMES.slice(0, third);
    const col2 = STOCK_COLUMN_NAMES.slice(third, 2 * third);
    const col3 = STOCK_COLUMN_NAMES.slice(2 * third);
    const columnGroups = [col1, col2, col3].filter(group => group.length > 0);
    const schema = yup.object().shape({
        company: yup.string().required('Company is required'),
        vender: yup.string().required("User is required"),
    });
    const defaultValues = {
        vender: '',
        company: ''
    };
    const {
        control,
        reset,
        setValue,
        handleSubmit,
        watch,
        formState: { errors }
    } = useForm({
        defaultValues,
        resolver: yupResolver(schema as any),
    })
    const CompanyData = watch("company")
    const route = useRouter()
    const userRole = localStorageUtils.getUserRole()
    const { id }: any = route.query
    const { view }: any = route.query
    const userDetail: any = localStorage.getItem('userDetails')
    const userData = JSON.parse(userDetail)
    const CompanyID = userData?.company_id

    // ---- function ---- //
    const convertExcelDataToJson = (excelData: string[][]) => {
        if (excelData.length === 0) return [];

        const headers = excelData[0];
        const jsonData = [];

        for (let i = 1; i < excelData.length; i++) {
            const row = excelData[i];
            const jsonRow: any = {};
            headers.forEach((header, index) => {
                let key = header;
                if (header.toLowerCase() === 'stock #') {
                    key = 'Stock_id';
                } else if (header.toLowerCase() === 'rate') {
                    key = 'Rate';
                } else if (header.toLowerCase() === 'availability') {
                    key = 'Availability';
                }
                jsonRow[key] = row[index] !== undefined ? String(row[index]) : '';
            });
            jsonData.push(jsonRow);
        }

        return jsonData;
    };

    const processExcelData = (excelJsonData: any[]) => {
        if (excelJsonData.length === 0 || productList.length === 0) return;
        const stocksToSelect: any[] = [];
        const ratesToUpdate: any[] = [];
        const stockToUnselect: any[] = [];
        let processedCount = 0;
        let errorCount = 0;
        excelJsonData.forEach((excelRow, index) => {
            try {
                const stockId = excelRow.Stock_id?.toString().trim();
                const rate = excelRow.Rate;
                const availability = excelRow.Availability;
                if (!stockId) {
                    console.warn(`Row ${index + 1}: Missing stock ID`);
                    errorCount++;

                    return;
                }
                if (availability === undefined || availability === null || availability === '') {
                    console.warn(`Row ${index + 1}: Missing availability value for stock ${stockId}`);
                    errorCount++;

                    return;
                }
                let availabilityValue;
                if (typeof availability === 'string') {
                    availabilityValue = availability.toLowerCase() === 'true' || availability === '1' ? 1 : 0;
                } else {
                    availabilityValue = parseInt(availability);
                }
                if (availabilityValue !== 0 && availabilityValue !== 1) {
                    console.warn(`Row ${index + 1}: Invalid availability value '${availability}' for stock ${stockId}. Must be 0 or 1.`);
                    errorCount++;

                    return;
                }
                const matchingProduct = productList.find(product => product.stock_id === stockId);
                if (!matchingProduct) {
                    console.warn(`Row ${index + 1}: Stock ID '${stockId}' not found in current inventory`);
                    errorCount++;

                    return;
                }
                if (availabilityValue === 1) {
                    stocksToSelect.push(matchingProduct);
                    if (rate !== undefined && rate !== null && rate !== '') {
                        const numericRate = parseFloat(rate);
                        if (!isNaN(numericRate) && numericRate > 0) {
                            ratesToUpdate.push({
                                id: matchingProduct.id,
                                stock_id: matchingProduct.stock_id,
                                newRate: numericRate
                            });
                            console.log(`Updating rate for ${stockId}: ${numericRate}`);
                        } else {
                            console.warn(`Row ${index + 1}: Invalid rate '${rate}' for stock ${stockId}`);
                        }
                    }
                } else if (availabilityValue === 0) {
                    stockToUnselect.push(matchingProduct);
                    if (rate !== undefined && rate !== null && rate !== '') {
                        const numericRate = parseFloat(rate);
                        if (!isNaN(numericRate) && numericRate > 0) {
                            ratesToUpdate.push({
                                id: matchingProduct.id,
                                stock_id: matchingProduct.stock_id,
                                newRate: numericRate
                            });
                            console.log(`Updating rate for unselected ${stockId}: ${numericRate}`);
                        }
                    }
                }
                processedCount++;
            } catch (error) {
                console.error(`Error processing row ${index + 1}:`, error);
                errorCount++;
            }
        });
        const totalSheetData = {
            rates: ratesToUpdate,
            unselect: stockToUnselect,
            select: stocksToSelect
        }
        if (processedCount > 0) {
            setSheetData(totalSheetData);
            toast.success(`Excel data processed successfully! ${processedCount} rows processed, ${stocksToSelect.length} items selected, ${stockToUnselect.length} items unselected, ${ratesToUpdate.length} rates updated.`);
        } else {
            toast.error('No valid data found in Excel file. Please check the format.');
        }
    };

    const buildColumnArrayPayload = () => {
        return selectedColumns.map(columnKey => ({
            [columnKey]: (columnMappings[columnKey] || columnKey).trim() || columnKey
        }));
    };

    const parseColumnArray = (columnArray: any) => {
        const nextMappings = { ...DEFAULT_COLUMN_MAPPING };
        const nextSelected: string[] = [];

        if (!Array.isArray(columnArray)) {
            return {
                selected: STOCK_COLUMN_NAMES,
                mappings: nextMappings,
            };
        }

        columnArray.forEach((item: any) => {
            if (typeof item === 'string') {
                if (STOCK_COLUMN_NAMES.includes(item) && !nextSelected.includes(item)) {
                    nextSelected.push(item);
                }

                return;
            }

            if (item && typeof item === 'object' && !Array.isArray(item)) {
                Object.entries(item).forEach(([key, value]) => {
                    if (STOCK_COLUMN_NAMES.includes(key) && !nextSelected.includes(key)) {
                        nextSelected.push(key);
                    }

                    if (STOCK_COLUMN_NAMES.includes(key) && typeof value === 'string' && value.trim()) {
                        nextMappings[key] = value.trim();
                    }
                });
            }
        });

        return {
            selected: nextSelected.length > 0 ? nextSelected : STOCK_COLUMN_NAMES,
            mappings: nextMappings,
        };
    };

    const getStockDropDownAPi = async (companyId: any) => {
        if (companyId !== undefined) {
            try {
                const data = await STOCK_DROP_DOWN_LIST(companyId);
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

    const getApiDataData = async (decodedId: string) => {
        try {
            const data = await API_DETAIL(decodedId);
            if (data?.code === 200 || data?.code === '200') {
                const parsedColumnData = parseColumnArray(data?.data?.column_array);
                setSelectedColumns(parsedColumnData.selected)
                setColumnMappings(parsedColumnData.mappings)
                setDraftColumnMappings(parsedColumnData.mappings)
                setValue('company', data?.data?.company_id)
                setValue('vender', data?.data?.customer_id)
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || 'ERROR');
        }
    };

    const addApi = async (data: any) => {
        const mapStockToIdPrice = (stocks: any[]) => {
            return allStockData.map(item => ({
                stock_id: item.stock_id,
                price: item.rate
            }));
        };
        const stockList = mapStockToIdPrice(allStockData);
        const columnArrayPayload = buildColumnArrayPayload();
        const payload: any = {
            company_id: data?.company,
            customer_id: data?.vender,
            column_array: columnArrayPayload,
            stock_list: stockList
        }
        try {
            const data = await API_ADD(payload)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                window.close()
                reset()
            } else {
                return toast.error(data.message, {
                    position: 'top-center'
                })
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }

        return false
    }

    const editApi = async (data: any) => {
        const removedStocksFilter = (stocks: any[]) => {
            return stocks.map(item => item.stock_id)
        };
        const removedStocks = removedStocksFilter(selectedRows)
        const updatedProductList = productList.filter(product => {
            const isInNewRows = newRows.some((item: any) => item.id === product.id);
            const isInNewRate = newRate.some(item => item.id === product.id);
            const isRemoved = removedStocks.includes(product.stock_id);
            if (isInNewRows) return true;

            return !isInNewRate && !isRemoved;
        });
        const mapStockToIdPrice = (stocks: any[]) => {
            return stocks.map(item => ({
                stock_id: item.stock_id,
                price: item.rate
            }));
        };
        const stockList = mapStockToIdPrice(updatedProductList);
        const stockMap = new Map();
        mappedData.forEach(stock => {
            stockMap.set(stock.stock_id, stock);
        });
        stockList.forEach(stock => {
            if (!stockMap.has(stock.stock_id)) {
                stockMap.set(stock.stock_id, stock);
            }
        });
        newRate.forEach(rateUpdate => {
            const matchingProduct = productList.find(p => p.id === rateUpdate.id);
            if (matchingProduct && !removedStocks.includes(matchingProduct.stock_id)) {
                stockMap.set(matchingProduct.stock_id, {
                    stock_id: matchingProduct.stock_id,
                    price: Number(rateUpdate.newRate)
                });
            }
        });
        const stockData = Array.from(stockMap.values()).filter(stock =>
            !removedStocks.includes(stock.stock_id)
        );
        const columnArrayPayload = buildColumnArrayPayload();
        const payload: any = {
            column_array: columnArrayPayload,
            stock_list: stockData,
            remove_list: removedStocks
        }
        try {
            const data = await API_EDIT(payload, decodedId)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                window.close()
                reset()
                setNewRate([])
                setNewRows([])
            } else {
                return toast.error(data.message, {
                    position: 'top-center'
                })
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
                position: 'top-center'
            })
        }

        return false
    }

    const getCompanyDropDownApi = async () => {
        try {
            const data = await COMPANY_LIST();
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                setCompanyList(data?.data);
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        }
    };

    const getColumnData = async () => {
        setDraftColumnMappings(columnMappings);
        setEditingColumn(null);
        setOpenModal(true);
    }

    const handleToggleColumn = (column: string) => {
        if (selectedColumns.includes(column) && editingColumn === column) {
            setEditingColumn(null);
        }

        if (!selectedColumns.includes(column)) {
            setColumnMappings(prev => ({
                ...prev,
                [column]: prev[column] || DEFAULT_COLUMN_MAPPING[column] || column,
            }));
            setDraftColumnMappings(prev => ({
                ...prev,
                [column]: prev[column] || DEFAULT_COLUMN_MAPPING[column] || column,
            }));
        }

        setSelectedColumns((prev) =>
            prev.includes(column)
                ? prev.filter((col) => col !== column)
                : [...prev, column]
        );
    };

    const handleDraftColumnMappingChange = (column: string, value: string) => {
        setDraftColumnMappings(prev => ({
            ...prev,
            [column]: value,
        }));
    };

    const handleEditColumnMapping = (column: string) => {
        setDraftColumnMappings(prev => ({
            ...prev,
            [column]: prev[column] || columnMappings[column] || column,
        }));
        setEditingColumn(column);
    };

    const handleSaveColumnMapping = (column: string) => {
        const nextValue = (draftColumnMappings[column] || '').trim();
        if (!nextValue) {
            toast.error('Mapped value cannot be empty.');

            return;
        }

        setDraftColumnMappings(prev => ({
            ...prev,
            [column]: nextValue,
        }));

        setColumnMappings(prev => ({
            ...prev,
            [column]: nextValue,
        }));
        setEditingColumn(null);
    };

    const handleSelectAll = () => {
        if (selectedColumns.length === STOCK_COLUMN_NAMES.length) {
            setSelectedColumns([]);
        } else {
            setSelectedColumns(STOCK_COLUMN_NAMES);
            setColumnMappings(prev => ({
                ...DEFAULT_COLUMN_MAPPING,
                ...prev,
            }));
            setDraftColumnMappings(prev => ({
                ...DEFAULT_COLUMN_MAPPING,
                ...prev,
            }));
        }
    };

    const handleCancelModal = () => {
        setDraftColumnMappings(columnMappings);
        setEditingColumn(null);
        setOpenModal(false);
    }

    const handleCloseModal = () => {
        setDraftColumnMappings(columnMappings);
        setEditingColumn(null);
        setOpenModal(false);
    };

    const getAllCustomerList = async () => {
        try {
            const data = await CUSTOMER_DROP_DOWN()
            if (data.code === 200 || data.code === '200') {
                const options = data?.data?.map((item: any) => ({
                    value: item.id,
                    label: item.company_name,
                }));
                setUser(options)
            } else {
                return toast.error(data.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }

        return false
    }

    const onSubmitFilter = async (data: any) => {
    }

    const onSubmit = (data: any) => {
        if (decodedId === undefined) {
            addApi(data)
        } else {
            editApi(data)
        }
    }

    const handleData = (data: any) => {
        setProductList(data)
    }

    const handleSelectedRowsChange = (rows: any[]) => {
        setSelectedRows(rows);
    };

    const handleSelectedRowsAddChange = (rows: any[]) => {
        setNewRows(rows)
    }

    const handleSheetDataProcessed = () => {
        setSheetData({});
        setLastProcessedDataHash('');
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsProcessingExcel(false);
        setSheetData({});
        setLastProcessedDataHash('');

        const reader = new FileReader();
        reader.onload = (evt) => {
            const bstr = evt.target?.result;
            const wb = XLSX.read(bstr, { type: "binary" });
            const wsname = wb.SheetNames[0];
            const ws = wb.Sheets[wsname];
            const jsonData = XLSX.utils.sheet_to_json(ws, { header: 1 }) as string[][];
            setData(jsonData);
        };
        reader.readAsBinaryString(file);
    };

    const handleExportToExcel = () => {
        if (!productList || productList.length === 0) {
            toast.error('No data available to export');

            return;
        }
        const exportData = productList.map(item => ({
            'availability': item.api_stock_status === 'selected' ? 1 : 0,
            'stock #': item.stock_id || '',
            'rate': item.rate || '',
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(exportData, {
            header: ['availability', 'stock #', 'rate']
        });
        const range = XLSX.utils.decode_range(ws['!ref'] || 'A1:A1');
        const colWidths = [];
        for (let col = range.s.c; col <= range.e.c; col++) {
            let maxWidth = 10;
            for (let row = range.s.r; row <= range.e.r; row++) {
                const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
                const cell = ws[cellAddress];
                if (cell && cell.v) {
                    const cellValue = cell.v.toString();
                    maxWidth = Math.max(maxWidth, cellValue.length);
                }
            }
            colWidths.push({ width: Math.min(maxWidth, 50) });
        }
        ws['!cols'] = colWidths;
        XLSX.utils.book_append_sheet(wb, ws, 'Inventory Data');
        const currentDate = new Date().toISOString().split('T')[0];
        const filename = `inventory-data-${currentDate}.xlsx`;
        XLSX.writeFile(wb, filename);
        toast.success('Data exported successfully! You can now modify availability (1=select, 0=unselect) and rates, then import back.');
    };

    // ---- useEffect ---- //
    useEffect(() => {
        if (data.length > 0 && productList?.length > 0 && !isProcessingExcel) {
            const dataHash = JSON.stringify(data).slice(0, 100);

            if (dataHash !== lastProcessedDataHash) {
                setIsProcessingExcel(true);
                setLastProcessedDataHash(dataHash);
                const jsonData = convertExcelDataToJson(data);
                processExcelData(jsonData);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data, productList, isProcessingExcel, lastProcessedDataHash]);

    useEffect(() => {
        if (sheetData && Object.keys(sheetData).length > 0 && isProcessingExcel) {
            const timer = setTimeout(() => {
                setData([]);
                setIsProcessingExcel(false);
            }, 1500);

            return () => clearTimeout(timer);
        }
    }, [sheetData, isProcessingExcel]);

    useEffect(() => {
        const updated = newRate.map(item => {
            const matched = productList?.find(p => p.id === item.id);
            if (matched) {
                return {
                    stock_id: matched.stock_id,
                    price: Number(item.newRate)
                };
            }

            return null;
        }).filter(Boolean);
        setMappedData(updated);
    }, [newRate, productList]);

    useEffect(() => {
        if (userData?.id_role !== "0" && CompanyID) {
            setValue('company', CompanyID)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        if (decodedId) {
            getApiDataData(decodedId)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [decodedId])

    useEffect(() => {
        if (userRole?.roleId == 0 && CompanyData !== "") {
            getStockDropDownAPi(CompanyData)
        } else if (userRole?.roleId != 0 && CompanyData === "") {
            getStockDropDownAPi('')
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [CompanyData, decodedId]);

    useEffect(() => {
        if (!decodedId) {
            setSelectedColumns(STOCK_COLUMN_NAMES);
            setColumnMappings(DEFAULT_COLUMN_MAPPING);
            setDraftColumnMappings(DEFAULT_COLUMN_MAPPING);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [decodedId]);

    useEffect(() => {
        getAllCustomerList()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        getCompanyDropDownApi()
    }, []);

    useEffect(() => {
        if (id) {
            const decoded = Buffer.from(id as string, 'base64').toString(
                'utf-8',
            )
            setDecodedId(decoded)
        }
    }, [id])

    const column = [
        ...(view !== 'true'
            ? [{
                width: 100,
                headerName: 'select',
                field: 'checkbox',
                checkBoxApi: 'checkBoxApi',
                user_id: 'user_id',
                memo_id: 'memo_id',
                invoice_id: 'invoice_id',
                enableSorting: false,
                enableColumnFilter: false,
            }]
            : []),
        {
            width: 130,
            value: 'stock_id',
            headerName: 'Stock Id',
            field: 'stock_id',
            text: 'text',
            copyOnClick: true
        },
        {
            width: 110,
            value: 'shape_name',
            headerName: 'Shape',
            field: 'shape_name',
            text: 'text'
        },
        {
            width: 175,
            value: 'weight',
            headerName: 'Carat ( Weight )',
            field: 'weight',
            text: 'text'
        },
        {
            width: 120,
            value: 'clarity_name',
            headerName: 'Clarity',
            field: 'clarity_name',
            text: 'text'
        },
        {
            width: 275,
            value: 'color_intensity_name',
            value2: 'color_over_tone',
            value3: 'color_name',
            headerName: 'Color',
            field: 'color_name',
            threeName: 'threeName'
        },
        {
            width: 150,
            value: 'lab_name',
            value2: 'certificate',
            headerName: 'Certificate',
            field: 'lab_name',
            lab: 'lab'
        },
        ...(view === 'true'
            ? [{
                width: 120,
                value: 'rate',
                headerName: 'Rate',
                field: 'rate',
                text: 'text'
            },
            {
                width: 175,
                value: 'default_rate',
                headerName: 'Default Rate',
                field: 'default_rate',
                text: 'text'
            },
            ]
            : [{
                width: 180,
                value: 'rate',
                headerName: 'P / Per Carat ',
                field: 'rate',
                totalRate: 'totalRate'
            }]),
    ]

    return (
        <Card sx={{ overflow: "visible" }}>

            <Box sx={{ display: 'flex', alignItems: 'center', ml: 4 }}>
                <BackArrow size='md' />
                <h2 style={{ marginTop: 10, marginBottom: 10 }}>Connect Our Inventory</h2>
            </Box>

            <Grid container columnSpacing={4} sx={{
                py: 4,
                pr: 6,
                pl: 6,
            }} >
                <Grid item xs={6}>
                    <form onSubmit={handleSubmit(onSubmitFilter)}>
                        <SelectField
                            fullWidth
                            size="small"
                            inputLabel="Branch"
                            label="Branch *"
                            name="company"
                            control={control}
                            Options={companyList}
                            errors={errors}
                            disabled={userRole?.roleId !== 0 && decodedId || CompanyID}
                        />
                        <SelectControlField disabled={decodedId} label="Company *" fieldName="vender" control={control} errors={errors} options={user} />
                    </form>
                </Grid>
                <Grid item xs={6} >
                    <Box sx={{
                        backgroundColor: '#efefef',
                        display: 'flex',
                        justifyContent: 'center',
                        alignContent: 'center',
                        flexDirection: 'column',
                        pl: 8,
                        py: 4,
                        borderRadius: 1,
                        height: '100%'
                    }}>
                        <Typography sx={{ mb: 2 }}>
                            Note:
                        </Typography>
                        <Typography sx={{ display: 'flex', flexDirection: 'column' }}>
                            <span>• API Limit : Each user can have only one API key.</span>
                            <span>• First, select a user to generate the API key.</span>
                            <span>• Then, select or scan the stock to be used with the API.</span>
                            <span>• You can update the price per carat if needed.</span>
                        </Typography>
                    </Box>
                </Grid>
            </Grid>

            <Divider sx={{ color: "lightgray" }} />

            {view !== 'true' &&
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            marginTop: 0,
                            position: "sticky",
                            top: 50,
                            background: "rgba(255, 255, 255, 0.7)",
                            backdropFilter: "blur(10px)",
                            WebkitBackdropFilter: "blur(10px)",
                            zIndex: 100,
                            transition: "padding 0.3s ease-in-out",
                            pt: 2,
                            pb: 6,
                            px: 6,
                        }}
                    >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Button
                                    sx={{
                                        fontSize: '12px',
                                        fontWeight: 500,
                                        padding: '6px 12px',
                                        borderRadius: '5px',
                                        color: 'white',
                                        background: '#BC5181',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                                        '&:hover': {
                                            background: '#ff69b4',
                                        },
                                    }}
                                    onClick={getColumnData}
                                >
                                    Column
                                </Button>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                {decodedId && (
                                    <>
                                        <Button
                                            onClick={handleExportToExcel}
                                            variant='outlined'
                                            sx={{
                                                cursor: 'pointer',
                                                fontSize: '12px',
                                                fontWeight: 500,
                                                padding: '5px 12px',
                                                borderRadius: '5px',
                                                color: '#BC5181',
                                                background: 'white',
                                                border: '1px solid #BC5181',
                                                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                                                '&:hover': {
                                                    background: '#f8f8f8',
                                                    border: '1px solid #BC5181',
                                                },
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 1
                                            }}
                                        >
                                            <Box component="img" src="/excel.png" alt="Excel" sx={{ width: 16, height: 16 }} />
                                            Export Excel
                                        </Button>
                                        <Button
                                            component="label"
                                            variant='outlined'
                                            sx={{
                                                cursor: 'pointer',
                                                fontSize: '12px',
                                                fontWeight: 500,
                                                padding: '6px 12px',
                                                borderRadius: '5px',
                                                color: 'white',
                                                background: '#BC5181',
                                                border: 'none',
                                                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                                                '&:hover': {
                                                    background: '#ff69b4',
                                                    border: 'none',
                                                    cursor: 'pointer'
                                                },
                                                '& input': {
                                                    cursor: 'pointer'
                                                }
                                            }}
                                        >
                                            Import Excel
                                            <input
                                                type="file"
                                                accept=".xlsx, .xls"
                                                onChange={handleFileUpload}
                                                hidden
                                                style={{
                                                    cursor: 'pointer'
                                                }}
                                            />
                                        </Button>
                                    </>
                                )}
                                <Button
                                    sx={{
                                        fontSize: '12px',
                                        fontWeight: 500,
                                        padding: '6px 12px',
                                        borderRadius: '5px',
                                        color: 'white',
                                        background: !CompanyData ? '#ccc' : '#BC5181',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                                        '&:hover': {
                                            background: !CompanyData ? '#ccc' : '#ff69b4',
                                        },
                                    }}
                                    type="submit"
                                    disabled={!CompanyData}>
                                    {`${decodedId ? 'Edit Api' : 'Generate Api'}`}
                                </Button>
                                {!decodedId &&
                                    <Button
                                        sx={{
                                            fontSize: '12px',
                                            fontWeight: 500,
                                            padding: '6px 12px',
                                            borderRadius: '5px',
                                            color: 'white',
                                            background: '#BC5181',
                                            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                                            '&:hover': {
                                                background: '#ff69b4',
                                            },
                                        }}
                                        onClick={() => {
                                            reset();
                                        }}
                                    >
                                        Reset
                                    </Button>
                                }
                            </Box>
                        </Box>
                    </Box>
                </form>
            }

            {decodedId &&
                <CommonTable
                    memo={false}
                    onDataFetched={handleData}
                    onUpdateRateData={(data: any) => {
                        setNewRate((prev: any) => {
                            const exists = prev.some((item: any) => item.id === data.id);
                            if (exists) {
                                return prev.map((item: any) =>
                                    item.id === data.id ? data : item
                                );
                            } else {
                                return [...prev, data];
                            }
                        });
                    }}
                    columns={column}
                    optionsButton={false}
                    redirectionkey='stockId'
                    endpoint={`v1/admin/api/${decodedId}`}
                    query={`company=${CompanyData}`}
                    onSelectedRemoveChange={handleSelectedRowsChange}
                    onSelectedAddChange={handleSelectedRowsAddChange}
                    api={true}
                    sheetData={sheetData}
                    updateData={true}
                    onSheetDataProcessed={handleSheetDataProcessed}
                />
            }

            <Dialog open={openModal} onClose={handleCloseModal} fullWidth maxWidth="md">
                <DialogTitle>Select Columns to Export</DialogTitle>
                <DialogContent dividers>
                    <FormGroup>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={selectedColumns.length === STOCK_COLUMN_NAMES.length}
                                    indeterminate={
                                        selectedColumns.length > 0 &&
                                        selectedColumns.length < STOCK_COLUMN_NAMES.length
                                    }
                                    onChange={handleSelectAll}
                                />
                            }
                            label="Select All"
                        />
                        <Box
                            display="grid"
                            gridTemplateColumns={{
                                xs: "repeat(1, 1fr)",
                                sm: "repeat(2, 1fr)",
                                md: "repeat(3, 1fr)",
                            }}
                            gap={2}
                        >
                            {columnGroups.map((columnGroup, index) => (
                                <Box key={index}>
                                    {columnGroup.map((column) => (
                                        <Box
                                            key={column}
                                            sx={{
                                                width: '100%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'flex-start',
                                                gap: 0.5,
                                            }}
                                        >
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={selectedColumns.includes(column)}
                                                        onChange={() => handleToggleColumn(column)}
                                                    />
                                                }
                                                label={editingColumn === column ? '' : (columnMappings[column] || column)}
                                                sx={{
                                                    whiteSpace: 'nowrap',
                                                    width: 'auto',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    mr: 0.5,
                                                }}
                                            />
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'flex-start',
                                                    gap: 0.5,
                                                    minWidth: editingColumn === column ? 220 : 34,
                                                }}
                                            >
                                                {editingColumn === column ? (
                                                    <>
                                                        <TextField
                                                            size='small'
                                                            value={draftColumnMappings[column] || ''}
                                                            onChange={(e) => handleDraftColumnMappingChange(column, e.target.value)}
                                                            placeholder='Mapped value'
                                                            sx={{
                                                                width: 150,
                                                                '& .MuiInputBase-input': {
                                                                    py: 0.75,
                                                                    fontSize: '12px',
                                                                },
                                                            }}
                                                        />
                                                        <Button
                                                            variant='outlined'
                                                            size='small'
                                                            onClick={() => handleSaveColumnMapping(column)}
                                                            sx={{
                                                                minWidth: 56,
                                                                fontSize: '11px',
                                                                lineHeight: 1.2,
                                                                py: 0.5,
                                                                px: 1,
                                                            }}
                                                        >
                                                            Save
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <IconButton
                                                        size='small'
                                                        onClick={() => handleEditColumnMapping(column)}
                                                        sx={{
                                                            p: 0.5,
                                                        }}
                                                    >
                                                        <EditOutlinedIcon fontSize='small' />
                                                    </IconButton>
                                                )}
                                            </Box>
                                        </Box>
                                    ))}
                                </Box>
                            ))}
                        </Box>
                    </FormGroup>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCancelModal}>Cancel</Button>
                    <Button onClick={handleCloseModal} variant="contained" color="primary">
                        Done
                    </Button>
                </DialogActions>
            </Dialog>
        </Card>
    )
}

export default ApiGenerate
