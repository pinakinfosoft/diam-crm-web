/* eslint-disable react-hooks/exhaustive-deps */
import { Box, Button, Card, CardContent, CardHeader, Typography, IconButton, DialogActions, Dialog, DialogTitle, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Stack, Chip } from "@mui/material";
import { Autocomplete, TextField } from '@mui/material';
import { useEffect, useRef, useState } from "react";
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { COMPANY_LIST, CUSTOMER_DROP_DOWN, PACKET_DETAIL, PACKET_DROP_DOWN } from "src/services/AdminServices";
import toast, { LoaderIcon } from "react-hot-toast";
import { DEFAULT_STATUS_CODE_SUCCESS } from "src/AppConstants";
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { localStorageUtils } from "src/utils/localStorageUtils";
import Icon from 'src/@core/components/icon'
import { useForm } from "react-hook-form";

const Schema = yup.object().shape({
    company: yup.string().required('Branch is required'),
    customer: yup.string().required('Company is required'),
    contact: yup.string().nullable(),
    salesperson: yup.string().nullable(),
    ship_via: yup.string().nullable(),
    report_date: yup.string().nullable(),
    cust_order: yup.string().nullable(),
    tracking: yup.string().nullable(),
    discount: yup.string().nullable(),
    shippingCharge: yup.string().nullable(),
    paid_amount: yup
        .number()
        .typeError("Paid amount must be a valid number")
        .required("Paid amount is required")
        .test("decimal-places", "Only up to 2 decimal places allowed", (value) => {
            if (value === null || value === undefined) return false;

            return /^\d+(\.\d{1,2})?$/.test(value.toString());
        }),
    payment_due_date: yup
        .string()
        .transform((value) => (value && value.trim() === "" ? null : value))
        .nullable()
        .required("Payment due date is required"),
    payment_method: yup
        .number()
        .transform((value, originalValue) =>
            String(originalValue).trim() === "" ? null : value
        )
        .nullable()
        .required("Payment method is required"),
    transaction_detail: yup.string().nullable(),
});

const AdminSchema = yup.object().shape({
    company: yup.string(),
    customer: yup.string().required('Company is required')
});

const defaultValues = {
    company: '',
    customer: '',
    contact: '',
    salesperson: '',
    ship_via: '',
    report_date: '',
    cust_order: '',
    tracking: '',
    discount: '',
    shippingCharge: '',
    paid_amount: '',
    payment_due_date: '',
    payment_method: '',
    transaction_detail: ''
};

interface CreateInvoicePacketProps {
    Company: string;
    onPacketDataChange?: (packetList: any[], packetSubTotal: number) => void;
}

