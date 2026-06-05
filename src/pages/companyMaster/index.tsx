// ---- MUI Imports ---- //
import {
    Divider,
    Grid,
    Card,
    Drawer,
    Button,
    FormControl,
    Autocomplete,
    TextField,
    Typography
} from '@mui/material'
import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import { toast } from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import DeleteDataModel from 'src/customComponents/delete-model'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import TableHeader from 'src/customComponents/data-table/header'
import * as yup from 'yup'
import InputControlField from 'src/customComponents/InputControlledField'
import { COMPANY_ADD, COMPANY_EDIT, COMPANY_DELETE, COMPANY_STATUS, COUNTRY_LIST } from 'src/services/AdminServices'
import SelectControlField from 'src/customComponents/SelectControlledField'
import CommonTable from 'src/customComponents/data-table/material-react-table'

const defaultValues = {
    name: '',
    contact_person: '',
    registration_number: '',
    country_id: '',
    ac_holder: '',
    bank_name: '',
    ac_number: '',
    bank_branch: '',
    bank_branch_code: '',
    company_address: '',
    city: '',
    state: '',
    pincode: '',
    email: '',
    country: '',
    contactNo: ''
}

const Country = () => {

    // ---- State ---- //

    const [drawerAction, setDrawerAction] = useState(false)
    const [country, setCountry] = useState<any>([])
    const [companyId, setCompanyId] = useState('')
    const [deleteId, setDeleteId] = useState(0)
    const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
    const [showModel, setShowModel] = useState(false)
    const [selectedLocation, setSelectedLocation] = useState<any>({
        country: '+91'
    });
    const [loadingDelete, setLoadingDelete] = useState(false)
    const [loading, setLoading] = useState(false)
    const [isSuccess, SetIsSuccess] = useState<boolean>(false)

    // ---- const ---- //

    const addCompanyScheme = yup.object().shape({
        name: yup.string()
            .required('Branch name is a required field')
            .min(2, 'Branch name must be at least 2 characters long'),
        contact_person: yup.string()
            .required('Contact Person Name is a required field')
            .min(2, 'Contact Person Name be at least 2 characters long'),
        registration_number: yup
            .string()
            .required('Registration Number is a required field')
            .matches(/^[A-Z0-9]+$/, 'Registration Number must be in uppercase and can only contain letters and numbers'),
        country_id: yup.string()
            .required('Country is a required field'),
        country: yup.string().required('Code is required'),
        state: yup.string().required('State is required'),
        ac_holder: yup.string()
            .required('Account Holder Name is a required field')
            .min(2, 'Account Holder Name must be at least 2 characters long'),
        bank_name: yup.string()
            .required('Bank Name is a required field'),
        ac_number: yup.string()
            .required('Account Number is a required field')
            .matches(/^\d{10,20}$/, 'Account Number must be numeric and between 10 and 20 digits'),
        bank_branch: yup.string(),
        bank_branch_code: yup
            .string()
            .required('Bank Branch Code is a required field')
            .matches(/^[A-Z0-9]+$/, 'Bank Branch Code must be in uppercase and can only contain letters and numbers'),
        company_address: yup.string()
            .required('Address is a required field')
            .min(5, 'Branch Address must be at least 5 characters long'),
        city: yup.string()
            .required('City is a required field'),
        pincode: yup.string()
            .required('Pincode is a required field')
            .max(6, 'Pincode cannot be more than 6 characters')
            .min(4, 'Pincode must be at least 4 characters'),
        contactNo: yup
            .string()
            .required('Contact no. is required')
            .matches(/^\d{8,10}$/, 'Contact number must be between 8 and 10 digits'),
        email: yup
            .string()
            .required('Email id is a required field')
            .matches(
                /^[a-zA-Z0-9._%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                'Please enter a valid email address without spaces or special characters'
            ),
    })
    const {
        control,
        setValue,
        reset,
        watch,
        handleSubmit,
        formState: { errors }
    } = useForm({
        defaultValues,
        resolver: yupResolver(addCompanyScheme as any),
    })

    const options = country.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const countryData: any = country.map((item: any) => ({
        id: item.id,
        name: `${item.code} ${item?.name}`,
    }));

    const countryCode = watch('country')?.split(" ")?.[0];
    const countryName = watch('country')?.split(" ")?.[1]

    const matchingCountries = country.filter((option: any) =>
        option.code === countryCode && option.name === countryName
    );

    // ---- function ---- //

    const getAllCountry = async () => {
        try {
            const data = await COUNTRY_LIST()
            if (data.code === 200 || data.code === '200') {
                setCountry(data?.data)
            } else {
                return toast.error(data.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }

        return false
    }

    const toggleAddCountryDrawer = () => setDrawerAction(!drawerAction)

    const editOnClickHandler = async (data: any) => {
        const contactNo = data?.original?.phone_number.replace(/.*-/, '');
        const countryCode = country.find((option: any) => option.id === data?.original?.countryId);
        setValue('country', `${countryCode?.code} ${countryCode?.name}`)
        setValue('contactNo', contactNo)
        setValue('name', data?.original?.name)
        setValue('contact_person', data?.original?.contact_person)
        setValue('registration_number', data?.original?.registration_number)
        setValue('country_id', data?.original?.countryId)
        setValue('ac_holder', data?.original?.ac_holder)
        setValue('bank_name', data?.original?.bank_name)
        setValue('ac_number', data?.original?.ac_number)
        setValue('bank_branch', data?.original?.bank_branch)
        setValue('bank_branch_code', data?.original?.bank_branch_code)
        setValue('company_address', data?.original?.company_address)
        setValue('city', data?.original?.city)
        setValue('state', data?.original?.state)
        setValue('pincode', data?.original?.pincode)
        setValue('email', data?.original?.email)
        setDialogTitle('Edit')
        toggleAddCountryDrawer()
        setCompanyId(data?.original?.id)
    }

    const deleteOnClickHandler = async (data: any) => {
        setDeleteId(data?.original?.id)
        setShowModel(!showModel)
    }

    const clearFormData = () => {
        reset()
    }

    const addApi = async (data: any) => {
        setLoading(false)
        const countryCode = data?.country.split(" ")[0];
        const payload = {
            contact_person: data?.contact_person,
            name: data?.name,
            registration_number: data?.registration_number,
            country_id: data?.country_id,
            ac_holder: data?.ac_holder,
            bank_name: data?.bank_name,
            ac_number: data?.ac_number,
            bank_branch: data?.bank_branch,
            bank_branch_code: data?.bank_branch_code,
            company_address: data?.company_address,
            city: data?.city,
            state: data?.state,
            pincode: data?.pincode,
            phone_number: `${countryCode}-${data?.contactNo}`,
            email: data?.email,
        }
        try {
            const data = await COMPANY_ADD(payload)
            if (data.code === 200 || data.code === '200') {
                toggleAddCountryDrawer()
                toast.success(data.message)
                clearFormData()
                SetIsSuccess(true)
            } else {
                return toast.error(data.message, {
                    position: 'top-center'
                })
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        } finally {
            setLoading(false)
        }

        return false
    }

    const editApi = async (data: any) => {
        setLoading(true)
        const countryCode = data?.country.split(" ")[0];
        const payload = {
            contact_person: data?.contact_person,
            name: data?.name,
            registration_number: data?.registration_number,
            country_id: data?.country_id,
            ac_holder: data?.ac_holder,
            bank_name: data?.bank_name,
            ac_number: data?.ac_number,
            bank_branch: data?.bank_branch,
            bank_branch_code: data?.bank_branch_code,
            company_address: data?.company_address,
            city: data?.city,
            state: data?.state,
            pincode: data?.pincode,
            phone_number: `${countryCode}-${data?.contactNo}`,
            email: data?.email,
        }
        try {
            const data = await COMPANY_EDIT(payload, companyId)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                toggleAddCountryDrawer()
                clearFormData()
                SetIsSuccess(true)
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
            setLoading(false)
        }

        return false
    }

    const toggleModel = (showdata: any) => {
        setShowModel(showdata)
    }

    const deleteApi = async (deleteIdData: number) => {
        setLoadingDelete(true)
        try {
            const data = await COMPANY_DELETE(deleteIdData)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                setShowModel(!showModel)
                SetIsSuccess(true)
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

    const statusApi = async (row: any) => {
        try {
            const data = await COMPANY_STATUS(row.id)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                SetIsSuccess(true)
            } else {
                return toast.error(data.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }

        return false
    }

    const onSubmit = (data: any) => {
        if (dialogTitle === 'Add') {
            addApi(data)
        } else {
            editApi(data)
        }
    }

    const handleProductSelect = (event: any, newValue: any) => {
        setSelectedLocation((prev: any) => ({ ...prev, country: newValue }))
    };

    // ---- useEffect ---- //

    useEffect(() => {
        if (!drawerAction) {
            reset()
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [drawerAction])

    useEffect(() => {
        getAllCountry()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        if (isSuccess) {
            setTimeout(() => {
                SetIsSuccess(false)
            }, 10);
        }
    }, [isSuccess])

    useEffect(() => {
        if (countryName !== undefined) {
            setValue('country_id', matchingCountries?.[0]?.id)
        }
    }, [countryName])

    const column = [
        {
            flex: 1,
            headerName: 'Action',
            field: 'action',
            edit: 'edit',
            sortable: false,
            editOnClick: editOnClickHandler,
            deleted: 'deleted',
            deletedOnClick: deleteOnClickHandler
        },
        {
            flex: 1,
            value: 'name',
            headerName: 'Branch name',
            field: 'name',
            text: 'text'
        },
        {
            flex: 1,
            value: 'registration_number',
            headerName: 'Registration Number',
            field: 'registration_number',
            text: 'text'
        },
        {
            flex: 1,
            value: 'countryName',
            headerName: 'Country name',
            field: 'countryName',
            text: 'text'
        },
        {
            flex: 1,
            value: 'phone_number',
            headerName: 'Phone Number',
            field: 'phone_number',
            text: 'text'
        },
        {
            flex: 1,
            value: 'email',
            headerName: 'Email',
            field: 'email',
            text: 'text'
        },
        {
            flex: 1,
            headerName: 'Status',
            field: 'is_active',
            switch: 'switch',
            value: 'is_active',
            SwitchonChange: statusApi,
        }
    ]

    return (
        <Grid container spacing={6}>
            <Grid item xs={12}>
                <Card>
                    <TableHeader
                        isButton
                        toggle={() => {
                            setDialogTitle('Add')
                            toggleAddCountryDrawer()
                        }}
                        title={true}
                        titleTect="Branch"
                        ButtonName='Add Branch'
                    />
                    <CommonTable
                        isSuccess={isSuccess}
                        columns={column}
                        endpoint={"v1/admin/company"}
                    />
                </Card>
            </Grid>
            <Drawer
                open={drawerAction}
                anchor='right'
                variant='temporary'
                onClose={toggleAddCountryDrawer}
                ModalProps={{ keepMounted: true }}
                sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 800 } } }}
            >
                <DrawerHeader
                    title={`${dialogTitle} Company`}
                    onClick={() => {
                        clearFormData()
                        toggleAddCountryDrawer()
                    }}
                />
                <Divider sx={{ mb: 6 }} />
                <Box
                    sx={{ p: (theme: { spacing: (arg0: number, arg1: number, arg2: number) => any }) => theme.spacing(0, 6, 6) }}
                >
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <Grid container columnSpacing={5}>
                            <Grid item xs={12}>
                                <InputControlField checkEValidation={false} multiline={true} label='Branch Name  *' errors={errors} fieldName='name' control={control} />
                            </Grid>
                            <Grid item xs={12}>
                                <InputControlField checkEValidation={false} multiline={true} label='Contact Person Name  *' errors={errors} fieldName='contact_person' control={control} />
                            </Grid>
                            <Grid item xs={6}>
                                <InputControlField checkEValidation={false} label='Email  *' errors={errors} fieldName='email' control={control} />
                            </Grid>
                            <Grid item xs={2}>
                                <FormControl fullWidth>
                                    <Typography sx={{ display: 'flex' }}>Code  <Typography style={{ color: 'red' }}> *</Typography></Typography>
                                    <Controller
                                        name="country"
                                        control={control}
                                        rules={{
                                            required: "Country Code is required",
                                            validate: (value) => typeof value === "string" || "Invalid country selection",
                                        }}
                                        render={({ field }) => (
                                            <Autocomplete
                                                {...field}
                                                value={countryData.find((option: any) => option.name === field.value) || null}
                                                onChange={(event: any, newValue: any) => {
                                                    handleProductSelect(event, newValue);
                                                    field.onChange(newValue ? newValue.name : "");
                                                }}
                                                inputValue={selectedLocation.country}
                                                onInputChange={(event: any, newInputValue: any) =>
                                                    setSelectedLocation((prev: any) => ({ ...prev, country: newInputValue }))
                                                }
                                                options={countryData}
                                                getOptionLabel={(option: any) => (option?.name ? option.name : "")}
                                                size="small"
                                                disableClearable
                                                renderInput={(params) => (
                                                    <TextField
                                                        {...params}
                                                        size="small"
                                                        error={!!errors.country}
                                                        helperText={typeof errors.country?.message === "string"
                                                            ? errors.country?.message
                                                            : ""}
                                                    />
                                                )}
                                            />
                                        )}
                                    />
                                </FormControl>
                            </Grid>
                            <Grid item xs={4}>
                                <InputControlField label="Contact No *" errors={errors} fieldName="contactNo" control={control} />
                            </Grid>
                            <Grid item xs={6}>
                                <InputControlField label='Registration Number *' errors={errors} fieldName='registration_number' control={control} />
                            </Grid>
                            <Grid item xs={6}>
                                <InputControlField checkEValidation={false} label='Account Holder Name *' errors={errors} fieldName='ac_holder' control={control} />
                            </Grid>
                            <Grid item xs={6}>
                                <InputControlField checkEValidation={false} label='Bank Name *' errors={errors} fieldName='bank_name' control={control} />
                            </Grid>
                            <Grid item xs={6}>
                                <InputControlField label='Account Number *' errors={errors} fieldName='ac_number' control={control} />
                            </Grid>
                            <Grid item xs={6}>
                                <InputControlField checkEValidation={false} label='Bank Branch' errors={errors} fieldName='bank_branch' control={control} />
                            </Grid>
                            <Grid item xs={6}>
                                <InputControlField label='Bank Branch Code *' errors={errors} fieldName='bank_branch_code' control={control} />
                            </Grid>
                            <Grid item xs={12}>
                                <InputControlField checkEValidation={false} label='Address *' errors={errors} fieldName='company_address' control={control} multiline={true} />
                            </Grid>
                            <Grid item xs={6}>
                                <SelectControlField
                                    disabled={dialogTitle === 'Edit' ? true : false}
                                    label="Country *"
                                    fieldName="country_id"
                                    control={control}
                                    errors={errors}
                                    options={options}
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <InputControlField checkEValidation={false} label='State *' errors={errors} fieldName='state' control={control} />
                            </Grid>
                            <Grid item xs={6}>
                                <InputControlField checkEValidation={false} label='City *' errors={errors} fieldName='city' control={control} />
                            </Grid>

                            <Grid item xs={6}>
                                <InputControlField label='Pincode *' errors={errors} fieldName='pincode' control={control} />
                            </Grid>
                        </Grid>
                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
                            <Button variant='contained' sx={{ mr: 3 }} type='submit' disabled={loading}>
                                {!loading ? dialogTitle === 'Add' ? 'SUBMIT' : 'EDIT' : <span className='loader'></span>}
                            </Button>
                            <Button variant='outlined' color='secondary' onClick={toggleAddCountryDrawer}>
                                Cancel
                            </Button>
                        </Box>
                    </form>
                </Box>
            </Drawer>
            <DeleteDataModel isloading={loadingDelete} showModel={showModel} toggle={toggleModel} onClick={() => deleteApi(deleteId)} />
        </Grid>
    )
}

export default Country
