import {
    Grid,
    Card,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Slide,
    Typography,
    Box,
    Tabs,
    Tab,
    Drawer,
    IconButton,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { ADD_MEMO, MULTIPLE_PACKET_DELETE, PACKET_STATUS, PACKET_DELETE, GET_All_MASTER_FILTER } from 'src/services/AdminServices'
import { useRouter } from 'next/router'
import DeleteDataModel from 'src/customComponents/delete-model'
import React from 'react'
import Divider from '@mui/material/Divider'
import SelectControlField from 'src/customComponents/SelectControlledField'
import InputControlField from 'src/customComponents/InputControlledField'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import XLSX from 'sheetjs-style'
import DateControlField from 'src/customComponents/data-table/DateControlledField'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import DateControlFieldForm from 'src/customComponents/dateControlledField'
import { useSelector, useDispatch } from 'react-redux'
import CommonTable from 'src/customComponents/data-table/material-react-table'
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from '@mui/icons-material/Close';
import TableHeader from 'src/customComponents/data-table/header'
import { ShapeSelector } from 'src/customComponents/Filter/shapeFilter'
import { FilterButton } from 'src/customComponents/Filter/buttonFilter'
import { addFilterPacketDataData } from 'src/features/filterData/PacketFilterDataSlice'

const PacketDiamond = () => {

    // ---- state ---- //

    const [deleteId, setDeleteId] = useState<any>(0)
    const [showModel, setShowModel] = useState(false)
    const [selectedRows, setSelectedRows] = useState<any>([]);
    const [open, setOpen] = useState<any>(false);
    const [showModelDelete, setShowModelDelete] = useState(false)
    const [isSuccess, SetIsSuccess] = useState<boolean>(false)
    const [deleteSuccess, SetDeleteSuccess] = useState<boolean>(false)
    const [filterVisible, setFilterVisible] = useState(false);
    const [masterData, setMasterData] = useState<Record<string, any>>({});
    const [query, setQuery] = useState<any>('')
    const [loading, setLoading] = useState(false)
    const [statusSuccess, SetStatusSuccess] = useState<boolean>(false)
    const [loadingDelete, setLoadingDelete] = useState(false)
    const [loadingMultipleDelete, setLoadingMultipleDelete] = useState(false)
    const [tableData, setTableData] = useState<any>('')
    const [activeTab, setActiveTab] = useState(0); // 0: all, 1: purchased, 2: normally added

    // ---- const ---- //

    const stoneShapeData = masterData?.shapeData?.map((item: any) => ({
        value: item.id,
        label: item.name,
        image: item.image_path ? item.image_path : '-',
    }));
    const whiteDiamondColorData = masterData?.wColorData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const diamondColorData = masterData?.colorData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));
    const company = masterData?.companyData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const [selectedShape, setSelectedShape] = useState<string[]>([]);
    const [filteredMeasurement, setFilteredMeasurement] = useState<any[]>([]);

    const measurement = masterData?.measurementData?.map((item: any) => ({
        value: item.measurement,
        label: item.measurement,
        shape: item.shape || []
    }));

    const user = masterData?.customerData?.map((item: any) => ({
        value: item.id,
        label: item.company_name,
    }));

    const adminID: any = localStorage.getItem('userRole');
    const parsedAdminID = JSON.parse(adminID);
    const roleId = parsedAdminID?.roleId;
    const filterData = useSelector((state: any) => state.filterDataPacket.filterData);
    const dispatch = useDispatch()
    const DeleteIds = selectedRows?.map((item: any) => item.packet_id)
    const schema = yup.object().shape({
        vender: yup.string().required("Vender is required"),
        company: yup.string().test(
            "company-required-based-on-roleId",
            "Company is required",
            function (value) {
                return roleId !== "0" || (!!value && value.trim() !== "");
            }
        ),
        contact: yup.string().nullable(),
        salesperson: yup.string().nullable(),
        ship_via: yup.string().nullable(),
        report_date: yup.string().nullable(),
        cust_order: yup.string().nullable(),
        tracking: yup.string().nullable(),
        remarks: yup.string(),
    });
    const schemaFilter = yup.object().shape({
        growthType: yup.mixed(),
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
        w_color: yup.mixed(),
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
        sieve_size: yup.string(),
        measurement: yup.mixed(),
        average_weight: yup.string(),
    });
    const defaultValues = {
        vender: '',
        remarks: '',
        company: '',
        contact: '',
        salesperson: '',
        ship_via: '',
        report_date: '',
        cust_order: '',
        tracking: ''
    };
    const defaultValuesFilter = {
        growthType: '',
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
        w_color: '',
        fluorescence: '',
        polish: '',
        symmetry: '',
        labs: '',
        company: '',
        customer: '',
        min_weight: '',
        max_weight: '',
        clarity: '',
        sieve_size: '',
        color_intensity: '',
        start_date: '',
        end_date: '',
        measurement: '',
        average_weight: '',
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

    const editOnClickHandler = (data: any) => {
        const encodedId = Buffer?.from(data?.id.toString(), 'utf-8').toString(
            'base64',
        )
        window.open(`/addPacketDiamond?packetId=${encodedId}`, '_blank');
    }

    const getExcelData = async () => {

        const packetReportList = tableData?.map((value: any) => ({
            "packet #": value?.packet_id,
            "shape": value?.shape_name,
            "quantity": value?.quantity,
            "weight": value?.weight ? value?.weight?.toFixed(2) : "-",
            "price per carat": value?.price_per_carat,
            "rate": value?.rate,
            "fancy color": value?.color_name,
            "color intensity": value?.color_intensity_name,
            "color over tone": value?.color_intensity_name,
            "color": value?.w_color_name,
            "clarity": value?.clarity_name,
            "video": value?.video,
            "image": value?.image,
            "certificate": value?.certificate,
            "lab": value?.lab_name,
            "report": value?.report,
            "polish": value?.polish_name,
            "symmetry": value?.symmetry_name,
            "measurement":
                value?.measurement_length && value?.measurement_width && value?.measurement_depth
                    ? `${value?.measurement_length}x${value?.measurement_width}x${value?.measurement_depth}`
                    : "",
            "sieve size": value?.sieve_size,
            "table %": value?.table_value,
            "depth %": value?.depth_value,
            "ratio": value?.ratio,
            "fluorescence": value?.fluorescence_name,
            "location": value?.company_name,
            "local location": value?.local_location,
            "user comment": value?.user_comments,
            "admin comment": value?.admin_comments,
        }));
        if (packetReportList.length === 0) {
            toast?.error('No data available to export')
        } else {
            const worksheet = XLSX.utils.json_to_sheet(packetReportList);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Packet List');
            XLSX.writeFile(workbook, 'Packet.xlsx');
        }
    }

    function parseQueryString(query: any) {
        return query.split("&").reduce((acc: any, param: any) => {
            const [key, value] = param.split("=");
            const values = value?.split(",").map(String);

            if (key === "shape" || key === "color" || key === "w_color" || key === "customer" || key === "clarity" || key === "color_intensity") {
                acc[key] = values;
            } else {
                acc[key] = values?.length > 1 ? values : values?.[0];
            }

            return acc;
        }, {});
    }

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

        dispatch(addFilterPacketDataData(queryString))
        setFilterVisible(false);
    }

    useEffect(() => {
        if (query !== "") {
            const parsedData: any = parseQueryString(query);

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
            setValueFilter('min_depth_value', parsedData?.min_depth_value);
            setValueFilter('max_depth_value', parsedData?.max_depth_value);
            setValueFilter('shape', parsedData?.shape);
            setValueFilter('color', parsedData?.color);
            setValueFilter('w_color', parsedData?.w_color);
            setValueFilter('customer', parsedData?.customer);
            setValueFilter('clarity', parsedData?.clarity);
            setValueFilter('color_intensity', parsedData?.color_intensity);
            setValueFilter('company', parsedData?.company)
            setValueFilter('min_weight', parsedData?.min_weight)
            setValueFilter('max_weight', parsedData?.max_weight)
            setValueFilter('start_date', parsedData?.start_date)
            setValueFilter('end_date', parsedData?.end_date)
            setValueFilter('measurement', parsedData?.measurement)
            setValueFilter('sieve_size', parsedData?.sieve_size)
            setValueFilter('average_weight', parsedData?.average_weight)
            if (parsedData?.shape) {
                setSelectedShape(parsedData.shape)
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [query])

    const onSubmit = async (data: any) => {
        setLoading(true)
        const payload = {
            "customer_id": data?.vender,
            "contact": data?.contact,
            "salesperson": data?.salesperson,
            "ship_via": data?.ship_via,
            "report_date": data?.report_date,
            "cust_order": data?.cust_order,
            "tracking": data?.tracking,
            "remarks": data?.remarks,
            "stock_list": selectedRows?.map((t: any) => ({
                stock_id: t?.stock_id,
                rate: t?.rate,
            })),
            ...(roleId === "0" && { "company_id": data?.company })
        };
        try {
            const data = await ADD_MEMO(payload);
            if (data.code === 200 || data.code === '200') {
                toast.success('Stock added into Memo')
                setTimeout(() => {
                    setSelectedRows([]);
                }, 100);
                setOpen(false)
                SetIsSuccess(true)
                reset()
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        } finally {
            setLoading(false)
        }
    };

    const handleClickOpen = () => {
        if (selectedRows?.length > 0) {
            const firstCompanyId = selectedRows[0]?.company_id;
            const hasDifferentCompany = selectedRows.some(
                (row: any) => row.company_id !== firstCompanyId
            );
            if (hasDifferentCompany) {
                toast.error('Please select stocks from the same location.');

                return;
            }
        }
        setValue('company', selectedRows[0]?.company_id)
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
        reset()
    };

    const deleteMultiplePacket = async () => {
        setShowModelDelete(true);
    }

    const deleteOnClickHandler = async (data: any) => {
        setDeleteId(data.id)
        setShowModel(!showModel)
    }

    const viewOnClickHandler = async (data: any) => {
        const encodedId = Buffer?.from(data?.id.toString(), 'utf-8').toString(
            'base64',
        )
        route.push({
            pathname: '/packetDiamondDetail',
            query: { packetId: encodedId },
        })
    }

    const onClickOfBarCode = async (data: any) => {
        const packetId = Buffer?.from(data?.packet_id.toString(), 'utf-8').toString(
            'base64',
        )
        const Id = Buffer?.from(data?.id.toString(), 'utf-8').toString(
            'base64',
        )
        window.open(`/productBarCode?packetId=${packetId}&id=${Id}`, '_blank');
    }

    const toggleModel = (showdata: any) => {
        setShowModel(showdata)
    }

    const deleteApi = async (deleteIdData: number) => {
        setLoadingDelete(true)
        try {
            const data = await PACKET_DELETE(deleteIdData)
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

    const handleSelectedRowsChange = (rows: any[]) => {
        setSelectedRows(rows);
    };

    const handleSelectedGridChange = (rows: any[]) => {
        setSelectedRows(rows);
    }

    const handleData = (data: any) => {
        setTableData(data)
    }

    const statusApi = async (row: any) => {
        try {
            const data = await PACKET_STATUS(row.id)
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

    const multiplePacketDelete = async () => {
        setLoadingMultipleDelete(true)
        try {
            const data = await MULTIPLE_PACKET_DELETE(DeleteIds)
            if (data.code === 200 || data.code === '200') {
                toast.success(data?.message)
                setTimeout(() => {
                    setSelectedRows([]);
                }, 100);
                setShowModelDelete(false)
                SetDeleteSuccess(true)
            } else {
                return toast.error(data.message, {
                    position: 'top-center'
                })
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
                position: 'top-center'
            })
        } finally {
            setLoadingMultipleDelete(false)
        }

        return false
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

    useEffect(() => {
        getAllMasterDataApi()
    }, []);

    // Filter measurement based on selected shape
    useEffect(() => {
        if (selectedShape && selectedShape.length > 0 && measurement) {
            const filtered = measurement.filter((item: any) => {
                // Check if any of the selected shapes exist in the measurement's shape array
                return selectedShape.some((shapeId: string) =>
                    item.shape && item.shape.includes(shapeId)
                );
            });
            setFilteredMeasurement(filtered);
        } else {
            // If no shape is selected, show all measurements
            setFilteredMeasurement(measurement || []);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedShape, masterData]);

    const handleFilter = () => {
        setFilterVisible(!filterVisible);
    };

    const handleCancel = () => {
        setFilterVisible(false);
    };

    const handleReset = () => {
        filterReset()
        setQuery('')
        setSelectedShape([])
        dispatch(addFilterPacketDataData(""))
        setFilterVisible(false);
    };

    const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        setActiveTab(newValue);
    };

    // ---- useEffect ---- //

    useEffect(() => {
        if (isSuccess) {
            setTimeout(() => {
                SetIsSuccess(false)
            }, 10);
        }
    }, [isSuccess])

    useEffect(() => {
        if (deleteSuccess) {
            setTimeout(() => {
                SetDeleteSuccess(false)
            }, 10);
        }
    }, [deleteSuccess])

    useEffect(() => {
        if (statusSuccess) {
            setTimeout(() => {
                SetStatusSuccess(false)
            }, 1);
        }
    }, [statusSuccess])

    useEffect(() => {
        const deleteIdData: string = id as string
        setDeleteId(parseInt(deleteIdData))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [route.isReady])

    useEffect(() => {
        // Build tab-based filter
        let tabQuery = '';
        if (activeTab === 0) {
            // All - filter by status='memo,available'
            tabQuery = 'status=RV';
        } else if (activeTab === 1) {
            // Purchased - status memo,available with purchased=1
            tabQuery = 'purchased=1&status=RV';
        } else if (activeTab === 2) {
            // Normally added - status memo,available with normal=1
            tabQuery = 'normal=1';
        }

        // Combine tab filter with custom filters
        if (filterData !== "" && tabQuery !== "") {
            setQuery(tabQuery + '&' + filterData);
        } else if (filterData !== "") {
            setQuery(filterData);
        } else {
            setQuery(tabQuery);
        }
    }, [filterData, activeTab])

    useEffect(() => {
        if (deleteSuccess) {
            setDeleteId('')
        }
    }, [deleteSuccess])

    const column = [
        {
            width: 100,
            headerName: 'select',
            field: 'checkbox',
            checkBoxPacket: 'checkBoxPacket',
            user_id: 'user_id',
            memo_id: 'memo_id',
            invoice_id: 'invoice_id',
            enableSorting: false,
            enableColumnFilter: false,
        },
        {
            width: 100,
            headerName: 'Action',
            field: 'action',
            enableSorting: false,
            enableColumnFilter: false,
            editStock: 'editStock',
            editOnStockClick: editOnClickHandler,

            // deletedStock: 'deletedStock',
            // deletedStockOnClick: deleteOnClickHandler,
            // view: 'view',
            // viewOnClick: viewOnClickHandler,
            showBarCode: 'showBarCode',
            onClickOfBarCode: onClickOfBarCode,
        },
        {
            width: 155,
            field: 'percentage',
            headerName: 'Percentage Bar',
            enableColumnFilter: false,
            enableSorting: false,
            percentage: 'percentage',
            remainQuantity: 'available_status_per',
            memoQuantity: 'memo_status_per',
            soldQuantity: 'sold_out_status_per'
        },
        {
            width: 135,
            value: 'packet_id',
            headerName: 'Packet Id',
            field: 'packet_id',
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
            width: 170,
            value: 'color_name',
            headerName: 'Fancy Color',
            field: 'color_name',
            text: 'text'
        },
        {
            width: 150,
            value: 'w_color_name',
            headerName: 'Color',
            field: 'w_color_name',
            text: 'text'
        },
        {
            width: 125,
            value: 'clarity_name',
            headerName: 'Clarity',
            field: 'clarity_name',
            text: 'text'
        },
        {
            width: 200,
            value: 'supplier_stock_id',
            headerName: 'Supplier Stock ID',
            field: 'supplier_stock_id',
            text: 'text'
        },
        {
            width: 180,
            value: 'price_per_carat',
            headerName: 'Price Per Carat',
            field: 'price_per_carat',
            text: 'text'
        },

        {
            width: 180,
            value: 'cost_per_carat',
            headerName: 'Cost Per Carat',
            field: 'cost_per_carat',
            text: 'text'
        },

        {
            width: 150,
            headerName: 'Measurement',
            measurement: 'measurement'
        },
        {
            width: 200,
            value: 'average_weight',
            headerName: 'Each Piece Weight',
            field: 'average_weight',
            text: 'text'
        },
        {
            width: 150,
            value: 'sieve_size',
            headerName: 'Sieve Size',
            field: 'sieve_size',
            text: 'text'
        },
        {
            width: 200,
            value: 'remain_weight',
            headerName: 'Available Weight',
            field: 'remain_weight',
            toFixed: 'toFixed'
        },
        {
            width: 200,
            value: 'remain_quantity',
            headerName: 'Available Quantity',
            field: 'remain_quantity',
            text: 'text'
        },
        {
            width: 160,
            value: 'weight',
            headerName: 'Total Weight',
            field: 'weight',
            toFixed: 'toFixed'
        },
        {
            width: 170,
            value: 'quantity',
            headerName: 'Total Quantity',
            field: 'quantity',
            text: 'text'
        },

        // {
        //     width: 200,
        //     value: 'created_at',
        //     headerName: 'Date',
        //     field: 'created_at',
        //     dateAndTime: 'dateAndTime',
        // },
        {
            width: 100,
            headerName: 'Status',
            field: 'is_active',
            switch: 'switch',
            value: 'is_active',
            enableColumnFilter: false,
            enableSorting: false,
            SwitchonChange: statusApi,
        },

        // {
        //     width: 125,
        //     field: 'status',
        //     headerName: 'Status',
        //     value: 'status',
        //     stock_Status: 'stock_Status',
        //     enableSorting: false,
        //     enableColumnFilter: true,
        // },
    ]

    return (

        <Card sx={{ overflow: "visible" }}>

            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>

                <TableHeader
                    deleteBulkButton={true}
                    deleteBulkUrl={'/deleteBulkUploadPacket'}
                    filterButton={true}
                    filterButtonClick={handleFilter}
                    excelButton={true}
                    excelButtonClick={getExcelData}
                    isButton
                    toggle={() => {
                        window.open('/addPacketDiamond', '_blank');
                    }}
                    ButtonName="Add Packet Diamond"
                    title={true}
                    titleTect="Packet Diamond"
                />

            </Box>
            <Box sx={{ borderBottom: 1, borderColor: 'lightgrey', px: 2, mt: 2 }}>
                <Tabs value={activeTab} onChange={handleTabChange} aria-label="packet tabs">
                    <Tab label="All" />
                    <Tab label="Purchased" />
                    <Tab label="Normally Added" />
                </Tabs>
            </Box>

            {/* 
                <Typography variant="h5" fontWeight="bold" gutterBottom>
                    Stock
                </Typography>
                <Button
                    variant="contained"
                    sx={{
                        backgroundColor: "primary",
                        color: "white",
                        textTransform: "none",
                        borderRadius: 2,
                        boxShadow: "none",
                        mr: 1,
                        "&:hover": { backgroundColor: "lighprimary" },
                    }}
                    onClick={handleFilter}
                    startIcon={<FilterAltIcon />}
                >
                    Filter
                </Button> */}

            {/* </Box> */}

            {/* Side Drawer for Filters */}
            <Drawer
                anchor="right"
                open={filterVisible}
                onClose={handleCancel}
                sx={{
                    '& .MuiDrawer-paper': {
                        width: { xs: '100%', sm: '650px', md: '900px' },
                        boxSizing: 'border-box',
                        p: 0,
                        display: 'flex',
                        flexDirection: 'column',
                    },
                }}
                SlideProps={{
                    timeout: 400
                }}
            >
                <Box sx={{
                    p: 2.5,
                    bgcolor: 'white',
                    borderBottom: '1px solid #e0e0e0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: 'primary.main', fontSize: '1.1rem' }}>
                        Filter Packet Diamonds
                    </Typography>
                    <IconButton
                        onClick={handleCancel}
                        size="small"
                        sx={{
                            '&:hover': {
                                bgcolor: 'rgba(0,0,0,0.04)'
                            }
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                </Box>
                <form onSubmit={handleFilterSubmit(onSubmitFilter)} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
                    <Box sx={{ flex: 1, overflow: 'auto', bgcolor: '#fafafa', p: { xs: 2, md: 2.5 } }}>
                        <Grid container spacing={2}>
                            <Grid item xs={12}>
                                <Box sx={{
                                    bgcolor: 'white',
                                    p: 2.5,
                                    borderRadius: 2,
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                                    transition: 'box-shadow 0.2s ease-in-out',
                                    '&:hover': {
                                        boxShadow: '0 2px 6px rgba(0,0,0,0.12)'
                                    }
                                }}>
                                    <ShapeSelector
                                        control={filterControl}
                                        name="shape"
                                        options={stoneShapeData}
                                        onShapeChange={setSelectedShape}
                                    />
                                </Box>
                            </Grid>
                            <Grid item xs={12}>
                                <Box sx={{
                                    bgcolor: 'white',
                                    py: 2.5,
                                    px: 4,
                                    borderRadius: 2,
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                                    transition: 'box-shadow 0.2s ease-in-out',
                                    '&:hover': {
                                        boxShadow: '0 2px 6px rgba(0,0,0,0.12)'
                                    }
                                }}>
                                    <FilterButton size={2} control={filterControl} title="Color" name="w_color" options={whiteDiamondColorData} />
                                </Box>
                            </Grid>
                            <Grid item xs={12}>
                                <Box sx={{
                                    bgcolor: 'white',
                                    py: 2.5,
                                    px: 4,
                                    borderRadius: 2,
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                                    transition: 'box-shadow 0.2s ease-in-out',
                                    '&:hover': {
                                        boxShadow: '0 2px 6px rgba(0,0,0,0.12)'
                                    }
                                }}>
                                    <FilterButton size={2} control={filterControl} title="Fancy Color" name="color" options={diamondColorData} />
                                </Box>
                            </Grid>
                            <Grid item xs={12}>
                                <Box sx={{
                                    bgcolor: 'white',
                                    p: 2.5,
                                    borderRadius: 2,
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                                    transition: 'box-shadow 0.2s ease-in-out',
                                    '&:hover': {
                                        boxShadow: '0 2px 6px rgba(0,0,0,0.12)'
                                    }
                                }}>
                                    <Typography variant="body2" sx={{ mb: 2.5, fontWeight: 600, color: 'primary.main' }}>
                                        Packet Details
                                    </Typography>
                                    <Grid container spacing={2}>
                                        <Grid item xs={12} md={4}>
                                            <InputControlField type="number" label="Each Piece Weight" fieldName="average_weight" control={filterControl} errors={errorsFilter} />
                                        </Grid>

                                        <Grid item xs={12} md={4}>
                                            <SelectControlField label="Measurement" fieldName="measurement" control={filterControl} errors={errorsFilter} options={filteredMeasurement} />
                                        </Grid>

                                        <Grid item xs={12} md={4}>
                                            <InputControlField label="Sieve Size" errors={errorsFilter} fieldName="sieve_size" control={filterControl} />
                                        </Grid>
                                    </Grid>
                                </Box>
                            </Grid>
                        </Grid>
                    </Box>
                    <Box sx={{
                        p: 2.5,
                        bgcolor: 'white',
                        borderTop: '1px solid #e0e0e0',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 2,
                        boxShadow: '0 -1px 3px rgba(0,0,0,0.05)'
                    }}>
                        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                            {tableData?.length || 0} Total Packets Found
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1.5 }}>
                            <Button
                                variant="outlined"
                                onClick={handleCancel}
                                startIcon={<CloseIcon />}
                                sx={{
                                    textTransform: 'none',
                                    borderRadius: 2,
                                    px: 2.5,
                                    borderColor: 'divider',
                                    color: 'text.secondary',
                                    '&:hover': {
                                        borderColor: 'primary.main',
                                        bgcolor: 'rgba(0,0,0,0.02)'
                                    }
                                }}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="outlined"
                                onClick={handleReset}
                                startIcon={<RestartAltIcon />}
                                sx={{
                                    textTransform: 'none',
                                    borderRadius: 2,
                                    px: 2.5,
                                    '&:hover': {
                                        bgcolor: 'rgba(0,0,0,0.02)'
                                    }
                                }}
                            >
                                Reset Filter
                            </Button>
                            <Button
                                type="submit"
                                variant="contained"
                                startIcon={<SearchIcon />}
                                sx={{
                                    textTransform: 'none',
                                    borderRadius: 2,
                                    px: 2.5,
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                    '&:hover': {
                                        boxShadow: '0 3px 6px rgba(0,0,0,0.15)'
                                    }
                                }}
                            >
                                Apply Filter
                            </Button>
                        </Box>
                    </Box>
                </form>
            </Drawer>

            <Grid spacing={6}>
                <Grid item xs={12}>
                    <CommonTable
                        cards={true}

                        // header={true}
                        // excelDonwload={getExcelData}
                        deleteMultipleStockOnClick={deleteMultiplePacket}
                        onMemoClick={handleClickOpen}
                        packetDiamondCard={true}
                        onDataFetched={handleData}
                        columns={column}
                        endpoint={"v1/admin/packet"}
                        rowRedirection={true}
                        redirectionkey='packetId'
                        rowRedirectionKey={'id'}
                        rowRedirectionPath={'/packetDiamondDetail'}
                        keyEncode={true}
                        onSelectedRowsChange={handleSelectedRowsChange}
                        onSelectedGridChange={handleSelectedGridChange}
                        deleteSuccess={deleteSuccess}
                        isSuccess={isSuccess}
                        statusSuccess={statusSuccess}
                        query={query}
                    />
                </Grid>
                <Dialog
                    open={open}
                    TransitionComponent={Slide}
                    keepMounted
                    onClose={handleClose}
                    aria-describedby="alert-dialog-slide-description"
                    sx={{
                        maxheight: roleId === '0'
                            ? (errors?.remarks || errors?.vender || errors?.contact || errors?.salesperson || errors?.ship_via || errors?.report_date ? 1100 : 1000)
                            : (errors?.remarks || errors?.vender || errors?.contact || errors?.salesperson || errors?.ship_via || errors?.report_date ? 1100 : 900),
                        overflow: 'auto',
                    }}
                >
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <DialogTitle>{"On-Memo"}</DialogTitle>
                        <Divider sx={{ mt: 2, mb: '0 !important' }} />
                        <DialogContent>
                            <SelectControlField label="Vender *" fieldName="vender" control={control} errors={errors} options={user} />
                            {roleId === "0" && (
                                <SelectControlField
                                    disabled={true}
                                    label="Company"
                                    fieldName="company"
                                    control={control}
                                    errors={errors}
                                    options={company}
                                />
                            )}
                            <InputControlField checkEValidation={false} label='Contact' errors={errors} fieldName='contact' control={control} />
                            <InputControlField checkEValidation={false} label='Sales Person' errors={errors} fieldName='salesperson' control={control} />
                            <InputControlField checkEValidation={false} label='Ship Via' errors={errors} fieldName='ship_via' control={control} />
                            <InputControlField checkEValidation={false} label='Customer Order' errors={errors} fieldName='cust_order' control={control} />
                            <InputControlField checkEValidation={false} label='Tracking' errors={errors} fieldName='tracking' control={control} />
                            <DateControlFieldForm label='Report Date' errors={errors} fieldName='report_date' control={control} />
                            <InputControlField checkEValidation={false} label='Remarks' errors={errors} fieldName='remarks' control={control} />
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={handleClose}>Cancel</Button>
                            <Button
                                type="submit"
                                variant="contained"
                                sx={{ mr: 2 }}
                                disabled={loading}
                            >
                                {loading ? <span className='loader'></span> : `Add`}
                            </Button>
                        </DialogActions>
                    </form>
                </Dialog>
                <DeleteDataModel showModel={showModel} isloading={loadingDelete} toggle={toggleModel} onClick={() => deleteApi(deleteId)} />
                <DeleteDataModel isloading={loadingMultipleDelete} title={'Are you Sure You would like to delete selected Packet Data ?'} showModel={showModelDelete} toggle={() => setShowModelDelete(false)} onClick={multiplePacketDelete} />
            </Grid >

        </Card>
    )
}

export default PacketDiamond