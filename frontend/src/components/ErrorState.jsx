import Icon from './Icon'
import Button from './Button'

// Shown in place of a page's skeleton when its data failed to load.
export default function ErrorState({ message = 'Something went wrong while loading this page', onRetry }) {
  return (
    <div className="relative z-10 max-w-xl mx-auto py-16">
      <div role="alert" className="animate-scale-in glass hairline rounded-3xl px-8 py-12 text-center">
        <span className="animate-fade-up inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-300/30 text-rose-200 mb-6">
          <Icon name="alert" className="w-7! h-7!" />
        </span>
        <h2 className="animate-fade-up font-serif text-3xl font-semibold text-[#EAD3CD] mb-3" style={{ '--i': 1 }}>We couldn't load this page</h2>
        <p className="animate-fade-up text-sm leading-relaxed text-[#CFCBCA] mb-8" style={{ '--i': 2 }}>{message}</p>
        {onRetry && (
          <div className="animate-fade-up flex justify-center" style={{ '--i': 3 }}>
            <Button onClick={onRetry}>
              Retry
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
