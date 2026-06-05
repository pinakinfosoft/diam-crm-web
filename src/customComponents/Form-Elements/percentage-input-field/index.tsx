import { FormControl, FormHelperText, TextField, Typography } from '@mui/material'
import React from 'react'
import { Controller } from 'react-hook-form'

const PercentageInputField = ({
    label,
    errors,
    fieldName,
    control,
    disabled
}: any) => {

    return (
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
                rules={{
                    required: 'This field is required',
                    min: { value: 0, message: 'Value must be at least 0%' },
                    max: { value: 100, message: 'Value cannot exceed 100%' },
                    pattern: { value: /^[0-9]*$/, message: 'Only numbers are allowed' }
                }}
                render={({ field }: any) => (
                    <TextField
                        {...field}
                        disabled={disabled}
                        type="number"
                        size="small"
                        inputProps={{
                            min: 0,
                            max: 100,
                            step: 1
                        }}
                        error={Boolean(errors[fieldName])}
                        InputLabelProps={{
                            sx: { color: 'rgba(0, 0, 0, 0.5)' },
                        }}
                        onChange={(e) => {
                            const value = e.target.value;
                            if (value === '') {
                                field.onChange(value);
                            } else {
                                const numValue = Math.max(0, Math.min(100, Number(value)));
                                field.onChange(numValue);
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

export default PercentageInputField
