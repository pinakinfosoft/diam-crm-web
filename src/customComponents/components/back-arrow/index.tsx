import React from 'react'
import { useRouter } from 'next/router'
import { Tooltip } from '@mui/material'
import { SxProps, Theme } from '@mui/material/styles'
import { styled } from '@mui/material/styles'

type BackArrowProps = {
    onClick?: () => void
    fallbackPath?: string
    tooltipTitle?: string
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    sx?: SxProps<Theme>
}

const sizeMap = {
    sm: { button: 24, icon: 10 },
    md: { button: 30, icon: 12 },
    lg: { button: 36, icon: 14 },
}

const StyledButton = styled('button')<{ btnSize: number }>(({ theme, btnSize }) => ({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: btnSize,
    height: btnSize,
    borderRadius: '999px',
    border: `1px solid rgba(0, 0, 0, 0.1)`,
    background: theme.palette.background.paper,
    color: theme.palette.text.secondary,
    cursor: 'pointer',
    flexShrink: 0,
    padding: 0,
    transition: 'background 0.12s, border-color 0.12s, transform 0.08s',
    '&:hover': {
        background: theme.palette.action.hover,
        borderColor: 'rgba(0, 0, 0, 0.15)',
        color: theme.palette.text.primary,
    },
    '&:active': {
        transform: 'scale(0.94)',
    },
    '&:disabled': {
        opacity: 0.35,
        cursor: 'not-allowed',
        pointerEvents: 'none',
    },
    '&:focus-visible': {
        outline: `2px solid ${theme.palette.primary.main}`,
        outlineOffset: 2,
    },
    ...theme.applyStyles?.('dark', {
        border: `1px solid rgba(255, 255, 255, 0.1)`,
        '&:hover': {
            borderColor: 'rgba(255, 255, 255, 0.15)',
        },
    }),
}))

const ChevronIcon = ({ size }: { size: number }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 12 12"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            d="M7.5 2L3.5 6L7.5 10"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
)

const BackArrow = ({
    onClick,
    fallbackPath = '/',
    tooltipTitle = 'Back',
    size = 'md',
    disabled = false,
    sx,
}: BackArrowProps) => {
    const router = useRouter()
    const { button: btnSize, icon: iconSize } = sizeMap[size]
    const handleBack = () => {
        if (onClick) {
            onClick()

            return
        }
        if (typeof window !== 'undefined') {
            window.close()
            if (window.history.length > 1) {
                router.back()

                return
            }
        }
        router.push(fallbackPath)
    }

    return (
        <Tooltip title={tooltipTitle}>
            <span style={{ marginRight: 8 }}>
                <StyledButton
                    btnSize={btnSize}
                    onClick={handleBack}
                    aria-label="go-back"
                    disabled={disabled}
                    sx={sx}
                >
                    <ChevronIcon size={iconSize} />
                </StyledButton>
            </span>
        </Tooltip>
    )
}

export default BackArrow