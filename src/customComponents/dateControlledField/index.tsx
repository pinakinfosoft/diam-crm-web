import { FormControl, FormHelperText, TextField, Typography } from '@mui/material'
import React from 'react'
import { Controller } from 'react-hook-form'

const DateControlField = ({
    label,
    errors,
    fieldName,
    control,
    allowPast = false,
    minDate,
}: any) => {

    const today = new Date().toISOString().split('T')[0];
    const resolvedMinDate = (() => {
        if (allowPast) return minDate;
        if (minDate && minDate > today) return minDate;

        return today;
    })();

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
                rules={{ required: true }}
                render={({ field }: any) => (
                    <TextField
                        {...field}
                        type="date"
                        InputLabelProps={{ shrink: true }}
                        fullWidth
                        size="small"
                        error={Boolean(errors[fieldName])}
                        inputProps={{ min: resolvedMinDate || undefined }}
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

export default DateControlField
