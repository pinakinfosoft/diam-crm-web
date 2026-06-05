// ---- MUI Imports ---- //
import {
    Grid,
    Card,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Slide,
} from '@mui/material'
import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import { toast } from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { ADD_MEMO, COMPANY_LIST, CUSTOMER_DROP_DOWN, GET_SINGLE_MASTER, MULTIPLE_STOCK_DELETE, STOCK_DELETE, STOCK_STATUS } from 'src/services/AdminServices'
import { useRouter } from 'next/router'
import DeleteDataModel from 'src/customComponents/delete-model'
import TableHeader from 'src/customComponents/data-table/header'
import DeleteIcon from '@mui/icons-material/Delete';
import DescriptionIcon from '@mui/icons-material/Description';
import React from 'react'
import Divider from '@mui/material/Divider'
import SelectControlField from 'src/customComponents/SelectControlledField'
import InputControlField from 'src/customComponents/InputControlledField'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import XLSX from 'sheetjs-style'
import DateControlField from 'src/customComponents/data-table/DateControlledField'
import MultipleSelect from 'src/customComponents/MultipleSelect'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import { MasterType } from 'src/utils/constant'
import DateControlFieldForm from 'src/customComponents/dateControlledField'
import { useSelector, useDispatch } from 'react-redux'
import { addFilterDataData } from 'src/features/filterData/FilterDataSlice'
import CommonTable from 'src/customComponents/data-table/material-react-table'

