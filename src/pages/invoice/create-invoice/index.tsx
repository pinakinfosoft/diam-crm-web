/* eslint-disable react-hooks/exhaustive-deps */
import { Box, Button, Card, CardContent, CardHeader, Grid, Typography, IconButton, Dialog, DialogActions, DialogTitle, Divider, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, InputAdornment, FormControlLabel, Checkbox } from "@mui/material";
import { Autocomplete, TextField } from '@mui/material';
import { useEffect, useRef, useState } from "react";
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { ADD_INVOICE, COMPANY_LIST, CUSTOMER_DROP_DOWN, GET_SINGLE_MASTER, STOCK_DETAIL, STOCK_DROP_DOWN } from "src/services/AdminServices";
import toast, { LoaderIcon } from "react-hot-toast";
import { appErrors, DEFAULT_STATUS_CODE_SUCCESS } from "src/AppConstants";
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import SelectField from "src/customComponents/select";
import { localStorageUtils } from "src/utils/localStorageUtils";
import Icon from 'src/@core/components/icon'
import InputControlField from "src/customComponents/InputControlledField";
import DateControlFieldForm from 'src/customComponents/dateControlledField'
import CreateInvoicePacket from "../create-invoice-packet";
import BackArrow from "src/customComponents/components/back-arrow";

const Schema = yup.object().shape({
    company: yup.string().required('Branch is required'),
    customer: yup.string().required('Company is required'),
    contact: yup.string().nullable(),
    salesperson: yup.string().nullable(),
    ship_via: yup.string().nullable(),
    report_date: yup.string().required('Report Date is required').test(
        'report-date-after-invoice-created-date',
        'Report Date cannot be before Invoice Created Date',
        function (value) {
            const { invoice_created_at } = this.parent;
            if (!value || !invoice_created_at) return true;

            return value >= invoice_created_at;
        }
    ),
    invoice_created_at: yup.string().nullable(),
    cust_order: yup.string().nullable(),
    tracking: yup.string().nullable(),
    discount: yup.string().nullable(),
    shippingCharge: yup.string().nullable(),

    // paid_amount: yup
    //     .number()
    //     .typeError("Paid amount must be a valid number")
    //     .required("Paid amount is required")
    //     .test("decimal-places", "Only up to 2 decimal places allowed", (value) => {
    //         if (value === null || value === undefined) return false;

    //         return /^\d+(\.\d{1,2})?$/.test(value.toString());
    //     }),
    // payment_due_date: yup
    //     .string()
    //     .transform((value) => (value && value.trim() === "" ? null : value))
    //     .nullable()
    //     .required("Payment due date is required"),
    // payment_method: yup
    //     .number()
    //     .transform((value, originalValue) =>
    //         String(originalValue).trim() === "" ? null : value
    //     )
    //     .nullable()
    //     .required("Payment method is required"),
    transaction_detail: yup.string().nullable(),
});

const AdminSchema = yup.object().shape({
    company: yup.string(),
    customer: yup.string().required('Company is required'),
    report_date: yup.string().required('Report Date is required').test(
        'report-date-after-invoice-created-date',
        'Report Date cannot be before Invoice Created Date',
        function (value) {
            const { invoice_created_at } = this.parent;
            if (!value || !invoice_created_at) return true;

            return value >= invoice_created_at;
        }
    ),
    invoice_created_at: yup.string().nullable(),
});

const defaultValues: any = {
    company: '',
    customer: '',
    contact: '',
    salesperson: '',
    ship_via: '',
    report_date: '',
    invoice_created_at: '',
    cust_order: '',
    tracking: '',
    discount: '',
    shippingCharge: '',
    paid_amount: '',
    payment_due_date: '',
    payment_method: '',
    transaction_detail: ''
};

