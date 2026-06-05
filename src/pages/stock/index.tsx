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
    FormGroup,
    FormControlLabel,
    Checkbox,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Tabs,
    Tab,
    Drawer,
    IconButton,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { ADD_MEMO, GET_All_MASTER_FILTER, MULTIPLE_STOCK_DELETE, STOCK_DELETE, STOCK_STATUS, ADD_STOCK_TRANSFER } from 'src/services/AdminServices'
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
import MultipleSelect from 'src/customComponents/MultipleSelect'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import { status } from 'src/utils/constant'
import DateControlFieldForm from 'src/customComponents/dateControlledField'
import { useSelector, useDispatch } from 'react-redux'
import { addFilterDataData } from 'src/features/filterData/FilterDataSlice'
import CommonTable from 'src/customComponents/data-table/material-react-table'
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from '@mui/icons-material/Close';
import TableHeader from 'src/customComponents/data-table/header'
import { ShapeSelector } from 'src/customComponents/Filter/shapeFilter'
import { FilterButton } from 'src/customComponents/Filter/buttonFilter'

const Stock = () => {

    // ---- state ---- //

    const [deleteId, setDeleteId] = useState<any>(0)
    const [showModel, setShowModel] = useState(false)
    const [selectedRows, setSelectedRows] = useState<any>([]);
    const [open, setOpen] = useState<any>(false);
    const [showModelDelete, setShowModelDelete] = useState(false)
    const [isSuccess, SetIsSuccess] = useState<boolean>(false)
    const [deleteSuccess, SetDeleteSuccess] = useState<boolean>(false)
    const [filterVisible, setFilterVisible] = useState(false);
    const [query, setQuery] = useState<any>('')
    const [loading, setLoading] = useState(false)
    const [statusSuccess, SetStatusSuccess] = useState<boolean>(false)
    const [loadingDelete, setLoadingDelete] = useState(false)
    const [loadingMultipleDelete, setLoadingMultipleDelete] = useState(false)
    const [tableData, setTableData] = useState<any>('')
    const [masterData, setMasterData] = useState<Record<string, any>>({});
    const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
    const [openModal, setOpenModal] = useState(false);
    const [openNewModal, setOpenNewModal] = useState(false);
    const [availableDataTable, setAvailableDataTable] = useState<any>([]);
    const [firstSelectValue, setFirstSelectValue] = useState("");
    const [secondSelectValue, setSecondSelectValue] = useState("");
    const [activeTab, setActiveTab] = useState(0); // 0: all, 1: sold, 2: purchased, 3: normally added, 4: on_hold

    // ---- const ---- //

    const columnMapping: Record<string, string> = {
        "stock #": "stock_id",
        "shape": "shape_name",
        "quantity": "quantity",
        "weight": "weight",
        "rate": "rate",
        "fancy color": "color_name",
        "color intensity": "color_intensity_name",
        "color over tone": "color_over_tone",
        "color": "w_color_name",

        "clarity": "clarity_name",
        "cut": "cut_name",
        "video": "video",
        "image": "image",
        "certificate": "certificate",
        "lab": "lab_name",
        "report": "report",
        "polish": "polish_name",
        "symmetry": "symmetry_name",
        "measurement length": "measurement_length",
        "measurement width": "measurement_width",
        "measurement depth": "measurement_depth",
        "sieve size": "sieve_size",
        "table %": "table_value",
        "depth %": "depth_value",
        "ratio": "ratio",
        "fluorescence": "fluorescence_name",

        "growth type": "growth_type_name",
        "eye clean": "eye_clean_name",
        "treatment": "treatment_name",
        "country": "country_name",
        "state": "state_name",
        "city": "city_name",

        "location": "location_name",
        "company": "company_name",
        "local location": "local_location",
        "user comment": "user_comments",
        "admin comment": "admin_comments",

        "status": "status",
        "vender": "customer_name",

        "cost per carat": "cost_per_carat",
        "girdle": "girdle",
        "crown": "crown",
        "pavilion": "pavilion",
        "culet": "culet",
        "bgm": "bgm"
    };

    const allColumnLabels = Object.keys(columnMapping);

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

    const adminID: any = localStorage.getItem('userRole');
    const parsedAdminID = JSON.parse(adminID);
    const roleId = parsedAdminID?.roleId;
    const userDetail: any = localStorage.getItem('userDetails')
    const userData = JSON.parse(userDetail)
    const CompanyID = userData?.company_id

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
        discount: yup.string().nullable(),
        shippingCharge: yup.string().nullable(),

        remarks: yup.string(),
    });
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
        is_active: yup.mixed(),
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
        tracking: '',
        discount: '',
        shippingCharge: ''
    };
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
        color_intensity: '',
        start_date: '',
        end_date: '',
        is_active: ''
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
        const encodedId = Buffer?.from(data?.id?.toString(), 'utf-8').toString(
            'base64',
        )
        window.open(`/addStock?stockId=${encodedId}`, '_blank');
    }

    const getExcelData = async () => {
        setSelectedColumns([]);
        setOpenModal(true);
        setSelectedColumns(allColumnLabels);
    }

    function parseQueryString(query: any) {
        if (!query || typeof query !== 'string') return {};

        return query
            .split("&")
            .filter(Boolean)
            .reduce((acc: any, param: any) => {
                const [key, value] = param.split("=");
                if (!key) return acc;

                const values = value?.split(",").map(String);

                if (key === "shape" || key === "color" || key === "w_color" || key === "customer" || key === "clarity" || key === "color_intensity") {
                    acc[key] = values;
                } else {
                    acc[key] = values?.length > 1 ? values : values?.[0];
                }

                return acc;
            }, {});
    }

    const buildStockTabQuery = (tabIndex: number) => {
        if (tabIndex === 0) return 'status=memo,available,on_hold&show_held=1';
        if (tabIndex === 1) return 'status=sold';
        if (tabIndex === 2) return 'status=memo,available,RV&purchased=1';
        if (tabIndex === 3) return 'status=memo,available&normal=1';
        if (tabIndex === 4) return 'status=on_hold&show_held=1';
        if (tabIndex === 5) return 'status=RV';

        return '';
    }

    const mergeFilterWithTabQuery = (tabQuery: string, externalFilterQuery: string) => {
        const params = new URLSearchParams(externalFilterQuery || '');

        // These keys are controlled by tab selection, so remove stale values from filter state.
        ['status', 'show_held', 'purchased', 'normal'].forEach((key) => params.delete(key));

        const tabParams = new URLSearchParams(tabQuery || '');
        tabParams.forEach((value, key) => {
            params.set(key, value);
        });

        return params.toString();
    }

    const parsedData: any = parseQueryString(query);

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
        dispatch(addFilterDataData(queryString))

        setFilterVisible(false);
    }

    const onSubmit = async (data: any) => {
        setLoading(true)
        const payload = {
            "memo_creation_type": "single",
            "customer_id": data?.vender,
            "contact": data?.contact,
            "salesperson": data?.salesperson,
            "ship_via": data?.ship_via,
            "report_date": data?.report_date,
            "cust_order": data?.cust_order,
            "tracking": data?.tracking,
            "remarks": data?.remarks,
            ...(data?.discount && { discount: data.discount }),
            ...(data?.shippingCharge && { shipping_charge: data.shippingCharge }),
            "stock_list": selectedRows?.map((t: any) => ({
                stock_id: t?.stock_id,
                rate: parseInt(t?.rate),
                quantity: t?.quantity,
                weight: t?.weight,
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

    const handleSelectAll = () => {
        if (selectedColumns.length === allColumnLabels.length) {
            setSelectedColumns([]);
        } else {
            setSelectedColumns(allColumnLabels);
        }
    };

    const handleCloseModal = () => {
        setOpenModal(false);
    };

    const handleCloseNewModal = () => {
        setOpenNewModal(false);
        setFirstSelectValue('')
        setSecondSelectValue('')
    };

    const handleToggleColumn = (column: string) => {
        setSelectedColumns((prev) =>
            prev.includes(column)
                ? prev.filter((col) => col !== column)
                : [...prev, column]
        );
    };

    const handleDownload = () => {
        if (selectedColumns.length === 0) {
            toast.error('Please select at least one column');

            return;
        }

        // Define custom column names for Excel export
        const customColumnNames: Record<string, string> = {
            "stock #": "stock #",
            "shape": "shape",
            "quantity": "quantity",
            "weight": "weight",
            "rate": "rate",
            "color": "color",
            "color intensity": "color intensity",
            "color over tone": "color over tone",
            "clarity": "clarity",
            "video": "video",
            "image": "image",
            "certificate": "certificate",
            "lab": "lab",
            "report": "report",
            "polish": "polish",
            "symmetry": "symmetry",
            "measurement length": "measurement length",
            "measurement width": "measurement width",
            "measurement depth": "measurement depth",
            "sieve size": "sieve size",
            "table %": "table %",
            "depth %": "depth %",
            "ratio": "ratio",
            "fluorescence": "fluorescence",

            "growth type": "growth type",
            "eye clean": "eye clean",
            "treatment": "treatment",
            "country": "country",
            "state": "state",
            "city": "city",

            "location": "location",
            "company": "company",

            "local location": "local location",
            "user comment": "user comment",
            "admin comment": "admin comment",


            "status": "status",
            "vender": "vender",

            "cost per carat": "cost per carat",
            "girdle": "girdle",
            "crown": "crown",
            "pavilion": "pavilion",
            "culet": "culet",
            "bgm": "bgm"
        };

        // Map selected columns to their respective data keys and custom names
        const stockReportList = tableData?.map((value: any) => {
            const row: Record<string, any> = {};

            selectedColumns.forEach((label) => {
                const key = columnMapping[label]; // Original data key
                const customLabel = customColumnNames[label] || label; // Use custom name if available, else fallback to original
                row[customLabel] = value?.[key]; // Use custom label in the Excel output
            });

            if (selectedColumns.length === allColumnLabels.length) {
                row["loose diamond"] = "";
            }

            return row;
        });

        if (stockReportList.length === 0) {
            toast.error('No data available to export');

            return;
        }

        // Generate Excel file
        const worksheet = XLSX.utils.json_to_sheet(stockReportList);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Stock List');
        XLSX.writeFile(workbook, 'Stock.xlsx');

        handleCloseModal();
    };

    const firstCompanyId = selectedRows?.[0]?.company_id;

    useEffect(() => {
        if (selectedRows && firstCompanyId && openNewModal) {
            setFirstSelectValue(firstCompanyId)
        }
    }, [firstCompanyId, openNewModal, selectedRows])

    const handleStockTransferClick = () => {
        const allSameCompany = selectedRows.every((row: any) => row.company_id === firstCompanyId);
        if (!allSameCompany) {
            toast.error("Please select stocks from same branch");

            return;
        }
        setOpenNewModal(true)
    };

    // const handleCreate = async () => {

    //     if (roleId === '0' && !firstSelectValue) {
    //         toast.error("Please select branch to transfer");

    //         return;
    //     }

    //     if (!secondSelectValue) {
    //         toast.error("Please select branch to transfer");

    //         return;
    //     }

    //     if (firstSelectValue ? firstSelectValue === secondSelectValue : secondSelectValue === CompanyID) {
    //         toast.error("You Cant transfer stocks to same branch");

    //         return;
    //     }
    //     const mapStockToIdPrice = (selectedRows: any[]) => {
    //         return selectedRows.map((item: any) => ({
    //             stock_id: item.stock_id,
    //             receiver_price: item.rate
    //         }));
    //     };
    //     const stockList = mapStockToIdPrice(selectedRows);
    //     const payload = {
    //         sender: firstSelectValue ? Number(firstSelectValue) : Number(CompanyID),
    //         receiver: Number(secondSelectValue),
    //         stock_list: stockList
    //     }
    //     setLoading(true)

    //     try {
    //         const data = await ADD_STOCK_TRANSFER(payload);
    //         if (data.code === 200 || data.code === '200') {
    //             route.push('/internal-stock-transfer-list/')
    //             toast.success('Consultation successfully created for stock transfer.');
    //         } else {
    //             toast.error(data?.message);
    //         }
    //     } catch (e: any) {
    //         toast.error(e?.data?.message);
    //     } finally {
    //         setLoading(false)
    //     }
    // }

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
        setDeleteId(data?.id)
        setShowModel(!showModel)
    }

    const viewOnClickHandler = (data: any) => {
        const encodedId = Buffer?.from(data?.id?.toString(), 'utf-8').toString('base64');
        const url = `/stockDetail?stockId=${encodedId}`;

        window.open(url, '_blank');
    };

    const onClickOfBarCode = async (data: any) => {
        const encodedId = Buffer?.from(data?.stock_id.toString(), 'utf-8').toString(
            'base64',
        )
        const StockId = Buffer?.from(data?.id?.toString(), 'utf-8').toString(
            'base64',
        )
        window.open(`/stockProductBarcode?stockId=${encodedId}&id=${StockId}`, '_blank');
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

    const handleSelectedRowsChange = (rows: any[]) => {
        setSelectedRows(rows);
    };

    const handleSelectedGridChange = (rows: any[]) => {
        setSelectedRows(rows);
    }

    const handleData = (data: any) => {
        setTableData(data)
    }

    const handleAvailableDataTable = (data: any) => {
        setAvailableDataTable(data)
    }

    const statusApi = async (row: any) => {
        try {
            const data = await STOCK_STATUS(row?.id)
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
        setFilterVisible(!filterVisible);
    };

    const handleCancel = () => {
        setFilterVisible(false);
    };

    const handleReset = () => {
        // Reset form and clear all filter data
        filterReset()
        dispatch(addFilterDataData(""))
        setQuery('')
        setFilterVisible(false);
    };

    const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        setActiveTab(newValue);
    };

    // ---- useEffect ---- //

    useEffect(() => {
        getAllMasterDataApi()
    }, []);

    useEffect(() => {
        if (isSuccess) {
            setSelectedRows([]);
            setTimeout(() => {
                SetIsSuccess(false)
            }, 500);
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
        const tabQuery = buildStockTabQuery(activeTab);
        const mergedQuery = mergeFilterWithTabQuery(tabQuery, filterData);

        setQuery(mergedQuery);
    }, [filterData, activeTab])

    const certified = [
        {
            value: '1',
            label: 'Certified'
        },
        {
            value: '0',
            label: 'Non Certified'
        },
    ]

    useEffect(() => {
        if (filterData !== "" && parsedData) {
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
            setValueFilter('is_active', parsedData?.is_active);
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
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filterData, parsedData])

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
            checkBox: 'checkBox',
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
            width: 200,
            value: 'supplier_stock_id',
            headerName: 'supplier stock id',
            field: 'supplier_stock_id',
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

    const third = Math.ceil(allColumnLabels.length / 3);
    const col1 = allColumnLabels.slice(0, third);
    const col2 = allColumnLabels.slice(third, 2 * third);
    const col3 = allColumnLabels.slice(2 * third);
    const columnGroups = [col1, col2, col3].filter(group => group.length > 0);

    const status = [
        {
            "value": "1",
            "label": "Active"
        },
        {
            "value": "0",
            "label": "Inactive"
        },
    ]

    return (

        <Card sx={{ overflow: "visible" }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', pb: 0 }
            }>
                <TableHeader
                    deleteBulkButton={true}
                    deleteBulkUrl={'/deleteBulkUpload'}
                    filterButton={true}
                    filterButtonClick={handleFilter}
                    excelButton={true}
                    excelButtonClick={getExcelData}
                    isButton
                    toggle={() => {
                        window.open('/addStock', '_blank')
                    }}
                    ButtonName="Add Stock"
                    title={true}
                    titleTect="Stock"
                />
            </Box >

            <Drawer
                anchor="right"
                open={filterVisible}
                onClose={handleCancel}
                sx={{
                    '& .MuiDrawer-paper': {
                        width: { xs: '100%', sm: '650px', md: '1100px' },
                        p: 3,
                        display: 'flex',
                        flexDirection: 'column',
                        bgcolor: '#fafafa',
                    },
                }}
            >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, bgcolor: 'white', p: 2, borderRadius: 1, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                    <Typography variant="h6" component="h2" sx={{ fontWeight: 600, color: 'primary.main' }}>
                        Search Diamond
                    </Typography>
                    <IconButton onClick={handleCancel} size="small">
                        <CloseIcon />
                    </IconButton>
                </Box>

                <form onSubmit={handleFilterSubmit(onSubmitFilter)} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
                    <Box sx={{ overflowY: 'auto', flex: 1, pb: 1 }}>
                        <Grid container spacing={2}>

                            {/* <Grid item xs={3}>
                                <MultipleSelect label="Growth Type" fieldName="growthType" control={filterControl} errors={errorsFilter} options={growthType} />
                            </Grid> */}
                            {/* <Grid item xs={4}>
                                <SelectControlField label="Status" fieldName="status" control={filterControl} errors={errorsFilter} options={status} />
                            </Grid>
                            <Grid item xs={4}>
                                <MultipleSelect label="Vender" fieldName="customer" control={filterControl} errors={errorsFilter} options={user} />
                            </Grid>
                            {userRole?.roleId === "0" && (
                                <Grid item xs={4}>
                                    <SelectControlField label="Company" fieldName="company" control={filterControl} errors={errorsFilter} options={company} />
                                </Grid>
                            )} */}

                            <Grid item xs={12}>
                                <Box sx={{ bgcolor: 'white', px: 3, py: 4, borderRadius: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                                    <ShapeSelector control={filterControl} name="shape" options={stoneShapeData} />
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Box sx={{ bgcolor: 'white', px: 4, py: 3, borderRadius: 2, height: '100%', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                                    <FilterButton control={filterControl} title="Color" name="w_color" options={whiteDiamondColorData} />
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Box sx={{ bgcolor: 'white', px: 4, py: 3, borderRadius: 2, height: '100%', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                                    <FilterButton control={filterControl} title="Clarity" name="clarity" options={diamondClarityData} />
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Box sx={{ bgcolor: 'white', px: 4, py: 3, borderRadius: 2, height: '100%', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                                    <FilterButton control={filterControl} title="Fancy Color" name="color" options={diamondColorData} />
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Box sx={{ bgcolor: 'white', px: 4, py: 3, borderRadius: 2, height: '100%', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                                    <FilterButton control={filterControl} title="Color Intensity" name="color_intensity" options={colorData} />
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Box sx={{ bgcolor: 'white', p: 2.5, borderRadius: 2, height: '100%', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                        <Box>
                                            <Typography variant="caption" sx={{ mb: 0.8, fontWeight: 600, display: 'block', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.5px' }}>Length</Typography>
                                            <Grid container spacing={1.5}>
                                                <Grid item xs={6}>
                                                    <InputControlField label="Min" errors={errorsFilter} fieldName="min_measurement_length" control={filterControl} />
                                                </Grid>
                                                <Grid item xs={6}>
                                                    <InputControlField label="Max" errors={errorsFilter} fieldName="max_measurement_length" control={filterControl} />
                                                </Grid>
                                            </Grid>
                                        </Box>
                                        <Box>
                                            <Typography variant="caption" sx={{ mb: 0.8, fontWeight: 600, display: 'block', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.5px' }}>Depth</Typography>
                                            <Grid container spacing={1.5}>
                                                <Grid item xs={6}>
                                                    <InputControlField label="Min" errors={errorsFilter} fieldName="min_measurement_depth" control={filterControl} />
                                                </Grid>
                                                <Grid item xs={6}>
                                                    <InputControlField label="Max" errors={errorsFilter} fieldName="max_measurement_depth" control={filterControl} />
                                                </Grid>
                                            </Grid>
                                        </Box>
                                        <Box>
                                            <Typography variant="caption" sx={{ mb: 0.8, fontWeight: 600, display: 'block', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.5px' }}>Width</Typography>
                                            <Grid container spacing={1.5}>
                                                <Grid item xs={6}>
                                                    <InputControlField label="Min" errors={errorsFilter} fieldName="min_measurement_width" control={filterControl} />
                                                </Grid>
                                                <Grid item xs={6}>
                                                    <InputControlField label="Max" errors={errorsFilter} fieldName="max_measurement_width" control={filterControl} />
                                                </Grid>
                                            </Grid>
                                        </Box>
                                    </Box>
                                </Box>
                            </Grid>
                            {/* <Grid item xs={12}>
                                <Grid container spacing={3}>
                                    <Grid item xs={12}>
                                        <FilterButton control={filterControl} title="Polish" name="polish" options={polishData} />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <FilterButton control={filterControl} title="Symmetry" name="symmetry" options={symmetryData} />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <FilterButton control={filterControl} title="Fluorescence" name="fluorescence" options={fluorescenceData} />
                                    </Grid>
                                </Grid>
                            </Grid> */}
                            {/* <Grid item xs={12}>
                                <FilterButton control={filterControl} title="Lab" name="labs" options={labData} />
                            </Grid> */}
                            <Grid item xs={12} md={6}>
                                <Box sx={{ bgcolor: 'white', p: 2.5, borderRadius: 2, height: '100%', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                        <Box>
                                            <Typography variant="caption" sx={{ mb: 0.8, fontWeight: 600, display: 'block', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.5px' }}>Carat (Weight)</Typography>
                                            <Grid container spacing={1.5}>
                                                <Grid item xs={6}>
                                                    <InputControlField label="Min" errors={errorsFilter} fieldName="min_weight" control={filterControl} />
                                                </Grid>
                                                <Grid item xs={6}>
                                                    <InputControlField label="Max" errors={errorsFilter} fieldName="max_weight" control={filterControl} />
                                                </Grid>
                                            </Grid>
                                        </Box>
                                        <Box>
                                            <Typography variant="caption" sx={{ mb: 0.8, fontWeight: 600, display: 'block', color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.5px' }}>Ratio</Typography>
                                            <Grid container spacing={1.5}>
                                                <Grid item xs={6}>
                                                    <InputControlField label="From" errors={errorsFilter} fieldName="ratio_from" control={filterControl} />
                                                </Grid>
                                                <Grid item xs={6}>
                                                    <InputControlField label="To" errors={errorsFilter} fieldName="ratio_to" control={filterControl} />
                                                </Grid>
                                            </Grid>
                                        </Box>
                                        <Box sx={{ px: 1.5 }}>
                                            <FilterButton singleSelect control={filterControl} title="Certificate" name="certified" size={6} options={certified} />
                                        </Box>
                                    </Box>
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={12}>
                                <Box sx={{ bgcolor: 'white', p: 2.5, borderRadius: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', height: '100%', display: 'flex', alignItems: 'center' }}>
                                    <Box sx={{ width: '100%' }}>
                                        <SelectControlField label="Status" fieldName="is_active" control={filterControl} errors={errorsFilter} options={status} />
                                    </Box>
                                </Box>
                            </Grid>
                            {/* <Grid item xs={12}>
                                <Grid container spacing={2}>
                                    <Grid item xs={4}>
                                        <MultipleSelect label="Cut Grade" fieldName="cutGrade" control={filterControl} errors={errorsFilter} options={cutGradeData} />
                                    </Grid>
                                    <Grid item xs={4}>
                                        <InputControlField label="Girdle From" errors={errorsFilter} fieldName="girdle_from" control={filterControl} />
                                    </Grid>
                                    <Grid item xs={4}>
                                        <InputControlField label="Girdle To" errors={errorsFilter} fieldName="girdle_to" control={filterControl} />
                                    </Grid>
                                </Grid>
                            </Grid> */}
                        </Grid>
                    </Box>
                    <Box
                        sx={{
                            flexShrink: 0,
                            bgcolor: 'white',
                            pt: 2,
                            pb: 2,
                            px: 2,
                            borderRadius: 2,
                            mt: 2,
                            boxShadow: '0 -2px 8px rgba(0,0,0,0.08)',
                        }}
                    >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main' }}>
                                {availableDataTable?.length} Total Stones Found
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end' }}>
                            <Button
                                variant="outlined"
                                size="medium"
                                sx={{ borderRadius: '8px', textTransform: "none", px: 3 }}
                                onClick={handleCancel}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="outlined"
                                size="medium"
                                sx={{ borderRadius: '8px', textTransform: "none", px: 3 }}
                                onClick={handleReset}
                            >
                                Reset Filter
                            </Button>
                            <Button
                                type="submit"
                                size="medium"
                                variant="contained"
                                sx={{ borderRadius: '8px', textTransform: "none", px: 3 }}
                            >
                                Apply Filter
                            </Button>
                        </Box>
                    </Box>
                </form>
            </Drawer>

            <Box sx={{ borderBottom: 1, borderColor: 'lightgrey', px: 2, mt: 2 }}>
                <Tabs value={activeTab} onChange={handleTabChange} aria-label="stock tabs">
                    <Tab label="All" />
                    <Tab label="Sold Inventory" />
                    <Tab label="Purchased" />
                    <Tab label="Normally Added" />
                    <Tab label="On Hold" />
                    <Tab label="RV (Returned to Vendor)" />
                </Tabs>
            </Box>

            <Grid spacing={6}>
                <Grid item xs={12}>
                    <CommonTable
                        cards={true}
                        header={true}
                        excelDonwload={getExcelData}
                        deleteMultipleStockOnClick={deleteMultipleStock}
                        onMemoClick={handleClickOpen}
                        onShareClick={handleShare}
                        onDataFetched={handleData}
                        availableData={handleAvailableDataTable}
                        onStockTransferClick={handleStockTransferClick}
                        columns={column}
                        redirectionkey='stockId'
                        endpoint={"v1/admin/stock"}
                        rowRedirection={true}
                        rowRedirectionKey={'id'}
                        rowRedirectionPath={'/stockDetail'}
                        keyEncode={true}
                        onSelectedRowsChange={handleSelectedRowsChange}
                        onSelectedGridChange={handleSelectedGridChange}
                        deleteSuccess={deleteSuccess}
                        isSuccess={isSuccess}
                        statusSuccess={statusSuccess}
                        query={query}
                        noRecordsMessage="No Stock Available"
                        connectButton={true}
                        newpage={true}
                    />
                </Grid>
                <Dialog
                    open={open}
                    TransitionComponent={Slide}
                    keepMounted
                    onClose={handleClose}
                    aria-describedby="alert-dialog-slide-description"
                    sx={{
                        maxlength: roleId === '0'
                            ? (errors?.remarks || errors?.vender || errors?.contact || errors?.salesperson || errors?.ship_via || errors?.report_date ? 1100 : 1000)
                            : (errors?.remarks || errors?.vender || errors?.contact || errors?.salesperson || errors?.ship_via || errors?.report_date ? 1100 : 900),
                        overflow: 'auto',
                    }}
                >
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <DialogTitle>{"On-Memo"}</DialogTitle>
                        <Divider sx={{ mt: 2, mb: '0 !important' }} />
                        <DialogContent>
                            <SelectControlField label="Company *" fieldName="vender" control={control} errors={errors} options={user} />
                            {roleId === "0" && (
                                <SelectControlField
                                    disabled={true}
                                    label="Branch"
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
                <DeleteDataModel isloading={loadingMultipleDelete} title={'Are you Sure You would like to delete selected Stock ?'} showModel={showModelDelete} toggle={() => setShowModelDelete(false)} onClick={multipleStockDelete} />
            </Grid >

            <Dialog open={openModal} onClose={handleCloseModal} fullWidth maxWidth="sm">
                <DialogTitle>Select Columns to Export</DialogTitle>
                <DialogContent dividers>
                    <FormGroup>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={selectedColumns.length === allColumnLabels.length}
                                    indeterminate={
                                        selectedColumns.length > 0 &&
                                        selectedColumns.length < allColumnLabels.length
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
                                        <FormControlLabel
                                            key={column}
                                            control={
                                                <Checkbox
                                                    checked={selectedColumns.includes(column)}
                                                    onChange={() => handleToggleColumn(column)}
                                                />
                                            }
                                            label={column}
                                            sx={{
                                                whiteSpace: 'nowrap',
                                                width: '100%',
                                                display: 'flex',
                                                alignItems: 'center',
                                            }}
                                        />
                                    ))}
                                </Box>
                            ))}
                        </Box>
                    </FormGroup>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseModal}>Cancel</Button>
                    <Button onClick={handleDownload} variant="contained" color="primary">
                        Download
                    </Button>
                </DialogActions>
            </Dialog>

            {/* <Dialog open={openNewModal} onClose={handleCloseNewModal} fullWidth maxWidth="xs">
                <DialogTitle>Select Export Options</DialogTitle>
                <DialogContent dividers>
                    <Box display="flex" flexDirection="column" gap={3}>

                        {roleId === '0' &&
                            <FormControl fullWidth>
                                <Typography >Branch From</Typography>
                                <Select
                                    size="small"
                                    value={firstSelectValue}
                                    onChange={(e) => setFirstSelectValue(e.target.value)}
                                    disabled={firstCompanyId}
                                >
                                    {company?.map((item: any) => (
                                        <MenuItem key={item.value} value={item.value}>
                                            {item.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        }

                        <FormControl fullWidth>
                            <Typography >Branch To</Typography>
                            <Select
                                size='small'
                                value={secondSelectValue}
                                onChange={(e) => setSecondSelectValue(e.target.value)}
                            >
                                {company?.map((item: any) => (
                                    <MenuItem key={item.value} value={item.value}>
                                        {item.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseNewModal} variant="outlined" color="primary">
                        Cancel
                    </Button>
                    <Button onClick={handleCreate} variant="contained" color="primary" disabled={loading}>
                        {loading ? <span className='loader'></span> : `Create`}
                    </Button>
                </DialogActions>
            </Dialog> */}
        </Card>
    )
}

export default Stock