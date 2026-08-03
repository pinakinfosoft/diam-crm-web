/* eslint-disable react-hooks/exhaustive-deps */
import { useState, forwardRef, ForwardedRef, useEffect } from 'react'
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import Box, { BoxProps } from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Grid from '@mui/material/Grid'
import Select from '@mui/material/Select'
import InputAdornment from '@mui/material/InputAdornment'
import { styled, useTheme } from '@mui/material/styles'
import MenuItem from '@mui/material/MenuItem'
import CardContent from '@mui/material/CardContent'
import Icon from 'src/@core/components/icon'
import DatePicker from 'react-datepicker'
import themeConfig from 'src/configs/themeConfig'
import CustomTextField from 'src/@core/components/mui/invoice-text-field'
import { ADD_INVOICE, ADD_USER, COMPANY_LIST, COUNTRY_LIST, CUSTOMER_DROP_DOWN, GET_SINGLE_MASTER, STOCK_DROP_DOWN } from 'src/services/AdminServices'
import { DEFAULT_STATUS_CODE_SUCCESS } from 'src/AppConstants'
import toast from 'react-hot-toast'
import { Drawer } from '@mui/material'
import { useRouter } from 'next/router'
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import DatePickerWrapper from 'src/@core/styles/libs/react-datepicker'
import SelectField from "src/customComponents/select";
import InputControlField from 'src/customComponents/inputControlField'
import SelectControlField from 'src/customComponents/SelectControlledField'
import { Country } from 'country-state-city';
import DateControlFieldForm from 'src/customComponents/dateControlledField'
import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, FormControlLabel, Checkbox } from "@mui/material";
import { Autocomplete, TextField } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
interface PickerProps {
    label?: string
}

const CustomInput = forwardRef(({ ...props }: PickerProps, ref: ForwardedRef<HTMLElement>) => {
    return <CustomTextField fullWidth inputRef={ref} sx={{ width: { sm: '250px', xs: '170px' } }} {...props} />
})

