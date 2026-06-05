// ** React Imports
import { useState, SyntheticEvent, Fragment, useEffect, ChangeEvent } from 'react'

// ** Next Import
import { useRouter } from 'next/router'

// ** MUI Imports
import Box from '@mui/material/Box'
import Menu from '@mui/material/Menu'
import Badge from '@mui/material/Badge'
import Avatar from '@mui/material/Avatar'
import Divider from '@mui/material/Divider'
import { styled } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import MenuItem, { MenuItemProps } from '@mui/material/MenuItem'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

// ** Context
import { useAuth } from 'src/hooks/useAuth'

// ** Type Imports
import { Settings } from 'src/@core/context/settingsContext'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import {
  Button,
  Card,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Modal,
  TextField
} from '@mui/material'
import { toast } from 'react-hot-toast'
import { CHANGE_PASSWORD } from 'src/services/AdminServices'
import { appErrors } from 'src/AppConstants'
import { getAdminProfileAvatar } from 'src/utils/sharedFunction'
import { yupResolver } from '@hookform/resolvers/yup'
import { Controller, useForm } from 'react-hook-form'
import changePasswordSchema from 'src/ValidationSchema/changePasswordSchema'

interface Props {
  settings: Settings
}

// ** Styled Components
const BadgeContentSpan = styled('span')(({ theme }) => ({
  width: 8,
  height: 8,
  borderRadius: '50%',
  backgroundColor: theme.palette.success.main,
  boxShadow: `0 0 0 2px ${theme.palette.background.paper}`
}))

const MenuItemStyled = styled(MenuItem)<MenuItemProps>(({ theme }) => ({
  '&:hover .MuiBox-root, &:hover .MuiBox-root svg': {
    color: theme.palette.primary.main
  }
}))

