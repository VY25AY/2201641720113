import { useMemo } from 'react'
import { Box, Container, Paper, Stack, Typography, Chip, Divider, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material'
import { store } from '../lib/store'
import { EmptyState } from '../components/EmptyState'
import { useLogger } from '../hooks/useLogger'

export default function StatsPage() {
  const links = useMemo(() => store.getAll(), [])
  const log = useLogger()
  log.debug('page', `Stats rendered with ${links.length} links`)

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4">Statistics</Typography>
        {links.length === 0 ? (
          <EmptyState title="No links yet" subtitle="Create some short links to see statistics here." />
        ) : (
          <Paper>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Shortcode</TableCell>
                  <TableCell>Original URL</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell>Expires</TableCell>
                  <TableCell align="right">Clicks</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {links.map((l) => (
                  <TableRow key={l.id} hover>
                    <TableCell>/{l.shortcode}</TableCell>
                    <TableCell>{l.originalUrl}</TableCell>
                    <TableCell>{new Date(l.createdAt).toLocaleString()}</TableCell>
                    <TableCell>{new Date(l.expiresAt).toLocaleString()}</TableCell>
                    <TableCell align="right">
                      <Chip label={l.clicks.length} color={l.clicks.length > 0 ? 'primary' : 'default'} size="small" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        )}
      </Stack>
    </Container>
  )
}


