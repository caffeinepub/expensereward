import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { TrendingUp, Shield, Award, BarChart3, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-16">
        <div className="flex items-center gap-3 mb-8">
          <img
            src="/assets/generated/wealthwise-logo.dim_128x128.png"
            alt="WealthWise"
            className="w-14 h-14 rounded-2xl shadow-glow"
          />
          <span className="font-display text-3xl font-bold text-foreground">WealthWise</span>
        </div>

        <h1 className="font-display text-4xl md:text-5xl font-bold text-center mb-4 max-w-xl leading-tight">
          Track Expenses.{' '}
          <span className="text-green-accent">Earn Rewards.</span>{' '}
          <span className="text-gold">Grow Wealth.</span>
        </h1>

        <p className="text-muted-foreground text-lg text-center max-w-md mb-10">
          Your all-in-one financial companion. Manage spending, earn badges for saving, and track your investment portfolio.
        </p>

        <Button
          size="lg"
          onClick={login}
          disabled={isLoggingIn}
          className="px-10 py-6 text-lg font-semibold rounded-xl shadow-glow transition-all hover:shadow-glow hover:scale-105"
        >
          {isLoggingIn ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Connecting...
            </>
          ) : (
            'Get Started — Login'
          )}
        </Button>

        <p className="text-muted-foreground text-sm mt-4">Secured by Internet Identity</p>

        {/* Feature cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-16 max-w-3xl w-full">
          {[
            {
              icon: <BarChart3 className="w-6 h-6 text-green-accent" />,
              title: 'Expense Tracking',
              desc: 'Categorize and monitor every expense with beautiful charts.',
            },
            {
              icon: <Award className="w-6 h-6 text-gold" />,
              title: 'Rewards System',
              desc: 'Earn points and badges when you stay under budget.',
            },
            {
              icon: <TrendingUp className="w-6 h-6 text-primary" />,
              title: 'Portfolio Tracker',
              desc: 'Track stocks, crypto, and assets with real-time gain/loss.',
            },
          ].map((f) => (
            <div key={f.title} className="card-premium p-5 flex flex-col gap-3 animate-fade-in">
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                {f.icon}
              </div>
              <h3 className="font-semibold text-foreground">{f.title}</h3>
              <p className="text-muted-foreground text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="py-6 text-center text-muted-foreground text-sm border-t border-border">
        <div className="flex items-center justify-center gap-1">
          <Shield className="w-3.5 h-3.5" />
          <span>
            © {new Date().getFullYear()} WealthWise · Built with{' '}
            <span className="text-destructive">♥</span> using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'wealthwise-app')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
