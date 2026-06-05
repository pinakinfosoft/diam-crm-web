// ----- React Imports ----- //
import { useState, ReactNode, MouseEvent } from 'react'

// ----- Next Imports ----- //
import Link from 'next/link'

// ----- MUI Components ----- //
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Checkbox from '@mui/material/Checkbox'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import InputLabel from '@mui/material/InputLabel'
import IconButton from '@mui/material/IconButton'
import Box, { BoxProps } from '@mui/material/Box'
import FormControl from '@mui/material/FormControl'
import useMediaQuery from '@mui/material/useMediaQuery'
import OutlinedInput from '@mui/material/OutlinedInput'
import { styled, useTheme } from '@mui/material/styles'
import FormHelperText from '@mui/material/FormHelperText'
import InputAdornment from '@mui/material/InputAdornment'
import MuiFormControlLabel, { FormControlLabelProps } from '@mui/material/FormControlLabel'

// ----- Icon Imports ----- //
import Icon from 'src/@core/components/icon'

// ----- Third Party Imports ----- //
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

// ----- Hooks ----- //
import { useAuth } from 'src/hooks/useAuth'
import useBgColor from 'src/@core/hooks/useBgColor'
import { useSettings } from 'src/@core/hooks/useSettings'

// ----- Configs ----- //
import themeConfig from 'src/configs/themeConfig'

// ----- Layout Import ----- //
import BlankLayout from 'src/@core/layouts/BlankLayout'

// ----- Demo Imports ----- //
import FooterIllustrationsV2 from 'src/views/pages/auth/FooterIllustrationsV2'
import AuthIllustrationV1Wrapper from 'src/views/pages/auth/AuthIllustrationV1Wrapper'
import { Card, CardContent } from '@mui/material'
import { toast } from 'react-hot-toast'
import { DEFAULT_STATUS_CODE_SUCCESS, UNAUTHORIZED_ACCESS_CODE_SUCCESS } from 'src/AppConstants'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import { SYSTEM_LOGO_MAIN } from 'src/AppConfig'
import { LOGIN } from 'src/services/AuthServices'
import Image from 'next/image'

// ----- Styled Components ----- //
const LoginIllustration = styled('img')(({ theme }) => ({
  zIndex: 2,
  maxHeight: 680,
  marginTop: theme.spacing(12),
  marginBottom: theme.spacing(12),
  [theme.breakpoints.down(1540)]: {
    maxHeight: 550
  },
  [theme.breakpoints.down('lg')]: {
    maxHeight: 500
  }
}))

const RightWrapper = styled(Box)<BoxProps>(({ theme }) => ({
  width: '100%',
  [theme.breakpoints.up('md')]: {
    maxWidth: 450
  },
  [theme.breakpoints.up('lg')]: {
    maxWidth: 600
  },
  [theme.breakpoints.up('xl')]: {
    maxWidth: 750
  }
}))

const LinkStyled = styled(Link)(({ theme }) => ({
  fontSize: '0.875rem',
  textDecoration: 'none',
  color: theme.palette.primary.main
}))

const FormControlLabel = styled(MuiFormControlLabel)<FormControlLabelProps>(({ theme }) => ({
  '& .MuiFormControlLabel-label': {
    fontSize: '0.875rem',
    color: theme.palette.text.secondary
  }
}))

const schema = yup.object().shape({
  email: yup
    .string()
    .required('Email is required')
    .matches(/^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/, 'Please enter valid email'),
  password: yup.string()
              .required('Password is a required field')
              .matches(
                  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                  'Password should contain at least one uppercase, one lowercase, one special character, one digit, and be at least 8 characters long'
              ),
})

const defaultValues = {
  password: '',
  email: ''
}

interface FormData {
  email: string
  password: string
}

