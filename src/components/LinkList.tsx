import { Stack, Paper, Typography, IconButton, Tooltip, Chip } from '@mui/material'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'

type Item = {
  url: string
  shortcode: string
  expiresAt: string
  baseUrl: string
}

export function LinkList({ items, onCopy }: { items: Item[]; onCopy: (text: string) => void }) {
  return (
    <Stack spacing={1}>
      {items.map((c, i) => {
        const shortUrl = `${c.baseUrl}/${c.shortcode}`
        return (
          <Paper key={i} sx={{ p: 1.5 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="center" justifyContent="space-between">
              <Stack spacing={0.5}>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>{shortUrl}</Typography>
                <Typography variant="body2" color="text.secondary">→ {c.url}</Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center">
                <Chip size="small" label={`Expires: ${new Date(c.expiresAt).toLocaleString()}`} />
                <Tooltip title="Copy to clipboard">
                  <IconButton onClick={() => onCopy(shortUrl)}>
                    <ContentCopyIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Open">
                  <IconButton href={shortUrl} target="_blank" rel="noreferrer">
                    <OpenInNewIcon />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Stack>
          </Paper>
        )
      })}
    </Stack>
  )
}


