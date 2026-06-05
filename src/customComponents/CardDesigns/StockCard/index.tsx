import ZoomIn from "@mui/icons-material/ZoomIn";
import Image from "@mui/icons-material/Image";
import Videocam from "@mui/icons-material/Videocam";
import {
    Box,
    Checkbox,
    IconButton,
    CardMedia,
    CardContent,
    Card,
    Typography,
} from '@mui/material'
import { useEffect, useState } from "react";
import { useRouter } from "next/router";

const getSafeImageSrc = (imageUrl?: string) => {
    if (!imageUrl) return '/finel-bg-remove.gif';
    if (/\.json(\?|$)/i.test(imageUrl)) return '/finel-bg-remove.gif';

    return imageUrl;
};

const DiamondCard = ({ diamond, selected, onSelect }: any) => {
    const [hovered, setHovered] = useState(false);
    const [imageSrc, setImageSrc] = useState(getSafeImageSrc(diamond.image));
    const router = useRouter();

    useEffect(() => {
        setImageSrc(getSafeImageSrc(diamond.image));
    }, [diamond?.id, diamond?.image]);

    const viewOnClickHandler = async (data: any) => {
        const encodedId = Buffer?.from(data?.id.toString(), 'utf-8').toString(
            'base64',
        )
        const url = `/stockDetail?stockId=${encodedId}`;
        window.open(url, '_blank');
    }
    const handleCheckboxChange = () => {
        onSelect(diamond);
    };

    return (
        <Card
            sx={{
                position: "relative",
                borderRadius: 2,
                overflow: "hidden",
                transition: "0.3s",
                boxShadow: "0 2px 6px rgba(0, 0, 0, 0.1)",
                "&:hover": { boxShadow: "0 4px 10px rgba(0, 0, 0, 0.2)" },
            }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            <Box sx={{ position: "relative", overflow: "hidden" }}>
                <CardMedia component="img"
                    onError={(e) => {
                        e.preventDefault();
                        setImageSrc('/finel-bg-remove.gif');
                    }}
                    height="355" image={imageSrc} alt="Diamond"
                />
                {hovered && diamond.video &&
                    <Box
                        component="iframe"
                        src={diamond.video}
                        loading="lazy"
                        {...{ autoPlay: true, loop: true, muted: true, playsInline: true }}
                        sx={{
                            cursor: "pointer",
                            background: "white",
                            position: "absolute",
                            pointerEvents: 'auto',
                            top: 0,
                            left: 0,
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            opacity: 1,
                            transform: "translateX(0)",
                            transition: "transform 0.5s ease, opacity 0.5s ease",
                        }}
                    />
                }
             
                <Box sx={{ position: "absolute", top: 8, left: 8, display: "flex", gap: 1 }}>
                    {diamond.status === "memo" ? (
                        <Box
                            sx={{
                                width: 20,
                                height: 20,
                                backgroundColor: "white",
                                display: "flex",
                                border: "1px solid rgba(204, 204, 204, 0.5)",
                                justifyContent: "center",
                                alignItems: "center",
                                borderRadius: "4px",
                                fontWeight: "bold",
                                color: "orange",
                                fontSize: "14px",
                                cursor: "pointer",
                                boxSizing: "border-box",
                            }}
                            onClick={(e) => {
                                e.stopPropagation();
                                window.open(`/memo/details/?id=${diamond.memo_id}`, "_blank");
                            }}
                        >
                            M
                        </Box>
                    ) : diamond.status === "sold" ? (
                        <Box
                            sx={{
                                width: 20,
                                height: 20,
                                backgroundColor: "white",
                                display: "flex",
                                border: "1px solid rgba(204, 204, 204, 0.5)",
                                justifyContent: "center",
                                alignItems: "center",
                                borderRadius: "4px",
                                fontWeight: "bold",
                                color: "red",
                                fontSize: "14px",
                                boxSizing: "border-box",
                                cursor: 'pointer'
                            }}
                            onClick={(e) => {
                                e.stopPropagation();
                                window.open(`/invoice/details/?id=${diamond.invoice_id}`, "_blank");
                            }}
                        >
                            S
                        </Box>
                    ) : (
                        <Checkbox
                            size="small"
                            checked={selected}
                            disabled={diamond.status === "On Memo" || diamond.status === "Sold"}
                            onChange={(e) => {
                                e.stopPropagation();
                                handleCheckboxChange();
                            }}
                            onClick={(e) => e.stopPropagation()}
                            icon={
                                <Box
                                    sx={{
                                        width: 20,
                                        height: 20,
                                        backgroundColor: "white",
                                        display: "flex",
                                        border: "1px solid rgba(204, 204, 204, 0.5)",
                                        justifyContent: "center",
                                        alignItems: "center",
                                        borderRadius: "4px",
                                        fontSize: "14px",
                                        boxSizing: "border-box",
                                    }}
                                />
                            }
                            checkedIcon={
                                <Box
                                    sx={{
                                        width: 20,
                                        height: 20,
                                        backgroundColor: "primary.main",
                                        display: "flex",
                                        justifyContent: "center",
                                        alignItems: "center",
                                        borderRadius: "4px",
                                        fontWeight: "bold",
                                        color: "white",
                                        fontSize: "14px",
                                        boxSizing: "border-box",
                                    }}
                                >
                                    ✓
                                </Box>
                            }
                            sx={{
                                color: "text.secondary",
                                padding: 0,
                                minWidth: "20px",
                                minHeight: "20px",
                                "&.Mui-disabled": {
                                    color: "transparent",
                                },
                            }}
                        />
                    )}
                </Box>

                {/* </Box> */}
                <Box sx={{ position: "absolute", top: 8, right: 8, display: "flex", gap: 1 }}>
                    <IconButton size="small" sx={{ bgcolor: "white", p: 0.5 }} onClick={() => viewOnClickHandler(diamond)}>
                        <ZoomIn fontSize="small" />
                    </IconButton>
                    {diamond.image && (
                        <IconButton
                            size="small"
                            sx={{ bgcolor: "white", p: 0.5 }}
                            onClick={() => window.open(diamond.image, "_blank")}
                        >
                            {/* eslint-disable-next-line jsx-a11y/alt-text */}
                            <Image fontSize="small" />
                        </IconButton>
                    )}
                    {diamond.video &&
                        <IconButton size="small" sx={{ bgcolor: "white", p: 0.5 }}
                            onClick={() => window.open(diamond.video, "_blank")}
                        >
                            <Videocam fontSize="small" />
                        </IconButton>
                    }
                </Box>
            </Box>
            <CardContent onClick={() => viewOnClickHandler(diamond)} sx={{ cursor: 'pointer', bgcolor: selected ? "#E5E5FF" : "white", display: 'flex', justifyContent: 'space-between', alignContent: 'center', alignItems: 'center', transition: "0.3s", px: 3, pt: 3 }}>
                <Box sx={{ width: '100%' }}>
                    {/* Company Name Header */}

                    {router?.pathname === '/stock-search' && 
                      <Box
                        sx={{
                            background: 'linear-gradient(135deg, #FBB2D2 0%, #FBB2D2 100%)',
                            color: "white",
                            px: 2.5,
                            py: 1.5,
                            borderRadius: 3,
                            mb: 2,
                            textAlign: 'center',
                            boxShadow: '0 2px 8px rgba(102, 126, 234, 0.3)',
                        }}>
                        <Typography variant="subtitle2" fontWeight={600} sx={{ fontSize: '0.875rem', letterSpacing: '0.5px' }}>
                            {diamond.company_name}
                        </Typography>
                    </Box>
                    }

                    {/* Status and Info Chips */}
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2.5 }}>
                        <Box
                            sx={{
                                backgroundColor: "#2c3e50",
                                color: "white",
                                px: 2,
                                py: 0.75,
                                borderRadius: 20,
                                fontSize: '0.75rem',
                                fontWeight: 500,
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px',
                                boxShadow: '0 2px 4px rgba(44, 62, 80, 0.3)',
                            }}>
                            {diamond.stock_id}
                        </Box>

                        <Box
                            sx={{
                                backgroundColor: diamond.status === "memo" ? "#FF9F43" : diamond.status === "available" ? "#28C76F" : "#EA5455",
                                color: "white",
                                px: 2,
                                py: 0.75,
                                borderRadius: 20,
                                fontSize: '0.75rem',
                                fontWeight: 500,
                                textTransform: 'capitalize',
                                letterSpacing: '0.5px',
                                boxShadow: `0 2px 4px ${diamond.status === "memo" ? "rgba(255, 159, 67, 0.3)" : diamond.status === "available" ? "rgba(40, 199, 111, 0.3)" : "rgba(234, 84, 85, 0.3)"}`,
                            }}
                        >
                            {diamond.status}
                        </Box>

                        {diamond.local_location && (
                            <Box
                                sx={{
                                    backgroundColor: "#8e44ad",
                                    color: "white",
                                    px: 2,
                                    py: 0.75,
                                    borderRadius: 20,
                                    fontSize: '0.75rem',
                                    fontWeight: 500,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px',
                                    boxShadow: '0 2px 4px rgba(142, 68, 173, 0.3)',
                                }}>
                                {diamond.local_location}
                            </Box>
                        )}
                    </Box>

                    {/* Diamond Details */}
                    <Typography 
                        variant="body2" 
                        sx={{ 
                            fontWeight: 600,
                            color: 'text.primary',
                            mb: 1.5,
                            fontSize: '1rem',
                            lineHeight: 1.4
                        }}
                    >
                        {diamond?.weight} ct {diamond?.shape_name} {diamond?.color_intensity_name} {diamond?.color_over_tone} {diamond?.color_name} {diamond?.clarity_name}
                    </Typography>

                    {/* Pricing */}
                    <Box sx={{ 
                        backgroundColor: '#f8f9fa', 
                        p: 2, 
                        borderRadius: 2,
                        border: '1px solid #e9ecef'
                    }}>
                        <Typography 
                            variant="body1" 
                            sx={{ 
                                color: '#495057',
                                fontWeight: 500,
                                fontSize: '0.9rem'
                            }}
                        >
                            <Box component="span" sx={{ color: 'black', fontWeight: 600 }}>
                                ${diamond.rate}/ct
                            </Box>
                            {' • '}
                            <Box component="span" sx={{ color: '#28a745', fontWeight: 600 }}>
                                ${(diamond.rate * diamond.weight).toFixed(2)} Total
                            </Box>
                        </Typography>
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
};

export default DiamondCard