const CreateInvoicePacket: React.FC<CreateInvoicePacketProps> = ({ Company, onPacketDataChange }) => {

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
    const [quantity, setQuantity] = useState<any>({
        showQuantity: '',
        editQuantity: ''
    });
    const [weight, setWeight] = useState<any>({
        showWeight: '',
        editWeight: ''
    });
    const [editingProductId, setEditingProductId] = useState(null);
    const [companyList, setCompanyList] = useState([]);
    const [customerData, setCustomerData] = useState([]);
    const [showModelDelete, setShowModelDelete] = useState(false);
    const [scanNow, setScanNow] = useState<boolean>(false);
    const [barcodes, setBarcodes] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [editPricingId, setEditPricingId] = useState(null);
    const [totalPrice, setTotalPrice] = useState<any>('');

    // ********* Refs  ********* //
    const bufferRef = useRef<string>("");
    const lastProcessedId = useRef<string[]>([]);

    // ********* const  ********* //
    const userRole = localStorageUtils.getUserRole();
    const {
        setValue,
        watch,
    } = useForm<any>({
        defaultValues,
        resolver: yupResolver(userRole?.roleId == 0 ? Schema : AdminSchema)
    });
    const customer = watch("customer");
    const customerDataApi: any = customerData?.find((option: any) => option.id === customer);
    const companyData: any = companyList?.find((option: any) => option.id === Company);
    const combinedTotalPrice = productList.reduce(
        (acc, product) => acc + product.price_per_carat * product.memo_weight,
        0
    );

    // ********* Functions  ********* //
    const getStockDropDownAPi = async (companyId: any) => {
        if (companyId !== undefined) {
            try {
                const data = await PACKET_DROP_DOWN(companyId, 1);
                if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                    const result = data?.data?.filter((t: any) => !productList?.some((d: any) => d?.id === t?.id) && t?.available_status_per > 0 && t?.status !== 'sold');
                    setAllStockData(result);
                } else {
                    toast.error(data?.message);
                }
            } catch (e: any) {
                toast.error(e?.data?.message);
            }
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
        setInputValue(newValue ? newValue.packet_id : '');
        const updatedValue = {
            ...newValue,
            memo_quantity: "0",
            memo_weight: "0"
        };
        setSelectedProduct(updatedValue);
        setPrice({ editPrice: newValue?.price_per_carat })
        setQuantity({ editQuantity: updatedValue?.memo_quantity })
        setWeight({ editWeight: updatedValue?.memo_weight })
    };

    const handleSave = () => {
        if (productList?.length > 1) {
            if (selectedProduct?.company_id !== productList?.[0]?.company_id) {
                toast.error("Please scan or change same Branch Stock");

                return;
            }
        }
        if (selectedProduct) {
            const enteredweight = parseFloat(weight.editWeight);
            const totalAvailableWeight = parseFloat(selectedProduct.total_available_weight);
            if (!enteredweight || enteredweight <= 0) {
                toast.error("Invoice weight must be greater than 0");

                return;
            }
            if (enteredweight > totalAvailableWeight) {
                toast.error("Invoice weight cannot be greater than Total available weight");

                return;
            }
            const enteredQuantity = parseFloat(quantity.editQuantity);
            const totalAvailableQuantity = parseFloat(selectedProduct.total_available_quantity);
            if (enteredQuantity > totalAvailableQuantity) {
                toast.error("Invoice quantity cannot be greater than Total available quantity");

                return;
            }
            if (productList.some((product: any) => product.packet_id === selectedProduct.packet_id)) {
                setProductList(productList.map(product =>
                    product.packet_id === selectedProduct.packet_id
                        ? { ...product, price_per_carat: price.editPrice, memo_quantity: quantity.editQuantity, memo_weight: weight.editWeight }
                        : product
                ));
            } else {
                setProductList([...productList, { ...selectedProduct, price_per_carat: price.editPrice, memo_quantity: quantity.editQuantity, memo_weight: weight.editWeight }]);
            }
            setSelectedProduct(null);
            setPrice({ editPrice: '' });
            setQuantity({ editQuantity: '' });
            setWeight({ editWeight: '' });
            setInputValue('');
            setEditingProductId(null);
        }
    };

    const handleDelete = (packet_id: any) => {
        setBarcodes((prevBarcodes) => {
            const updatedBarcodes = prevBarcodes.filter(barcode => !barcode.startsWith(packet_id));
            const removedBarcodes = prevBarcodes.filter(barcode => barcode.startsWith(packet_id));
            const removedIds = removedBarcodes.map(barcode => barcode.split('-').pop());
            lastProcessedId.current = lastProcessedId.current.filter(id => !removedIds.includes(id));

            return updatedBarcodes;
        });
        setProductList(prevList => prevList.filter(product => product.packet_id !== packet_id));
        setSelectedProduct(null);
        setPrice('');
        setQuantity('');
        setWeight('');
        setInputValue('');
        setEditingProductId(null);
        lastProcessedId.current = lastProcessedId.current.filter(id => !id.includes(packet_id));
    };

    const scanFunction = () => {
        setScanNow(true)
        setShowModelDelete(false)
        setSelectedProduct(null);
        setPrice({
            showPrice: '',
            editPrice: ''
        })
        setWeight({
            showWeight: '',
            editWeight: ''
        })
        setQuantity({
            showQuantity: '',
            editQuantity: ''
        })
        setValue('company', '');
    }

    const scanFunctionWithStock = () => {
        setScanNow(true)
        setShowModelDelete(false)
        setSelectedProduct(null);
        setPrice({
            showPrice: '',
            editPrice: ''
        })
        setWeight({
            showWeight: '',
            editWeight: ''
        })
        setQuantity({
            showQuantity: '',
            editQuantity: ''
        })
    }

    const scanFunctionDelete = () => {
        setProductList([])
        setScanNow(true)
        setShowModelDelete(false)
        setSelectedProduct(null);
        setPrice({
            showPrice: '',
            editPrice: ''
        })
        setWeight({
            showWeight: '',
            editWeight: ''
        })
        setQuantity({
            showQuantity: '',
            editQuantity: ''
        })
        setValue('company', '');
    };

    const handleEdit = (product: any) => {
        setEditProductList(product);
        setEditingProductId(product.packet_id);
        setPrice({ showPrice: product?.price_per_carat });
        setWeight({ showWeight: product.memo_weight });
        setQuantity({ showQuantity: product.memo_quantity });
    };

    const handleEnter = (e: any) => {
        if ('key' in e && e.key !== 'Enter') return;
        {
            const productToEdit = productList.find(
                (product) => product.packet_id === editProductList.packet_id
            );
            if (!productToEdit) return;
            const enteredWeight = parseFloat(weight.showWeight);
            const totalAvailableWeight = parseFloat(productToEdit.total_available_weight);
            if (!enteredWeight || enteredWeight <= 0) {
                toast.error("Invoice weight must be greater than 0");

                return;
            }
            if (enteredWeight > totalAvailableWeight) {
                toast.error("Invoice weight cannot be greater than Total available weight");

                return;
            }
            const enteredQuantity = parseFloat(quantity.showQuantity);
            const totalAvailableQuantity = parseFloat(productToEdit.total_available_quantity);
            if (enteredQuantity > totalAvailableQuantity) {
                toast.error("Invoice quantity cannot be greater than Total available quantity");

                return;
            }
            const updatedProductList = productList.map((product) =>
                product.packet_id === editProductList.packet_id
                    ? {
                        ...product,
                        price_per_carat: price.showPrice,
                        memo_quantity: quantity.showQuantity,
                        memo_weight: weight.showWeight,
                    }
                    : product
            );
            setProductList(updatedProductList);
            setEditingProductId(null);
            setInputValue('');
        }
    };

    const getStockData = async (decodedId: string) => {
        setLoading(true);
        try {
            const data = await PACKET_DETAIL(decodedId);
            if (data?.code === 200 || data?.code === '200') {
                if (data?.data?.status === 'sold') {
                    toast.error('You cannot add sold stock to Invoice');

                    return;
                }
                setProductList((prev) => {
                    const updatedStock = Array.isArray(prev) ? prev : [];
                    const newCompanyId: any = data?.data?.company_id ? Number(data?.data?.company_id) : -1;
                    if (updatedStock.some((product) => product.id === data?.data?.id)) {
                        toast.error("Duplicate scan detected! Try scanning a different stock.");

                        return prev;
                    }
                    if (updatedStock.some((product) => Number(product.company_id) !== newCompanyId)) {
                        toast.error("Please scan stock from the same Branch.");

                        return prev;
                    }
                    const extraData = {
                        ...data?.data,
                        memo_quantity: data?.data?.total_available_quantity,
                        memo_weight: data?.data?.total_available_weight,
                    };
                    const newProductList = [...updatedStock, extraData];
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

    const handleEnterPrice = () => {
        const updatedProductList = productList.map((product) =>
            product.packet_id === editProductList.packet_id
                ? { ...product, price_per_carat: (totalPrice / product?.memo_weight)?.toFixed(4), }
                : product
        );
        setProductList(updatedProductList);
        setEditPricingId(null);
    };

    const handleCancelPrice = () => {
        setEditPricingId(null);
    };

    const handleEditData = (product: any) => {
        setEditPricingId(product.packet_id);
        setEditProductList(product);
        setTotalPrice((product?.price_per_carat * product?.memo_weight)?.toFixed(2));
    };

    // ********* useEffect  ********* //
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
        getCompanyDropDownApi();
        getCustomerDropDownApi();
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
    }, [customer])

    useEffect(() => {
        if (!Company) {
            setValue('salesperson', '');
        }
    }, [Company])

    useEffect(() => {
        if (userRole?.roleId == 0 && Company !== "") {
            getStockDropDownAPi(Company)
        } else if (userRole?.roleId != 0 && Company === "") {
            getStockDropDownAPi('')
        }
    }, [productList, Company]);

    useEffect(() => {
        if (onPacketDataChange) {
            onPacketDataChange(productList, combinedTotalPrice);
        }
    }, [productList, combinedTotalPrice]);

    return (
        <Box>
            <Card>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <CardHeader title='Packet Stocks' />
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
                        </Box>
                    }
                </Box>
                <CardContent>
                    <Typography sx={{ mt: 4, fontSize: '18px' }}>Select Stock</Typography>
                    <Paper elevation={2} sx={{ p: 3, mb: 4, mt: 2, borderRadius: 2, background: "#fafbfc" }}>
                        <Box display="flex" flexWrap="wrap" gap={4}>
                            <Box flex={1} minWidth={260}>
                                <Autocomplete
                                    value={selectedProduct}
                                    onChange={handleProductSelect}
                                    inputValue={inputValue}
                                    onInputChange={(event, newInputValue) => setInputValue(newInputValue)}
                                    options={allStockData}
                                    getOptionLabel={(option) => option.packet_id}
                                    size="small"
                                    disableClearable
                                    disabled={scanNow}
                                    renderInput={(params) => <TextField {...params} label="Stock" size="small" />}
                                    sx={{ mb: 2 }}
                                />
                                <Stack spacing={1.5}>
                                    <Typography variant="body2" color="text.secondary">
                                        Status:
                                        <Box component="span" fontWeight={700} pl={2}>
                                            {selectedProduct?.status || '-'}
                                        </Box>
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Total Weight:
                                        <Box component="span" fontWeight={700} pl={2}>
                                            {selectedProduct?.weight || '-'}
                                        </Box>
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Total Available Weight:
                                        <Box component="span" fontWeight={700} pl={2}>
                                            {selectedProduct?.total_available_weight || '-'}
                                        </Box>
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Quantity:
                                        <Box component="span" fontWeight={700} pl={2}>
                                            {selectedProduct?.quantity || '-'}
                                        </Box>
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Total Available Quantity:
                                        <Box component="span" fontWeight={700} pl={2}>
                                            {selectedProduct?.total_available_quantity || '-'}
                                        </Box>
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Cost Per Carat:
                                        <Box component="span" fontWeight={700} pl={2}>
                                            {selectedProduct?.cost_per_carat || '-'}
                                        </Box>
                                    </Typography>
                                </Stack>
                                <Box sx={{
                                    display: 'flex',
                                    gap: 2,
                                    alignItems: 'center',
                                    mt: 2,
                                    p: 2,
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
                                        const stockPrice = Number(price.editPrice) * Number(weight.editWeight) || 0;
                                        const costPerCarat = Number(selectedProduct?.cost_per_carat) * Number(weight.editWeight) || 0;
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
                            </Box>
                            <Box flex={1} minWidth={260} display="flex" flexDirection="column" gap={2}>
                                <TextField
                                    fullWidth
                                    label="Price"
                                    size="small"
                                    type="number"
                                    disabled={!selectedProduct || scanNow}
                                    value={price.editPrice}
                                    onChange={(e) => setPrice({ ...price, editPrice: e.target.value })}
                                    InputLabelProps={{ shrink: selectedProduct !== null }}
                                />
                                <Box sx={{
                                    py: 2
                                }}>
                                    <TextField
                                        fullWidth
                                        label="On Inovice Diamond Weight"
                                        size="small"
                                        type="number"
                                        disabled={!selectedProduct || scanNow}
                                        value={weight.editWeight}
                                        onChange={(e) => setWeight({ ...weight, editWeight: e.target.value })}
                                        InputLabelProps={{ shrink: selectedProduct !== null }}
                                    />
                                </Box>
                                <TextField
                                    fullWidth
                                    label="On Inovice Diamond Quantity"
                                    size="small"
                                    type="number"
                                    disabled={!selectedProduct || scanNow}
                                    value={quantity.editQuantity}
                                    onChange={(e) => setQuantity({ ...quantity, editQuantity: e.target.value })}
                                    InputLabelProps={{ shrink: selectedProduct !== null }}
                                />
                                <Button
                                    variant="contained"
                                    color={!selectedProduct || price?.editPrice === '' ? 'secondary' : 'primary'}
                                    onClick={handleSave}
                                    disabled={!selectedProduct || price?.editPrice === ''}
                                    sx={{ mt: 1, alignSelf: "flex-start", minWidth: 120 }}
                                >
                                    Save
                                </Button>
                            </Box>
                        </Box>
                    </Paper>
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
                        : ''
                    }
                    {productList.length > 0 && (
                        <>
                            <Box sx={{ width: '100%', overflowX: 'auto' }}>
                                <TableContainer component={Paper} sx={{ mt: 6, border: '1px solid #e0e0e0', minWidth: '1000px' }}>
                                    <Table>
                                        <TableHead>
                                            <TableRow sx={{ background: '#FFF1F7' }}>
                                                <TableCell><strong>Packet ID</strong></TableCell>
                                                <TableCell><strong>Shape</strong></TableCell>
                                                <TableCell><strong>Fancy Color</strong></TableCell>
                                                <TableCell><strong>Total Quantity</strong></TableCell>
                                                <TableCell><strong>Remain Quantity</strong></TableCell>
                                                <TableCell><strong>Invoice Diamond Quantity</strong></TableCell>
                                                <TableCell><strong>Initial Weight</strong></TableCell>
                                                <TableCell><strong>Remain Weight</strong></TableCell>
                                                <TableCell><strong>Invoice Diamond Weight</strong></TableCell>
                                                <TableCell><strong>Price Per Carat</strong></TableCell>
                                                <TableCell><strong>Cost Per Carat</strong></TableCell>
                                                <TableCell><strong>Total Price</strong></TableCell>
                                                <TableCell><strong>Profit / Loss</strong></TableCell>
                                                <TableCell><strong>Actions</strong></TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {productList.map((product) => (
                                                <TableRow key={product.packet_id}>
                                                    <TableCell
                                                        sx={{
                                                            fontSize: '14px',
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            maxWidth: '120px',
                                                        }}
                                                    >
                                                        {product.packet_id}
                                                    </TableCell>
                                                    <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{product.shape_name}</TableCell>
                                                    <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                        {product?.color_name}
                                                    </TableCell>
                                                    <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{product.quantity}</TableCell>
                                                    <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{product.total_available_quantity}</TableCell>
                                                    <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                        {editingProductId === product.packet_id ? (
                                                            <TextField
                                                                label="Quantity"
                                                                type="number"
                                                                size="small"
                                                                sx={{ width: '70px' }}
                                                                value={quantity.showQuantity}
                                                                onKeyDown={(e) => {
                                                                    e.stopPropagation();
                                                                    handleEnter(e);
                                                                }}
                                                                onChange={(e) => setQuantity({ ...quantity, showQuantity: e.target.value })}
                                                                InputLabelProps={{ shrink: quantity === '' ? false : true }}
                                                            />
                                                        ) : (
                                                            <strong>{product.memo_quantity ? product.memo_quantity : 0}</strong>
                                                        )}
                                                        {/* {product.memo_quantity} */}
                                                    </TableCell>
                                                    <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{product.weight}</TableCell>
                                                    <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{product.total_available_weight}</TableCell>
                                                    <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                        {editingProductId === product.packet_id ? (
                                                            <TextField
                                                                label="Weight"
                                                                type="number"
                                                                size="small"
                                                                sx={{ width: '70px' }}
                                                                value={weight.showWeight}
                                                                onKeyDown={(e) => {
                                                                    e.stopPropagation();
                                                                    handleEnter(e);
                                                                }}
                                                                onChange={(e) => setWeight({ ...weight, showWeight: e.target.value })}
                                                                InputLabelProps={{ shrink: weight === '' ? false : true }}
                                                            />
                                                        ) : (
                                                            <strong>{product.memo_weight ? product.memo_weight : 0}</strong>
                                                        )}
                                                    </TableCell>
                                                    <TableCell sx={{ width: '150px', fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                        {editingProductId === product.packet_id ? (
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
                                                            <strong>{product.price_per_carat}</strong>
                                                        )}
                                                    </TableCell>
                                                    <TableCell sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                        {product?.cost_per_carat ? product?.cost_per_carat : '-'}
                                                    </TableCell>
                                                    <TableCell align="center" sx={{ fontSize: '14px', whiteSpace: 'nowrap' }}>
                                                        <Typography sx={{ display: 'flex', justifyContent: 'start', alignItems: 'center' }}>
                                                            {editPricingId === product.packet_id ? (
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
                                                                    {(product?.price_per_carat * product?.memo_weight)?.toFixed(2)}
                                                                </Typography>
                                                            )}
                                                            {editPricingId !== product.packet_id && (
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
                                                            const currentRate = Number(product?.price_per_carat) * Number(product?.memo_weight) || 0;
                                                            const costPerCarat = Number(product?.cost_per_carat) * Number(product?.memo_weight) || 0;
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
                                                                        icon={<Icon icon="material-symbols:trending-up" style={{ color: '#2e7d32', fontSize: '14px' }} />}
                                                                    />
                                                                );
                                                            }
                                                            if (isLoss) {
                                                                return (
                                                                    <Chip
                                                                        label={`-$${Math.abs(profitLoss).toFixed(2)}`}
                                                                        sx={{
                                                                            backgroundColor: '#ffebee',
                                                                            color: '#c62828',
                                                                            fontWeight: 600,
                                                                            fontSize: '12px',
                                                                            border: '1px solid #ef5350',
                                                                        }}
                                                                        size="small"
                                                                        icon={<Icon icon="material-symbols:trending-down" style={{ color: '#c62828', fontSize: '14px' }} />}
                                                                    />
                                                                );
                                                            }
                                                        })() : (
                                                            <Chip
                                                                label="No data"
                                                                sx={{
                                                                    backgroundColor: '#f5f5f5',
                                                                    color: '#666',
                                                                    fontSize: '11px',
                                                                }}
                                                                size="small"
                                                            />
                                                        )}
                                                    </TableCell>
                                                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                                        <IconButton onClick={() => handleEdit(product)} color="primary">
                                                            {editingProductId === product.packet_id ?
                                                                <IconButton
                                                                    color="success"
                                                                    sx={{ width: 30, height: 30, borderRadius: '50%' }}
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleEnter(e);
                                                                    }}
                                                                >
                                                                    ✓
                                                                </IconButton>
                                                                :
                                                                <EditIcon />
                                                            }
                                                        </IconButton>
                                                        <IconButton
                                                            disabled={editingProductId === product.packet_id}
                                                            onClick={() => handleDelete(product.packet_id)}
                                                            sx={{
                                                                color: editingProductId === product.packet_id ? "gray" : "error.main",
                                                            }}
                                                        >
                                                            <DeleteIcon />
                                                        </IconButton>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                            {loading && (
                                                <TableRow>
                                                    <TableCell colSpan={9} align="center">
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
                </CardContent>
            </Card>
        </Box >
    );
};

export default CreateInvoicePacket;