const LoginPage = () => {
  // ----- Hooks ----- //
  const auth = useAuth()
  const theme = useTheme()
  const bgColors = useBgColor()
  const { settings } = useSettings()
  const hidden = useMediaQuery(theme.breakpoints.down('md'))

  // ----- Vars ----- //
  const { skin } = settings

  // ----- State ----- //
  const [rememberMe, setRememberMe] = useState<boolean>(true)
  const [showPassword, setShowPassword] = useState<boolean>(false)

  const {
    control,
    setError,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues,
    mode: 'onBlur',
    resolver: yupResolver(schema)
  })

  // ----- LOGIN Api ----- //
  const onSubmit = async (data: FormData) => {
    const { email, password } = data
    try {
      const data = await LOGIN({ email: email, password })

      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        if (data?.data !== null) {
          localStorageUtils.setAccessToken(data.data.token.token, data.data.token.refreshToken)
          localStorageUtils.setUserRole({
            roleId: data?.data?.userDetails?.id_role,
            roleName: data?.data?.userDetails?.user_type
          })
          localStorageUtils.setUserInfo(data?.data?.userDetails)
          localStorageUtils.setUserAvatar(data?.data?.userDetails?.image_path)
          auth.login({ email, password, rememberMe }, () => {
            setError('email', {
              type: 'manual',
              message: 'Email or Password is invalid'
            })
          })
          toast.success(data?.message)
        }else{
          toast.error(data?.message)
        }
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      if (e?.data?.code === UNAUTHORIZED_ACCESS_CODE_SUCCESS) {
        localStorageUtils.removeAcessToken()
      }
      toast.error(e?.data?.message)
    }

    // auth.login({ email, password, rememberMe }, () => {
    //   setError('email', {
    //     type: 'manual',
    //     message: 'Email or Password is invalid'
    //   })
    // })
  }

  const imageSource = skin === 'bordered' ? 'auth-v2-login-illustration-bordered' : 'auth-v2-login-illustration'

  return (
    <Box className='content-center'>
      <AuthIllustrationV1Wrapper>
        <Card>
          <CardContent sx={{ p: theme => `${theme.spacing(10.5, 8, 8)} !important` }}>
            <Box sx={{ mb: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Image src={SYSTEM_LOGO_MAIN} width={90} height={80} alt='logo image' />
            </Box>
            <Box sx={{ mb: 6 }}>
              <Typography variant='h6' sx={{ mb: 1.5 }}>
                {`Welcome to ${themeConfig.templateName}! 👋🏻`}
              </Typography>
              <Typography sx={{ color: 'text.secondary' }}>
                Please sign-in to your account and start the adventure
              </Typography>
            </Box>
            <form noValidate autoComplete='off' onSubmit={handleSubmit(onSubmit)}>
              <FormControl fullWidth sx={{ mb: 4 }}>
                <Controller
                  name='email'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <TextField
                      size='small'
                      label='Email'
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={Boolean(errors.email)}
                      placeholder='superadmin@ompl.in'
                    />
                  )}
                />
                {errors.email && <FormHelperText sx={{ color: 'error.main' }}>{errors.email.message}</FormHelperText>}
              </FormControl>
              <FormControl fullWidth sx={{ mb: 1.5 }} size='small'>
                <InputLabel htmlFor='auth-login-v2-password' error={Boolean(errors.password)}>
                  Password
                </InputLabel>
                <Controller
                  name='password'
                  control={control}
                  rules={{ required: true }}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <OutlinedInput
                      value={value}
                      onBlur={onBlur}
                      label='Password'
                      onChange={onChange}
                      id='auth-login-v2-password'
                      error={Boolean(errors.password)}
                      type={showPassword ? 'text' : 'password'}
                      endAdornment={
                        <InputAdornment position='end'>
                          <IconButton
                            edge='end'
                            onMouseDown={e => e.preventDefault()}
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            <Icon icon={showPassword ? 'tabler:eye' : 'tabler:eye-off'} fontSize={20} />
                          </IconButton>
                        </InputAdornment>
                      }
                    />
                  )}
                />
                {errors.password && (
                  <FormHelperText sx={{ color: 'error.main' }} id=''>
                    {errors.password.message}
                  </FormHelperText>
                )}
              </FormControl>
              <Box
                sx={{
                  mb: 1.75,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                {/* <LinkStyled href='/reset-password'>Reset Password</LinkStyled> */}
                <LinkStyled href='/forgot-password-request/'>Forgot Password?</LinkStyled>

                {/* <FormControlLabel
                  label='Remember Me'
                  control={<Checkbox checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} />}
                /> */}
              </Box>
              <Button
                fullWidth
                type="submit"
                variant="contained"
                sx={{
                  mt: 4,
                  background: 'linear-gradient(to right, #BC5181, #FBB2D2)',
                  color: '#fff',
                  transition: 'background 0.5s ease',
                  '&:hover': {
                    background: 'linear-gradient(to right, #A9446B, #F993B8)',
                  },
                }}
              >
                Login
              </Button>


            </form>
          </CardContent>
        </Card>
      </AuthIllustrationV1Wrapper>
    </Box>
  )
}

LoginPage.getLayout = (page: ReactNode) => <BlankLayout>{page}</BlankLayout>

LoginPage.guestGuard = true

export default LoginPage
