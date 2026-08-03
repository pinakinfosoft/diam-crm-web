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

const LeftPanel = styled(Box)(({ theme }) => ({
  flex: 1,
  display: 'none',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 40%, #0f3460 100%)',
  position: 'relative',
  overflow: 'hidden',
  [theme.breakpoints.up('md')]: {
    display: 'flex',
  },
}))

const RightPanel = styled(Box)(({ theme }) => ({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  background: theme.palette.mode === 'dark' ? '#1a1a2e' : '#ffffff',
  padding: theme.spacing(6),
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
    <Box sx={{ display: 'flex', minHeight: '100vh', width: '100%' }}>

      {/* ── Left branding panel ── */}
      <LeftPanel>
        {/* decorative circles */}
        <Box sx={{ position: 'absolute', top: -80, left: -80, width: 320, height: 320, borderRadius: '50%', background: 'rgba(188,81,129,0.12)', pointerEvents: 'none' }} />
        <Box sx={{ position: 'absolute', bottom: -60, right: -60, width: 240, height: 240, borderRadius: '50%', background: 'rgba(188,81,129,0.10)', pointerEvents: 'none' }} />
        <Box sx={{ position: 'absolute', top: '45%', left: '60%', width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />

        {/* diamond SVG icon */}
        <Box sx={{ mb: 4, opacity: 0.9 }}>
          <svg width='90' height='90' viewBox='0 0 90 90' fill='none' xmlns='http://www.w3.org/2000/svg'>
            <polygon points='45,5 85,35 45,85 5,35' fill='none' stroke='#BC5181' strokeWidth='2.5'/>
            <polygon points='45,5 85,35 45,40 5,35' fill='rgba(188,81,129,0.25)'/>
            <polygon points='45,40 85,35 45,85' fill='rgba(188,81,129,0.15)'/>
            <polygon points='45,40 5,35 45,85' fill='rgba(188,81,129,0.20)'/>
            <line x1='45' y1='5' x2='45' y2='85' stroke='#BC5181' strokeWidth='1' strokeOpacity='0.4'/>
            <line x1='5' y1='35' x2='85' y2='35' stroke='#BC5181' strokeWidth='1' strokeOpacity='0.4'/>
          </svg>
        </Box>

        <Typography variant='h3' sx={{ color: '#fff', fontWeight: 700, letterSpacing: 2, mb: 1, textAlign: 'center' }}>
          Silver Specialist
        </Typography>
        <Typography variant='h5' sx={{ color: '#BC5181', fontWeight: 600, letterSpacing: 4, mb: 3, textAlign: 'center' }}>
          INC
        </Typography>

        <Box sx={{ width: 60, height: 2, background: 'linear-gradient(to right, transparent, #BC5181, transparent)', mb: 3 }} />

        <Typography sx={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.95rem', textAlign: 'center', maxWidth: 280, lineHeight: 1.8, letterSpacing: 0.5 }}>
          Premium Diamond &amp; Jewellery<br />Management Platform
        </Typography>
      </LeftPanel>

      {/* ── Right form panel ── */}
      <RightPanel>
        <Box sx={{ width: '100%', maxWidth: 420 }}>

          {/* Logo + heading */}
          <Box sx={{ mb: 6, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Image src={SYSTEM_LOGO_MAIN} width={80} height={70} alt='SSI logo' style={{ marginBottom: 20 }} />
            <Typography variant='h5' sx={{ fontWeight: 700, mb: 0.5, textAlign: 'center' }}>
              Welcome back
            </Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem', textAlign: 'center' }}>
              Sign in to your {themeConfig.templateName} account
            </Typography>
          </Box>

          {/* Form */}
          <form noValidate autoComplete='off' onSubmit={handleSubmit(onSubmit)}>
            <FormControl fullWidth sx={{ mb: 3 }}>
              <Controller
                name='email'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange, onBlur } }) => (
                  <TextField
                    label='Email Address'
                    value={value}
                    onBlur={onBlur}
                    onChange={onChange}
                    error={Boolean(errors.email)}
                    placeholder='superadmin@ssi.in'
                    InputProps={{ sx: { borderRadius: 2 } }}
                  />
                )}
              />
              {errors.email && <FormHelperText sx={{ color: 'error.main' }}>{errors.email.message}</FormHelperText>}
            </FormControl>

            <FormControl fullWidth sx={{ mb: 2 }}>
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
                    sx={{ borderRadius: 2 }}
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
                <FormHelperText sx={{ color: 'error.main' }}>
                  {errors.password.message}
                </FormHelperText>
              )}
            </FormControl>

            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-end' }}>
              <LinkStyled href='/forgot-password-request/'>Forgot Password?</LinkStyled>
            </Box>

            <Button
              fullWidth
              type='submit'
              variant='contained'
              size='large'
              sx={{
                py: 1.5,
                borderRadius: 2,
                fontWeight: 600,
                fontSize: '1rem',
                letterSpacing: 0.5,
                background: 'linear-gradient(135deg, #BC5181 0%, #e8789f 100%)',
                boxShadow: '0 4px 20px rgba(188,81,129,0.35)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #a9446b 0%, #d4607f 100%)',
                  boxShadow: '0 6px 24px rgba(188,81,129,0.45)',
                },
              }}
            >
              Sign In
            </Button>
          </form>
        </Box>
      </RightPanel>
    </Box>
  )
}

LoginPage.getLayout = (page: ReactNode) => <BlankLayout>{page}</BlankLayout>

LoginPage.guestGuard = true

export default LoginPage
