import { apiEndPoints } from 'src/AppConstants'
import { httpMethods, serviceMaker } from './ServiceWarpper'
import { UserType } from 'src/utils/enum'

export const LOGIN = (payload: any) => serviceMaker(`${apiEndPoints.LOGIN}?user_type=${UserType?.Admin}`, httpMethods.POST, payload)