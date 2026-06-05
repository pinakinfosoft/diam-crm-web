import { FormControl, FormHelperText, TextField, Typography } from '@mui/material'
import React from 'react'
import { Controller } from 'react-hook-form'

const InputControlField = ({
  label,
  type,
  errors,
  fieldName,
  control,
  maxLength,
  multiline,
  disabled,
  roundOff = false,
  checkEValidation = true,
  required = true
}: any) => {

  return (
    <FormControl fullWidth sx={{ mb: 2 }}>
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
            {...field}
            value={field.value ?? ''}
            disabled={disabled}
            multiline={!!multiline}
            type="text"
            size="small"
            inputProps={{
              maxLength: maxLength,
              onKeyDown: (e) => {
                if (checkEValidation && ["e", "E", "+", "-"].includes(e.key)) {
                  e.preventDefault();
                }
              }
            }}
            onChange={(e) => {
              const value = e.target.value;
              if (roundOff) {
                const regex = /^\d*\.?\d{0,2}$/;
                if (!regex.test(value)) return;
              }
              field.onChange(value);
            }}
            error={Boolean(errors[fieldName])}
            InputLabelProps={{
              sx: { color: 'rgba(0, 0, 0, 0.5)' },
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
              }
            }}
          />
        )}
      />
      {errors[fieldName] && (
        <FormHelperText sx={{ color: 'error.main' }}>
          {errors[fieldName]?.message}
        </FormHelperText>
      )}
    </FormControl>
  )
}

export default InputControlField
