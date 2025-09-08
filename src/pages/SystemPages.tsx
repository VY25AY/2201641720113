import { Container, Typography, Stack, Button } from '@mui/material'
import { useNavigate } from 'react-router-dom'

export function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Stack spacing={2}>
        <Typography variant="h5">Link not found</Typography>
        <Typography color="text.secondary">The shortcode you followed does not exist.</Typography>
        <Button variant="contained" onClick={() => navigate('/')}>Go Home</Button>
      </Stack>
    </Container>
  )
}

export function ExpiredPage() {
  const navigate = useNavigate()
  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Stack spacing={2}>
        <Typography variant="h5">Link expired</Typography>
        <Typography color="text.secondary">This short link has expired. Create a new one.</Typography>
        <Button variant="contained" onClick={() => navigate('/')}>Create New</Button>
      </Stack>
    </Container>
  )
}