const CreateInvoice = () => {

    // ********* State  ********* //
    const [inputValue, setInputValue] = useState('');
    const [selectedProduct, setSelectedProduct] = useState<any>(null);
    const [allStockData, setAllStockData] = useState<any[]>([]);
    const [productList, setProductList] = useState<any[]>([]);
    const [editProductList, setEditProductList] = useState<any>();
    const [price, setPrice] = useState<any>({
        showPrice: '',
        editPrice: ''
    });
    const [showModelDelete, setShowModelDelete] = useState(false);
    const [editingProductId, setEditingProductId] = useState(null);
    const [companyList, setCompanyList] = useState([]);
    const [customerData, setCustomerData] = useState([]);
    const [remarks, setRemarks] = useState('');
    const [scanNow, setScanNow] = useState<boolean>(false);
    const [loading, setLoading] = useState(false);
    const [barcodes, setBarcodes] = useState<string[]>([]);
    const [createLoading, setCreateLoading] = useState(false);
    const [masterData, setMasterData] = useState<any>();
    const [editPricingId, setEditPricingId] = useState(null);
    const [totalPrice, setTotalPrice] = useState<any>('');
    const [finalTotalPrice, setFinalTotalPrice] = useState(0);
    const [isRefund, setIsRefund] = useState(false);
    const [useWallet, setUseWallet] = useState(false);
    const [packetProductList, setPacketProductList] = useState<any[]>([]);
    const [packetSubTotal, setPacketSubTotal] = useState<number>(0);
    const [applyTax, setApplyTax] = useState(false);
    const [roundOff, setRoundOff] = useState(false);

    // ********* Refs  ********* //
    const bufferRef = useRef<string>("");
    const lastProcessedId = useRef<string[]>([]);
    const prevCompanyRef = useRef<any>();
    const previousInvoiceCreatedDateRef = useRef(defaultValues.invoice_created_at);

    // ********* Hook  ********* //
    const userRole = localStorageUtils.getUserRole();
    const {
        control,
        reset,
        handleSubmit,
        clearErrors,
        setValue,
        watch,
        formState: { errors }
    } = useForm({
        defaultValues,
        resolver: yupResolver(userRole?.roleId == 0 ? Schema : AdminSchema)
    });
    const Company = watch("company");
    const customer = watch("customer");
    const customerDataApi: any = customerData?.find((option: any) => option.id === customer);
    const companyData: any = companyList?.find((option: any) => option.id === Company);
    const hasWalletBalance = customerDataApi?.wallet_balance !== null && customerDataApi?.wallet_balance !== undefined;
    const combinedTotalPrice = productList.reduce(
        (acc, product) => acc + product.rate * product.weight,
        0
    );
    const grandTotalPrice = combinedTotalPrice + packetSubTotal;
    const DiscountData = Number(watch("discount") || 0);
    const ShippingCHargeData = Number(watch("shippingCharge") || 0);
    const invoiceCreatedDate = watch('invoice_created_at');
    const reportDate = watch('report_date');
    const paidAmount = watch('paid_amount');

    // ********* Functions  ********* //
    const getStockDropDownAPi = async (companyId: any) => {
        try {
            const data = await STOCK_DROP_DOWN(companyId);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                const result = data?.data?.filter((t: any) => !productList?.some((d: any) => d?.id === t?.id));
                setAllStockData(result);
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        }
    };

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

    const getCustomerDropDownApi = async () => {
        try {
            const data = await CUSTOMER_DROP_DOWN();
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                setCustomerData(data?.data);
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        }
    };

    const handleProductSelect = (event: any, newValue: any) => {
        setInputValue(newValue ? newValue.stock_id : '');
        setSelectedProduct(newValue);
        setPrice({ editPrice: newValue?.rate });
    };

    const addInvoiceApi = async (data: any) => {
        setCreateLoading(true);
        const allStocks = [
            ...productList?.map((t: any) => ({
                stock_id: t?.stock_id,
                rate: Number(t?.rate),
                stock_type: 'diamond',
                weight: Number(t?.weight),
            })),
            ...packetProductList?.map((t: any) => ({
                stock_id: t?.packet_id,
                stock_type: 'packet',
                rate: Number(t?.price_per_carat),
                quantity: t?.memo_quantity !== "0" ? Number(t?.memo_quantity) : 1,
                weight: Number(t?.memo_weight),
            }))
        ];
        const payload = {
            ...(userRole?.roleId == 0 && { company_id: data?.company }),
            "invoice_creation_type": "mixed",
            "customer_id": data?.customer,
            'remarks': remarks,
            "contact": data?.contact,
            "salesperson": data?.salesperson,
            "ship_via": data?.ship_via,
            "report_date": data?.report_date,
            ...(data?.invoice_created_at && { invoice_created_at: data.invoice_created_at }),
            "cust_order": data?.cust_order,
            "tracking": data?.tracking,
            "payment_due_date": data?.report_date,

            // "paid_amount": data.paid_amount,
            // "payment_method_id": data.payment_method,
            // ...(data?.transaction_detail && { transaction_details: data.transaction_detail }),
            ...(data?.discount && { discount: data.discount }),
            ...(data?.shippingCharge && { shipping_charge: data.shippingCharge }),
            stock_list: allStocks,

            // is_refund: isRefund ? 1 : 0,
            // use_wallet: useWallet,
            apply_tax: applyTax,
            round_off: roundOff
        };
        try {
            const data = await ADD_INVOICE(payload);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                window.close();
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        } finally {
            setCreateLoading(false);
        }
    };

    const getAllMasterDataApi = async (masterType: string) => {
        try {
            const data = await GET_SINGLE_MASTER(masterType);
            if (data.code === 200 || data.code === '200') {
                const options = data?.data?.map((item: any) => ({
                    id: item.id,
                    name: item.name,
                }));
                setMasterData(options);
            } else {
                toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    };

    const handleSave = () => {
        if (productList?.length > 1) {
            if (selectedProduct?.company_id !== productList?.[0]?.company_id) {
                toast.error("Please select or change same Branch Stock");

                return;
            }
        }
        if (selectedProduct) {
            if (productList.some((product: any) => product.stock_id === selectedProduct.stock_id)) {
                setProductList(productList.map(product =>
                    product.stock_id === selectedProduct.stock_id
                        ? { ...product, rate: price.editPrice }
                        : product
                ));
            } else {
                setProductList([...productList, { ...selectedProduct, rate: price.editPrice }]);
            }
            setSelectedProduct(null);
            setPrice({ editPrice: '' });
            setInputValue('');
            setEditingProductId(null);
        }
    };

    const handleDelete = (stock_id: any) => {
        setBarcodes((prevBarcodes) => {
            const updatedBarcodes = prevBarcodes.filter(barcode => !barcode.startsWith(stock_id));
            const removedBarcodes = prevBarcodes.filter(barcode => barcode.startsWith(stock_id));
            const removedIds = removedBarcodes.map(barcode => barcode.split('-').pop());
            lastProcessedId.current = lastProcessedId.current.filter(id => !removedIds.includes(id));

            return updatedBarcodes;
        });
        setProductList(prevList => prevList.filter(product => product.stock_id !== stock_id));
        setSelectedProduct(null);
        setPrice({ editPrice: '', showPrice: '' });
        setInputValue('');
        setEditingProductId(null);
        lastProcessedId.current = lastProcessedId.current.filter(id => !id.includes(stock_id));
    };

    const handleEdit = (product: any) => {
        setEditProductList(product);
        setEditingProductId(product.stock_id);
        setPrice({ showPrice: product?.rate });
    };

    const onSubmit = (data: any) => {
        addInvoiceApi(data);
    };

    const scanFunction = () => {
        setScanNow(true);
        setShowModelDelete(false);
        setSelectedProduct(null);
        setPrice({
            showPrice: '',
            editPrice: ''
        });
        setValue('company', '');
    };

    const scanFunctionWithStock = () => {
        setScanNow(true);
        setShowModelDelete(false);
        setSelectedProduct(null);
        setPrice({
            showPrice: '',
            editPrice: ''
        });
    };

    const scanFunctionDelete = () => {
        setProductList([]);
        setScanNow(true);
        setShowModelDelete(false);
        setSelectedProduct(null);
        setPrice({
            showPrice: '',
            editPrice: ''
        });
        setValue('company', '');
    };

    const handleEnter = (e: any) => {
        if (e?.key === "Enter") {
            const updatedProductList = productList.map((product) =>
                product.stock_id === editProductList.stock_id
                    ? { ...product, rate: price.showPrice }
                    : product
            );
            setProductList(updatedProductList);
            setEditingProductId(null);
            setInputValue('');
        }
    };

    const handleEnterPrice = () => {
        const updatedProductList = productList.map((product) =>
            product.stock_id === editProductList.stock_id
                ? { ...product, rate: Number((totalPrice / product?.weight)?.toFixed(4)) }
                : product
        );
        setProductList(updatedProductList);
        setEditPricingId(null);
    };

    const handleCancelPrice = () => {
        setEditPricingId(null);
    };

    const handleEditData = (product: any) => {
        setEditPricingId(product.stock_id);
        setEditProductList(product);
        setTotalPrice((product?.rate * product?.weight)?.toFixed(2));
    };

    const getStockData = async (decodedId: string) => {
        setLoading(true);
        try {
            const data = await STOCK_DETAIL(decodedId);
            if (data?.code === 200 || data?.code === '200') {
                if (data?.data?.status === 'sold') {
                    toast.error('You cannot add sold stock to Invoice');

                    return;
                }
                if (data?.data?.status === 'memo') {
                    toast.error('You cannot add On Memo stock to Invoice');

                    return;
                }
                setProductList((prev) => {
                    const updatedStock = Array.isArray(prev) ? prev : [];
                    const newCompanyId = data?.data?.company_id ? Number(data?.data?.company_id) : -1;
                    if (updatedStock.some((product) => product.id === data?.data?.id)) {
                        toast.error("Duplicate scan detected! Try scanning a different stock.");

                        return prev;
                    }
                    if (updatedStock.some((product) => Number(product.company_id) !== newCompanyId)) {
                        toast.error("Please scan stock from the same Branch.");

                        return prev;
                    }
                    const newProductList = [...updatedStock, data?.data];
                    if (newProductList.length === 1) {
                        setValue('company', newCompanyId);
                    }

                    return newProductList;
                });
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || 'ERROR');
        } finally {
            setLoading(false);
        }
    };

    const handleScan = () => {
        setBarcodes([]);
        lastProcessedId.current = [];
        setShowModelDelete(!showModelDelete);
    };

    const handlePacketDataChange = (packetList: any[], subTotal: number) => {
        setPacketProductList(packetList);
        setPacketSubTotal(subTotal);
    };

    // ********* UseEffect  ********* //
    useEffect(() => {
        getCompanyDropDownApi();
        getCustomerDropDownApi();
        getAllMasterDataApi('payment_method');
    }, []);

    useEffect(() => {
        if (companyData) {
            setValue('salesperson', 'Mr. Om');
        }
    }, [companyData])

    useEffect(() => {
        if (customerDataApi) {
            setValue('contact', customerDataApi?.first_name + ' ' + customerDataApi?.last_name);
        }
    }, [customerDataApi])

    useEffect(() => {
        if (!customer) {
            setValue('contact', '');
        }
    }, [customer]);

    useEffect(() => {
        if (!Company) {
            setValue('salesperson', '');
        }
    }, [Company]);

    useEffect(() => {
        if (userRole?.roleId == 0 && Company !== "") {
            getStockDropDownAPi(Company)
        } else if (userRole?.roleId != 0 && Company === "") {
            getStockDropDownAPi('')
        }
    }, [productList, Company]);

    useEffect(() => {
        if (!scanNow) return;
        if (loading) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLTextAreaElement) {
                return;
            }
            if (e.key.length > 1 && e.key !== "Enter") return;
            if (e.key === "Enter") {
                if (bufferRef.current) {
                    const dashCount = (bufferRef.current.match(/-/g) || []).length;
                    if (dashCount !== 2) {
                        toast.error("The barcode is not recognized.Please try again with a valid stock");
                        bufferRef.current = "";

                        return;
                    }
                    setBarcodes((prev) => {
                        if (prev.includes(bufferRef.current)) {
                            toast.error("Duplicate scan detected! Try scanning a different stock.");

                            return prev;
                        }

                        return [...prev, bufferRef.current];
                    });
                    bufferRef.current = "";
                }

                return;
            }
            bufferRef.current += e.key;
        };
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [scanNow, loading]);

    useEffect(() => {
        if (!barcodes || barcodes.length === 0) return;
        const uniqueLastParts = [...new Set(barcodes.map(barcode => barcode.split("-").pop()).filter(Boolean))];
        uniqueLastParts.forEach((newId: any) => {
            if (!lastProcessedId.current.includes(newId)) {
                lastProcessedId.current.push(newId);
                getStockData(newId);
            }
        });
    }, [barcodes]);

    useEffect(() => {
        const totalItemPrice = grandTotalPrice;
        if (totalItemPrice < DiscountData) {
            toast.error("Discount amount should be less than total item price");
            setFinalTotalPrice(totalItemPrice + ShippingCHargeData);
        } else {
            const priceAfterDiscount = totalItemPrice - DiscountData;
            const finalValue = priceAfterDiscount + ShippingCHargeData;
            setFinalTotalPrice(finalValue);
        }
    }, [grandTotalPrice, DiscountData, ShippingCHargeData]);

    useEffect(() => {
        if (prevCompanyRef.current !== undefined && prevCompanyRef.current !== Company) {
            setProductList([]);
            setSelectedProduct(null);
            setPrice({ editPrice: '' });
            setInputValue('');
            setEditingProductId(null);
            setEditPricingId(null);
            setBarcodes([]);
            setScanNow(false);
            lastProcessedId.current = [];
            setPacketProductList([]);
            setPacketSubTotal(0);
        }
        prevCompanyRef.current = Company;
    }, [Company]);

    useEffect(() => {
        const previousInvoiceCreatedDate = previousInvoiceCreatedDateRef.current;
        const hasInvoiceCreatedDateChanged = previousInvoiceCreatedDate !== invoiceCreatedDate;

        if (hasInvoiceCreatedDateChanged && reportDate) {
            setValue('report_date', '', { shouldDirty: true, shouldValidate: false });
            clearErrors('report_date');
        }

        previousInvoiceCreatedDateRef.current = invoiceCreatedDate;
    }, [clearErrors, invoiceCreatedDate, reportDate, setValue]);

    return (
        <Box>

            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <BackArrow size='md' />
                <h2 style={{ marginTop: 10, marginBottom: 10 }}>Create Invoice</h2>
            </Box>

            <form onSubmit={handleSubmit(onSubmit)}>
                <Card>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <CardHeader title='Certified Stocks' />
                        {scanNow === true ?
                            '' : <Box sx={{ my: 5, display: 'flex', justifyContent: 'center', mr: 6 }}>
                                <Button
                                    sx={{
                                        fontSize: '12px',
                                        fontWeight: 'medium',
                                        padding: '6px 12px',
                                        borderRadius: '20px',
                                        color: 'white',
                                        backgroundColor: 'primary.main',
                                        '&:hover': {
                                            backgroundColor: 'primary.dark',
                                        },
                                    }}
                                    onClick={handleScan}
                                >
                                    <Icon icon="tabler:scan" style={{ fontSize: '20px', marginRight: 8 }} />
                                    Scan
                                </Button>
                            </Box>}
                    </Box>
                    <CardContent>
                        <Grid container spacing={2} sx={{ mb: 5 }}>
                            {userRole?.roleId == 0 && <Grid item xs={12} sm={4} md={3}>
                                <SelectField
                                    fullWidth
                                    size="small"
                                    inputLabel="Branch"
                                    label="Branch *"
                                    name="company"
                                    control={control}
                                    Options={companyList}
                                    errors={errors}
                                    disabled={scanNow} />
                            </Grid>}
                            <Grid item xs={12} sm={userRole?.roleId == 0 ? 4 : 6} md={userRole?.roleId == 0 ? 3 : 6}>
                                <SelectField
                                    fullWidth
                                    size="small"
                                    inputLabel="Company"
                                    label="Company *"
                                    name="customer"
                                    control={control}
                                    Options={customerData}
                                    errors={errors} />
                            </Grid>
                            <Grid item xs={3}>
                                <InputControlField checkEValidation={false} label='Contact Person' errors={errors} fieldName='contact' control={control} />
                            </Grid>
                            <Grid item xs={3}>
                                <InputControlField checkEValidation={false} label='Sales Person' errors={errors} fieldName='salesperson' control={control} />
                            </Grid>
                            <Grid item xs={3}>
                                <InputControlField checkEValidation={false} label='Ship Via' errors={errors} fieldName='ship_via' control={control} />
                            </Grid>
                            <Grid item xs={3}>
                                <DateControlFieldForm label='Invoice Created Date' errors={errors} fieldName='invoice_created_at' control={control} allowPast={true} />
                            </Grid>
                            <Grid item xs={3}>
                                <DateControlFieldForm label='Report Date *' errors={errors} fieldName='report_date' control={control} minDate={invoiceCreatedDate || undefined} allowPast={true} />
                            </Grid>
                            <Grid item xs={3}>
                                <InputControlField checkEValidation={false} label='Customer Order' errors={errors} fieldName='cust_order' control={control} />
                            </Grid>
                            <Grid item xs={3}>
                                <InputControlField checkEValidation={false} label='Tracking' errors={errors} fieldName='tracking' control={control} />
                            </Grid>
                            <Grid item xs={12}>
                                <Typography>
                                    Remarks
                                </Typography>
                                <TextField
                                    fullWidth
                                    label=""
                                    size="small"
                                    onChange={(e: any) => setRemarks(e?.target?.value)} />
                            </Grid>
                        </Grid>
                        <Divider sx={{ color: "lightgray" }} />
                        <Typography sx={{ mt: 4, fontSize: '18px' }}>Select Stock</Typography>
                        <Box component='div' sx={{ mt: 2 }}>
                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: {
                                        xs: '1fr',
                                        sm: 'repeat(2, 1fr)',
                                        md: 'repeat(3, 1fr)',
                                        lg: 'repeat(6, 1fr)',
                                    },
                                    gap: 2,
                                    width: '100%',
                                    maxWidth: '100%',
                                    alignItems: 'start',
                                }}
                            >
                                <Box sx={{
                                    gridColumn: { xs: '1', sm: '1 / -1', md: '1 / 2', lg: '1 / 2' },
                                }}>
                                    <Autocomplete
                                        value={selectedProduct}
                                        onChange={handleProductSelect}
                                        inputValue={inputValue}
                                        onInputChange={(event, newInputValue) => setInputValue(newInputValue)}
                                        options={allStockData}
                                        getOptionLabel={(option) => option.stock_id}
                                        size="small"
                                        disableClearable
                                        disabled={scanNow}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                label="Select Stock"
                                                size="small"
                                                variant="outlined"
                                                fullWidth
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        backgroundColor: 'background.paper',
                                                        '&:hover .MuiOutlinedInput-notchedOutline': {
                                                            borderColor: 'primary.main',
                                                        }
                                                    },
                                                    '& .MuiInputBase-input': {
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap',
                                                    }
                                                }}
                                            />
                                        )}
                                    />
                                </Box>
                                {selectedProduct && (
                                    <>
                                        <Box sx={{
                                            gridColumn: { xs: '1', sm: '1 / 2', md: '2 / 3', lg: '2 / 3' },
                                        }}>
                                            <TextField
                                                fullWidth
                                                label="Status"
                                                size="small"
                                                variant="outlined"
                                                disabled
                                                value={selectedProduct?.status || ''}
                                                InputLabelProps={{ shrink: selectedProduct !== null }}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        backgroundColor: 'grey.50',
                                                    },
                                                    '& .MuiInputBase-input': {
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap',
                                                    }
                                                }}
                                            />
                                        </Box>
                                        <Box sx={{
                                            gridColumn: { xs: '1', sm: '2 / 3', md: '3 / 4', lg: '3 / 4' },
                                        }}>
                                            <TextField
                                                fullWidth
                                                label="Price Per Carat"
                                                size="small"
                                                variant="outlined"
                                                type="number"
                                                disabled={!selectedProduct || scanNow}
                                                value={price.editPrice}
                                                onChange={(e) => setPrice({ ...price, editPrice: e.target.value })}
                                                InputLabelProps={{ shrink: selectedProduct !== null }}
                                                InputProps={{
                                                    startAdornment: <InputAdornment position="start">$</InputAdornment>
                                                }}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        backgroundColor: !selectedProduct || scanNow ? 'grey.50' : 'background.paper',
                                                        '&:hover .MuiOutlinedInput-notchedOutline': {
                                                            borderColor: selectedProduct && !scanNow ? 'primary.main' : 'grey.300',
                                                        }
                                                    },
                                                    '& .MuiInputBase-input': {
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                    }
                                                }}
                                            />
                                        </Box>
                                        <Box sx={{
                                            gridColumn: { xs: '1', sm: '1 / 2', md: '1 / 2', lg: '4 / 5' },
                                        }}>
                                            <TextField
                                                fullWidth
                                                label="Cost Per Carat"
                                                size="small"
                                                variant="outlined"
                                                type="number"
                                                disabled
                                                value={selectedProduct?.cost_per_carat || ''}
                                                InputLabelProps={{ shrink: selectedProduct !== null }}
                                                InputProps={{
                                                    startAdornment: <InputAdornment position="start">$</InputAdornment>
                                                }}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        backgroundColor: 'grey.50',
                                                    },
                                                    '& .MuiInputBase-input': {
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                    }
                                                }}
                                            />
                                        </Box>
                                        <Box sx={{
                                            gridColumn: { xs: '1', sm: '2 / 3', md: '2 / 3', lg: '5 / 6' },
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: 1,
                                            py: 1,
                                            px: 2,
                                            borderRadius: 1,
                                            backgroundColor: 'grey.25',
                                            border: '1px solid',
                                            borderColor: 'grey.200',
                                            minHeight: 40,
                                            overflow: 'hidden',
                                        }}>
                                            <Typography variant="body2" color="text.secondary" fontWeight={500} sx={{ fontSize: '12px', flexShrink: 0 }}>
                                                Profit/Loss :
                                            </Typography>
                                            {selectedProduct?.cost_per_carat != null ? (() => {
                                                const stockPrice = Number(price.editPrice) * selectedProduct?.weight || Number(selectedProduct?.rate) * selectedProduct?.weight || 0;
                                                const costPerCarat = Number(selectedProduct?.cost_per_carat) * selectedProduct?.weight || 0;
                                                const profitLoss = stockPrice - costPerCarat;
                                                if (profitLoss === 0) {
                                                    return (
                                                        <Chip
                                                            label="Break Even"
                                                            sx={{
                                                                backgroundColor: '#f8f9fa',
                                                                color: '#6c757d',
                                                                fontWeight: 600,
                                                                fontSize: '11px',
                                                                height: 24,
                                                                borderRadius: 1.5,
                                                                maxWidth: 'calc(100% - 30px)',
                                                                '& .MuiChip-label': {
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis',
                                                                    whiteSpace: 'nowrap',
                                                                }
                                                            }}
                                                            size="small"
                                                        />
                                                    );
                                                }
                                                if (profitLoss > 0) {
                                                    return (
                                                        <Chip
                                                            label={`+$${profitLoss.toFixed(2)}`}
                                                            sx={{
                                                                backgroundColor: '#d1f2eb',
                                                                color: '#155724',
                                                                fontWeight: 600,
                                                                fontSize: '14.5px',
                                                                height: 24,
                                                                borderRadius: 1.5,
                                                                border: '1px solid #28a745',
                                                                maxWidth: 'calc(100% - 30px)',
                                                                '& .MuiChip-label': {
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis',
                                                                    whiteSpace: 'nowrap',
                                                                }
                                                            }}
                                                            size="small"
                                                            icon={<Icon icon="material-symbols:trending-up" style={{ color: '#28a745', fontSize: '14.5px' }} />}
                                                        />
                                                    );
                                                }

                                                return (
                                                    <Chip
                                                        label={`-$${Math.abs(profitLoss).toFixed(2)}`}
                                                        sx={{
                                                            backgroundColor: '#f8d7da',
                                                            color: '#721c24',
                                                            fontWeight: 600,
                                                            fontSize: '14.5px',
                                                            height: 24,
                                                            borderRadius: 1.5,
                                                            border: '1px solid #dc3545',
                                                            maxWidth: 'calc(100% - 30px)',
                                                            '& .MuiChip-label': {
                                                                overflow: 'hidden',
                                                                textOverflow: 'ellipsis',
                                                                whiteSpace: 'nowrap',
                                                            }
                                                        }}
                                                        size="small"
                                                        icon={<Icon icon="material-symbols:trending-down" style={{ color: '#dc3545', fontSize: '14.5px' }} />}
                                                    />
                                                );
                                            })() : (
                                                <Chip
                                                    label="No data"
                                                    sx={{
                                                        backgroundColor: '#f8f9fa',
                                                        color: '#6c757d',
                                                        fontSize: '11px',
                                                        height: 24,
                                                        borderRadius: 1.5,
                                                        maxWidth: 'calc(100% - 30px)',
                                                    }}
                                                    size="small"
                                                />
                                            )}
                                        </Box>
                                        <Box sx={{
                                            gridColumn: { xs: '1', sm: '1 / -1', md: '3 / 4', lg: '6 / 7' },
                                        }}>
                                            <Button
                                                variant="contained"
                                                size="medium"
                                                onClick={handleSave}
                                                disabled={!selectedProduct || price?.editPrice === '' || scanNow}
                                                fullWidth
                                                sx={{
                                                    height: 40,
                                                    textTransform: 'none',
                                                    fontWeight: 600,
                                                    borderRadius: 2,
                                                    bgcolor: !selectedProduct || price?.editPrice === '' || scanNow ? 'grey.300' : 'primary.main',
                                                    color: !selectedProduct || price?.editPrice === '' || scanNow ? 'grey.600' : 'white',
                                                    boxShadow: !selectedProduct || price?.editPrice === '' || scanNow ? 'none' : 2,
                                                    '&:hover': {
                                                        bgcolor: !selectedProduct || price?.editPrice === '' || scanNow ? 'grey.300' : 'primary.dark',
                                                        boxShadow: !selectedProduct || price?.editPrice === '' || scanNow ? 'none' : 4,
                                                    },
                                                    '&:disabled': {
                                                        bgcolor: 'grey.300',
                                                        color: 'grey.600',
                                                    },
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                }}
                                                startIcon={<Icon icon="material-symbols:save" style={{ fontSize: '16px' }} />}
                                            >
                                                Save
                                            </Button>
                                        </Box>
                                    </>
                                )}
                            </Box>
                        </Box>
                        <Dialog
                            open={showModelDelete}
                            onClose={() => setShowModelDelete(false)}
                            aria-labelledby="alert-dialog-title"
                            aria-describedby="alert-dialog-description"
                            sx={{
                                maxHeight: {
                                    xs: 'calc(65% - 0px)',
                                    lg: 'calc(70% - 0px)',
                                    xl: 'calc(60% - 0px)',
                                }, my: 'auto',
                                '& .MuiDialog-paper': {
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                },
                            }}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    textAlign: 'center',
                                    px: 3,
                                }}
                            >
                                <DialogTitle id="alert-dialog-title" sx={{ textAlign: "center", paddingBottom: "10px" }}>
                                    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", mb: 1 }}>
                                        {/* eslint-disable-next-line jsx-a11y/alt-text */}
                                        <img src="/barcode.webp" height={100} width={200} />
                                    </Box>
                                    <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                                        {productList.length > 0 ? 'Are you want to maintain old stock or Start new one ?' : 'Are you sure you want to Scan Barcode ?'}
                                    </Typography>
                                </DialogTitle>
                                <DialogActions sx={{ justifyContent: "center" }}>
                                    <Button
                                        variant="contained"
                                        color="error"
                                        onClick={() => setShowModelDelete(false)}
                                        sx={{ textTransform: "none", px: 3 }}
                                    >
                                        No
                                    </Button>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        onClick={productList.length > 0 ? scanFunctionWithStock : scanFunction}
                                        sx={{
                                            bgcolor: 'primary',
                                            '&:hover': {
                                                bgcolor: 'lighprimary',
                                            },
                                        }}
                                    >
                                        {productList.length > 0 ? 'Maintain Prev Stock' : 'Yes'}
                                    </Button>
                                    {productList.length > 0 &&
                                        <Button
                                            variant="contained"
                                            color="primary"
                                            onClick={scanFunctionDelete}
                                            sx={{
                                                bgcolor: 'primary',
                                                '&:hover': {
                                                    bgcolor: 'lighprimary',
                                                },
                                            }}
                                        >
                                            Remove Prev Stock & Scan New
                                        </Button>}
                                </DialogActions>
                            </Box>
                        </Dialog>
                        {scanNow === true && productList.length === 0 ?
                            <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                                    {/* eslint-disable-next-line jsx-a11y/alt-text */}
                                    <img src="/barcode.webp" height={150} width={300} />
                                    <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                                        Scan Barcode Now !
                                    </Typography>
                                </Box>
                            </Box>
                            : ''}
                        {productList.length > 0 && (
                            <>
                                <Box sx={{ width: '100%', overflowX: 'auto' }}>
                                    <TableContainer component={Paper} sx={{ mt: 6, border: '1px solid #e0e0e0', minWidth: '1000px' }}>
                                        <Table>
                                            <TableHead>
                                                <TableRow sx={{ background: '#FFF1F7' }}>
                                                    <TableCell><strong>Stock ID</strong></TableCell>
                                                    <TableCell><strong>Shape</strong></TableCell>
                                                    <TableCell><strong>Weight</strong></TableCell>
                                                    <TableCell><strong>Clarity</strong></TableCell>
                                                    <TableCell><strong>Color</strong></TableCell>
                                                    <TableCell><strong>Certificate</strong></TableCell>
                                                    <TableCell><strong>Price Per Carat</strong></TableCell>
                                                    <TableCell><strong>Cost Per Carat</strong></TableCell>
                                                    <TableCell><strong>Total Price</strong></TableCell>
                                                    <TableCell><strong>Profit / Loss</strong></TableCell>
                                                    <TableCell><strong>Actions</strong></TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {productList.map((product) => (
                                                    <TableRow key={product.stock_id}>
                                                        <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '120px' }}>
                                                            {product.stock_id}
                                                        </TableCell>
                                                        <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{product.shape_name}</TableCell>
                                                        <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{product.weight}</TableCell>
                                                        <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{product.clarity_name}</TableCell>
                                                        <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{product.color_intensity_name} {product.color_name}</TableCell>
                                                        <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{product.lab_name} - {product.certificate?.split("=")[1]}</TableCell>
                                                        <TableCell align="center" sx={{ width: '150px', fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                            <Typography sx={{ display: 'flex', justifyContent: 'start', alignItems: 'center' }}>
                                                                {editingProductId === product.stock_id ? (
                                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                        <TextField
                                                                            label="Price"
                                                                            type="number"
                                                                            size="small"
                                                                            sx={{ width: '70px' }}
                                                                            value={price.showPrice}
                                                                            onKeyDown={(e) => {
                                                                                e.stopPropagation();
                                                                                handleEnter(e);
                                                                            }}
                                                                            onChange={(e) => setPrice({ ...price, showPrice: e.target.value })}
                                                                            InputLabelProps={{ shrink: price === '' ? false : true }}
                                                                        />
                                                                        <IconButton
                                                                            color="success"
                                                                            sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                                                            onClick={() => handleEnter({ key: 'Enter' })}
                                                                        >
                                                                            ✓
                                                                        </IconButton>
                                                                        <IconButton
                                                                            color="error"
                                                                            sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                                                            onClick={() => setEditingProductId(null)}
                                                                        >
                                                                            X
                                                                        </IconButton>
                                                                    </Box>
                                                                ) : (
                                                                    <strong>{product.rate}</strong>
                                                                )}
                                                            </Typography>
                                                        </TableCell>
                                                        <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                            {product?.cost_per_carat ? product?.cost_per_carat : '-'}
                                                        </TableCell>
                                                        <TableCell align="center" sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                            <Typography sx={{ display: 'flex', justifyContent: 'start', alignItems: 'center' }}>
                                                                {editPricingId === product.stock_id ? (
                                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                        <TextField
                                                                            label="Total Price"
                                                                            type="text"
                                                                            size="small"
                                                                            value={totalPrice}
                                                                            onChange={(e) => {
                                                                                const value = e.target.value;
                                                                                if (/^\d*\.?\d*$/.test(value)) {
                                                                                    setTotalPrice(value);
                                                                                }
                                                                            }}
                                                                            InputLabelProps={{ shrink: totalPrice === '' ? false : true }}
                                                                            sx={{ mr: 2, width: '100px' }}
                                                                            variant="outlined"
                                                                        />
                                                                        <IconButton
                                                                            color="success"
                                                                            sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                                                            onClick={() => handleEnterPrice()}
                                                                        >
                                                                            ✓
                                                                        </IconButton>
                                                                        <IconButton
                                                                            color="error"
                                                                            sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                                                            onClick={() => handleCancelPrice()}
                                                                        >
                                                                            X
                                                                        </IconButton>
                                                                    </Box>
                                                                ) : (
                                                                    <Typography
                                                                        variant="body1"
                                                                        sx={{
                                                                            fontWeight: 600,
                                                                            color: '#000',
                                                                            minWidth: { xs: '100%', sm: '33%', md: '30%' },
                                                                            marginBottom: { xs: 1, sm: 0 },
                                                                        }}
                                                                    >
                                                                        {(product?.rate * product?.weight)?.toFixed(2)}
                                                                    </Typography>
                                                                )}
                                                                {editPricingId !== product.stock_id && (
                                                                    <IconButton
                                                                        onClick={() => handleEditData(product)}
                                                                        color="primary"
                                                                        sx={{ width: '15px', marginLeft: 2 }}
                                                                    >
                                                                        <EditIcon sx={{ width: '15px' }} />
                                                                    </IconButton>
                                                                )}
                                                            </Typography>
                                                        </TableCell>
                                                        <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                            {product?.cost_per_carat != null ? (() => {
                                                                const currentRate = Number(product?.rate) * product?.weight || 0;
                                                                const costPerCarat = Number(product?.cost_per_carat) * product?.weight || 0;
                                                                const profitLoss = currentRate - costPerCarat;
                                                                const isProfit = profitLoss > 0;
                                                                const isLoss = profitLoss < 0;
                                                                if (profitLoss === 0) {
                                                                    return (
                                                                        <Chip
                                                                            label="Break Even"
                                                                            sx={{
                                                                                backgroundColor: '#f5f5f5',
                                                                                color: '#666',
                                                                                fontWeight: 600,
                                                                                fontSize: '12px',
                                                                            }}
                                                                            size="small"
                                                                        />
                                                                    );
                                                                }
                                                                if (isProfit) {
                                                                    return (
                                                                        <Chip
                                                                            label={`+$${profitLoss.toFixed(2)}`}
                                                                            sx={{
                                                                                backgroundColor: '#e8f5e8',
                                                                                color: '#2e7d32',
                                                                                fontWeight: 600,
                                                                                fontSize: '12px',
                                                                                border: '1px solid #4caf50',
                                                                            }}
                                                                            size="small"
                                                                            icon={<Icon icon="material-symbols:trending-up" style={{ color: '#2e7d32', fontSize: '16px' }} />}
                                                                        />
                                                                    );
                                                                }
                                                                if (isLoss) {
                                                                    return (
                                                                        <Chip
                                                                            label={`-$${Math.abs(profitLoss).toFixed(2)}`}
                                                                            sx={{
                                                                                backgroundColor: '#fde8e8',
                                                                                color: '#d32f2f',
                                                                                fontWeight: 600,
                                                                                fontSize: '12px',
                                                                                border: '1px solid #f44336',
                                                                            }}
                                                                            size="small"
                                                                            icon={<Icon icon="material-symbols:trending-down" style={{ color: '#d32f2f', fontSize: '16px' }} />}
                                                                        />
                                                                    );
                                                                }
                                                            })() : '-'}
                                                        </TableCell>
                                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                                            {editingProductId === product.stock_id ? null : (
                                                                <IconButton onClick={() => handleEdit(product)} color="primary">
                                                                    <EditIcon />
                                                                </IconButton>
                                                            )}

                                                            <IconButton
                                                                disabled={editingProductId === product.stock_id}
                                                                onClick={() => handleDelete(product.stock_id)}
                                                                sx={{
                                                                    color: editingProductId === product.stock_id ? "gray" : "error.main",
                                                                }}
                                                            >
                                                                <DeleteIcon />
                                                            </IconButton>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                                {loading && (
                                                    <TableRow>
                                                        <TableCell colSpan={10} align="center">
                                                            <LoaderIcon />
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </Box>
                            </>
                        )}
                    </CardContent>
                </Card>
                <Divider sx={{ my: 2, color: "transparent" }} />
                <CreateInvoicePacket Company={Company} onPacketDataChange={handlePacketDataChange} />
                <Divider sx={{ my: 2, color: "transparent" }} />
                <Card>
                    <Grid container spacing={2} sx={{ p: 5 }}>
                        <Grid item xs={3}>
                            <InputControlField label='Shipping Charge' type="number" errors={errors} fieldName='shippingCharge' control={control} />
                        </Grid>
                        <Grid item xs={3}>
                            <InputControlField label='Discount' type="number" errors={errors} fieldName='discount' control={control} />
                        </Grid>
                        <Grid item xs={3} sx={{ display: 'flex', alignItems: 'center' }}>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={applyTax}
                                        onChange={(e) => setApplyTax(e.target.checked)}
                                        size="small"
                                    />
                                }
                                label="Apply Tax"
                                sx={{ mt: 1 }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Paper elevation={2} sx={{ p: 2, backgroundColor: '#F5F5F5', borderLeft: '5px solid pink' }}>
                                <Typography variant="subtitle2" color="textSecondary">
                                    Certified Stocks Total
                                </Typography>
                                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                    $ {combinedTotalPrice.toFixed(2)}
                                </Typography>
                            </Paper>
                        </Grid>
                        {/* <Grid item xs={3}>
                            <InputControlField
                                checkEValidation={false}
                                label='Paid Amount'
                                type="number"
                                errors={errors}
                                fieldName='paid_amount'
                                control={control}
                                InputProps={{
                                    inputProps: {
                                        step: "0.01",
                                        min: "0"
                                    }
                                }}
                            />
                        </Grid>
                        <Grid item xs={3}>
                            <DateControlFieldForm
                                label='Payment Due Date'
                                errors={errors}
                                fieldName='payment_due_date'
                                control={control}
                                allowPast={true}
                            />
                        </Grid>
                        <Grid item xs={3} sx={{ display: 'flex', alignItems: 'center' }}>
                            {hasWalletBalance && (
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={useWallet}
                                            onChange={(e) => setUseWallet(e.target.checked)}
                                            size="small"
                                        />
                                    }
                                    label={`Use Wallet (Balance: $${customerDataApi?.wallet_balance})`}
                                    sx={{ mt: 1 }}
                                />
                            )}
                        </Grid> */}
                        <Grid item xs={9}>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Paper elevation={2} sx={{ p: 2, backgroundColor: '#F5F5F5', borderLeft: '5px solid pink' }}>
                                <Typography variant="subtitle2" color="textSecondary">
                                    Packet Stocks Total
                                </Typography>
                                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                    $ {packetSubTotal.toFixed(2)}
                                </Typography>
                            </Paper>
                        </Grid>
                        {/* <Grid item xs={3}>
                            <SelectField
                                fullWidth
                                size="small"
                                inputLabel="Payment Method"
                                label="Payment Method"
                                name="payment_method"
                                control={control}
                                Options={masterData}
                                errors={errors}
                            />
                        </Grid>
                        <Grid item xs={3}>
                            <InputControlField
                                checkEValidation={false}
                                label='Transaction Detail'
                                errors={errors}
                                fieldName='transaction_detail'
                                control={control}
                            />
                        </Grid> */}

                        <Grid item xs={3} sx={{ display: 'flex', alignItems: 'center' }}>
                            {paidAmount && Number(paidAmount) > finalTotalPrice && (
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={isRefund}
                                            onChange={(e) => setIsRefund(e.target.checked)}
                                            size="small"
                                        />
                                    }
                                    label="Refund"
                                    sx={{ mt: 1 }}
                                />
                            )}
                        </Grid>
                        <Grid item xs={6}>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Paper elevation={2} sx={{ p: 2, backgroundColor: '#F5F5F5', borderLeft: '5px solid pink' }}>
                                <Typography variant="subtitle2" color="textSecondary">
                                    Total Price (After Discount/Shipping)
                                </Typography>
                                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                    $ {finalTotalPrice.toFixed(2)}
                                </Typography>
                            </Paper>
                        </Grid>

                        <Grid item xs={12}>
                        </Grid>

                        <Grid item xs={9}>
                        </Grid>
                        <Grid item xs={1.5} sx={{ display: 'flex', alignItems: 'center' }}>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={roundOff}
                                        onChange={(e) => setRoundOff(e.target.checked)}
                                        size="small"
                                    />
                                }
                                label="Round Off"
                                sx={{ mt: 1 }}
                            />
                        </Grid>

                        <Grid item xs={1.5}>
                        </Grid>

                        {roundOff && (
                            <>
                                <Grid item xs={9}>
                                </Grid>
                                <Grid item xs={12} sm={6} md={3}>
                                    <Paper elevation={2} sx={{ p: 2, backgroundColor: '#F5F5F5', borderLeft: '5px solid pink' }}>
                                        <Typography variant="subtitle2" color="textSecondary">
                                            Round Off Total Price
                                        </Typography>
                                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                            $ {Math.round(finalTotalPrice).toFixed(2)}
                                        </Typography>
                                    </Paper>
                                </Grid>
                            </>
                        )}

                    </Grid>
                </Card>
                <Box sx={{ mt: 5, display: 'flex', justifyContent: 'end' }}>
                    <Button
                        type="submit"
                        variant="contained"
                        color={(productList.length === 0 && packetProductList.length === 0) ? 'secondary' : 'primary'}
                        disabled={(productList.length === 0 && packetProductList.length === 0) ? true : createLoading ? true : false}>
                        {createLoading ? <span className='loader'></span> : `Submit`}
                    </Button>
                    <Button
                        sx={{ ml: 3 }}
                        variant='outlined'
                        color='secondary'
                        onClick={() => {
                            reset();
                            setValue('customer', '');
                            setValue('company', '');
                            setProductList([]);
                            setSelectedProduct(null);
                            setPrice({ editPrice: '' });
                            setEditingProductId(null);
                            setScanNow(false);
                            setBarcodes([]);
                            setIsRefund(false);
                            setUseWallet(false);
                            setApplyTax(false);
                            setRoundOff(false);
                        }}
                    >
                        Reset
                    </Button>
                </Box>
            </form>
        </Box>
    );
};

export default CreateInvoice;