// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Box, Button, Radio, Typography, FormControlLabel } from '@mui/material'
import { useEffect, useState } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import { DEFAULT_STATUS_CODE_SUCCESS, SEARCH_DELAY_TIME, appErrors } from 'src/AppConstants'
import { toast } from 'react-hot-toast'
import { BusinessUser, ICommonPagination } from 'src/data/interface'
import { createPagination } from 'src/utils/sharedFunction'
import Router from 'next/router'
import { COMPANY_LIST, CUSTOMER_DROP_DOWN, GET_ALL_MEMO, GET_ALL_MEMO_EXCEL, GET_SINGLE_MASTER } from 'src/services/AdminServices'
import SelectControlField from 'src/customComponents/SelectControlledField'
import InputControlField from 'src/customComponents/InputControlledField'
import DateControlField from 'src/customComponents/data-table/DateControlledField'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { MasterType } from 'src/utils/constant'
import XLSX from 'sheetjs-style'
import MultipleSelect from 'src/customComponents/MultipleSelect'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import CommonTable from 'src/customComponents/data-table/material-react-table'

const schemaFilter = yup.object().shape({
    shape: yup.mixed(),
    color: yup.mixed(),
    status: yup.string(),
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
    status: '',
    customer: '',
    min_weight: '',
    max_weight: '',
    clarity: '',
    colorIntensity: '',
    start_date: '',
    end_date: '',
    company: ''
};

const memoStatusData = [
    { value: 'active', label: 'Active' },
    { value: 'close', label: 'Close' }
]

const Memo = () => {

    let timer: any

    // ----- State ----- //

    const [searchFilter, setSearchFilter] = useState()
    const [pagination, setPagination] = useState({ ...createPagination(), search_text: '' })
    const [filterVisible, setFilterVisible] = useState(false);
    const [animateOut, setAnimateOut] = useState(false);
    const [query, setQuery] = useState<any>('')
    const [masterData, setMasterData] = useState<Record<string, any>>({});
    const [company, setCompany] = useState([])
    const [user, setUser] = useState([])
    const [loading, setLoading] = useState(false)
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

    // ----- Memo List API ----- //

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
        tableData.forEach((memo: any, index: number) => {
            exportData.push({
                'SR NO': index + 1,
                'Customer': memo?.customer_name || '-',
                'Company': memo?.company_name || '-',
                'Memo Number': memo?.memo_number || '-',
                'Reference Number': memo?.reference_number || '-',
                'Memo Date': memo?.created_at ? new Date(memo.created_at).toLocaleDateString() : '-',
                'Report Date': memo?.report_date ? new Date(memo.report_date).toLocaleDateString() : '-',
                'Contact': memo?.contact || '-',
                'Total Diamond Count': memo?.total_diamond_count || '0',
                'Total Weight': memo?.total_weight || '0',
                'Total Item Price': memo?.total_item_price || '0',
                'Discount': memo?.discount || '0',
                'Shipping Charge': memo?.shipping_charge || '0',
                'Total Price': memo?.total_price || '0',
                'Status': memo?.status?.toUpperCase() || '-',
                'Remarks': memo?.remarks || '-',
            });
            currentRow++;
            if (memo?.memo_details && memo.memo_details.length > 0) {
                exportData.push({
                    'SR NO': '',
                    'Customer': 'Stock Type',
                    'Company': 'Stock ID',
                    'Memo Number': 'Shape',
                    'Reference Number': 'Color',
                    'Memo Date': 'Clarity',
                    'Report Date': 'Item Quantity',
                    'Contact': 'Item Weight',
                    'Total Diamond Count': 'Cost Per Carat',
                    'Total Weight': 'Stock Price',
                    'Total Item Price': 'Memo Type',
                    'Discount': 'Item Status',
                    'Shipping Charge': '',
                    'Total Price': '',
                    'Status': '',
                    'Remarks': '',
                });
                currentRow++;
                memo.memo_details.forEach((item: any) => {
                    exportData.push({
                        'SR NO': '',
                        'Customer': item?.stock_type?.toUpperCase() || '-',
                        'Company': item?.stock_id || '-',
                        'Memo Number': item?.shape || '-',
                        'Reference Number': item?.color || '-',
                        'Memo Date': item?.clarity || '-',
                        'Report Date': item?.quantity || '-',
                        'Contact': item?.weight || '-',
                        'Total Diamond Count': item?.cost_per_carat || '-',
                        'Total Weight': item?.stock_price || '-',
                        'Total Item Price': item?.memo_type || '-',
                        'Discount': item?.status || '-',
                        'Shipping Charge': '',
                        'Total Price': '',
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
            { wch: 15 },
            { wch: 35 },
        ];
        worksheet['!cols'] = columnWidths;
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Memo List');
        XLSX.writeFile(workbook, `Memo_${new Date().toISOString().split('T')[0]}.xlsx`);
        toast.success('Data exported successfully');
    }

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
        // getUserMemoHistory(pagination)
        getAllCompany()
        getAllCustomerList()
    }, [])

    // ---- function ---- //

    const viewOnClickHandler = async (data: any) => {
        if (data?.creation_type === 'packet') {
            Router.push({ pathname: '/memo/details', query: { id: data.id, creation_type: 'packet' } })
        } else {
            Router.push({ pathname: '/memo/details', query: { id: data.id } })
        }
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


    const handleData = (data: any) => {
        setTableData(data)
    }

    const handleTableLoadingChange = (loading: boolean) => {
        setTableLoading(loading)
    }

    const onSubmitFilter = (data: any) => {
        const queryString = Object.entries(data)
            .filter(([key, value]) => value)
            .map(([key, value]) => `${key}=${value}`)
            .join('&');
        setQuery(queryString)
    }

    // + `creation_type=packet`

    const handleCancel = () => {
        setAnimateOut(true);
        setTimeout(() => setFilterVisible(false), 500);
        reset();
        setQuery('')
    };

    const handleReset = () => {
        reset();
        setQuery('')
    };

    const detailOnClickHandler = async (data: any) => {
        Router.push({ pathname: '/memo/memo-detail', query: { id: data.id } })
    }

    // ----- Table column ----- //

    const column = [
        {
            width: 120,
            value: 'memo_number',
            headerName: ' SR.No.',
            field: 'memo_number',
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
            headerName: 'Memo Date',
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
            width: 150,
            value: 'totalDays',
            value1: 'status',
            headerName: 'Total Days',
            field: 'totalDays',
            MemototalDays: 'MemototalDays',
            enableSorting: false,
            enableColumnFilter: false,
        },
        {
            width: 150,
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
        //     width: 150,
        //     headerName: 'Action',
        //     field: 'action',
        //     view: 'view',
        //     sortable: false,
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
        <div id="print-content">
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
                                window.open('/memo/create-memo', '_blank')
                            }}
                            title={true}
                            titleTect="Memo List"
                            ButtonName='Create Memo'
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
                                        {userRole?.roleId == 0 && <Grid item xs={2.4}>
                                            <SelectControlField label="Branch" fieldName="company" control={control} errors={errors} options={company} />
                                        </Grid>} */}
                                        <Grid item xs={3}>
                                            <MultipleSelect label="Customer Name" fieldName="customer" control={control} errors={errors} options={user} />
                                        </Grid>
                                        {/* <Grid item xs={2.4}>
                                            <InputControlField label="Min Carat ( Weight )" errors={errors} fieldName='min_weight' control={control} />
                                        </Grid>
                                        <Grid item xs={2.4}>
                                            <InputControlField label="Max Carat ( Weight )" errors={errors} fieldName='max_weight' control={control} />
                                        </Grid> */}

                                        <Grid item xs={3}>
                                            <SelectControlField label="Status" fieldName="status" control={control} errors={errors} options={memoStatusData} />
                                        </Grid>
                                        <Grid item xs={3}>
                                            <DateControlField label="Date From" fieldName="start_date" control={control} errors={errors} />
                                        </Grid>
                                        <Grid item xs={3}>
                                            <DateControlField label="Date To" fieldName="end_date" control={control} errors={errors} />
                                        </Grid>
                                        <Grid item xs={12} sx={{ display: "flex", justifyContent: "end", alignItems: 'center' }}>
                                            <Box >
                                                <Button
                                                    onClick={handleCancel}
                                                    variant="outlined"
                                                    color="secondary"
                                                >
                                                    Cancel
                                                </Button>
                                                <Button
                                                    sx={{ ml: 2 }}
                                                    onClick={handleReset}
                                                    variant="outlined"
                                                    color="secondary"
                                                >
                                                    Reset
                                                </Button>
                                                <Button
                                                    type="submit"
                                                    variant="contained"
                                                    sx={{ ml: 2 }}
                                                    disabled={loading}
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
                            endpoint={"v1/admin/memo"}
                            rowRedirection={true}
                            rowRedirectionKey={'id'}
                            rowRedirectionPath={'/memo/details'}
                            keyEncode={false}
                            query={query}
                            newpage={true}
                        />

                    </Card>
                </Grid>
            </Grid>
        </div>
    )
}

export default Memo