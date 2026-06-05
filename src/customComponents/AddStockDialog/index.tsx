import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Grid,
  Chip,
  Alert,
} from '@mui/material';
import InputControlField from 'src/customComponents/InputControlledField';
import SelectControlField from 'src/customComponents/SelectControlledField';

const DiamondSchema = yup.object().shape({
  supplier_stock_id: yup.string().required('Supplier Stock ID is required'),
  shape: yup.string().required('Shape is required'),
  weight: yup.number().required('Weight is required').min(0.01, 'Weight must be greater than 0'),
  color: yup.string().nullable(),
  w_color: yup.string().nullable(),
  intensity: yup.string().nullable(),
  clarity: yup.string().required('Clarity is required'),
  lab: yup.string().nullable(),
  report: yup.string().nullable(),
  cost_per_carat: yup.number().required('Cost per carat is required').min(0.01, 'Cost per carat must be greater than 0'),
  rate: yup.number().required('Rate is required').min(0.01, 'Rate must be greater than 0'),
  notes: yup.string().nullable(),
}).test('color-or-w_color', '', function (values: any) {
  const { color, w_color } = values;
  if (!color && !w_color) {
    return new yup.ValidationError([
      this.createError({ path: 'color', message: 'Fancy Color or Color is required' }),
      this.createError({ path: 'w_color', message: 'Color or Fancy Color is required' }),
    ]);
  }

  if (color && w_color) {
    return new yup.ValidationError([
      this.createError({ path: 'color', message: 'Select only one: Fancy Color or Color' }),
      this.createError({ path: 'w_color', message: 'Select only one: Color or Fancy Color' }),
    ]);
  }

  return true;
});

const PacketSchema = yup.object().shape({
  supplier_stock_id: yup.string().required('Supplier Stock ID is required'),
  shape: yup.string().required('Shape is required'),
  color: yup.string().nullable(),
  w_color: yup.string().nullable(),
  clarity: yup.string().required('Clarity is required'),
  quantity: yup.number().nullable().transform((value, originalValue) => originalValue === '' ? null : value).min(1, 'Quantity must be at least 1'),
  weight: yup.number().required('Weight is required').min(0.01, 'Weight must be greater than 0'),
  measurement: yup.string().nullable(),
  cost_per_carat: yup.number().required('Cost per carat is required').min(0.01, 'Cost per carat must be greater than 0'),
  rate: yup.number().required('Rate is required').min(0.01, 'Rate must be greater than 0'),
  notes: yup.string().nullable(),
}).test('color-or-w_color', '', function (values: any) {
  const { color, w_color } = values;
  if (!color && !w_color) {
    return new yup.ValidationError([
      this.createError({ path: 'color', message: 'Fancy Color or Color is required' }),
      this.createError({ path: 'w_color', message: 'Color or Fancy Color is required' }),
    ]);
  }

  if (color && w_color) {
    return new yup.ValidationError([
      this.createError({ path: 'color', message: 'Select only one: Fancy Color or Color' }),
      this.createError({ path: 'w_color', message: 'Select only one: Color or Fancy Color' }),
    ]);
  }

  return true;
});

const defaultDiamondValues = {
  supplier_stock_id: '',
  shape: '',
  weight: 0,
  color: '',
  w_color: '',
  intensity: '',
  clarity: '',
  lab: '',
  report: '',
  cost_per_carat: 0,
  rate: 0,
  notes: ''
};

const defaultPacketValues = {
  supplier_stock_id: '',
  shape: '',
  color: '',
  w_color: '',
  clarity: '',
  quantity: null,
  weight: 0,
  measurement: '',
  cost_per_carat: 0,
  rate: 0,
  notes: ''
};

interface AddStockDialogProps {
  open: boolean;
  type: 'diamond' | 'packet';
  onClose: () => void;
  onSubmit: (data: any) => void;
  editingData?: any;
  masterData?: {
    shapeData?: any[];
    colorData?: any[];
    clarityData?: any[];
    labData?: any[];
    colorIntensityData?: any[];
    wColorData?: any[];
  };
  loading?: boolean;
  popupLabel?: string;
  stockStatus?: string;
}

