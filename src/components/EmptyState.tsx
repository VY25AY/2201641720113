import { Box, Button, Stack, Typography } from '@mui/material'

type Props = {
  title: string
  subtitle?: string
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({ title, subtitle, actionLabel, onAction }: Props) {
  return (
    <Box sx={{ textAlign: 'center', py: 6 }}>
      <Stack spacing={1} alignItems="center">
        <Typography variant="h6">{title}</Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary">{subtitle}</Typography>
        )}
        {actionLabel && (
          <Button variant="contained" onClick={onAction} sx={{ mt: 1 }}>{actionLabel}</Button>
        )}
      </Stack>
    </Box>
  )}