const Stock = () => {

    // ---- state ---- //

    const [deleteId, setDeleteId] = useState<any>(0)
    const [showModel, setShowModel] = useState(false)
    const [isVisible, setIsVisible] = useState(false);
    const [selectedRows, setSelectedRows] = useState<any>([]);
    const [open, setOpen] = useState<any>(false);
    const [showModelDelete, setShowModelDelete] = useState(false)
    const [isSuccess, SetIsSuccess] = useState<boolean>(false)
    const [deleteSuccess, SetDeleteSuccess] = useState<boolean>(false)
    const [filterVisible, setFilterVisible] = useState(false);
    const [animateOut, setAnimateOut] = useState(false);
    const [masterData, setMasterData] = useState<Record<string, any>>({});
    const [query, setQuery] = useState<any>('')
    const [loading, setLoading] = useState(false)
    const [statusSuccess, SetStatusSuccess] = useState<boolean>(false)
    const [loadingDelete, setLoadingDelete] = useState(false)
    const [loadingMultipleDelete, setLoadingMultipleDelete] = useState(false)
    const [tableData, setTableData] = useState<any>('')
    const [company, setCompany] = useState([])
    const [user, setUser] = useState([])
    const stoneShapeData = masterData['stone_shape_master'];
    const diamondColorData = masterData['diamond_color_master'];
    const colorData = masterData['color_intensity_master'];
    const diamondClarityData = masterData['diamond_clarity_master'];

    // ---- const ---- //

    const adminID: any = localStorage.getItem('userRole');
    const parsedAdminID = JSON.parse(adminID);
    const roleId = parsedAdminID?.roleId;
    const filterData = useSelector((state: any) => state.filterData.filterData);
    const dispatch = useDispatch()
    const DeleteIds = selectedRows?.map((item: any) => item.stock_id)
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
        route.push({
            pathname: '/addStock',
            query: { stockId: encodedId },
        })
    }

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
            "Vender": value?.customer_name,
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
        if (typeof query !== "string") {

            return {};
        }

        return query.split("&").reduce((acc: any, param: string) => {
            const [key, value] = param.split("=");

            if (!key) return acc;

            const values = value?.split(",").map(decodeURIComponent);

            if (["shape", "color", "customer", "clarity", "colorIntensity"].includes(key)) {
                acc[key] = values;
            } else {
                acc[key] = values?.length > 1 ? values : values?.[0];
            }

            return acc;
        }, {});
    }

    const parsedData: any = parseQueryString(query);

    useEffect(() => {
        if (filterData !== "") {
            setQuery(filterData)
        }
    }, [filterData])

    useEffect(() => {
        if (filterData !== "") {
            setFilterVisible(true)
            setValueFilter('shape', parsedData?.shape);
            setValueFilter('color', parsedData?.color);
            setValueFilter('customer', parsedData?.customer);
            setValueFilter('clarity', parsedData?.clarity);
            setValueFilter('colorIntensity', parsedData?.colorIntensity);
            setValueFilter('company', parsedData?.company)
            setValueFilter('min_weight', parsedData?.min_weight)
            setValueFilter('max_weight', parsedData?.max_weight)
            setValueFilter('start_date', parsedData?.start_date)
            setValueFilter('end_date', parsedData?.end_date)
        }
    }, [filterData, parsedData])

    const onSubmitFilter = async (data: any) => {
        const queryString = Object.entries(data)
            .filter(([key, value]) => value)
            .map(([key, value]) => `${key}=${value}`)
            .join('&');
        dispatch(addFilterDataData(queryString))
    }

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

    const deleteMultipleStock = async () => {
        setShowModelDelete(true);
    }

    const deleteOnClickHandler = async (data: any) => {
        setDeleteId(data.id)
        setShowModel(!showModel)
    }

    useEffect(() => {
        if (deleteSuccess) {
            setDeleteId('')
        }
    }, [deleteSuccess])

    const viewOnClickHandler = async (data: any) => {
        const encodedId = Buffer?.from(data?.id.toString(), 'utf-8').toString(
            'base64',
        )
        route.push({
            pathname: '/stockDetail',
            query: { stockId: encodedId },
        })
    }

    const onClickOfBarCode = async (data: any) => {
        const encodedId = Buffer?.from(data?.stock_id.toString(), 'utf-8').toString(
            'base64',
        )
        const StockId = Buffer?.from(data?.id.toString(), 'utf-8').toString(
            'base64',
        )

        route.push({
            pathname: '/productBarCode',
            query: { stockId: encodedId, id: StockId },
        })
    }

    const toggleModel = (showdata: any) => {
        setShowModel(showdata)
    }

    const deleteApi = async (deleteIdData: number) => {
        setLoadingDelete(true)

        try {
            const data = await STOCK_DELETE(deleteIdData)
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

    const handleSelectedRowsChange = (rows: any[]) => {
        setSelectedRows(rows);
    };

    const handleData = (data: any) => {
        setTableData(data)
    }

    const statusApi = async (row: any) => {
        try {
            const data = await STOCK_STATUS(row.id)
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

    const multipleStockDelete = async () => {
        setLoadingMultipleDelete(true)
        try {
            const data = await MULTIPLE_STOCK_DELETE(DeleteIds)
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

    const handleFilter = () => {
        setFilterVisible(true)
        setAnimateOut(false);
    }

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
        const deleteIdData: string = id as string
        setDeleteId(parseInt(deleteIdData))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [route.isReady])

    useEffect(() => {
        if (selectedRows?.length !== 0) {
            setIsVisible(true);
        } else {
            const timeout = setTimeout(() => setIsVisible(false), 500);

            return () => clearTimeout(timeout);
        }
    }, [selectedRows]);

    useEffect(() => {
        getAllCompany()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        getAllCustomerList()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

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
            editStock: 'editStock',
            editOnStockClick: editOnClickHandler,
            deletedStock: 'deletedStock',
            deletedStockOnClick: deleteOnClickHandler,
            view: 'view',
            viewOnClick: viewOnClickHandler,
            showBarCode: 'showBarCode',
            onClickOfBarCode: onClickOfBarCode,
        },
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
        <Grid container spacing={6}>
            <Grid item xs={12}>
                <Card>
                    <Box >
                        <TableHeader
                            deleteBulkButton={true}
                            filterButton={true}
                            filterButtonClick={handleFilter}
                            excelButton={true}
                            excelButtonClick={getExcelData}
                            isButton
                            toggle={() => {
                                route.push('/addStock')
                            }}
                            ButtonName="Add Stock"
                            title={true}
                            titleTect="Stock"
                        />

                        {(isVisible || selectedRows?.length !== 0) && (
                            <Box
                                sx={{
                                    pb: 4,
                                    px: 6,
                                    pr: 4,
                                    pl: 4,
                                    display: 'flex',
                                    justifyContent: 'start',
                                    animation: selectedRows?.length !== 0
                                        ? 'fadeIn 0.5s ease-in-out'
                                        : 'fadeOut 0.5s ease-in-out',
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
                                <Button
                                    variant="contained"
                                    sx={{
                                        '& svg': { mr: 2 },
                                        bgcolor: '#E70202',
                                        '&:hover': {
                                            bgcolor: 'lightcoral',
                                        },
                                        mr: 2,
                                    }}
                                    onClick={deleteMultipleStock}
                                >
                                    <DeleteIcon /> Delete Selected Stock
                                </Button>
                                <Button
                                    variant="contained"
                                    sx={{
                                        '& svg': { mr: 2 },
                                        bgcolor: 'primary',
                                        '&:hover': {
                                            bgcolor: 'lighprimary',
                                        },
                                    }}
                                    onClick={handleClickOpen}
                                >
                                    <DescriptionIcon /> On Memo
                                </Button>
                                <Box>
                                    <Dialog
                                        open={open}
                                        TransitionComponent={Slide}
                                        keepMounted
                                        onClose={handleClose}
                                        aria-describedby="alert-dialog-slide-description"
                                        sx={{
                                            maxHeight: roleId === '0'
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
                                </Box>
                            </Box>
                        )}

                        {filterVisible && (
                            <Box
                                sx={{
                                    pb: 4,
                                    px: 6,
                                    pr: 4,
                                    pl: 4,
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
                                    <Grid container columnSpacing={5}>
                                        <Grid item xs={2.4}>
                                            <MultipleSelect label="Shape" fieldName="shape" control={filterControl} errors={errorsFilter} options={stoneShapeData} />
                                        </Grid>
                                        <Grid item xs={2.4}>
                                            <MultipleSelect label="Color" fieldName="color" control={filterControl} errors={errorsFilter} options={diamondColorData} />
                                        </Grid>
                                        {userRole?.roleId === '0' && <Grid item xs={2.4}>
                                            <SelectControlField label="Company" fieldName="company" control={filterControl} errors={errorsFilter} options={company} />
                                        </Grid>}
                                        <Grid item xs={2.4}>
                                            <MultipleSelect label="Vender" fieldName="customer" control={filterControl} errors={errorsFilter} options={user} />
                                        </Grid>
                                        <Grid item xs={2.4}>
                                            <InputControlField label="Min Carat ( Weight )" errors={errorsFilter} fieldName='min_weight' control={filterControl} />
                                        </Grid>
                                        <Grid item xs={2.4}>
                                            <InputControlField label="Max Carat ( Weight )" errors={errorsFilter} fieldName='max_weight' control={filterControl} />
                                        </Grid>
                                        <Grid item xs={2.4}>
                                            <MultipleSelect label="Clarity" fieldName="clarity" control={filterControl} errors={errorsFilter} options={diamondClarityData} />
                                        </Grid>
                                        <Grid item xs={2.4}>
                                            <MultipleSelect label="Color Intensity" fieldName="colorIntensity" control={filterControl} errors={errorsFilter} options={colorData} />
                                        </Grid>
                                        <Grid item xs={2.4}>
                                            <DateControlField label="Date From" fieldName="start_date" control={filterControl} errors={errorsFilter} />
                                        </Grid>
                                        <Grid item xs={2.4}>
                                            <DateControlField label="Date To" fieldName="end_date" control={filterControl} errors={errorsFilter} />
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
                                                >
                                                    Submit
                                                </Button>
                                            </Box>
                                        </Grid>
                                    </Grid>
                                </form>
                            </Box>
                        )}
                        <CommonTable
                            onDataFetched={handleData}
                            columns={column}
                            endpoint={"v1/admin/stock"}
                            rowRedirection={true}
                            rowRedirectionKey={'id'}
                            rowRedirectionPath={'/stockDetail'}
                            keyEncode={true}
                            onSelectedRowsChange={handleSelectedRowsChange}
                            deleteSuccess={deleteSuccess}
                            isSuccess={isSuccess}
                            statusSuccess={statusSuccess}
                            query={query}
                        />
                    </Box>
                </Card>
            </Grid>
            <DeleteDataModel showModel={showModel} isloading={loadingDelete} toggle={toggleModel} onClick={() => deleteApi(deleteId)} />
            <DeleteDataModel isloading={loadingMultipleDelete} title={'Are you Sure You would like to delete selected Stock ?'} showModel={showModelDelete} toggle={() => setShowModelDelete(false)} onClick={multipleStockDelete} />
        </Grid >
    )
}

export default Stock