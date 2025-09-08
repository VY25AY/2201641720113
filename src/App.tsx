import { CssBaseline, AppBar, Toolbar, Typography, Button, Container, Stack, ThemeProvider } from '@mui/material'
import { BrowserRouter, Link as RouterLink, Route, Routes } from 'react-router-dom'
import ShortenerPage from './pages/ShortenerPage'
import StatsPage from './pages/StatsPage'
import RedirectPage from './pages/RedirectPage'
import { ExpiredPage, NotFoundPage } from './pages/SystemPages'
import { theme } from './theme'

function App() {
  return (
    <ThemeProvider theme={theme}>
      <BrowserRouter>
        <CssBaseline />
        <AppBar position="sticky" color="primary">
          <Toolbar>
            <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>
              React URL Shortener
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button color="inherit" component={RouterLink} to="/">Shorten</Button>
              <Button color="inherit" component={RouterLink} to="/stats">Statistics</Button>
            </Stack>
          </Toolbar>
        </AppBar>
        <Container maxWidth="lg" sx={{ py: 3 }}>
          <Routes>
            <Route path="/" element={<ShortenerPage />} />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="/expired" element={<ExpiredPage />} />
            <Route path="/not-found" element={<NotFoundPage />} />
            <Route path="/:code" element={<RedirectPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Container>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
