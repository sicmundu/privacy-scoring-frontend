interface CardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function Card({ title, children, className = '' }: CardProps) {
  return (
    <div className={`card-glass rounded-2xl shadow-2xl ${className}`}>
      {title && (
        <div className="px-6 py-5 border-b border-white/10">
          <h3 className="text-xl font-bold text-white/95 flex items-center space-x-2 glow-text">
            {title}
          </h3>
        </div>
      )}
      <div className="px-6 py-4">
        {children}
      </div>
    </div>
  );
}
