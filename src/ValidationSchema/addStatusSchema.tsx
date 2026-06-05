import * as yup from 'yup'

const addStatusSchema = yup.object().shape({
  categoryName: yup.string().required('Category Name is required field'),
  order: yup
    .string()
    .required('Order is a required field')
    .matches(/^(?!0)(?:[1-9][0-9]*)$/, 'Write Valid Order')
})

export default addStatusSchema
