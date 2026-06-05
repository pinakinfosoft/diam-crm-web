import {
    Grid,
    Card,
    Button,
    Typography,
    Box,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { GET_All_MASTER_FILTER } from 'src/services/AdminServices'
import { useRouter } from 'next/router'
import React from 'react'
import SelectControlField from 'src/customComponents/SelectControlledField'
import InputControlField from 'src/customComponents/InputControlledField'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import XLSX from 'sheetjs-style'
import DateControlField from 'src/customComponents/data-table/DateControlledField'
import MultipleSelect from 'src/customComponents/MultipleSelect'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import { status } from 'src/utils/constant'
import { useSelector, useDispatch } from 'react-redux'
import { addFilterDataData } from 'src/features/filterData/FilterDataSlice'
import CommonTable from 'src/customComponents/data-table/material-react-table'
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from '@mui/icons-material/Close';
import TableHeader from 'src/customComponents/data-table/header'
import { ShapeSelector } from 'src/customComponents/Filter/shapeFilter'
import { FilterButton } from 'src/customComponents/Filter/buttonFilter'

const StockReport = () => {

    // ---- state ---- //

    const [filterVisible, setFilterVisible] = useState(false);
    const [animateOut, setAnimateOut] = useState(false);
    const [query, setQuery] = useState<any>('')
    const [tableData, setTableData] = useState<any>('')
    const [masterData, setMasterData] = useState<Record<string, any>>({});

    // ---- const ---- //

    const stoneShapeData = masterData?.shapeData?.map((item: any) => ({
        value: item.id,
        label: item.name,
        image: item.image_path ? item.image_path : '-',
    }));
    const diamondColorData = masterData?.colorData?.map((item: any) => ({
        value: item.id,
        label: item.name,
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
    const colorData = masterData?.colorIntensityData?.map((item: any) => ({
        value: item.id,
        label: item.name,
        image: item.image_path ? item.image_path : '-',
    }));
    const filterData = useSelector((state: any) => state.filterData.filterData);
    const dispatch = useDispatch()

    const schemaFilter = yup.object().shape({
        growthType: yup.mixed(),
        status: yup.mixed(),
        culet: yup.mixed(),
        cutGrade: yup.mixed(),
        min_measurement_length: yup.mixed(),
        max_measurement_length: yup.mixed(),
        min_measurement_width: yup.mixed(),
        max_measurement_width: yup.mixed(),
        min_measurement_depth: yup.mixed(),
        max_measurement_depth: yup.mixed(),
        ratio_from: yup.mixed(),
        ratio_to: yup.mixed(),
        min_depth_value: yup.mixed(),
        max_depth_value: yup.mixed(),
        min_table_value: yup.mixed(),
        max_table_value: yup.mixed(),
        girdle_from: yup.mixed(),
        girdle_to: yup.mixed(),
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
    });

    const defaultValuesFilter = {
        growthType: '',
        status: '',
        culet: '',
        cutGrade: '',
        min_measurement_length: '',
        max_measurement_length: '',
        min_measurement_width: '',
        max_measurement_width: '',
        min_measurement_depth: '',
        max_measurement_depth: '',

        ratio_from: '',
        ratio_to: '',
        min_depth_value: '',
        max_depth_value: '',
        min_table_value: '',
        max_table_value: '',
        girdle_from: '',
        girdle_to: '',
        shape: '',
        color: '',
        fluorescence: '',
        polish: '',
        symmetry: '',
        labs: '',
        company: '',
        customer: '',
        min_weight: '',
        max_weight: '',
        clarity: '',
        color_intensity: '',
        start_date: '',
        end_date: ''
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
    const route = useRouter()
    const { id } = route.query
    const userRole = localStorageUtils.getUserRole()

    // ---- function ---- //

    const getExcelData = async () => {
        const stockReportList = tableData?.map((value: any) => ({
            "stock #": value?.stock_id,
            "available": value?.status,
            "shape": value?.shape_name,
            "quantity": value?.quantity,
            "weight": value?.weight,
            "rate": value?.rate,
            "color": value?.color_name,
            "color intensity": value?.color_intensity_name,
            "clarity": value?.clarity_name,
            "video": value?.video,
            "image": value?.image,
            "certificate": value?.certificate,
            "lab": value?.lab_name,
            "report": value?.report,
            "polish": value?.polish_name,
            "symmetry": value?.symmetry_name,
            "measurement length": value?.measurement_length,
            "measurement width": value?.measurement_width,
            "measurement depth": value?.measurement_depth,
            "table %": value?.table_value,
            "depth %": value?.depth_value,
            "ratio": value?.ratio,
            "fluorescence": value?.fluorescence_name,
            "location": value?.company_name,
            "vender": value?.customer_name,
            "local location": value?.local_location,
            "user comment": value?.user_comments,
            "admin comment": value?.admin_comments,
        }));
        if (stockReportList.length === 0) {
            toast?.error('No data available to export')
        } else {
            const worksheet = XLSX.utils.json_to_sheet(stockReportList);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Stock List');
            XLSX.writeFile(workbook, 'Stock.xlsx');
        }
    }

    function parseQueryString(query: any) {
        return query.split("&").reduce((acc: any, param: any) => {
            const [key, value] = param.split("=");
            const values = value?.split(",").map(String);

            if (key === "shape" || key === "color" || key === "customer" || key === "clarity" || key === "color_intensity") {
                acc[key] = values;
            } else {
                acc[key] = values?.length > 1 ? values : values?.[0];
            }

            return acc;
        }, {});
    }

    const parsedData: any = parseQueryString(query);

    const onSubmitFilter = async (data: any) => {
        const queryString = Object.entries(data)
            .filter(([key, value]) => value)
            .map(([key, value]) => `${key}=${value}`)
            .join('&');
        dispatch(addFilterDataData(queryString))
    }

    const handleData = (data: any) => {
        setTableData(data)
    }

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

    const handleFilter = () => {
        if (filterVisible) {
            setAnimateOut(true);
            setTimeout(() => setFilterVisible(false), 500);
        } else {
            setFilterVisible(true);
            setAnimateOut(false);
        }
    };

    const handleCancel = () => {
        setAnimateOut(true);
        filterReset()
        setQuery('')
        setTimeout(() => setFilterVisible(false), 500);
        dispatch(addFilterDataData(""))
    };

    const handleReset = () => {
        filterReset()
        setQuery('')
        dispatch(addFilterDataData(""))
    };

    // ---- useEffect ---- //

    useEffect(() => {
        getAllMasterDataApi()
    }, []);

    useEffect(() => {
        if (filterData !== "") {
            setQuery(filterData)
        }
    }, [filterData])

    useEffect(() => {
        if (filterData !== "" && parsedData) {
            setFilterVisible(true)
            setValueFilter('min_measurement_length', parsedData?.min_measurement_length);
            setValueFilter('max_measurement_length', parsedData?.max_measurement_length);
            setValueFilter('min_measurement_width', parsedData?.min_measurement_width);
            setValueFilter('max_measurement_width', parsedData?.max_measurement_width);
            setValueFilter('min_measurement_depth', parsedData?.min_measurement_depth);
            setValueFilter('max_measurement_depth', parsedData?.max_measurement_depth);
            setValueFilter('fluorescence', parsedData?.fluorescence);
            setValueFilter('polish', parsedData?.polish);
            setValueFilter('symmetry', parsedData?.symmetry);
            setValueFilter('labs', parsedData?.labs);
            setValueFilter('min_table_value', parsedData?.min_table_value);
            setValueFilter('max_table_value', parsedData?.max_table_value);
            setValueFilter('status', parsedData?.status);
            setValueFilter('min_depth_value', parsedData?.min_depth_value);
            setValueFilter('max_depth_value', parsedData?.max_depth_value);
            setValueFilter('shape', parsedData?.shape);
            setValueFilter('color', parsedData?.color);
            setValueFilter('customer', parsedData?.customer);
            setValueFilter('clarity', parsedData?.clarity);
            setValueFilter('color_intensity', parsedData?.color_intensity);
            setValueFilter('company', parsedData?.company)
            setValueFilter('min_weight', parsedData?.min_weight)
            setValueFilter('max_weight', parsedData?.max_weight)
            setValueFilter('start_date', parsedData?.start_date)
            setValueFilter('end_date', parsedData?.end_date)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filterData, parsedData])

    const column = [
        {
            width: 130,
            value: 'stock_id',
            headerName: 'Stock Id',
            field: 'stock_id',
            text: 'text'
        },
        {
            width: 110,
            value: 'shape_name',
            headerName: 'Shape',
            field: 'shape_name',
            text: 'text'
        },
        {
            width: 190,
            value: 'color_intensity_name',
            value2: 'color_name',
            headerName: 'Color',
            field: 'color_name',
            twoName: 'twoName'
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
            width: 90,
            value: 'lab_name',
            headerName: 'Lab',
            field: 'lab_name',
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
            width: 170,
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
            width: 125,
            field: 'status',
            headerName: 'Status',
            value: 'status',
            stock_Status: 'stock_Status',
            enableSorting: false,
            enableColumnFilter: true,
        },
    ]

    return (

        <Card sx={{ overflow: "visible" }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', pb: 0 }
            }>
                <TableHeader
                    filterButton={true}
                    filterButtonClick={handleFilter}
                    excelButton={true}
                    excelButtonClick={getExcelData}
                    isButton
                    pdfButton={true}
                    pdfButtonClick={getExcelData}
                    title={true}
                    titleTect="Stock Report"
                />
            </Box >
            {
                filterVisible && (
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

                                                {/* <Grid item xs={3}>
                                                <MultipleSelect label="Growth Type" fieldName="growthType" control={filterControl} errors={errorsFilter} options={growthType} />
                                            </Grid> */}
                                                <Grid item xs={4}>
                                                    <SelectControlField label="Status" fieldName="status" control={filterControl} errors={errorsFilter} options={status} />
                                                </Grid>
                                                <Grid item xs={4}>
                                                    <MultipleSelect label="Vender" fieldName="customer" control={filterControl} errors={errorsFilter} options={user} />
                                                </Grid>
                                                {userRole?.roleId === "0" && (
                                                    <Grid item xs={4}>
                                                        <SelectControlField label="Company" fieldName="company" control={filterControl} errors={errorsFilter} options={company} />
                                                    </Grid>
                                                )}

                                                <Grid item xs={12}>
                                                    <ShapeSelector control={filterControl} name="shape" options={stoneShapeData} />
                                                </Grid>

                                                <Grid item xs={12} sx={{ ml: 2 }}>
                                                    <Grid container columnSpacing={20} rowSpacing={5}>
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

                                                <Grid item xs={12} sx={{ ml: 2 }}>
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
                                                </Grid>

                                                {/* <Grid item xs={4}>
                                                        <MultipleSelect label="Culet" fieldName="culet" control={filterControl} errors={errorsFilter} options={culet} />
                                                    </Grid> */}


                                                <Grid item xs={12} >
                                                    <Grid container columnSpacing={9} rowSpacing={5}>

                                                        <Grid item xs={3}>
                                                            <Grid container columnSpacing={4}>
                                                                <Grid item xs={6}>
                                                                    <DateControlField label="Date From" fieldName="start_date" control={filterControl} errors={errorsFilter} />
                                                                </Grid>
                                                                <Grid item xs={6}>
                                                                    <DateControlField label="Date To" fieldName="end_date" control={filterControl} errors={errorsFilter} />
                                                                </Grid>
                                                            </Grid>
                                                        </Grid>

                                                        <Grid item xs={3}>
                                                            <Grid container columnSpacing={4}>
                                                                <Grid item xs={6}>
                                                                    <InputControlField label="Table From" errors={errorsFilter} fieldName="min_table_value" control={filterControl} />
                                                                </Grid>
                                                                <Grid item xs={6}>
                                                                    <InputControlField label="Table To" errors={errorsFilter} fieldName="max_table_value" control={filterControl} />
                                                                </Grid>
                                                            </Grid>
                                                        </Grid>

                                                        <Grid item xs={3}>
                                                            <Grid container columnSpacing={4}>
                                                                <Grid item xs={6}>
                                                                    <InputControlField label="Depth From" errors={errorsFilter} fieldName="min_depth_value" control={filterControl} />
                                                                </Grid>
                                                                <Grid item xs={6}>
                                                                    <InputControlField label="Depth To" errors={errorsFilter} fieldName="max_depth_value" control={filterControl} />
                                                                </Grid>
                                                            </Grid>
                                                        </Grid>


                                                        <Grid item xs={3}>
                                                            <Grid container columnSpacing={4}>
                                                                <Grid item xs={6}>
                                                                    <InputControlField label="Min Carat (Weight)" errors={errorsFilter} fieldName="min_weight" control={filterControl} />
                                                                </Grid>
                                                                <Grid item xs={6}>
                                                                    <InputControlField label="Max Carat (Weight)" errors={errorsFilter} fieldName="max_weight" control={filterControl} />
                                                                </Grid>
                                                            </Grid>
                                                        </Grid>

                                                    </Grid>
                                                </Grid>

                                                <Grid item xs={12} >
                                                    <Grid container columnSpacing={9} rowSpacing={5}>

                                                        <Grid item xs={3}>
                                                            <Grid container columnSpacing={4}>
                                                                <Grid item xs={6}>
                                                                    <InputControlField label="Min Measurement Length" errors={errorsFilter} fieldName="min_measurement_length" control={filterControl} />
                                                                </Grid>
                                                                <Grid item xs={6}>
                                                                    <InputControlField label="Max Measurement Length" errors={errorsFilter} fieldName="max_measurement_length" control={filterControl} />
                                                                </Grid>
                                                            </Grid>
                                                        </Grid>

                                                        <Grid item xs={3}>
                                                            <Grid container columnSpacing={4}>
                                                                <Grid item xs={6}>
                                                                    <InputControlField label="Min Measurement Width" errors={errorsFilter} fieldName="min_measurement_width" control={filterControl} />
                                                                </Grid>
                                                                <Grid item xs={6}>
                                                                    <InputControlField label="Max Measurement Width" errors={errorsFilter} fieldName="max_measurement_width" control={filterControl} />
                                                                </Grid>
                                                            </Grid>
                                                        </Grid>

                                                        <Grid item xs={3}>
                                                            <Grid container columnSpacing={4}>
                                                                <Grid item xs={6}>
                                                                    <InputControlField label="Min Measurement Depth" errors={errorsFilter} fieldName="min_measurement_depth" control={filterControl} />
                                                                </Grid>
                                                                <Grid item xs={6}>
                                                                    <InputControlField label="Max Measurement Depth" errors={errorsFilter} fieldName="max_measurement_depth" control={filterControl} />
                                                                </Grid>
                                                            </Grid>
                                                        </Grid>
                                                    </Grid>
                                                </Grid>

                                                {/* <Grid item xs={12} >
                                                <Grid container columnSpacing={20} rowSpacing={5}>

                                                    <Grid item xs={2}>
                                                        <InputControlField label="Ratio From" errors={errorsFilter} fieldName="ratio_from" control={filterControl} />
                                                    </Grid>
                                                    <Grid item xs={2}>
                                                        <InputControlField label="Ratio To" errors={errorsFilter} fieldName="ratio_to" control={filterControl} />
                                                    </Grid>

                                                </Grid>
                                            </Grid> */}

                                                {/* <Grid item xs={12} >
                                                <Grid container columnSpacing={20} rowSpacing={5}>
                                                    <Grid item xs={4}>
                                                        <MultipleSelect label="Cut Grade" fieldName="cutGrade" control={filterControl} errors={errorsFilter} options={cutGradeData} />
                                                    </Grid>
                                                    <Grid item xs={2}>
                                                        <InputControlField label="Girdle From" errors={errorsFilter} fieldName="girdle_from" control={filterControl} />
                                                    </Grid>
                                                    <Grid item xs={2}>
                                                        <InputControlField label="Girdle To" errors={errorsFilter} fieldName="girdle_to" control={filterControl} />
                                                    </Grid>
                                                </Grid>
                                            </Grid> */}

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
                                            marginTop: 5,
                                        }}
                                    >
                                        <Typography variant="body1" color="textSecondary" sx={{ ml: 3 }}>
                                            {tableData?.length} Total Stones Found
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

            <Grid spacing={6}>
                <Grid item xs={12}>
                    <CommonTable
                        cards={false}
                        header={false}
                        excelDonwload={getExcelData}
                        onDataFetched={handleData}
                        columns={column}
                        endpoint={"v1/admin/stock"}
                        rowRedirection={true}
                        rowRedirectionKey={'id'}
                        rowRedirectionPath={'/stockDetail'}
                        keyEncode={true}
                        query={query}
                    />
                </Grid>
            </Grid >
        </Card>
    )
}

export default StockReport