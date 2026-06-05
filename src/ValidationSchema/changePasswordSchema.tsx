import * as yup from 'yup'

const changePasswordSchema = yup.object().shape({
  currentPassword: yup
    .string()
    .required('Current Password is a required field')
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      'Password should contain at least one uppercase, one lowercase, one special character, one digit, and be at least 8 characters long'
    ),
  newPasswordValue: yup
    .string()
    .required('New Password is a required field')
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      'Password should contain at least one uppercase, one lowercase, one special character, one digit, and be at least 8 characters long'
    ),
  confirmPasswordValue: yup
    .string()
    .required('Confirm Password is a required field')
    .oneOf([yup.ref('newPasswordValue')], 'Passwords must match')
})

export default changePasswordSchema
