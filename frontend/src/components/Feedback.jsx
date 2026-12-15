import React from 'react';

export function Loading({ label = 'Loading data…' }) {
  return <div className="feedback"><span className="spinner" />{label}</div>;
}

export function ErrorMessage({ message, onRetry }) {
  return <div className="error-banner" role="alert"><span>{message}</span>{onRetry && <button className="text-button" onClick={onRetry}>Try again</button>}</div>;
}

export function useLoad(load, dependencies = []) {
  const [state, setState] = React.useState({ data: null, loading: true, error: '' });
  const refresh = React.useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: '' }));
    try {
      const data = await load();
      setState({ data, loading: false, error: '' });
    } catch (error) {
      setState({ data: null, loading: false, error: error.response?.data?.error || error.message });
    }
  }, dependencies);
  React.useEffect(() => { refresh(); }, [refresh]);
  return { ...state, refresh };
}
