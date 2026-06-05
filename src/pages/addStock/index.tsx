/* eslint-disable react-hooks/exhaustive-deps */
import { yupResolver } from '@hookform/resolvers/yup'
import { CardContent, Typography, Grid, Card, Divider, Button, Box, CircularProgress, Fade, Collapse } from '@mui/material'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import { useRouter } from 'next/router'
import React, { useEffect, useState, useRef, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import InputControlField from 'src/customComponents/InputControlledField'
import SelectControlField from 'src/customComponents/SelectControlledField'
import BackArrow from 'src/customComponents/components/back-arrow'
import { COMPANY_LIST, GET_All_MASTER_FILTER, STOCK_ADD, STOCK_DETAIL, STOCK_EDIT, ADD_MASTER } from 'src/services/AdminServices'
import * as yup from 'yup'

const AddStock = () => {

    // ---- state ---- //

    const [decodedId, setDecodedId] = useState<any>()
    const [masterData, setMasterData] = useState<Record<string, any>>({});
    const [company, setCompany] = useState([])
    const [loading, setLoading] = useState(false)
    const [fetchingCertificate, setFetchingCertificate] = useState(false)
    const [certificateFetchStatus, setCertificateFetchStatus] = useState<'idle' | 'success' | 'error'>('idle')
    const [diamondOptionNames, setDiamondOptionNames] = useState<Record<string, string[]>>({})
    const isInitialDataLoad = useRef(false)
    const lastAutofillCertificateId = useRef<string | null>(null)
    const activeCertificateRequestRef = useRef(0)
    const pendingSetValues = useRef<Array<{ field: string, value: any }>>([])
    const [shouldApplyPendingValues, setShouldApplyPendingValues] = useState(false)

    // ---- const ---- //

    const route = useRouter()
    const { stockId }: any = route.query
    const stoneShapeData = useMemo(() => masterData?.shapeData?.map((item: any) => ({
        value: item.id,
        label:
            item.name,
    })), [masterData?.shapeData]);
    const defaultOptionNames: Record<string, string[]> = {
        whitecolor: ['D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O-P', 'Q-R', 'S-T', 'U-V', 'W-X', 'Y-Z'],
        fancyColor: ['Yellow', 'Pink', 'Blue', 'Red', 'Green', 'Purple', 'Orange', 'Violet', 'Gray', 'Black', 'Brown', 'Champagne', 'Cognac', 'Chameleon', 'White', 'Other'],
        colorIntensity: ['Faint', 'Very Light', 'Light', 'Fancy Light', 'Fancy', 'Fancy Dark', 'Fancy Intense', 'Fancy Vivid', 'Fancy Deep'],
        colorOvertone: ['None', 'Yellow', 'Yellowish', 'Pink', 'Pinkish', 'Blue', 'Blueish', 'Red', 'Reddish', 'Green', 'Greenish', 'Purple', 'Purplish', 'Orange', 'Orangy', 'Violet', 'Violetish', 'Gray', 'Grayish', 'Black', 'Brown', 'Brownish', 'Champagne', 'Cognac', 'Chameleon', 'White', 'Other']
    };
    const optionKeyAliases: Record<string, string[]> = {
        color: ['color', 'whitecolor', 'whiteColor'],
        whitecolor: ['whitecolor', 'whiteColor', 'color'],
        fancyIntensity: ['fancyIntensity', 'colorIntensity'],
        colorIntensity: ['colorIntensity', 'fancyIntensity'],
        fancyOvertone: ['fancyOvertone', 'colorOvertone'],
        colorOvertone: ['colorOvertone', 'fancyOvertone'],
    };
    const cutData = useMemo(() => masterData?.cutData?.map((item: any) => ({
        value: item.id,
        label:
            item.name,
    })), [masterData?.cutData]);

    const diamondColorData = useMemo(() => masterData?.colorData?.map((item: any) => ({
        value: item.id,
        label:
            item.name,
    })), [masterData?.colorData]);

    const colorData = useMemo(() => masterData?.colorIntensityData?.map((item: any) => ({
        value: item.id,
        label:
            item.name,
    })), [masterData?.colorIntensityData]);

    const diamondClarityData = useMemo(() => masterData?.clarityData?.map((item: any) => ({
        value: item.id,
        label:
            item.name,
    })), [masterData?.clarityData]);

    const diamondLabData = useMemo(() => masterData?.labData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    })), [masterData?.labData]);

    const diamondPolishData = useMemo(() => masterData?.polishData?.map((item: any) => ({
        value: item.id,
        label:
            item.name,
    })), [masterData?.polishData]);

    const diamondSymmetryData = useMemo(() => masterData?.symmetryData?.map((item: any) => ({
        value: item.id,
        label:
            item.name,
    })), [masterData?.symmetryData]);

    const diamondFluoreData = useMemo(() => masterData?.fluorescenceData?.map((item: any) => ({
        value: item.id,
        label:
            item.name,
    })), [masterData?.fluorescenceData]);

    const growth_type_data = useMemo(() => masterData?.growthTypeData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    })), [masterData?.growthTypeData]);

    const eye_clea_data = useMemo(() => masterData?.eyeCleanData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    })), [masterData?.eyeCleanData]);

    const wColorData = useMemo(() => masterData?.wColorData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    })), [masterData?.wColorData]);

    const treatment_data = useMemo(() => masterData?.treatmentData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    })), [masterData?.treatmentData]);

    const country_data = useMemo(() => masterData?.countryData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    })), [masterData?.countryData]);

    const state_data = useMemo(() => masterData?.stateData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    })), [masterData?.stateData]);

    const city_data = useMemo(() => masterData?.cityData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    })), [masterData?.cityData]);

    const schema = yup.object().shape({
        stockId: yup.string().required("Stock ID is required"),
        shape: yup.string().required("Shape is required"),
        color: yup.string().nullable(),
        quantity: yup
            .number()
            .required("Quantity is required")
            .typeError("Quantity must be a number"),
        rate: yup
            .number()
            .typeError("Rate must be a number")
            .required("Rate is required"),
        cost_per_carat: yup
            .number()
            .transform((value, originalValue) => (originalValue === "" ? null : value))
            .nullable()
            .typeError("Cost per Carat must be a number"),
        company: yup.string().required("Company is required"),
        weight: yup
            .number()
            .typeError("Weight must be a number")
            .required("Weight is required"),
        report: yup.string().nullable(),
        tableValue: yup
            .number()
            .transform((value, originalValue) => (originalValue === "" ? null : value))
            .nullable()
            .typeError("Table Value must be a number"),
        depthValue: yup
            .number()
            .transform((value, originalValue) => (originalValue === "" ? null : value))
            .nullable()
            .typeError("Depth Value must be a number"),
        ratio: yup
            .number()
            .transform((value, originalValue) => (originalValue === "" ? null : value))
            .nullable()
            .typeError("Ratio must be a number"),
        measurementLength: yup
            .number()
            .transform((value, originalValue) => (originalValue === "" ? null : value))
            .nullable()
            .typeError("Measurement Length must be a number"),
        measurementWidth: yup
            .number()
            .transform((value, originalValue) => (originalValue === "" ? null : value))
            .nullable()
            .typeError("Measurement Width must be a number"),
        measurementDepth: yup
            .number()
            .transform((value, originalValue) => (originalValue === "" ? null : value))
            .nullable()
            .typeError("Measurement Depth must be a number"),
        status: yup.string().nullable(),
        colorIntensity: yup.string().nullable(),
        clarity: yup.string().nullable(),
        lab: yup.string().nullable(),
        polish: yup.string().nullable(),
        symmetry: yup.string().nullable(),
        color_over_tone: yup.string().nullable(),
        video: yup.string().url("Video must be a valid URL").nullable(),
        image: yup.string().url("Image must be a valid URL").nullable(),
        certificate: yup.string().url("Certificate must be a valid URL").nullable(),
        fluorescence: yup.string().nullable(),
        sieve_size: yup.string().nullable(),
        userComments: yup.string().nullable(),
        adminComments: yup.string().nullable(),
        localLocation: yup.string().nullable(),
        growthType: yup.string().nullable(),
        eyeClean: yup.string().nullable(),
        treatment: yup.string().nullable(),
        country: yup.string().nullable(),
        city: yup.string().nullable(),
        state: yup.string().nullable(),
        cut: yup.string().nullable(),
        w_color: yup.string().nullable(),
        girdle: yup.string().nullable(),
        crown: yup.string().nullable(),
        pavilion: yup.string().nullable(),
        culet: yup.string().nullable(),
        bgm: yup.string().nullable(),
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

    const defaultValues = {
        stockId: '',
        quantity: '',
        rate: '',
        cost_per_carat: '',
        company: '',
        weight: '',
        report: '',
        tableValue: '',
        depthValue: '',
        ratio: '',
        measurementLength: '',
        measurementWidth: '',
        measurementDepth: '',
        status: '',
        shape: '',
        color: '',
        colorIntensity: '',
        clarity: '',
        lab: '',
        polish: '',
        symmetry: '',
        fluorescence: '',
        video: '',
        image: '',
        certificate: '',
        userComments: '',
        adminComments: '',
        localLocation: '',
        color_over_tone: '',
        sieve_size: '',
        growthType: '',
        eyeClean: '',
        treatment: '',
        country: '',
        city: '',
        state: '',
        cut: '',
        w_color: '',
        girdle: '',
        crown: '',
        pavilion: '',
        culet: '',
        bgm: ''
    };

    const {
        control,
        setValue,
        getValues,
        reset,
        handleSubmit,
        watch,
        formState: { errors }
    } = useForm({
        defaultValues,
        resolver: yupResolver(schema as any),
    })

    const certificateValue = watch('certificate');
    const colorValue = watch('color');
    const wColorValue = watch('w_color');
    const isFancyColorDisabled = Boolean(wColorValue) && !colorValue;
    const isWhiteColorDisabled = Boolean(colorValue) && !wColorValue;
    const measurementLength = watch('measurementLength');
    const measurementWidth = watch('measurementWidth');

    const option = [
        {
            "value": "available",
            "label": "Available",
        },
        {
            "value": "sold",
            "label": "Sold",
        },
        {
            "value": "memo",
            "label": "Memo",
        },
    ]

    const certificateAutofillFields = [
        'report',
        'quantity',
        'weight',
        'shape',
        'color',
        'w_color',
        'colorIntensity',
        'color_over_tone',
        'clarity',
        'polish',
        'symmetry',
        'fluorescence',
        'cut',
        'tableValue',
        'depthValue',
        'ratio',
        'measurementLength',
        'measurementWidth',
        'measurementDepth',
        'girdle',
        'crown',
        'pavilion',
        'culet',
        'lab',
    ] as const

    // ---- function ---- //

    const clearCertificateAutoFilledValues = () => {
        certificateAutofillFields.forEach(field => {
            setValue(field as any, '', {
                shouldValidate: false,
                shouldDirty: true,
            });
        });
    }

    const extractIGICertificateId = (url: string): string | null => {
        if (!url) return null;
        if (!url.includes('igi.org')) return null;
        const match = url.match(/[?&]r=([^&]+)/);

        return match ? match[1] : null;
    };

    const getMasterTypeMapping = (masterType: string): { fieldName: string; dataKey: string } => {
        const mappings: Record<string, { fieldName: string; dataKey: string }> = {
            'stone_shape_master': { fieldName: 'shape', dataKey: 'shapeData' },
            'diamond_color_master': { fieldName: 'color', dataKey: 'colorData' },
            'white_color_master': { fieldName: 'w_color', dataKey: 'wColorData' },
            'diamond_clarity_master': { fieldName: 'clarity', dataKey: 'clarityData' },
            'color_intensity_master': { fieldName: 'colorIntensity', dataKey: 'colorIntensityData' },
            'polish_master': { fieldName: 'polish', dataKey: 'polishData' },
            'symmetry_master': { fieldName: 'symmetry', dataKey: 'symmetryData' },
            'fluorescence_master': { fieldName: 'fluorescence', dataKey: 'fluorescenceData' },
            'growth_type_master': { fieldName: 'growthType', dataKey: 'growthTypeData' },
            'lab_master': { fieldName: 'lab', dataKey: 'labData' },
            'treatment_master': { fieldName: 'treatment', dataKey: 'treatmentData' },
            'eye_clean': { fieldName: 'eyeClean', dataKey: 'eyeCleanData' },
        };

        return mappings[masterType] || { fieldName: '', dataKey: '' };
    };

    const createMasterDataIfNotExists = async (name: string, masterType: string, dataKey: string, sortCode?: string, fieldName?: string) => {
        try {
            const formdata = new FormData();
            formdata.append('name', name);
            formdata.append('master_type', masterType);
            if (sortCode) {
                formdata.append('sort_code', sortCode);
            }
            const response = await ADD_MASTER(formdata);
            if (response.code === 200 || response.code === '200') {
                toast.success(`${name} added to ${masterType}`);
                try {
                    const filterResponse = await GET_All_MASTER_FILTER();
                    if (filterResponse.code === 200 || filterResponse.code === '200') {
                        setMasterData(filterResponse?.data);
                        const mapping = getMasterTypeMapping(masterType);
                        const targetFieldName = fieldName || mapping.fieldName;
                        const targetDataKey = dataKey || mapping.dataKey;
                        if (targetFieldName && targetDataKey && filterResponse?.data?.[targetDataKey]) {
                            const newlyAddedItem = filterResponse.data[targetDataKey].find((item: any) =>
                                item.name.toLowerCase() === name.toLowerCase()
                            );
                            if (newlyAddedItem && newlyAddedItem.id) {
                                setValue(targetFieldName as any, newlyAddedItem.id, {
                                    shouldValidate: true,
                                    shouldDirty: true
                                });
                                toast.success(`${name} automatically selected`);
                            }
                        }
                    }
                } catch (filterError) {
                    console.error('Error refreshing master data:', filterError);
                }

                return { id: response?.data?.id, isNew: true };
            } else {
                console.error(`Failed to add ${name} to ${masterType}:`, response.message);

                return null;
            }
        } catch (error: any) {
            console.error(`Error adding ${name} to ${masterType}:`, error);

            return null;
        }
    };

    const normalizeText = (value: string) =>
        (value || '')
            .toString()
            .toLowerCase()
            .replace(/&/g, ' and ')
            .replace(/\./g, ' ')
            .replace(/[^a-z0-9-]+/g, ' ')
            .trim()
            .replace(/\s+/g, ' ');

    const compactText = (value: string) => normalizeText(value).replace(/[\s-]+/g, '');

    const uniqCandidates = (values: Array<string | null | undefined>) => {
        const seen = new Set<string>();
        const result: string[] = [];

        values
            .filter((value): value is string => Boolean(value && value.trim()))
            .forEach(value => {
                const normalizedKey = compactText(value);
                if (!normalizedKey || seen.has(normalizedKey)) return;
                seen.add(normalizedKey);
                result.push(value.trim());
            });

        return result;
    };



    const getOptionArray = (key: string): string[] => {
        const possibleKeys = optionKeyAliases[key] || [key];

        for (const optionKey of possibleKeys) {
            const options = diamondOptionNames?.[optionKey];
            if (Array.isArray(options) && options.length > 0) {
                return options;
            }
        }

        for (const optionKey of possibleKeys) {
            const options = defaultOptionNames?.[optionKey];
            if (Array.isArray(options) && options.length > 0) {
                return options;
            }
        }

        return [];
    };

    const getOptionMatch = (rawValue: string, options: string[]): string | null => {
        if (!rawValue || !options.length) return null;

        const normalizedRaw = normalizeText(rawValue);
        const paddedRaw = ` ${normalizedRaw} `;
        const compactRaw = compactText(rawValue);
        const rankedOptions = [...options].sort((a, b) => normalizeText(b).length - normalizeText(a).length);

        const exactMatch = rankedOptions.find(option => compactText(option) === compactRaw);
        if (exactMatch) return exactMatch;

        const includedMatch = rankedOptions.find(option => {
            const normalizedOption = normalizeText(option);

            return normalizedOption ? paddedRaw.includes(` ${normalizedOption} `) : false;
        });
        if (includedMatch) return includedMatch;

        return rankedOptions.find(option => compactRaw.includes(compactText(option))) || null;
    };

    const getLastOptionMatch = (rawValue: string, options: string[]): string | null => {
        if (!rawValue || !options.length) return null;

        const normalizedRaw = ` ${normalizeText(rawValue)} `;
        let bestOption: string | null = null;
        let bestIndex = -1;
        let bestLength = -1;

        options.forEach(option => {
            const normalizedOption = normalizeText(option);
            if (!normalizedOption) return;

            const index = normalizedRaw.lastIndexOf(` ${normalizedOption} `);
            if (index > bestIndex || (index === bestIndex && normalizedOption.length > bestLength)) {
                bestOption = option;
                bestIndex = index;
                bestLength = normalizedOption.length;
            }
        });

        return bestOption;
    };

    const getMasterItemByCandidates = (dataKey: string, candidates: string[]) => {
        const dataList = masterData?.[dataKey];
        if (!Array.isArray(dataList) || !candidates.length) return null;

        for (const candidate of candidates) {
            const match = dataList.find((item: any) => compactText(item?.name || '') === compactText(candidate));
            if (match) return match;
        }

        for (const candidate of candidates) {
            const normalizedCandidate = normalizeText(candidate);
            const match = dataList.find((item: any) => {
                const normalizedItem = normalizeText(item?.name || '');



                return normalizedItem.includes(normalizedCandidate) || normalizedCandidate.includes(normalizedItem);
            });

            if (match) return match;
        }

        return null;
    };

    const getGradeAliases = (value: string): string[] => {
        const aliasMap: Record<string, string[]> = {
            ex: ['EX', 'Excellent', 'Excelent'],
            vg: ['VG', 'Very Good'],
            gd: ['GD', 'Good'],
            fr: ['FR', 'Fair'],
            pr: ['PR', 'Poor'],
            id: ['ID', 'Ideal'],
        };

        const normalizedValue = normalizeText(value);
        const matchedEntry = Object.values(aliasMap).find(aliases =>
            aliases.some(alias => normalizeText(alias) === normalizedValue)
        );

        return matchedEntry || [value];
    };

    const setMasterFieldValue = async (
        fieldName: string,
        dataKey: string,
        candidates: Array<string | null | undefined>,
        masterType?: string
    ) => {
        const safeCandidates = uniqCandidates(candidates);
        if (!safeCandidates.length) return false;

        const matchedItem = getMasterItemByCandidates(dataKey, safeCandidates);
        if (matchedItem?.id) {
            setValue(fieldName as any, matchedItem.id, {
                shouldValidate: true,
                shouldDirty: true
            });

            return true;
        }

        if (masterType) {
            await createMasterDataIfNotExists(safeCandidates[0], masterType, dataKey, safeCandidates[0], fieldName);

            return true;
        }

        return false;
    };

    const getCertificateValueByKeys = (certData: any, keys: string[]) => {
        for (const key of keys) {
            const value = certData?.[key];
            if (value === undefined || value === null) continue;
            const textValue = String(value).trim();
            if (textValue) return textValue;
        }

        return '';
    };

    const applyColorFromCertificate = async (rawColorGrade: string, rawColorOvertone?: string) => {
        const colorGrade = (rawColorGrade || '').trim();
        if (!colorGrade) return;
        const explicitOvertone = (rawColorOvertone || '').trim();

        const fancyIntensityOptions = getOptionArray('fancyIntensity');
        const fancyColorOptions = getOptionArray('fancyColor').filter(item => normalizeText(item) !== 'other');
        const fancyOvertoneOptions = getOptionArray('fancyOvertone').filter(item => {
            const normalized = normalizeText(item);

            return normalized !== 'none' && normalized !== 'other';
        });
        const whiteColorOptions = getOptionArray('color');
        const fancyIntensityMatch =
            getOptionMatch(colorGrade, fancyIntensityOptions) ||
            (normalizeText(colorGrade).startsWith('fancy') ? 'Fancy' : null);
        const fancyColorMatch = getOptionMatch(colorGrade, fancyColorOptions);
        const looksFancy =
            normalizeText(colorGrade).startsWith('fancy') ||
            Boolean(fancyIntensityMatch) ||
            Boolean(fancyColorMatch && normalizeText(fancyColorMatch) !== 'white');

        if (looksFancy) {
            setValue('w_color', '');

            const fancyColor = getLastOptionMatch(colorGrade, fancyColorOptions) || fancyColorMatch;
            const fancyOvertoneCandidates = fancyOvertoneOptions.filter(item =>
                compactText(item) !== compactText(fancyColor || '')
            );
            const fancyOvertone = explicitOvertone
                ? getOptionMatch(explicitOvertone, fancyOvertoneCandidates) ||
                getLastOptionMatch(explicitOvertone, fancyOvertoneCandidates) ||
                explicitOvertone
                : '';

            if (fancyIntensityMatch) {
                await setMasterFieldValue('colorIntensity', 'colorIntensityData', [fancyIntensityMatch, colorGrade], 'color_intensity_master');
            }

            if (fancyColor) {
                await setMasterFieldValue('color', 'colorData', [fancyColor, colorGrade], 'diamond_color_master');
            } else {
                await setMasterFieldValue('color', 'colorData', [colorGrade], 'diamond_color_master');
            }

            setValue('color_over_tone', fancyOvertone || '', {
                shouldValidate: false,
                shouldDirty: true
            });

            return;
        }

        setValue('color', '');
        setValue('colorIntensity', '');
        setValue('color_over_tone', '', {
            shouldValidate: false,
            shouldDirty: true
        });

        const whiteColor = getOptionMatch(colorGrade, whiteColorOptions);
        await setMasterFieldValue('w_color', 'wColorData', [whiteColor, colorGrade], 'white_color_master');
    };

    const fetchIGICertificate = async (certificateId: string, requestId: number) => {
        setFetchingCertificate(true);
        setCertificateFetchStatus('idle');
        try {
            const response = await fetch(`/api/certificate/${encodeURIComponent(certificateId)}`);
            if (requestId !== activeCertificateRequestRef.current) {
                return;
            }
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            if (requestId !== activeCertificateRequestRef.current) {
                return;
            }
            if (Array.isArray(data) && data.length > 0) {
                const certData = data[0];
                if (certData.Label === 'Result' && certData.Value === 'Not Found') {
                    setCertificateFetchStatus('error');
                    toast.error('IGI Certificate not found');
                    setTimeout(() => setCertificateFetchStatus('idle'), 3000);
                    lastAutofillCertificateId.current = null;

                    return;
                }
                await autoFillFromCertificate(certData, certificateId);
                if (requestId !== activeCertificateRequestRef.current) {
                    return;
                }
                lastAutofillCertificateId.current = certificateId;
                setCertificateFetchStatus('success');
                toast.success('Certificate data loaded successfully');
                setTimeout(() => setCertificateFetchStatus('idle'), 3000);
            } else {
                setCertificateFetchStatus('error');
                toast.error('No certificate data found');
                setTimeout(() => setCertificateFetchStatus('idle'), 3000);
                lastAutofillCertificateId.current = null;
            }
        } catch (error) {
            if (requestId !== activeCertificateRequestRef.current) {
                return;
            }
            setCertificateFetchStatus('error');
            toast.error('Failed to fetch certificate data');
            setTimeout(() => setCertificateFetchStatus('idle'), 3000);
            lastAutofillCertificateId.current = null;
        } finally {
            if (requestId === activeCertificateRequestRef.current) {
                setFetchingCertificate(false);
            }
        }
    };

    const autoFillFromCertificate = async (certData: any, certificateId: string) => {
        if (certificateId) {
            setValue('report', certificateId);
        }
        if (certData['NO_OF_STONES']) {
            const quantity = parseInt(String(certData['NO_OF_STONES']).replace(/[^0-9]/g, ''), 10);
            if (!isNaN(quantity)) {
                setValue('quantity', quantity.toString());
            }
        }
        if (certData['CARAT WEIGHT']) {
            const weight = parseFloat(String(certData['CARAT WEIGHT']).replace(/[^0-9.]/g, ''));
            if (!isNaN(weight)) {
                setValue('weight', weight.toString());
            }
        }
        if (certData['SHAPE AND CUT']) {
            const shapeAndCut = String(certData['SHAPE AND CUT']).trim();
            const shapeOptions = getOptionArray('shape').filter(item => normalizeText(item) !== 'more');
            const shapeMatch = getOptionMatch(shapeAndCut, shapeOptions) || getLastOptionMatch(shapeAndCut, shapeOptions);
            const firstShapeToken = shapeAndCut.split(/\s+/)[0];

            await setMasterFieldValue('shape', 'shapeData', [shapeMatch, firstShapeToken, shapeAndCut], 'stone_shape_master');
        }
        const colorGradeValue = getCertificateValueByKeys(certData, ['COLOR GRADE']);
        const colorOvertoneValue = getCertificateValueByKeys(certData, ['COLOR OVERTONE', 'FANCY OVERTONE', 'OVERTONE']);

        if (colorGradeValue) {
            await applyColorFromCertificate(colorGradeValue, colorOvertoneValue);
        }
        if (certData['CLARITY GRADE']) {
            const clarityGrade = String(certData['CLARITY GRADE']).trim();
            const clarityOption = getOptionMatch(clarityGrade, getOptionArray('clarity'));

            await setMasterFieldValue('clarity', 'clarityData', [clarityOption, clarityGrade.replace(/\s+/g, ''), clarityGrade], 'diamond_clarity_master');
        }
        if (certData['POLISH']) {
            const polish = String(certData['POLISH']).trim();
            const polishOption = getOptionMatch(polish, getOptionArray('polish'));

            await setMasterFieldValue(
                'polish',
                'polishData',
                [polishOption, ...getGradeAliases(polishOption || polish), ...getGradeAliases(polish), polish],
                'polish_master'
            );
        }
        if (certData['SYMMETRY']) {
            const symmetry = String(certData['SYMMETRY']).trim();
            const symmetryOption = getOptionMatch(symmetry, getOptionArray('symmetry'));

            await setMasterFieldValue(
                'symmetry',
                'symmetryData',
                [symmetryOption, ...getGradeAliases(symmetryOption || symmetry), ...getGradeAliases(symmetry), symmetry],
                'symmetry_master'
            );
        }
        if (certData['FLUORESCENCE']) {
            const fluorescence = String(certData['FLUORESCENCE']).trim();
            const fluorescenceOption = getOptionMatch(fluorescence, getOptionArray('fluorescence'));

            await setMasterFieldValue('fluorescence', 'fluorescenceData', [fluorescenceOption, fluorescence], 'fluorescence_master');
        }

        const cutGradeFromCert = certData['CUT GRADE'] || certData['CUT'];
        if (cutGradeFromCert) {
            const cutGrade = String(cutGradeFromCert).trim();
            const cutOption = getOptionMatch(cutGrade, getOptionArray('cut'));

            await setMasterFieldValue(
                'cut',
                'cutData',
                [cutOption, ...getGradeAliases(cutOption || cutGrade), ...getGradeAliases(cutGrade), cutGrade],
                'diamond_cut_master'
            );
        }
        if (certData['Table Size']) {
            const tableValue = parseFloat(String(certData['Table Size']).replace('%', '').replace(/[^0-9.]/g, ''));
            if (!isNaN(tableValue)) {
                setValue('tableValue', tableValue.toString());
            }
        }
        if (certData['Total Depth']) {
            const depthValue = parseFloat(String(certData['Total Depth']).replace('%', '').replace(/[^0-9.]/g, ''));
            if (!isNaN(depthValue)) {
                setValue('depthValue', depthValue.toString());
            }
        }
        if (certData['Measurements']) {
            const measurementStr = certData['Measurements'].replace(' mm', '').trim();
            if (measurementStr.includes(' - ')) {
                const parts = measurementStr.split(' x ');
                if (parts.length === 2) {
                    const rangeParts = parts[0].split(' - ').map(parseFloat);
                    const depth = parseFloat(parts[1]);
                    if (rangeParts.length === 2 && !isNaN(rangeParts[0]) && !isNaN(rangeParts[1])) {
                        const avgRange = (rangeParts[0] + rangeParts[1]) / 2;
                        setValue('measurementLength', rangeParts[0].toString());
                        setValue('measurementWidth', rangeParts[1].toString());
                    }
                    if (!isNaN(depth)) {
                        setValue('measurementDepth', depth.toString());
                    }
                }
            } else {
                const measurements = measurementStr.split(' x ');
                if (measurements.length === 3) {
                    const [length, width, depth] = measurements.map(parseFloat);
                    if (!isNaN(length)) setValue('measurementLength', length.toString());
                    if (!isNaN(width)) setValue('measurementWidth', width.toString());
                    if (!isNaN(depth)) setValue('measurementDepth', depth.toString());
                }
            }
        }
        if (certData['Girdle Thickness']) {
            setValue('girdle', certData['Girdle Thickness']);
        }
        if (certData['Crown Height']) {
            setValue('crown', certData['Crown Height']);
        }
        if (certData['Pavilion Depth']) {
            setValue('pavilion', certData['Pavilion Depth']);
        }
        if (certData['Culet']) {
            setValue('culet', certData['Culet']);
        }

        await setMasterFieldValue('lab', 'labData', [getOptionMatch('IGI', getOptionArray('lab')), 'IGI'], 'lab_master');
    };

    const handleRedirect = () => {
        route.push('/bulkUpload');
    }

    const handleRedirectEdit = () => {
        route.push('/bulkUpload?edit=true');
    }

    const getStock = async (decodedId: any) => {
        try {
            const data = await STOCK_DETAIL(decodedId);
            if (data?.code === 200 || data?.code === '200') {
                isInitialDataLoad.current = true
                setValue('stockId', data?.data?.stock_id)
                setValue('quantity', data?.data?.quantity)
                setValue('rate', data?.data?.rate)
                setValue('cost_per_carat', data?.data?.cost_per_carat)
                setValue('company', data?.data?.company_id)
                setValue('weight', data?.data?.weight)
                setValue('report', data?.data?.report)
                setValue('tableValue', data?.data?.table_value)
                setValue('depthValue', data?.data?.depth_value)
                setValue('ratio', data?.data?.ratio)
                setValue('measurementLength', data?.data?.measurement_length)
                setValue('measurementWidth', data?.data?.measurement_width)
                setValue('measurementDepth', data?.data?.measurement_depth)
                setValue('status', data?.data?.status)
                setValue('shape', data?.data?.shape)
                setValue('color', data?.data?.color)
                setValue('colorIntensity', data?.data?.color_intensity)
                setValue('clarity', data?.data?.clarity)
                setValue('lab', data?.data?.lab)
                setValue('polish', data?.data?.polish)
                setValue('symmetry', data?.data?.symmetry)
                setValue('fluorescence', data?.data?.fluorescence)
                setValue('video', data?.data?.video)
                setValue('image', data?.data?.image)
                setValue('certificate', data?.data?.certificate)
                setValue('userComments', data?.data?.user_comments)
                setValue('adminComments', data?.data?.admin_comments)
                setValue('localLocation', data?.data?.local_location)
                setValue('color_over_tone', data?.data?.color_over_tone)
                setValue('sieve_size', data?.data?.sieve_size)
                setValue('growthType', data?.data?.growth_type)
                setValue('eyeClean', data?.data?.eye_clean)
                setValue('treatment', data?.data?.treatment)
                setValue('country', data?.data?.country)
                setValue('city', data?.data?.city)
                setValue('state', data?.data?.state)
                setValue('cut', data?.data?.cut)
                setValue('w_color', data?.data?.w_color ? String(data?.data?.w_color) : '')
                setValue('girdle', data?.data?.girdle)
                setValue('crown', data?.data?.crown)
                setValue('pavilion', data?.data?.pavilion)
                setValue('culet', data?.data?.culet)
                setValue('bgm', data?.data?.bgm)
                setTimeout(() => {
                    isInitialDataLoad.current = false
                }, 100)
            } else {
                return toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || 'ERROR');
        }

        return false;
    };

    const editApi = async (data: any, stockId: number) => {
        setLoading(true)
        let id
        if (data?.certificate) {
            id = data?.certificate.slice(data?.certificate.indexOf("?r=") + 3);
        }
        const payload: any = {
            stock_id: data?.stockId,
            shape: data?.shape,
            color: data?.color,
            weight: data?.weight,
            rate: data?.rate,
            quantity: data?.quantity,
            company_id: data?.company,
            status: data?.status,
            video: data.video ? data.video : '',
            image: data.image ? data.image : '',
            ...(data?.report
                ? { report: data.report, certificate: `https://www.igi.org/verify-your-report/?r=${data.report}` }
                : data?.certificate
                    ? { certificate: data.certificate, report: id }
                    : { report: 0, certificate: '' }),
            table_value: data.tableValue ? data.tableValue : 0,
            depth_value: data.depthValue ? data.depthValue : 0,
            ratio: data?.ratio ? String(data?.ratio) : '',
            measurement_width: data.measurementWidth ? data.measurementWidth : 0,
            measurement_depth: data.measurementDepth ? data.measurementDepth : 0,
            measurement_length: data.measurementLength ? data.measurementLength : 0,
            user_comments: data.userComments ? data.userComments : '',
            admin_comments: data.adminComments ? data.adminComments : '',
            local_location: data.localLocation ? data.localLocation : '',
            ...(data?.cost_per_carat && { cost_per_carat: data.cost_per_carat }),
            ...(data?.growthType && { growth_type: data.growthType }),
            ...(data?.eyeClean && { eye_clean: data.eyeClean }),
            ...(data?.treatment && { treatment: data.treatment }),
            ...(data?.country && { country: data.country }),
            ...(data?.city && { city: data.city }),
            ...(data?.state && { state: data.state }),
            ...(data?.colorIntensity && { color_intensity: data.colorIntensity }),
            ...(data?.clarity && { clarity: data.clarity }),
            ...(data?.lab && { lab: data.lab }),
            ...(data?.polish && { polish: data.polish }),
            ...(data?.cut && { cut: data.cut }),
            ...(data?.symmetry && { symmetry: data.symmetry }),
            ...(data?.fluorescence && { fluorescence: data.fluorescence }),
            ...(data?.color_over_tone && { color_over_tone: data.color_over_tone }),
            ...(data?.sieve_size && { sieve_size: data.sieve_size }),
            ...(data?.w_color && data.w_color !== 'null' && { w_color: data.w_color }),
            ...(data?.girdle && { girdle: data.girdle }),
            ...(data?.crown && { crown: data.crown }),
            ...(data?.pavilion && { pavilion: data.pavilion }),
            ...(data?.culet && { culet: data.culet }),
            ...(data?.bgm && { bgm: data.bgm }),
        }
        try {
            const data = await STOCK_EDIT(payload, stockId)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                window.close()
                reset()
            } else {
                return toast.error(data.message, {
                    position: 'top-center'
                })
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
                position: 'top-center'
            })
        } finally {
            setLoading(false)
        }

        return false
    }

    const addApi = async (data: any) => {
        setLoading(true)
        let id
        if (data?.certificate) {
            id = data?.certificate.slice(data?.certificate.indexOf("?r=") + 3);
        }
        const payload: any = {
            stock_id: data?.stockId,
            shape: data?.shape,
            color: data?.color,
            weight: data?.weight,
            rate: data?.rate,
            quantity: data?.quantity,
            company_id: data?.company,
            status: data?.status,
            ...(data?.cost_per_carat && { cost_per_carat: data.cost_per_carat }),
            ...(data?.growthType && { growth_type: data.growthType }),
            ...(data?.eyeClean && { eye_clean: data.eyeClean }),
            ...(data?.treatment && { treatment: data.treatment }),
            ...(data?.country && { country: data.country }),
            ...(data?.city && { city: data.city }),
            ...(data?.state && { state: data.state }),
            ...(data?.cut && { cut: data.cut }),
            ...(data?.colorIntensity && { color_intensity: data.colorIntensity }),
            ...(data?.clarity && { clarity: data.clarity }),
            ...(data?.lab && { lab: data.lab }),
            ...(data?.report && { report: data.report }),
            ...(data?.polish && { polish: data.polish }),
            ...(data?.symmetry && { symmetry: data.symmetry }),
            ...(data?.video && { video: data.video }),
            ...(data?.image && { image: data.image }),
            ...(data?.measurementWidth && { measurement_width: data.measurementWidth }),
            ...(data?.measurementDepth && { measurement_depth: data.measurementDepth }),
            ...(data?.measurementLength && { measurement_length: data.measurementLength }),
            ...(data?.tableValue && { table_value: data.tableValue }),
            ...(data?.depthValue && { depth_value: data.depthValue }),
            ...(data?.ratio && { ratio: String(data?.ratio) }),
            ...(data?.userComments && { user_comments: data.userComments }),
            ...(data?.adminComments && { admin_comments: data.adminComments }),
            ...(data?.localLocation && { local_location: data.localLocation }),
            ...(data?.fluorescence && { fluorescence: data.fluorescence }),
            ...(data?.report
                ? { report: data.report, certificate: `https://www.igi.org/verify-your-report/?r=${data.report}` }
                : data?.certificate
                    ? { certificate: data.certificate, report: id }
                    : {}),
            ...(data?.color_over_tone && { color_over_tone: data.color_over_tone }),
            ...(data?.sieve_size && { sieve_size: data.sieve_size }),
            ...(data?.w_color && data.w_color !== 'null' && { w_color: data.w_color }),
            ...(data?.girdle && { girdle: data.girdle }),
            ...(data?.crown && { crown: data.crown }),
            ...(data?.pavilion && { pavilion: data.pavilion }),
            ...(data?.culet && { culet: data.culet }),
            ...(data?.bgm && { bgm: data.bgm }),
        }
        try {
            const data = await STOCK_ADD(payload)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                window.close()
                reset()
            } else {
                return toast.error(data.message, {
                    position: 'top-center'
                })
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        } finally {
            setLoading(false)
        }

        return false
    }

    const onSubmit = (data: any) => {
        if (decodedId === undefined) {
            addApi(data)
        } else {
            editApi(data, decodedId)
        }
    }

    const handleCancel = () => {
        window.close()
    };

    const getAllCompany = async () => {
        try {
            const data = await COMPANY_LIST()
            if (data.code === 200 || data.code === '200') {
                const options = data?.data?.map((item: any) => ({
                    value: item.id,
                    label: item.name,
                }));
                setCompany(options)
            } else {
                return toast.error(data.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }

        return false
    }

    const getAllMasterDataApi = async () => {
        try {
            const data = await GET_All_MASTER_FILTER();
            if (data.code === 200 || data.code === '200') {
                setMasterData(data?.data);
            } else {
                toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    };

    // ---- useEffect ---- //

    useEffect(() => {
        getAllMasterDataApi()
    }, []);

    useEffect(() => {
        const loadDiamondOptionNames = async () => {
            try {
                const response = await fetch('/Json/diamond-filter-option-names.json');
                if (!response.ok) {
                    throw new Error(`Failed to load option map: ${response.status}`);
                }
                const data = await response.json();
                setDiamondOptionNames(data || {});
            } catch (error) {
                console.error('Failed to load diamond filter option names', error);
            }
        };

        loadDiamondOptionNames();
    }, []);

    useEffect(() => {
        if (shouldApplyPendingValues && pendingSetValues.current.length > 0) {
            const timer = setTimeout(() => {
                pendingSetValues.current.forEach(({ field, value }) => {
                    setValue(field as any, value, { shouldValidate: false, shouldDirty: true });
                    const formValue = getValues(field as any);
                });
                pendingSetValues.current = [];
                setShouldApplyPendingValues(false);
            }, 100);

            return () => clearTimeout(timer);
        }
    }, [shouldApplyPendingValues, diamondColorData, colorData, stoneShapeData, diamondClarityData, diamondPolishData, diamondSymmetryData, diamondFluoreData, setValue, getValues]);

    useEffect(() => {
        if (stockId) {
            const decoded = Buffer.from(stockId as string, 'base64').toString(
                'utf-8',
            )
            setDecodedId(decoded)
        }
    }, [stockId])

    useEffect(() => {
        if (isInitialDataLoad.current) {
            return;
        }

        const certificateInput = (certificateValue || '').trim();
        if (!certificateInput) {
            if (lastAutofillCertificateId.current) {
                activeCertificateRequestRef.current += 1;
                clearCertificateAutoFilledValues();
                lastAutofillCertificateId.current = null;
            }
            setCertificateFetchStatus('idle');

            return;
        }

        const certificateId = extractIGICertificateId(certificateInput);
        if (!certificateId) {
            if (lastAutofillCertificateId.current) {
                activeCertificateRequestRef.current += 1;
                clearCertificateAutoFilledValues();
                lastAutofillCertificateId.current = null;
            }
            setCertificateFetchStatus('idle');

            return;
        }

        if (certificateId === lastAutofillCertificateId.current) {
            return;
        }

        const timeoutId = setTimeout(() => {
            activeCertificateRequestRef.current += 1;
            const requestId = activeCertificateRequestRef.current;
            clearCertificateAutoFilledValues();
            lastAutofillCertificateId.current = null;
            fetchIGICertificate(certificateId, requestId);
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [certificateValue]);

    useEffect(() => {
        if (measurementLength && measurementWidth) {
            const lengthVal = parseFloat(measurementLength);
            const widthVal = parseFloat(measurementWidth);

            if (!isNaN(lengthVal) && !isNaN(widthVal) && widthVal !== 0) {
                const calculatedRatio = (lengthVal / widthVal).toFixed(2);
                setValue('ratio', calculatedRatio, {
                    shouldValidate: false,
                    shouldDirty: true
                });
            }
        }
    }, [measurementLength, measurementWidth, setValue]);

    useEffect(() => {
        if (decodedId) {
            getStock(decodedId);
        }
    }, [decodedId])

    useEffect(() => {
        getAllCompany()
    }, [])

    useEffect(() => {
        if (decodedId === undefined) {
            setValue('status', option[0]?.value)
        }
    }, [decodedId])

    return (
        <div>
            <Box
                sx={{
                    rowGap: 2,
                    columnGap: 4,
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <BackArrow fallbackPath='/stock' tooltipTitle='Back to Stock' size='md' />
                    <h2 style={{ marginTop: 10, marginBottom: 10 }}>{decodedId ? 'Edit Stock' : 'Add Stock'}</h2>
                </Box>
                <div>
                    {decodedId ? '' :
                        <Button
                            onClick={handleRedirectEdit}
                            variant="contained"
                            sx={{ '& svg': { mr: 2 }, padding: '6px 16px' }}
                        >
                            Bulk Edit
                        </Button>
                    }
                    {decodedId ? '' :
                        <Button
                            onClick={handleRedirect}
                            variant="contained"
                            sx={{ '& svg': { mr: 2 }, padding: '6px 16px', ml: 2 }}
                        >
                            Bulk Upload
                        </Button>
                    }
                </div>
            </Box>

            <form onSubmit={handleSubmit(onSubmit)}>
                <Card sx={{ mt: 2 }}>
                    <Typography variant="h6" sx={{ mb: 4, mt: 4, ml: 7 }}>
                        Inventory
                    </Typography>
                    <Divider sx={{ my: 2, borderColor: '#d3d3d3' }} />
                    <CardContent >
                        <Grid container columnSpacing={7} rowSpacing={2}>
                            <Grid item xs={4}>
                                <InputControlField checkEValidation={false} label='Stock Id *' errors={errors} fieldName='stockId' control={control} />
                            </Grid>
                            <Grid item xs={4}>
                                <InputControlField label='Quantity *' errors={errors} fieldName='quantity' control={control} />
                            </Grid>
                            <Grid item xs={2}>
                                <InputControlField label='Price Per Carat ( Rate ) *' errors={errors} fieldName='rate' control={control} />
                            </Grid>
                            <Grid item xs={2}>
                                <InputControlField label='Cost Per Carat' errors={errors} fieldName='cost_per_carat' control={control} />
                            </Grid>
                            <Grid item xs={4}>
                                <SelectControlField label="Branch *" fieldName="company" control={control} errors={errors} options={company} />
                            </Grid>
                            <Grid item xs={4}>
                                <InputControlField label='Carat ( Weight ) *' roundOff={true} errors={errors} fieldName='weight' control={control} />
                            </Grid>
                            <Grid item xs={4}>
                                <InputControlField label='Report' errors={errors} fieldName='report' control={control} />
                            </Grid>
                            <Grid item xs={4}>
                                <InputControlField label='Table Value' errors={errors} fieldName='tableValue' control={control} />
                            </Grid>
                            <Grid item xs={4}>
                                <InputControlField label='Depth Value' errors={errors} fieldName='depthValue' control={control} />
                            </Grid>
                            <Grid item xs={4}>
                                <InputControlField label='Ratio' errors={errors} fieldName='ratio' control={control} />
                            </Grid>
                            <Grid item xs={4}>
                                <InputControlField label='Measurement Length' errors={errors} fieldName='measurementLength' control={control} />
                            </Grid>
                            <Grid item xs={4}>
                                <InputControlField label='Measurement Width' errors={errors} fieldName='measurementWidth' control={control} />
                            </Grid>
                            <Grid item xs={4}>
                                <InputControlField label='Measurement Depth' errors={errors} fieldName='measurementDepth' control={control} />
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>

                <Grid container columnSpacing={4} rowSpacing={2} sx={{ mt: 0 }}>
                    <Grid item xs={8}>
                        <Card sx={{ mt: 2 }}>
                            <Typography variant="h6" sx={{ mb: 4, mt: 4, ml: 7 }}>
                                Variants
                            </Typography>
                            <Divider sx={{ my: 2, borderColor: '#d3d3d3' }} />
                            <CardContent >
                                <Grid container columnSpacing={7} rowSpacing={2}>
                                    <Grid item xs={3}>
                                        <SelectControlField
                                            disabled={decodedId === undefined ? true : true}
                                            label="Status *"
                                            fieldName="status"
                                            control={control}
                                            errors={errors}
                                            options={option}
                                        />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <SelectControlField
                                            label="Shape *"
                                            fieldName="shape"
                                            control={control}
                                            errors={errors}
                                            options={stoneShapeData}
                                        />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <SelectControlField
                                            label={`Fancy Color ${!wColorValue ? '*' : ''}`}
                                            fieldName="color"
                                            control={control}
                                            errors={errors}
                                            options={diamondColorData}
                                            required={false}
                                            disabled={isFancyColorDisabled}
                                            disableClearable={false}
                                        />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <SelectControlField
                                            label={`Color ${!colorValue ? '*' : ''}`}
                                            fieldName="w_color"
                                            control={control}
                                            errors={errors}
                                            options={wColorData}
                                            required={false}
                                            disabled={isWhiteColorDisabled}
                                            disableClearable={false}
                                        />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <SelectControlField
                                            label="Color Intensity"
                                            fieldName="colorIntensity"
                                            control={control}
                                            errors={errors}
                                            options={colorData}
                                        />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <InputControlField checkEValidation={false} label='Color Over Tone' errors={errors} fieldName='color_over_tone' control={control} />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <SelectControlField
                                            label="Clarity"
                                            fieldName="clarity"
                                            control={control}
                                            errors={errors}
                                            options={diamondClarityData}
                                        />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <SelectControlField
                                            label="Lab"
                                            fieldName="lab"
                                            control={control}
                                            errors={errors}
                                            options={diamondLabData}
                                        />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <SelectControlField
                                            label="Polish"
                                            fieldName="polish"
                                            control={control}
                                            errors={errors}
                                            options={diamondPolishData}
                                        />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <SelectControlField
                                            label="Symmetry"
                                            fieldName="symmetry"
                                            control={control}
                                            errors={errors}
                                            options={diamondSymmetryData}
                                        />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <SelectControlField
                                            label="Fluorescence"
                                            fieldName="fluorescence"
                                            control={control}
                                            errors={errors}
                                            options={diamondFluoreData}
                                        />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <InputControlField checkEValidation={false} label='Sieve Size' errors={errors} fieldName='sieve_size' control={control} />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <SelectControlField
                                            label="Growth Type"
                                            fieldName="growthType"
                                            control={control}
                                            errors={errors}
                                            options={growth_type_data}
                                        />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <SelectControlField
                                            label="Eye Clean"
                                            fieldName="eyeClean"
                                            control={control}
                                            errors={errors}
                                            options={eye_clea_data}
                                        />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <SelectControlField
                                            label="Treatment"
                                            fieldName="treatment"
                                            control={control}
                                            errors={errors}
                                            options={treatment_data}
                                        />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <SelectControlField
                                            label="Cut"
                                            fieldName="cut"
                                            control={control}
                                            errors={errors}
                                            options={cutData}
                                        />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <SelectControlField
                                            label="Country"
                                            fieldName="country"
                                            control={control}
                                            errors={errors}
                                            options={country_data}
                                        />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <SelectControlField
                                            label="City"
                                            fieldName="city"
                                            control={control}
                                            errors={errors}
                                            options={city_data}
                                        />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <SelectControlField
                                            label="State"
                                            fieldName="state"
                                            control={control}
                                            errors={errors}
                                            options={state_data}
                                        />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <InputControlField checkEValidation={false} label='Girdle' errors={errors} fieldName='girdle' control={control} />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <InputControlField checkEValidation={false} label='Crown' errors={errors} fieldName='crown' control={control} />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <InputControlField checkEValidation={false} label='Pavilion' errors={errors} fieldName='pavilion' control={control} />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <InputControlField checkEValidation={false} label='Culet' errors={errors} fieldName='culet' control={control} />
                                    </Grid>
                                    <Grid item xs={3}>
                                        <InputControlField checkEValidation={false} label='BGM' errors={errors} fieldName='bgm' control={control} />
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={4}>
                        <Card sx={{ mt: 2 }}>
                            <Typography variant="h6" sx={{ mb: 4, mt: 4, ml: 7 }}>
                                Link Upload
                            </Typography>
                            <Divider sx={{ my: 2, borderColor: '#d3d3d3' }} />
                            <CardContent >
                                <Grid container columnSpacing={7} rowSpacing={2}>
                                    <Grid item xs={12}>
                                        <InputControlField checkEValidation={false} label='Video' errors={errors} fieldName='video' control={control} />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <InputControlField checkEValidation={false} label='Image' errors={errors} fieldName='image' control={control} />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Box>
                                            <InputControlField checkEValidation={false} label='Certificate' errors={errors} fieldName='certificate' control={control} />
                                            <Collapse in={fetchingCertificate}>
                                                <Fade in={fetchingCertificate}>
                                                    <Box
                                                        sx={{
                                                            mt: 1.5,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 1.5,
                                                        }}
                                                    >
                                                        <CircularProgress size={16} thickness={5} sx={{ color: 'primary.main' }} />
                                                        <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>
                                                            Fetching certificate data...
                                                        </Typography>
                                                    </Box>
                                                </Fade>
                                            </Collapse>
                                            <Collapse in={certificateFetchStatus === 'success'}>
                                                <Fade in={certificateFetchStatus === 'success'}>
                                                    <Box
                                                        sx={{
                                                            mt: 1.5,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 1.5,
                                                            p: 1.5,
                                                            bgcolor: '#f0fdf4',
                                                            borderRadius: '8px',
                                                        }}
                                                    >
                                                        <CheckCircleIcon sx={{ color: '#22c55e', fontSize: '20px' }} />
                                                        <Typography variant="body2" sx={{ color: '#15803d', fontSize: '0.875rem' }}>
                                                            Certificate data loaded successfully
                                                        </Typography>
                                                    </Box>
                                                </Fade>
                                            </Collapse>
                                            <Collapse in={certificateFetchStatus === 'error'}>
                                                <Fade in={certificateFetchStatus === 'error'}>
                                                    <Box
                                                        sx={{
                                                            mt: 1.5,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 1.5,
                                                            p: 1.5,
                                                            bgcolor: '#fef2f2',
                                                            borderRadius: '8px',
                                                        }}
                                                    >
                                                        <ErrorOutlineIcon sx={{ color: '#ef4444', fontSize: '20px' }} />
                                                        <Typography variant="body2" sx={{ color: '#991b1b', fontSize: '0.875rem' }}>
                                                            Failed to fetch certificate data
                                                        </Typography>
                                                    </Box>
                                                </Fade>
                                            </Collapse>
                                            {!fetchingCertificate && certificateFetchStatus === 'idle' && (
                                                <Box
                                                    sx={{
                                                        mt: 1.5,
                                                        display: 'flex',
                                                        alignItems: 'flex-start',
                                                        gap: 1,
                                                    }}
                                                >
                                                    <InfoOutlinedIcon sx={{ color: 'text.secondary', fontSize: '18px', mt: 0.2 }} />
                                                    <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                                                        Paste IGI certificate link to auto-fill diamond details
                                                    </Typography>
                                                </Box>
                                            )}
                                        </Box>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
                <Card sx={{ mt: 4 }}>
                    <Typography variant="h6" sx={{ mb: 4, mt: 4, ml: 7 }}>
                        Advance Options
                    </Typography>
                    <Divider sx={{ my: 2, borderColor: '#d3d3d3' }} />
                    <CardContent >
                        <Grid container columnSpacing={7} rowSpacing={2}>
                            <Grid item xs={4}>
                                <InputControlField checkEValidation={false} label='User Comments' errors={errors} fieldName='userComments' control={control} />
                            </Grid>
                            <Grid item xs={4}>
                                <InputControlField checkEValidation={false} label='Admin Comments' errors={errors} fieldName='adminComments' control={control} />
                            </Grid>
                            <Grid item xs={4}>
                                <InputControlField checkEValidation={false} label='Local Location' errors={errors} fieldName='localLocation' control={control} />
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
                <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 4 }}>
                    <Button
                        type="submit"
                        variant="contained"
                        sx={{ mr: 2 }}
                        disabled={loading}
                    >
                        {loading ? <span className='loader'></span> : `${decodedId ? 'Edit' : 'ADD'}`}
                    </Button>
                    <Button
                        onClick={handleCancel}
                        variant="outlined"
                        color="secondary"
                    >
                        Cancel
                    </Button>
                </Box>
            </form>
        </div>
    )
}

export default AddStock
