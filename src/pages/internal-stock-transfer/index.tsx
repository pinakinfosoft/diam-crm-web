import { Autocomplete, Box, Button, Card, CardContent, Dialog, DialogActions, DialogTitle, Divider, Grid, IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography, Paper } from '@mui/material'
import React, { useEffect, useRef, useState } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import { COMPANY_LIST, CUSTOMER_DROP_DOWN, GET_ALL_STOCK_LIST_AVAILABLE_QUERY, STOCK_DETAIL } from 'src/services/AdminServices';
import toast, { LoaderIcon } from 'react-hot-toast';
import { appErrors, DEFAULT_STATUS_CODE_SUCCESS } from 'src/AppConstants';
import * as yup from 'yup'
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import SelectControlField from 'src/customComponents/SelectControlledField';
import Icon from 'src/@core/components/icon'
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

const InternalStockTransfer = () => {

    const [user, setUser] = useState([])
    const [selectedProduct, setSelectedProduct] = useState<any>(null);
    const [editingProductId, setEditingProductId] = useState(null);
    const [barcodes, setBarcodes] = useState<string[]>([]);
    const [showModelDelete, setShowModelDelete] = useState(false)
    const [inputValue, setInputValue] = useState('');
    const [allStockData, setAllStockData] = useState<any[]>([]);
    const [productList, setProductList] = useState<any[]>([]);
    const [editProductList, setEditProductList] = useState<any>();
    const [editPricingId, setEditPricingId] = useState(null);
    const [totalPrice, setTotalPrice] = useState<any>('');
    const [loading, setLoading] = useState(false);
    const [createLoading, setCreateLoading] = useState(false)
    const [company, setCompany] = useState([])
    const [scanNow, setScanNow] = useState<boolean>(false)
    const [price, setPrice] = useState<any>({
        showPrice: '',
        editPrice: ''
    });

    const lastProcessedId = useRef<string[]>([]);
    const bufferRef = useRef<string>("");
    const userDetail: any = localStorage.getItem('userDetails')
    const userData = JSON.parse(userDetail)
    const CompanyID = userData?.company_id
    const schema = yup.object().shape({
        company: yup.string().required("From Company is required"),
        companyTo: yup.string().required("To Company is required"),
    });
    const defaultValues = {
        company: '',
        companyTo: ''
    };
    const {
        control,
        reset,
        setValue,
        handleSubmit,
        watch,
        formState: { errors }
    } = useForm({
        defaultValues,
        resolver: yupResolver(schema as any),
    })
    const Company = watch("company")
    const CompanyTo = watch("companyTo")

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
                        toast.error("Please scan stock from the same company.");

                        return prev;
                    }
                    const newProductList = [...updatedStock, data?.data];

                    // if (newProductList.length === 1) {
                    //     setValue('company', newCompanyId);
                    // }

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

    const handleEnterPrice = () => {
        const updatedProductList = productList.map((product) =>
            product.stock_id === editProductList.stock_id
                ? { ...product, rate: (totalPrice / product?.weight)?.toFixed(4) }
                : product
        );
        setProductList(updatedProductList);
        setEditPricingId(null);
    };

    const handleCancelPrice = (e: any) => {
        setEditPricingId(null);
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
        setPrice('');
        setInputValue('');
        setEditingProductId(null);
        lastProcessedId.current = lastProcessedId.current.filter(id => !id.includes(stock_id));
    };

    const scanFunctionWithStock = () => {
        setScanNow(true)
        setShowModelDelete(false)
        setSelectedProduct(null);
        setPrice({
            showPrice: '',
            editPrice: ''
        })
    }

    const getStockDropDownAPi = async (company: any) => {
        try {
            const data = await GET_ALL_STOCK_LIST_AVAILABLE_QUERY(company);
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

    const scanFunction = () => {
        setScanNow(true)
        setShowModelDelete(false)
        setSelectedProduct(null);
        setPrice({
            showPrice: '',
            editPrice: ''
        })
    }

    const onSubmitFilter = async (data: any) => {
    }

    const handleSave = () => {
        if (productList?.length > 1) {
            if (selectedProduct?.company_id !== productList?.[0]?.company_id) {
                toast.error("Please scan or change same company Stock");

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

    const handleScan = () => {
        setBarcodes([]);
        lastProcessedId.current = [];
        setShowModelDelete(!showModelDelete);
    };

    const handleProductSelect = (event: any, newValue: any) => {
        setInputValue(newValue ? newValue.stock_id : '');
        setSelectedProduct(newValue);
        setPrice({ editPrice: newValue?.rate })
    };

    const onSubmit = (data: any) => {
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

    const scanFunctionDelete = () => {
        setProductList([])
        setScanNow(true)
        setShowModelDelete(false)
        setSelectedProduct(null);
        setPrice({
            showPrice: '',
            editPrice: ''
        })
    }

    useEffect(() => {
        if (userData?.id_role !== "0" && CompanyID) {
            setValue('company', CompanyID)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        if (Company && CompanyTo) {
            if (Company === CompanyTo) {
                toast.error('Please select Different Company , you can not transfer stock into same company')
                setValue('companyTo', '')
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [Company, CompanyTo])

    useEffect(() => {
        getAllCompany()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        if (!barcodes || barcodes.length === 0) return;
        const uniqueLastParts = [...new Set(barcodes.map(barcode => barcode.split("-").pop()).filter(Boolean))];
        uniqueLastParts.forEach((newId: any) => {
            if (!lastProcessedId.current.includes(newId)) {
                lastProcessedId.current.push(newId);
                getStockData(newId);
            }
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [barcodes]);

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
        getAllCustomerList()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        getStockDropDownAPi(Company)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [productList, Company])

    return (
        <Card sx={{ overflow: "visible" }}>
            <TableHeader
                title={true}
                titleTect="Internal Stock Transfer"
            />

            <Grid container columnSpacing={4} sx={{
                py: 4,
                pr: 6,
                pl: 6,
            }} >
                <Grid item xs={6}>
                    <form onSubmit={handleSubmit(onSubmitFilter)}>
                        <SelectControlField disabled={CompanyID} label="From Company" fieldName="company" control={control} errors={errors} options={company} />
                        <SelectControlField label="To Company" fieldName="companyTo" control={control} errors={errors} options={company} />
                    </form>
                </Grid>

                <Grid item xs={6}>
                    <Box sx={{
                        backgroundColor: '#efefef',
                        display: 'flex',
                        justifyContent: 'space-evenly',
                        alignContent: 'center',
                        flexDirection: 'column',
                        pl: 6,
                        borderRadius: 1,
                        height: '100%'
                    }}>
                        <Typography>
                            Note:
                        </Typography>
                        <Typography sx={{ display: 'flex', flexDirection: 'column' }}>
                            <span>• Please select both the "From" and "To" companies before initiating a stock transfer.</span>
                            <span>• To select stock, you must first choose the "From" company.</span>
                            <span>• Then, select or scan the stock to be used with the API.</span>
                            <span>• You can update the price or per carat if necessary.</span>
                        </Typography>
                    </Box>
                </Grid>
            </Grid>

            <Box>
                <Card>
                    <CardContent>
                        <form onSubmit={handleSubmit(onSubmit)}>
                            <Divider sx={{ color: "lightgray" }} />
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography sx={{ mt: 4, fontSize: '18px' }}>Select Stock</Typography>
                                <Box sx={{ display: 'flex' }}>
                                    <Box sx={{ mt: 4, mr: 1, display: 'flex', justifyContent: 'center' }}>
                                        <Button
                                            variant='outlined'
                                            size='small'
                                            sx={{
                                                fontSize: '12px',
                                                fontWeight: 'medium',
                                                padding: '6px 12px',
                                                borderRadius: '20px',
                                                color: 'primary.main',
                                            }}
                                        >
                                            <img
                                                src="/excel.png"
                                                alt=""
                                                style={{
                                                    width: '30px',
                                                    height: '28px',
                                                    marginRight: '5px',
                                                    cursor: 'pointer',
                                                    borderRadius: '5px'
                                                }}
                                            />
                                            Upload Excel
                                        </Button>
                                    </Box>
                                    {scanNow === true ?
                                        '' : <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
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
                            </Box>
                            <Box component='div' sx={{ display: "flex", flexWrap: "wrap", gap: 2, mt: 2 }}>
                                <Box flex={1} minWidth={{ xs: '100%', sm: '25%', md: '20%' }} p={1}>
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
                                        renderInput={(params) => <TextField {...params} label="Stock" size="small" />} />
                                </Box>
                                <Box flex={1} minWidth={{ xs: '100%', sm: '25%', md: '20%' }} p={1}>
                                    <TextField
                                        fullWidth
                                        label="Status"
                                        size="small"
                                        disabled
                                        value={selectedProduct?.status || ''}
                                        InputLabelProps={{ shrink: selectedProduct !== null }} />
                                </Box>
                                <Box flex={1} minWidth={{ xs: '100%', sm: '25%', md: '20%' }} p={1}>
                                    <TextField
                                        fullWidth
                                        label="Price"
                                        size="small"
                                        type="number"
                                        disabled={!selectedProduct || scanNow}
                                        value={price.editPrice}
                                        onChange={(e) => setPrice({ ...price, editPrice: e.target.value })}
                                        InputLabelProps={{ shrink: selectedProduct !== null }} />
                                </Box>
                                <Box flex={1} minWidth={{ xs: '100%', sm: '25%', md: '20%' }} p={1} display="flex" justifyContent="flex-start">
                                    <Button
                                        variant="contained"
                                        color={!selectedProduct || price?.editPrice === '' ? 'secondary' : 'primary'}
                                        onClick={handleSave}
                                        disabled={!selectedProduct || price?.editPrice === ''}
                                    >
                                        Save
                                    </Button>
                                </Box>
                            </Box>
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
                                <TableContainer component={Paper} sx={{ mt: 6, border: '1px solid #e0e0e0' }}>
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
                                                <TableCell><strong>Price Per Carat</strong></TableCell>
                                                <TableCell><strong>Total Price</strong></TableCell>
                                                <TableCell><strong>Actions</strong></TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {productList.map((product) => (
                                                <TableRow key={product.stock_id}>
                                                    <TableCell style={{ fontSize: '14px' }}>{product.stock_id}</TableCell>
                                                    <TableCell style={{ fontSize: '14px' }}>{product.shape_name}</TableCell>
                                                    <TableCell style={{ fontSize: '14px' }}>{product.weight}</TableCell>
                                                    <TableCell style={{ fontSize: '14px' }}>{product.clarity_name}</TableCell>
                                                    <TableCell style={{ fontSize: '14px' }}>{product.color_intensity_name} {product.color_name}</TableCell>
                                                    <TableCell style={{ fontSize: '14px' }}>{product.lab_name} - {product.certificate?.split("=")[1]}</TableCell>
                                                    <TableCell style={{ fontSize: '14px' }}>{product.status}</TableCell>
                                                    <TableCell sx={{ width: '150px', fontSize: '14px' }}>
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
                                                    <TableCell align="center" sx={{ width: '210px', fontSize: '14px' }}>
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
                                                                        sx={{ mr: 2 }}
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
                                                    <TableCell>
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
                            <Box sx={{ mt: 5, display: 'flex', justifyContent: 'end' }}>
                                <Button
                                    type="submit"
                                    variant="contained"
                                    color={productList.length === 0 ? 'secondary' : 'primary'}
                                    disabled={productList.length === 0 ? true : createLoading ? true : false}>
                                    {createLoading ? <span className='loader'></span> : `Submit`}
                                </Button>
                                <Button
                                    sx={{ ml: 3 }}
                                    variant='outlined'
                                    color='secondary'
                                    onClick={() => {
                                        reset();
                                        setProductList([]);
                                        setSelectedProduct(null);
                                        setPrice({ editPrice: '' });
                                        setEditingProductId(null);
                                        setScanNow(false)
                                        setBarcodes([])
                                    }}
                                >
                                    Reset
                                </Button>
                            </Box>
                        </form>
                    </CardContent>
                </Card>
            </Box >
        </Card >
    )
}

export default InternalStockTransfer
