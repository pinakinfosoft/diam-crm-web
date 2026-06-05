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
    Tooltip,
} from '@mui/material'
import { useEffect, useState } from "react";

const getSafeImageSrc = (imageUrl?: string) => {
    if (!imageUrl) return '/finel-bg-remove.gif';
    if (/\.json(\?|$)/i.test(imageUrl)) return '/finel-bg-remove.gif';

    return imageUrl;
};

const PacketDiamondCard = ({ diamond, selected, onSelect }: any) => {
    const [hovered, setHovered] = useState(false);
    const [imageSrc, setImageSrc] = useState(getSafeImageSrc(diamond.image));
    const isRvStatus = String(diamond?.status ?? '').trim().toUpperCase() === 'RV';

    useEffect(() => {
        setImageSrc(getSafeImageSrc(diamond.image));
    }, [diamond?.id, diamond?.image]);

    const viewOnClickHandler = async (data: any) => {
        const encodedId = Buffer?.from(data?.id.toString(), 'utf-8').toString(
            'base64',
        )
        const url = `/packetDiamondDetail?packetId=${encodedId}`;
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
                    height="320" image={imageSrc} alt="Diamond"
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
                    <Checkbox
                        size="small"
                        checked={selected}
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
                </Box>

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
            <CardContent onClick={() => viewOnClickHandler(diamond)} sx={{ cursor: 'pointer', bgcolor: selected ? "#E5E5FF" : "white", display: 'flex', justifyContent: 'space-between', alignContent: 'center', alignItems: 'center', transition: "0.3s" }}>
                <Box>
                    <Typography variant="body2" color="textSecondary" sx={{ mb: 1, textTransform: 'uppercase', display: 'flex' }}>
                        <Box
                            sx={{
                                backgroundColor: "#27323A",
                                color: "white",
                                px: 2,
                                py: 1,
                                borderRadius: 2,
                            }}>
                            <span className="material-icons text-[15px]">{diamond.packet_id}</span>
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: 200, ml: 5 }}>
                            <Box
                                sx={{
                                    width: '50%',
                                    height: 8,
                                    borderRadius: 1,
                                    display: 'flex',
                                    overflow: 'hidden',
                                }}
                            >
                                {isRvStatus ? (
                                    <Tooltip title="100% RV" arrow>
                                        <Box sx={{ width: '100%', backgroundColor: '#000000', cursor: 'pointer' }} />
                                    </Tooltip>
                                ) : (
                                    <>
                                        <Tooltip title={`${diamond?.sold_out_status_per}% Sold`} arrow>
                                            <Box sx={{ width: `${diamond?.sold_out_status_per}%`, backgroundColor: '#ff4d4f', cursor: 'pointer' }} />
                                        </Tooltip>
                                        <Tooltip title={`${diamond?.memo_status_per}% Memo`} arrow>
                                            <Box sx={{ width: `${diamond?.memo_status_per}%`, backgroundColor: '#faad14', cursor: 'pointer' }} />
                                        </Tooltip>
                                        <Tooltip title={`${diamond?.available_status_per}% Available`} arrow>
                                            <Box sx={{ width: `${diamond?.available_status_per}%`, backgroundColor: '#52c41a', cursor: 'pointer' }} />
                                        </Tooltip>
                                    </>
                                )}
                            </Box>
                        </Box>
                    </Typography>
                    <Typography variant="body1" fontWeight="bold">
                        {diamond?.weight} ct {diamond?.shape_name} {diamond.color_name}
                    </Typography>
                    <Typography variant="body1" color="WindowText" sx={{ mt: 1 }}>
                        Total Pices {diamond.quantity} - Total Weight {diamond.weight}
                    </Typography>
                </Box>
            </CardContent>
        </Card>
    );
};

export default PacketDiamondCard