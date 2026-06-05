// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Box, Button, Typography, FormControlLabel, Radio } from '@mui/material'
import { useEffect, useState } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import { appErrors } from 'src/AppConstants'
import { toast } from 'react-hot-toast'
import Router from 'next/router'
import { COMPANY_LIST, CUSTOMER_DROP_DOWN, GET_SINGLE_MASTER } from 'src/services/AdminServices'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { MasterType } from 'src/utils/constant'
import SelectControlField from 'src/customComponents/SelectControlledField'
import InputControlField from 'src/customComponents/InputControlledField'
import DateControlField from 'src/customComponents/data-table/DateControlledField'
import XLSX from 'sheetjs-style'
import MultipleSelect from 'src/customComponents/MultipleSelect'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import CommonTable from 'src/customComponents/data-table/material-react-table'

const schemaFilter = yup.object().shape({
    shape: yup.mixed(),
    color: yup.mixed(),
    company: yup.string(),
    customer: yup.mixed(),
    min_weight: yup.string(),
    max_weight: yup.string(),
    clarity: yup.mixed(),
    colorIntensity: yup.mixed(),
    start_date: yup.string(),
    end_date: yup.string(),
});

const defaultValues = {
    shape: '',
    color: '',
    company: '',
    customer: '',
    min_weight: '',
    max_weight: '',
    clarity: '',
    colorIntensity: '',
    start_date: '',
    end_date: ''
};

