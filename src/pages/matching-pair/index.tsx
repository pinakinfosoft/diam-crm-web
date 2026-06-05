import React, { useState } from "react";
import {
    ToggleButton,
    ToggleButtonGroup,
    Button,
    Grid,
    TextField,
    Box,
    Typography,
    InputAdornment,
    Collapse,
    Divider,
    Card,
    CardContent,
    CardMedia,
    IconButton,
    Checkbox,
} from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SearchIcon from "@mui/icons-material/Search";
import { clarity, colorIntensity, colors, cutGrade, fluorescence, listData, polish, shade, shapesData, symmetry } from "src/utils/constant";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import ZoomIn from "@mui/icons-material/ZoomIn";
import Image from "@mui/icons-material/Image";
import Videocam from "@mui/icons-material/Videocam";
import FavoriteIcon from '@mui/icons-material/Favorite';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import EmailIcon from '@mui/icons-material/Email';
import BrowserUpdatedIcon from '@mui/icons-material/BrowserUpdated';
import PrintIcon from '@mui/icons-material/Print';
import RefreshIcon from '@mui/icons-material/Refresh';
import ListIcon from '@mui/icons-material/List';
import GridOnIcon from '@mui/icons-material/GridOn';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';

const DiamondCard = ({ diamond, selected, onSelect }: any) => {
    const [hovered, setHovered] = useState(false);

    return (
        <Card
            sx={{
                position: "relative",
                borderRadius: 2,

                // boxShadow: selected ? "0 0 10px rgba(0, 0, 0, 0.2)" : "none",
                overflow: "hidden",
                transition: "0.3s",
                boxShadow: "0 2px 6px rgba(0, 0, 0, 0.1)",
                "&:hover": { boxShadow: "0 4px 10px rgba(0, 0, 0, 0.2)" },
            }}
            onClick={() => onSelect(diamond)}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            <Box sx={{ position: "relative", overflow: "hidden" }}>
                <CardMedia component="img" height="300" image={diamond.image} alt="Diamond" />
                <Box
                    component="video"
                    src={diamond.video}
                    autoPlay
                    loop
                    muted
                    playsInline
                    sx={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        opacity: hovered ? 1 : 0,
                        transform: hovered ? "translateX(0)" : "translateX(-100%)",
                        transition: "transform 0.5s ease, opacity 0.5s ease",
                    }}
                />
                <Box sx={{ position: "absolute", top: 8, left: 8, display: "flex", gap: 1 }}>
                    <Checkbox
                        size='small'
                        checked={onSelect(diamond)}
                        sx={{ mb: -2, mt: -2.5, ml: -2.75 }}
                        onChange={() => onSelect(diamond)}
                    />
                </Box>
                <Box sx={{ position: "absolute", top: 8, right: 8, display: "flex", gap: 1 }}>
                    <IconButton size="small" sx={{ bgcolor: "white", p: 0.5 }}>
                        <ZoomIn fontSize="small" />
                    </IconButton>
                    <IconButton size="small" sx={{ bgcolor: "white", p: 0.5 }}>
                        {/* eslint-disable-next-line jsx-a11y/alt-text */}
                        <Image fontSize="small" />
                    </IconButton>
                    <IconButton size="small" sx={{ bgcolor: "white", p: 0.5 }}>
                        <Videocam fontSize="small" />
                    </IconButton>
                </Box>
            </Box>
            <CardContent sx={{ bgcolor: selected ? "#E5E5FF" : "white", display: 'flex', justifyContent: 'space-between', alignContent: 'center', alignItems: 'center', transition: "0.3s" }}>
                <Box>
                    <Typography variant="body2" color="textSecondary">
                        {diamond.id}, {diamond.label}
                    </Typography>
                    <Typography variant="body1" fontWeight="bold">
                        {diamond.shape}, {diamond.weight}CT, {diamond.color}, {diamond.clarity}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                        ${diamond.pricePerCt}/CT, ${diamond.totalPrice} Total
                    </Typography>
                </Box>
                <Box>
                    <FavoriteBorderIcon />
                </Box>
            </CardContent>
        </Card>
    );
};

