import { Button, Grid, Typography } from "@mui/material";
import { Controller } from "react-hook-form";

export const FilterButton = ({ control, name, options, title, size, singleSelect }: any) => {

    return (
        <Grid container spacing={1.5}>
            <Grid item xs={12}>
                <Typography variant="body1" sx={{ pb: 1 }}>{title}</Typography>
            </Grid>
            <Controller
                name={name}
                control={control}
                render={({ field }) => {
                    const { value, onChange } = field;

                    return (
                        <Grid container spacing={1.5}>
                            {options?.map((color: any) => {
                                const isSelected = Array.isArray(value)
                                    ? value.includes(color?.value)
                                    : value === color?.value;

                                return (
                                    <Grid item xs={size ? size : 4} key={color?.value}>
                                        <Button
                                            variant={isSelected ? "contained" : "outlined"}
                                            fullWidth
                                            size="small"
                                            sx={{
                                                borderRadius: "8px",
                                                textTransform: "none",
                                                fontSize: "11px",
                                                fontWeight: isSelected ? 600 : 400,
                                                borderColor: isSelected ? "primary.main" : "#e0e0e0",
                                                bgcolor: isSelected ? "primary.main" : "white",
                                                height: "34px",
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                color: isSelected ? "white" : "text.primary",
                                                py: 0.5,
                                                boxShadow: isSelected ? '0 2px 4px rgba(0,0,0,0.1)' : 'none',
                                                '&:hover': {
                                                    borderColor: "primary.main",
                                                    bgcolor: isSelected ? "primary.dark" : "rgba(188, 81, 129, 0.04)",
                                                    boxShadow: isSelected ? '0 3px 6px rgba(0,0,0,0.15)' : '0 1px 3px rgba(0,0,0,0.1)',
                                                },
                                            }}
                                            onClick={() => {
                                                if (singleSelect) {
                                                    onChange(isSelected ? null : color?.value);
                                                } else {
                                                    const currentValue = Array.isArray(value) ? value : [];
                                                    const newValue = isSelected
                                                        ? currentValue.filter((v: any) => v !== color?.value)
                                                        : [...currentValue, color?.value];
                                                    onChange(newValue);
                                                }
                                            }}
                                        >
                                            {color?.label}
                                        </Button>
                                    </Grid>
                                );
                            })}
                        </Grid>
                    );
                }}
            />
        </Grid>
    );
};