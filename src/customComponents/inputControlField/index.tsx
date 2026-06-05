import { FormControl, FormHelperText, TextField, Typography } from '@mui/material'
import React from 'react'
import { Controller } from 'react-hook-form'
import { FIELD_REQUIRED } from 'src/AppConstants'

const InputControlField = ({ disabled, label, type, onChange, value, errors, fieldName, control, maxRows, multiline, InputProps, required = true, placeholder }: any) => {

  return (
    <>
      <FormControl fullWidth sx={{ mb: 4 }}>
        <Typography>
          {label.split('*').map((part: any, index: any) => (
            <React.Fragment key={index}>
              {part}
              {index < label.split('*').length - 1 && (
                <span style={{ color: 'red' }}>*</span>
              )}
            </React.Fragment>
          ))}
        </Typography>
        <Controller
          name={fieldName}
          control={control}
          rules={{ required: required }}
          render={({ field }: any) => (
            <TextField 
              InputProps={InputProps} 
              type={type} 
              size='small' 
              disabled={disabled} 
              maxRows={maxRows} 
              multiline={multiline} 
              error={Boolean(errors[fieldName])} 
              placeholder={placeholder}
              {...field} 
            />
          )}
        />
        {errors[fieldName] ? (
          <FormHelperText sx={{ color: 'error.main' }}>
            {String(errors[fieldName].message || FIELD_REQUIRED)}
          </FormHelperText>
        ) : (
          ''
        )}
      </FormControl>
    </>
  )
}

export default InputControlField