const FilterComponent = () => {
    const [growthType, setGrowthType] = useState<string>("");
    const [status, setStatus] = useState<string>("");
    const [location, setLocation] = useState<string>("");
    const [stocksearch, setStocksearch] = useState<string>("");
    const [selectedShapes, setSelectedShapes] = useState<string[]>([]);
    const [carat, setCarat] = useState<number[]>([0, 0]);
    const [totalPrice, setTotalPrice] = useState<number[]>([0, 0]);
    const [selectedColors, setSelectedColors] = useState<string[]>([]);
    const [selectedClarity, setSelectedClarity] = useState<string[]>([]);
    const [selectedShade, setSelectedShade] = useState<string[]>([]);
    const [selectedCutGrade, setSelectedCutGrade] = useState<string[]>([]);
    const [selectedFluorescence, setSelectedFluorescence] = useState<string[]>([]);
    const [selectedColorIntensity, setSelectedColorIntensity] = useState<string[]>([]);
    const [selectedPolish, setSelectedPolish] = useState<string[]>([]);
    const [selectedSymmetry, setSelectedSymmetry] = useState<string[]>([]);
    const [selectedCulet, setSelectedCulet] = useState<any>([])
    const [selectedLab, setSelectedLab] = useState<any>([])
    const [selectedIcon, setSelectedIcon] = useState<"list" | "grid" | null>("grid");

    const [searchValues, setSearchValues] = useState<any>({
        depthFrom: "",
        depthTo: "",
        tableFrom: "",
        tableTo: "",
        lengthFrom: "",
        lengthTo: "",
        measuremnetWidthFrom: "",
        measuremnetWidthTo: "",
        measuremnetDepthFrom: "",
        measuremnetDepthTo: "",
        measuremnetHeightFrom: "",
        measuremnetHeightTo: "",
        quantityFrom: "",
        quantityTo: "",
        ratioFrom: "",
        ratioTo: "",
        girdleFrom: "",
        girdleTo: "",
        weightFrom: "",
        weightTo: ""
    });

    const [selectedData, setSelectedData] = useState(null);
    const [showAdvance, setShowAdvance] = useState(false);

    const handleCaratInputChange = (index: number, value: string) => {
        const newCarat = [...carat];
        newCarat[index] = value === "" ? 0 : parseFloat(value);
        setCarat(newCarat);
    };

    const handleTotalPriceInputChange = (index: number, value: string) => {
        const newTotalPrice = [...totalPrice];
        newTotalPrice[index] = value === "" ? 0 : parseFloat(value);
        setTotalPrice(newTotalPrice);
    };

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;
        setSearchValues((prev: any) => ({ ...prev, [name]: value }));
    };

    const handleReset = () => {
        setGrowthType('')
        setStatus('')
        setLocation('')
        setStocksearch('')
        setSelectedShapes([])
        setCarat([0, 0])
        setTotalPrice([0, 0])
        setSelectedColors([])
        setSelectedClarity([])
        setSelectedShade([])
        setSelectedCutGrade([])
        setSelectedFluorescence([])
        setSelectedColorIntensity([])
        setSelectedPolish([])
        setSelectedSymmetry([])
        setSelectedCulet([])
        setSelectedLab([])
        setSelectedIcon("grid")
        setSearchValues({
            depthFrom: "",
            depthTo: "",
            tableFrom: "",
            tableTo: "",
            lengthFrom: "",
            lengthTo: "",
            measuremnetWidthFrom: "",
            measuremnetWidthTo: "",
            measuremnetDepthFrom: "",
            measuremnetDepthTo: "",
            measuremnetHeightFrom: "",
            measuremnetHeightTo: "",
            quantityFrom: "",
            quantityTo: "",
            ratioFrom: "",
            ratioTo: "",
            girdleFrom: "",
            girdleTo: "",
            weightFrom: "",
            weightTo: ""
        })
    }

    return (
        <Box
            sx={{
                px: { xs: 2, sm: 4, md: 8, lg: 16, xl: 32 },
                pt: 10,
            }}
        >
            <Typography variant="h5" fontWeight="bold" gutterBottom>
                Matching Pair
            </Typography>
            <Divider sx={{ mb: 6, borderColor: "#808080" }} />
            <Grid container spacing={2} alignItems="center">
                <Grid item xs={3}>
                    <Typography variant="subtitle1">Growth Type</Typography>
                    <ToggleButtonGroup
                        value={growthType}
                        exclusive
                        onChange={(_, value) => value && setGrowthType(value)}
                        fullWidth
                        sx={{ display: 'flex', width: '100%' }}
                    >
                        <ToggleButton
                            size="small"
                            value="HPHT"
                            sx={{
                                flex: 1,
                                border: "1px solid #808080",
                                "&.Mui-selected": {
                                    backgroundColor: "#27323A",
                                    color: "white",
                                    "&:hover": {
                                        backgroundColor: "#27323A",
                                    },
                                },
                            }}
                        >
                            HPHT
                        </ToggleButton>
                        <ToggleButton
                            size="small"
                            value="CVD"
                            sx={{
                                flex: 1,
                                border: "1px solid #808080",
                                "&.Mui-selected": {
                                    backgroundColor: "#27323A",
                                    color: "white",
                                    "&:hover": {
                                        backgroundColor: "#27323A",
                                    },
                                },
                            }}
                        >
                            CVD
                        </ToggleButton>
                    </ToggleButtonGroup>
                </Grid>
                <Grid item xs={3}>
                    <Typography variant="subtitle1">Status</Typography>
                    <ToggleButtonGroup
                        value={status}
                        exclusive
                        onChange={(_, value) => value && setStatus(value)}
                        fullWidth
                        sx={{ display: 'flex', width: '100%' }}
                    >
                        <ToggleButton
                            size="small"
                            value="available"
                            sx={{
                                flex: 1,
                                border: "1px solid #808080",
                                "&.Mui-selected": {
                                    backgroundColor: "#27323A",
                                    color: "white",
                                    "&:hover": {
                                        backgroundColor: "#27323A",
                                    },
                                },
                            }}
                        >
                            Available
                        </ToggleButton>
                        <ToggleButton
                            size="small"
                            value="sold"
                            sx={{
                                flex: 1,
                                border: "1px solid #808080",
                                "&.Mui-selected": {
                                    backgroundColor: "#27323A",
                                    color: "white",
                                    "&:hover": {
                                        backgroundColor: "#27323A",
                                    },
                                },
                            }}
                        >
                            Sold
                        </ToggleButton>
                        <ToggleButton
                            size="small"
                            value="memo"
                            sx={{
                                flex: 1,
                                border: "1px solid #808080",
                                "&.Mui-selected": {
                                    backgroundColor: "#27323A",
                                    color: "white",
                                    "&:hover": {
                                        backgroundColor: "#27323A",
                                    },
                                },
                            }}
                        >
                            Memo
                        </ToggleButton>
                    </ToggleButtonGroup>
                </Grid>
                <Grid item xs={3}>
                    <Typography variant="subtitle1">Location</Typography>
                    <ToggleButtonGroup
                        value={location}
                        exclusive
                        onChange={(_, value) => value && setLocation(value)}
                        fullWidth
                        sx={{ display: 'flex', width: '100%' }}
                    >
                        <ToggleButton
                            size="small"
                            value="India"
                            sx={{
                                flex: 1,
                                border: "1px solid #808080",
                                "&.Mui-selected": {
                                    backgroundColor: "#27323A",
                                    color: "white",
                                    "&:hover": {
                                        backgroundColor: "#27323A",
                                    },
                                },
                            }}
                        >
                            India
                        </ToggleButton>
                        <ToggleButton
                            size="small"
                            value="USA"
                            sx={{
                                flex: 1,
                                border: "1px solid #808080",
                                "&.Mui-selected": {
                                    backgroundColor: "#27323A",
                                    color: "white",
                                    "&:hover": {
                                        backgroundColor: "#27323A",
                                    },
                                },
                            }}
                        >
                            USA
                        </ToggleButton>
                        <ToggleButton
                            size="small"
                            value="ARGENTINA"
                            sx={{
                                flex: 1,
                                border: "1px solid #808080",
                                "&.Mui-selected": {
                                    backgroundColor: "#27323A",
                                    color: "white",
                                    "&:hover": {
                                        backgroundColor: "#27323A",
                                    },
                                },
                            }}
                        >
                            ARGENTINA
                        </ToggleButton>
                    </ToggleButtonGroup>
                </Grid>
                <Grid item xs={3}>
                    <Typography variant="subtitle1">Search</Typography>
                    <TextField
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                '& fieldset': {
                                    borderColor: '#808080',
                                },
                                '&:hover fieldset': {
                                    borderColor: '#808080',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#808080',
                                },
                            }
                        }}
                        variant="outlined"
                        size="small"
                        value={stocksearch}
                        onChange={(e) => setStocksearch(e.target.value)}
                        fullWidth
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon />
                                </InputAdornment>
                            ),
                        }}
                    />
                </Grid>
            </Grid>
            <Box mt={3}>
                <Typography variant="subtitle1">Shapes</Typography>
                <Grid container rowSpacing={5} columnSpacing={2} justifyContent="center">
                    {shapesData.map(({ id, src, name }: any) => (
                        <Grid item key={id}>
                            <ToggleButton
                                value={name}
                                selected={selectedShapes.includes(name)}
                                onClick={() =>
                                    setSelectedShapes((prev) =>
                                        prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]
                                    )
                                }
                                sx={{
                                    width: 100,
                                    height: 100,
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    textAlign: "center",
                                    padding: 1,
                                    border: "1px solid #808080",
                                    "&.Mui-selected": {
                                        backgroundColor: "#27323A",
                                        color: "white",
                                        "&:hover": {
                                            backgroundColor: "#27323A",
                                        },
                                        "& .MuiTypography-root": {
                                            color: "white",
                                        },
                                    },
                                }}
                            >
                                <img
                                    src={src}
                                    alt={name}
                                    style={{ width: 50, height: 50, marginBottom: 5 }}
                                />
                                <Typography
                                    variant="body2"
                                    sx={{
                                        textAlign: "center",
                                        wordBreak: "break-word",
                                        minHeight: "32px",
                                        maxWidth: "100%",
                                    }}
                                >
                                    {name}
                                </Typography>
                            </ToggleButton>
                        </Grid>
                    ))}
                </Grid>
            </Box>
            <Box p={3}>
                <Grid container spacing={3} alignItems="center">
                    <Grid item xs={6}>
                        <Typography variant="subtitle1">Carat</Typography>
                        <Grid container spacing={2}>
                            <Grid item xs={6}>
                                <Typography variant="subtitle1">Min ct</Typography>
                                <TextField
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            '& fieldset': {
                                                borderColor: '#808080',
                                            },
                                            '&:hover fieldset': {
                                                borderColor: '#808080',
                                            },
                                            '&.Mui-focused fieldset': {
                                                borderColor: '#808080',
                                            },
                                        }
                                    }}
                                    variant="outlined"
                                    size="small"
                                    type="number"
                                    value={carat[0]}
                                    onChange={(e) => handleCaratInputChange(0, e.target.value)}
                                    fullWidth
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <Typography variant="subtitle1">Max ct</Typography>
                                <TextField
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            '& fieldset': {
                                                borderColor: '#808080',
                                            },
                                            '&:hover fieldset': {
                                                borderColor: '#808080',
                                            },
                                            '&.Mui-focused fieldset': {
                                                borderColor: '#808080',
                                            },
                                        }
                                    }}
                                    variant="outlined"
                                    size="small"
                                    type="number"
                                    value={carat[1]}
                                    onChange={(e) => handleCaratInputChange(1, e.target.value)}
                                    fullWidth
                                />
                            </Grid>
                        </Grid>
                    </Grid>
                    <Grid item xs={6}>
                        <Typography variant="subtitle1">Total $</Typography>
                        <Grid container spacing={2}>
                            <Grid item xs={6}>
                                <Typography variant="subtitle1">Min $</Typography>
                                <TextField
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            '& fieldset': {
                                                borderColor: '#808080',
                                            },
                                            '&:hover fieldset': {
                                                borderColor: '#808080',
                                            },
                                            '&.Mui-focused fieldset': {
                                                borderColor: '#808080',
                                            },
                                        }
                                    }}
                                    variant="outlined"
                                    size="small"
                                    type="number"
                                    value={totalPrice[0]}
                                    onChange={(e) => handleTotalPriceInputChange(0, e.target.value)}
                                    fullWidth
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <Typography variant="subtitle1">Max $</Typography>
                                <TextField
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            '& fieldset': {
                                                borderColor: '#808080',
                                            },
                                            '&:hover fieldset': {
                                                borderColor: '#808080',
                                            },
                                            '&.Mui-focused fieldset': {
                                                borderColor: '#808080',
                                            },
                                        }
                                    }}
                                    variant="outlined"
                                    size="small"
                                    type="number"
                                    value={totalPrice[1]}
                                    onChange={(e) => handleTotalPriceInputChange(1, e.target.value)}
                                    fullWidth
                                />
                            </Grid>
                        </Grid>
                    </Grid>
                </Grid>
                <Box mt={3}>
                    <Grid container spacing={3} alignItems="center">
                        <Grid item xs={6}>
                            <Typography variant="subtitle1">Color</Typography>
                            <ToggleButtonGroup
                                value={selectedColors}
                                onChange={(_, newColors) => setSelectedColors(newColors)}
                                aria-label="Color selection"
                            >
                                {colors.map((color) => (
                                    <ToggleButton key={color} value={color}
                                        sx={{
                                            border: "1px solid #808080",
                                            py: 1.5,
                                            px: 10,
                                            "&.Mui-selected": {
                                                backgroundColor: "#27323A",
                                                color: "white",
                                                "&:hover": {
                                                    backgroundColor: "#27323A",
                                                },
                                            },
                                        }} >
                                        {color}
                                    </ToggleButton>
                                ))}
                            </ToggleButtonGroup>
                        </Grid>
                        <Grid item xs={6}>
                            <Typography variant="subtitle1">Clarity</Typography>
                            <ToggleButtonGroup
                                value={selectedClarity}
                                onChange={(_, newClarity) => setSelectedClarity(newClarity)}
                                aria-label="Clarity selection"
                            >
                                {clarity.map((level) => (
                                    <ToggleButton key={level} value={level}
                                        sx={{
                                            border: "1px solid #808080",
                                            py: 1.5,
                                            px: 9,
                                            "&.Mui-selected": {
                                                backgroundColor: "#27323A",
                                                color: "white",
                                                "&:hover": {
                                                    backgroundColor: "#27323A",
                                                },
                                            },
                                        }}
                                    >
                                        {level}
                                    </ToggleButton>
                                ))}
                            </ToggleButtonGroup>
                        </Grid>
                    </Grid>
                </Box>
                <Box mt={3}>
                    <Grid container spacing={3} alignItems="center">
                        <Grid item xs={6}>
                            <Typography variant="subtitle1">Shade</Typography>
                            <ToggleButtonGroup
                                value={selectedShade}
                                onChange={(_, newShade) => setSelectedShade(newShade)}
                                aria-label="shade selection"
                            >
                                {shade.map((shade) => (
                                    <ToggleButton key={shade} value={shade}
                                        sx={{
                                            border: "1px solid #808080",
                                            py: 1.5,
                                            px: 10,
                                            "&.Mui-selected": {
                                                backgroundColor: "#27323A",
                                                color: "white",
                                                "&:hover": {
                                                    backgroundColor: "#27323A",
                                                },
                                            },
                                        }} >
                                        {shade}
                                    </ToggleButton>
                                ))}
                            </ToggleButtonGroup>
                        </Grid>
                        <Grid item xs={6}>
                            <Typography variant="subtitle1">Cut Grade</Typography>
                            <ToggleButtonGroup
                                value={selectedCutGrade}
                                onChange={(_, newCutGrade) => setSelectedCutGrade(newCutGrade)}
                                aria-label="cut grade selection"
                            >
                                {cutGrade.map((grade) => (
                                    <ToggleButton key={grade} value={grade}
                                        sx={{
                                            border: "1px solid #808080",
                                            py: 1.5,
                                            px: 9,
                                            "&.Mui-selected": {
                                                backgroundColor: "#27323A",
                                                color: "white",
                                                "&:hover": {
                                                    backgroundColor: "#27323A",
                                                },
                                            },
                                        }}
                                    >
                                        {grade}
                                    </ToggleButton>
                                ))}
                            </ToggleButtonGroup>
                        </Grid>
                    </Grid>
                </Box>
                <Box mt={3}>
                    <Grid container spacing={3} alignItems="center">
                        <Grid item xs={6}>
                            <Typography variant="subtitle1">Fluorescence</Typography>
                            <ToggleButtonGroup
                                value={selectedFluorescence}
                                onChange={(_, newfluorescence) => setSelectedFluorescence(newfluorescence)}
                                aria-label="fluorescence selection"
                            >
                                {fluorescence.map((fluorescence) => (
                                    <ToggleButton key={fluorescence} value={fluorescence}
                                        sx={{
                                            border: "1px solid #808080",
                                            py: 1.5,
                                            px: 10,
                                            "&.Mui-selected": {
                                                backgroundColor: "#27323A",
                                                color: "white",
                                                "&:hover": {
                                                    backgroundColor: "#27323A",
                                                },
                                            },
                                        }} >
                                        {fluorescence}
                                    </ToggleButton>
                                ))}
                            </ToggleButtonGroup>
                        </Grid>
                        <Grid item xs={6}>
                            <Typography variant="subtitle1">Color Intensity</Typography>
                            <ToggleButtonGroup
                                value={selectedColorIntensity}
                                onChange={(_, colorIntensity) => setSelectedColorIntensity(colorIntensity)}
                                aria-label="cut grade selection"
                            >
                                {colorIntensity.map((colorIntensity) => (
                                    <ToggleButton key={colorIntensity} value={colorIntensity}
                                        sx={{
                                            border: "1px solid #808080",
                                            py: 1.5,
                                            px: 9,
                                            "&.Mui-selected": {
                                                backgroundColor: "#27323A",
                                                color: "white",
                                                "&:hover": {
                                                    backgroundColor: "#27323A",
                                                },
                                            },
                                        }}
                                    >
                                        {colorIntensity}
                                    </ToggleButton>
                                ))}
                            </ToggleButtonGroup>
                        </Grid>
                    </Grid>
                </Box>
                <Box mt={3}>
                    <Grid container spacing={3} alignItems="center">
                        <Grid item xs={6}>
                            <Typography variant="subtitle1">Polish</Typography>
                            <ToggleButtonGroup
                                value={selectedPolish}
                                onChange={(_, newPolish) => setSelectedPolish(newPolish)}
                                aria-label="polish selection"
                            >
                                {polish.map((polish) => (
                                    <ToggleButton key={polish} value={polish}
                                        sx={{
                                            border: "1px solid #808080",
                                            py: 1.5,
                                            px: 10,
                                            "&.Mui-selected": {
                                                backgroundColor: "#27323A",
                                                color: "white",
                                                "&:hover": {
                                                    backgroundColor: "#27323A",
                                                },
                                            },
                                        }} >
                                        {polish}
                                    </ToggleButton>
                                ))}
                            </ToggleButtonGroup>
                        </Grid>
                        <Grid item xs={6}>
                            <Typography variant="subtitle1">Symmetry</Typography>
                            <ToggleButtonGroup
                                value={selectedSymmetry}
                                onChange={(_, newSymmetry) => setSelectedSymmetry(newSymmetry)}
                                aria-label="symmetry selection"
                            >
                                {symmetry.map((symmetry) => (
                                    <ToggleButton key={symmetry} value={symmetry}
                                        sx={{
                                            border: "1px solid #808080",
                                            py: 1.5,
                                            px: 9,
                                            "&.Mui-selected": {
                                                backgroundColor: "#27323A",
                                                color: "white",
                                                "&:hover": {
                                                    backgroundColor: "#27323A",
                                                },
                                            },
                                        }}
                                    >
                                        {symmetry}
                                    </ToggleButton>
                                ))}
                            </ToggleButtonGroup>
                        </Grid>
                    </Grid>
                </Box>
            </Box>
            <Collapse in={showAdvance} timeout={500}>
                <Box sx={{ borderRadius: 2, mt: 4, mb: 4 }}>
                    <Typography variant="h6" align="center" sx={{ mb: 4, bgcolor: "#d1d1d1", p: 1, borderRadius: 1 }}>
                        Advanced Search
                    </Typography>
                    <Grid container spacing={2}>
                        <Grid item xs={6}>
                            <Typography variant="body1" sx={{ mb: 1 }}>Culet</Typography>
                            <ToggleButtonGroup
                                value={selectedCulet}
                                onChange={(_, newCulet) => setSelectedCulet(newCulet)}
                                aria-label="Color selection"
                            >
                                {["NON", "VSM", "SML", "MED", "LARGE"].map((label) => (
                                    <ToggleButton key={label} value={label}
                                        sx={{
                                            border: "1px solid #808080",
                                            py: 1.5,
                                            "&.Mui-selected": {
                                                backgroundColor: "#27323A",
                                                color: "white",
                                                "&:hover": {
                                                    backgroundColor: "#27323A",
                                                },
                                            },
                                        }}>
                                        {label}
                                    </ToggleButton>
                                ))}
                            </ToggleButtonGroup>
                        </Grid>
                        <Grid item xs={6}>
                            <Typography variant="body1" sx={{ mb: 1 }}>Lab</Typography>
                            <ToggleButtonGroup
                                value={selectedLab}
                                onChange={(_, newLab) => setSelectedLab(newLab)}
                                aria-label="Lab selection"
                            >
                                {["IGI"].map((label) => (
                                    <ToggleButton key={label} value={label}
                                        sx={{
                                            border: "1px solid #808080",
                                            py: 1.5,
                                            "&.Mui-selected": {
                                                backgroundColor: "#27323A",
                                                color: "white",
                                                "&:hover": {
                                                    backgroundColor: "#27323A",
                                                },
                                            },
                                        }}>
                                        {label}
                                    </ToggleButton>
                                ))}
                            </ToggleButtonGroup>
                        </Grid>
                    </Grid>
                    <Grid container spacing={2}>
                        {[
                            { label: "Depth%", from: "depthFrom", to: "depthTo" },
                            { label: "Table%", from: "tableFrom", to: "tableTo" },
                            { label: "Length", from: "lengthFrom", to: "lengthTo" },
                            { label: "Measurement Width", from: "measuremnetWidthFrom", to: "measuremnetWidthTo" },
                            { label: "Measurement Width", from: "measuremnetHeightFrom", to: "measuremnetHeightTo" },
                            { label: "Measurement Width", from: "measuremnetDepthFrom", to: "measuremnetWidthTo" },
                            { label: "Weight", from: "weightFrom", to: "weightTo" },
                            { label: "Ratio", from: "ratioFrom", to: "ratioTo" },
                            { label: "Girdle%", from: "girdleFrom", to: "girdleTo" },
                            { label: "Quantity", from: "quantityFrom", to: "quantityTo" },
                        ].map(({ label, from, to }) => (
                            <Grid item xs={6} sm={4} md={3} key={label} mt={3}>
                                <Typography variant="body1">{label}</Typography>
                                <Box display="flex" gap={1}>
                                    <TextField
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                '& fieldset': {
                                                    borderColor: '#808080',
                                                },
                                                '&:hover fieldset': {
                                                    borderColor: '#808080',
                                                },
                                                '&.Mui-focused fieldset': {
                                                    borderColor: '#808080',
                                                },
                                            }
                                        }}
                                        variant="outlined"
                                        size="small"
                                        placeholder="From"
                                        name={from}
                                        value={searchValues[from]}
                                        onChange={handleChange}
                                        fullWidth
                                    />
                                    <TextField
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                '& fieldset': {
                                                    borderColor: '#808080',
                                                },
                                                '&:hover fieldset': {
                                                    borderColor: '#808080',
                                                },
                                                '&.Mui-focused fieldset': {
                                                    borderColor: '#808080',
                                                },
                                            }
                                        }}
                                        variant="outlined"
                                        size="small"
                                        placeholder="To"
                                        name={to}
                                        value={searchValues[to]}
                                        onChange={handleChange}
                                        fullWidth
                                    />
                                </Box>
                            </Grid>
                        ))}
                    </Grid>
                </Box>
            </Collapse>
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    bgcolor: "#e0e0e0",
                    p: 2,
                    borderRadius: 3,
                    marginTop: 5
                }}
            >
                <Button
                    variant="contained"
                    sx={{
                        backgroundColor: "white",
                        color: "black",
                        textTransform: "none",
                        borderRadius: 2,
                        boxShadow: "none",
                        "&:hover": { backgroundColor: "#f5f5f5" },
                    }}
                    onClick={() => setShowAdvance((prev) => !prev)}
                    startIcon={showAdvance ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                >
                    {showAdvance ? "Hide Advance Filters" : "Show Advance Filters"}
                </Button>
                <Typography variant="body1" color="textSecondary">
                    2279 Total Stones Found
                </Typography>
                <Grid container spacing={1} sx={{ width: "auto" }}>
                    <Grid item>
                        <Button
                            variant="contained"
                            sx={{
                                backgroundColor: "#5c636a",
                                color: "white",
                                textTransform: "none",
                                borderRadius: 2,
                                boxShadow: "none",
                                "&:hover": {
                                    backgroundColor: "#4a5258",
                                    "& .MuiSvgIcon-root": {
                                        transform: "rotate(-360deg)",
                                        transition: "transform 0.5s ease-in-out",
                                    },
                                },
                            }}
                            onClick={handleReset}
                            startIcon={<RestartAltIcon />}
                        >
                            Reset
                        </Button>
                    </Grid>
                    <Grid item>
                        <Button
                            variant="contained"
                            sx={{
                                backgroundColor: "#26a69a",
                                color: "white",
                                textTransform: "none",
                                borderRadius: 2,
                                boxShadow: "none",
                                "&:hover": { backgroundColor: "#1d8f85" },
                            }}
                            startIcon={<SearchIcon />}
                        >
                            Search
                        </Button>
                    </Grid>
                </Grid>
            </Box>

            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    p: 2,
                    borderRadius: 3,
                    marginTop: 5
                }}
            >
                <Box>
                    <Button
                        variant="contained"
                        sx={{
                            backgroundColor: "#27323A",
                            color: "white",
                            textTransform: "none",
                            borderRadius: 2,
                            boxShadow: "none",
                            mr: 1,
                            "&:hover": { backgroundColor: "#f5f5f5", color: "black" },
                        }}
                        startIcon={<FavoriteIcon />}
                    >
                        Add To Whishlist
                    </Button>
                    <Button
                        variant="contained"
                        sx={{
                            backgroundColor: "#27323A",
                            color: "white",
                            textTransform: "none",
                            borderRadius: 2,
                            boxShadow: "none",
                            mr: 1,

                            "&:hover": { backgroundColor: "#f5f5f5", color: "black" },
                        }}
                        startIcon={<ShoppingCartIcon />}
                    >
                        Add To Cart
                    </Button>
                    <Button
                        variant="contained"
                        sx={{
                            backgroundColor: "#27323A",
                            color: "white",
                            textTransform: "none",
                            borderRadius: 2,
                            boxShadow: "none",
                            mr: 1,

                            "&:hover": { backgroundColor: "#f5f5f5", color: "black" },
                        }}
                        startIcon={<EmailIcon />}
                    >
                        Mail
                    </Button>
                    <Button
                        variant="contained"
                        sx={{
                            backgroundColor: "#27323A",
                            color: "white",
                            textTransform: "none",
                            borderRadius: 2,
                            mr: 1,

                            boxShadow: "none",
                            "&:hover": { backgroundColor: "#f5f5f5", color: "black" },
                        }}
                        startIcon={<BrowserUpdatedIcon />}
                    >
                        Export to Excel
                    </Button>
                    <Button
                        variant="contained"
                        sx={{
                            backgroundColor: "#27323A",
                            color: "white",
                            textTransform: "none",
                            borderRadius: 2,
                            mr: 1,

                            boxShadow: "none",
                            "&:hover": { backgroundColor: "#f5f5f5", color: "black" },
                        }}
                        startIcon={<PrintIcon />}
                    >
                        Print List
                    </Button>
                    <Button
                        variant="text"
                        sx={{
                            color: "black",
                            textTransform: "none",
                            borderRadius: 2,
                            mx: 4,
                            boxShadow: "none",
                            "&:hover": { backgroundColor: "#27323A", color: "white" },
                        }}
                        startIcon={<RefreshIcon />}
                    >
                        Refresh
                    </Button>
                </Box>

                <Grid container sx={{ width: "auto" }}>
                    <IconButton
                        onClick={() => setSelectedIcon("list")}
                        sx={{
                            color: selectedIcon === "list" ? "white" : "black",
                            backgroundColor: selectedIcon === "list" ? "black" : "transparent",
                            "&:hover": {
                                backgroundColor: "black",
                                color: "white",
                            },
                            borderRadius: "12px",
                            mr: 1
                        }}
                    >
                        <ListIcon />
                    </IconButton>
                    <IconButton
                        onClick={() => setSelectedIcon("grid")}
                        sx={{
                            color: selectedIcon === "grid" ? "white" : "black",
                            backgroundColor: selectedIcon === "grid" ? "black" : "transparent",
                            "&:hover": {
                                backgroundColor: "black",
                                color: "white",
                            },
                            borderRadius: "12px",
                        }}
                    >
                        <GridOnIcon />
                    </IconButton>
                </Grid>
            </Box>

            {selectedIcon === "grid" ?
                <Grid container spacing={5} sx={{ pt: 10 }}>
                    {listData.map((diamond, index) => (
                        <Grid item xs={12} sm={6} md={4} lg={4} xl={3} key={diamond.id}>
                            <DiamondCard diamond={diamond} selected={selectedData === diamond} onSelect={setSelectedData} />
                        </Grid>
                    ))}
                </Grid>
                : ''
            }

        </Box>
    );
};

export default FilterComponent;