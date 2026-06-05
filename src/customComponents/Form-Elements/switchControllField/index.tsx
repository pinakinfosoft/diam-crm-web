import { Box, FormControl, FormHelperText, Switch, Tooltip, Typography } from '@mui/material';
import { Controller } from 'react-hook-form';

const SwitchControlField = ({
    label,
    errors,
    fieldName,
    control,
}: any) => {
    return (
        <FormControl fullWidth sx={{ mb: 4, display: 'flex', }} component="fieldset">
            <Box sx={{ display: 'flex', alignItems: 'center' }}>

                <Typography style={{ color: errors[fieldName] ? 'red' : 'inherit' }}>
                    {label} :-
                </Typography>
                <Controller
                    name={fieldName}
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                        <Tooltip title="Enable/Disable">
                            <Switch
                                checked={field.value === '1'}
                                onChange={(event) => field.onChange(event.target.checked ? '1' : '0')}
                                sx={{
                                    '& .MuiSwitch-switchBase': {
                                        padding: 2,
                                        marginTop: '2px',
                                        marginLeft: '1px',
                                        '&.Mui-checked': {
                                            marginTop: '2px',
                                            transform: 'translateX(11px)',
                                            marginRight: '1px',
                                        },
                                    },
                                }}
                            />
                        </Tooltip>
                    )}
                />
            </Box>

            {errors[fieldName] && (
                <FormHelperText sx={{ color: 'error.main' }}>
                    {errors[fieldName]?.message}
                </FormHelperText>
            )}
        </FormControl>
    );
};

export default SwitchControlField;