const InvoiceList = () => {

    // ----- State ----- //

    const [searchFilter, setSearchFilter] = useState()
    const [filterVisible, setFilterVisible] = useState(false);
    const [animateOut, setAnimateOut] = useState(false);
    const [query, setQuery] = useState<any>('')
    const [masterData, setMasterData] = useState<Record<string, any>>({});
    const [company, setCompany] = useState([])
    const [user, setUser] = useState([])
    const [tableData, setTableData] = useState<any>('')
    const [tableLoading, setTableLoading] = useState(true)

    // ----- Hook ----- //

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        defaultValues,
        resolver: yupResolver(schemaFilter as any),
    });

    const userRole = localStorageUtils.getUserRole()

    const stoneShapeData = masterData['stone_shape_master'];
    const diamondColorData = masterData['diamond_color_master'];
    const colorData = masterData['color_intensity_master'];

    // ----- Master API ----- //

    const getAllMasterDataApi = async (masterType: string) => {
        try {
            const data = await GET_SINGLE_MASTER(masterType);
            if (data.code === 200 || data.code === '200') {
                const options = data?.data?.map((item: any) => ({
                    value: item.id,
                    label: item.name,
                }));
                setMasterData((prev) => ({ ...prev, [masterType]: options }));
            } else {
                toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    };

    // ----- Company List API ----- //

    const getAllCompany = async () => {
        try {
            const data = await COMPANY_LIST()
            if (data.code === 200 || data.code === '200') {
                const options = data?.data?.map((item: any) => ({
                    value: item.id,
                    label: item.name,
                }));
                setCompany(options)
            } else {
                return toast.error(data.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }

        return false
    }

    // ----- Customer List API ----- //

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

    const handleData = (data: any) => {
        setTableData(data)
    }

    const handleTableLoadingChange = (loading: boolean) => {
        setTableLoading(loading)
    }

    const getExcelData = async () => {
        if (tableLoading) {
            toast.error('Data is still loading, please wait and try again');

            return;
        }
        if (!tableData || tableData.length === 0) {
            toast.error('No data available to export');

            return;
        }
        const exportData: any[] = [];
        let currentRow = 1;
        tableData.forEach((invoice: any, index: number) => {
            exportData.push({
                'SR NO': index + 1,
                'Customer': invoice?.customer_name || '-',
                'Company': invoice?.company_name || '-',
                'Invoice Number': invoice?.invoice_number || '-',
                'Reference Number': invoice?.reference_number || '-',
                'Invoice Date': invoice?.created_at ? new Date(invoice.created_at).toLocaleDateString() : '-',
                'Report Date': invoice?.report_date ? new Date(invoice.report_date).toLocaleDateString() : '-',
                'Contact': invoice?.contact || '-',
                'Total Diamond Count': invoice?.total_diamond_count || '0',
                'Total Weight': invoice?.total_weight || '0',
                'Total Item Price': invoice?.total_item_price || '0',
                'Discount': invoice?.discount || '0',
                'Shipping Charge': invoice?.shipping_charge || '0',
                'Total Tax': invoice?.total_tax_price || '0',
                'Total Price': invoice?.total_price || '0',
                'Payment Status': invoice?.payment_status?.toUpperCase() || '-',
                'Status': invoice?.status?.toUpperCase() || '-',
                'Remarks': invoice?.remarks || '-',
            });
            currentRow++;
            if (invoice?.invoice_details && invoice.invoice_details.length > 0) {
                exportData.push({
                    'SR NO': '',
                    'Customer': 'Stock Type',
                    'Company': 'Stock ID',
                    'Invoice Number': 'Shape',
                    'Reference Number': 'Color',
                    'Invoice Date': 'Clarity',
                    'Report Date': 'Item Quantity',
                    'Contact': 'Item Weight',
                    'Total Diamond Count': 'Cost Per Carat',
                    'Total Weight': 'Stock Price',
                    'Total Item Price': 'Invoice Type',
                    'Discount': 'Item Status',
                    'Shipping Charge': '',
                    'Total Tax': '',
                    'Total Price': '',
                    'Payment Status': '',
                    'Status': '',
                    'Remarks': '',
                });
                currentRow++;
                invoice.invoice_details.forEach((item: any) => {
                    exportData.push({
                        'SR NO': '',
                        'Customer': item?.stock_type?.toUpperCase() || '-',
                        'Company': item?.stock_id || '-',
                        'Invoice Number': item?.shape || '-',
                        'Reference Number': item?.color || '-',
                        'Invoice Date': item?.clarity || '-',
                        'Report Date': item?.quantity || '-',
                        'Contact': item?.weight || '-',
                        'Total Diamond Count': item?.cost_per_carat || '-',
                        'Total Weight': item?.stock_price || '-',
                        'Total Item Price': item?.invoice_type || '-',
                        'Discount': item?.status || '-',
                        'Shipping Charge': '',
                        'Total Tax': '',
                        'Total Price': '',
                        'Payment Status': '',
                        'Status': '',
                        'Remarks': '',
                    });
                    currentRow++;
                });
            }
        });
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
        for (let C = range.s.c; C <= range.e.c; ++C) {
            const headerAddress = XLSX.utils.encode_cell({ r: 0, c: C });
            if (worksheet[headerAddress]) {
                worksheet[headerAddress].s = {
                    fill: {
                        fgColor: { rgb: "FFB6C1" }
                    },
                    font: {
                        bold: true,
                        color: { rgb: "000000" }
                    },
                    alignment: {
                        vertical: "center",
                        horizontal: "center"
                    }
                };
            }
        }
        for (let R = range.s.r + 1; R <= range.e.r; ++R) {
            const rowData = exportData[R - 1];
            for (let C = range.s.c; C <= range.e.c; ++C) {
                const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
                if (!worksheet[cellAddress]) continue;
                if (rowData['SR NO'] && typeof rowData['SR NO'] === 'number') {
                    worksheet[cellAddress].s = {
                        fill: {
                            fgColor: { rgb: "FFD6E0" }
                        },
                        font: {
                            bold: true,
                            color: { rgb: "000000" }
                        },
                        alignment: {
                            vertical: "center",
                            horizontal: "left"
                        }
                    };
                } else if (rowData['Customer'] === 'Stock Type') {
                    worksheet[cellAddress].s = {
                        fill: {
                            fgColor: { rgb: "FFEEF2" }
                        },
                        font: {
                            bold: true,
                            color: { rgb: "000000" }
                        },
                        alignment: {
                            vertical: "center",
                            horizontal: "left"
                        }
                    };
                } else if (rowData['SR NO'] === '' && rowData['Customer'] !== 'Stock Type') {
                    worksheet[cellAddress].s = {
                        fill: {
                            fgColor: { rgb: "FFEEF2" }
                        },
                        font: {
                            bold: false,
                            color: { rgb: "000000" }
                        },
                        alignment: {
                            vertical: "center",
                            horizontal: "left"
                        }
                    };
                }
            }
        }
        const columnWidths = [
            { wch: 8 },
            { wch: 25 },
            { wch: 25 },
            { wch: 20 },
            { wch: 20 },
            { wch: 15 },
            { wch: 15 },
            { wch: 20 },
            { wch: 18 },
            { wch: 15 },
            { wch: 18 },
            { wch: 12 },
            { wch: 18 },
            { wch: 15 },
            { wch: 18 },
            { wch: 18 },
            { wch: 15 },
            { wch: 35 },
            { wch: 25 }
        ];
        worksheet['!cols'] = columnWidths;
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Invoice List');
        XLSX.writeFile(workbook, `Invoice_${new Date().toISOString().split('T')[0]}.xlsx`);
        toast.success('Data exported successfully');
    }

    // ----- useEffect ----- //

    useEffect(() => {
        const masterTypes = [
            'Stone_shape',
            'Diamond_color',
            'color',
            'Diamond_clarity',
            'lab',
            'Polish',
            'symmetry',
            'fluorescenceMaster',
        ];
        masterTypes.forEach((type) => {
            getAllMasterDataApi(MasterType[type]);
        });
    }, []);

    useEffect(() => {
        getAllCompany()
        getAllCustomerList()
    }, [])

    // ---- function ---- //

    const viewOnClickHandler = async (data: any) => {
        Router.push({ pathname: '/invoice/details', query: { id: data.id } })
    }

    const detailOnClickHandler = async (data: any) => {
        Router.push({ pathname: '/invoice/invoice-detail', query: { id: data.id } })
    }

    const handleFilter = () => {
        if (filterVisible) {
            setAnimateOut(true);
            setTimeout(() => setFilterVisible(false), 500);
        } else {
            setFilterVisible(true);
            setAnimateOut(false);
        }
    };

    const onSubmitFilter = (data: any) => {
        const queryString = Object.entries(data)
            .filter(([key, value]) => value)
            .map(([key, value]) => `${key}=${value}`)
            .join('&');
        setQuery(queryString)
    }

    const handleCancel = () => {
        setAnimateOut(true);
        setTimeout(() => setFilterVisible(false), 500);
    };

    const handleReset = () => {
        reset();
        setQuery('')
    };

    // ----- Table column ----- //

    const column = [
        {
            width: 120,
            value: 'invoice_number',
            headerName: ' SR.No.',
            field: 'invoice_number',
            number: 'number'
        },

        // {
        //     width: 175,
        //     value: 'creation_type',
        //     headerName: 'Creation Type',
        //     field: 'creation_type',
        //     creationType: 'creationType'
        // },
        {
            width: 200,
            value: 'customer_name',
            headerName: 'Company Name',
            field: 'customer_name',
            text: 'text'
        },
        {
            width: 200,
            value: 'reference_number',
            headerName: 'Reference Memo ID',
            field: 'reference_number',
            text: 'text'
        },
        {
            width: 140,
            value: 'total_diamond_count',
            headerName: 'Quantity',
            field: 'total_diamond_count',
            text: 'text'
        },
        {
            width: 140,
            value: 'total_weight',
            headerName: 'Weight',
            field: 'total_weight',
            weight: 'weight'
        },
        {
            width: 180,
            value: 'total_price',
            headerName: 'Total Value',
            field: 'total_price',
            price: 'price'
        },
        {
            width: 200,
            value: 'created_at',
            headerName: 'Invoice Date',
            field: 'created_at',
            dateAndTime: 'dateAndTime'
        },
        {
            width: 200,
            value: 'report_date',
            headerName: 'Report Date',
            field: 'report_date',
            dateAndTime: 'dateAndTime'
        },
        {
            width: 125,
            value: 'totalDays',
            value1: 'status',
            headerName: 'Total Days',
            field: 'totalDays',
            invoicetotalDays: 'invoicetotalDays',
            enableSorting: false,
        },
        {
            width: 120,
            headerName: 'status',
            field: 'status',
            memoStatus: 'memoStatus',
            value: 'status',
        },

        // {
        //     width: 400,
        //     value: 'remarks',
        //     headerName: 'Remarks',
        //     field: 'remarks',
        //     text: 'text'
        // },
        // {
        //     width: 125,
        //     headerName: 'Action',
        //     field: 'action',
        //     sortable: false,
        //     view: 'view',
        //     viewOnClick: viewOnClickHandler,
        //     detail: 'detail',
        //     detailOnClick: detailOnClickHandler,
        // }
    ]

    const [selectedValue, setSelectedValue] = useState('');

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedValue(event.target.value);
    };

    useEffect(() => {
        setQuery((prev: any) => {
            const updatedQuery = { ...prev };
            if (selectedValue === '') {
                delete updatedQuery.creation_type;
            } else {
                updatedQuery.creation_type =
                    selectedValue === 'stock'
                        ? 'single'
                        : selectedValue === 'packetDiamond'
                            ? 'packet'
                            : selectedValue === 'mixed'
                                ? 'mixed'
                                : '';
            }

            return updatedQuery;
        });
    }, [selectedValue]);

    return (
        <Grid container spacing={6}>
            <Grid item xs={12}>
                <Card>
                    <TableHeader
                        isButton
                        filterButton={true}
                        filterButtonClick={handleFilter}
                        excelButton={true}
                        excelButtonClick={getExcelData}
                        value={searchFilter}
                        onChange={(e: any) => setSearchFilter(e.target.value)}
                        toggle={() => {
                            window.open('/invoice/create-invoice', '_blank')
                        }}
                        title={true}
                        titleTect="Invoice List"
                        ButtonName='Create Invoice'
                    />
                    {filterVisible && (
                        <Box
                            sx={{
                                pb: 4,
                                px: 6,
                                mx: 2,
                                pr: 4,
                                pl: 4,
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
                            <form onSubmit={handleSubmit(onSubmitFilter)}>
                                <Grid container columnSpacing={5}>
                                    {/* <Grid item xs={2.4}>
                                        <MultipleSelect label="Shape" fieldName="shape" control={control} errors={errors} options={stoneShapeData} />
                                    </Grid>
                                    <Grid item xs={2.4}>
                                        <MultipleSelect label="Color" fieldName="color" control={control} errors={errors} options={diamondColorData} />
                                    </Grid>
                                    <Grid item xs={2.4}>
                                        <MultipleSelect label="Color Intensity" fieldName="colorIntensity" control={control} errors={errors} options={colorData} />
                                    </Grid>
                                    <Grid item xs={2.4}>
                                        <InputControlField label="Min Carat ( Weight )" errors={errors} fieldName='min_weight' control={control} />
                                    </Grid>
                                    <Grid item xs={2.4}>
                                        <InputControlField label="Max Carat ( Weight )" errors={errors} fieldName='max_weight' control={control} />
                                    </Grid>
                                    {userRole?.roleId == 0 && <Grid item xs={2.4}>
                                        <SelectControlField label="Branch" fieldName="company" control={control} errors={errors} options={company} />
                                    </Grid>} */}
                                    <Grid item xs={4}>
                                        <MultipleSelect label="Customer Name" fieldName="customer" control={control} errors={errors} options={user} />
                                    </Grid>
                                    <Grid item xs={4}>
                                        <DateControlField label="Date From" fieldName="start_date" control={control} errors={errors} />
                                    </Grid>
                                    <Grid item xs={4}>
                                        <DateControlField label="Date To" fieldName="end_date" control={control} errors={errors} />
                                    </Grid>
                                    <Grid item xs={12} sx={{ display: "flex", justifyContent: "end", alignItems: 'center' }}>
                                        <Box>
                                            <Button
                                                onClick={handleCancel}
                                                variant="outlined"
                                                color="secondary"
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                onClick={handleReset}
                                                variant="outlined"
                                                color="secondary"
                                                sx={{ ml: 2 }}
                                            >
                                                reset
                                            </Button>
                                            <Button
                                                type="submit"
                                                variant="contained"
                                                sx={{ ml: 2 }}
                                            >
                                                Submit
                                            </Button>
                                        </Box>
                                    </Grid>
                                </Grid>
                            </form>
                        </Box>
                    )}
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            ml: 8,
                        }}
                    >
                        <Typography sx={{ mr: 2 }}>Type :-</Typography>
                        <Box sx={{ display: 'flex', ml: 2 }}>
                            <FormControlLabel
                                value=""
                                control={<Radio checked={selectedValue === ''} onChange={handleChange} />}
                                label="All"
                            />
                            <FormControlLabel
                                value="stock"
                                control={<Radio checked={selectedValue === 'stock'} onChange={handleChange} />}
                                label="Stock"
                            />
                            <FormControlLabel
                                value="packetDiamond"
                                control={<Radio checked={selectedValue === 'packetDiamond'} onChange={handleChange} />}
                                label="Packet Diamond"
                            />
                            <FormControlLabel
                                value="mixed"
                                control={<Radio checked={selectedValue === 'mixed'} onChange={handleChange} />}
                                label="Mixed"
                            />
                        </Box>
                    </Box>
                    <CommonTable
                        onDataFetched={handleData}
                        onLoadingChange={handleTableLoadingChange}
                        columns={column}
                        endpoint={"v1/admin/invoice"}
                        rowRedirection={true}
                        rowRedirectionKey={'id'}
                        rowRedirectionPath={'/invoice/details'}
                        keyEncode={false}
                        query={query}
                        newpage={true}
                    />
                </Card>
            </Grid>
        </Grid>
    )
}

export default InvoiceList