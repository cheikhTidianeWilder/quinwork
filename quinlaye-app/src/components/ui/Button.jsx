export function Button({ children, variant = 'primary', size = 'md', loading = false, className = '', ...props }) {
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-5 py-2.5 text-sm', lg: 'px-7 py-3 text-base' };
  const variants = {
    primary: 'btn-primary',
    amber:   'btn-amber',
    ghost:   'btn-ghost',
    danger:  'btn-danger',
  };

  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      className={`btn ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {loading ? (
        <>
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin inline-block" />
          Traitement...
        </>
      ) : children}
    </button>
  );
}
