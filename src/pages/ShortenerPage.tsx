import { useMemo, useState } from 'react'
import { Box, Button, Container, Stack, TextField, Typography, Alert, Paper, Snackbar } from '@mui/material'
import { z } from 'zod'
import { store, getAppBaseUrl } from '../lib/store'
import { useLogger } from '../hooks/useLogger'

const InputSchema = z.object({
  url: z.string().min(1, 'URL is required'),
  validityMinutes: z
    .string()
    .optional()
    .transform((v) => (v === undefined || v === '' ? undefined : Number(v)))
    .refine((v) => v === undefined || (Number.isInteger(v) && v > 0 && v <= 24 * 60), {
      message: 'Enter minutes between 1 and 1440',
    }),
  shortcode: z
    .string()
    .optional()
    .refine((v) => v === undefined || v === '' || /^[a-zA-Z0-9-_]{3,30}$/.test(v), {
      message: '3-30 chars: a-z A-Z 0-9 - _',
    }),
})

type Row = {
  url: string
  validityMinutes: string
  shortcode: string
}

const emptyRow = (): Row => ({ url: '', validityMinutes: '', shortcode: '' })

export default function ShortenerPage() {
  const log = useLogger()
  const [rows, setRows] = useState<Row[]>([emptyRow()])
  const [result, setResult] = useState<
    | null
    | {
        created: Array<{ shortcode: string; originalUrl: string; expiresAt: string }>
        errors: Array<{ index: number; message: string }>
      }
  >(null)
  const [copied, setCopied] = useState<string | null>(null)

  const canAddRow = rows.length < 5

  const handleAddRow = () => {
    if (canAddRow) setRows((r) => [...r, emptyRow()])
  }

  const handleChange = (index: number, key: keyof Row, value: string) => {
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, [key]: value } : r)))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    log.info('page', 'Shorten submit clicked')
    const parsed = rows
      .map((r) => ({
        url: r.url.trim(),
        validityMinutes: r.validityMinutes,
        shortcode: r.shortcode.trim(),
      }))
      .filter((r) => r.url || r.shortcode || r.validityMinutes !== '')

    const validated: Array<z.infer<typeof InputSchema> | { __error: string }> = parsed.map((p) => {
      const res = InputSchema.safeParse(p)
      if (!res.success) {
        const first = res.error.issues?.[0]
        return { __error: first?.message || 'Invalid input' }
      }
      return res.data
    })

    const inputs = validated
      .map((v, index) => {
        if ('__error' in v) return { __error: v.__error, index }
        return { index, ...v }
      })

    const errors = inputs
      .filter((v) => '__error' in v)
      .map((e: any) => ({ index: e.index, message: e.__error as string }))

    const okInputs = inputs.filter((v) => !('__error' in v)) as Array<{
      index: number
      url: string
      validityMinutes?: number
      shortcode?: string
    }>

    const { created, errors: createErrors } = store.createMany(
      okInputs.map((v) => ({ url: v.url, validityMinutes: v.validityMinutes, shortcode: v.shortcode }))
    )

    const combinedErrors = [
      ...errors,
      ...createErrors,
    ]

    setResult({
      created: created.map((c) => ({ shortcode: c.shortcode, originalUrl: c.originalUrl, expiresAt: c.expiresAt })),
      errors: combinedErrors,
    })
    if (combinedErrors.length > 0) {
      log.warn('page', `Shorten validation errors: ${combinedErrors.length}`)
    }
    if (created.length > 0) {
      log.info('page', `Created ${created.length} short links`)
    }
  }

  const baseUrl = useMemo(() => getAppBaseUrl(), [])

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4">URL Shortener</Typography>
        <Typography variant="body2" color="text.secondary">
          Add up to 5 URLs. Default validity is 30 minutes. Custom shortcodes must be unique.
        </Typography>

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2}>
            {rows.map((row, idx) => (
              <Paper key={idx} sx={{ p: 2 }}>
                <Stack spacing={2}>
                  <TextField
                    label={`URL #${idx + 1}`}
                    placeholder="https://example.com/page"
                    value={row.url}
                    onChange={(e) => handleChange(idx, 'url', e.target.value)}
                    fullWidth
                    required={false}
                  />
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                      label="Validity (minutes)"
                      placeholder="30"
                      value={row.validityMinutes}
                      onChange={(e) => handleChange(idx, 'validityMinutes', e.target.value)}
                      inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }}
                      fullWidth
                    />
                    <TextField
                      label="Custom shortcode"
                      placeholder="my-link-1"
                      value={row.shortcode}
                      onChange={(e) => handleChange(idx, 'shortcode', e.target.value)}
                      fullWidth
                    />
                  </Stack>
                </Stack>
              </Paper>
            ))}
            <Stack direction="row" spacing={2}>
              <Button variant="outlined" onClick={handleAddRow} disabled={!canAddRow}>
                Add URL
              </Button>
              <Button type="submit" variant="contained">
                Shorten
              </Button>
            </Stack>
          </Stack>
        </Box>

        {result && (
          <Stack spacing={2}>
            {result.errors.length > 0 && (
              <Alert severity="error">
                {result.errors.map((e, i) => (
                  <div key={i}>Row {e.index + 1}: {e.message}</div>
                ))}
              </Alert>
            )}

            {result.created.length > 0 && (
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" sx={{ mb: 1 }}>Shortened Links</Typography>
                <Stack spacing={1}>
                  {result.created.map((c, i) => {
                    const link = `${baseUrl}/${c.shortcode}`
                    return (
                      <Stack key={i} direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="center" justifyContent="space-between">
                        <Stack>
                          <Typography variant="body1" sx={{ fontWeight: 600 }}>{link}</Typography>
                          <Typography variant="body2" color="text.secondary">→ {c.originalUrl}</Typography>
                          <Typography variant="caption" color="text.secondary">Expires {new Date(c.expiresAt).toLocaleString()}</Typography>
                        </Stack>
                        <Stack direction="row" spacing={1}>
                          <Button variant="outlined" onClick={() => { navigator.clipboard.writeText(link); setCopied(link) }}>Copy</Button>
                          <Button variant="contained" href={link} target="_blank" rel="noreferrer">Open</Button>
                        </Stack>
                      </Stack>
                    )
                  })}
                </Stack>
              </Paper>
            )}

            <Snackbar
              open={!!copied}
              autoHideDuration={2000}
              onClose={() => setCopied(null)}
              message="Copied to clipboard"
            />
          </Stack>
        )}
      </Stack>
    </Container>
  )
}


