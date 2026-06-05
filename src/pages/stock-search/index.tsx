import { Box, Card, Grid, Typography, Button } from '@mui/material';
import React, { useEffect, useState } from 'react';
import SearchIcon from '@mui/icons-material/Search';
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import CloseIcon from '@mui/icons-material/Close';
import toast from 'react-hot-toast';
import { appErrors } from 'src/AppConstants';
import { GET_All_MASTER_FILTER } from 'src/services/AdminServices';
import CommonTable from 'src/customComponents/data-table/material-react-table';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import SelectControlField from 'src/customComponents/SelectControlledField';
import InputControlField from 'src/customComponents/InputControlledField';
import { ShapeSelector } from 'src/customComponents/Filter/shapeFilter';
import { FilterButton } from 'src/customComponents/Filter/buttonFilter';
import { useSelector, useDispatch } from 'react-redux';
import { addStockSearchFilterData } from 'src/features/filterData/StockSearchFilterSlice';
import TableHeader from 'src/customComponents/data-table/header';

const DiamondSearch = () => {

    // ---- State ---- //
    const [query, setQuery] = useState<any>('stock_search=1')
    const [masterData, setMasterData] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState(false)
    const [filterVisible, setFilterVisible] = useState(false);
    const [animateOut, setAnimateOut] = useState(false);
    const [tableData, setTableData] = useState<any>('')
    const [availableDataTable, setAvailableDataTable] = useState<any>([]);
    const [selectedRows, setSelectedRows] = useState<any>([]);
    const [isSuccess, SetIsSuccess] = useState<boolean>(false)

    // ---- Const ---- //
    const filterData = useSelector((state: any) => state.stockSearchFilter.filterData);
    const dispatch = useDispatch()

    const stoneShapeData = masterData?.shapeData?.map((item: any) => ({
        value: item.id,
        label: item.name,
        image: item.image_path ? item.image_path : '-',
    }));
    const diamondColorData = masterData?.colorData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));
    const colorData = masterData?.colorIntensityData?.map((item: any) => ({
        value: item.id,
        label: item.name,
        image: item.image_path ? item.image_path : '-',
    }));
    const diamondClarityData = masterData?.clarityData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));
    const polishData = masterData?.polishData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));
    const fluorescenceData = masterData?.fluorescenceData
        ?.map((item: any) => ({
            value: item.id,
            label: item.name,
        }));
    const symmetryData = masterData?.symmetryData
        ?.map((item: any) => ({
            value: item.id,
            label: item.name,
        }));
    const labData = masterData?.labData
        ?.map((item: any) => ({
            value: item.id,
            label: item.name,
        }));
    const company = masterData?.companyData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));
    const user = masterData?.customerData?.map((item: any) => ({
        value: item.id,
        label: item.company_name,
    }));

    // ---- Schema and Form Setup ---- //
    const schemaFilter = yup.object().shape({
        shape: yup.mixed(),
        color: yup.mixed(),
        fluorescence: yup.mixed(),
        polish: yup.mixed(),
        symmetry: yup.mixed(),
        labs: yup.mixed(),
        company: yup.string(),
        customer: yup.mixed(),
        min_weight: yup.string(),
        max_weight: yup.string(),
        clarity: yup.mixed(),
        color_intensity: yup.mixed(),
        start_date: yup.string(),
        end_date: yup.string(),
        is_active: yup.mixed(),
        min_measurement_length: yup.mixed(),
        max_measurement_length: yup.mixed(),
        min_measurement_width: yup.mixed(),
        max_measurement_width: yup.mixed(),
        min_measurement_depth: yup.mixed(),
        max_measurement_depth: yup.mixed(),
        ratio_from: yup.mixed(),
        ratio_to: yup.mixed(),
        certified: yup.mixed(),
    });

    const defaultValuesFilter = {
        shape: [],
        color: [],
        fluorescence: [],
        polish: [],
        symmetry: [],
        labs: [],
        company: '',
        customer: [],
        min_weight: '',
        max_weight: '',
        clarity: [],
        color_intensity: [],
        start_date: '',
        end_date: '',
        is_active: '',
        min_measurement_length: '',
        max_measurement_length: '',
        min_measurement_width: '',
        max_measurement_width: '',
        min_measurement_depth: '',
        max_measurement_depth: '',
        ratio_from: '',
        ratio_to: '',
        certified: '', // This is single select
    };

    const {
        reset: filterReset,
        control: filterControl,
        handleSubmit: handleFilterSubmit,
        setValue: setValueFilter,
        formState: { errors: errorsFilter },
    } = useForm({
        defaultValues: defaultValuesFilter,
        resolver: yupResolver(schemaFilter as any),
    });

    // ---- Function ---- //
    // Parse query string to object
    const parseQueryString = (queryString: string) => {
        if (!queryString) return {};
        const params = new URLSearchParams(queryString);
        const result: any = {};

        params.forEach((value, key) => {
            if (key !== 'stock_search') {
                // For multi-select fields, convert comma-separated values to arrays
                const multiSelectFields = ['shape', 'color', 'fluorescence', 'polish', 'symmetry', 'labs', 'customer', 'clarity', 'color_intensity'];
                if (multiSelectFields.includes(key) && value.includes(',')) {
                    result[key] = value.split(',');
                } else if (multiSelectFields.includes(key) && value) {
                    result[key] = [value];
                } else {
                    result[key] = value;
                }
            }
        });

        return result;
    };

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

    const onSubmitFilter = async (data: any) => {
        const queryString = Object.entries(data)
            .filter(([key, value]) => {
                if (!value) return false;
                if (Array.isArray(value)) {
                    const filteredArray = value.filter(v => v !== null && v !== undefined && v !== '');

                    return filteredArray.length > 0;
                }

                return true;
            })
            .map(([key, value]) => {
                if (Array.isArray(value)) {
                    const filteredArray = value.filter(v => v !== null && v !== undefined && v !== '');

                    return `${key}=${filteredArray.join(',')}`;
                }

                return `${key}=${value}`;
            })
            .join('&');

        const fullQueryString = queryString + '&stock_search=1';
        setQuery(fullQueryString);

        dispatch(addStockSearchFilterData(queryString));
    }

    const viewOnClickHandler = (data: any) => {
        const encodedId = Buffer?.from(data?.id?.toString(), 'utf-8').toString('base64');
        const url = `/stockDetail?stockId=${encodedId}`;

        window.open(url, '_blank');
    };

    const handleData = (data: any) => {
        setTableData(data)
    }

    const handleReset = () => {
        filterReset();
        setQuery('stock_search=1');

        // Clear filter data from Redux
        dispatch(addStockSearchFilterData(""));
    };

    const handleCancel = () => {
        setAnimateOut(true);
        filterReset();
        setQuery('stock_search=1');

        // Clear filter data from Redux
        dispatch(addStockSearchFilterData(""));
        setTimeout(() => setFilterVisible(false), 500);
    };

    // ---- UseEffect ---- //
    useEffect(() => {
        getAllMasterDataApi()
    }, []);

    useEffect(() => {
        if (isSuccess) {
            setTimeout(() => {
                SetIsSuccess(false)
            }, 500);
        }
    }, [isSuccess])

    // Restore filter data from Redux when component mounts
    useEffect(() => {
        if (filterData && Object.keys(masterData).length > 0) {
            const parsedData = parseQueryString(filterData);

            // Set form values from saved filter data
            Object.keys(parsedData).forEach(key => {
                if (Object.prototype.hasOwnProperty.call(defaultValuesFilter, key)) {
                    setValueFilter(key as any, parsedData[key]);
                }
            });

            // Set the query to include the saved filters
            const fullQueryString = filterData + '&stock_search=1';
            setQuery(fullQueryString);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filterData, masterData, setValueFilter]);

    // Initialize query with filterData on first load
    useEffect(() => {
        if (filterData) {
            const fullQueryString = filterData + '&stock_search=1';
            setQuery(fullQueryString);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Set filterVisible to true if there are saved filters when component mounts
    useEffect(() => {
        if (filterData && filterData.trim() !== '') {
            setFilterVisible(true);
        }
    }, [filterData]);

    // ---- Constants ---- //
    const certified = [
        {
            value: '1',
            label: 'Certified'
        },
        {
            value: '0',
            label: 'Non Certified'
        },
    ];

    const status = [
        {
            "value": "1",
            "label": "Active"
        },
        {
            "value": "0",
            "label": "Inactive"
        },
    ];

    const column = [
        {
            width: 100,
            headerName: 'select',
            field: 'checkbox',
            checkBox: 'checkBox',
            user_id: 'user_id',
            memo_id: 'memo_id',
            invoice_id: 'invoice_id',
            enableSorting: false,
            enableColumnFilter: false,
        },
        {
            width: 135,
            headerName: 'Action',
            field: 'action',
            enableSorting: false,
            enableColumnFilter: false,
            view: 'view',
            viewOnClick: viewOnClickHandler,
        },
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
            width: 275,
            value: 'color_intensity_name',
            value2: 'color_over_tone',
            value3: 'color_name',
            headerName: 'Fancy Color',
            field: 'color_name',
            threeName: 'threeName'
        },
        {
            width: 150,
            value: 'w_color_name',
            headerName: 'Color',
            field: 'w_color_name',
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
            width: 155,
            value: 'rate',
            headerName: 'P / Per Carat ',
            field: 'rate',
            text: 'text'
        },
        {
            width: 155,
            value: 'cost_per_carat',
            headerName: 'C / Per Carat ',
            field: 'cost_per_carat',
            text: 'text'
        },
        {
            width: 90,
            value: 'lab_name',
            headerName: 'Lab',
            field: 'lab_name',
            text: 'text'
        },
        {
            width: 130,
            value: 'report',
            headerName: 'Report',
            field: 'report',
            text: 'text'
        },
        {
            width: 175,
            value: 'customer_name',
            user_id: 'user_id',
            headerName: 'Vender',
            field: 'customer_name',
            venderText: 'venderText'
        },
        {
            width: 170,
            value: 'local_location',
            headerName: 'Local Location',
            field: 'local_location',
            text: 'text'
        },
        {
            width: 130,
            value: 'quantity',
            headerName: 'Quantity',
            field: 'quantity',
            text: 'text'
        },
        {
            width: 140,
            value: 'sieve_size',
            headerName: 'Sieve Size',
            field: 'sieve_size',
            text: 'text'
        },
        {
            width: 210,
            value: 'measurement_length',
            headerName: 'Measurement Length',
            field: 'measurement_length',
            text: 'text'
        },
        {
            width: 210,
            value: 'measurement_width',
            headerName: 'Measurement Width',
            field: 'measurement_width',
            text: 'text'
        },
        {
            width: 210,
            value: 'measurement_depth',
            headerName: 'Measurement Depth',
            field: 'measurement_depth',
            text: 'text'
        },
        {
            width: 125,
            value: 'ratio',
            headerName: 'Ratio',
            field: 'ratio',
            toFixedFour: 'toFixedFour'
        },
        {
            width: 200,
            value: 'company_name',
            headerName: 'Location',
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
            width: 115,
            headerName: 'Status',
            field: 'is_active',
            switch: 'switch',
            value: 'is_active',
            enableColumnFilter: false,
            enableSorting: false,
            disabled: true,
        },
        {
            width: 125,
            field: 'status',
            headerName: 'Status',
            value: 'status',
            stock_Status: 'stock_Status',
            enableSorting: false,
            enableColumnFilter: true,
        },
    ]

    const handleFilter = () => {
        if (filterVisible) {
            setAnimateOut(true);
            setTimeout(() => setFilterVisible(false), 500);
            dispatch(addStockSearchFilterData(""));
            setQuery('stock_search=1');
        } else {
            setFilterVisible(true);
            setAnimateOut(false);
        }
    };

    const handleAvailableDataTable = (data: any) => {
        setAvailableDataTable(data)
    }

    const handleSelectedRowsChange = (rows: any[]) => {
        setSelectedRows(rows);
    };

    const handleSelectedGridChange = (rows: any[]) => {
        setSelectedRows(rows);
    };

    const handleShare = () => {
        if (!selectedRows || selectedRows.length === 0) {
            toast.error('No rows selected to share');

            return;
        }
        const formatRow = (row: any) => {
            let firstLine = `${row.shape_name?.toUpperCase() || ''} ${row.weight || ''}ct`;

            if (row.color_intensity_name) {
                firstLine += ` ${row.color_intensity_name}`;
            }

            if (row.color_over_tone) {
                firstLine += ` { ${row.color_over_tone} }`;
            }

            if (row.color_name) {
                firstLine += ` ${row.color_name?.toUpperCase()}`;
            }

            if (row.clarity_name) {
                firstLine += ` ${row.clarity_name}`;
            }

            if (row.measurement_length || row.measurement_width || row.measurement_depth) {
                const length = row.measurement_length || 0;
                const width = row.measurement_width || 0;
                const depth = row.measurement_depth || 0;
                if (length !== 0 || width !== 0 || depth !== 0) {
                    firstLine += `\nMeasurement :- ${length}x${width}x${depth}`;
                }
            }

            return `${firstLine}
Stock # :- ${row.stock_id || ''}
Status :- ${row.status || ''}
P/ct :- $${row.rate || 0}
Total Price :- $${((row.rate || 0) * (row.weight || 0)).toFixed(2)}
Image Link :- ${row.image || '-'}
Video Link :- ${row.video || '-'}
Certificate Link :- ${row.certificate || '-'}`
        };
        let textToCopy = '';
        selectedRows.forEach((row: any, idx: number) => {
            textToCopy += formatRow(row);
            if (selectedRows.length > 1 && idx !== selectedRows.length - 1) {
                textToCopy += '\n-------------------------------\n';
            }
        });
        if (navigator.clipboard) {
            navigator.clipboard.writeText(textToCopy)
                .then(() => {
                    toast.success('Copied to clipboard!');
                    setSelectedRows([]);
                    SetIsSuccess(true);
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
                setSelectedRows([]);
                SetIsSuccess(true);
            } catch {
                toast.error('Failed to copy!');
            }
            document.body.removeChild(textarea);
        }
    }

    return (
        <Card sx={{ overflow: "visible" }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', pb: 0 }}>
                <TableHeader
                    filterButton={true}
                    filterButtonClick={handleFilter}
                    isButton
                    title={true}
                    titleTect="Stock Search"
                />
            </Box>

            {filterVisible && (
                <Box
                    sx={{
                        pb: 4,
                        px: 0,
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
                    <form onSubmit={handleFilterSubmit(onSubmitFilter)}>
                        <Grid container columnSpacing={5} rowSpacing={5}>
                            <Grid item xs={12}>
                                <Box sx={{ px: 2, borderRadius: 3 }}>
                                    <Box sx={{ mx: '16px' }}>
                                        <Grid container columnSpacing={5} rowSpacing={5}>

                                            <Grid item xs={12}>
                                                <ShapeSelector control={filterControl} name="shape" options={stoneShapeData} />
                                            </Grid>

                                            <Grid item xs={12} sx={{ ml: 2 }}>
                                                <Grid container columnSpacing={10} rowSpacing={5}>
                                                    <Grid item xs={4}>
                                                        <FilterButton control={filterControl} title="Color" name="color" options={diamondColorData} />
                                                    </Grid>
                                                    <Grid item xs={4}>
                                                        <FilterButton control={filterControl} title="Color Intensity" name="color_intensity" options={colorData} />
                                                    </Grid>
                                                    <Grid item xs={4}>
                                                        <FilterButton control={filterControl} title="Clarity" name="clarity" options={diamondClarityData} />
                                                    </Grid>
                                                </Grid>
                                            </Grid>

                                            {/* <Grid item xs={12} sx={{ ml: 2 }}>
                                                <Grid container columnSpacing={9} rowSpacing={5}>
                                                    <Grid item xs={3}>
                                                        <FilterButton control={filterControl} title="Polish" name="polish" options={polishData} />
                                                    </Grid>
                                                    <Grid item xs={3}>
                                                        <FilterButton control={filterControl} title="Symmetry" name="symmetry" options={symmetryData} />
                                                    </Grid>
                                                    <Grid item xs={3}>
                                                        <FilterButton control={filterControl} title="Fluorescence" name="fluorescence" options={fluorescenceData} />
                                                    </Grid>
                                                    <Grid item xs={3}>
                                                        <FilterButton control={filterControl} title="Lab" name="labs" options={labData} />
                                                    </Grid>
                                                </Grid>
                                            </Grid> */}

                                            <Grid item xs={12}>
                                                <Grid container columnSpacing={8} rowSpacing={5}>

                                                    <Grid item xs={4}>
                                                        <Grid container columnSpacing={4}>
                                                            <Grid item xs={6}>
                                                                <InputControlField label="Min Carat (Weight)" errors={errorsFilter} fieldName="min_weight" control={filterControl} />
                                                            </Grid>
                                                            <Grid item xs={6}>
                                                                <InputControlField label="Max Carat (Weight)" errors={errorsFilter} fieldName="max_weight" control={filterControl} />
                                                            </Grid>
                                                        </Grid>
                                                    </Grid>

                                                    <Grid item xs={4}>
                                                        <Grid container columnSpacing={4}>
                                                            <Grid item xs={6}>
                                                                <InputControlField label="Min Measurement Length" errors={errorsFilter} fieldName="min_measurement_length" control={filterControl} />
                                                            </Grid>
                                                            <Grid item xs={6}>
                                                                <InputControlField label="Max Measurement Length" errors={errorsFilter} fieldName="max_measurement_length" control={filterControl} />
                                                            </Grid>
                                                        </Grid>
                                                    </Grid>

                                                    <Grid item xs={4}>
                                                        <Grid container columnSpacing={4}>
                                                            <Grid item xs={6}>
                                                                <InputControlField label="Min Measurement Width" errors={errorsFilter} fieldName="min_measurement_width" control={filterControl} />
                                                            </Grid>
                                                            <Grid item xs={6}>
                                                                <InputControlField label="Max Measurement Width" errors={errorsFilter} fieldName="max_measurement_width" control={filterControl} />
                                                            </Grid>
                                                        </Grid>
                                                    </Grid>

                                                    <Grid item xs={4}>
                                                        <Grid container columnSpacing={4}>
                                                            <Grid item xs={6}>
                                                                <InputControlField label="Min Measurement Depth" errors={errorsFilter} fieldName="min_measurement_depth" control={filterControl} />
                                                            </Grid>
                                                            <Grid item xs={6}>
                                                                <InputControlField label="Max Measurement Depth" errors={errorsFilter} fieldName="max_measurement_depth" control={filterControl} />
                                                            </Grid>
                                                        </Grid>
                                                    </Grid>

                                                    <Grid item xs={4}>
                                                        <Grid container columnSpacing={4}>
                                                            <Grid item xs={6}>
                                                                <InputControlField label="Ratio From" errors={errorsFilter} fieldName="ratio_from" control={filterControl} />
                                                            </Grid>
                                                            <Grid item xs={6}>
                                                                <InputControlField label="Ratio To" errors={errorsFilter} fieldName="ratio_to" control={filterControl} />
                                                            </Grid>
                                                        </Grid>
                                                    </Grid>

                                                    <Grid item xs={4}>
                                                        <FilterButton singleSelect control={filterControl} title="Certificate" name="certified" size={6} options={certified} />
                                                    </Grid>

                                                    {/* <Grid item xs={4}>
                                                        <MultipleSelect label="Vendor" fieldName="customer" control={filterControl} errors={errorsFilter} options={user} />
                                                    </Grid>

                                                    {userRole?.roleId === "0" && (
                                                        <Grid item xs={4}>
                                                            <SelectControlField label="Company" fieldName="company" control={filterControl} errors={errorsFilter} options={company} />
                                                        </Grid>
                                                    )} */}

                                                    <Grid item xs={4}>
                                                        <SelectControlField label="Status" fieldName="is_active" control={filterControl} errors={errorsFilter} options={status} />
                                                    </Grid>

                                                    {/* <Grid item xs={4}>
                                                        <Grid container columnSpacing={4}>
                                                            <Grid item xs={6}>
                                                                <DateControlField label="Date From" fieldName="start_date" control={filterControl} errors={errorsFilter} />
                                                            </Grid>
                                                            <Grid item xs={6}>
                                                                <DateControlField label="Date To" fieldName="end_date" control={filterControl} errors={errorsFilter} />
                                                            </Grid>
                                                        </Grid>
                                                    </Grid> */}

                                                </Grid>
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
                                        bgcolor: "#F0F0F0",
                                        p: 2,
                                        borderRadius: 3,
                                        marginTop: 5,
                                    }}
                                >
                                    <Typography variant="body1" color="textSecondary" sx={{ ml: 3 }}>
                                        {availableDataTable?.length || 0} Total Stones Found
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
            )}

            <Grid spacing={6}>
                <Grid item xs={12}>
                    <CommonTable
                        cards={true}
                        header={true}
                        optionsButton={false}
                        onDataFetched={handleData}
                        onShareClick={handleShare}
                        columns={column}
                        endpoint={"v1/admin/stock"}
                        rowRedirection={true}
                        redirectionkey='stockId'
                        onSelectedRowsChange={handleSelectedRowsChange}
                        onSelectedGridChange={handleSelectedGridChange}
                        availableData={handleAvailableDataTable}
                        rowRedirectionKey={'id'}
                        rowRedirectionPath={'/stockDetail'}
                        keyEncode={true}
                        isSuccess={isSuccess}
                        query={query}
                        noRecordsMessage="No Stock Available"
                        newpage={true}
                    />
                </Grid>
            </Grid>
        </Card>
    )
}

export default DiamondSearch;
