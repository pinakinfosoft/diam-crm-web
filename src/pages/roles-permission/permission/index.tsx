import { Grid, Card, Drawer, Button, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import Input from 'src/customComponents/Form-Elements/inputField'
import Box from '@mui/material/Box'
import FormControl from '@mui/material/FormControl'
import FormHelperText from '@mui/material/FormHelperText'
import SingleFileUpload from 'src/customComponents/Form-Elements/file-upload/singleFile-upload'
import PLDSelect from 'src/customComponents/Form-Elements/select'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import {
  ADD_BUSINESS_USER,
  DELETE_BUSINESS_USER,
  GET_ALL_ROLES,
  UPDATE_BUSINESS_USER
} from 'src/services/AppServices'
import { DEFAULT_STATUS_CODE_SUCCESS, appErrors } from 'src/AppConstants'
import { toast } from 'react-hot-toast'
import { useForm, Controller } from 'react-hook-form'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import DeleteDataModel from 'src/customComponents/delete-model'
import React from 'react'
import SelectControlField from 'src/customComponents/SelectControlledField'
import { COMPANY_LIST } from 'src/services/AdminServices'
import InputControlField from 'src/customComponents/InputControlledField'
import { Country } from 'country-state-city';
import CommonTable from 'src/customComponents/data-table/material-react-table'

interface FormState {
  name: string
  email: string
  phone_number: string
  password: string
  confirm_password: string
  id_role: string
  is_active: string
  companyId: any
  countryCode: any
}

const schema = yup.object().shape({
  name: yup.string().required('Name is required !'),
  email: yup.string().email().required('Email is required !'),
  phone_number: yup
    .string()
    .required('Phone number is required')
    .matches(/^\d{8,10}$/, 'Phone number must be between 8 and 10 digits'),
  password: yup
    .string()
    .required('Password is required !')
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character'
    ),
  confirm_password: yup
    .string()
    .required('Confirm Password is required !')
    .oneOf([yup.ref('password')], 'Password and confirm password must be same'),
  id_role: yup.string().required('Role id is required !'),
  companyId: yup.string().required('Company is required field'),
  countryCode: yup.string().required('Country Code is required field'),
})

const editSchema = yup.object().shape({
  name: yup.string().required(),
  countryCode: yup.string().required('Country Code is required field'),
  phone_number: yup.string().required().min(10, 'Please Enter 10 Digit Number').max(10, 'Please Enter 10 Digit Number'),
  id_role: yup.string().required('Role id is required')
})

