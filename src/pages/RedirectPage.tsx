import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Box, CircularProgress, Container, Typography } from '@mui/material'
import { store } from '../lib/store'
import { useLogger } from '../hooks/useLogger'

export default function RedirectPage() {
  const params = useParams<{ code: string }>()
  const navigate = useNavigate()
  const log = useLogger()

  useEffect(() => {
    const code = params.code || ''
    const link = store.getByCode(code)
    if (!link) {
      log.warn('page', `Redirect: shortcode not found: ${code}`)
      navigate('/not-found', { replace: true })
      return
    }
    const click = store.recordClick(code, {
      source: 'app',
      userAgent: navigator.userAgent,
      referrer: document.referrer,
    })
    if (!click.ok) {
      log.warn('page', `Redirect blocked for ${code}: ${click.reason}`)
      navigate('/expired', { replace: true })
      return
    }
    log.info('page', `Redirecting ${code}`)
    window.location.href = link.originalUrl
  }, [params.code, navigate])

  return (
    <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
      <Box>
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>Redirecting...</Typography>
      </Box>
    </Container>
  )
}