const ManualMmeo = () => {

    //---- State ----//
    const [customerData, setCustomerData] = useState([])
    const [issueDate, setIssueDate] = useState<any>(new Date())
    const [selectedProduct, setSelectedProduct] = useState<any>(null);
    const [inputValue, setInputValue] = useState('');
    const [allStockData, setAllStockData] = useState<any[]>([]);
    const [productList, setProductList] = useState<any[]>([]);
    const [availableStockData, setAvailableStockData] = useState<any[]>([]);
    const [price, setPrice] = useState<any>({
        showPrice: '',
        editPrice: ''
    });
    const [editingProductId, setEditingProductId] = useState(null);
    const [editProductList, setEditProductList] = useState<any>();
    const [editPricingId, setEditPricingId] = useState(null);
    const [totalPrice, setTotalPrice] = useState<any>('');
    const [countryAllData, setCountryAllData] = useState<any>([])
    const [selectCountry, setSelectCountry] = useState<any>(0)
    const [selectBranch, setSelectBranch] = useState<any>(0)
    const [finalTotalPrice, setFinalTotalPrice] = useState(0);
    const [loading, setLoading] = useState(false)
    const [drawerAction, setDrawerAction] = useState(false)
    const [companyId, setCompanyId] = useState<any>()
    const [isRefund, setIsRefund] = useState(false)
    const [useWallet, setUseWallet] = useState(false)
    const [masterData, setMasterData] = useState([])
    const [memoId, setMemoId] = useState<any>()
    const [companyList, setCompanyList] = useState([])

    //---- Constant ----//
    const theme = useTheme()
    const route = useRouter()
    const Schema = yup.object().shape({
        customer: yup.string().required('Company is required'),
        name: yup.string().nullable(),
        countryCode: yup.string().nullable(),
        contactNo: yup.string().nullable().test(
            'valid-contactNo',
            'Contact number must be between 6 and 10 digits',
            (value) => !value || /^\d{6,10}$/.test(value)
        ),
        email: yup.string().nullable(),
        contact: yup.string().nullable(),
        salesperson: yup.string().nullable(),
        ship_via: yup.string().nullable(),
        tracking: yup.string().nullable(),
        report_date: yup.string().nullable(),
        cust_order: yup.string().nullable(),
        shippingCharge: yup.string().nullable(),
        discount: yup.string().nullable(),
        paid_amount: yup
            .number()
            .typeError("Paid amount must be a valid number")
            .required("Paid amount is required")
            .test("decimal-places", "Only up to 2 decimal places allowed", (value) => {
                if (!value) return true;
                const decimalPlaces = value.toString().split(".")[1]?.length || 0;

                return decimalPlaces <= 2;
            }),
        payment_due_date: yup.string().required('Payment due date is required').nullable(),
        payment_method: yup.string().required('Payment method is required'),
        transaction_detail: yup.string().nullable(),
    });
    const AddSchema = yup.object().shape({
        firstName: yup.string().required('First name is required'),
        emailAddress: yup.string()
            .required('Email Address is required')
            .matches(
                /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
                'Please enter a valid email'
            ),
        companyName: yup.string().required('Company name is required'),
        countryCodeData: yup.string().required('Country code is required'),
        contactNoData: yup.string()
            .required('Contact number is required')
            .matches(/^\d{6,10}$/, 'Contact number must be between 6 and 10 digits'),
    });
    const defaultValues: any = {
        customer: '',
        name: '',
        countryCode: '',
        contactNo: '',
        contact: '',
        salesperson: '',
        ship_via: '',
        tracking: '',
        report_date: '',
        cust_order: '',
        email: '',
        shippingCharge: '',
        discount: '',
        paid_amount: '',
        payment_due_date: '',
        payment_method: '',
        transaction_detail: ''
    };
    const {
        control,
        setValue,
        watch,
        reset: resetData,
        handleSubmit,
        formState: { errors }
    } = useForm({
        defaultValues,
        resolver: yupResolver(Schema)
    });
    const defaultValuesData: any = {
        firstName: '',
        emailAddress: '',
        countryCodeData: '',
        contactNoData: '',
        companyName: '',
    }
    const {
        control: datacontrol,
        setValue: setValueData,
        reset,
        watch: datawatch,
        handleSubmit: datahandleSubmit,
        formState: { errors: dataerrors }
    } = useForm({
        defaultValues: defaultValuesData,
        resolver: yupResolver(AddSchema)
    })
    const addNewUserOption = {
        id: 'add-new-user',
        name: 'Add New User',
        isAddNew: true,
    };
    const updatedCustomerData = [addNewUserOption, ...customerData];
    const customer = watch('customer')
    const userDetail: any = localStorage.getItem('userDetails')
    const userData = JSON.parse(userDetail)
    const CountryID = userData?.country_id
    const countries = Country.getAllCountries();
    const countryCode = countries.map((country: any, index: any) => {
        return {
            label: `${country.phonecode[0] === '+' ? country.phonecode : "+" + country.phonecode} ${country.name}`,
            value: `${country.phonecode[0] === '+' ? country.phonecode : "+" + country.phonecode} ${country.name}`,
            id: index + 1,
        }
    })
    const combinedTotalPrice = productList.reduce(
        (acc, product) => acc + product.rate * product.weight,
        0
    );
    const DiscountData = Number(watch("discount") || 0);
    const ShippingCHargeData = Number(watch("shippingCharge") || 0);
    const customerDataApi: any = customerData?.find((option: any) => option.user_id === companyId)
    const customerApi: any = customerData?.find((option: any) => option.id === customer)
    const contactData = watch('contact')
    const salespersonData = watch('salesperson')
    const shipViaData = watch('ship_via')
    const trackingData = watch('tracking')
    const reportdateData = watch('report_date')
    const custOrderData = watch('cust_order')
    const Header = styled(Box)<BoxProps>(({ theme }) => ({
        display: 'flex',
        alignItems: 'center',
        padding: theme.spacing(6),
        justifyContent: 'space-between'
    }))

    //---- Function ----//
    const addUser = async (data: any) => {
        setLoading(true)
        const countryCodeData = data?.countryCodeData.split(" ")[0];
        const formData = new FormData();
        const capitalizedCompanyName = data?.companyName?.charAt(0).toUpperCase() + data?.companyName?.slice(1);
        const payload: any = {
            phone_number: `${countryCodeData}-${data?.contactNoData}`,
            company_name: data?.companyName,
            email: data?.emailAddress,
            first_name: data?.firstName,
            verification: "admin_verified",
            password: capitalizedCompanyName + '@123',
            confirm_password: capitalizedCompanyName + '@123',
        };
        Object.entries(payload).forEach(([key, value]: any) => {
            if (value !== undefined && value !== null) {
                formData.append(key, value);
            }
        });
        try {
            const data = await ADD_USER(formData);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                toast.success(data?.message)
                setDrawerAction(false)
                setCompanyId(data?.data?.id)
            } else {
                toast.error(data?.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message)
        } finally {
            setLoading(false)
        }
    }

    const handleProductSelect = (event: any, newValue: any) => {
        setInputValue(newValue ? newValue.stock_id : '');
        setSelectedProduct(newValue);
        setPrice({ editPrice: newValue?.rate })
    };

    const getStockDropDownAPi = async (companyId: any) => {
        try {
            const data = await STOCK_DROP_DOWN(companyId);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                if (data?.data?.length > 0) {
                    setAllStockData(data?.data);
                } else {
                    setAllStockData([])
                }
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        }
    };

    const getMasterData = async () => {
        try {
            const data = await GET_SINGLE_MASTER('payment_method');
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                setMasterData(data?.data);
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        }
    };

    const handleEdit = (product: any) => {
        setEditProductList(product)
        setEditingProductId(product.stock_id);
        setPrice({ showPrice: product?.rate });
    };

    const handleEditData = (product: any) => {
        setEditPricingId(product.stock_id);
        setEditProductList(product)
        setTotalPrice((product?.rate * product?.weight)?.toFixed(2))
    };

    const handleCancelPrice = (e: any) => {
        setEditPricingId(null);
    };

    const handleSave = () => {
        if (productList?.length > 1) {
            if (selectedProduct?.company_id !== productList?.[0]?.company_id) {
                toast.error("Please select or change same company Stock");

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
        setProductList(prevList => prevList.filter(product => product.stock_id !== stock_id));
        setSelectedProduct(null);
        setPrice('');
        setInputValue('');
        setEditingProductId(null);
    };

    const onSubmit = async (data: any) => {

        const payload = {
            "company_id": selectBranch,
            "invoice_creation_type": "single",
            "customer_id": data?.customer,
            "contact": data?.contact,
            "salesperson": data?.salesperson,
            "ship_via": data?.ship_via,
            "report_date": data?.report_date,
            "cust_order": data?.cust_order,
            "tracking": data?.tracking,
            ...(data?.discount && { discount: data.discount }),
            ...(data?.shippingCharge && { shipping_charge: data.shippingCharge }),
            "paid_amount": data.paid_amount,
            "payment_due_date": data.payment_due_date,
            "payment_method_id": Number(data.payment_method),
            "transaction_detail": data.transaction_detail,
            "use_wallet": useWallet,
            "is_refund": isRefund ? 1 : 0,
            stock_list: productList?.map((t: any) => ({
                stock_id: t?.stock_id,
                rate: parseInt(t?.rate),
                quantity: t?.quantity,
                weight: t?.weight,
            }))
        }
        try {
            const data = await ADD_INVOICE(payload);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                setMemoId(data?.data)
                toast.success('Invoice Created')
                route.push('/invoice')
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        }
    };

    const onSubmitMemo = (data: any) => {
        addUser(data)
    }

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

    const getCountryList = async () => {
        try {
            const data = await COUNTRY_LIST()
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                setCountryAllData(data?.data)
            } else {
                toast.error(data?.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message)
        }
    }

    const handleEnterPrice = () => {
        const updatedProductList = productList.map((product) =>
            product.stock_id === editProductList.stock_id
                ? { ...product, rate: (totalPrice / product?.weight)?.toFixed(4) }
                : product
        );
        setProductList(updatedProductList);
        setEditPricingId(null);
    };

    const toggleAddDrawer = () => {
        setDrawerAction(!drawerAction)
    }

    const clearFormData = () => {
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

    const printHandle = () => {
        const Data: any = {
            userDetail: customerDataApi ? customerDataApi : customerApi,
            fieldData: {
                contactData: contactData,
                salespersonData: salespersonData,
                shipViaData: shipViaData,
                trackingData: trackingData,
                reportdateData: reportdateData,
                custOrderData: custOrderData,
            },
            stocks: productList,
            subtotal: combinedTotalPrice.toFixed(2),
            total: finalTotalPrice.toFixed(2),
            shippingCharge: ShippingCHargeData,
            discount: DiscountData,
        }
        localStorage.setItem('ManualInvoiceData', JSON.stringify(Data))
        if (selectCountry === '12') {
            window.open(`/invoice/manual-invoice-india`, "_blank");
        } else if (selectCountry === '3') {
            window.open(`/invoice/manual-invoice-usa`, "_blank");
        } else if (selectCountry === '33') {
            window.open(`/invoice/manual-invoice-quatar`, "_blank");
        } else {
            toast.error('Invoices are currently unavailable for this country.')
        }
    }

    const onPrint = () => {
        if (selectCountry === '12') {
            window.open(`/invoice/list?invoiceNumber=${memoId}`, "_blank");
        } else if (selectCountry === '3') {
            window.open(`/invoice/USA?invoiceNumber=${memoId}`, "_blank");
        } else if (selectCountry === '33') {
            window.open(`/invoice/qatar?invoiceNumber=${memoId}`, "_blank");
        } else {
            toast.error('Invoices are currently unavailable for this country.')
        }
    }

    const onReset = () => {
        reset()
        resetData()
        setSelectBranch(0)
        setProductList([])
        setValue('shippingCharge', '')
        setValue('discount', '')
        setValue('paid_amount', '')
        setValue('payment_due_date', '')
        setValue('payment_method', '')
        setValue('transaction_detail', '')
        setIsRefund(false)
        setUseWallet(false)
        localStorage.removeItem('ManualInvoiceData')
        setMemoId('')
    }

    //---- useEffect ----//

    useEffect(() => {
        if (selectCountry === '12') {
            setSelectBranch(3)
        } else if (selectCountry === '3') {
            setSelectBranch(16)
        } else if (selectCountry === '33') {
            setSelectBranch(18)
        } else {
            setSelectBranch(16)
        }
        setProductList([])
    }, [selectCountry])

    useEffect(() => {
        if (drawerAction === true) {
            setValueData('firstName', '')
            setValueData('emailAddress', '')
            setValueData('countryCodeData', '')
            setValueData('contactNoData', '')
            setValueData('companyName', '')
        }
    }, [drawerAction])

    useEffect(() => {
        if (customer === '') {
            setValue('name', '')
            setValue('countryCode', '')
            setValue('contactNo', '')
            setValue('email', '')
            setValue('contact', '')
            setValue('salesperson', '')
        }
    }, [customer])

    useEffect(() => {
        if (companyId) {
            const customerDataApi: any = customerData?.find((option: any) => option.id === companyId)
            setValue('customer', customerDataApi?.id)
        }
    }, [companyId])

    useEffect(() => {
        if (customerDataApi) {
            setValue('customer', customerDataApi?.id)
            setValue('contact', customerDataApi?.last_name !== null ? customerDataApi?.first_name + "" + customerDataApi?.last_name : customerDataApi?.first_name)
            setValue('salesperson', 'Mr. Om')
            setValue('name', customerDataApi?.company_name)
            const countryCode = customerDataApi?.phone_number.replace(/-\d+$/, '');
            const matchedCountry = countries.find(country =>
                country.phonecode[0] === '+'
                    ? country.phonecode === countryCode
                    : `+${country.phonecode}` === countryCode
            );
            const formattedCountryCode = matchedCountry
                ? `${matchedCountry.phonecode[0] === '+' ? matchedCountry.phonecode : '+' + matchedCountry.phonecode} ${matchedCountry.name}`
                : 'Country not found';
            setValue('countryCode', formattedCountryCode)
            const contactNo = customerDataApi?.phone_number.replace(/.*-/, '');
            setValue('contactNo', contactNo)
            setValue('email', customerDataApi?.email)
        }
    }, [customerDataApi])

    useEffect(() => {
        if (customerApi) {
            setValue('contact', customerApi?.last_name !== null ? customerApi?.first_name + "" + customerApi?.last_name : customerApi?.first_name)
            setValue('salesperson', 'Mr. Om')
            setValue('name', customerApi?.company_name)
            const countryCode = customerApi?.phone_number.replace(/-\d+$/, '');
            const matchedCountry = countries.find(country =>
                country.phonecode[0] === '+'
                    ? country.phonecode === countryCode
                    : `+${country.phonecode}` === countryCode
            );
            const formattedCountryCode = matchedCountry
                ? `${matchedCountry.phonecode[0] === '+' ? matchedCountry.phonecode : '+' + matchedCountry.phonecode} ${matchedCountry.name}`
                : 'Country not found';
            setValue('countryCode', formattedCountryCode)
            const contactNo = customerApi?.phone_number.replace(/.*-/, '');
            setValue('contactNo', contactNo)
            setValue('email', customerApi?.email)
        }
    }, [customerApi])

    useEffect(() => {
        getMasterData()
    }, []);

    useEffect(() => {
        getStockDropDownAPi(selectBranch)
    }, [selectBranch]);

    useEffect(() => {
        getCustomerDropDownApi()
    }, [companyId]);

    useEffect(() => {
        getCompanyDropDownApi()
    }, []);

    useEffect(() => {
        getCountryList()
    }, [])

    useEffect(() => {
        if (countryAllData.length > 0) {
            const selected = countryAllData.find((row: any) => row.name === 'IND');
            setSelectCountry(selected ? selected.id : "");
        }
    }, [countryAllData]);

    useEffect(() => {
        if (userData?.id_role !== "0" && CountryID) {
            setSelectCountry(CountryID)
        }
    }, [CountryID, userData])

    useEffect(() => {
        if (combinedTotalPrice < DiscountData) {
            toast.error("Discount amount should be less than total item price");
            setFinalTotalPrice(combinedTotalPrice);
        } else {
            const priceAfterDiscount = combinedTotalPrice - DiscountData;
            const finalValue = priceAfterDiscount + ShippingCHargeData;
            setFinalTotalPrice(finalValue);
        }
    }, [combinedTotalPrice, DiscountData, ShippingCHargeData]);

    useEffect(() => {
        if (allStockData.length > 0) {
            const filteredData = allStockData.filter((stock: any) =>
                !productList.some((product: any) => product.stock_id === stock.stock_id)
            );
            setAvailableStockData(filteredData);
        } else {
            setAvailableStockData([]);
        }
    }, [allStockData, productList]);

    return (
        <DatePickerWrapper sx={{ '& .react-datepicker-wrapper': { width: 'auto' } }}>
            <form onSubmit={handleSubmit(onSubmit)}>
                <Grid container spacing={6}>
                    <Grid item xl={9} md={8} xs={12}>
                        <Card>
                            <CardContent sx={{ p: [`${theme.spacing(6)} !important`, `${theme.spacing(10)} !important`] }}>
                                <Grid container>
                                    <Grid item xl={6} xs={12} sx={{ mb: { xl: 0, xs: 4 } }}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                            <Box sx={{ mb: 6, display: 'flex', alignItems: 'center' }}>
                                                {/* eslint-disable-next-line jsx-a11y/alt-text */}
                                                <img src='/images/SSI/ssi-logo.svg' height={50} width={50} />
                                                <Typography variant='h4' sx={{ ml: 2.5, fontWeight: 700, lineHeight: '24px' }}>
                                                    {themeConfig.templateName}
                                                </Typography>
                                            </Box>
                                            <div>
                                                {selectCountry === "12" ?
                                                    <>
                                                        <Typography sx={{ mb: 2, color: 'text.secondary' }}>M-24, Gujarat Hira Bourse, gems and jewellery park, ONGC Road, Icchapore, Surat – 394510, Gujarat
                                                        </Typography>
                                                        <Typography sx={{ mb: 2, color: 'text.secondary' }}><strong style={{ marginRight: "2px" }} >MOB: </strong> 1234567890</Typography>
                                                        <Typography sx={{ color: 'text.secondary' }}><strong style={{ marginRight: "2px" }} >Email: </strong>silverspecialistinc@gmail.com</Typography>
                                                    </>
                                                    : selectCountry === "3" ?
                                                        <>
                                                            <Typography sx={{ mb: 2, color: 'text.secondary' }}>1177, Avenue of the Americas, suite 5064, New York, NY-10023
                                                            </Typography>
                                                            <Typography sx={{ mb: 2, color: 'text.secondary' }}>
                                                                <strong>Office:</strong> +1(929)-465-5766  | <strong>Email:</strong> silverspecialistincusa@gmail.com
                                                            </Typography>
                                                            <Typography sx={{ color: 'text.secondary' }}>
                                                                <strong>Website:</strong> www.silverspecialistinc.com
                                                            </Typography>
                                                        </>
                                                        : selectCountry === "33" ?
                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', lineHeight: '0px' }}>
                                                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                                                    <div>
                                                                        <p style={{
                                                                            fontSize: '14px', lineHeight: '0.8', color: '#000'
                                                                        }}>أويم بارتكل دايموند اند جولري</p>
                                                                        <p style={{
                                                                            fontSize: '14px', lineHeight: '0.8', color: '#000'
                                                                        }}>مكتب 308، الطابق الثالث</p>
                                                                        <p style={{
                                                                            fontSize: '14px', lineHeight: '0.8', color: '#000'
                                                                        }}>مركز أعمال ريجيس شارع بنك الدوحة</p>
                                                                        <p style={{
                                                                            fontSize: '14px', lineHeight: '0.8', color: '#000'
                                                                        }}>ص.ب. ص.ب 50918، الدوحة - قطر </p>
                                                                        <p style={{
                                                                            fontSize: '14px', lineHeight: '0.8', color: '#000'
                                                                        }}>س.ت: 194699 </p>
                                                                    </div>
                                                                </div>
                                                            </div> : ''
                                                }
                                            </div>
                                        </Box>
                                    </Grid>
                                    <Grid item xl={6} xs={12}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: { xl: 'flex-end', xs: 'flex-start' } }}>
                                            <Box sx={{ mb: 3, display: 'flex', alignItems: 'center' }}>
                                                <Typography variant='h4' sx={{ mb: 2, width: '105px' }}>
                                                    Invoice
                                                </Typography>
                                            </Box>
                                            <Box sx={{ mb: 3, display: 'flex', alignItems: 'center' }}>
                                                <Typography sx={{ mr: 3, width: '100px', color: 'text.secondary' }}>Date Issued:</Typography>
                                                <DatePicker
                                                    id='issue-date'
                                                    selected={issueDate}
                                                    customInput={<CustomInput />}
                                                    disabled
                                                    onChange={() => { }}
                                                    dateFormat="dd-MM-yyyy"
                                                />
                                            </Box>
                                            <Box sx={{ mb: 3, display: 'flex', alignItems: 'center' }}>
                                                <Typography sx={{ mr: 3, width: '100px', color: 'text.secondary' }}
                                                >Select Country</Typography>
                                                <Select
                                                    fullWidth
                                                    labelId="demo-simple-select-label"
                                                    id="demo-simple-select"
                                                    size="small"
                                                    sx={{ width: { sm: '250px', xs: '170px' } }}
                                                    value={selectCountry}
                                                    disabled={userData?.id_role !== "0"}
                                                    onChange={(e: any) => setSelectCountry(e?.target?.value)}
                                                >
                                                    {countryAllData?.map((t: any) => (
                                                        <MenuItem key={t?.id} value={t?.id}>
                                                            {t?.name}
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                            </Box>
                                            {/* {userRole?.roleId == 0 && (
                                                <Box sx={{ mb: 3, display: 'flex', alignItems: 'center' }}>
                                                    <Typography sx={{ mr: 3, my: 3, width: '100px', color: 'text.secondary' }}>
                                                        Select Branch
                                                    </Typography>
                                                    <Select
                                                        fullWidth
                                                        labelId="demo-simple-select-label"
                                                        id="demo-simple-select"
                                                        size="small"
                                                        sx={{ width: { sm: '250px', xs: '170px' } }}
                                                        value={selectBranch}
                                                        onChange={(e: any) => setSelectBranch(e?.target?.value)}
                                                    >
                                                        {companyList?.map((t: any) => (
                                                            <MenuItem key={t?.id} value={t?.id}>
                                                                {t?.name}
                                                            </MenuItem>
                                                        ))}
                                                    </Select>
                                                </Box>
                                            )} */}
                                        </Box>
                                    </Grid>
                                </Grid>
                            </CardContent>
                            <Divider sx={{ color: "lightgray" }} />
                            <CardContent sx={{ p: [`${theme.spacing(6)} !important`, `${theme.spacing(10)} !important`] }}>
                                <Typography variant='h6' sx={{ mb: 6 }}>
                                    Consigned To /  Ship To:-
                                </Typography>
                                <Grid container columnSpacing={10}>
                                    <Grid item xs={12} sm={12} sx={{ mb: { lg: 0, xs: 4 } }}>
                                        <Grid container columnSpacing={10}>
                                            <Grid item xs={12} sm={6} >
                                                <SelectField
                                                    fullWidth
                                                    size="small"
                                                    inputLabel="Customer"
                                                    label="Customer"
                                                    name="customer"
                                                    control={control}
                                                    Options={updatedCustomerData}
                                                    errors={errors}
                                                    onAddNewUser={toggleAddDrawer}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={6} >
                                                <InputControlField checkEValidation={false} label="Comapny Name" maxLength={6} errors={errors} fieldName="name" control={control} disabled={customer} />
                                            </Grid>
                                            <Grid item xs={12} sm={6} >
                                                <Grid container item xs={12} spacing={2} sm={12}>
                                                    <Grid item xs={12} sm={4}>
                                                        <SelectControlField
                                                            label="Code"
                                                            fieldName="countryCode"
                                                            control={control}
                                                            errors={errors}
                                                            disabled={customer}
                                                            options={countryCode}
                                                        />
                                                    </Grid>
                                                    <Grid item xs={12} sm={8}>
                                                        <InputControlField
                                                            label="Contact No"
                                                            errors={errors}
                                                            fieldName="contactNo"
                                                            control={control}
                                                            disabled={customer}
                                                        />
                                                    </Grid>
                                                </Grid>
                                            </Grid>
                                            <Grid item xs={12} sm={6} >
                                                <InputControlField checkEValidation={false} label="Email" maxLength={6} errors={errors} fieldName="email" control={control} disabled={customer} />
                                            </Grid>
                                        </Grid>
                                    </Grid>
                                </Grid>
                            </CardContent>
                            <Divider sx={{ color: "lightgray" }} />
                            <CardContent sx={{ p: [`${theme.spacing(6)} !important`, `${theme.spacing(10)} !important`] }}>
                                <Grid container columnSpacing={10}>
                                    <Grid item xs={4}>
                                        <InputControlField checkEValidation={false} label='Contact Person' errors={errors} fieldName='contact' control={control} />
                                    </Grid>
                                    <Grid item xs={4}>
                                        <InputControlField checkEValidation={false} label='Sales Person' errors={errors} fieldName='salesperson' control={control} />
                                    </Grid>
                                    <Grid item xs={4}>
                                        <InputControlField checkEValidation={false} label='Ship Via' errors={errors} fieldName='ship_via' control={control} />
                                    </Grid>
                                    <Grid item xs={4}>
                                        <DateControlFieldForm label='Report Date' errors={errors} fieldName='report_date' control={control} />
                                    </Grid>
                                    <Grid item xs={4}>
                                        <InputControlField checkEValidation={false} label='Customer Order' errors={errors} fieldName='cust_order' control={control} />
                                    </Grid>
                                    <Grid item xs={4}>
                                        <InputControlField checkEValidation={false} label='Tracking' errors={errors} fieldName='tracking' control={control} />
                                    </Grid>
                                </Grid>
                            </CardContent>
                            <Divider sx={{ color: "lightgray" }} />
                            <CardContent sx={{ p: [`${theme.spacing(6)} !important`, `${theme.spacing(10)} !important`] }}>
                                <Typography sx={{ fontSize: '18px', mb: 4 }}>Select Stock</Typography>
                                <Box sx={{ p: 4, border: '2px solid #efefef', borderRadius: 2 }}>
                                    <Box
                                        component="div"
                                        sx={{
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            gap: 2,
                                            borderRadius: 2,
                                        }}
                                    >
                                        <Box
                                            flex={1}
                                            minWidth={{ xs: '30%' }}
                                        >
                                            <Autocomplete
                                                value={selectedProduct}
                                                onChange={handleProductSelect}
                                                inputValue={inputValue}
                                                onInputChange={(event, newInputValue) => setInputValue(newInputValue)}
                                                options={availableStockData}
                                                getOptionLabel={(option) => option.stock_id}
                                                size="small"
                                                disableClearable
                                                renderInput={(params) => (
                                                    <TextField {...params} label="Stock" size="small" variant="outlined" />
                                                )}
                                            />
                                        </Box>
                                        <Box
                                            flex={1}
                                            minWidth={{ xs: '30%' }}
                                        >
                                            <TextField
                                                fullWidth
                                                label="Status"
                                                size="small"
                                                disabled
                                                value={selectedProduct?.status || ''}
                                                InputLabelProps={{ shrink: selectedProduct !== null }}
                                                variant="outlined"
                                            />
                                        </Box>
                                        <Box
                                            flex={1}
                                            minWidth={{ xs: '30%' }}
                                        >
                                            <TextField
                                                fullWidth
                                                label="Price"
                                                size="small"
                                                type="number"
                                                disabled={!selectedProduct}
                                                value={price.editPrice}
                                                onChange={(e) => setPrice({ ...price, editPrice: e.target.value })}
                                                InputLabelProps={{ shrink: selectedProduct !== null }}
                                                variant="outlined"
                                            />
                                        </Box>
                                        <Box
                                            flex={1}
                                            minWidth={{ xs: '5%' }}
                                            display="flex"
                                            alignItems="center"
                                            justifyContent={{ xs: 'flex-start', sm: 'flex-end' }}
                                        >
                                            <Button
                                                sx={{
                                                    py: 2
                                                }}
                                                variant="contained"
                                                color={!selectedProduct || price?.editPrice === '' ? 'secondary' : 'primary'}
                                                onClick={handleSave}
                                                disabled={!selectedProduct || price?.editPrice === ''}
                                                fullWidth
                                            >
                                                Save
                                            </Button>
                                        </Box>
                                    </Box>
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
                                                                <TableCell><strong>Status</strong></TableCell>
                                                                <TableCell><strong>Price</strong></TableCell>
                                                                <TableCell><strong>Price Per Carat</strong></TableCell>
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
                                                                    <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{product.status}</TableCell>
                                                                    <TableCell sx={{ width: '150px', fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                                        {editingProductId === product.stock_id ? (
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
                                                                        ) : (
                                                                            <strong>{product.rate}</strong>
                                                                        )}
                                                                    </TableCell>
                                                                    <TableCell align="center" sx={{ width: '210px', fontSize: '14px', whiteSpace: 'nowrap' }}>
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
                                                                                        sx={{ width: '80px', mr: 2 }}
                                                                                        InputLabelProps={{ shrink: totalPrice === '' ? false : true }}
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
                                                                                        onClick={() => handleCancelPrice(product)}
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
                                                                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                                                        <IconButton onClick={() => handleEdit(product)} color="primary">
                                                                            <EditIcon />
                                                                        </IconButton>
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
                                                        </TableBody>
                                                    </Table>
                                                </TableContainer>
                                            </Box>
                                        </>
                                    )}
                                </Box>
                            </CardContent>
                            <Divider sx={{ color: "lightgray" }} />
                            <CardContent sx={{ p: [`${theme.spacing(6)} !important`, `${theme.spacing(10)} !important`] }}>
                                {productList.length > 0 && (
                                    <Grid container spacing={3}>
                                        <Grid item xs={4}>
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
                                        <Grid item xs={4}>
                                            <DateControlFieldForm
                                                label='Payment Due Date'
                                                errors={errors}
                                                fieldName='payment_due_date'
                                                control={control}
                                            />
                                        </Grid>
                                        <Grid item xs={4} sx={{ display: 'flex', alignItems: 'center' }}>
                                            {customerApi?.wallet_balance && (
                                                <FormControlLabel
                                                    control={
                                                        <Checkbox
                                                            checked={useWallet}
                                                            onChange={(e) => setUseWallet(e.target.checked)}
                                                            size="small"
                                                        />
                                                    }
                                                    label={`Use Wallet (Balance: $${customerApi?.wallet_balance})`}
                                                    sx={{ mt: 1 }}
                                                />
                                            )}
                                        </Grid>
                                        <Grid item xs={4}>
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
                                        <Grid item xs={4}>
                                            <InputControlField
                                                checkEValidation={false}
                                                label='Transaction Detail'
                                                errors={errors}
                                                fieldName='transaction_detail'
                                                control={control}
                                            />
                                        </Grid>
                                        <Grid item xs={4} sx={{ display: 'flex', alignItems: 'center' }}>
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
                                        </Grid>
                                    </Grid>
                                )}
                                <Grid container >
                                    <Grid item xs={7} />
                                    <Grid item xs={5} >
                                        <Paper elevation={2} sx={{
                                            p: 2, mb: 4, backgroundColor: '#F5F5F5', borderLeft: '5px solid pink',
                                            display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                                        }}>
                                            <Typography variant="subtitle1" color="textSecondary">
                                                Combined Total Item Price
                                            </Typography>
                                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                                $ {combinedTotalPrice.toFixed(2)}
                                            </Typography>
                                        </Paper>
                                        <InputControlField
                                            InputProps={{
                                                startAdornment: <InputAdornment position='start'>$</InputAdornment>
                                            }}
                                            label='Shipping Charge' type="number" errors={errors} fieldName='shippingCharge' control={control} />
                                        <InputControlField
                                            InputProps={{
                                                startAdornment: <InputAdornment position='start'>$</InputAdornment>
                                            }}
                                            label='Discount' type="number" errors={errors} fieldName='discount' control={control} />
                                    </Grid>
                                    <Grid item xs={7} />
                                    <Grid item xs={5} >
                                        <Divider sx={{ mb: 4, color: 'lightgray' }} />
                                        <Paper elevation={2} sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F5F5F5', borderLeft: '5px solid pink' }}>
                                            <Typography variant="subtitle1" color="textSecondary">
                                                Total Price
                                            </Typography>
                                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                                $ {finalTotalPrice.toFixed(2)}
                                            </Typography>
                                        </Paper>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xl={3} md={4} xs={12}
                        sx={{
                            position: 'sticky',
                            top: 60,
                            alignSelf: 'flex-start',
                            height: 'fit-content',
                        }}>
                        <Grid container spacing={6}>
                            <Grid item xs={12}>
                                <Card>
                                    <CardContent>
                                        {memoId ?
                                            <>
                                                <Button
                                                    fullWidth
                                                    variant='contained'
                                                    sx={{ mb: 2 }}
                                                    color='secondary'
                                                    onClick={onPrint}
                                                >
                                                    <Icon icon="tabler:printer" style={{ fontSize: '20px', marginRight: 8 }} />
                                                    Print
                                                </Button>

                                                <Button
                                                    fullWidth
                                                    variant="outlined"
                                                    color="error"
                                                    onClick={onReset}
                                                >
                                                    <Icon icon="tabler:refresh" style={{ fontSize: 20, marginRight: 8 }} />
                                                    Reset
                                                </Button>
                                            </>
                                            :
                                            <>
                                                <Button
                                                    fullWidth
                                                    variant='contained'
                                                    sx={{ mb: 2 }}
                                                    color='secondary'
                                                    onClick={printHandle}
                                                >
                                                    <Icon icon="tabler:printer" style={{ fontSize: '20px', marginRight: 8 }} />
                                                    Preview
                                                </Button>
                                                <Button fullWidth
                                                    type='submit'
                                                    color='secondary'>
                                                    Save
                                                </Button>
                                            </>
                                        }
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>
                    </Grid>
                </Grid>
            </form>
            <Drawer
                open={drawerAction}
                anchor='right'
                variant='temporary'
                onClose={toggleAddDrawer}
                ModalProps={{ keepMounted: true }}
                sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 500 } } }}
            >
                <Header>
                    <Typography variant='h6'>Add Company</Typography>
                    <IconButton
                        size='small'
                        onClick={() => {
                            toggleAddDrawer()
                            clearFormData()
                        }}
                        sx={{ borderRadius: 1, color: 'text.primary', backgroundColor: 'action.selected' }}
                    >
                        <Icon icon='tabler:x' fontSize='1.125rem' />
                    </IconButton>
                </Header>
                <Divider />
                <Box sx={{ p: theme => theme.spacing(6, 6, 6) }}>
                    <form onSubmit={datahandleSubmit(onSubmitMemo)}>
                        <InputControlField checkEValidation={false} label="Company Name *" maxLength={60} errors={dataerrors} fieldName="companyName" control={datacontrol} />
                        <InputControlField checkEValidation={false} label="Contact Person *" maxLength={60} errors={dataerrors} fieldName="firstName" control={datacontrol} />
                        <InputControlField checkEValidation={false} label="Email *" maxLength={60} errors={dataerrors} fieldName="emailAddress" control={datacontrol} />
                        <Grid container item xs={12} spacing={2} >
                            <Grid item xs={12} sm={4}>
                                <SelectControlField
                                    label="Code *"
                                    fieldName="countryCodeData"
                                    control={datacontrol}
                                    errors={dataerrors}
                                    options={countryCode}
                                />
                            </Grid>
                            <Grid item xs={12} sm={8}>
                                <InputControlField
                                    label="Contact No *"
                                    errors={dataerrors}
                                    fieldName="contactNoData"
                                    control={datacontrol}
                                />
                            </Grid>
                        </Grid>
                        <Box sx={{ mt: 5, display: 'flex', justifyContent: 'end' }}>
                            <Button variant='contained' color="primary" type='submit' disabled={loading}>
                                {!loading ? 'SUBMIT' : <span className='loader'></span>}
                            </Button>
                            <Button
                                sx={{ ml: 3 }}
                                variant='outlined'
                                color='secondary'
                                onClick={() => {
                                    reset()
                                }}
                            >
                                Cancel
                            </Button>
                        </Box>
                    </form>
                </Box>
            </Drawer>
        </DatePickerWrapper >
    )
}

export default ManualMmeo