const UserDropdown = (props: Props) => {
  // ** Props
  const { settings } = props

  // constant
  const imageEndPoint = process.env.NEXT_PUBLIC_IMG_ENDPOINT

  // ** States
  const [anchorEl, setAnchorEl] = useState<Element | null>(null)
  const [open, setOpen] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPasswordValue, setNewPasswordValue] = useState<string>('')
  const [confirmPasswordValue, setConfirmPasswordValue] = useState<string>('')
  const [showNewPasswordValue, setShowNewPasswordValue] = useState<boolean>(false)
  const [showConfirmPasswordValue, setShowConfirmPasswordValue] = useState<boolean>(false)

  const [showCurrentPasswordValue, setShowCurrentPasswordValue] = useState<boolean>(false)

  const [error, setError] = useState<string>('')

  // ** Hooks
  const router = useRouter()
  const { logout } = useAuth()

  // ** Vars
  const { direction } = settings

  const handleDropdownOpen = (event: SyntheticEvent) => {
    setAnchorEl(event.currentTarget)
  }

  const userData = localStorageUtils.getUserInfo()
  const userAvatar = localStorageUtils.getUserAvatar()

  const userId = userData && userData.id

  const handleDropdownClose = (url?: string) => {
    if (url) {
      router.push(url)
    }
    setAnchorEl(null)
  }

  const handleClickShowConfirmPassword = () => {
    setShowConfirmPasswordValue(!showConfirmPasswordValue)
  }

  const handleClickShowNewPassword = () => {
    setShowNewPasswordValue(!showNewPasswordValue)
  }

  const handleClickShowCurrentPassword = () => {
    setShowCurrentPasswordValue(!showCurrentPasswordValue)
  }

  const styles = {
    px: 4,
    py: 1.75,
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    color: 'text.primary',
    textDecoration: 'none',
    '& svg': {
      mr: 2.5,
      color: 'text.primary'
    }
  }

  const handleModel = () => {
    setError('')
    setOpen(!open)
    handleDropdownClose()
    setNewPasswordValue('')
    setConfirmPasswordValue('')
    setShowConfirmPasswordValue(false)
    setShowNewPasswordValue(false)
  }

  const handleLogout = () => {
    logout()
    handleDropdownClose()
  }

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm({
    resolver: yupResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPasswordValue: '',
      confirmPasswordValue: ''
    }
  })

  ////////////////// API //////////////////

  const onSubmit = async (data: any) => {
    const { currentPassword, newPasswordValue } = data
    const payload = {
      id: userId,
      oldPassword: currentPassword,
      newPassword: newPasswordValue
    }

    try {
      const response = await CHANGE_PASSWORD(payload, userId)
      if (response.code === 200 || response.code === '200') {
        toast.success(response.message)
        handleModel()
        reset()
      } else {
        setError(response.message)
      }
    } catch (error: any) {
      setError(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    if (open === false) {
      reset()
    }
  }, [open])

  return (
    <Fragment>

      <Badge
        overlap="circular"
        onClick={handleDropdownOpen}
        sx={{ ml: 2, cursor: 'pointer' }}
        badgeContent={<BadgeContentSpan />}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
      >
        <Avatar
          alt="User Avatar"
          onClick={handleDropdownOpen}
          sx={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            objectFit: 'cover',
          }}
          src={
            userAvatar !== null && userAvatar !== undefined
              ? userAvatar
              : '/images/OML/omp-logo.svg'
          }
        />
      </Badge>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => handleDropdownClose()}
        sx={{ '& .MuiMenu-paper': { width: 'auto', mt: 4.5 } }}
        anchorOrigin={{ vertical: 'bottom', horizontal: direction === 'ltr' ? 'right' : 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: direction === 'ltr' ? 'right' : 'left' }}
      >
        <Box sx={{ py: 1.75, px: 6 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Badge
              overlap='circular'
              badgeContent={<BadgeContentSpan />}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right'
              }}
            >
              <Avatar
                alt={userData && userData.first_name}
                src={
                  userAvatar !== null
                    ? userAvatar
                    : '/images/OML/omp-logo.svg'
                }
                sx={{ width: '2.7rem', height: '2.5rem' }}
              />
            </Badge>
            <Box sx={{ display: 'flex', ml: 2.5, alignItems: 'flex-start', flexDirection: 'column' }}>
              <Typography sx={{ fontWeight: 200 }}>
                {userData && userData.user_type ? userData && userData.email : userData && userData.email}
              </Typography>
              <Typography variant='body2'>{userData?.user_type}</Typography>
            </Box>
          </Box>
        </Box>
        <Divider sx={{ my: theme => `${theme.spacing(2)} !important` }} />
        <MenuItemStyled sx={{ p: 0 }} onClick={() => handleModel()}>
          <Box sx={styles}>
            <Icon icon='mdi:password-outline' />
            Change Password
          </Box>
        </MenuItemStyled>
        {/* <Divider sx={{ my: theme => `${theme.spacing(2)} !important` }} /> */}
        <MenuItemStyled onClick={handleLogout} sx={{ py: 2, '& svg': { mr: 2, fontSize: '1.375rem' } }}>
          <Icon icon='tabler:logout' />
          Logout
        </MenuItemStyled>
      </Menu>
      <Fragment>
        <Dialog open={open} onClose={handleModel} maxWidth='xs' fullWidth>
          <DialogTitle>Change Password</DialogTitle>
          <DialogContent>
            <form onSubmit={handleSubmit(onSubmit)}>
              {/* Current Password */}
              <Controller
                name='currentPassword'
                control={control}
                render={({ field }) => (
                  <TextField
                    sx={{ mt: 5 }}
                    fullWidth
                    label='Current Password'
                    defaultValue=''
                    size='small'
                    id='icons-adornment-password'
                    type={showCurrentPasswordValue ? 'text' : 'password'}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position='end'>
                          <IconButton
                            edge='end'
                            onClick={handleClickShowCurrentPassword}
                            aria-label='toggle password visibility'
                          >
                            <Icon fontSize='1.25rem' icon={showCurrentPasswordValue ? 'tabler:eye' : 'tabler:eye-off'} />
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                    autoComplete='new-password'
                    {...field}
                    error={Boolean(errors.currentPassword)}
                    helperText={errors.currentPassword?.message}
                  />
                )}
              />

              {/* New Password */}
              <Controller
                name='newPasswordValue'
                control={control}
                render={({ field }) => (
                  <TextField
                    sx={{ mt: 5 }}
                    fullWidth
                    label='New Password'
                    defaultValue=''
                    size='small'
                    id='icons-adornment-password'
                    type={showNewPasswordValue ? 'text' : 'password'}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position='end'>
                          <IconButton
                            edge='end'
                            onClick={handleClickShowNewPassword}
                            aria-label='toggle password visibility'
                          >
                            <Icon fontSize='1.25rem' icon={showNewPasswordValue ? 'tabler:eye' : 'tabler:eye-off'} />
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                    autoComplete='new-password'
                    {...field}
                    error={Boolean(errors.newPasswordValue)}
                    helperText={errors.newPasswordValue?.message}
                  />
                )}
              />

              {/* Confirm New Password */}
              <Controller
                name='confirmPasswordValue'
                control={control}
                render={({ field }) => (
                  <TextField
                    sx={{ mt: 5 }}
                    fullWidth
                    size='small'
                    label='Confirm New Password'
                    defaultValue=''
                    id='icons-adornment-password'
                    type={showConfirmPasswordValue ? 'text' : 'password'}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position='end'>
                          <IconButton
                            edge='end'
                            onClick={handleClickShowConfirmPassword}
                            onMouseDown={e => e.preventDefault()}
                            aria-label='toggle password visibility'
                          >
                            <Icon
                              fontSize='1.25rem'
                              icon={showConfirmPasswordValue ? 'tabler:eye' : 'tabler:eye-off'}
                            />
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                    autoComplete='off'
                    {...field}
                    error={Boolean(errors.confirmPasswordValue)}
                    helperText={errors.confirmPasswordValue?.message}
                  />
                )}
              />

              {error && <Box sx={{ color: 'red', mt: 4, fontSize: '12px' }}>{error}</Box>}

              <DialogActions className='dialog-actions-dense' sx={{ marginTop: 5 }}>
                <Button type='submit' variant='contained'>
                  Save
                </Button>
                <Button type='button' variant='outlined' onClick={handleModel} sx={{}}>
                  Cancel
                </Button>
              </DialogActions>
            </form>
          </DialogContent>
        </Dialog>
      </Fragment>
    </Fragment>
  )
}

export default UserDropdown