const UserList = () => {

  // ---- State ---- //

  const [drawerAction, setDrawerAction] = useState(false)
  const [roleOptions, setRoleOptions] = useState<{ title: string; id: number }[]>([])
  const [imageFile, setImageFile] = useState<any>('')
  const [removeimage, setRemoveImage] = useState('0')
  const [imageShow, setImageShow] = useState(undefined)
  const [editId, setEditId] = useState<number | null>(null)
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [showModel, setShowModel] = useState(false)
  const [deleteId, setDeleteId] = useState('')
  const [companyId, setCompanyId] = useState<any>('');
  const [company, setCompany] = useState([])
  const [loadingDelete, setLoadingDelete] = useState(false)
  const [loading, setLoading] = useState(false)
  const [isSuccess, SetIsSuccess] = useState<boolean>(false)

  // ---- Const ---- //

  const buDefaultValues = {
    name: '',
    email: '',
    phone_number: '',
    password: '',
    confirm_password: '',
    id_role: '',
    is_active: '1',
    imageFile: '',
    companyId: companyId,
    countryCode: ''
  }

  const {
    control,
    handleSubmit,
    formState: { errors },
    clearErrors,
    reset
  } = useForm<any>({
    defaultValues: buDefaultValues,
    mode: 'onBlur',
    resolver: !editId ? yupResolver(schema) : yupResolver(editSchema)
  })

  // ---- function ---- //

  const toggleAddUserDrawer = () => {
    if (drawerAction === false) {
      reset(buDefaultValues)
      setCompanyId('')
    } else {
      setEditId(0)
    }
    setDrawerAction(!drawerAction)
  }

  const onClickEdit = (row: any) => {
    const countryCode = row?.original?.phone_number.replace(/-\d+$/, '');
    const contactNo = row?.original?.phone_number.replace(/.*-/, '');
    const matchedCountry = countries.find(country =>
      country.phonecode[0] === '+'
        ? country.phonecode === countryCode
        : `+${country.phonecode}` === countryCode
    );
    const formattedCountryCode = matchedCountry
      ? `${matchedCountry.phonecode[0] === '+' ? matchedCountry.phonecode : '+' + matchedCountry.phonecode} ${matchedCountry.name}`
      : 'Country not found';
    setEditId(row?.original?.id)
    setDialogTitle('Edit')
    setImageShow(row?.original?.image_path || undefined)
    setImageFile(row?.original?.image_path)
    setCompanyId(row?.original?.companyId)
    toggleAddUserDrawer()
    reset({ name: row?.original?.name, countryCode: formattedCountryCode, phone_number: contactNo, id_role: row?.original?.id_role, is_active: row?.original?.is_active, companyId: row?.original?.company_id })
  }

  const countries = Country.getAllCountries();

  const countryCode = countries.map((country: any, index: any) => {
    return {
      label: `${country.phonecode[0] === '+' ? country.phonecode : "+" + country.phonecode} ${country.name}`,
      value: `${country.phonecode[0] === '+' ? country.phonecode : "+" + country.phonecode} ${country.name}`,
      id: index + 1,
    }
  })

  const deleteOnClickHandler = async (data: any) => {
    setDeleteId(data?.original?.id)
    setShowModel(!showModel)
  }

  const toggleModel = (showdata: any) => {
    setShowModel(showdata)
  }

  const deleteApi = async () => {
    setLoadingDelete(true)
    try {
      const data = await DELETE_BUSINESS_USER(parseInt(deleteId))
      if (data?.code === DEFAULT_STATUS_CODE_SUCCESS) {
        toast.success(data?.message)
        setShowModel(!showModel)
        SetIsSuccess(true)
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setLoadingDelete(false)
    }
  }

  const switchOnChange = async (row: any) => {
    try {
      const formData = new FormData()
      formData.append('is_active', row.is_active === '0' ? '1' : '0')
      formData.append('name', row.name)
      formData.append('phone_number', row.phone_number)
      formData.append('id_role', row.id_role)
      formData.append('company_id', row.company_id)
      const data = await UPDATE_BUSINESS_USER(formData, row.id)
      if (data?.code === DEFAULT_STATUS_CODE_SUCCESS) {
        toast.success(data?.message)
        SetIsSuccess(true)
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }
  }

  const getAllRoles = async () => {
    try {
      const data = await GET_ALL_ROLES()
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        const tempRoleOptions = []
        for (const item of data.data) {
          tempRoleOptions.push({ title: item.role_name, id: item.id })
        }
        setRoleOptions(tempRoleOptions)
      }
    } catch (e) { }
  }

  const saveBusinessUser = async (values: FormState) => {
    setLoading(true)
    try {
      const countryCode = values?.countryCode.split(" ")[0];
      const formData = new FormData()
      formData.append('name', values.name)
      formData.append('phone_number', `${countryCode}-${values?.phone_number}`)
      formData.append('id_role', values.id_role.toString())
      formData.append('is_active', values.is_active)
      if (imageFile) {
        formData.append('image', imageFile)
      }
      if (!editId) {
        formData.append('email', values.email)
        formData.append('password', values.password)
        formData.append('confirm_password', values.confirm_password)
      }
      formData.append('company_id', values?.companyId)
      let data
      if (!editId) {
        data = await ADD_BUSINESS_USER(formData)
      } else {
        data = await UPDATE_BUSINESS_USER(formData, editId)
      }
      if (data?.code === DEFAULT_STATUS_CODE_SUCCESS) {
        reset(buDefaultValues)
        toggleAddUserDrawer()
        setImageShow(undefined)
        toast.success(data?.message)
        SetIsSuccess(true)
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      if (e?.data?.message) {
        toast.error(e?.data?.message, {
          position: 'top-center'
        })
      }
    } finally {
      setLoading(false)
    }
  }

  const handleImageURLs = (e: any) => {
    setImageFile(e)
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

  // ---- Useeffect ---- //

  useEffect(() => {
    getAllRoles()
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
    clearErrors(['name', 'email', 'phone_number', 'password', 'confirm_password', 'id_role', 'is_active', 'imageFile'])
    if (!drawerAction) {
      setImageFile([])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawerAction])

  useEffect(() => {
    getAllCompany()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (dialogTitle === 'Add') {
      setImageShow(undefined)
    }
  }, [dialogTitle])

  const column = [
    {
      flex: 1,
      width: 150,
      value: 'action',
      headerName: 'action',
      field: 'action',
      edit: 'switch',
      editOnClick: onClickEdit,
      deleted: 'switch',
      sortable: false,
      deletedOnClick: deleteOnClickHandler
    },
    {
      flex: 1,
      value: 'image_path',
      headerName: 'image',
      field: 'image_path',
      avatars: 'avatars'
    },
    {
      flex: 1,
      value: 'name',
      headerName: 'name',
      field: 'name',
      text: 'text',
      width: 250
    },
    {
      flex: 1,
      value: 'email',
      headerName: 'email',
      field: 'email',
      text: 'text',
      width: 350
    },
    {
      flex: 1,
      value: 'phone_number',
      headerName: 'Phone Number',
      field: 'phone_number',
      phoneNumber: 'phoneNumber',
      width: 150
    },
    {
      flex: 1,
      value: 'is_active',
      headerName: 'Status',
      field: 'is_active',
      switch: 'switch',
      width: 150,
      SwitchonChange: switchOnChange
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
              toggleAddUserDrawer()
              setImageShow(undefined)
            }}
            title={true}
            titleTect="Internal User List"
            ButtonName='Add New User'
          />
          <CommonTable
            isSuccess={isSuccess}
            columns={column}
            endpoint={"v1/business-user"}
          />
        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleAddUserDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400 } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} New user`}
          onClick={() => {
            toggleAddUserDrawer()
            setImageShow(undefined)
          }}
        />
        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(saveBusinessUser)}>
            <FormControl fullWidth>
              <Typography>
                {'Name *'.split('*').map((part: any, index: any) => (
                  <React.Fragment key={index}>
                    {part}
                    {index < 'Name *'.split('*').length - 1 && (
                      <span style={{ color: 'red' }}>*</span>
                    )}
                  </React.Fragment>
                ))}
              </Typography>
              <Controller
                name='name'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange, onBlur } }) => (
                  <Input
                    fullWidth
                    sx={{ mb: 4 }}
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    error={Boolean(errors.name)}
                  />
                )}
              />
              {errors.name && typeof errors.name.message === 'string' && (
                <FormHelperText sx={{ color: 'error.main', mt: '-10px' }}>{errors.name.message}</FormHelperText>
              )}
            </FormControl>
            {!editId && (
              <FormControl fullWidth>
                <Typography>
                  {'Email *'.split('*').map((part: any, index: any) => (
                    <React.Fragment key={index}>
                      {part}
                      {index < 'Email *'.split('*').length - 1 && (
                        <span style={{ color: 'red' }}>*</span>
                      )}
                    </React.Fragment>
                  ))}
                </Typography>
                <Controller
                  name='email'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <Input
                      fullWidth
                      sx={{ mb: 4 }}
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      error={Boolean(errors.email)}
                    />
                  )}
                />
                {errors.email && typeof errors.email.message === 'string' && (
                  <FormHelperText sx={{ color: 'error.main', mt: '-10px' }}>{errors.email.message}</FormHelperText>
                )}
              </FormControl>
            )}
            <Grid container item xs={12} spacing={2} sm={12}>
              <Grid item xs={12} sm={4}>
                <SelectControlField
                  disabled={dialogTitle === 'Edit' ? true : false}
                  label="Code *"
                  fieldName="countryCode"
                  control={control}
                  errors={errors}
                  options={countryCode}
                />
              </Grid>
              <Grid item xs={12} sm={8}>
                <InputControlField disabled={dialogTitle === 'Edit' ? true : false} label="Phone Number *" errors={errors} fieldName="phone_number" control={control} />
              </Grid>
            </Grid>
            {!editId && (
              <FormControl fullWidth>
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
                  name='password'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <Input
                      fullWidth
                      sx={{ mb: 4 }}
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      error={Boolean(errors.password)}
                    />
                  )}
                />
                {errors.password && typeof errors.password.message === 'string' && (
                  <FormHelperText sx={{ color: 'error.main', mt: '-10px' }}>{errors.password.message}</FormHelperText>
                )}
              </FormControl>
            )}
            {!editId && (
              <FormControl fullWidth>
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
                  name='confirm_password'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <Input
                      fullWidth
                      sx={{ mb: 4 }}
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      error={Boolean(errors.confirm_password)}
                    />
                  )}
                />
                {errors.confirm_password && typeof errors.confirm_password.message === 'string' && (
                  <FormHelperText sx={{ color: 'error.main', mt: '-10px' }}>
                    {errors.confirm_password.message}
                  </FormHelperText>
                )}
              </FormControl>
            )}
            <SelectControlField label="Company *" fieldName="companyId" control={control} errors={errors} options={company} />
            <FormControl fullWidth>
              <Typography>
                {'Select Role *'.split('*').map((part: any, index: any) => (
                  <React.Fragment key={index}>
                    {part}
                    {index < 'Select Role *'.split('*').length - 1 && (
                      <span style={{ color: 'red' }}>*</span>
                    )}
                  </React.Fragment>
                ))}
              </Typography>
              <Controller
                name='id_role'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange, onBlur } }) => (
                  <PLDSelect
                    sx={{ mb: 8 }}
                    Options={roleOptions}
                    onChange={onChange}
                    onBlur={onBlur}
                    title='title'
                    fullWidth
                    value={value || ''}
                    error={Boolean(errors.id_role)}
                  />
                )}
              />
              {errors.id_role && typeof errors.id_role.message === 'string' && (
                <FormHelperText sx={{ marginTop: '-22px', mb: '10px', color: 'error.main' }}>
                  {errors.id_role.message}
                </FormHelperText>
              )}
            </FormControl>
            <Controller
              name='imageFile'
              control={control}
              rules={{ required: false }}
              render={({ field }) => (
                <>
                  <Typography >Image</Typography>
                  <SingleFileUpload
                    onDrop={(file: any) => {
                      setImageFile(file)
                      setImageShow(file)
                      field.onChange(file)
                    }}
                    onClick={removeimage}
                    imageFile={imageShow}
                    uploadedImage={imageFile}
                    handleImageURL={handleImageURLs}
                    error={Boolean(errors.imageFile)}
                    {...field}
                  />
                  {errors.imageFile && (
                    <FormHelperText sx={{ color: 'error.main' }}>Image is required</FormHelperText>
                  )}
                </>
              )}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <Button variant='contained' sx={{ mr: 3 }} type='submit' disabled={loading}>
                {!loading ? dialogTitle === 'Add' ? 'SUBMIT' : 'EDIT' : <span className='loader'></span>}
              </Button>
              <Button
                variant='outlined'
                color='secondary'
                onClick={() => {
                  toggleAddUserDrawer()
                  setImageShow(undefined)
                }}
              >
                Cancel
              </Button>
            </Box>
          </form>
        </Box>
      </Drawer>
      <DeleteDataModel isloading={loadingDelete} showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
    </Grid>
  )
}

export default UserList