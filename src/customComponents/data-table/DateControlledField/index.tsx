import { FormControl, FormHelperText, TextField, Typography } from '@mui/material';
import { Controller } from 'react-hook-form';

const DateControlField = ({
    label,
    errors,
    fieldName,
    control,
}: any) => {
    return (
        <FormControl size='small' fullWidth sx={{ mb: 4 }} error={Boolean(errors[fieldName])}>
            <Typography style={{ color: errors[fieldName] ? 'red' : 'inherit' }}>{label}</Typography>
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
                    />
                )}
            />
            {errors[fieldName] && (
                <FormHelperText>{errors[fieldName]?.message}</FormHelperText>
            )}
        </FormControl>
    );
};

export default DateControlField;
