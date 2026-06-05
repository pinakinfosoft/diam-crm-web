import React, { useEffect, useState } from "react";
import {
    Box,
    Card,
    CardContent,
    Typography,
    Grid,
    Table,
    TableBody,
    TableCell,
    TableRow,
    Button,
    CircularProgress,
    Tooltip,
    TableContainer,
    TableHead,
    Paper,
    Dialog,
    DialogTitle,
    DialogContent,
    Avatar,
    Chip,
} from "@mui/material";
import { useRouter } from "next/router";
import { PACKET_DETAIL } from "src/services/AdminServices";
import toast from "react-hot-toast";
import moment from "moment";
import Link from "next/link";
import { Icon } from "@iconify/react";
import BackArrow from 'src/customComponents/components/back-arrow';

const PacketDiamondDetailPage: React.FC = () => {

    // ---- state ---- //
    const [decodedId, setDecodedId] = useState<any>()
    const [packetDetail, setPacketDetail] = useState<any>()
    const [loading, setLoading] = useState<boolean>(false);
    const [historyDialogOpen, setHistoryDialogOpen] = useState(false);

    // ---- const ---- //
    const route = useRouter()
    const { packetId }: any = route.query
    const handleRedirect = () => {
        window.open('/packetDiamond', '_blank');
    }

    // ---- function ---- //
    const parseLogDescription = (description: string): string => {
        try {
            const parsed = JSON.parse(description);
            if (typeof parsed === 'object' && !hasOldNewStructure(parsed)) {
                const formattedItems: string[] = [];

                for (const [key, value] of Object.entries(parsed)) {
                    if (value !== null && value !== undefined && value !== '') {
                        const formattedKey = formatFieldName(key);
                        const formattedValue = formatFieldValue(value);
                        formattedItems.push(`${formattedKey}: ${formattedValue}`);
                    }
                }

                return formattedItems.length > 0 ? formattedItems.join('\n') : 'Packet diamond added';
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
                    const formattedValue = formatFieldValue(change);
                    formattedItems.push(`${formattedKey}: ${formattedValue}`);
                }
            }

            return formattedItems.length > 0 ? formattedItems.join('\n') : 'Packet diamond updated';
        } catch (error) {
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
        if (value === null || value === undefined) {
            return 'Not Set';
        }
        if (value === '') {
            return 'Empty';
        }
        if (typeof value === 'boolean') {
            return value ? 'Yes' : 'No';
        }
        if (typeof value === 'object') {
            return JSON.stringify(value);
        }

        return String(value);
    };

    const getPacketDetail = async (decodedId: any) => {
        setLoading(true);
        try {
            const data = await PACKET_DETAIL(decodedId);
            if (data?.code === 200 || data?.code === '200') {
                setPacketDetail(data?.data)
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

    // ---- useEffect ---- //
    useEffect(() => {
        if (decodedId) {
            getPacketDetail(decodedId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [decodedId])

    useEffect(() => {
        if (packetId) {
            const decoded = Buffer.from(packetId as string, 'base64').toString(
                'utf-8',
            )
            setDecodedId(decoded)
        }
    }, [packetId])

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

    const remainPercent = packetDetail?.available_status_per;
    const memoPercent = packetDetail?.memo_status_per;
    const soldPercent = packetDetail?.sold_out_status_per;

    const cardDetails = [
        {
            title: "Total",
            quantity: packetDetail?.quantity,
            price: packetDetail?.rate,
            weight: packetDetail?.weight,
            color: "#BC5181",
        },
        {
            title: "Available",
            quantity: packetDetail?.total_available_quantity,
            price: packetDetail?.total_available_stock_price,
            weight: packetDetail?.total_available_weight,
            color: "#52c41a",
        },
        {
            title: "On Memo",
            quantity: packetDetail?.total_memo_quantity,
            price: packetDetail?.total_memo_stock_price,
            weight: packetDetail?.total_memo_weight,
            color: "#faad14",
        },
        {
            title: "Sold Out",
            quantity: packetDetail?.total_sold_out_quantity,
            price: packetDetail?.total_sold_out_stock_price,
            weight: packetDetail?.total_sold_out_weight,
            color: "#f44336",
        },
    ];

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
                    <BackArrow size='md' />
                    <h2 style={{ marginTop: 10, marginBottom: 10 }}>Packet Diamond Detail</h2>
                </Box>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <Tooltip title="View History" arrow>
                        <Button
                            onClick={() => setHistoryDialogOpen(true)}
                            variant="text"
                            sx={{
                                minWidth: 'auto',
                                padding: '8px 16px',
                                '& svg': { fontSize: 24 }
                            }}
                        >
                            <Icon icon="material-symbols:history" />
                        </Button>
                    </Tooltip>
                    <Button
                        onClick={handleRedirect}
                        variant="contained"
                        sx={{ '& svg': { mr: 2 }, padding: '6px 16px' }}
                    >
                        Packet List
                    </Button>
                </Box>
            </Box>

            <Grid container spacing={3}>
                <Grid item xs={12} md={6} lg={6}>
                    <Box>
                        <Box
                            sx={{
                                width: "100%",
                                backgroundColor: "#fff",
                                borderRadius: "12px",
                                padding: "16px 24px",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
                            }}
                        >
                            <Typography
                                variant="h6"
                                fontWeight="600"
                                sx={{ color: "#BC5181", flex: 1, pr: 2 }}
                            >
                                {packetDetail?.weight?.toFixed(2)} ct {packetDetail?.shape_name}{" "}
                                {packetDetail?.color_name} {packetDetail?.color_intensity_name} Diamonds
                            </Typography>
                            <Box sx={{ width: 220 }}>
                                <Box
                                    sx={{
                                        width: "100%",
                                        height: 10,
                                        borderRadius: "8px",
                                        overflow: "hidden",
                                        display: "flex",
                                        backgroundColor: "#f0f0f0",
                                    }}
                                >
                                    <Tooltip title={`${soldPercent}% Sold`} arrow>
                                        <Box
                                            sx={{
                                                width: `${soldPercent}%`,
                                                backgroundColor: "#ff4d4f",
                                                transition: "width 0.3s ease"
                                            }}
                                        />
                                    </Tooltip>
                                    <Tooltip title={`${memoPercent}% Memo`} arrow>
                                        <Box
                                            sx={{
                                                width: `${memoPercent}%`,
                                                backgroundColor: "#faad14",
                                                transition: "width 0.3s ease"
                                            }}
                                        />
                                    </Tooltip>
                                    <Tooltip title={`${remainPercent}% Available`} arrow>
                                        <Box
                                            sx={{
                                                width: `${remainPercent}%`,
                                                backgroundColor: "#52c41a",
                                                transition: "width 0.3s ease"
                                            }}
                                        />
                                    </Tooltip>
                                </Box>
                            </Box>
                        </Box>
                        <Table sx={{ marginTop: 3 }}>
                            <TableBody>
                                {[
                                    ["Packet Id", packetDetail?.packet_id],
                                    ["Shape", packetDetail?.shape_name],
                                    ["Fancy Color", packetDetail?.color_name],
                                    ["Color", packetDetail?.w_color_name],
                                    ["Clarity", packetDetail?.clarity_name],
                                    ["Price Per Carat", packetDetail?.price_per_carat],
                                    ["Carat", packetDetail?.weight?.toFixed(2)],
                                    [
                                        "Measurement",
                                        packetDetail?.measurement_length != null &&
                                            packetDetail?.measurement_width != null &&
                                            packetDetail?.measurement_depth != null
                                            ? `${packetDetail?.measurement_length} x ${packetDetail?.measurement_width} x ${packetDetail?.measurement_depth}`
                                            : "-"
                                    ],
                                    ["Supplier Stock ID", packetDetail?.supplier_stock_id],
                                    ["Branch", packetDetail?.company_name],
                                    ["Creted Date", moment(packetDetail?.created_at).format('DD-MM-YYYY')],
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
                </Grid>
                <Grid item xs={12} md={6} lg={6}>
                    <Grid container spacing={3} sx={{
                        mt: 10,
                        pl: 2
                    }}>
                        {cardDetails.map((item, index) => (
                            <Grid item xs={6} key={index}>
                                <Card sx={{ borderTop: `6px solid ${item.color}`, borderRadius: 2, boxShadow: 3 }}>
                                    <CardContent>
                                        <Typography variant="h6" fontWeight="bold" gutterBottom>
                                            {item.title}
                                        </Typography>
                                        <Box display="flex" justifyContent="space-between" mb={1}>
                                            <Typography variant="body2" color="text.secondary">Quantity</Typography>
                                            <Typography>{item.quantity}</Typography>
                                        </Box>
                                        <Box display="flex" justifyContent="space-between">
                                            <Typography variant="body2" color="text.secondary">Weight</Typography>
                                            <Typography>{item.weight?.toFixed(2)}</Typography>
                                        </Box>
                                        <Box display="flex" justifyContent="space-between" mb={1}>
                                            <Typography variant="body2" color="text.secondary">Price</Typography>
                                            {item?.price && <Typography>$ {item?.price.toLocaleString()}</Typography>}
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </Grid>
            </Grid>

            <Grid container spacing={3} sx={{ mt: 2 }}>
                {/* Memo Company List */}
                <Grid item xs={12} md={6}>
                    <Paper elevation={3} sx={{ borderRadius: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ bgcolor: 'primary.main', color: 'white', p: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="h6" sx={{ color: 'white', ml: 1 }}>
                                Memo Company List
                            </Typography>
                        </Box>
                        <TableContainer sx={{ flexGrow: 1, overflowY: 'auto' }}>
                            <Table size="small" stickyHeader>
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Memo ID</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Carat</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Company</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Qty</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {packetDetail?.memo_company_detail?.length > 0 ? (
                                        packetDetail.memo_company_detail.map((row: any, rowIndex: number) => (
                                            <TableRow
                                                key={row.id || rowIndex}
                                                onClick={() => route.push(`/memo/details/?id=${row.id}`)}
                                                sx={{
                                                    cursor: 'pointer',
                                                    bgcolor: rowIndex % 2 === 0 ? 'background.default' : 'grey.50',
                                                    '&:hover': { bgcolor: 'grey.100' },
                                                }}
                                            >
                                                <TableCell>{row.memo_number ?? '-'}</TableCell>
                                                <TableCell>{row.memo_weight != null ? row.memo_weight.toFixed(2) : '-'}</TableCell>
                                                <TableCell>{row.company_name || '-'}</TableCell>
                                                <TableCell>{row.memo_diamond_count ?? '-'}</TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={4} align="center">No Data Found</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Grid>

                {/* Invoice Company List */}
                <Grid item xs={12} md={6}>
                    <Paper elevation={3} sx={{ borderRadius: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ bgcolor: 'primary.main', color: 'white', p: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="h6" sx={{ color: 'white', ml: 1 }}>
                                Invoice Company List
                            </Typography>
                        </Box>
                        <TableContainer sx={{ flexGrow: 1, overflowY: 'auto' }}>
                            <Table size="small" stickyHeader>
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Invoice ID</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Carat</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Company</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Qty</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {packetDetail?.invoice_company_detail?.length > 0 ? (
                                        packetDetail.invoice_company_detail.map((row: any, rowIndex: number) => (
                                            <TableRow
                                                key={row.id || rowIndex}
                                                onClick={() => route.push(`/invoice/details/?id=${row.id}`)}
                                                sx={{
                                                    cursor: 'pointer',
                                                    bgcolor: rowIndex % 2 === 0 ? 'background.default' : 'grey.50',
                                                    '&:hover': { bgcolor: 'grey.100' },
                                                }}
                                            >
                                                <TableCell>{row.invoice_number ?? '-'}</TableCell>
                                                <TableCell>{row.invoice_weight != null ? row.invoice_weight.toFixed(2) : '-'}</TableCell>
                                                <TableCell>{row.company_name || '-'}</TableCell>
                                                <TableCell>{row.invoice_diamond_count ?? '-'}</TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={4} align="center">No Data Found</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Grid>
            </Grid>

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
                        Packet History – {packetDetail?.packet_id}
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
                    {packetDetail?.logs && packetDetail.logs.length > 0 ? (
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
                            {packetDetail.logs.map((log: any, index: number) => (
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
                                                        New Packet Added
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
                                                        Packet Updated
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
                                                        __html: parseLogDescription(log.description || log.message || 'Packet updated')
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
                                There are no log entries for this packet yet.
                            </Typography>
                        </Box>
                    )}
                </DialogContent>
            </Dialog>
        </Box >
    );
};

export default PacketDiamondDetailPage;