const AddStockDialog: React.FC<AddStockDialogProps> = ({
  open,
  type,
  onClose,
  onSubmit,
  editingData,
  masterData,
  loading = false,
  popupLabel,
  stockStatus,
}) => {
  const isDiamond = type === 'diamond';

  const validationSchema = React.useMemo(
    () => (isDiamond ? (DiamondSchema as yup.ObjectSchema<any>) : (PacketSchema as yup.ObjectSchema<any>)),
    [isDiamond]
  );

  const {
    control,
    reset,
    watch,
    handleSubmit,
    formState: { errors }
  } = useForm<any>({
    defaultValues: isDiamond ? defaultDiamondValues : defaultPacketValues,
    resolver: yupResolver(validationSchema)
  });

  const colorValue = watch('color');
  const wColorValue = watch('w_color');
  const isFancyColorDisabled = Boolean(wColorValue) && !colorValue;
  const isWhiteColorDisabled = Boolean(colorValue) && !wColorValue;

  const stoneShapeData = masterData?.shapeData?.map((item: any) => ({
    value: item.id,
    label: item.name,
  })) || [];

  const diamondColorData = masterData?.colorData?.map((item: any) => ({
    value: item.id,
    label: item.name,
  })) || [];

  const diamondClarityData = masterData?.clarityData?.map((item: any) => ({
    value: item.id,
    label: item.name,
  })) || [];

  const diamondLabData = masterData?.labData?.map((item: any) => ({
    value: item.id,
    label: item.name,
  })) || [];

  const wColorData = masterData?.wColorData?.map((item: any) => ({
    value: item.id,
    label: item.name,
  })) || [];

  const colorIntensityData = masterData?.colorIntensityData?.map((item: any) => ({
    value: item.id,
    label: item.name,
  })) || [];

  React.useEffect(() => {
    const defaults = isDiamond ? defaultDiamondValues : defaultPacketValues;
    if (open && editingData) {
      reset({ ...editingData });
    } else if (open && !editingData) {
      reset(defaults);
    }
  }, [open, editingData, reset, isDiamond]);

  const handleFormSubmit = (data: any) => {
    onSubmit(data);
    const defaults = isDiamond ? defaultDiamondValues : defaultPacketValues;
    reset(defaults);
  };

  const handleClose = () => {
    const defaults = isDiamond ? defaultDiamondValues : defaultPacketValues;
    reset(defaults);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)'
        }
      }}
    >
      <DialogTitle sx={{
        pb: 2,
        pt: 3,
        px: 4,
        fontSize: '1.25rem',
        fontWeight: 600,
        borderColor: 'divider',
        background: (theme) => theme.palette.mode === 'light' ? '#f8f9fa' : '#1e1e1e'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {editingData ? `Edit ${isDiamond ? 'Diamond' : 'Packet'}` : `Add ${isDiamond ? 'Diamond' : 'Packet'}`}
          {popupLabel && (
            <Chip label={popupLabel} size="small" color="primary" variant="outlined" />
          )}
        </Box>
      </DialogTitle>
      <DialogContent sx={{ pt: 3, pb: 2, px: 4 }}>
        {stockStatus && stockStatus !== 'available' && (
          <Alert severity="warning" sx={{ mb: 2, mt: 1 }}>
            <strong>Stock Status: {stockStatus.charAt(0).toUpperCase() + stockStatus.slice(1)}</strong>
            <br />
            You can only edit <strong>Cost Per Carat</strong> for stocks where status is unavailable.
            Full editing is available only for <strong>available</strong> stones.
          </Alert>
        )}
        <Box component="form">
          <Grid container spacing={3}>
            {isDiamond ? (
              <>
                <Grid item xs={12} sm={6} md={4}>
                  <InputControlField
                    checkEValidation={false}
                    label='Supplier Stock ID *'
                    errors={errors}
                    fieldName='supplier_stock_id'
                    control={control}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <SelectControlField
                    label="Shape *"
                    fieldName="shape"
                    control={control}
                    errors={errors}
                    options={stoneShapeData}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <InputControlField
                    label='Weight (Carat) *'
                    type="number"
                    errors={errors}
                    fieldName='weight'
                    control={control}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <SelectControlField
                    label={`Fancy Color${!wColorValue ? ' *' : ''}`}
                    fieldName="color"
                    control={control}
                    errors={errors}
                    options={diamondColorData}
                    required={false}
                    disabled={isFancyColorDisabled}
                    disableClearable={false}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <SelectControlField
                    label={`Color${!colorValue ? ' *' : ''}`}
                    fieldName="w_color"
                    control={control}
                    errors={errors}
                    options={wColorData}
                    required={false}
                    disabled={isWhiteColorDisabled}
                    disableClearable={false}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <SelectControlField
                    label="Intensity"
                    fieldName="intensity"
                    control={control}
                    errors={errors}
                    options={colorIntensityData}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <SelectControlField
                    label="Clarity *"
                    fieldName="clarity"
                    control={control}
                    errors={errors}
                    options={diamondClarityData}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <SelectControlField
                    label="Lab"
                    fieldName="lab"
                    control={control}
                    errors={errors}
                    options={diamondLabData}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <InputControlField
                    checkEValidation={false}
                    label='Report Number'
                    errors={errors}
                    fieldName='report'
                    control={control}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <InputControlField
                    label='Cost Per Carat *'
                    type="number"
                    errors={errors}
                    fieldName='cost_per_carat'
                    control={control}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <InputControlField
                    label='Rate *'
                    type="number"
                    errors={errors}
                    fieldName='rate'
                    control={control}
                  />
                </Grid>
                <Grid item xs={12}>
                  <InputControlField
                    checkEValidation={false}
                    label='Notes'
                    errors={errors}
                    fieldName='notes'
                    control={control}
                    multiline
                  />
                </Grid>
              </>
            ) : (
              <>
                <Grid item xs={12} sm={6} md={4}>
                  <InputControlField
                    checkEValidation={false}
                    label='Supplier Stock ID *'
                    errors={errors}
                    fieldName='supplier_stock_id'
                    control={control}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <SelectControlField
                    label="Shape *"
                    fieldName="shape"
                    control={control}
                    errors={errors}
                    options={stoneShapeData}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <SelectControlField
                    label={`Fancy Color${!wColorValue ? ' *' : ''}`}
                    fieldName="color"
                    control={control}
                    errors={errors}
                    options={diamondColorData}
                    required={false}
                    disabled={isFancyColorDisabled}
                    disableClearable={false}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <SelectControlField
                    label={`Color${!colorValue ? ' *' : ''}`}
                    fieldName="w_color"
                    control={control}
                    errors={errors}
                    options={wColorData}
                    required={false}
                    disabled={isWhiteColorDisabled}
                    disableClearable={false}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <SelectControlField
                    label="Clarity *"
                    fieldName="clarity"
                    control={control}
                    errors={errors}
                    options={diamondClarityData}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <InputControlField
                    label='Qty (No of Pcs)'
                    type="number"
                    errors={errors}
                    fieldName='quantity'
                    control={control}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <InputControlField
                    label='Weight (Carat) *'
                    type="number"
                    errors={errors}
                    fieldName='weight'
                    control={control}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <InputControlField
                    checkEValidation={false}
                    label='Measurement'
                    errors={errors}
                    fieldName='measurement'
                    control={control}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <InputControlField
                    label='Cost Per Carat *'
                    type="number"
                    errors={errors}
                    fieldName='cost_per_carat'
                    control={control}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <InputControlField
                    label='Rate *'
                    type="number"
                    errors={errors}
                    fieldName='rate'
                    control={control}
                  />
                </Grid>
                <Grid item xs={12}>
                  <InputControlField
                    checkEValidation={false}
                    label='Notes'
                    errors={errors}
                    fieldName='notes'
                    control={control}
                    multiline
                  />
                </Grid>
              </>
            )}
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions sx={{
        px: 4,
        py: 3,
        borderColor: 'divider',
        background: (theme) => theme.palette.mode === 'light' ? '#f8f9fa' : '#1e1e1e',
        gap: 2
      }}>
        <Button
          onClick={handleClose}
          variant="outlined"
          color="secondary"
          disabled={loading}
          sx={{
            minWidth: 100,
            textTransform: 'none',
            fontWeight: 500
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit(handleFormSubmit)}
          variant="contained"
          color="primary"
          disabled={loading}
          sx={{
            minWidth: 120,
            textTransform: 'none',
            fontWeight: 600,
            boxShadow: 2,
            '&:hover': {
              boxShadow: 4
            }
          }}
        >
          {loading ? (
            <span className='loader'></span>
          ) : (
            editingData ? `Update ${isDiamond ? 'Diamond' : 'Packet'}` : `Add ${isDiamond ? 'Diamond' : 'Packet'}`
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddStockDialog;
