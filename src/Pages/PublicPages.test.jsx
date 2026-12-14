import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Home from './Home'
import Portofolio from './Portofolio'
import ContactPage from './Contact'
import NotFoundPage from './404'
import ErrorBoundary from '../components/ErrorBoundary'

vi.mock('@lottiefiles/dotlottie-react', () => ({
  DotLottieReact: () => <div data-testid="lottie-mock" />,
}))

beforeEach(() => {
  window.scrollTo = vi.fn()
})

describe('Public pages & ErrorBoundary', () => {
  it('renders Home page without crashing', () => {
    render(<Home />)
    expect(screen.getByText(/Projects/i)).toBeInTheDocument()
  })

  it('renders Portofolio page with tabs and search input', () => {
    render(
      <MemoryRouter>
        <Portofolio />
      </MemoryRouter>
    )
    expect(screen.getByPlaceholderText(/Search projects/i)).toBeInTheDocument()
    expect(screen.getAllByText(/Projects/i).length).toBeGreaterThan(0)
  })

  it('renders Contact page with comments and quick contact links', () => {
    render(<ContactPage />)
    expect(screen.getByText(/Connect With Me/i)).toBeInTheDocument()
    expect(screen.getByText(/WhatsApp/i)).toBeInTheDocument()
    expect(screen.getByText(/Email/i)).toBeInTheDocument()
  })

  it('renders 404 page without crashing', () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>
    )
    expect(screen.getByText('404')).toBeInTheDocument()
  })

  it('catches render errors in ErrorBoundary and displays fallback UI', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const BrokenComponent = () => {
      throw new Error('Test crash')
    }

    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    )

    expect(screen.getByText(/Oops, Terjadi Kesalahan/i)).toBeInTheDocument()
    expect(screen.getByText('Test crash')).toBeInTheDocument()
    spy.mockRestore()
  })
})
