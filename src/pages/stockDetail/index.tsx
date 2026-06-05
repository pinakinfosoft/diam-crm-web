import React, { useEffect, useState } from "react";
import {
    Box,
    Card,
    CardContent,
    Typography,
    Grid,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Table,
    TableBody,
    TableCell,
    TableRow,
    Button,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Avatar,
    Chip,
    IconButton,
    Tooltip,
} from "@mui/material";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useRouter } from "next/router";
import { STOCK_DETAIL, STOCK_RELEASE_HOLD } from "src/services/AdminServices";
import toast from "react-hot-toast";
import ShareIcon from '@mui/icons-material/Share';
import { Icon } from "@iconify/react";
import moment from "moment";
import BackArrow from 'src/customComponents/components/back-arrow';

const DiamondDetailPage: React.FC = () => {

    // ---- state ---- //
    const [expanded, setExpanded] = React.useState<string | false>(false);
    const [decodedId, setDecodedId] = useState<any>()
    const [stockDetail, setStockDetail] = useState<any>()
    const [loading, setLoading] = useState<boolean>(false);
    const [selectedMedia, setSelectedMedia] = useState({
        type: "image",
        src: stockDetail?.image,
    });
    const [copied, setCopied] = useState<any>({});
    const [copyAll, setCopyAll] = useState<any>(false);
    const [showCopied, setShowCopied] = useState(false);
    const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
    const [releaseHoldOpen, setReleaseHoldOpen] = useState(false);
    const [releaseReason, setReleaseReason] = useState('');
    const [releaseLoading, setReleaseLoading] = useState(false);

    // ---- const ---- //
    const route = useRouter()
    const { stockId }: any = route.query
    const handleRedirect = () => {
        window.open('/stock', '_blank');
    }

    // ---- function ---- //

    // Normalise any "empty-ish" or nonsensical value to a dash
    const sanitizeDisplayValue = (val: any): string | null => {
        if (val === null || val === undefined) return '-';
        const str = String(val).trim();
        if (str === '' || str === 'null' || str === '--' || str === '-') return '-';

        // "undefined", "undefined undefined", "undefined undefined undefined" etc.
        if (/^(undefined\s*)+$/i.test(str)) return '-';

        // Anything that resolves to the literal word "Unknown"
        if (/^unknown$/i.test(str)) return '-';

        return null;
    };

    const parseLogDescription = (description: string): string => {
        try {
            const parsed = JSON.parse(description);
            if (typeof parsed === 'object' && !hasOldNewStructure(parsed)) {
                const formattedItems: string[] = [];

                for (const [key, value] of Object.entries(parsed)) {
                    if (value !== null && value !== undefined && value !== '') {
                        const formattedKey = formatFieldName(key);
                        const rawFormatted = formatFieldValue(value);
                        const cleanedFormatted = sanitizeDisplayValue(rawFormatted) ?? rawFormatted;
                        formattedItems.push(`${formattedKey}: ${cleanedFormatted}`);
                    }
                }

                return formattedItems.length > 0 ? formattedItems.join('\n') : 'Stock item added';
            }

            const formattedItems: string[] = [];

            for (const [key, change] of Object.entries(parsed)) {
                if (typeof change === 'object' && change !== null) {
                    const formattedKey = formatFieldName(key);

                    if ('old' in change || 'new' in change) {
                        const changeObj = change as any;
                        const oldValue = formatFieldValue(changeObj.old);
                        const newValue = formatFieldValue(changeObj.new);
                        formattedItems.push(`${formattedKey}: ${oldValue} → ${newValue}`);
                    } else {
                        const formattedValue = formatFieldValue(change);
                        formattedItems.push(`${formattedKey}: ${formattedValue}`);
                    }
                } else {
                    const formattedKey = formatFieldName(key);
                    const rawFormatted = formatFieldValue(change);
                    const cleanedFormatted = sanitizeDisplayValue(rawFormatted) ?? rawFormatted;
                    formattedItems.push(`${formattedKey}: ${cleanedFormatted}`);
                }
            }

            return formattedItems.length > 0 ? formattedItems.join('\n') : 'Stock item updated';
        } catch (error) {
            // Handle multiline "Key: Value" strings that may contain embedded JSON
            const lines = description.split('\n').filter((l: string) => l.trim());
            if (lines.length > 0 && lines.some((l: string) => l.includes(': '))) {
                const formattedLines: string[] = [];
                for (const line of lines) {
                    const colonIdx = line.indexOf(': ');
                    if (colonIdx === -1) {
                        formattedLines.push(line.trim());
                        continue;
                    }
                    const key = line.substring(0, colonIdx).trim();
                    const rawVal = line.substring(colonIdx + 2).trim();
                    const fKey = formatFieldName(key);

                    // If value looks like JSON, expand it
                    if (rawVal.startsWith('{') || rawVal.startsWith('[')) {
                        try {
                            const parsedVal = JSON.parse(rawVal);
                            const formatted = formatFieldValue(parsedVal);
                            formattedLines.push(`${fKey}:\n${formatted}`);
                            continue;
                        } catch {
                            // not valid JSON, fall through
                        }
                    }

                    // Format ISO date values
                    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(rawVal)) {
                        formattedLines.push(`${fKey}: ${moment(rawVal).format('MMM DD, YYYY - hh:mm A')}`);
                        continue;
                    }

                    const cleanedRaw = sanitizeDisplayValue(rawVal);
                    formattedLines.push(`${fKey}: ${cleanedRaw !== null ? cleanedRaw : rawVal}`);
                }

                return formattedLines.join('\n');
            }

            return description.replace(/[{}'"]/g, '').replace(/,/g, ', ');
        }
    };

    const hasOldNewStructure = (obj: any): boolean => {
        return Object.values(obj).some(value =>
            typeof value === 'object' && value !== null && ('old' in value || 'new' in value)
        );
    };

    const formatFieldName = (fieldName: string): string => {
        return fieldName
            .replace(/_/g, ' ')
            .replace(/\b\w/g, l => l.toUpperCase())
            .replace(/Id/g, 'ID');
    };

    const formatFieldValue = (value: any): string => {
        const sanitized = sanitizeDisplayValue(value);
        if (sanitized !== null) return sanitized;

        if (typeof value === 'boolean') {
            return value ? 'Yes' : 'No';
        }
        if (typeof value === 'object') {
            return Object.entries(value)
                .map(([k, v]) => {
                    const fKey = formatFieldName(k);
                    const cleanV = sanitizeDisplayValue(v);
                    if (cleanV !== null) return `  \u2022 ${fKey}: ${cleanV}`;
                    const strV = String(v);
                    const fVal = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(strV)
                        ? moment(strV).format('MMM DD, YYYY - hh:mm A')
                        : strV;

                    return `  \u2022 ${fKey}: ${fVal}`;
                })
                .join('\n');
        }

        const strVal = String(value);
        if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(strVal)) {
            return moment(strVal).format('MMM DD, YYYY - hh:mm A');
        }

        return strVal;
    };

    const getStock = async (decodedId: any) => {
        setLoading(true);
        try {
            const data = await STOCK_DETAIL(decodedId);
            if (data?.code === 200 || data?.code === '200') {
                setStockDetail(data?.data)
            } else {
                return toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || 'ERROR');
        } finally {
            setLoading(false);
        }

        return false;
    };

    const handleAccordionChange = (panel: string) => (
        event: React.SyntheticEvent,
        isExpanded: boolean
    ) => {
        setExpanded(isExpanded ? panel : false);
    };

    const handleThumbnailClick = (type: any, src: any) => {
        setSelectedMedia({ type, src });
    };

    const handleReleaseHold = async () => {
        if (!releaseReason.trim()) {
            return toast.error('Please enter a release reason');
        }
        setReleaseLoading(true);
        try {
            const data = await STOCK_RELEASE_HOLD(decodedId, { release_reason: releaseReason.trim() });
            if (data?.code === 200 || data?.code === '200') {
                toast.success('Hold released successfully');
                setReleaseHoldOpen(false);
                setReleaseReason('');
                getStock(decodedId);
            } else {
                toast.error(data?.message || 'Failed to release hold');
            }
        } catch (e: any) {
            toast.error(e?.data?.message || 'Something went wrong');
        } finally {
            setReleaseLoading(false);
        }
    };

    const handleCopy = (url: string, key: any) => {
        if (url) {
            navigator.clipboard.writeText(url).then(() => {
                setCopied({ [key]: true });
                setTimeout(() => setCopied({ [key]: false }), 2000);
            });
        }
    };

    const handleCopyAll = () => {
        const allLinks = [];
        if (stockDetail?.image) {
            allLinks.push(`Image URL: ${stockDetail.image}`);
        }
        if (stockDetail?.video) {
            allLinks.push(`Video URL: ${stockDetail.video}`);
        }
        if (stockDetail?.certificate) {
            allLinks.push(`Certificate URL: ${stockDetail.certificate}`);
        }
        const combinedText = allLinks.join('\n');
        navigator.clipboard.writeText(combinedText)
            .then(() => {
            })
            .catch(err => {
                console.error('Failed to copy:', err);
            });
        setCopyAll(true)
    };

    const handleShare = () => {
        if (!stockDetail) {
            toast.error('No stock detail to share');

            return;
        }
        let firstLine = `${stockDetail?.shape_name?.toUpperCase() || ''} ${stockDetail?.weight || ''}ct`;

        if (stockDetail?.color_intensity_name) {
            firstLine += ` ${stockDetail.color_intensity_name}`;
        }

        if (stockDetail?.color_over_tone) {
            firstLine += ` { ${stockDetail.color_over_tone} }`;
        }

        if (stockDetail?.color_name) {
            firstLine += ` ${stockDetail.color_name?.toUpperCase()}`;
        }

        if (stockDetail?.clarity_name) {
            firstLine += ` ${stockDetail.clarity_name}`;
        }

        if (stockDetail?.measurement_length || stockDetail?.measurement_width || stockDetail?.measurement_depth) {
            const length = stockDetail.measurement_length || 0;
            const width = stockDetail.measurement_width || 0;
            const depth = stockDetail.measurement_depth || 0;
            if (length !== 0 || width !== 0 || depth !== 0) {
                firstLine += `\nMeasurement :- ${length}x${width}x${depth}`;
            }
        }

        const textToCopy = `${firstLine}
Stock # :- ${stockDetail?.stock_id || ''}
Status :- ${stockDetail?.status || ''}
P/ct :- $${stockDetail?.rate || 0}
Total Price :- $${((stockDetail?.rate || 0) * (stockDetail?.weight || 0)).toFixed(2)}
Image Link :- ${stockDetail?.image || '-'}
Video Link :- ${stockDetail?.video || '-'}
Certificate Link :- ${stockDetail?.certificate || '-'}`
        if (navigator.clipboard) {
            navigator.clipboard.writeText(textToCopy)
                .then(() => {
                    setShowCopied(true);
                    toast.success('Copied to clipboard!');
                    setTimeout(() => setShowCopied(false), 1500);
                })
                .catch(() => toast.error('Failed to copy!'));
        } else {
            const textarea = document.createElement('textarea');
            textarea.value = textToCopy;
            document.body.appendChild(textarea);
            textarea.select();
            try {
                document.execCommand('copy');
                setShowCopied(true);
                toast.success('Copied to clipboard!');
                setTimeout(() => setShowCopied(false), 1500);
            } catch {
                toast.error('Failed to copy!');
            }
            document.body.removeChild(textarea);
        }
    }

    // ---- useEffect ---- //
    useEffect(() => {
        if (decodedId) {
            getStock(decodedId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [decodedId])

    useEffect(() => {
        if (stockId) {
            const decoded = Buffer.from(stockId as string, 'base64').toString(
                'utf-8',
            )
            setDecodedId(decoded)
        }
    }, [stockId])

    useEffect(() => {
        if (stockDetail) {
            setSelectedMedia({
                type: "image",
                src: stockDetail?.image
            })
        }
    }, [stockDetail])

    useEffect(() => {
        if (copyAll) {
            setTimeout(() => {
                setCopyAll(false)
            }, 1000);
        }
    }, [copyAll])

    if (loading) {
        return (
            <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                minHeight="100vh"
            >
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>

            <Box
                sx={{
                    background: 'white',
                    rowGap: 2,
                    columnGap: 4,
                    borderRadius: "8px",
                    paddingLeft: 5,
                    paddingRight: 3,
                    marginBottom: 4,
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <BackArrow fallbackPath='/stock' tooltipTitle='Back to Stock List' size='md' />
                    <h2 style={{ marginTop: 10, marginBottom: 10 }}>Stone Detail</h2>
                </Box>

                <div>
                    <Tooltip title="View History" arrow sx={{ mr: 1 }}>
                        <IconButton onClick={() => {
                            setHistoryDialogOpen(true);
                        }}>
                            <Icon icon="material-symbols:history" style={{ fontSize: 24 }} />
                        </IconButton>
                    </Tooltip>
                    <Button
                        data-share-selection-btn
                        variant="contained"
                        onClick={handleShare}
                        sx={{
                            mr: 1,
                            backgroundColor: "#1976d2",
                            color: "white",
                            textTransform: "none",
                            borderRadius: '6px',
                            boxShadow: "none",
                            "&:hover": { backgroundColor: "#1565c0" },
                        }}
                        startIcon={<ShareIcon />}
                    >
                        {showCopied ? "Data Copied!" : "Share Selection"}
                    </Button>
                    <Button
                        onClick={handleRedirect}
                        variant="contained"
                        sx={{ '& svg': { mr: 2 }, padding: '6px 16px' }}
                    >
                        Stock List
                    </Button>
                </div>

            </Box>

            <Grid container spacing={3}>
                <Grid item xs={12} md={6} lg={4}>
                    <Card>
                        <CardContent>
                            <Box
                                textAlign="center"
                                sx={{
                                    width: "100%",
                                    maxWidth: "400px",
                                    maxHeight: "500px",
                                    height: {
                                        xs: "auto",
                                        sm: "500px",
                                        md: "500px",
                                        lg: "375px",
                                        xl: "500px",
                                    },
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    backgroundColor: "white",
                                    overflow: "hidden",
                                    borderRadius: "8px",
                                    margin: "0 auto",
                                }}
                            >
                                {selectedMedia.type === "image" ? (
                                    <img
                                        src={selectedMedia.src ? selectedMedia.src : '/finel-bg-remove.gif'}
                                        alt="image"
                                        style={{
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "contain",
                                        }}
                                    />
                                ) : (
                                    <iframe
                                        src={selectedMedia.src}
                                        style={{
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "contain",
                                        }}
                                    />
                                )}
                            </Box>

                            <Box display="flex" justifyContent="center" mt={2} gap={1}>
                                <img
                                    src={stockDetail?.image ? stockDetail?.image : '/finel-bg-remove.gif'}
                                    alt="thumb-image"
                                    style={{
                                        width: "50px",
                                        height: "45px",
                                        borderRadius: "8px",
                                        cursor: "pointer",
                                        border: "1px solid #ddd",
                                    }}
                                    onClick={() =>
                                        handleThumbnailClick(
                                            "image",
                                            stockDetail?.image ? stockDetail?.image : '/finel-bg-remove.gif')
                                    }
                                />

                                {stockDetail?.video &&
                                    <img
                                        alt="360"
                                        src='/360.png'
                                        style={{
                                            padding: '7px',
                                            width: "80px",
                                            height: "45px",
                                            borderRadius: "8px",
                                            cursor: "pointer",
                                            border: "1px solid #ddd",
                                            background: 'white'
                                        }}
                                        onClick={() =>
                                            handleThumbnailClick(
                                                "video",
                                                stockDetail?.video
                                            )}
                                    />
                                }
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={6} lg={8}>
                    <Box>
                        <Box
                            sx={{
                                width: "100%",
                                color: "#BC5181",
                                borderRadius: '10px',
                                padding: "5px 0px 0px 20px",
                                textAlign: "left",
                                justifyContent: 'space-between',
                                display: 'flex'
                            }}
                        >
                            <Typography variant="h5" fontWeight="bold" sx={{ color: '#BC5181' }}>
                                {stockDetail?.weight} ct {stockDetail?.shape_name} {stockDetail?.color_intensity_name} {stockDetail?.color_over_tone} {stockDetail?.color_name} {stockDetail?.clarity_name}
                            </Typography>

                            <Typography sx={{
                                background: '#efefef',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                px: '10px',
                                fontSize: '20px',
                                borderRadius: 1
                            }}>
                                Stock Id :-  {stockDetail?.stock_id}
                            </Typography>

                        </Box>
                        <Table sx={{ marginTop: 3 }}>
                            <TableBody>
                                {[
                                    ["Status", stockDetail?.status ? stockDetail?.status.replace(/_/g, ' ').toUpperCase() : '-'],
                                    ["Shape", stockDetail?.shape_name ? stockDetail?.shape_name : '-'],
                                    [
                                        "Fancy Color",
                                        [
                                            stockDetail?.color_intensity_name,
                                            stockDetail?.color_over_tone,
                                            stockDetail?.color_name
                                        ]
                                            .filter(Boolean)
                                            .join(" ")
                                    ],
                                    ["Color", stockDetail?.w_color_name ? stockDetail?.w_color_name : '-'],
                                    ["Clarity", stockDetail?.clarity_name ? stockDetail?.clarity_name : '-'],
                                    ["Lab", stockDetail?.lab_name ? stockDetail?.lab_name : '-'],
                                    ["Polish", stockDetail?.polish_name ? stockDetail?.polish_name : '-'],
                                    ["Symmetry", stockDetail?.symmetry_name ? stockDetail?.symmetry_name : '-'],
                                    ["Fluorescence", stockDetail?.fluorescence_name ? stockDetail?.fluorescence_name : '-'],
                                    ["Depth Value", stockDetail?.depth_value ? stockDetail?.depth_value : '-'],
                                    ["Ratio", stockDetail?.ratio ? Number(stockDetail?.ratio)?.toFixed(2) : '-'],
                                    ["Measurement Length", stockDetail?.measurement_length ? stockDetail?.measurement_length : '-'],
                                    ["Measurement Width", stockDetail?.measurement_width ? stockDetail?.measurement_width : '-'],
                                    ["Measurement Depth", stockDetail?.measurement_depth ? stockDetail?.measurement_depth : '-'],
                                    ["Cost Per Carat", stockDetail?.cost_per_carat ? stockDetail?.cost_per_carat : '-'],

                                ].map(([key, value], index) => (
                                    <TableRow
                                        key={key}
                                        sx={{
                                            backgroundColor: index % 2 === 0 ? "white" : "transparent",
                                        }}
                                    >
                                        <TableCell
                                            sx={{
                                                fontWeight: "bold",
                                                borderBottom: "none",
                                                borderTopLeftRadius: 8,
                                                borderBottomLeftRadius: 8,
                                            }}
                                        >
                                            {key}
                                        </TableCell>
                                        <TableCell
                                            align="right"
                                            sx={{
                                                borderBottom: "none",
                                                borderTopRightRadius: 8,
                                                borderBottomRightRadius: 8,
                                            }}
                                        >
                                            {value}
                                        </TableCell>
                                    </TableRow>

                                ))}
                            </TableBody>
                        </Table>
                    </Box>
                    <Box sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 2,
                    }}>
                        <Box
                            sx={{
                                mt: 4,
                                display: "flex",
                                justifyContent: "start",
                                alignItems: "center",
                                flexWrap: "wrap",
                                gap: 2,
                            }}
                        >
                            <Box
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    padding: "4px 16px",
                                    borderRadius: "8px",
                                    backgroundColor: "white",
                                    textAlign: "center",
                                    flexWrap: "wrap",
                                }}
                            >
                                <Typography
                                    variant="h6"
                                    fontWeight="medium"
                                    sx={{
                                        marginRight: "8px",
                                        color: "grey.700",
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    Price Per Carat:
                                </Typography>
                                <Typography
                                    variant="h6"
                                    fontWeight="bold"
                                    color="primary"
                                    sx={{ display: "inline-block" }}
                                >
                                    ${stockDetail?.rate}
                                </Typography>
                            </Box>
                        </Box>
                        <Box sx={{
                            mt: 4,
                            display: 'flex',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 2,
                        }}>

                            {(stockDetail?.image || stockDetail?.video || stockDetail?.certificate) && (
                                <Typography
                                    variant="subtitle1"
                                    sx={{
                                        mr: 2,
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    Copy Url Links:
                                </Typography>
                            )}

                            {stockDetail?.image &&
                                <Button
                                    onClick={() => handleCopy(stockDetail?.image, 'image')}
                                    variant="outlined"
                                    sx={{ flex: '1 1 auto', minWidth: 100 }}
                                >
                                    {copied.image ? 'Link Copied' : 'Image URL'}
                                </Button>
                            }

                            {stockDetail?.video &&
                                <Button
                                    onClick={() => handleCopy(stockDetail?.video, 'video')}
                                    sx={{ mx: 2, flex: '1 1 auto', minWidth: 100 }}
                                    variant="outlined"
                                >
                                    {copied.video ? 'Link Copied' : 'Video URL'}
                                </Button>
                            }

                            {stockDetail?.certificate &&
                                <Button
                                    onClick={() => handleCopy(stockDetail?.certificate, 'certificate')}
                                    variant="outlined"
                                    sx={{ flex: '1 1 auto', minWidth: 100 }}
                                >
                                    {copied.certificate ? 'Link Copied' : 'Certificate URL'}
                                </Button>
                            }

                            {(stockDetail?.image || stockDetail?.video || stockDetail?.certificate) && (
                                <Button
                                    onClick={handleCopyAll}
                                    variant="contained"
                                    color="primary"
                                    sx={{ ml: 2, flex: '1 1 auto', minWidth: 120 }}
                                >
                                    {copyAll ? 'Link Copied' : 'Copy All Links'}
                                </Button>
                            )}

                        </Box>
                    </Box>

                </Grid>
            </Grid>

            <Grid container pt={4} spacing={3}>
                {/* Stock Details Table — always lg=4 */}
                <Grid item xs={12} md={12} lg={4}>
                    <Grid container pt={0} spacing={4}>
                        <Grid item xs={12} md={12}>
                            <Table
                                sx={{
                                    marginTop: 3,
                                    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                                    borderRadius: 2,
                                    overflow: "hidden",
                                }}
                            >
                                <TableBody>
                                    {[
                                        ["Stock ID", stockDetail?.stock_id ? stockDetail?.stock_id : '-'],
                                        ["Supplier Stock ID", stockDetail?.supplier_stock_id ? stockDetail?.supplier_stock_id : '-'],
                                        ["Quantity", stockDetail?.quantity ? stockDetail?.quantity : '-'],
                                        ["Branch", stockDetail?.company_name ? stockDetail?.company_name : '-'],
                                        ["Report", stockDetail?.report ? stockDetail?.report : '-'],
                                        ["Table Value", stockDetail?.table_value ? stockDetail?.table_value : '-'],
                                    ].map(([key, value], index) => (
                                        <TableRow
                                            key={key}
                                            sx={{
                                                backgroundColor: index % 2 === 0 ? "#f9f9f9" : "white",
                                                "&:last-child td, &:last-child th": { border: 0 },
                                            }}
                                        >
                                            <TableCell
                                                sx={{
                                                    fontWeight: "bold",
                                                    padding: "12px 16px",
                                                    borderBottom: "1px solid #e0e0e0",
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                }}
                                            >
                                                <span>{key}</span>
                                                <span>{value}</span>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Grid>
                    </Grid>
                </Grid>

                {/* On Hold Info — only when on_hold, takes lg=4 */}
                {stockDetail?.status === 'on_hold' && (
                    <Grid item xs={12} md={12} lg={4}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, mt: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Icon icon="material-symbols:pause-circle-outline" style={{ fontSize: 20, color: '#666' }} />
                                <Typography variant="subtitle1" fontWeight={600} color="text.primary">
                                    On Hold Information
                                </Typography>
                            </Box>
                            <Button
                                size="small"
                                variant="outlined"
                                color="error"
                                onClick={() => setReleaseHoldOpen(true)}
                                sx={{ textTransform: 'none', borderRadius: '6px', fontSize: '0.75rem' }}
                            >
                                Release Hold
                            </Button>
                        </Box>
                        <Table
                            sx={{
                                boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                                borderRadius: 2,
                                overflow: "hidden",
                            }}
                        >
                            <TableBody>
                                {[
                                    ["Customer Name", stockDetail?.customer_name || '-'],
                                    ["Hold Reason", stockDetail?.hold_reason || '-'],
                                    ["Hold Duration", stockDetail?.hold_duration_hours ? `${stockDetail.hold_duration_hours} Hours` : '-'],
                                    ["Hold Start Time", stockDetail?.hold_start_time ? moment(stockDetail.hold_start_time).format('MMM DD, YYYY - hh:mm A') : '-'],
                                    ["Hold Until", stockDetail?.hold_until ? moment(stockDetail.hold_until).format('MMM DD, YYYY - hh:mm A') : '-'],
                                ].map(([key, value], index) => (
                                    <TableRow
                                        key={key}
                                        sx={{
                                            backgroundColor: index % 2 === 0 ? "#f9f9f9" : "white",
                                            "&:last-child td, &:last-child th": { border: 0 },
                                        }}
                                    >
                                        <TableCell
                                            sx={{
                                                fontWeight: "bold",
                                                padding: "12px 16px",
                                                borderBottom: "1px solid #e0e0e0",
                                                display: "flex",
                                                justifyContent: "space-between",
                                            }}
                                        >
                                            <span>{key}</span>
                                            <span style={{ fontWeight: 400 }}>{value}</span>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </Grid>
                )}

                {/* Additional Info — lg=4 when on_hold, lg=8 otherwise */}
                <Grid item xs={12} md={12} lg={stockDetail?.status === 'on_hold' ? 4 : 8}>
                    <Box>
                        <Typography variant="h6" fontWeight="bold" mb={2}>
                            Additional Info
                        </Typography>
                        <Box sx={{ marginTop: 3 }}>
                            {[
                                { title: "Admin Comments", content: stockDetail?.admin_comments ? stockDetail?.admin_comments : '-' },
                                { title: "User Comments", content: stockDetail?.user_comments ? stockDetail?.user_comments : '-' },
                                { title: "Local location", content: stockDetail?.local_location ? stockDetail?.local_location : '-' },
                            ].map((section, index) => (
                                <Accordion
                                    key={section.title}
                                    expanded={expanded === `panel${index}`}
                                    onChange={handleAccordionChange(`panel${index}`)}
                                    sx={{ mb: 2 }}
                                >
                                    <AccordionSummary
                                        expandIcon={<ExpandMoreIcon />}
                                        aria-controls={`panel${index}-content`}
                                        id={`panel${index}-header`}
                                    >
                                        <Typography variant="subtitle1">{section.title}</Typography>
                                    </AccordionSummary>
                                    <AccordionDetails>
                                        <Typography variant="body2" color="text.secondary">
                                            {section.content}
                                        </Typography>
                                    </AccordionDetails>
                                </Accordion>
                            ))}
                        </Box>
                    </Box>
                </Grid>
            </Grid>

            {/* Release Hold Dialog */}
            <Dialog
                open={releaseHoldOpen}
                onClose={() => { if (!releaseLoading) { setReleaseHoldOpen(false); setReleaseReason(''); } }}
                maxWidth="xs"
                fullWidth
                PaperProps={{ sx: { borderRadius: 2 } }}
            >
                <DialogTitle sx={{ fontWeight: 600, fontSize: '1rem', borderBottom: '1px solid #e0e0e0', py: 2 }}>
                    Release Hold
                </DialogTitle>
                <DialogContent sx={{ pt: '20px !important' }}>
                    <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label="Release Reason"
                        placeholder="Enter reason for releasing the hold..."
                        value={releaseReason}
                        onChange={(e) => setReleaseReason(e.target.value)}
                        disabled={releaseLoading}
                        autoFocus
                    />
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
                    <Button
                        variant="outlined"
                        onClick={() => { setReleaseHoldOpen(false); setReleaseReason(''); }}
                        disabled={releaseLoading}
                        sx={{ textTransform: 'none', borderRadius: '6px' }}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        color="error"
                        onClick={handleReleaseHold}
                        disabled={releaseLoading || !releaseReason.trim()}
                        sx={{ textTransform: 'none', borderRadius: '6px' }}
                    >
                        {releaseLoading ? <CircularProgress size={18} color="inherit" /> : 'Release Hold'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* History Dialog */}
            <Dialog
                open={historyDialogOpen}
                onClose={() => setHistoryDialogOpen(false)}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        maxHeight: "75vh",
                        overflow: "hidden",
                    },
                }}
            >
                {/* Header */}
                <DialogTitle
                    sx={{
                        fontSize: "1.25rem",
                        fontWeight: "bold",
                        color: "primary.main",
                        gap: 2,
                        bgcolor: "grey.50",
                        borderBottom: "1px solid",
                        borderColor: "divider",
                        py: 2,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignContent: 'center',
                        alignItems: 'center',
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Icon icon="material-symbols:history" style={{ fontSize: 20 }} />
                        Stone History – {stockDetail?.stock_id}
                    </Box>

                    <Button
                        onClick={() => setHistoryDialogOpen(false)}
                        variant="outlined"
                        color="primary"
                        sx={{
                            px: 3,
                            py: 1,
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: 600,
                        }}
                    >
                        Close
                    </Button>

                </DialogTitle>

                {/* Content */}
                <DialogContent
                    sx={{
                        px: 3,
                        py: 2,
                        maxHeight: "90vh",
                        overflowY: "auto"
                    }}
                >
                    {stockDetail?.logs && stockDetail.logs.length > 0 ? (
                        <Box
                            sx={{
                                pr: 1,
                                position: "relative",
                            }}
                        >
                            {/* Timeline Line */}
                            <Box
                                sx={{
                                    position: "absolute",
                                    left: 28,
                                    top: 0,
                                    bottom: 0,
                                    width: "2px",
                                    bgcolor: "divider",
                                    zIndex: 0,
                                }}
                            />
                            {stockDetail.logs.map((log: any, index: number) => (
                                <Box
                                    key={log.id || index}
                                    sx={{ position: "relative", mb: 3, pl: 10 }}
                                >
                                    {/* Avatar timeline marker */}
                                    <Avatar
                                        sx={{
                                            width: 40,
                                            height: 40,
                                            bgcolor: "primary.main",
                                            color: "white",
                                            fontSize: "0.875rem",
                                            fontWeight: "bold",
                                            position: "absolute",
                                            top: 0,
                                            left: 0,
                                            zIndex: 1,
                                            boxShadow: 2,
                                        }}
                                    >
                                        {log.change_by ? log.change_by.charAt(0) : log.user_name ? log.user_name.charAt(0) : 'U'}
                                    </Avatar>

                                    {/* Card */}
                                    <Card
                                        sx={{
                                            ml: 4,
                                            border: "1px solid",
                                            borderColor: "lightgray",
                                            borderRadius: 2,
                                            transition: "all 0.2s ease-in-out",
                                            "&:hover": {
                                                boxShadow: 4,
                                                borderColor: "gray",
                                            },
                                        }}
                                    >
                                        <CardContent sx={{ p: 2.5 }}>
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    mb: 1.5,
                                                }}
                                            >
                                                <Box>
                                                    <Typography variant="subtitle1" fontWeight={600}>
                                                        {log.change_by || log.user_name || 'Unknown User'}
                                                    </Typography>
                                                    <Box
                                                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                                                    >
                                                        <Icon
                                                            icon="material-symbols:schedule"
                                                            style={{ fontSize: 16, color: "#666" }}
                                                        />
                                                        <Typography
                                                            variant="body2"
                                                            sx={{ color: "text.secondary", fontSize: "0.8rem" }}
                                                        >
                                                            {moment(log.change_at || log.created_at || log.date).format(
                                                                "MMM DD, YYYY - hh:mm A"
                                                            )}
                                                        </Typography>
                                                    </Box>
                                                </Box>

                                                <Chip
                                                    label={log.action_type?.toUpperCase() || log.log_type?.toUpperCase() || log.action?.toUpperCase() || 'UPDATE'}
                                                    color={
                                                        log.action_type === 'add' ? 'success' :
                                                            log.action_type === 'delete' ? 'error' :
                                                                'primary'
                                                    }
                                                    size="small"
                                                    sx={{
                                                        fontWeight: 600,
                                                        textTransform: "uppercase",
                                                        letterSpacing: "0.5px",
                                                    }}
                                                />
                                            </Box>

                                            {/* Description */}
                                            <Box
                                                sx={{
                                                    bgcolor: "grey.50",
                                                    border: "1px solid",
                                                    borderColor: "grey.200",
                                                    borderRadius: 2,
                                                    p: 2,
                                                }}
                                            >
                                                {log.action_type === 'add' ? (
                                                    <Box
                                                        sx={{
                                                            bgcolor: "success.main",
                                                            color: "white",
                                                            borderRadius: 1,
                                                            p: 1,
                                                            mb: 1,
                                                            fontSize: "0.75rem",
                                                            fontWeight: 600,
                                                            textAlign: "center",
                                                            textTransform: "uppercase",
                                                            letterSpacing: "0.5px",
                                                        }}
                                                    >
                                                        New Stock Item Added
                                                    </Box>
                                                ) : log.action_type === 'edit' ? (
                                                    <Box
                                                        sx={{
                                                            bgcolor: "warning.main",
                                                            color: "white",
                                                            borderRadius: 1,
                                                            p: 1,
                                                            mb: 1,
                                                            fontSize: "0.75rem",
                                                            fontWeight: 600,
                                                            textAlign: "center",
                                                            textTransform: "uppercase",
                                                            letterSpacing: "0.5px",
                                                        }}
                                                    >
                                                        Stock Item Updated
                                                    </Box>
                                                ) : null}

                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        color: "text.primary",
                                                        lineHeight: 1.8,
                                                        whiteSpace: "pre-line",
                                                        fontSize: "0.85rem",
                                                        '& .field-change': {
                                                            display: 'block',
                                                            marginBottom: '4px',
                                                            padding: '4px 8px',
                                                            backgroundColor: 'rgba(0,0,0,0.03)',
                                                            borderRadius: '4px',
                                                            borderLeft: '3px solid #1976d2',
                                                        }
                                                    }}
                                                    dangerouslySetInnerHTML={{
                                                        __html: parseLogDescription(log.description || log.message || 'Stock updated')
                                                            .split('\n')
                                                            .map(line => `<div class="field-change">${line}</div>`)
                                                            .join('')
                                                    }}
                                                />
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </Box>
                            ))}
                        </Box>
                    ) : (
                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                py: 6,
                                textAlign: "center",
                            }}
                        >
                            <Box
                                sx={{
                                    width: 80,
                                    height: 80,
                                    borderRadius: "50%",
                                    bgcolor: "grey.100",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    mb: 2,
                                }}
                            >
                                <Icon
                                    icon="material-symbols:history-off"
                                    style={{ fontSize: 40, color: "#bbb" }}
                                />
                            </Box>
                            <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                                No History Found
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                There are no log entries for this stock yet.
                            </Typography>
                        </Box>
                    )}
                </DialogContent>
            </Dialog>
        </Box >
    );
};

export default DiamondDetailPage;
