import { Box, Button, Card, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Grid, IconButton, Typography } from '@mui/material'
import React, { useState, useEffect, useRef } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import CommonTable from 'src/customComponents/data-table/material-react-table'
import SelectControlField from 'src/customComponents/SelectControlledField'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useForm } from 'react-hook-form'
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import { API_BULK_UPDATE_PRICING, API_DELETE, API_GET_ALL_LIST, API_STATUS, GET_All_MASTER_FILTER } from 'src/services/AdminServices'
import toast from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import DateControlField from 'src/customComponents/data-table/DateControlledField'
import DeleteDataModel from 'src/customComponents/delete-model'
import * as XLSX from 'xlsx'

const ConnectOurInventory = () => {

    const [filterVisible, setFilterVisible] = useState(false);
    const [animateOut, setAnimateOut] = useState(false);
    const [masterData, setMasterData] = useState<Record<string, any>>({});
    const [importDialogOpen, setImportDialogOpen] = useState(false);
    const [importFile, setImportFile] = useState<File | null>(null);
    const [importPreview, setImportPreview] = useState<any[][]>([]);
    const [importLoading, setImportLoading] = useState(false);
    const [importErrors, setImportErrors] = useState<string[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [showModel, setShowModel] = useState(false)
    const [loadingDelete, setLoadingDelete] = useState(false)
    const [deleteSuccess, SetDeleteSuccess] = useState<boolean>(false)
    const [deleteId, setDeleteId] = useState<any>(0)
    const [statusSuccess, SetStatusSuccess] = useState<boolean>(false)

    const getAllMasterDataApi = async () => {
        try {
            const data = await GET_All_MASTER_FILTER();
            if (data.code === 200 || data.code === '200') {
                setMasterData(data?.data);
            } else {
                toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    };

    const schema = yup.object().shape({
        user: yup.mixed(),
        start_date: yup.string(),
        end_date: yup.string(),
    });

    const defaultValues = {
        user: '',
        start_date: '',
        end_date: ''
    };

    const {
        control,
        reset,
        setValue,
        handleSubmit,
        formState: { errors }
    } = useForm({
        defaultValues,
        resolver: yupResolver(schema as any),
    })

    const user = masterData?.customerData?.map((item: any) => ({
        value: item.id,
        label: item.company_name,
    }));

    const editOnClickHandler = (data: any) => {
        const encodedId = Buffer?.from(data?.id?.toString(), 'utf-8').toString(
            'base64',
        )
        window.open(`/connect-our-inventory?id=${encodedId}`, '_blank')
    }

    const deleteOnClickHandler = async (data: any) => {
        setDeleteId(data?.id)
        setShowModel(!showModel)
    }

    const toggleModel = (showdata: any) => {
        setShowModel(showdata)
    }

    useEffect(() => {
        if (deleteSuccess) {
            setTimeout(() => {
                SetDeleteSuccess(false)
            }, 10);
        }
    }, [deleteSuccess])

    const deleteApi = async (deleteIdData: number) => {
        setLoadingDelete(true)
        try {
            const data = await API_DELETE(deleteIdData)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                setShowModel(!showModel)
                SetDeleteSuccess(true)
            } else {
                return toast.error(data.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        } finally {
            setLoadingDelete(false)
        }

        return false
    }

    useEffect(() => {
        if (statusSuccess) {
            setTimeout(() => {
                SetStatusSuccess(false)
            }, 1);
        }
    }, [statusSuccess])

    const statusApi = async (row: any) => {
        try {
            const data = await API_STATUS(row?.id)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                SetStatusSuccess(true)
            } else {
                return toast.error(data.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }

        return false
    }

    const handleDownloadTemplate = async () => {
        try {
            const response = await API_GET_ALL_LIST();
            if (response.code === 200 || response.code === '200') {
                const apiList: any[] = response.data || [];

                // Collect all unique stock_ids across all customers
                const allStockIds = Array.from(
                    new Set(
                        apiList.flatMap((customer: any) =>
                            (customer.stock_details || []).map((s: any) => s.stock_id)
                        )
                    )
                );

                // Build header row: stock_id + one column per customer
                const customerHeaders = apiList.map((c: any) => c.customer_name || '');
                const headerRow = ['stock_id', ...customerHeaders];

                // Build a lookup: customer_index -> { stock_id -> rate }
                const customerRateMaps: Map<string, number | string>[] = apiList.map((customer: any) => {
                    const map = new Map<string, number | string>();
                    (customer.stock_details || []).forEach((stock: any) => {
                        const rate = stock.api_stock_status === 'selected'
                            ? (stock.rate ?? stock.default_rate ?? '')
                            : (stock.default_rate ?? '');
                        map.set(stock.stock_id, rate);
                    });

                    return map;
                });

                // Build data rows
                const dataRows = allStockIds.map((stockId: string) => {
                    const row: (string | number)[] = [stockId];
                    customerRateMaps.forEach((rateMap) => {
                        row.push(rateMap.has(stockId) ? rateMap.get(stockId) as string | number : '');
                    });

                    return row;
                });

                const worksheetData = [headerRow, ...dataRows];
                const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
                const workbook = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(workbook, worksheet, 'Template');
                XLSX.writeFile(workbook, 'connect-inventory-template.xlsx');
            } else {
                toast.error(response.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    };

    const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setImportFile(file);
        setImportErrors([]);
        setImportPreview([]);
        const reader = new FileReader();
        reader.onload = (evt) => {
            const binaryStr = evt.target?.result;
            const wb = XLSX.read(binaryStr, { type: 'binary' });
            const wsName = wb.SheetNames[0];
            const ws = wb.Sheets[wsName];
            const data: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

            const errors: string[] = [];

            // 1. File must not be empty
            if (!data || data.length === 0) {
                errors.push('The file is empty. No data found.');
                setImportErrors(errors);

                return;
            }

            const headerRow = data[0] as any[];

            // 2. First column must be "stock_id"
            if (String(headerRow[0]).trim().toLowerCase() !== 'stock_id') {
                errors.push(
                    `First column header must be "stock_id" but found "${headerRow[0]}". Please use the downloaded template.`
                );
            }

            // 3. Must have at least one customer column
            if (headerRow.length < 2) {
                errors.push('No customer columns found. The template must have at least one customer column after "stock_id".');
            } else {
                // 4. No empty customer headers
                headerRow.slice(1).forEach((col: any, idx: number) => {
                    if (String(col).trim() === '') {
                        errors.push(`Column ${idx + 2} has an empty header. All customer columns must have a name.`);
                    }
                });
            }

            // 5. Must have at least one data row
            const dataRows = data.slice(1).filter((row: any[]) =>
                row.some((cell: any) => cell !== '' && cell !== null && cell !== undefined)
            );
            if (dataRows.length === 0) {
                errors.push('No data rows found. Please fill in at least one row below the header.');
            } else {
                const customerHeaders = headerRow.slice(1);
                dataRows.forEach((row: any[], rowIdx: number) => {
                    // 6. stock_id must not be empty
                    if (row[0] === '' || row[0] === null || row[0] === undefined) {
                        errors.push(`Row ${rowIdx + 2}: "stock_id" is empty. Every row must have a stock ID.`);
                    }

                    // 7. Customer values must be numeric or empty
                    customerHeaders.forEach((colName: any, colIdx: number) => {
                        const val = row[colIdx + 1];
                        if (val !== '' && val !== null && val !== undefined && isNaN(Number(val))) {
                            errors.push(
                                `Row ${rowIdx + 2}, column "${colName}": value "${val}" is not a valid number. Enter a price or leave empty.`
                            );
                        }
                    });
                });
            }

            if (errors.length === 0) {
                setImportPreview(data);
            } else {
                setImportErrors(errors);
                setImportPreview([]);
            }
        };
        reader.readAsBinaryString(file);
    };

    const handleImportSubmit = async () => {
        if (!importPreview.length) return;
        const [headerRow, ...dataRows] = importPreview;
        const customerHeaders = (headerRow as any[]).slice(1) as string[];

        const bulk_updates = dataRows
            .filter((row: any[]) => row[0] !== '' && row[0] !== null && row[0] !== undefined)
            .map((row: any[]) => {
                const stock_id = String(row[0]);
                const customers: Record<string, { price: number; status: string }> = {};
                customerHeaders.forEach((customerName: string, idx: number) => {
                    const val = row[idx + 1];
                    if (val !== '' && val !== null && val !== undefined) {
                        const price = Number(val);
                        customers[customerName] = {
                            price,
                            status: price === 0 ? 'unselected' : 'selected'
                        };
                    }
                });

                return { stock_id, customers };
            });

        const payload = { company_id: Number(userInfo?.company_id), bulk_updates };

        setImportLoading(true);
        try {
            const data = await API_BULK_UPDATE_PRICING(payload);
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message);
                setImportDialogOpen(false);
                setImportFile(null);
                setImportPreview([]);
                if (fileInputRef.current) fileInputRef.current.value = '';
            } else {
                toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        } finally {
            setImportLoading(false);
        }
    };

    const handleImportDialogClose = () => {
        setImportDialogOpen(false);
        setImportFile(null);
        setImportPreview([]);
        setImportErrors([]);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const imageEndPoint = process.env.NEXT_PUBLIC_API_ENDPOINT?.replace(/\/?api\/?$/, '');
    const apiOnClickHandler = (data: any) => {

        const textToCopy = `${imageEndPoint}/public/stock-list/${data?.original?.api_key || '-'}`;
        if (navigator.clipboard) {
            navigator.clipboard.writeText(textToCopy)
                .then(() => {
                    toast.success('Copied to clipboard!');
                })
                .catch(() => toast.error('Failed to copy!'));
        } else {
            const textarea = document.createElement('textarea');
            textarea.value = textToCopy;
            document.body.appendChild(textarea);
            textarea.select();
            try {
                document.execCommand('copy');
                toast.success('Copied to clipboard!');
            } catch {
                toast.error('Failed to copy!');
            }
            document.body.removeChild(textarea);
        }

    }

    const viewOnClickHandler = async (data: any) => {
        const encodedId = Buffer?.from(data?.id?.toString(), 'utf-8').toString(
            'base64',
        )
        window.open(`/connect-our-inventory?id=${encodedId}`, '_blank')
    }

    const column = [
        {
            width: 150,
            headerName: 'Action',
            field: 'action',
            enableSorting: false,
            enableColumnFilter: false,
            editStock: 'editStock',
            editOnStockClick: editOnClickHandler,
            deletedStock: 'deletedStock',
            deletedStockOnClick: deleteOnClickHandler,
            api: 'api',
            apiOnClick: apiOnClickHandler,
            view: 'view',
            viewOnClick: viewOnClickHandler,
        },
        {
            width: 115,
            headerName: 'Status',
            field: 'is_active',
            switch: 'switch',
            value: 'is_active',
            enableColumnFilter: false,
            enableSorting: false,
            SwitchonChange: statusApi,
        },
        {
            width: 175,
            value: 'customer_name',
            headerName: 'User',
            field: 'customer_name',
            text: 'text'
        },
        {
            width: 200,
            value: 'company_name',
            headerName: 'Branch Name',
            field: 'company_name',
            text: 'text'
        },
        {
            width: 180,
            value: 'created_at',
            headerName: 'Date',
            field: 'created_at',
            dateAndTime: 'dateAndTime',
        },
        {
            width: 180,
            value: 'stock_details',
            headerName: 'Total Diamond Count',
            field: 'stock_details',
            arrayLength: 'arrayLength',
            enableSorting: false,
            enableColumnFilter: false,
        },
    ]

    const handleFilter = () => {
        if (filterVisible) {
            setAnimateOut(true);
            setTimeout(() => setFilterVisible(false), 500);
        } else {
            setFilterVisible(true);
            setAnimateOut(false);
        }
    };


    const onSubmitFilter = async (data: any) => {
    }

    const handleCancel = () => {
        setAnimateOut(true);
        reset()
        setTimeout(() => setFilterVisible(false), 500);
    };

    const handleReset = () => {
        reset()
    };

    const userRole = localStorageUtils.getUserRole()
    const userInfo = localStorageUtils.getUserInfo()
    const isSuperAdmin = userRole?.roleId == 0

    useEffect(() => {
        getAllMasterDataApi()
    }, []);

    useEffect(() => {
        if (deleteSuccess) {
            setDeleteId('')
        }
    }, [deleteSuccess])

    return (
        <Card sx={{ overflow: "visible" }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', flexDirection: 'column', width: '100%', pb: 0 }}>
                <TableHeader
                    isButton

                    // filterButton={userRole?.roleId == 0 ? true : false}
                    // filterButtonClick={handleFilter}
                    toggle={() => {
                        window.open('/connect-our-inventory', '_blank')
                    }}
                    ButtonName="Connect Our Inventory"
                    title={true}
                    titleTect="Connect Our Inventory"
                />
                <Box sx={{ px: 6, pb: 3, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                    {!isSuperAdmin && (
                        <Button
                            variant="contained"
                            startIcon={<UploadFileIcon />}
                            onClick={() => setImportDialogOpen(true)}
                            sx={{ borderRadius: '6px', textTransform: 'none' }}
                        >
                            Import Data
                        </Button>
                    )}
                </Box>

                {
                    filterVisible && (
                        <Box
                            sx={{
                                pb: 4,
                                px: 0,
                                width: '100%',
                                display: 'flex',
                                justifyContent: 'start',
                                animation: animateOut
                                    ? 'fadeOut 0.5s ease-in-out'
                                    : 'fadeIn 0.5s ease-in-out',
                                '@keyframes fadeIn': {
                                    '0%': { opacity: 0, transform: 'translateY(-10px)' },
                                    '100%': { opacity: 1, transform: 'translateY(0)' },
                                },
                                '@keyframes fadeOut': {
                                    '0%': { opacity: 1, transform: 'translateY(0)' },
                                    '100%': { opacity: 0, transform: 'translateY(-10px)' },
                                },
                            }}
                        >
                            <form onSubmit={handleSubmit(onSubmitFilter)} style={{
                                width: '100%',
                            }}>
                                <Grid container columnSpacing={5} rowSpacing={5}>
                                    <Grid item xs={12}>
                                        <Box sx={{ px: 2, borderRadius: 3 }}>
                                            <Box sx={{ mx: '16px' }}>
                                                <Grid container columnSpacing={5} rowSpacing={5}>
                                                    <Grid item xs={4}>
                                                        <SelectControlField label="User" fieldName="user" control={control} errors={errors} options={user} />
                                                    </Grid>
                                                    <Grid item xs={4}>
                                                        <DateControlField label="Date From" fieldName="start_date" control={control} errors={errors} />
                                                    </Grid>
                                                    <Grid item xs={4}>
                                                        <DateControlField label="Date To" fieldName="end_date" control={control} errors={errors} />
                                                    </Grid>
                                                </Grid>
                                            </Box>
                                        </Box>
                                    </Grid>

                                    <Grid item xs={12} sx={{ mx: '16px' }}>
                                        <Box
                                            sx={{
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "space-between",
                                                bgcolor: "#F0F0F0	",
                                                p: 2,
                                                borderRadius: 3,
                                            }}
                                        >
                                            <Typography variant="body1" color="textSecondary" sx={{ ml: 3 }}>
                                                {/* {tableData?.length} */}
                                                0  Total Stones Found
                                            </Typography>
                                            <Grid container spacing={1} sx={{ width: "auto" }}>
                                                <Grid item>
                                                    <Button variant="outlined" sx={{ backgroundColor: "primary", color: "black", borderRadius: '15px', textTransform: "none" }} onClick={handleCancel} startIcon={<CloseIcon />}>
                                                        Cancel
                                                    </Button>
                                                </Grid>
                                                <Grid item>
                                                    <Button variant="contained" sx={{ backgroundColor: "primary", color: "white", borderRadius: '15px', textTransform: "none" }} onClick={handleReset} startIcon={<RestartAltIcon />}>
                                                        Reset
                                                    </Button>
                                                </Grid>
                                                <Grid item>
                                                    <Button type="submit" variant="contained" sx={{ backgroundColor: "primary", borderRadius: '15px', color: "white", textTransform: "none" }} startIcon={<SearchIcon />}>
                                                        Search
                                                    </Button>
                                                </Grid>
                                            </Grid>
                                        </Box>
                                    </Grid>
                                </Grid>
                            </form>
                        </Box>
                    )
                }
            </Box >
            <DeleteDataModel showModel={showModel} isloading={loadingDelete} toggle={toggleModel} onClick={() => deleteApi(deleteId)} />

            {/* Import Data Dialog */}
            <Dialog
                open={importDialogOpen}
                onClose={handleImportDialogClose}
                maxWidth="xs"
                fullWidth
                PaperProps={{ sx: { borderRadius: 2 } }}
            >
                <DialogTitle
                    sx={{
                        fontWeight: 600,
                        color: '#495057',
                        borderBottom: '1px solid #e9ecef',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                    }}
                >
                    Import Data
                    <IconButton onClick={handleImportDialogClose} size="small">
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent sx={{ pt: 3 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

                        {/* Step 1 – Download Template */}
                        <Box>
                            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1, color: '#495057' }}>
                                Step 1: Download the template
                            </Typography>
                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    border: '1px solid #e9ecef',
                                    borderRadius: 2,
                                    px: 2.5,
                                    py: 1.8,
                                    bgcolor: '#f8f9fa',
                                }}
                            >
                                <Box>
                                    <Typography variant="body2" fontWeight={500}>connect-inventory-template.xlsx</Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        Fill in the rates per customer. Enter <strong>0</strong> to mark a row as <em>unselected</em>.
                                    </Typography>
                                </Box>
                                <Button
                                    variant="outlined"
                                    size="small"
                                    startIcon={<DownloadIcon />}
                                    onClick={handleDownloadTemplate}
                                    sx={{ textTransform: 'none', borderRadius: '6px', whiteSpace: 'nowrap', ml: 2 }}
                                >
                                    Download
                                </Button>
                            </Box>
                        </Box>

                        <Divider />

                        {/* Step 2 – Upload File */}
                        <Box>
                            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1, color: '#495057' }}>
                                Step 2: Upload the filled template
                            </Typography>
                            <Box
                                onClick={() => fileInputRef.current?.click()}
                                sx={{
                                    border: '2px dashed',
                                    borderColor: importErrors.length > 0 ? 'error.main' : importFile && importPreview.length > 0 ? 'success.main' : 'primary.main',
                                    borderRadius: 2,
                                    p: 3,
                                    textAlign: 'center',
                                    cursor: 'pointer',
                                    bgcolor: importErrors.length > 0 ? 'rgba(211,47,47,0.04)' : importFile && importPreview.length > 0 ? 'rgba(76,175,80,0.04)' : 'rgba(145,85,253,0.04)',
                                    transition: 'all 0.2s ease',
                                    '&:hover': {
                                        bgcolor: importErrors.length > 0 ? 'rgba(211,47,47,0.08)' : importFile && importPreview.length > 0 ? 'rgba(76,175,80,0.08)' : 'rgba(145,85,253,0.08)',
                                    },
                                }}
                            >
                                <UploadFileIcon sx={{ fontSize: 40, color: importErrors.length > 0 ? 'error.main' : importFile && importPreview.length > 0 ? 'success.main' : 'primary.main', mb: 0.5 }} />
                                {importFile ? (
                                    <>
                                        <Typography variant="body2" fontWeight={600} color={importErrors.length > 0 ? 'error.main' : 'success.main'}>
                                            {importFile.name}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            Click to change file
                                        </Typography>
                                    </>
                                ) : (
                                    <>
                                        <Typography variant="body2" fontWeight={500} color="text.primary">
                                            Click to browse or drag &amp; drop
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            Supports .xlsx, .xls files
                                        </Typography>
                                    </>
                                )}
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".xlsx,.xls"
                                    hidden
                                    onChange={handleImportFileChange}
                                />
                            </Box>

                            {/* Validation errors */}
                            {importErrors.length > 0 && (
                                <Box
                                    sx={{
                                        mt: 1.5,
                                        border: '1px solid',
                                        borderColor: 'error.light',
                                        borderRadius: 2,
                                        bgcolor: 'rgba(211,47,47,0.04)',
                                        px: 2,
                                        py: 1.5,
                                    }}
                                >
                                    <Typography variant="caption" fontWeight={700} color="error.main" sx={{ display: 'block', mb: 0.5 }}>
                                        ✕ &nbsp;File does not match the template. Please fix the following:
                                    </Typography>
                                    {importErrors.map((err, i) => (
                                        <Typography key={i} variant="caption" color="error.main" sx={{ display: 'block', pl: 1.5, lineHeight: 1.8 }}>
                                            • {err}
                                        </Typography>
                                    ))}
                                </Box>
                            )}

                            {/* Success info */}
                            {importPreview.length > 0 && importErrors.length === 0 && (
                                <Typography variant="body2" color="success.main" sx={{ mt: 1.5, fontWeight: 500 }}>
                                    ✓ &nbsp;{importPreview.length - 1} data row(s) ready to import
                                </Typography>
                            )}
                        </Box>
                    </Box>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2, gap: 1, borderTop: '1px solid #e9ecef' }}>
                    <Button
                        variant="outlined"
                        onClick={handleImportDialogClose}
                        sx={{ textTransform: 'none', borderRadius: '6px' }}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleImportSubmit}
                        disabled={!importFile || importPreview.length === 0 || importErrors.length > 0 || importLoading}
                        sx={{ textTransform: 'none', borderRadius: '6px' }}
                    >
                        {importLoading ? <span className='loader'></span> : 'Submit'}
                    </Button>
                </DialogActions>
            </Dialog>

            <CommonTable
                deleteSuccess={deleteSuccess}
                cards={false}

                // rowExpand={true}
                header={false}
                columns={column}
                endpoint={"v1/admin/api"}
                statusSuccess={statusSuccess}
            />
        </Card>
    )
}

export default ConnectOurInventory
