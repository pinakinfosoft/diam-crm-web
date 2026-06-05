// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Button, CardContent, Box, Typography, FormControl, OutlinedInput, InputAdornment, IconButton, FormHelperText, TextField, Autocomplete } from '@mui/material'
import { useEffect, useState, useCallback } from 'react'
import { appErrors, DEFAULT_STATUS_CODE_SUCCESS } from 'src/AppConstants'
import { toast } from 'react-hot-toast'
import Router, { useRouter } from 'next/router'
import { ADD_USER, EDIT_USER, GET_USER_DETAIL_BY_ID } from 'src/services/AdminServices'
import InputControlField from 'src/customComponents/inputControlField'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import Icon from 'src/@core/components/icon'
import * as yup from 'yup'
import SelectControlField from 'src/customComponents/SelectControlledField'
import React from 'react'
import { Country, State, City } from 'country-state-city';
import MultipleFileUpload from 'src/customComponents/Form-Elements/file-upload/multiFile-upload'
import BackArrow from 'src/customComponents/components/back-arrow'
import { localStorageUtils } from 'src/utils/localStorageUtils'

const AddUser = () => {
    const [showPassword, setShowPassword] = useState<boolean>(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false)
    const [remark, setRemark] = useState('')
    const [pdfFile, setPdfFile] = useState<any>('')
    const [pdfShow, setPdfShow] = useState(undefined)
    const [imageFile, setImageFile] = useState<any>('')
    const [removeImage, setRemoveImage] = useState('0')
    const [imageShow, setImageShow] = useState<any>(undefined)
    const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
    const [loading, setLoading] = useState(false)
    const [filesData, setFilesData] = useState<any>([])
    const [oldFiles, setOldFiles] = useState<any>([])

    const [userCountryCode, setUserCountryCode] = useState<any>()
    const [mobileNumber, setMobileNumber] = useState<any>()

    const [storedUserList, setStoredUserList] = useState<any[]>([])
    const [isDuplicate, setIsDuplicate] = useState<boolean>(false)
    const [lastCheckedValues, setLastCheckedValues] = useState<string>('')

    // ---- const ---- //
    const router = useRouter()
    const { id }: any = router.query

    const AddSchema = yup.object().shape({
        firstName: yup.string().required('First name is required'),
        lastName: yup.string().nullable(),
        emailAddress: yup.string()
            .required('Email Address is required')
            .matches(
                /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
                'Please enter a valid email'
            ),
        contactNo: yup.string().nullable().test(
            'valid-contactNo',
            'Contact number must be between 6 and 10 digits',
            (value) => !value || /^\d{6,10}$/.test(value)
        ),
        bussinessNo: yup
            .string()
            .nullable()
            .notRequired()
            .matches(/^[A-Z0-9]+$/, {
                message: 'Registration Number must be in uppercase and can only contain letters and numbers',
                excludeEmptyString: true,
            }),
        password: yup.string()
            .required('New password is a required field')
            .matches(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                'Password should contain at least one uppercase, one lowercase, one special character, one digit, and be at least 8 characters long'
            ),
        confirmPassword: yup.string()
            .required('Confirm password is a required field')
            .oneOf([yup.ref('password')], 'Passwords must match'),
        companyName: yup.string().nullable(),
        address: yup.string().nullable(),
        city: yup.string().nullable(),

        memo_terms: yup.string().nullable(),
        credit_terms: yup.string().nullable(),
        limit: yup.string().nullable(),

        postCode: yup.string().nullable().test(
            'valid-postCode',
            'Pincode must be between 4 and 6 characters',
            (value) => !value || (value.length >= 4 && value.length <= 6)
        ),
        country: yup.string().nullable(),
        state: yup.string().nullable(),
        countryCode: yup.string().nullable(),
        companyWebsite: yup.string().nullable().test(
            'valid-companyWebsite',
            'Invalid URL format',
            (value) => !value || yup.string().url().isValidSync(value)
        ),
    });

    const EditSchema = AddSchema.omit(['password', 'confirmPassword']);

    const defaultValues: any = {
        memo_terms: '',
        credit_terms: '',
        limit: '',

        firstName: '',
        lastName: '',
        emailAddress: '',
        contactNo: '',
        password: '',
        confirmPassword: '',
        companyName: '',
        bussinessNo: '',
        address: '',
        city: '',
        postCode: '',
        country: '',
        state: '',
        companyWebsite: '',
        countryCode: ''
    }

    const {
        control,
        setValue,
        reset,
        watch,
        handleSubmit,
        formState: { errors }
    } = useForm({
        defaultValues,
        resolver: yupResolver(id === undefined ? AddSchema : EditSchema)
    })

    const countries = Country.getAllCountries();

    const countryData = countries.map((country) => ({
        value: country.isoCode,
        label: country.name,
    }));

    const countryCode = countries.map((country: any, index: any) => {
        return {
            label: `${country.phonecode[0] === '+' ? country.phonecode : "+" + country.phonecode} ${country.name}`,
            value: `${country.phonecode[0] === '+' ? country.phonecode : "+" + country.phonecode} ${country.name}`,
            id: index + 1,
        }
    })

    const states = State.getStatesOfCountry(watch('country'))

    const stateData = states.map((state: any) => ({
        value: state.isoCode,
        label: state.name,
    }));

    const cities = City.getCitiesOfState(watch('country'), watch('state'));

    const cityData = cities.map((city) => ({
        value: city.name,
        label: city.name,
    }));

    // *********** Check for duplicate user *********** //
    const checkDuplicateUser = useCallback((companyName: string) => {
        if (!companyName) {
            return false;
        }
        const normalizedCompanyName = companyName.toLowerCase().trim();
        const isDuplicate = storedUserList.some((user: any) => {
            if (id && user.id === parseInt(id)) {
                return false;
            }
            const existingCompanyName = (user.company_name || '').toLowerCase().trim();

            return existingCompanyName === normalizedCompanyName;
        });

        return isDuplicate;
    }, [storedUserList, id]);

    // *********** Add User API *********** //

    const addUser = async (data: any) => {
        const companyNameToCheck = data?.companyName || `${data?.firstName}${data?.lastName}`;
        if (checkDuplicateUser(companyNameToCheck)) {
            toast.error('This company name already exists. Please use a different company name.');

            return;
        }
        if (imageFile?.length !== 0) {
            setLoading(true)
            const countryCodeData = data?.countryCode.split(" ")[0];
            const formData = new FormData();
            const payload: any = {
                first_name: data?.firstName,
                last_name: data?.lastName,
                email: data?.emailAddress,
                registration_number: data?.bussinessNo,
                phone_number: `${countryCodeData}-${data?.contactNo}`,
                password: data?.password,
                confirm_password: data?.confirmPassword,
                company_name: data?.companyName ? data?.companyName : data?.firstName + data?.lastName,
                company_website: data?.companyWebsite,
                address: data?.address,
                postcode: data?.postCode,
                city: data?.city,
                state: data?.state,
                country: data?.country,
                remarks: remark,
                verification: "admin_verified",

                memo_terms: data?.memo_terms,
                credit_terms: data?.credit_terms,
                limit: data?.limit,
            };
            Object.entries(payload).forEach(([key, value]: any) => {
                if (value !== undefined && value !== null) {
                    formData.append(key, value);
                }
            });
            if (Array.isArray(imageFile)) {
                imageFile.forEach((file) => {
                    formData.append("pdf", file);
                });
            } else if (imageFile) {
                formData.append("pdf", imageFile);
            }
            try {
                const data = await ADD_USER(formData);
                if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                    toast.success(data?.message)
                    window.close()
                } else {
                    toast.error(data?.message)
                }
            } catch (e: any) {
                toast.error(e?.data?.message)
            } finally {
                setLoading(false)
            }
        } else {
            toast.error('Please upload atleast one document')
        }
    }

    // *********** Edit User API *********** //

    const editUserApi = async (data: any) => {

        const countryCodeData = data?.countryCode.split(" ")[0];

        if (filesData?.length !== 0 || imageFile?.length !== 0) {
            setLoading(true)
            const formData = new FormData();
            const payload: any = {
                first_name: data?.firstName,
                last_name: data?.lastName,
                email: data?.emailAddress,
                registration_number: data?.bussinessNo,
                phone_number: `${data?.contactNo ? `${countryCodeData}-${data?.contactNo}` : ''}`,
                company_name: data?.companyName ? data?.companyName : data?.firstName + data?.lastName,
                company_website: data?.companyWebsite,
                address: data?.address,
                postcode: data?.postCode,
                city: data?.city,
                state: data?.state,
                country: data?.country,

                memo_terms: data?.memo_terms,
                credit_terms: data?.credit_terms,
                limit: data?.limit,

                remarks: remark,
                verification: "admin_verified",
            };

            Object.entries(payload).forEach(([key, value]: any) => {
                if (value !== undefined && value !== null) {
                    formData.append(key, value);
                }
            });

            if (Array.isArray(filesData)) {
                filesData.forEach((file) => {
                    formData.append("id_pdf", file.id);
                });
            } else if (filesData) {
                formData.append("id_pdf", filesData.id);
            }

            if (Array.isArray(imageFile)) {
                imageFile.forEach((file) => {
                    formData.append("pdf", file);
                });
            } else if (imageFile) {
                formData.append("pdf", imageFile);
            }
            try {
                const data = await EDIT_USER(formData, id)
                if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                    toast.success(data?.message)
                    window.close()
                } else {
                    toast.error(data?.message)
                }
            } catch (e: any) {
                toast.error(e?.data?.message)
            } finally {
                setLoading(false)
            }
        } else {
            toast.error('Please upload atleast one document')
        }
    }

    const userData = async (id: any) => {
        if (id) {
            try {
                const data = await GET_USER_DETAIL_BY_ID(JSON.parse(id))
                if (data.code === 200 || data.code === '200') {

                    const userDetails = data?.data?.user
                    const companyDetails = data?.data

                    setValue('firstName', userDetails?.first_name)
                    setValue('lastName', userDetails?.last_name)
                    setValue('emailAddress', userDetails?.email)

                    const countryCode = userDetails?.phone_number.replace(/-\d+$/, '');
                    const contactNo = userDetails?.phone_number.replace(/.*-/, '');

                    const matchedCountry = countries.find(country =>
                        country.phonecode[0] === '+'
                            ? country.phonecode === countryCode
                            : `+${country.phonecode}` === countryCode
                    );

                    const formattedCountryCode = matchedCountry
                        ? `${matchedCountry.phonecode[0] === '+' ? matchedCountry.phonecode : '+' + matchedCountry.phonecode} ${matchedCountry.name}`
                        : 'Country not found';

                    setValue('countryCode', formattedCountryCode)
                    setValue('contactNo', contactNo)
                    setValue('companyName', companyDetails?.company_name)
                    setValue('address', companyDetails?.address)
                    setValue('companyWebsite', companyDetails?.company_website)
                    setValue('bussinessNo', companyDetails?.registration_number)
                    setRemark(userDetails?.remarks)
                    setValue('postCode', companyDetails?.postcode)
                    setValue('country', companyDetails?.country)
                    setValue('state', companyDetails?.state)
                    setValue('city', companyDetails?.city)

                    setValue('memo_terms', userDetails?.memo_terms)
                    setValue('credit_terms', userDetails?.credit_terms)
                    setValue('limit', userDetails?.limit)

                    const filePaths = userDetails?.id_pdf?.map((item: any) => item.file_path) || [];

                    setOldFiles(userDetails?.id_pdf)

                    setImageFile(filePaths);
                    setImageShow(filePaths);

                    setPdfFile(userDetails?.file_path)
                    setPdfShow(userDetails?.file_path)

                    setFilesData(userDetails?.id_pdf)

                    setUserCountryCode(formattedCountryCode)
                    setMobileNumber(contactNo)
                }
            } catch (e: any) {
                toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
            }

        }

        return false
    }

    useEffect(() => {
        if (id) {
            userData(id)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id])

    useEffect(() => {
        if (id !== undefined) {
            setDialogTitle('Edit')
        }
    }, [id])

    useEffect(() => {
        const userList = localStorageUtils.getUserListData()
        setStoredUserList(userList)
    }, [])

    useEffect(() => {
        if (dialogTitle === 'Edit' || !storedUserList.length) {
            setIsDuplicate(false);

            return;
        }
        const subscription = watch((value) => {
            const companyName = value.companyName;
            if (companyName && companyName.trim()) {
                const currentCheckValue = companyName.toLowerCase().trim();
                const duplicateFound = checkDuplicateUser(companyName);
                if (duplicateFound) {
                    setIsDuplicate(true);
                    if (currentCheckValue !== lastCheckedValues) {
                        toast.error('This company name already exists. Please use a different company name.');
                        setLastCheckedValues(currentCheckValue);
                    }
                } else {
                    setIsDuplicate(false);
                    setLastCheckedValues('');
                }
            } else {
                setIsDuplicate(false);
                setLastCheckedValues('');
            }
        });

        return () => subscription.unsubscribe();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [storedUserList, dialogTitle, checkDuplicateUser, watch])

    const onSubmit = (data: any) => {
        if (dialogTitle === 'Add') {
            addUser(data)
        } else {
            editUserApi(data)
        }
    }

    return (
        <Box>

            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <BackArrow size='md' />
                <h2 style={{ marginTop: 10, marginBottom: 10 }}>Back</h2>
            </Box>

            <Card>
                <CardHeader
                    title={`${dialogTitle} Company`}
                    sx={{
                        '& .MuiCardHeader-title': {
                            fontSize: '21px',
                            fontWeight: 'bold'
                        }
                    }}
                />

                <Divider sx={{ color: '#c4c4c4' }} />
                <CardContent>
                    <form onSubmit={handleSubmit(onSubmit)}>

                        <Typography variant="h6" sx={{ mt: 3, fontWeight: 600 }}>Company Info</Typography>
                        <Divider sx={{ my: 2, color: '#c4c4c4' }} />

                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={4}>
                                <InputControlField checkEValidation={false} label="Company Name" maxLength={60} errors={errors} fieldName="companyName" control={control} />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <InputControlField label="Registration Number" maxLength={60} errors={errors} fieldName="bussinessNo" control={control} />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <InputControlField checkEValidation={false} label="Address" maxRows={4} multiline maxLength={60} errors={errors} fieldName="address" control={control} />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <SelectControlField
                                    label="City"
                                    fieldName="city"
                                    control={control}
                                    errors={errors}
                                    options={cityData}
                                />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <SelectControlField
                                    label="State"
                                    fieldName="state"
                                    control={control}
                                    errors={errors}
                                    options={stateData}
                                />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <SelectControlField
                                    label="Country"
                                    fieldName="country"
                                    control={control}
                                    errors={errors}
                                    options={countryData}
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <InputControlField label="Pin Code" maxLength={6} errors={errors} fieldName="postCode" control={control} />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <InputControlField checkEValidation={false} label="Company Website" maxLength={60} errors={errors} fieldName="companyWebsite" control={control} />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <Typography>Remark</Typography>
                                <TextField fullWidth size='small' maxRows={4} multiline value={remark} onChange={(e: any) => setRemark(e?.target?.value)} />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <InputControlField checkEValidation={false} label="Memo Terms" maxLength={60} errors={errors} fieldName="memo_terms" control={control} />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <InputControlField checkEValidation={false} label="Credit Terms" maxLength={60} errors={errors} fieldName="credit_terms" control={control} />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <InputControlField checkEValidation={false} label="Limit" maxLength={60} errors={errors} fieldName="limit" control={control} />
                            </Grid>
                            <Grid item xs={12} sm={12} sx={{ mb: 4 }}>
                                <Typography>Document</Typography>
                                <MultipleFileUpload
                                    onDrop={(files: File[]) => {
                                        setImageFile(files);
                                        setImageShow(files);
                                    }}
                                    onRemoveFile={(removedFileName: string) => {
                                        setFilesData((prevFiles: any) => prevFiles.filter((file: any) => !file.file_path.includes(removedFileName)));
                                    }}
                                    onClick={removeImage}
                                    imageFile={imageShow}
                                    uploadedImage={imageFile}
                                />
                            </Grid>
                        </Grid>

                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>User Info</Typography>
                        <Divider sx={{ my: 2, color: '#c4c4c4' }} />
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={4}>
                                <InputControlField checkEValidation={false} label="First Name *" maxLength={60} errors={errors} fieldName="firstName" control={control} />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <InputControlField checkEValidation={false} label="Last Name" maxLength={60} errors={errors} fieldName="lastName" control={control} />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <InputControlField checkEValidation={false} disabled={id === undefined ? false : true} label="Email *" maxLength={60} errors={errors} fieldName="emailAddress" control={control} />
                            </Grid>
                            <Grid container item xs={12} spacing={2} sm={4}>
                                <Grid item xs={12} sm={4}>
                                    <SelectControlField
                                        disabled={userCountryCode === "Country not found" || userCountryCode === undefined ? false : true}
                                        label="Code"
                                        fieldName="countryCode"
                                        control={control}
                                        errors={errors}
                                        options={countryCode}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={8}>
                                    <InputControlField
                                        disabled={mobileNumber ? true : false}
                                        label="Contact No"
                                        errors={errors}
                                        fieldName="contactNo"
                                        control={control}
                                    />
                                </Grid>
                            </Grid>
                            {id === undefined && <Grid item xs={12} sm={4}>
                                <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                                    <Typography>
                                        {'Password *'.split('*').map((part: any, index: any) => (
                                            <React.Fragment key={index}>
                                                {part}
                                                {index < 'Password *'.split('*').length - 1 && (
                                                    <span style={{ color: 'red' }}>*</span>
                                                )}
                                            </React.Fragment>
                                        ))}
                                    </Typography>
                                    <Controller
                                        name="password"
                                        control={control}
                                        rules={{ required: "Password is required" }}
                                        render={({ field: { value, onChange, onBlur } }) => (
                                            <OutlinedInput
                                                value={value}
                                                onBlur={onBlur}
                                                onChange={onChange}
                                                type={showPassword ? 'text' : 'password'}
                                                error={Boolean(errors.password)}
                                                id="password-field"
                                                endAdornment={
                                                    <InputAdornment position="end">
                                                        <IconButton
                                                            onClick={() => setShowPassword(!showPassword)}
                                                            onMouseDown={(e) => e.preventDefault()}
                                                        >
                                                            <Icon icon={showPassword ? 'tabler:eye' : 'tabler:eye-off'} fontSize={20} />
                                                        </IconButton>
                                                    </InputAdornment>
                                                }
                                            />
                                        )}
                                    />
                                    {errors?.password && <FormHelperText sx={{ color: 'error.main' }}>{typeof errors.password.message === 'string' ? errors.password.message : ''}</FormHelperText>}
                                </FormControl>
                            </Grid>}

                            {id === undefined && <Grid item xs={12} sm={4}>
                                <FormControl fullWidth sx={{ mb: 1.5 }} size='small'>
                                    <Typography>
                                        {'Confirm Password *'.split('*').map((part: any, index: any) => (
                                            <React.Fragment key={index}>
                                                {part}
                                                {index < 'Confirm Password *'.split('*').length - 1 && (
                                                    <span style={{ color: 'red' }}>*</span>
                                                )}
                                            </React.Fragment>
                                        ))}
                                    </Typography>
                                    <Controller
                                        name='confirmPassword'
                                        control={control}
                                        rules={{ required: true }}
                                        render={({ field: { value, onChange, onBlur } }) => (
                                            <OutlinedInput
                                                value={value}
                                                onBlur={onBlur}
                                                onChange={onChange}
                                                id='auth-login-v2-password'
                                                error={Boolean(errors.confirmPassword)}
                                                type={showConfirmPassword ? 'text' : 'password'}
                                                endAdornment={
                                                    <InputAdornment position='end'>
                                                        <IconButton
                                                            edge='end'
                                                            onMouseDown={e => e.preventDefault()}
                                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                        >
                                                            <Icon icon={showConfirmPassword ? 'tabler:eye' : 'tabler:eye-off'} fontSize={20} />
                                                        </IconButton>
                                                    </InputAdornment>
                                                }
                                            />
                                        )}
                                    />
                                    {errors.confirmPassword && (
                                        <FormHelperText sx={{ color: 'error.main' }} id=''>
                                            {typeof errors.confirmPassword.message === 'string' ? errors.confirmPassword.message : ''}
                                        </FormHelperText>
                                    )}
                                </FormControl>
                            </Grid>}
                        </Grid>

                        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'end' }}>
                            <Button variant='contained' color="primary" type='submit' disabled={loading}>
                                {!loading ? dialogTitle === 'Add' ? 'SUBMIT' : 'EDIT' : <span className='loader'></span>}
                            </Button>

                            <Button
                                sx={{ ml: 3 }}
                                variant='outlined'
                                color='secondary'
                                onClick={() => {
                                    reset()
                                    setImageFile('')
                                    setImageShow(undefined)
                                    setPdfFile('')
                                    setPdfShow(undefined)
                                    setRemark('')
                                    window.close()
                                }}
                            >
                                Cancel
                            </Button>
                        </Box>
                    </form>
                </CardContent>
            </Card>
        </Box>
    )
}

export default AddUser;