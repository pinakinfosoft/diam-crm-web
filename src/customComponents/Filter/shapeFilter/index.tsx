import { Box, Tooltip, Typography } from "@mui/material";
import { Controller } from "react-hook-form";

export const ShapeSelector = ({ control, name, options, onShapeChange }: any) => {
    return (
        <>
            <Typography>
                Shape
            </Typography>
            <Controller
                name={name}
                control={control}
                render={({ field }) => {
                    const selectedShapes = field.value || []
                    const handleShapeClick = (id: number) => {
                        const newSelected = selectedShapes.includes(id)
                            ? selectedShapes.filter((shapeId: any) => shapeId !== id)
                            : [...selectedShapes, id]

                        field.onChange(newSelected)
                        if (onShapeChange) {
                            onShapeChange(newSelected)
                        }
                    }

                    return (
                        <Box display="flex"
                            flexWrap="wrap"
                            justifyContent="flex-start"
                            alignItems="center"
                            gap={1} >
                            {options?.map((item: any) => (
                                <Box
                                    key={item.value}
                                >
                                    <Box
                                        sx={{
                                            display: "flex",
                                            flexDirection: "column",
                                            justifyContent: "center",
                                            alignItems: "center",
                                            cursor: "pointer",
                                            textAlign: "center",
                                        }}
                                        onClick={() => handleShapeClick(item.value)}
                                    >
                                        <Tooltip title={item.label}>
                                            <div
                                                className="cate-icon-box"
                                                style={{
                                                    padding: "8px",
                                                    borderRadius: "8px",
                                                    border: selectedShapes.includes(item.value)
                                                        ? "2px solid #BC5181"
                                                        : "2px solid #e0e0e0",
                                                    backgroundColor: selectedShapes.includes(item.value)
                                                        ? "#fce4ec"
                                                        : "#fff",
                                                    boxShadow: selectedShapes.includes(item.value)
                                                        ? "0 2px 8px rgba(188, 81, 129, 0.2)"
                                                        : "0 1px 3px rgba(0, 0, 0, 0.1)",
                                                    transition: "all 0.2s ease",
                                                    width: "48px",
                                                    height: "48px",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                }}
                                            >
                                                <img
                                                    src={item.image}
                                                    alt={item.label}
                                                    style={{
                                                        width: "28px",
                                                        height: "28px",
                                                        transition: "filter 0.2s ease",
                                                        filter: selectedShapes.includes(item.value) ? "grayscale(0%)" : "grayscale(20%)",
                                                    }} />
                                            </div>
                                        </Tooltip>
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                    )
                }} />
        </>
    );
};